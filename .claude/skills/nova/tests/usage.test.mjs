// Tests for usage.mjs, which reads how many tokens a Nova session uses from Claude Code's
// transcript.
//
//   node --test skills/nova/tests/
//
// Every test writes its own transcripts into a temporary config folder.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { describe, findJob, findSelf, readUsage, slug, transcriptDirs, windowFor } from "../engine/usage.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "engine", "usage.mjs");

// One API call: `blocks` lines with the same message id, as Claude Code writes them.
function call(id, { cached = 0, input = 2, created = 0, output = 100, model = "claude-opus-5-5", blocks = 1, sidechain = false, ttl = null } = {}) {
  const usage = { input_tokens: input, cache_creation_input_tokens: created, cache_read_input_tokens: cached, output_tokens: output };
  if (ttl) usage.cache_creation = { ephemeral_1h_input_tokens: ttl === "1h" ? created : 0, ephemeral_5m_input_tokens: ttl === "5m" ? created : 0 };
  const line = JSON.stringify({ type: "assistant", isSidechain: sidechain, message: { id, model, role: "assistant", usage, content: [] } });
  return Array(blocks).fill(line).join("\n");
}

const user = (text) => JSON.stringify({ type: "user", isSidechain: false, message: { role: "user", content: text } });
const agent = (name) => JSON.stringify({ type: "agent-name", agentName: name });

function setup() {
  const home = realpathSync(mkdtempSync(path.join(tmpdir(), "nova-usage-")));
  const root = path.join(home, "project");
  mkdirSync(root);
  const dir = path.join(home, ".claude", "projects", slug(root));
  mkdirSync(dir, { recursive: true });
  const write = (name, lines, age = 0) => {
    const p = path.join(dir, `${name}.jsonl`);
    writeFileSync(p, lines.join("\n") + "\n");
    const t = Date.now() / 1000 - age;
    utimesSync(p, t, t);
    return p;
  };
  return { home, root, dir, write };
}

test("a call written as several lines counts once, and side chains are left out", () => {
  const u = readUsage([
    call("m1", { created: 80_000, blocks: 3 }),
    call("m2", { cached: 80_000, created: 5_000 }),
    call("s1", { cached: 500_000, sidechain: true }),
  ].join("\n"));
  assert.equal(u.calls, 2);
  assert.equal(u.context, 85_002);
  assert.equal(u.processed, 80_002 + 100 + 85_002 + 100);
  assert.equal(u.model, "claude-opus-5-5");
});

test("the percent is of the model's window", () => {
  assert.equal(windowFor("claude-opus-5-5", {}), 1_000_000);
  assert.equal(windowFor("claude-haiku-4-5", {}), 200_000);
  assert.equal(windowFor("claude-sonnet-4-5", {}), 200_000);
  assert.equal(windowFor("claude-opus-4-6", {}), 1_000_000);
  assert.equal(windowFor("claude-opus-5-5", { NOVA_CONTEXT_WINDOW: "200000" }), 200_000);
  assert.equal(describe({ calls: 3, processed: 2_500_000, context: 160_000, model: "claude-opus-5-5" }, {}),
    "16% · 160k context · 2.5M processed · 3 calls");
});

test("transcript folders come from the config dirs that exist, once each", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  const local = path.join(s.root, ".claude-local", "projects", slug(s.root));
  mkdirSync(local, { recursive: true });
  const dirs = transcriptDirs(s.root, { CLAUDE_CONFIG_DIR: path.join(s.home, ".claude") }, s.home);
  assert.deepEqual(dirs, [s.dir, local]);
});

test("Nova's session is the newest of its own id and the newest nova transcript", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  const old = s.write("old", [agent("nova"), call("a", { cached: 400_000 })], 600);
  const worker = s.write("worker", [user("job"), call("b")], 0);
  assert.equal(findSelf([s.dir], "old"), old);
  // after a /clear the id may still name the old session; the new nova transcript wins
  const fresh = s.write("fresh", [agent("nova"), call("c", { cached: 90_000 })], 60);
  assert.equal(findSelf([s.dir], "old"), fresh);
  assert.equal(findSelf([s.dir], undefined), fresh);
  assert.notEqual(findSelf([s.dir], "nope"), worker);
});

test("a job's session is the one whose first prompt names its dispatch id", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  s.write("nova", [agent("nova"), user("go"), call("a"), user("worker-show --dispatch-id ctx_abc1")], 0);
  const job = s.write("job", [user("Orca preamble … --dispatch-id ctx_abc1 --outcome succeeded"), call("b")], 30);
  assert.equal(findJob([s.dir], "ctx_abc1"), job);
  assert.equal(findJob([s.dir], "ctx_other"), null);
});

test("the command prints one line, and fails when nothing is found", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  s.write("job", [user("--dispatch-id ctx_abc1"), call("a", { created: 50_000 }), call("b", { cached: 50_000, created: 10_000 })]);
  const env = { PATH: process.env.PATH, HOME: s.home };
  const r = spawnSync("node", [cli, "job", "ctx_abc1", "--root", s.root], { encoding: "utf8", env });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), "6% · 60k context · 110k processed · 2 calls");
  const none = spawnSync("node", [cli, "self", "--root", s.root], { encoding: "utf8", env });
  assert.equal(none.status, 1);
  assert.match(none.stderr, /Nova's transcript wasn't found/);
});

test("the fresh start, cold calls and the cache's lifetime are read from the calls", () => {
  const u = readUsage([
    call("m1", { created: 90_000, ttl: "1h" }),
    call("m2", { cached: 90_000, created: 2_000, ttl: "1h" }),
    call("m3", { cached: 40_000, created: 60_000, ttl: "5m" }),
  ].join("\n"));
  assert.equal(u.first, 90_002);
  assert.equal(u.cold, 1);
  assert.equal(u.ttl, "5m");
  assert.match(describe(u, {}), / · 1 cold$/);
});
