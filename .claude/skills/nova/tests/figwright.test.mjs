// Tests for figwright.mjs, which adds figwright (Figma through a desktop plugin, outside the MCP
// limits) to a Nova project.
//
//   node --test skills/nova/tests/
//
// Every test runs install in a temporary project with a stub `npx` first on PATH that logs its
// arguments and writes the two skills the way `npx skills add` does, so nothing needs a network.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { FIGWRIGHT, SERVER_CONFIG, withApproval, withServer } from "../engine/figwright.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "engine", "figwright.mjs");

function setup(t, { fail = false } = {}) {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), "nova-figwright-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const bin = path.join(root, ".stubbin");
  mkdirSync(bin);
  const skills = fail
    ? "exit 1"
    : `for s in figma-build figma-codegen; do mkdir -p .claude/skills/$s; print -r -- "---" > .claude/skills/$s/SKILL.md; done`;
  writeFileSync(path.join(bin, "npx"), `#!/bin/zsh\nprint -r -- "$*" >> "${root}/.npx.log"\n${skills}\n`);
  chmodSync(path.join(bin, "npx"), 0o755);
  return { root, env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } };
}

const run = (root, env) => spawnSync("node", [cli, "install", "--root", root], { encoding: "utf8", env });
const json = (root, rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const npxCalls = (root) => {
  try {
    return readFileSync(path.join(root, ".npx.log"), "utf8").trim().split("\n");
  } catch {
    return [];
  }
};

test("install adds the server, approves it and adds the skills; a second run changes nothing", (t) => {
  const { root, env } = setup(t);
  writeFileSync(path.join(root, ".mcp.json"), JSON.stringify({ mcpServers: { other: { command: "x" } } }));
  const first = run(root, env);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /\.mcp\.json: figwright server added/);
  assert.match(first.stdout, /settings\.json: figwright enabled$/m);
  assert.match(first.stdout, /figwright skills added \(figma-build, figma-codegen\)/);
  assert.match(first.stdout, /restart/);
  assert.deepEqual(json(root, ".mcp.json").mcpServers, { other: { command: "x" }, figwright: SERVER_CONFIG });
  assert.deepEqual(json(root, ".claude/settings.json").enabledMcpjsonServers, ["figwright"]);
  assert.deepEqual(npxCalls(root), ["-y skills add awdr74100/figwright/skills --agent claude-code --skill * --copy --yes"]);

  const second = run(root, env);
  assert.equal(second.status, 0);
  assert.doesNotMatch(second.stdout, / added|restart/);
  assert.match(second.stdout, /figwright already enabled/);
  assert.equal(npxCalls(root).length, 1, "skills already there: npx is not run again");
});

test("skills from an older figwright are added again once, then left alone", (t) => {
  const { root, env } = setup(t);
  for (const s of ["figma-build", "figma-codegen"]) {
    mkdirSync(path.join(root, ".claude", "skills", s), { recursive: true });
    writeFileSync(path.join(root, ".claude", "skills", s, "SKILL.md"), "old");
  }
  const stamp = path.join(root, "project-management", "nova", "log", "figwright-skills");
  mkdirSync(path.dirname(stamp), { recursive: true });
  writeFileSync(stamp, "0.7.0\n");
  const first = run(root, env);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, new RegExp(`figwright skills updated for figwright ${FIGWRIGHT.replaceAll(".", "\\.")}`));
  assert.match(first.stdout, /restart/);
  assert.equal(readFileSync(stamp, "utf8").trim(), FIGWRIGHT);
  assert.equal(npxCalls(root).length, 1);
  const second = run(root, env);
  assert.match(second.stdout, /figwright skills already there/);
  assert.equal(npxCalls(root).length, 1, "stamped: npx is not run again");
});

test("a failed refresh keeps the old skills and tries again next time", (t) => {
  const { root, env } = setup(t, { fail: true });
  for (const s of ["figma-build", "figma-codegen"]) {
    mkdirSync(path.join(root, ".claude", "skills", s), { recursive: true });
    writeFileSync(path.join(root, ".claude", "skills", s, "SKILL.md"), "old");
  }
  const r = run(root, env);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /figwright skills NOT updated .* the next session tries again/);
  run(root, env);
  assert.equal(npxCalls(root).length, 2);
});

test("a failed skills add is reported, the rest still lands", (t) => {
  const { root, env } = setup(t, { fail: true });
  const r = run(root, env);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /figwright skills NOT added/);
  assert.equal(json(root, ".mcp.json").mcpServers.figwright.command, "npx");
});

test("a broken .mcp.json is refused and left alone", (t) => {
  const { root, env } = setup(t);
  writeFileSync(path.join(root, ".mcp.json"), "{ nope");
  const r = run(root, env);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /\.mcp\.json is not valid JSON/);
  assert.equal(readFileSync(path.join(root, ".mcp.json"), "utf8"), "{ nope");
});

test("the team's own figwright entry and approval choices are kept", () => {
  const mine = { mcpServers: { figwright: { command: "/opt/bin/figwright-mcp" } } };
  assert.deepEqual(withServer(mine), mine);
  assert.deepEqual(withApproval({ enableAllProjectMcpServers: true }), { enableAllProjectMcpServers: true });
  assert.deepEqual(withApproval({ disabledMcpjsonServers: ["figwright"] }), { disabledMcpjsonServers: ["figwright"] });
  assert.deepEqual(withApproval({ enabledMcpjsonServers: ["a"], model: "opus" }), { enabledMcpjsonServers: ["a", "figwright"], model: "opus" });
});
