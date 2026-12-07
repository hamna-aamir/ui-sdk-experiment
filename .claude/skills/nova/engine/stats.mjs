#!/usr/bin/env node
// Where a project's crew spends its time, read from what the crew already writes. Node 18 or
// later, no packages.
//
//   node stats.mjs [<project root>] [--since YYYY-MM-DD] [--json]
//
// Reads <root>/project-management/nova/log/activity.log (one line per step:
// `<UTC time> · <WHO> · <id> · <what>`), every task file under tasks/ and tasks/done/ (its
// `Tokens:` line and the hashes under `## Commit`), the pictures in each task's folder and the
// project's git history, and prints:
//   - first-pass reviews: how many tasks' first design QA and first build QA failed, and, when
//     Check's verdict line says whether the work had a pre-check (`pre-check yes|no`), the same
//     split by it, against the first passes whose line doesn't say (written before Check
//     recorded it); NOT VERIFIED (the checker couldn't see it working) is counted on its own
//     on both lines; a verdict a later Check line voids (`correction: void the <HH:MM:SS>
//     line`, or names it as a replaced or stopped job's) is left out;
//   - rework rounds: how many, and how long each took (a member's "rework started" line to
//     the last line of that job);
//   - job time per member (Nova's dispatch to the member's last line of the job), for jobs
//     that ended on a done or verdict line;
//   - between jobs: start-up (Nova's dispatch to the member's first line, when that is not its
//     done line) and hand-on (the end of a job to Nova's next dispatch on the same task); gaps
//     over 30 minutes are someone waiting on a person, not the crew, and are left out;
//   - tokens across the tasks the log shows;
//   - per task: how long it took in real time (its first log line to Nova's DONE line, or to
//     its last line while it is open), how long a crew job was running on it, its pictures
//     (the image files kept in tasks/<id>/; shots.mjs prunes unused ones at Finish), the lines
//     its commits changed (outside project-management/nova/) and its tokens.
// A job is a member's run of lines on one task: it starts at a "start" line, or at its first
// line after Nova dispatched again once its last job had ended, so jobs Nova runs side by side
// on a task (research beside a review) are told apart by member.
// The log is written in plain words, so these are read by pattern: a figure no line matched is
// left out, never guessed. A line whose date was lost (`17:57:34Z · CHECK · …`) takes the date of
// the line before it (the next day when its time is earlier). Lines are taken in time order, so
// one written late never closes another member's job.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LINE = /^(\d{4}-\d\d-\d\d)?T?(\d\d:\d\d:\d\d)Z · ([^·]+?) · (?:([TR]-\d+) · )?(.*)$/;
const CREW_GAP = 30 * 60; // seconds; longer is a wait on a person
const JOB_REACH = 3 * 3600; // a member line further than this from the last is a new job
const DONE = /\b(done|finished|written|committed|PASS|FAIL|NOT VERIFIED|STUCK)\b/i;
const START = /\b(start|started|restarted)\b/i;
const VERDICT = /NOT VERIFIED|PASS WITH NOTES|PASS|FAIL/;
// Nova's line closing a task: `T-012 · DONE, 57c96c2` or `T-006 · DONE · 91f0d90`.
const TASK_DONE = /^DONE\b/;
// A Check line voiding an earlier verdict: `correction: void the 15:48:23 line (…)`, or the way
// Check wrote it before that form: "the 15:48:23 line is from the replaced job …".
const VOID = /\bthe (\d\d:\d\d:\d\d) line\b[^;]*?\b(void|replaced|stopped|wrong|ignore|not counted|never saved)/i;
const IMAGE = /\.(png|jpe?g|webp|gif)$/i;
// Generated files a commit's line count leaves out.
const LOCKFILE = /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|Cargo\.lock|Gemfile\.lock|poetry\.lock|composer\.lock|Podfile\.lock|go\.sum)$/;
const MEMBERS = ["PIXEL", "CHECK", "BUILD", "SCOUT", "NOTE", "NANO"]; // NANO: retired, still in older logs

// Which member a dispatch line is for: the one it names, else the one its station is, else
// null (any member may answer it). `rework dispatched` after a QA FAIL is never Check's.
export function dispatchedTo(what) {
  const named = MEMBERS.filter((m) => new RegExp(`\\b${m}\\b`, "i").test(what));
  if (named.length === 1) return named[0];
  if (/\b(research|5a)\b/i.test(what)) return "SCOUT";
  if (/\brework\b/i.test(what)) return null;
  if (/\bQA\b|re-check|station [26]\b/i.test(what)) return "CHECK";
  if (/\bDESIGN\b|hand-off|station 1\b/i.test(what)) return "PIXEL";
  if (/\bBUILD\b|\bCOMMIT\b|station 5\b/i.test(what)) return "BUILD";
  return null;
}

export function parse(text, { since } = {}) {
  const from = since ? Date.parse(`${since}T00:00:00Z`) / 1000 : -Infinity;
  const out = [];
  let last = null;
  for (const raw of text.split("\n")) {
    const m = LINE.exec(raw.trim());
    if (!m) continue;
    let t;
    if (m[1]) t = Date.parse(`${m[1]}T${m[2]}Z`) / 1000;
    else if (last != null) {
      t = Date.parse(`${new Date(last * 1000).toISOString().slice(0, 10)}T${m[2]}Z`) / 1000;
      if (t < last) t += 86400;
    } else continue;
    last = t;
    if (t < from) continue;
    const who = m[3].trim();
    out.push({ t, clock: m[2], who: who.toUpperCase(), id: m[4] || null, what: m[5] });
  }
  return out;
}

const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

// Which review a Check line reports, if it is a verdict line: design QA (station 2) or build QA
// (station 6), with whether the work had a pre-check when the line says so (else null). A pass
// that names no station (`re-check 3: … NOT VERIFIED`) is at the one the task's last review was.
function review(e, last) {
  if (e.who !== "CHECK" || /correction|started|restarted|dispatched/i.test(e.what)) return null;
  const v = VERDICT.exec(e.what);
  if (!v) return null;
  const pc = /\bpre-check (yes|no)\b/i.exec(e.what);
  const pre = pc ? pc[1].toLowerCase() === "yes" : null;
  let kind = null;
  if (/design QA|station 2\b/i.test(e.what)) kind = "design";
  else if (/build QA|station 6\b/i.test(e.what)) kind = "build";
  else if (last && /re-check|\bFULL\b|\bPARTIAL\b/i.test(e.what)) kind = last;
  return kind && { kind, verdict: v[0], pre };
}

const isTask = (id) => /^T-/.test(id);

// The seconds covered by a set of [from, to] spans, overlaps counted once.
function covered(spans) {
  let total = 0;
  let end = -Infinity;
  for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
    if (b <= end) continue;
    total += b - Math.max(a, end);
    end = b;
  }
  return total;
}

// `info` is what the files give per task id: { tokensK, shots, code: { added, removed, files } }.
export function stats(events, info = {}) {
  events = [...events].sort((a, b) => a.t - b.t); // stable: lines written late go where they belong
  const first = { design: {}, build: {} };
  const rounds = { design: 0, build: 0 };
  const unverified = { design: 0, build: 0 };
  const lastKind = {}; // task → the station of its last review
  const tasks = new Set();
  const voided = new Set(); // `<task> <HH:MM:SS>` of verdicts a later Check line voids
  for (const e of events) {
    const m = e.who === "CHECK" && e.id && /correction/i.test(e.what) && VOID.exec(e.what);
    if (m) voided.add(`${e.id} ${m[1]}`);
  }

  const pending = {}; // task → Nova's dispatches no job has answered yet
  const dispatches = []; // { id, t, to, claimed }
  const novaLines = {}; // task → times of Nova's lines on it
  const runs = []; // { id, who, from, first, last, lastWhat, startup, rework }
  const cur = {}; // task/member → its current run
  const seen = {}; // task → { first, last, done }

  for (const e of events) {
    if (!e.id) continue;
    if (isTask(e.id)) {
      tasks.add(e.id);
      const s = (seen[e.id] ||= { first: e.t, last: e.t, done: null });
      s.last = e.t;
      if (e.who === "NOVA" && TASK_DONE.test(e.what)) s.done = e.t;
    }
    if (e.who === "NOVA") {
      (novaLines[e.id] ||= []).push({ t: e.t, dispatch: /dispatch/i.test(e.what) });
      if (/dispatch/i.test(e.what)) {
        const d = { id: e.id, t: e.t, to: dispatchedTo(e.what), claimed: false };
        (pending[e.id] ||= []).push(d);
        dispatches.push(d);
      }
      continue;
    }
    if (/^(RESUME|PAUSE)/.test(e.who)) continue;
    const key = `${e.id}/${e.who}`;
    const prev = cur[key];
    // dispatches this line could answer: for this member or anyone, not older than a job
    // reaches, and after this member's last line on the task (one it had seen would have been
    // answered then)
    const fresh = (pending[e.id] || []).filter(
      (d) => (d.to == null || d.to === e.who) && d.t <= e.t && e.t - d.t <= JOB_REACH && (!prev || d.t > prev.last),
    );
    const correction = /correction/i.test(e.what);
    const isStart = START.test(e.what) && !correction;
    const gap = prev ? e.t - prev.last : 0;
    // a new job: a start line, a line after a dispatch once the last job ended (or went quiet
    // for a while), a line long after a finished job, or one after a gap no job lasts
    const ended = DONE.test(prev?.lastWhat ?? "");
    const newRun =
      !prev ||
      gap > JOB_REACH ||
      (!correction && (isStart || (ended && gap > CREW_GAP) || (fresh.length && (ended || gap > CREW_GAP))));
    if (newRun) {
      // the latest one meant for this member, else the latest anyone's
      const d = fresh.findLast((x) => x.to === e.who) || fresh[fresh.length - 1] || null;
      if (d) {
        d.claimed = true;
        pending[e.id].splice(pending[e.id].indexOf(d), 1);
      }
      const done = DONE.test(e.what) && !isStart;
      const run = {
        id: e.id,
        who: e.who,
        from: d ? d.t : e.t,
        first: e.t,
        last: e.t,
        lastWhat: e.what,
        startup: d && !done && e.t - d.t <= CREW_GAP ? e.t - d.t : null,
        rework: /rework/i.test(e.what) && isStart,
      };
      runs.push(run);
      cur[key] = run;
    } else {
      prev.last = e.t;
      prev.lastWhat = e.what;
    }
    const r = voided.has(`${e.id} ${e.clock}`) ? null : review(e, lastKind[e.id]);
    if (r) {
      lastKind[e.id] = r.kind;
      rounds[r.kind]++;
      if (r.verdict === "NOT VERIFIED") unverified[r.kind]++;
      if (!(e.id in first[r.kind])) first[r.kind][e.id] = r;
    }
  }

  const finished = runs.filter((r) => DONE.test(r.lastWhat) && !START.test(r.lastWhat));
  const jobs = {};
  for (const r of finished) (jobs[r.who] ||= []).push(r.last - r.from);
  const rework = finished.filter((r) => r.rework).map((r) => ({ who: r.who, s: r.last - r.first }));
  const startup = runs.map((r) => r.startup).filter((s) => s != null);
  // hand-on: the latest job end on the task since Nova's previous dispatch there, to this one
  const handon = [];
  const before = {};
  for (const d of dispatches) {
    const since = before[d.id] ?? -Infinity;
    before[d.id] = d.t;
    const ends = runs.filter((r) => r.id === d.id && r.last <= d.t && r.last > since).map((r) => r.last);
    if (ends.length) {
      const gap = d.t - Math.max(...ends);
      if (gap <= CREW_GAP) handon.push(gap);
    }
  }

  const firstPass = {};
  const count = (xs) => ({
    tasks: xs.length,
    failed: xs.filter((r) => r.verdict === "FAIL").length,
    notVerified: xs.filter((r) => r.verdict === "NOT VERIFIED").length,
  });
  for (const kind of ["design", "build"]) {
    const rs = Object.values(first[kind]);
    firstPass[kind] = {
      ...count(rs),
      verdicts: rounds[kind],
      unverified: unverified[kind],
      // first verdicts by whether their line says the work had a pre-check; unstated ones are
      // the passes from before Check recorded it
      preCheck: {
        with: count(rs.filter((r) => r.pre === true)),
        without: count(rs.filter((r) => r.pre === false)),
        unstated: count(rs.filter((r) => r.pre === null)),
      },
    };
  }
  const reworkBy = {};
  for (const r of rework) reworkBy[r.who] = (reworkBy[r.who] || 0) + 1;

  // a dispatch no member line answered (a quick job that writes none): Nova's dispatch to its
  // next line on the task, when that is a result and not another dispatch
  const silent = [];
  for (const d of dispatches) {
    if (d.claimed) continue;
    const next = (novaLines[d.id] || []).find((n) => n.t > d.t);
    if (next && !next.dispatch && next.t - d.t <= JOB_REACH) silent.push({ id: d.id, from: d.t, last: next.t });
  }

  const perTask = [...tasks].sort((a, b) => Number(a.slice(2)) - Number(b.slice(2))).map((id) => {
    const s = seen[id];
    const mine = [...runs, ...silent].filter((r) => r.id === id);
    const i = info[id] || {};
    return {
      id,
      done: s.done != null || i.status === "DONE",
      tookS: (s.done ?? s.last) - s.first,
      crewS: covered(mine.map((r) => [r.from, r.last])),
      jobs: mine.length,
      shots: i.shots ?? null,
      code: i.code ?? null,
      tokensK: i.tokensK ?? null,
    };
  });
  const tok = perTask.filter((p) => p.tokensK != null);
  return {
    from: events.length ? new Date(events[0].t * 1000).toISOString() : null,
    to: events.length ? new Date(events[events.length - 1].t * 1000).toISOString() : null,
    tasks: tasks.size,
    firstPass,
    rework: { rounds: rework.length, medianS: median(rework.map((r) => r.s)), by: reworkBy },
    jobs: Object.fromEntries(Object.entries(jobs).map(([who, xs]) => [who, { n: xs.length, medianS: median(xs) }])),
    startup: { n: startup.length, medianS: median(startup) },
    handon: { n: handon.length, medianS: median(handon) },
    tokens: { tasks: tok.length, k: tok.reduce((a, p) => a + p.tokensK, 0) },
    perTask,
  };
}

// The task file of every task, in tasks/ or tasks/done/: id → path.
function taskFiles(crew) {
  const out = {};
  for (const sub of ["tasks", path.join("tasks", "done")]) {
    const dir = path.join(crew, sub);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) if (/^T-\d+\.md$/.test(f)) out[f.slice(0, -3)] = path.join(dir, f);
  }
  return out;
}

// The `Tokens: <n>k · <runs> runs` figure of a task file, in thousands, or null (also for the
// template's `0k`, which means none were recorded).
export function fileTokens(text) {
  const m = /^Tokens:\s*([\d.]+)\s*([kM])/m.exec(text);
  const k = m ? Number(m[1]) * (m[2] === "M" ? 1000 : 1) : 0;
  return k > 0 ? k : null;
}

// The commit hashes under a task file's `## Commit` heading.
export function commitHashes(text) {
  const m = /^## Commit\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(text);
  if (!m) return [];
  // git keeps only the ones that name a commit (`commitLines`), so a date or a count is dropped
  return [...new Set(m[1].match(/\b[0-9a-f]{7,40}\b/g) || [])];
}

function countImages(dir) {
  let n = 0;
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = statSync(p, { throwIfNoEntry: false });
    if (!st) continue;
    if (st.isDirectory()) n += countImages(p);
    else if (IMAGE.test(f)) n++;
  }
  return n;
}

// Lines added and removed by the commits, and the files they touched, outside the crew's own
// folder (task records, shots); binary files count as files with no lines. Null when git can't
// read any of them.
export function commitLines(root, hashes) {
  const files = new Set();
  let added = 0;
  let removed = 0;
  let read = 0;
  for (const h of hashes) {
    const r = spawnSync("git", ["-C", root, "show", "--numstat", "--format=", "--no-renames", `${h}^{commit}`], { encoding: "utf8" });
    if (r.status !== 0) continue;
    read++;
    for (const line of r.stdout.split("\n")) {
      const m = /^(\d+|-)\t(\d+|-)\t(.+)$/.exec(line);
      if (!m || m[3].startsWith("project-management/nova/") || LOCKFILE.test(m[3])) continue;
      files.add(m[3]);
      if (m[1] !== "-") added += Number(m[1]);
      if (m[2] !== "-") removed += Number(m[2]);
    }
  }
  return read ? { commits: read, added, removed, files: files.size } : null;
}

// What the files say about each task: its tokens, pictures and code.
export function taskInfo(root, crew) {
  const out = {};
  for (const [id, file] of Object.entries(taskFiles(crew))) {
    const text = readFileSync(file, "utf8");
    let shots = 0;
    for (const sub of ["tasks", path.join("tasks", "done")]) {
      const dir = path.join(crew, sub, id);
      if (existsSync(dir)) shots += countImages(dir);
    }
    const hashes = commitHashes(text);
    const status = /^Status:\s*(.+?)\s*$/m.exec(text);
    out[id] = {
      tokensK: fileTokens(text),
      status: status ? status[1].toUpperCase() : null,
      shots,
      code: hashes.length ? commitLines(root, hashes) : null,
    };
  }
  return out;
}

const dur = (s) => (s == null ? "n.a." : s < 90 ? `${Math.round(s)} s` : `${Math.round(s / 60)} min`);
// a longer span: minutes, then hours and minutes, then days and hours
const span = (s) => {
  if (s == null) return "n.a.";
  if (s < 90 * 60) return dur(s);
  const m = Math.round(s / 60);
  if (m < 48 * 60) return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
  const h = Math.round(m / 60);
  return `${Math.floor(h / 24)} d ${h % 24} h`;
};
const pct = (a, b) => (b ? ` (${Math.round((100 * a) / b)}%)` : "");
const tok = (k) => (k >= 1000 ? `${(k / 1000).toFixed(1)}M` : `${Math.round(k)}k`);
const num = (n) => n.toLocaleString("en-US");
const title = (who) => who.charAt(0) + who.slice(1).toLowerCase();

function taskLine(p) {
  const parts = [p.done ? `took ${span(p.tookS)}` : `open, ${span(p.tookS)} so far`];
  parts.push(`crew ${span(p.crewS)} (${p.jobs} job${p.jobs === 1 ? "" : "s"})`);
  if (p.shots != null) parts.push(`${num(p.shots)} picture${p.shots === 1 ? "" : "s"}`);
  if (p.code) parts.push(`+${num(p.code.added)} −${num(p.code.removed)} in ${num(p.code.files)} file${p.code.files === 1 ? "" : "s"}`);
  else if (p.shots != null) parts.push("no commit");
  if (p.tokensK != null) parts.push(`${tok(p.tokensK)} tokens`);
  return `  ${p.id.padEnd(6)} ${parts.join(" · ")}`;
}

export function report(s, name) {
  const L = [];
  L.push(`Nova stats · ${name} · ${s.from ? `${s.from.slice(0, 10)} → ${s.to.slice(0, 10)}` : "no log yet"} · ${s.tasks} tasks`);
  L.push("First-pass reviews");
  const side = (x) => `${x.failed} of ${x.tasks} failed${pct(x.failed, x.tasks)}${x.notVerified ? `, ${x.notVerified} not verified` : ""}`;
  for (const [kind, label] of [["design", "Design QA"], ["build", "Build QA"]]) {
    const f = s.firstPass[kind];
    if (!f.tasks) {
      L.push(`  ${label.padEnd(10)} none yet`);
      continue;
    }
    const all = `${f.verdicts} verdicts in all${f.unverified ? `, ${f.unverified} not verified` : ""}`;
    L.push(`  ${label.padEnd(10)} ${side(f)} · ${all}`);
    const { with: w, without: wo, unstated: un } = f.preCheck;
    if (w.tasks || wo.tasks) {
      const parts = [];
      if (w.tasks) parts.push(`with a pre-check ${side(w)}`);
      if (wo.tasks) parts.push(`without ${side(wo)}`);
      if (un.tasks) parts.push(`not stated ${side(un)}`);
      L.push(`  ${"".padEnd(10)} ${parts.join(" · ")}`);
    }
  }
  const by = Object.entries(s.rework.by).map(([w, n]) => `${title(w)} ${n}`).join(", ");
  L.push(`Rework rounds  ${s.rework.rounds}${s.rework.rounds ? ` · median ${dur(s.rework.medianS)}${by ? ` (${by})` : ""}` : ""}`);
  const jobs = Object.entries(s.jobs).sort((a, b) => b[1].n - a[1].n);
  if (jobs.length) L.push(`Job time, median  ${jobs.map(([w, j]) => `${title(w)} ${dur(j.medianS)} (${j.n})`).join(" · ")}`);
  L.push(`Between jobs, median  start-up ${dur(s.startup.medianS)} (${s.startup.n}) · hand-on ${dur(s.handon.medianS)} (${s.handon.n})`);
  L.push(s.tokens.tasks ? `Tokens  ${tok(s.tokens.k)} across ${s.tokens.tasks} tasks · ${tok(s.tokens.k / s.tokens.tasks)} a task` : "Tokens  none recorded");
  if (s.perTask.length) {
    const done = s.perTask.filter((p) => p.done);
    const coded = s.perTask.filter((p) => p.code);
    const med = [];
    if (done.length) med.push(`took ${span(median(done.map((p) => p.tookS)))} (${done.length} done)`);
    med.push(`crew ${span(median(s.perTask.map((p) => p.crewS)))}`);
    const shot = s.perTask.filter((p) => p.shots != null);
    if (shot.length) med.push(`${num(median(shot.map((p) => p.shots)))} pictures`);
    if (coded.length) med.push(`+${num(median(coded.map((p) => p.code.added)))} −${num(median(coded.map((p) => p.code.removed)))} lines`);
    L.push(`Per task, median  ${med.join(" · ")}`);
    for (const p of s.perTask) L.push(taskLine(p));
  }
  return L.join("\n");
}

function main(argv) {
  let root = null;
  let since = null;
  let json = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") json = true;
    else if (a === "--since" && /^\d{4}-\d\d-\d\d$/.test(argv[i + 1] || "")) since = argv[++i];
    else if (!a.startsWith("-") && !root) root = a;
    else throw new Error("usage: node stats.mjs [<project root>] [--since YYYY-MM-DD] [--json]");
  }
  root = path.resolve(root || process.cwd());
  const crew = path.join(root, "project-management", "nova");
  const log = path.join(crew, "log", "activity.log");
  if (!existsSync(crew)) throw new Error(`No Nova crew in ${root} (no project-management/nova/).`);
  const events = existsSync(log) ? parse(readFileSync(log, "utf8"), { since }) : [];
  const s = stats(events, taskInfo(root, crew));
  console.log(json ? JSON.stringify(s, null, 2) : report(s, path.basename(root)));
}

// compared as real paths: the skill folder is often a link (aistack add --link)
if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(path.resolve(process.argv[1]))) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
