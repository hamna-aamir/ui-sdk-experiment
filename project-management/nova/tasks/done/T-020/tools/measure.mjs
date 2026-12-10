#!/usr/bin/env node
// measure.mjs <run> <dispatch id>   times one run from its Claude transcript and marks.jsonl
// measure.mjs summary               median and range over every runs/<run>-timing.json
// How each number is worked out: ../../T-020.md, ## Research, Clock.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const RUNS = path.join(TOOLS, "..", "runs");
const GROUPS = { F: [1, 2, 4, 6, 8, 10], C: [3, 5, 7, 9, 11, 12] };
const COLS = [
  ["wall", "wall s"], ["person", "person s"], ["agent", "agent s"], ["tool", "tool s"], ["thinking", "thinking s"],
  ["marks", "mark s"], ["calls", "tool calls"], ["chars", "chars read"], ["tokens", "tokens"], ["output", "output tokens"],
];
const SECONDS = new Set(["wall", "person", "agent", "tool", "thinking", "marks"]);
const fmt = (k, v) => (SECONDS.has(k) ? v.toFixed(1) : String(Math.round(v)));
const row = (cells) => `| ${cells.join(" | ")} |`;
const table = (head, rows) => [row(head), row(head.map((_, i) => (i ? "---:" : "---"))), ...rows.map(row)].join("\n");

// Intervals are [from, to] in ms.
function union(list) {
  const out = [];
  for (const [a, b] of list.filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0])) {
    const last = out.at(-1);
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}
const clip = (list, [lo, hi]) => list.map(([a, b]) => [Math.max(a, lo), Math.min(b, hi)]).filter(([a, b]) => b > a);
const minus = (list, holes) =>
  holes.reduce((l, [x, y]) => l.flatMap(([a, b]) => [[a, Math.min(b, x)], [Math.max(a, y), b]].filter(([c, d]) => d > c)), union(list));
const length = (list) => union(list).reduce((s, [a, b]) => s + b - a, 0);

function readTranscript(text) {
  const calls = new Map(); // tool_use id -> {from, to, command, chars}
  const api = new Map(); // message id -> {t, usage}
  for (const line of text.split("\n")) {
    let rec;
    try {
      rec = JSON.parse(line);
    } catch {
      continue; // the last line may be half written
    }
    const msg = rec.message;
    if (rec.isSidechain || !msg) continue;
    const t = Date.parse(rec.timestamp);
    const blocks = Array.isArray(msg.content) ? msg.content : [];
    if (rec.type === "assistant") {
      if (msg.usage) {
        // one API call is several lines; the first gives its time, the last its final usage
        const key = msg.id || rec.requestId || rec.uuid;
        api.set(key, { t: api.get(key)?.t ?? t, usage: msg.usage });
      }
      for (const b of blocks) if (b.type === "tool_use") calls.set(b.id, { from: t, to: null, command: String(b.input?.command ?? ""), chars: 0 });
    } else if (rec.type === "user") {
      for (const b of blocks) {
        const c = b.type === "tool_result" && calls.get(b.tool_use_id);
        if (!c) continue;
        c.to = t;
        c.chars = typeof b.content === "string" ? b.content.length : (b.content ?? []).reduce((s, x) => s + (x.text?.length ?? 0), 0);
      }
    }
  }
  return { calls: [...calls.values()], api: [...api.values()] };
}

function measureOne(n, marks, { calls, api }, warnings) {
  const last = (ev) => marks.filter((m) => m.n === n && m.ev === ev);
  const starts = last("start"), ends = last("end");
  if (starts.length !== 1 || ends.length !== 1) warnings.push(`instruction ${n}: ${starts.length} start and ${ends.length} end marks (the last of each is used)`);
  const from = starts.at(-1)?.t, to = ends.at(-1)?.t;
  if (!(to > from)) {
    warnings.push(`instruction ${n}: no usable start/end pair, left out`);
    return null;
  }
  const window = [from, to];
  const ps = last("person-start"), pe = last("person-end");
  if (ps.length !== pe.length) warnings.push(`instruction ${n}: person marks don't pair up`);
  const person = union(clip(ps.map((m, i) => [m.t, pe[i]?.t ?? m.t]), window));
  const byPerson = (t) => person.some(([a, b]) => t >= a && t <= b);

  const isMark = (c) => c.command.includes("mark.mjs");
  const span = (c) => [c.from, c.to ?? to];
  const work = calls.filter((c) => !isMark(c));
  const inside = work.filter((c) => c.from >= from && c.from <= to && !byPerson(c.from));
  for (const c of inside) if (c.to === null) warnings.push(`instruction ${n}: a tool call has no result`);
  for (const c of calls.filter(isMark)) {
    if (/orca (?!orchestration)/.test(c.command) && c.from <= to && (c.to ?? to) >= from) warnings.push(`instruction ${n}: a mark shares a command with page work, so that work is counted as mark time`);
  }

  const tool = minus(clip(work.map(span), window), person);
  const mark = minus(minus(clip(calls.filter(isMark).map(span), window), person), tool);
  const used = api.filter((a) => a.t > from && a.t <= to);
  const sum = (f) => used.reduce((s, a) => s + (a.usage[f] || 0), 0);
  const input = sum("input_tokens"), cacheWrite = sum("cache_creation_input_tokens"), cacheRead = sum("cache_read_input_tokens"), output = sum("output_tokens");
  const s = (ms) => Math.round(ms) / 1000;
  const wall = to - from, p = length(person);
  return {
    n,
    group: GROUPS.F.includes(n) ? "F" : GROUPS.C.includes(n) ? "C" : "-",
    start: new Date(from).toISOString(),
    end: new Date(to).toISOString(),
    wall: s(wall),
    person: s(p),
    agent: s(wall - p),
    tool: s(length(tool)),
    thinking: s(wall - p - length(tool) - length(mark)),
    marks: s(length(mark)),
    calls: inside.length,
    chars: inside.reduce((x, c) => x + c.chars, 0),
    apiCalls: used.length,
    input, cacheWrite, cacheRead, output,
    tokens: input + cacheWrite + cacheRead + output,
  };
}

async function measure(run, dispatch) {
  let root = TOOLS;
  const finder = () => path.join(root, ".claude/skills/nova/engine/usage.mjs");
  while (!existsSync(finder()) && root !== path.dirname(root)) root = path.dirname(root);
  const { transcriptDirs, findJob } = await import(pathToFileURL(finder()));
  const file = findJob(transcriptDirs(root), dispatch);
  if (!file) throw new Error(`No transcript names ${dispatch}.`);
  const marks = readFileSync(path.join(TOOLS, "marks.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((m) => m.run === run);
  if (!marks.length) throw new Error(`No marks for run ${run}.`);
  const transcript = readTranscript(readFileSync(file, "utf8"));
  const warnings = [];
  const ns = [...new Set(marks.map((m) => m.n))].sort((a, b) => a - b);
  const instructions = ns.map((n) => measureOne(n, marks, transcript, warnings)).filter(Boolean);
  mkdirSync(RUNS, { recursive: true });
  writeFileSync(path.join(RUNS, `${run}-timing.json`), JSON.stringify({ run, dispatch, transcript: file, instructions, warnings }, null, 2) + "\n");
  const md = [
    `# Timing: ${run} (${dispatch})`,
    "",
    table(["n", "group", ...COLS.map(([, h]) => h)], instructions.map((i) => [i.n, i.group, ...COLS.map(([k]) => fmt(k, i[k]))])),
    ...(warnings.length ? ["", "Warnings:", ...warnings.map((w) => `- ${w}`)] : []),
    "",
  ].join("\n");
  writeFileSync(path.join(RUNS, `${run}-timing.md`), md);
  console.log(md);
}

function median(v) {
  const a = [...v].sort((x, y) => x - y), m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
const spread = (k, v) => (v.length ? `${fmt(k, median(v))} (${fmt(k, Math.min(...v))} to ${fmt(k, Math.max(...v))})` : "-");

function summary() {
  const runs = (existsSync(RUNS) ? readdirSync(RUNS) : []).filter((f) => f.endsWith("-timing.json")).sort()
    .map((f) => JSON.parse(readFileSync(path.join(RUNS, f), "utf8")));
  const out = ["Each cell: median (lowest to highest) of the runs."];
  for (const page of ["plain", "sdk"]) {
    const mine = runs.filter((r) => r.run.startsWith(`${page}-`));
    if (!mine.length) continue;
    out.push("", `## ${page}: ${mine.length} run(s): ${mine.map((r) => r.run).join(", ")}`);
    const ns = [...new Set(mine.flatMap((r) => r.instructions.map((i) => i.n)))].sort((a, b) => a - b);
    const head = ["runs", ...COLS.map(([, h]) => h)];
    out.push("", "### Per instruction", "", table(["n", ...head], ns.map((n) => {
      const got = mine.flatMap((r) => r.instructions.filter((i) => i.n === n));
      return [n, got.length, ...COLS.map(([k]) => spread(k, got.map((i) => i[k])))];
    })));
    // a group's figure is each run's sum over the group; a run missing one of them is not counted
    out.push("", "### Per group (sum of the group's instructions in a run)", "", table(["group", ...head], Object.entries(GROUPS).map(([g, list]) => {
      const full = mine.map((r) => r.instructions.filter((i) => list.includes(i.n))).filter((is) => is.length === list.length);
      return [g, full.length, ...COLS.map(([k]) => spread(k, full.map((is) => is.reduce((s, i) => s + i[k], 0))))];
    })));
    const warned = mine.filter((r) => r.warnings.length);
    if (warned.length) out.push("", "Warnings:", ...warned.flatMap((r) => r.warnings.map((w) => `- ${r.run}: ${w}`)));
  }
  console.log(out.join("\n"));
}

const [a, b, ...rest] = process.argv.slice(2);
if (a === "summary" && !b) summary();
else if (/^[A-Za-z0-9_-]+$/.test(a ?? "") && /^ctx_[A-Za-z0-9]+$/.test(b ?? "") && !rest.length) await measure(a, b);
else {
  console.error("usage: node measure.mjs <run> <dispatch id> | summary");
  process.exit(1);
}
