// node --test skills/nova/tests/clean.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { KEEP, finish, sweep } from "../engine/clean.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "engine", "clean.mjs");

function put(file, text = "x") {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
}

// A project with one task, T-012, that has every kind of folder a task collects.
function project(t, { id = "T-012", done = false } = {}) {
  const root = realpathSync(mkdtempSync(path.join(os.tmpdir(), "nova-clean-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const crew = path.join(root, "project-management", "nova");
  const task = path.join(crew, "tasks", ...(done ? ["done"] : []), id);
  for (const f of ["mockups/a.tsx", "proof/p.txt", "build-proof/b.txt", "audit/v.webm", "qa/q.txt", "tools/t.sh", "handoff/spec.md", "figma/f.json", "shots/cited.jpg", "history.md"])
    put(path.join(task, f));
  put(`${task}.md`, `# ${id}\n\nsee shots/cited.jpg\n\n## Log\n- started\n\n## Commit\nabc\n`);
  put(path.join(crew, "spikes", id, "try.ts"));
  return { root, crew, task, id };
}

function git(root, ...args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
}
function repo(root) {
  git(root, "init", "-q");
  git(root, "config", "user.email", "t@example.com");
  git(root, "config", "user.name", "T");
  writeFileSync(path.join(root, ".gitignore"), "project-management/nova/spikes/\n");
  git(root, "add", "-A");
  git(root, "commit", "-q", "-m", "task");
}
const has = (p, ...f) => existsSync(path.join(p, ...f));

test("finish clears everything but the record, and the task's spikes", (t) => {
  const p = project(t);
  const r = finish(p.task);
  for (const d of ["mockups", "proof", "build-proof", "audit", "qa", "tools"]) assert.ok(!has(p.task, d), `${d} should be gone`);
  assert.ok(!has(p.crew, "spikes", "T-012"));
  for (const f of ["handoff/spec.md", "figma/f.json", "shots/cited.jpg", "history.md"]) assert.ok(has(p.task, f), `${f} should stay`);
  assert.ok(existsSync(`${p.task}.md`));
  assert.deepEqual(r.cleared.map((c) => c.rel).sort(), ["spikes/T-012", "tasks/T-012/audit", "tasks/T-012/build-proof", "tasks/T-012/mockups", "tasks/T-012/proof", "tasks/T-012/qa", "tasks/T-012/tools"]);
  assert.ok(r.cleared.every((c) => c.bytes > 0));
  assert.deepEqual(KEEP, ["handoff", "shots", "figma"]);
});

test("a picture a kept document cites stays where it is; uncited pictures and all source go", (t) => {
  const p = project(t);
  put(path.join(p.task, "mockups", "states", "empty.png"));
  put(path.join(p.task, "mockups", "other.png"));
  put(path.join(p.task, "mockups", "frames.tsx"));
  put(path.join(p.task, "handoff", "spec.md"), "see mockups/states/empty.png and mockups/frames.tsx\n");
  finish(p.task);
  assert.ok(has(p.task, "mockups", "states", "empty.png"));
  assert.ok(!has(p.task, "mockups", "frames.tsx"));
  assert.ok(!has(p.task, "mockups", "other.png"));
  assert.ok(!has(p.task, "mockups", "a.tsx"));
});

test("finish writes one Log line naming what it cleared", (t) => {
  const p = project(t);
  const r = finish(p.task);
  const line = "- cleared at Finish: audit, build-proof, mockups, proof, qa, spikes, tools (not in git)";
  assert.equal(r.note, line);
  const text = readFileSync(`${p.task}.md`, "utf8");
  assert.match(text, /## Log\n- started\n- cleared at Finish: [^\n]+\n\n## Commit\nabc\n$/);
  assert.ok(text.includes(line));

  const q = project(t);
  repo(q.root);
  const head = git(q.root, "rev-parse", "--short", "HEAD");
  assert.equal(finish(q.task).note, `- cleared at Finish: audit, build-proof, mockups, proof, qa, spikes, tools (in git at ${head})`);
});

test("a task file with no Log section gets one", (t) => {
  const p = project(t);
  writeFileSync(`${p.task}.md`, "# T-012\n");
  finish(p.task);
  assert.match(readFileSync(`${p.task}.md`, "utf8"), /^# T-012\n\n## Log\n- cleared at Finish: [^\n]+\n$/);
});

test("--dry clears nothing and writes no Log line", (t) => {
  const p = project(t);
  const before = readFileSync(`${p.task}.md`, "utf8");
  const r = finish(p.task, { dry: true });
  assert.equal(r.cleared.length, 7);
  assert.equal(r.note, null);
  assert.ok(has(p.task, "mockups", "a.tsx") && has(p.crew, "spikes", "T-012", "try.ts"));
  assert.equal(readFileSync(`${p.task}.md`, "utf8"), before);
});

test("a symlinked mockups folder is unlinked, its target left whole", (t) => {
  const p = project(t);
  put(path.join(p.root, "src", "keep.tsx"));
  rmSync(path.join(p.task, "mockups"), { recursive: true });
  symlinkSync(path.join(p.root, "src"), path.join(p.task, "mockups"));
  put(path.join(p.root, "elsewhere", "e.ts"));
  symlinkSync(path.join(p.root, "elsewhere"), path.join(p.task, "proof", "link"));
  finish(p.task);
  assert.ok(!has(p.task, "mockups") && !has(p.task, "proof"));
  assert.ok(has(p.root, "src", "keep.tsx") && has(p.root, "elsewhere", "e.ts"));
});

test("in a git repo, a file that was never committed is held and named", (t) => {
  const p = project(t);
  repo(p.root);
  put(path.join(p.task, "mockups", "new.tsx"));
  writeFileSync(path.join(p.task, "proof", "p.txt"), "changed since the commit");
  const r = finish(p.task);
  assert.ok(!has(p.task, "mockups", "a.tsx"));
  assert.ok(has(p.task, "mockups", "new.tsx") && has(p.task, "proof", "p.txt"));
  assert.deepEqual(r.held, ["tasks/T-012/mockups/new.tsx", "tasks/T-012/proof/p.txt"]);
  assert.ok(!has(p.crew, "spikes", "T-012"), "spikes are gitignored scratch: always cleared");
});

test("--commit commits only the deletions, by path", (t) => {
  const p = project(t);
  repo(p.root);
  put(path.join(p.root, "other.txt"));
  git(p.root, "add", "other.txt");
  const r = finish(p.task, { commit: true });
  assert.equal(git(p.root, "log", "-1", "--format=%s"), "T-012: clear the finished task's scratch files");
  assert.ok(!git(p.root, "log", "-1", "--format=%B").includes("Co-Authored-By"));
  const files = git(p.root, "show", "--name-only", "--format=", "HEAD").split("\n");
  assert.ok(files.length >= 6 && files.every((f) => f.startsWith("project-management/nova/tasks/T-012/")), files.join(","));
  assert.equal(git(p.root, "diff", "--cached", "--name-only"), "other.txt");
  assert.equal(r.commit, git(p.root, "rev-parse", "--short", "HEAD"));
  assert.equal(finish(p.task, { commit: true }).commit, null, "nothing left: no second commit");
});

test("finish works on a task already in tasks/done, and on one with no folder", (t) => {
  const p = project(t, { done: true });
  const r = finish(p.task);
  assert.ok(!has(p.task, "mockups") && !has(p.crew, "spikes", "T-012"));
  assert.ok(r.cleared.some((c) => c.rel === "tasks/done/T-012/mockups"));

  const q = project(t);
  rmSync(q.task, { recursive: true });
  assert.deepEqual(finish(q.task).cleared.map((c) => c.rel), ["spikes/T-012"]);
  assert.throws(() => finish(path.join(q.crew, "tasks", "T-999")), /No task/);
  assert.throws(() => finish(path.join(q.root, "src")), /Not a Nova task folder/);
});

test("sweep clears only finished tasks and their spikes, and never prunes shots", (t) => {
  const p = project(t, { id: "T-001", done: true });
  put(path.join(p.task, "shots", "uncited.jpg"));
  const open = path.join(p.crew, "tasks", "T-002");
  put(path.join(open, "mockups", "m.tsx"));
  put(`${open}.md`, "# T-002\n");
  put(path.join(p.crew, "spikes", "T-002", "s.ts"));
  put(path.join(p.crew, "tasks", "done", "T-003.md"), "# T-003\n"); // finished, no folder, a spike left behind
  put(path.join(p.crew, "spikes", "T-003", "s.ts"));
  const dry = sweep(p.crew, { dry: true });
  assert.ok(has(p.task, "mockups"), "dry changes nothing");
  assert.deepEqual(dry.tasks.map((x) => x.id), ["T-001", "T-003"]);
  const r = sweep(p.crew);
  assert.ok(!has(p.task, "mockups") && !has(p.crew, "spikes", "T-001") && !has(p.crew, "spikes", "T-003"));
  assert.ok(has(open, "mockups", "m.tsx") && has(p.crew, "spikes", "T-002", "s.ts"));
  assert.ok(has(p.task, "shots", "uncited.jpg"));
  assert.equal(r.rootSpikes, false);
});

test("sweep reports a root spikes folder and never deletes it", (t) => {
  const p = project(t, { done: true });
  put(path.join(p.root, "spikes", "x.ts"));
  assert.equal(sweep(p.crew).rootSpikes, true);
  assert.ok(has(p.root, "spikes", "x.ts"));
});

test("the CLI prints the shots line, then the clean line, and exits 1 with usage on bad arguments", (t) => {
  const p = project(t);
  put(path.join(p.task, "shots", "uncited.jpg"));
  const dry = spawnSync("node", [cli, "finish", p.task, "--dry"], { encoding: "utf8" });
  assert.match(dry.stdout, /^shots · 1 kept · 1 would go: uncited\.jpg\nclean · T-012 · would clear · .*total /);
  const run = spawnSync("node", [cli, "finish", p.task], { encoding: "utf8" });
  assert.match(run.stdout, /^shots · 1 kept · 1 removed: uncited\.jpg\nclean · T-012 · audit [^\n]* · total [^\n]+\n$/);
  assert.equal(spawnSync("node", [cli, "finish", p.task], { encoding: "utf8" }).stdout, "shots · 1 kept · 0 removed\nclean · T-012 · nothing to clear\n");
  put(path.join(p.root, "spikes", "x.ts"));
  const sw = spawnSync("node", [cli, "sweep", p.crew], { encoding: "utf8" });
  assert.match(sw.stdout, /clean · 0 tasks · total 0 KB\nclean · a spikes\/ folder at the project root was left alone: check it and delete it yourself\n$/);
  const bad = spawnSync("node", [cli, "finish"], { encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /usage: node clean\.mjs/);
});

// ---- from the final review: nothing outside one task's folder, and never a file git can't give back

test("finish refuses anything that is not one task's folder, and deletes nothing", (t) => {
  const p = project(t);
  put(path.join(p.crew, "tasks", "done", "T-001", "handoff", "spec.md"));
  put(path.join(p.crew, "tasks", "done", "T-001.md"), "# T-001\n");
  put(path.join(p.crew, "log", "activity.log"));
  for (const bad of ["tasks", "tasks/..", "tasks/done", "log", "tasks/.hidden", "tasks/T-012/handoff", "."])
    assert.throws(() => finish(path.join(p.crew, bad)), /Not a Nova task folder|No task/, bad);
  for (const f of ["tasks/T-012/handoff/spec.md", "tasks/T-012/mockups/a.tsx", "tasks/done/T-001/handoff/spec.md", "tasks/done/T-001.md", "log/activity.log", "spikes/T-012/try.ts"])
    assert.ok(has(p.crew, f), f);
  assert.equal(spawnSync("node", [cli, "finish", path.join(p.crew, "tasks") + "/", "--commit"], { encoding: "utf8" }).status, 1);
});

test("a task folder that is a link is refused, its target untouched", (t) => {
  const p = project(t);
  put(path.join(p.root, "outside", "important.txt"));
  rmSync(p.task, { recursive: true });
  symlinkSync(path.join(p.root, "outside"), p.task);
  assert.throws(() => finish(p.task), /Not a Nova task folder/);
  assert.ok(has(p.root, "outside", "important.txt"));
});

test("an uncommitted file is held however the path is spelled", (t) => {
  const p = project(t);
  repo(p.root);
  const nfd = "café.tsx"; // macOS hands back decomposed names; git reports them composed
  put(path.join(p.task, "mockups", "new.tsx"));
  put(path.join(p.task, "mockups", nfd));
  put(path.join(p.task, "mockups", "sub repo", "x.ts"));
  git(path.join(p.task, "mockups", "sub repo"), "init", "-q");
  // reach the project through a link, as /tmp or a linked ~/Projects would
  const alias = path.join(os.tmpdir(), `nova-clean-alias-${process.pid}`);
  symlinkSync(p.root, alias);
  t.after(() => rmSync(alias, { force: true }));
  const r = finish(path.join(alias, "project-management", "nova", "tasks", "T-012"));
  assert.ok(has(p.task, "mockups", "new.tsx") && has(p.task, "mockups", nfd) && has(p.task, "mockups", "sub repo", "x.ts"));
  assert.ok(!has(p.task, "mockups", "a.tsx"), "the committed file still goes");
  assert.ok(r.held.includes("tasks/T-012/mockups/new.tsx"));
});

test("a file git ignores inside a task folder is held; the spikes folder still goes", (t) => {
  const p = project(t);
  repo(p.root);
  writeFileSync(path.join(p.root, ".gitignore"), "project-management/nova/spikes/\n*.webm\n");
  put(path.join(p.task, "audit", "new.webm"));
  finish(p.task);
  assert.ok(has(p.task, "audit", "new.webm"));
  assert.ok(!has(p.crew, "spikes", "T-012"));
});

test("a repository git cannot read stops the clean-up with nothing deleted", (t) => {
  const p = project(t);
  writeFileSync(path.join(p.root, ".git"), "gitdir: /nonexistent/worktree\n");
  assert.throws(() => finish(p.task), /git/i);
  assert.ok(has(p.task, "mockups", "a.tsx") && has(p.crew, "spikes", "T-012", "try.ts"));
});

test("--commit also commits the pruned shots, leaving no deletion behind", (t) => {
  const p = project(t);
  put(path.join(p.task, "shots", "uncited.jpg"));
  repo(p.root);
  finish(p.task, { commit: true });
  assert.equal(git(p.root, "status", "--short"), "M project-management/nova/tasks/T-012.md");
  assert.ok(git(p.root, "show", "--name-only", "--format=", "HEAD").includes("shots/uncited.jpg"));
});

test("a picture a PRD cites is kept", (t) => {
  const p = project(t);
  put(path.join(p.task, "mockups", "flow.png"));
  put(path.join(p.root, "project-management", "requirements", "PRD-001.md"), "see flow.png\n");
  finish(p.task);
  assert.ok(has(p.task, "mockups", "flow.png"));
});

test("sweep ignores folders in tasks/done that are not tasks", (t) => {
  const p = project(t, { id: "T-001", done: true });
  put(path.join(p.crew, "tasks", "done", "2026-11", "T-9", "handoff", "spec.md"));
  put(path.join(p.crew, "tasks", "done", "notes", "keep.txt"));
  const r = sweep(p.crew);
  assert.deepEqual(r.tasks.map((x) => x.id), ["T-001"]);
  assert.ok(has(p.crew, "tasks", "done", "2026-11", "T-9", "handoff", "spec.md") && has(p.crew, "tasks", "done", "notes", "keep.txt"));
});
