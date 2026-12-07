// node --test skills/nova/tests/shots.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prune } from "../engine/shots.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "engine", "shots.mjs");

function project() {
  const root = mkdtempSync(path.join(os.tmpdir(), "nova-shots-"));
  const tasks = path.join(root, "project-management", "nova", "tasks");
  const task = path.join(tasks, "T-012");
  mkdirSync(path.join(task, "shots"), { recursive: true });
  mkdirSync(path.join(task, "handoff"), { recursive: true });
  mkdirSync(path.join(root, "project-management", "requirements"), { recursive: true });
  for (const f of ["home-empty-ios-light.jpg", "home-error-ios-light.jpg", "home-round1-web-light.jpg", "settings-web-dark.jpg", "frame-03.jpg"])
    writeFileSync(path.join(task, "shots", f), "x");
  writeFileSync(path.join(task, "handoff", "home.png"), "x");
  writeFileSync(`${task}.md`, "# T-012\n- B-R1 fixed: see shots/home-error-ios-light.jpg\n");
  writeFileSync(path.join(task, "history.md"), "Round 1: home-round1-web-light.jpg showed the overlap\n");
  writeFileSync(path.join(root, "project-management", "requirements", "PRD-004-home.md"), "Before: settings-web-dark.jpg\n");
  return { root, task };
}

test("prune keeps the shots a document cites and deletes the rest", (t) => {
  const p = project();
  t.after(() => rmSync(p.root, { recursive: true, force: true }));
  const r = prune(p.task);
  assert.deepEqual(r.kept, ["home-error-ios-light.jpg", "home-round1-web-light.jpg", "settings-web-dark.jpg"]);
  assert.deepEqual(r.removed, ["frame-03.jpg", "home-empty-ios-light.jpg"]);
  assert.deepEqual(readdirSync(path.join(p.task, "shots")).sort(), r.kept);
  assert.ok(existsSync(path.join(p.task, "handoff", "home.png")), "handoff is never touched");
});

test("--dry lists what would go and deletes nothing", (t) => {
  const p = project();
  t.after(() => rmSync(p.root, { recursive: true, force: true }));
  const r = spawnSync("node", [cli, "prune", p.task, "--dry"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), "shots · 3 kept · 2 would go: frame-03.jpg, home-empty-ios-light.jpg");
  assert.equal(readdirSync(path.join(p.task, "shots")).length, 5);
});

test("a task without shots, and a wrong call", (t) => {
  const root = mkdtempSync(path.join(os.tmpdir(), "nova-shots-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const r = spawnSync("node", [cli, "prune", root], { encoding: "utf8" });
  assert.equal(r.stdout.trim(), "shots · 0 kept · 0 removed");
  assert.notEqual(spawnSync("node", [cli, "prune"], { encoding: "utf8" }).status, 0);
  assert.notEqual(spawnSync("node", [cli, "prune", root, "--all"], { encoding: "utf8" }).status, 0);
});
