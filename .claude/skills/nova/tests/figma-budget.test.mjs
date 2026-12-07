// Tests for figma-budget.mjs, the hook that counts a project's Figma calls and stops the crew
// before Figma's own limit does.
//
//   node --test skills/nova/tests/
//
// Every test writes its own call log into a temporary project; the hook runs as Claude Code runs
// it, with the call on stdin and CLAUDE_PROJECT_DIR set.

import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { DEFAULTS, HOOK_REL, counted, decide, freeAt, isRateLimit, jobDir, jobKey, logDir, parseLimits, readCalls, readJob, readSpent, spentFile, withBudgetHook } from "../engine/figma-budget.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "engine", "figma-budget.mjs");
const FIGMA = "mcp__plugin_figma_figma__get_screenshot";
const HOUR = 60 * 60 * 1000;

function setup(t, profile = null) {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), "nova-figma-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(path.join(root, "project-management", "nova"), { recursive: true });
  if (profile) writeFileSync(path.join(root, "project-management", "nova", "profile.md"), profile);
  return root;
}

// `n` calls spread from `from` ms ago to `to` ms ago, written where the hook writes them.
function seed(root, n, from, to = from, now = Date.now()) {
  mkdirSync(logDir(root), { recursive: true });
  for (let i = 0; i < n; i++) {
    const t = now - from + (n > 1 ? Math.round(((from - to) * i) / (n - 1)) : 0);
    const day = new Date(t).toISOString().slice(0, 10);
    writeFileSync(path.join(logDir(root), `${day}.log`), `${t}\n`, { flag: "a" });
  }
}

function hook(root, tool = FIGMA, env = {}, extra = {}) {
  const r = spawnSync("node", [cli, "hook"], {
    input: JSON.stringify({ hook_event_name: "PreToolUse", tool_name: tool, tool_input: {}, ...extra }),
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: root, FIGMA_BUDGET_OFF: "", ...env },
  });
  return { status: r.status, out: r.stdout, err: r.stderr };
}

// The hook after a call: `result` is the tool's response, or with `error` a failed call.
function post(root, { tool = FIGMA, result = { content: [{ type: "text", text: "ok" }] }, error = null } = {}) {
  const input = error === null
    ? { hook_event_name: "PostToolUse", tool_name: tool, tool_input: {}, tool_response: result }
    : { hook_event_name: "PostToolUseFailure", tool_name: tool, tool_input: {}, error };
  const r = spawnSync("node", [cli, "hook-post"], {
    input: JSON.stringify(input),
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
  });
  return { status: r.status, out: r.stdout, err: r.stderr };
}

// A refusal from Figma on record, `since` ms ago, the last test call `probe` ms ago (0: none yet).
function markSpent(root, since, probe = 0, now = Date.now()) {
  mkdirSync(path.dirname(spentFile(root)), { recursive: true });
  writeFileSync(spentFile(root), JSON.stringify({ since: now - since, probe: probe ? now - probe : 0 }));
}

const count = (root) => readCalls(root).length;

test("limits come from the profile's figma budget line, defaults otherwise", () => {
  assert.deepEqual(parseLimits(null), DEFAULTS);
  assert.deepEqual(parseLimits("## Design\ntool: figma\n"), DEFAULTS);
  assert.deepEqual(parseLimits("figma budget: 600/day · 20/min · warn 450 · stop 580 · floor 60\n"), {
    day: 600, minute: 20, warn: 450, stop: 580, floor: 60, job: 10,
  });
  assert.equal(parseLimits("figma budget: 200/day · 10/min · warn 150 · stop 190 · floor 40 · job 6\n").job, 6);
  // a placeholder or a missing part keeps the default; stop never goes past the day
  assert.deepEqual(parseLimits("figma budget: <200/day …>\n").minute, 10);
  assert.equal(parseLimits("figma budget: 100/day\n").stop, 100);
});

test("a call under the warning line goes through quietly and is counted", (t) => {
  const root = setup(t);
  const r = hook(root);
  assert.equal(r.status, 0);
  assert.equal(r.out, "");
  assert.equal(count(root), 1);
});

test("past 150 the agent is told how many are left", (t) => {
  const root = setup(t);
  seed(root, 150, 20 * HOUR, 2 * 60 * 1000);
  const r = hook(root);
  assert.equal(r.status, 0);
  const ctx = JSON.parse(r.out).hookSpecificOutput;
  assert.equal(ctx.hookEventName, "PreToolUse");
  assert.match(ctx.additionalContext, /151 of 200/);
  assert.match(ctx.additionalContext, /39 left/);
  assert.equal(count(root), 151);
});

test("at 190 the call is refused, not counted, and says when calls free up", (t) => {
  const root = setup(t);
  seed(root, 190, 20 * HOUR, 2 * 60 * 1000);
  const r = hook(root);
  assert.equal(r.status, 2);
  assert.match(r.err, /190 of 200/);
  assert.match(r.err, /report to Nova/);
  assert.match(r.err, /free up from \d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC/);
  assert.equal(count(root), 190);
});

test("the 11th call in a minute is refused with how long to wait", (t) => {
  const root = setup(t);
  seed(root, 10, 50 * 1000, 5 * 1000);
  const r = hook(root);
  assert.equal(r.status, 2);
  assert.match(r.err, /10 Figma calls in the last minute/);
  assert.match(r.err, /Wait \d+ seconds/);
});

test("the window rolls: calls older than 24 hours no longer count", (t) => {
  const root = setup(t);
  seed(root, 190, 30 * HOUR, 25 * HOUR);
  seed(root, 5, HOUR);
  assert.equal(count(root), 5);
  assert.equal(hook(root).status, 0);
});

test("FIGMA_BUDGET_OFF=1 lets the call through and still counts it", (t) => {
  const root = setup(t);
  seed(root, 195, 20 * HOUR, 2 * 60 * 1000);
  assert.equal(hook(root, FIGMA, { FIGMA_BUDGET_OFF: "1" }).status, 0);
  assert.equal(count(root), 196);
});

test("tools that aren't Figma are ignored", (t) => {
  const root = setup(t);
  seed(root, 195, 20 * HOUR, 2 * 60 * 1000);
  assert.equal(hook(root, "Bash").status, 0);
  assert.equal(hook(root, "mcp__vercel__deploy").status, 0);
  assert.equal(count(root), 195);
  // the claude.ai connector and a hand-added server are Figma too
  assert.equal(hook(root, "mcp__claude_ai_Figma__get_metadata").status, 2);
  assert.equal(hook(root, "mcp__figma__get_screenshot").status, 2);
});

test("the profile's limits are the ones the hook applies", (t) => {
  const root = setup(t, "## Design\ntool: figma\nfigma budget: 600/day · 20/min · warn 450 · stop 580 · floor 60\n");
  seed(root, 300, 20 * HOUR, 2 * 60 * 1000);
  const r = hook(root);
  assert.equal(r.status, 0);
  assert.equal(r.out, "");
});

test("a broken log or no crew folder never blocks a call", (t) => {
  const root = setup(t);
  mkdirSync(logDir(root), { recursive: true });
  writeFileSync(path.join(logDir(root), `${new Date().toISOString().slice(0, 10)}.log`), "garbage\n\n12abc\n");
  assert.equal(hook(root).status, 0);
  const bare = realpathSync(mkdtempSync(path.join(tmpdir(), "nova-figma-bare-")));
  t.after(() => rmSync(bare, { recursive: true, force: true }));
  assert.equal(hook(bare).status, 0);
  assert.ok(!existsSync(path.join(bare, "project-management")), "nothing is written outside a Nova project");
});

test("logs older than yesterday are deleted", (t) => {
  const root = setup(t);
  seed(root, 1, 72 * HOUR);
  hook(root);
  assert.deepEqual(readdirSync(logDir(root)), [`${new Date().toISOString().slice(0, 10)}.log`]);
});

test("decide and freeAt: refused at stop, free again when the oldest calls age out", () => {
  const now = Date.UTC(2026, 9, 22, 12);
  const calls = Array.from({ length: 190 }, (_, i) => now - 20 * HOUR + i * 60 * 1000);
  assert.equal(decide(calls, DEFAULTS, now, {}).action, "refuse");
  assert.equal(freeAt(calls, DEFAULTS, 1, now), calls[0] + 24 * HOUR);
  assert.equal(freeAt(calls, DEFAULTS, 40, now), calls[39] + 24 * HOUR);
  assert.equal(freeAt(calls.slice(0, 100), DEFAULTS, 40, now), now);
});

test("check exits 2 under the floor and names when the floor is free again", (t) => {
  const root = setup(t);
  seed(root, 160, 20 * HOUR, 2 * 60 * 1000);
  const r = spawnSync("node", [cli, "check", "--root", root], { encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stdout, /30 calls left, under the floor of 40/);
  const ok = spawnSync("node", [cli, "check", "--root", setup(t)], { encoding: "utf8" });
  assert.equal(ok.status, 0);
});

test("status prints one line with the count and the limits", (t) => {
  const root = setup(t);
  seed(root, 12, 3 * HOUR, 10 * 60 * 1000);
  const r = spawnSync("node", [cli, "status", "--root", root], { encoding: "utf8" });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /^Figma: 12\/200 in 24h · 0\/10 this minute · 178 left before the crew stops at 190 · the oldest frees up at /);
  const json = JSON.parse(spawnSync("node", [cli, "status", "--json", "--root", root], { encoding: "utf8" }).stdout);
  assert.equal(json.day, 12);
  assert.equal(json.left, 178);
});

test("withBudgetHook keeps other hooks and replaces only its own", () => {
  const other = { matcher: "Edit|Write", hooks: [{ type: "command", command: "node tracker.mjs pretooluse" }] };
  const old = { matcher: "mcp__figma.*", hooks: [{ type: "command", command: "node old/figma-budget.mjs hook" }] };
  const next = withBudgetHook({ model: "opus", hooks: { PreToolUse: [other, old], Stop: [{ hooks: [] }] } });
  assert.equal(next.model, "opus");
  assert.deepEqual(next.hooks.Stop, [{ hooks: [] }]);
  assert.equal(next.hooks.PreToolUse.length, 2);
  assert.deepEqual(next.hooks.PreToolUse[0], other);
  assert.match(next.hooks.PreToolUse[1].hooks[0].command, new RegExp(`\\$CLAUDE_PROJECT_DIR/${HOOK_REL}" hook$`));
  // run twice, still one of each
  const again = withBudgetHook(next);
  assert.equal(again.hooks.PreToolUse.length, 2);
  assert.equal(again.hooks.PostToolUse.length, 1);
  assert.equal(again.hooks.PostToolUseFailure.length, 1);
});

test("tools Figma exempts and figwright's are not counted", (t) => {
  const root = setup(t);
  seed(root, 195, 20 * HOUR, 2 * 60 * 1000);
  for (const tool of ["mcp__plugin_figma_figma__whoami", "mcp__plugin_figma_figma__create_new_file", "mcp__claude_ai_Figma__generate_figma_design", "mcp__figwright__get_design_context", "mcp__figwright__get_figma_metadata"]) {
    assert.equal(hook(root, tool).status, 0, tool);
  }
  assert.equal(count(root), 195);
  assert.equal(counted("mcp__plugin_figma_figma__get_metadata"), true);
  assert.equal(counted("mcp__plugin_figma_figma__use_figma"), true);
  assert.equal(counted("mcp__figwright__ping"), false);
  assert.equal(counted("Bash"), false);
});

test("Figma's own refusal marks the seat spent and every counted call is refused", (t) => {
  const root = setup(t);
  const r = post(root, { error: "MCP error -32000: Rate limit exceeded (429). Try again later." });
  assert.equal(r.status, 0);
  assert.match(JSON.parse(r.out).hookSpecificOutput.additionalContext, /report to Nova/);
  assert.ok(readSpent(root));
  const refused = hook(root);
  assert.equal(refused.status, 2);
  assert.match(refused.err, /Figma itself refused a call/);
  assert.match(refused.err, /next test call goes through at/);
  assert.equal(count(root), 0);
  // exempt tools and figwright still go through
  assert.equal(hook(root, "mcp__plugin_figma_figma__whoami").status, 0);
  assert.equal(hook(root, "mcp__figwright__get_screenshot").status, 0);
  const check = spawnSync("node", [cli, "check", "--root", root], { encoding: "utf8" });
  assert.equal(check.status, 2);
  assert.match(check.stdout, /refused calls at/);
});

test("a short result naming the limit counts as a refusal; a design that mentions it doesn't", (t) => {
  const root = setup(t);
  post(root, { result: { content: [{ type: "text", text: "You've reached the daily limit for Figma MCP tool calls." }] } });
  assert.ok(readSpent(root));
  const other = setup(t);
  post(other, { result: { content: [{ type: "text", text: `<frame name="API docs">Rate limit: 100 requests</frame>${"x".repeat(5000)}` }] } });
  assert.equal(readSpent(other), null);
  // this hook's own refusal is not Figma's
  post(other, { error: "Figma budget: 10 Figma calls in the last minute (the limit is 10)." });
  assert.equal(readSpent(other), null);
  assert.equal(isRateLimit("Too Many Requests"), true);
  assert.equal(isRateLimit("node 12:34 not found"), false);
});

test("test calls: one 2 minutes after the refusal, then hourly; one that works clears it", (t) => {
  const root = setup(t);
  markSpent(root, 60 * 1000);
  assert.equal(hook(root).status, 2, "too soon for the first test call");

  markSpent(root, 3 * 60 * 1000);
  assert.equal(hook(root).status, 0, "the first test call goes through");
  assert.ok(readSpent(root).probe > 0, "and is recorded");
  assert.equal(hook(root).status, 2, "only one");

  // the test call is refused again: next one in an hour
  post(root, { error: "429 Too Many Requests" });
  assert.equal(hook(root).status, 2);
  markSpent(root, 3 * HOUR, 61 * 60 * 1000);
  const check = spawnSync("node", [cli, "check", "--root", root], { encoding: "utf8" });
  assert.equal(check.status, 0);
  assert.match(check.stdout, /a test call is due now/);
  assert.equal(hook(root).status, 0);

  // it worked: cleared, and the reset time written down
  post(root);
  assert.equal(readSpent(root), null);
  assert.match(readFileSync(path.join(root, "project-management", "nova", "log", "figma-resets.log"), "utf8"), /^refused from .* · taking calls again by .* UTC\n$/);
  assert.equal(hook(root).status, 0);
});

test("decide: spent refuses, a due test call is a probe", () => {
  const now = Date.UTC(2026, 9, 22, 12);
  assert.equal(decide([], DEFAULTS, now, {}, { since: now - 60 * 1000, probe: 0 }).action, "refuse");
  assert.equal(decide([], DEFAULTS, now, {}, { since: now - 5 * 60 * 1000, probe: 0 }).action, "probe");
  assert.equal(decide([], DEFAULTS, now, {}, { since: now - 5 * HOUR, probe: now - 30 * 60 * 1000 }).action, "refuse");
  assert.equal(decide([], DEFAULTS, now, {}, { since: now - 5 * HOUR, probe: now - 61 * 60 * 1000 }).action, "probe");
});

test("install copies the hook, wires settings, and a second run changes nothing", (t) => {
  const root = setup(t);
  mkdirSync(path.join(root, ".claude"));
  writeFileSync(path.join(root, ".claude", "settings.json"), JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: "command", command: "bell" }] }] } }));
  const first = spawnSync("node", [cli, "install", "--root", root], { encoding: "utf8" });
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /figma-budget\.mjs: added/);
  assert.match(first.stdout, /hooks added/);
  assert.ok(existsSync(path.join(root, HOOK_REL)));
  const settings = JSON.parse(readFileSync(path.join(root, ".claude", "settings.json"), "utf8"));
  assert.equal(settings.hooks.Stop[0].hooks[0].command, "bell");
  assert.equal(settings.hooks.PreToolUse.length, 1);
  assert.match(settings.hooks.PostToolUse[0].hooks[0].command, /figma-budget\.mjs" hook-post$/);
  assert.match(settings.hooks.PostToolUseFailure[0].hooks[0].command, /figma-budget\.mjs" hook-post$/);

  const second = spawnSync("node", [cli, "install", "--root", root], { encoding: "utf8" });
  assert.equal(second.status, 0);
  assert.match(second.stdout, /figma-budget\.mjs: already there/);
  assert.match(second.stdout, /hooks already there/);

  // the installed copy runs on its own, as the hook command runs it
  const r = spawnSync("node", [path.join(root, HOOK_REL), "hook"], {
    input: JSON.stringify({ tool_name: FIGMA }),
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
  });
  assert.equal(r.status, 0);
  assert.equal(count(root), 1);
});

test("install refuses a settings file that isn't JSON and leaves it alone", (t) => {
  const root = setup(t);
  mkdirSync(path.join(root, ".claude"));
  writeFileSync(path.join(root, ".claude", "settings.json"), "{ nope");
  const r = spawnSync("node", [cli, "install", "--root", root], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /not valid JSON/);
  assert.equal(readFileSync(path.join(root, ".claude", "settings.json"), "utf8"), "{ nope");
});

test("a job is told to ask Nova from its 10th call on; another session is not", (t) => {
  // a loose minute limit, so a dozen calls in a row stay under it
  const root = setup(t, "figma budget: 200/day · 50/min · warn 150 · stop 190 · floor 40 · job 10\n");
  const job = { session_id: "job-a" };
  for (let i = 1; i <= 9; i++) {
    const r = hook(root, FIGMA, {}, job);
    assert.equal(r.status, 0);
    assert.equal(r.out, "", `call ${i} should be quiet`);
  }
  const tenth = hook(root, FIGMA, {}, job);
  assert.equal(tenth.status, 0);
  assert.match(JSON.parse(tenth.out).hookSpecificOutput.additionalContext, /call 10 .* a crew job may make 10/);
  assert.equal(readJob(root, "job-a"), 10);
  // the warning tells, it never refuses
  assert.equal(hook(root, FIGMA, {}, job).status, 0);
  assert.equal(hook(root, FIGMA, {}, { session_id: "someone-else" }).out, "");
  // a subagent is its own job inside its parent's session
  assert.equal(jobKey({ session_id: "s", agent_id: "a1" }), "a1");
  assert.equal(jobKey({ session_id: "../x" }), "x");
  assert.equal(readJob(root, ""), 0);
});

test("a day-old job count is deleted", (t) => {
  const root = setup(t);
  mkdirSync(jobDir(root), { recursive: true });
  const old = path.join(jobDir(root), "old.log");
  writeFileSync(old, "1\n");
  const past = new Date(Date.now() - 25 * HOUR);
  utimesSync(old, past, past);
  hook(root, FIGMA, {}, { session_id: "new" });
  assert.equal(existsSync(old), false);
  assert.equal(readJob(root, "new"), 1);
});

test("calls made at once still stop at the per-minute limit", async (t) => {
  const root = setup(t);
  seed(root, 6, 40 * 1000, 30 * 1000);
  const once = () =>
    new Promise((resolve) => {
      const child = spawn("node", [cli, "hook"], { env: { ...process.env, CLAUDE_PROJECT_DIR: root, FIGMA_BUDGET_OFF: "" } });
      child.on("close", resolve);
      child.stdin.end(JSON.stringify({ hook_event_name: "PreToolUse", tool_name: FIGMA, tool_input: {} }));
    });
  const codes = await Promise.all(Array.from({ length: 8 }, once));
  assert.equal(codes.filter((c) => c === 0).length, 4);
  assert.equal(codes.filter((c) => c === 2).length, 4);
  assert.equal(count(root), 10);
});
