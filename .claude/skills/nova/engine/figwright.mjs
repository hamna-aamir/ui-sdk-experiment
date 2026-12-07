#!/usr/bin/env node
// figwright for a Nova project: Pixel and Check work in Figma through figwright
// (github.com/awdr74100/figwright), an MCP server that talks to a plugin in Figma desktop over
// 127.0.0.1, so Figma's MCP read limits (200 a day, 10 a minute on a Professional seat) don't
// apply. The official Figma server stays as the fallback, under figma-budget.mjs. Node 18 or
// later, no packages.
//
//   node figwright.mjs install [--root <dir>]   fills gaps only; prints what it did
//
// What install puts in the project, all committed so every teammate's sessions get it:
//   .mcp.json               the figwright server (npx @figwright/mcp@latest)
//   .claude/settings.json   figwright in enabledMcpjsonServers, for people's own sessions (the
//                           crew's run with permissions bypassed, which load .mcp.json servers
//                           without asking)
//   .claude/skills/         figwright's figma-build and figma-codegen, with `npx skills add`
//                           (it also writes skills-lock.json). When the stack's guidance moves to
//                           a newer figwright (FIGWRIGHT), install adds them again, once per
//                           machine (a stamp in the gitignored log/), so the project's copies
//                           teach the tools that release has. Never the skills CLI's `update`:
//                           it installs into every agent's folder it knows.
// The plugin itself is imported by hand in Figma desktop, once per machine: Nova's start-up
// tells the person how when figwright's `ping` finds no plugin.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { projectRoot } from "./figma-budget.mjs";

export const SERVER = "figwright";
export const SERVER_CONFIG = { command: "npx", args: ["-y", "@figwright/mcp@latest"] };
export const SKILLS = ["figma-build", "figma-codegen"];
const SKILLS_SOURCE = "awdr74100/figwright/skills";
// The figwright release Pixel's and Check's guidance was checked against. Raise it with that guidance.
export const FIGWRIGHT = "0.8.0";
const stampFile = (root) => path.join(root, "project-management", "nova", "log", "figwright-skills");

function read(file) {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

function readJson(root, rel) {
  const before = read(path.join(root, rel));
  if (before === null) return { before, value: {} };
  try {
    return { before, value: JSON.parse(before) };
  } catch {
    throw new Error(`${rel} is not valid JSON: fix it and run install again`);
  }
}

function writeJson(root, rel, before, value) {
  const json = `${JSON.stringify(value, null, 2)}\n`;
  if (before === json) return false;
  mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  writeFileSync(path.join(root, rel), json);
  return true;
}

/** The MCP config with the figwright server; one already there is kept as the team set it. */
export function withServer(mcp) {
  const servers = { ...(mcp?.mcpServers ?? {}) };
  if (!servers[SERVER]) servers[SERVER] = SERVER_CONFIG;
  return { ...mcp, mcpServers: servers };
}

/** The settings with figwright approved, unless every project server already is or the team turned it off. */
export function withApproval(settings) {
  if (settings?.enableAllProjectMcpServers === true) return settings;
  if ((settings?.disabledMcpjsonServers ?? []).includes(SERVER)) return settings;
  const enabled = Array.isArray(settings?.enabledMcpjsonServers) ? settings.enabledMcpjsonServers : [];
  if (enabled.includes(SERVER)) return settings;
  return { ...settings, enabledMcpjsonServers: [...enabled, SERVER] };
}

const skillsThere = (root) => SKILLS.every((s) => existsSync(path.join(root, ".claude", "skills", s, "SKILL.md")));

/** Add figwright to the project. Returns the lines to print; throws on a broken JSON file. */
export function install(root, env = process.env) {
  const lines = [];
  let changed = false;

  const mcp = readJson(root, ".mcp.json");
  if (writeJson(root, ".mcp.json", mcp.before, withServer(mcp.value))) {
    lines.push(".mcp.json: figwright server added");
    changed = true;
  } else lines.push(".mcp.json: figwright server already there");

  const settingsRel = path.join(".claude", "settings.json");
  const settings = readJson(root, settingsRel);
  if (writeJson(root, settingsRel, settings.before, withApproval(settings.value))) {
    lines.push(".claude/settings.json: figwright enabled");
    changed = true;
  } else lines.push(".claude/settings.json: figwright already enabled");

  const there = skillsThere(root);
  if (there && (read(stampFile(root)) ?? "").trim() === FIGWRIGHT) lines.push(".claude/skills: figwright skills already there");
  else {
    const r = spawnSync("npx", ["-y", "skills", "add", SKILLS_SOURCE, "--agent", "claude-code", "--skill", "*", "--copy", "--yes"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...env, DO_NOT_TRACK: "1" },
      timeout: 180000,
    });
    if (r.status === 0 && skillsThere(root)) {
      mkdirSync(path.dirname(stampFile(root)), { recursive: true });
      writeFileSync(stampFile(root), `${FIGWRIGHT}\n`);
      lines.push(`.claude/skills: figwright skills ${there ? `updated for figwright ${FIGWRIGHT}` : "added"} (${SKILLS.join(", ")})`);
      changed = true;
    } else if (there) lines.push(`.claude/skills: figwright skills NOT updated for figwright ${FIGWRIGHT} (npx skills add ${SKILLS_SOURCE} failed); the next session tries again`);
    else lines.push(`.claude/skills: figwright skills NOT added (npx skills add ${SKILLS_SOURCE} failed); run it from the project root when the network is back`);
  }

  if (changed) lines.push("Sessions already open load figwright when they restart. The plugin is imported once per machine in Figma desktop.");
  return lines;
}

function main(argv) {
  const args = argv.slice(2);
  const i = args.indexOf("--root");
  const root = projectRoot(i >= 0 ? args[i + 1] : null);
  if (args[0] !== "install") {
    console.error("usage: figwright.mjs install [--root <dir>]");
    process.exit(1);
  }
  try {
    for (const line of install(root)) console.log(line);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}

// realpath on both sides: through a symlinked skill folder (aistack add --link) the two differ
if (process.argv[1] && realpathSync(path.resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) main(process.argv);
