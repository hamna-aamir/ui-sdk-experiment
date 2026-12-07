// Tests for stats.mjs, which reads where a project's crew spends its time from its activity log.
//
//   node --test skills/nova/tests/stats.test.mjs

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { commitHashes, dispatchedTo, fileTokens, parse, report, stats } from "../engine/stats.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const engine = path.join(here, "..", "engine", "stats.mjs");

// Two tasks the way the crew writes them: T-001's design fails its first QA and is reworked,
// T-002's passes; T-001's build is checked once and fails.
const log = `2026-11-04T10:00:00Z · NOVA · crew checked, run run_1
2026-11-04T10:00:00Z · NOVA · T-001 · DESIGN · Pixel dispatched, model opus
2026-11-04T10:01:00Z · PIXEL · T-001 · started: tool code, standalone mock-ups
2026-11-04T10:20:00Z · PIXEL · T-001 · mock-ups, 40 images and spec written
2026-11-04T10:20:30Z · NOVA · T-001 · DESIGN QA · dispatched Check, model opus, FULL
2026-11-04T10:25:30Z · CHECK · T-001 · Design QA FULL: FAIL, 1 red, 3 orange
2026-11-04T10:26:30Z · NOVA · T-001 · DESIGN · rework dispatched ctx_1
2026-11-04T10:27:00Z · PIXEL · T-001 · rework started: D-R1, D-O1 to D-O3
2026-11-04T10:37:00Z · PIXEL · T-001 · rework done: 4 findings, 20 shots
2026-11-04T10:37:20Z · NOVA · T-001 · DESIGN QA · re-check dispatched ctx_2
2026-11-04T10:40:20Z · CHECK · T-001 · Design QA PARTIAL re-check 1: PASS WITH NOTES
2026-11-04T10:41:00Z · CHECK · T-001 · correction: the 10:25:30 line is FAIL as written
2026-11-04T11:00:00Z · NOVA · T-002 · DESIGN QA · dispatched Check
2026-11-04T11:04:00Z · CHECK · T-002 · Design QA FULL: PASS WITH NOTES, 0 red
2026-11-04T12:00:00Z · NOVA · T-001 · BUILD · Build dispatched, model opus
2026-11-04T12:01:00Z · build · T-001 · started station 5
2026-11-04T12:21:00Z · build · T-001 · station 5 done, checks green
2026-11-04T13:30:00Z · NOVA · T-001 · BUILD QA · dispatched Check
2026-11-04T13:40:00Z · CHECK · T-001 · station 6 FULL done: FAIL, 2 red
2026-11-04T13:41:00Z · RESUME by someone
not a log line
`;

const c = (tasks, failed, notVerified = 0) => ({ tasks, failed, notVerified });

test("stats reads first-pass reviews, rework, job times and the waits between jobs", () => {
  const s = stats(parse(log), { "T-001": { tokensK: 1000 }, "T-002": { tokensK: 500 } });
  assert.equal(s.tasks, 2);
  const unstated = (n, f) => ({ with: c(0, 0), without: c(0, 0), unstated: c(n, f) });
  assert.deepEqual(s.firstPass.design, { ...c(2, 1), verdicts: 3, unverified: 0, preCheck: unstated(2, 1) });
  assert.deepEqual(s.firstPass.build, { ...c(1, 1), verdicts: 1, unverified: 0, preCheck: unstated(1, 1) });
  assert.equal(s.rework.rounds, 1);
  assert.equal(s.rework.medianS, 600);
  assert.deepEqual(s.rework.by, { PIXEL: 1 });
  assert.equal(s.jobs.PIXEL.n, 2);
  assert.equal(s.jobs.CHECK.n, 4);
  assert.equal(s.jobs.BUILD.medianS, 1260, "dispatch to done, start-up included");
  // start-up: Pixel 60 s, Pixel's rework 30 s, Build 60 s; a verdict as the first line is no start-up
  assert.deepEqual(s.startup, { n: 3, medianS: 60 });
  // hand-on: Pixel done → QA 30 s, FAIL → rework 60 s, rework done → re-check 20 s; the 69 min
  // between the build and its QA is a wait on a person and is left out
  assert.deepEqual(s.handon, { n: 3, medianS: 30 });
  assert.deepEqual(s.tokens, { tasks: 2, k: 1500 });
  // T-001: its first line to its last (no DONE yet); six jobs back to back, 4210 s in all
  assert.deepEqual(s.perTask[0], { id: "T-001", done: false, tookS: 13200, crewS: 4210, jobs: 6, shots: null, code: null, tokensK: 1000 });
});

// The ways Check has written verdicts in a real project: "station 2" for design QA, a re-check
// that names no station, a verdict from a replaced job voided by a later correction, a line
// whose date was lost, NOT VERIFIED, and the fixed form with its pre-check field.
const worded = `2026-11-05T08:46:50Z · CHECK · T-012 · station 2 FULL done: FAIL, 1 red 7 orange 3 yellow
2026-11-05T10:01:35Z · CHECK · T-012 · DESIGN QA re-check 1: PASS 0/0/1
2026-11-05T15:47:48Z · CHECK · T-011 · station 2 FULL done: FAIL, 1 red, 7 orange, 7 yellow
2026-11-05T15:48:23Z · CHECK · T-011 · design QA FULL: FAIL, 2 red 6 orange 6 yellow; stopped early by /nova down
2026-11-05T15:48:40Z · CHECK · T-011 · correction: the 15:48:23 line is from the replaced job ctx_5, its report was never saved; the result is the 15:47:48 line
2026-11-05T17:19:00Z · CHECK · T-012 · station 6 BUILD QA FULL done: FAIL 2/4/2
17:57:34Z · CHECK · T-012 · BUILD QA re-check 1 · PASS WITH NOTES · 0 red 1 orange 2 yellow
2026-11-06T04:41:46Z · CHECK · T-005 · station 6 FULL at 1440: FAIL 🔴3 🟠2 🟡3
2026-11-06T06:50:46Z · CHECK · T-005 · station 6 re-check 1 · NOT VERIFIED · 0 red 0 orange 1 yellow
2026-11-06T07:19:46Z · CHECK · T-005 · re-check 3: B-O3 fixed on production; NOT VERIFIED (acceptance 7)
2026-11-06T09:00:00Z · CHECK · T-020 · Design QA FULL: PASS WITH NOTES · 🔴0 🟠2 🟡1 · pre-check yes
2026-11-06T09:30:00Z · CHECK · T-021 · Build QA FULL: FAIL · 🔴1 🟠0 🟡0 · pre-check yes
2026-11-06T09:40:00Z · CHECK · T-022 · Design QA FULL: FAIL · 🔴2 🟠1 🟡0 · pre-check no
2026-11-06T09:45:00Z · CHECK · T-022 · correction: void the 09:40:00 line (the job was replaced)
2026-11-06T09:50:00Z · CHECK · T-022 · Design QA FULL: FAIL · 🔴1 🟠1 🟡0 · pre-check no
`;

test("stats reads each way Check words a verdict, and leaves out voided ones", () => {
  const ev = parse(worded);
  assert.equal(ev.find((e) => e.clock === "17:57:34").t, Date.parse("2026-11-05T17:57:34Z") / 1000, "a lost date is the line before's");
  const s = stats(ev);
  assert.deepEqual(s.firstPass.design, {
    ...c(4, 3), verdicts: 5, unverified: 0,
    preCheck: { with: c(1, 0), without: c(1, 1), unstated: c(2, 2) },
  });
  assert.deepEqual(s.firstPass.build, {
    ...c(3, 3), verdicts: 6, unverified: 2,
    preCheck: { with: c(1, 1), without: c(0, 0), unstated: c(2, 2) },
  });
  const out = report(s, "x");
  assert.match(out, /Design QA  3 of 4 failed \(75%\) · 5 verdicts in all\n {13}with a pre-check 0 of 1 failed \(0%\) · without 1 of 1 failed \(100%\) · not stated 2 of 2 failed \(100%\)\n/);
  // a side that has none is left out, never written as "none"
  assert.match(out, /Build QA   3 of 3 failed \(100%\) · 6 verdicts in all, 2 not verified\n {13}with a pre-check 1 of 1 failed \(100%\) · not stated 2 of 2 failed \(100%\)\n/);
});

test("the pre-check line counts failures the way the line above it does, not verified apart", () => {
  const ev = parse(`2026-11-07T08:00:00Z · CHECK · T-001 · Build QA FULL: FAIL · 🔴1 · pre-check yes
2026-11-07T08:10:00Z · CHECK · T-002 · Build QA FULL: NOT VERIFIED · 🔴0 · pre-check yes
2026-11-07T08:20:00Z · CHECK · T-003 · Build QA FULL: PASS · 🔴0 · pre-check yes
`);
  const out = report(stats(ev), "x");
  assert.match(out, /Build QA   1 of 3 failed \(33%\), 1 not verified · 3 verdicts in all, 1 not verified\n {13}with a pre-check 1 of 3 failed \(33%\), 1 not verified\n/);
});

// Scout's research runs beside Check's design review on the same task, and Scout's done line was
// written late (after Check's verdict); a request (R-) is no task; a quick job writes no line.
const parallel = `2026-11-07T09:00:00Z · NOVA · T-050 · DESIGN QA · Check dispatched ctx_a
2026-11-07T09:00:10Z · NOVA · T-050 · 5a RESEARCH · Scout dispatched ctx_b
2026-11-07T09:00:30Z · CHECK · T-050 · design QA FULL started
2026-11-07T09:00:40Z · SCOUT · T-050 · 5a pre-build start
2026-11-07T09:20:00Z · CHECK · T-050 · Design QA FULL: FAIL · 🔴1 🟠0 🟡0 · pre-check yes
2026-11-07T09:03:10Z · SCOUT · T-050 · 5a pre-build done
2026-11-07T09:20:30Z · NOVA · T-050 · DESIGN · rework dispatched ctx_c
2026-11-07T09:21:00Z · PIXEL · T-050 · rework started: D-R1
2026-11-07T09:41:00Z · PIXEL · T-050 · rework done: 1 finding
2026-11-07T09:42:00Z · NOVA · T-050 · DESIGN QA · re-check dispatched ctx_d
2026-11-07T09:42:20Z · CHECK · T-050 · Design QA PARTIAL re-check 1: PASS · 🔴0 🟠0 🟡0 · pre-check yes
2026-11-07T09:43:00Z · NOVA · T-050 · DONE · abc1234
2026-11-07T10:00:00Z · NOVA · R-002 · PRD sent to the client
2026-11-07T10:05:00Z · NOVA · T-051 · QUICK · quick job dispatched ctx_e
2026-11-07T10:17:00Z · NOVA · T-051 · DONE · def5678
`;

test("jobs side by side on one task are each timed for their own member", () => {
  const s = stats(parse(parallel));
  assert.equal(s.tasks, 2, "R-002 is a request, not a task");
  assert.deepEqual(s.jobs.CHECK, { n: 2, medianS: 1200 }, "review: its own dispatch to its verdict; re-check 20 s");
  assert.deepEqual(s.jobs.SCOUT, { n: 1, medianS: 180 }, "Scout's dispatch to its late-written done line");
  assert.deepEqual(s.jobs.PIXEL, { n: 1, medianS: 1230 });
  assert.deepEqual(s.rework, { rounds: 1, medianS: 1200, by: { PIXEL: 1 } });
  assert.deepEqual(s.startup, { n: 3, medianS: 30 });
  // Check's FAIL → rework 30 s (Scout had finished earlier), rework done → re-check 60 s
  assert.deepEqual(s.handon, { n: 2, medianS: 60 });
  const [a, b] = s.perTask;
  assert.deepEqual(a, { id: "T-050", done: true, tookS: 2580, crewS: 1200 + 1230 + 20, jobs: 4, shots: null, code: null, tokensK: null });
  assert.deepEqual(b, { id: "T-051", done: true, tookS: 720, crewS: 720, jobs: 1, shots: null, code: null, tokensK: null }, "a quick job with no line of its own runs from dispatch to DONE");
});

test("a dispatch line names its member, else its station does", () => {
  assert.equal(dispatchedTo("DESIGN QA · Check dispatched ctx_1"), "CHECK");
  assert.equal(dispatchedTo("station 7 FAIL 1, Build rework dispatched ctx_2"), "BUILD");
  assert.equal(dispatchedTo("QA FAIL, rework dispatched ctx_3"), null, "a rework after QA is never Check's");
  assert.equal(dispatchedTo("5a RESEARCH · dispatched"), "SCOUT");
  assert.equal(dispatchedTo("station 6 · dispatched ctx_4"), "CHECK");
  assert.equal(dispatchedTo("DESIGN · dispatched, model opus"), "PIXEL");
  assert.equal(dispatchedTo("dispatched ctx_5"), null);
});

test("a task file's tokens and commit hashes", () => {
  assert.equal(fileTokens("Tokens: 0k · 0 runs\n"), null, "the template's 0k is none recorded");
  assert.equal(fileTokens("Tokens: 1.5M · 3 runs\n"), 1500);
  const text = "## Commit\nAdd a page\n57c96c2 (task), d184161 (records). 8755091\n\n## History\nabcdef12\n";
  assert.deepEqual(commitHashes(text), ["57c96c2", "d184161", "8755091"], "an all-digit hash counts; History's don't");
  assert.deepEqual(commitHashes("# T-1\n"), []);
});

test("--since leaves out what came before", () => {
  const s = stats(parse(log, { since: "2026-11-05" }));
  assert.equal(s.tasks, 0);
  assert.equal(s.from, null);
});

test("the command prints a summary for a project and reads each task's files and commits", (t) => {
  const dir = mkdtempSync(path.join(tmpdir(), "nova-stats-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const crew = path.join(dir, "project-management", "nova");
  mkdirSync(path.join(crew, "log"), { recursive: true });
  mkdirSync(path.join(crew, "tasks", "done"), { recursive: true });
  writeFileSync(path.join(crew, "log", "activity.log"), log);
  // the task's commit: 3 lines of app code; the lockfile and the crew's own files don't count
  const git = (...a) => spawnSync("git", ["-C", dir, ...a], { encoding: "utf8" });
  git("init", "-q");
  mkdirSync(path.join(dir, "app"));
  writeFileSync(path.join(dir, "app", "page.tsx"), "a\nb\nc\n");
  writeFileSync(path.join(dir, "package-lock.json"), "{\n}\n".repeat(50));
  writeFileSync(path.join(crew, "tasks", "T-001.md"), "# T-001\n");
  git("add", "-A");
  git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "Add a page");
  const sha = git("rev-parse", "--short", "HEAD").stdout.trim();
  writeFileSync(path.join(crew, "tasks", "T-001.md"), `# T-001\nTokens: 1200k · 5 runs\n\n## Commit\nAdd a page, 2026-11-06\n${sha}\n`);
  // its pictures: every image in its folder, wherever the member put it
  mkdirSync(path.join(crew, "tasks", "T-001", "shots"), { recursive: true });
  mkdirSync(path.join(crew, "tasks", "T-001", "handoff"), { recursive: true });
  writeFileSync(path.join(crew, "tasks", "T-001", "shots", "a-web1440.png"), "");
  writeFileSync(path.join(crew, "tasks", "T-001", "handoff", "b-web390.jpg"), "");
  writeFileSync(path.join(crew, "tasks", "T-001", "handoff", "spec.md"), "");
  writeFileSync(path.join(crew, "tasks", "done", "T-002.md"), "# T-002\nTokens: 0.8M · 2 runs\n");
  // a task the log never mentions isn't in the figures
  writeFileSync(path.join(crew, "tasks", "T-003.md"), "# T-003\nTokens: 5M · 9 runs\n");
  let r = spawnSync("node", [engine, dir], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Design QA  1 of 2 failed \(50%\)/);
  assert.match(r.stdout, /Build QA   1 of 1 failed \(100%\)/);
  assert.match(r.stdout, /Rework rounds  1 · median 10 min \(Pixel 1\)/);
  assert.match(r.stdout, /start-up 60 s \(3\) · hand-on 30 s \(3\)/);
  assert.match(r.stdout, /Tokens  2\.0M across 2 tasks · 1\.0M a task/);
  assert.match(r.stdout, /Per task, median  crew 70 min · 2 pictures · \+3 −0 lines\n/);
  assert.match(r.stdout, /\n  T-001  open, 3 h 40 min so far · crew 70 min \(6 jobs\) · 2 pictures · \+3 −0 in 1 file · 1\.2M tokens\n/);
  assert.match(r.stdout, /\n  T-002  open, 4 min so far · crew 4 min \(1 job\) · 0 pictures · no commit · 800k tokens$/m);
  r = spawnSync("node", [engine, dir, "--json"], { encoding: "utf8" });
  const j = JSON.parse(r.stdout);
  assert.equal(j.tokens.k, 2000);
  assert.deepEqual(j.perTask[0].code, { commits: 1, added: 3, removed: 0, files: 1 });
  r = spawnSync("node", [engine, path.join(dir, "nowhere")], { encoding: "utf8" });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /No Nova crew/);
});
