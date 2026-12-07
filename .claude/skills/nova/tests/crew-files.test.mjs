// Checks on the crew's own instructions (agents/nova and the nova skill), so they can't quietly sprawl or rot.
//
//   node --test skills/nova/tests/
//
// Each file has a line budget. A change that needs more room cuts something else first, or raises the budget
// here in the same commit with the reason in the changelog. A change tried and turned down goes in
// references/rejected-changes.md, so nobody proposes it again blind.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const skill = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
// Installed into a project the layout is the same: .claude/skills/nova and .claude/agents/nova.
const crew = path.join(skill, "..", "..", "agents", "nova");

const BUDGET = {
  [path.join(crew, "AGENT.md")]: 975, // 960 until the clean-up at Finish and the Vercel and Supabase watch (2.2.0)
  [path.join(crew, "build.md")]: 120, // 275 until everything but quick jobs and the commit moved to references/build-full.md
  [path.join(crew, "check.md")]: 160, // 175 until station 6 moved to references/check-build.md
  [path.join(crew, "pixel.md")]: 225, // 260 until the Figma rules moved to references/pixel-figma.md
  [path.join(crew, "scout.md")]: 140,
  [path.join(crew, "note.md")]: 80,
  [path.join(crew, "README.md")]: 120,
  [path.join(crew, "references", "design-rules.md")]: 90,
  [path.join(crew, "references", "proof.md")]: 90,
  [path.join(crew, "references", "figma.md")]: 100,
  [path.join(crew, "references", "desktop.md")]: 50,
  [path.join(crew, "references", "setup-problems.md")]: 45,
  [path.join(crew, "references", "ui-kit.md")]: 55,
  [path.join(crew, "references", "services.md")]: 45,
  [path.join(crew, "references", "build-full.md")]: 175,
  [path.join(crew, "references", "check-build.md")]: 30,
  [path.join(crew, "references", "pixel-figma.md")]: 50,
  [path.join(skill, "references", "init.md")]: 240,
  [path.join(skill, "SKILL.md")]: 330, // 540 until Init moved to references/init.md
};
const MEMBERS = ["AGENT.md", "build.md", "check.md", "pixel.md", "scout.md", "note.md"];

const lines = (file) => readFileSync(file, "utf8").split("\n").length - 1;

test("every crew file stays within its line budget", () => {
  for (const [file, max] of Object.entries(BUDGET)) {
    assert.ok(existsSync(file), `${file} is missing`);
    const n = lines(file);
    assert.ok(n <= max, `${path.basename(file)} has ${n} lines, over its budget of ${max}: cut before adding`);
  }
});

test("every crew member starts with front matter naming it and saying what it does", () => {
  for (const name of MEMBERS) {
    const head = readFileSync(path.join(crew, name), "utf8").split(/^---$/m)[1] ?? "";
    assert.match(head, /^name: [a-z-]+$/m, `${name}: no name in its front matter`);
    assert.match(head, /^description: .{40,}$/m, `${name}: no description in its front matter`);
  }
});

test("every references/ doc the crew points to exists", () => {
  for (const file of Object.keys(BUDGET)) {
    for (const [, doc] of readFileSync(file, "utf8").matchAll(/references\/([a-z0-9-]+\.md)/g)) {
      const found = [path.join(crew, "references", doc), path.join(skill, "references", doc)].some(existsSync);
      assert.ok(found, `${path.basename(file)} points to references/${doc}, which doesn't exist`);
    }
  }
});
