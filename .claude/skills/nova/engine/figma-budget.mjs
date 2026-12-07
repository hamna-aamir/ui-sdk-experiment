#!/usr/bin/env node
// The Figma call budget: count every Figma MCP call a project's sessions make and stop the crew
// before Figma's own limit does. Node 18 or later, no packages.
//
//   node figma-budget.mjs hook       the PreToolUse hook (reads the call from stdin)
//   node figma-budget.mjs hook-post  the PostToolUse / PostToolUseFailure hook: notices Figma's own refusals
//   node figma-budget.mjs status     the count, the limits and when calls free up
//   node figma-budget.mjs check      exit 2 when fewer than the floor are left, or Figma has refused
//                                    calls and no test call is due yet (Nova, before a Figma job)
//   node figma-budget.mjs install    copy this file into the crew folder and wire the hook into
//                                    .claude/settings.json (fills gaps only; prints what it did)
//
//   --root <dir>   the project (default: $CLAUDE_PROJECT_DIR, else the git top level)
//   --json         status as JSON
//
// A Full or Dev seat on the Professional plan allows 200 reads a day and 10 a minute through Figma's
// MCP server (developers.figma.com/docs/figma-mcp-server/rate-limits-access), shared by every session
// on the seat, teammates' too. Tools Figma exempts (EXEMPT) and figwright, which goes through a
// plugin in Figma desktop instead, are not counted. Nobody knows when Figma's day resets, so the
// count is a rolling 24 hours, which is safe whatever it does. The numbers come from the profile's
// `figma budget:` line (`200/day · 10/min · warn 150 · stop 190 · floor 40 · job 10`), these defaults
// when it has none. Past `warn` calls the agent is told how many are left; at `stop` (the rest is kept
// for work by hand) or at the per-minute limit the call is refused. FIGMA_BUDGET_OFF=1 lets a person's
// session through (still counted); the crew never sets it.
//
// A crew job is its own session (or subagent), so the hook also counts each one's calls in
// <crew>/log/figma-jobs/<id>.log; from the `job`th on, the agent is told to ask Nova before more. It
// only tells, never refuses: a person's own session may make as many as the day allows.
//
// Calls made at once (one message's parallel tool calls) each run their own hook. A lock directory
// (log/figma-calls.lock, made with mkdir, which is atomic) puts their read and append in turn, or
// they would all read the same count and all go through. A lock it can't take in 2 seconds, or one
// older than 5, is ignored.
//
// Every allowed call is one line (epoch ms) in <crew>/log/figma-calls/<UTC day>.log, appended, never
// rewritten, so sessions running at once can't lose each other's lines. log/ is gitignored: each
// machine counts its own calls, and teammates' calls on the same seat are never seen. So when Figma
// itself refuses a call (hook-post), <crew>/log/figma-spent records it, and every counted call is
// refused until a test call is due: 2 minutes after the refusal (a per-minute refusal is over by
// then), then hourly. The test call that goes through clears it and adds a line to
// log/figma-resets.log, so the team learns when Figma's day really resets. The hook must never break
// a session: anything that goes wrong lets the call through.

import { execFileSync } from "node:child_process";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULTS = { day: 200, minute: 10, warn: 150, stop: 190, floor: 40, job: 10 };
const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
// After Figma refuses a call: the first test call 2 minutes later, then one an hour.
export const FIRST_PROBE_MS = 2 * MINUTE_MS;
export const PROBE_MS = HOUR_MS;
const LOCK_WAIT_MS = 2000;
const LOCK_STALE_MS = 5000;
// Figma's MCP servers: the plugin's (mcp__plugin_figma_figma__…), a hand-added one (mcp__figma__…)
// and the claude.ai connector (mcp__claude_ai_Figma__…).
export const FIGMA_TOOL = /^mcp__.*figma/i;
export const MATCHER = "mcp__.*[Ff]igma.*";
// figwright's tools reach Figma through its desktop plugin, outside the MCP limits.
const FIGWRIGHT_TOOL = /^mcp__figwright__/i;
// Tools Figma's rate-limit page exempts, and the ones paid in AI credits instead.
export const EXEMPT = new Set(["whoami", "create_new_file", "generate_figma_design", "add_code_connect_map", "generate_image", "send_prompt"]);

/** Whether a tool call counts against the seat's limits. */
export function counted(tool) {
  if (!FIGMA_TOOL.test(tool ?? "") || FIGWRIGHT_TOOL.test(tool)) return false;
  return !EXEMPT.has(tool.slice(tool.lastIndexOf("__") + 2));
}
// Where install puts the copy the hook runs: committed with the crew's files, so every teammate
// who pulls has it, wherever their own Nova is installed.
export const HOOK_REL = "project-management/nova/hooks/figma-budget.mjs";

export function projectRoot(argRoot, env = process.env) {
  if (argRoot) return path.resolve(argRoot);
  if (env.CLAUDE_PROJECT_DIR) return path.resolve(env.CLAUDE_PROJECT_DIR);
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return process.cwd();
  }
}

const crewDir = (root) => path.join(root, "project-management", "nova");
export const logDir = (root) => path.join(crewDir(root), "log", "figma-calls");
export const jobDir = (root) => path.join(crewDir(root), "log", "figma-jobs");
const lockDir = (root) => path.join(crewDir(root), "log", "figma-calls.lock");
export const spentFile = (root) => path.join(crewDir(root), "log", "figma-spent");
const resetsFile = (root) => path.join(crewDir(root), "log", "figma-resets.log");
const utcDay = (ms) => new Date(ms).toISOString().slice(0, 10);

function read(file) {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

/** The profile's `figma budget:` line over the defaults; a placeholder or a missing part keeps the default. */
export function parseLimits(profileText) {
  const limits = { ...DEFAULTS };
  const line = /^figma budget:\s*(.*)$/im.exec(profileText ?? "")?.[1] ?? "";
  const pick = (re, key) => {
    const m = re.exec(line);
    if (m) limits[key] = Number(m[1]);
  };
  pick(/(\d+)\s*\/\s*day/i, "day");
  pick(/(\d+)\s*\/\s*min/i, "minute");
  pick(/warn\s+(\d+)/i, "warn");
  pick(/stop\s+(\d+)/i, "stop");
  pick(/floor\s+(\d+)/i, "floor");
  pick(/job\s+(\d+)/i, "job");
  limits.stop = Math.min(limits.stop, limits.day);
  return limits;
}

export function loadLimits(root) {
  return parseLimits(read(path.join(crewDir(root), "profile.md")));
}

/** Every call in the last 24 hours, oldest first (today's and yesterday's files). */
export function readCalls(root, now = Date.now()) {
  const calls = [];
  for (const day of [utcDay(now - DAY_MS), utcDay(now)]) {
    for (const line of (read(path.join(logDir(root), `${day}.log`)) ?? "").split("\n")) {
      const t = Number(line);
      if (line && Number.isFinite(t) && t > now - DAY_MS && t <= now) calls.push(t);
    }
  }
  return calls.sort((a, b) => a - b);
}

export function recordCall(root, now = Date.now()) {
  mkdirSync(logDir(root), { recursive: true });
  appendFileSync(path.join(logDir(root), `${utcDay(now)}.log`), `${now}\n`);
  // Files older than yesterday are no longer read.
  for (const f of readdirSync(logDir(root))) {
    if (/^\d{4}-\d{2}-\d{2}\.log$/.test(f) && f < `${utcDay(now - DAY_MS)}.log`) rmSync(path.join(logDir(root), f), { force: true });
  }
}

/** The job a call belongs to: the subagent when it runs in one, else the session; "" when neither is known. */
export const jobKey = (input) => String(input?.agent_id || input?.session_id || "").replace(/[^A-Za-z0-9_-]/g, "");

/** How many counted calls this job has made. */
export function readJob(root, key) {
  if (!key) return 0;
  return (read(path.join(jobDir(root), `${key}.log`)) ?? "").split("\n").filter(Boolean).length;
}

export function recordJob(root, key, now = Date.now()) {
  if (!key) return;
  mkdirSync(jobDir(root), { recursive: true });
  appendFileSync(path.join(jobDir(root), `${key}.log`), `${now}\n`);
  // A job lasts minutes; a day-old file is a finished one.
  for (const f of readdirSync(jobDir(root))) {
    const file = path.join(jobDir(root), f);
    try {
      if (statSync(file).mtimeMs < now - DAY_MS) rmSync(file, { force: true });
    } catch {
      // another session removed it first
    }
  }
}

const SLEEP = new Int32Array(new SharedArrayBuffer(4));

/** Run `fn` holding the crew's call lock, or without it when it can't be had in time. */
export function withLock(root, fn) {
  const lock = lockDir(root);
  const until = Date.now() + LOCK_WAIT_MS;
  let held = false;
  try {
    mkdirSync(path.dirname(lock), { recursive: true });
    while (!held) {
      try {
        mkdirSync(lock);
        held = true;
      } catch (e) {
        if (e.code !== "EEXIST") break;
        let age = 0;
        try {
          age = Date.now() - statSync(lock).mtimeMs;
        } catch {
          continue; // let go of in between: try again
        }
        // A hook that died holding it: take it over.
        if (age > LOCK_STALE_MS) rmSync(lock, { recursive: true, force: true });
        else if (Date.now() >= until) break;
        else Atomics.wait(SLEEP, 0, 0, 10);
      }
    }
  } catch {
    // no lock, then: the call still goes through
  }
  try {
    return fn();
  } finally {
    if (held) rmSync(lock, { recursive: true, force: true });
  }
}

/** Figma's own refusal on record: `{ since, probe }` (epoch ms; probe is the last test call, or 0), else null. */
export function readSpent(root) {
  try {
    const v = JSON.parse(readFileSync(spentFile(root), "utf8"));
    return Number.isFinite(v?.since) ? { since: v.since, probe: Number.isFinite(v.probe) ? v.probe : 0 } : null;
  } catch {
    return null;
  }
}

const writeSpent = (root, spent) => {
  mkdirSync(path.dirname(spentFile(root)), { recursive: true });
  writeFileSync(spentFile(root), `${JSON.stringify(spent)}\n`);
};

/** When the next test call may go through. */
export const probeAt = (spent) => (spent.probe ? spent.probe + PROBE_MS : spent.since + FIRST_PROBE_MS);

/** Whether an error or a short result is Figma saying the seat is out of calls. */
export function isRateLimit(text) {
  return /\b429\b|rate[ -]?limit|too many requests|(?:call|request|usage|daily|monthly|minute) limit|limit (?:reached|exceeded)/i.test(text ?? "");
}

/** Where the count stands: used in 24h and in the last minute, what is left before `stop`. */
export function standing(calls, limits, now = Date.now()) {
  const day = calls.length;
  const minute = calls.filter((t) => t > now - MINUTE_MS).length;
  return { day, minute, left: Math.max(0, limits.stop - day), limits };
}

/** When `n` more calls are free again under the 24-hour count (now when they already are). */
export function freeAt(calls, limits, n, now = Date.now()) {
  const over = calls.length + n - limits.stop;
  if (over <= 0) return now;
  return calls[Math.min(over, calls.length) - 1] + DAY_MS;
}

const clock = (ms) => `${new Date(ms).toISOString().slice(0, 16).replace("T", " ")} UTC`;

/**
 * What the hook does with one call: `allow` (record it), `warn` (record it and tell the agent)
 * or `refuse` (don't record it: it never reaches Figma). `job` is how many calls this call's job
 * has made before it.
 */
export function decide(calls, limits, now = Date.now(), env = process.env, spent = null, job = 0) {
  const s = standing(calls, limits, now);
  const off = env.FIGMA_BUDGET_OFF === "1";
  if (spent) {
    // A test call is due: let this one through to find out whether Figma takes calls again.
    if (off || now >= probeAt(spent)) return { action: "probe" };
    return {
      action: "refuse",
      message:
        `Figma budget: Figma itself refused a call at ${clock(spent.since)} (the seat is shared, so teammates' calls count too). ` +
        `Stop now: write what is done and what is left in the task file, report to Nova, and wait. Do not retry. ` +
        `The next test call goes through at ${clock(probeAt(spent))}.`,
    };
  }
  if (!off && s.day >= limits.stop) {
    return {
      action: "refuse",
      message:
        `Figma budget: ${s.day} of ${limits.day} Figma calls used in the last 24 hours; the crew stops at ${limits.stop} so people keep the rest. ` +
        `Stop now: write what is done and what is left in the task file, report to Nova, and wait. Do not retry. ` +
        `Calls free up from ${clock(freeAt(calls, limits, 1, now))}.`,
    };
  }
  if (!off && s.minute >= limits.minute) {
    const wait = Math.max(1, Math.ceil((calls.filter((t) => t > now - MINUTE_MS)[0] + MINUTE_MS - now) / 1000));
    return {
      action: "refuse",
      message: `Figma budget: ${s.minute} Figma calls in the last minute (the limit is ${limits.minute}). Wait ${wait} seconds, then carry on; batch what you can.`,
    };
  }
  const used = s.day + 1;
  const notes = [];
  if (used > limits.warn) {
    notes.push(
      `Figma budget: ${used} of ${limits.day} Figma calls used in the last 24 hours; ${Math.max(0, limits.stop - used)} left before the crew stops at ${limits.stop}. ` +
        `Batch what you can and do the most important calls first.`,
    );
  }
  if (job + 1 >= limits.job) {
    notes.push(
      `Figma budget: this is call ${job + 1} through the official Figma server in this session; a crew job may make ${limits.job}. ` +
        `If you are a crew member, make no more: do the rest through figwright, or ask Nova for more (say how many and why). Anyone else: carry on.`,
    );
  }
  return notes.length ? { action: "warn", message: notes.join("\n") } : { action: "allow" };
}

function readStdin() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

function hook(root) {
  const input = readStdin();
  // Not a Nova project (or not this one's root): nothing to count into.
  if (!counted(input.tool_name) || !existsSync(crewDir(root))) return;
  let verdict;
  try {
    const key = jobKey(input);
    verdict = withLock(root, () => {
      const now = Date.now();
      const spent = readSpent(root);
      const v = decide(readCalls(root, now), loadLimits(root), now, process.env, spent, readJob(root, key));
      if (v.action === "probe") writeSpent(root, { ...spent, probe: now });
      if (v.action !== "refuse") {
        recordCall(root, now);
        recordJob(root, key, now);
      }
      return v;
    });
  } catch {
    return;
  }
  if (verdict.action === "refuse") {
    process.stderr.write(`${verdict.message}\n`);
    process.exit(2);
  }
  if (verdict.action === "warn") {
    process.stdout.write(`${JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: verdict.message } })}\n`);
  }
}

/**
 * After a counted call: Figma refusing it marks the seat spent; a call that worked while it was
 * marked clears it and records when Figma took calls again. A long result is a design, not an
 * error, and is never read for the words.
 */
export function afterCall(root, input, now = Date.now()) {
  const failed = input.hook_event_name === "PostToolUseFailure";
  const text = failed ? String(input.error ?? "") : JSON.stringify(input.tool_response ?? "");
  // This hook's own refusal, when Claude Code reports it as a failure: not Figma's.
  if (/^Figma budget:/.test(text)) return "none";
  if (isRateLimit(failed || text.length < 4000 ? text : "")) {
    const spent = readSpent(root);
    writeSpent(root, spent ? { ...spent, probe: Math.max(spent.probe, now) } : { since: now, probe: 0 });
    return "spent";
  }
  const spent = readSpent(root);
  if (!failed && spent) {
    rmSync(spentFile(root), { force: true });
    appendFileSync(resetsFile(root), `refused from ${clock(spent.since)} · taking calls again by ${clock(now)}\n`);
    return "cleared";
  }
  return "none";
}

function hookPost(root) {
  const input = readStdin();
  if (!counted(input.tool_name) || !existsSync(crewDir(root))) return;
  try {
    if (afterCall(root, input) === "spent") {
      const message = "Figma refused this call: the seat is out of Figma calls for now. Stop now: write what is done and what is left in the task file, report to Nova, and wait. Do not retry.";
      process.stdout.write(`${JSON.stringify({ hookSpecificOutput: { hookEventName: input.hook_event_name, additionalContext: message } })}\n`);
    }
  } catch {
    // never break a session
  }
}

export function statusLine(calls, limits, now = Date.now(), spent = null) {
  const s = standing(calls, limits, now);
  const parts = [`Figma: ${s.day}/${limits.day} in 24h`, `${s.minute}/${limits.minute} this minute`, `${s.left} left before the crew stops at ${limits.stop}`];
  if (s.day > 0) parts.push(`the oldest frees up at ${clock(calls[0] + DAY_MS)}`);
  if (spent) parts.push(`Figma refused calls at ${clock(spent.since)}, next test call at ${clock(probeAt(spent))}`);
  return parts.join(" · ");
}

const HOOK_EVENTS = { PreToolUse: "hook", PostToolUse: "hook-post", PostToolUseFailure: "hook-post" };

/** The settings with this hook in PreToolUse and after each call, everyone else's hooks kept exactly as they are. */
export function withBudgetHook(settings) {
  const next = { ...settings, hooks: { ...(settings?.hooks ?? {}) } };
  for (const [event, cmd] of Object.entries(HOOK_EVENTS)) {
    const groups = Array.isArray(next.hooks[event]) ? next.hooks[event] : [];
    const kept = [];
    for (const group of groups) {
      const hooks = (group?.hooks ?? []).filter((h) => !/figma-budget\.mjs/.test(h?.command ?? ""));
      if (hooks.length > 0) kept.push({ ...group, hooks });
    }
    kept.push({ matcher: MATCHER, hooks: [{ type: "command", command: `node "$CLAUDE_PROJECT_DIR/${HOOK_REL}" ${cmd}`, timeout: 10 }] });
    next.hooks[event] = kept;
  }
  return next;
}

/** Copy this file into the crew folder and wire the hook. Returns the lines to print; throws on a broken settings file. */
export function install(root, self = fileURLToPath(import.meta.url)) {
  const lines = [];
  const copy = path.join(root, HOOK_REL);
  const mine = readFileSync(self, "utf8");
  const theirs = read(copy);
  if (path.resolve(self) === path.resolve(copy) || theirs === mine) lines.push(`${HOOK_REL}: already there`);
  else {
    mkdirSync(path.dirname(copy), { recursive: true });
    copyFileSync(self, copy);
    lines.push(`${HOOK_REL}: ${theirs === null ? "added" : "updated"}`);
  }

  const file = path.join(root, ".claude", "settings.json");
  let settings = {};
  const before = read(file);
  if (before !== null) {
    try {
      settings = JSON.parse(before);
    } catch {
      throw new Error(".claude/settings.json is not valid JSON: fix it and run install again");
    }
  }
  const json = `${JSON.stringify(withBudgetHook(settings), null, 2)}\n`;
  if (before === json) lines.push(".claude/settings.json: Figma budget hooks already there");
  else {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, json);
    lines.push(".claude/settings.json: Figma budget hooks added (sessions already open load them when they restart)");
  }
  return lines;
}

function main(argv) {
  const args = argv.slice(2);
  const cmd = args[0] ?? "status";
  const i = args.indexOf("--root");
  const root = projectRoot(i >= 0 ? args[i + 1] : null);
  if (cmd === "hook") return hook(root);
  if (cmd === "hook-post") return hookPost(root);

  const now = Date.now();
  const limits = loadLimits(root);
  const calls = readCalls(root, now);
  const spent = readSpent(root);
  if (cmd === "status") {
    if (args.includes("--json")) console.log(JSON.stringify({ ...standing(calls, limits, now), oldest: calls[0] ?? null, spent }));
    else console.log(statusLine(calls, limits, now, spent));
  } else if (cmd === "check") {
    const s = standing(calls, limits, now);
    if (spent && now < probeAt(spent)) {
      console.log(`Figma: Figma itself refused calls at ${clock(spent.since)}. The next test call goes through at ${clock(probeAt(spent))}.`);
      process.exit(2);
    } else if (spent) console.log(`Figma: Figma refused calls at ${clock(spent.since)}; a test call is due now (the next counted Figma call is it).`);
    else if (s.left >= limits.floor) console.log(`Figma: ${s.left} calls left, enough for a Figma job (floor ${limits.floor}).`);
    else {
      console.log(`Figma: ${s.left} calls left, under the floor of ${limits.floor}. ${limits.floor} are free again at ${clock(freeAt(calls, limits, limits.floor, now))}.`);
      process.exit(2);
    }
  } else if (cmd === "install") {
    try {
      for (const line of install(root)) console.log(line);
    } catch (e) {
      console.error(e.message);
      process.exit(1);
    }
  } else {
    console.error("usage: figma-budget.mjs hook | hook-post | status [--json] | check | install [--root <dir>]");
    process.exit(1);
  }
}

// realpath on both sides: through a symlinked skill folder (aistack add --link) the two differ
if (process.argv[1] && realpathSync(path.resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) main(process.argv);
