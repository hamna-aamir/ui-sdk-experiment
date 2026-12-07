#!/usr/bin/env node
// Trims a task's screenshots when it closes. Node 18 or later, no packages.
//
//   node shots.mjs prune <crew>/tasks/<id> [--dry]
//
// Deletes every file in <task>/shots/ whose name no document cites: the task file (<id>.md beside
// the folder), any .md in the task's folder (history.md, handoff/spec.md…) and the PRDs in
// project-management/requirements/. A cited shot is the record and stays. Only shots/ is
// touched (clean.mjs clears the rest of a finished task). Prints `shots · <n> kept · <m> removed[: names]`; --dry removes nothing.

import { existsSync, readdirSync, readFileSync, realpathSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function mdFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) mdFiles(p, out);
    else if (e.isFile() && e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

// The project root: the folder above project-management/ (the task is <root>/project-management/nova/tasks/<id>).
function projectRoot(task) {
  let d = path.resolve(task);
  while (d !== path.dirname(d)) {
    if (path.basename(d) === "project-management") return path.dirname(d);
    d = path.dirname(d);
  }
  return null;
}

export function prune(task, { dry = false } = {}) {
  const dir = path.resolve(task);
  const shots = path.join(dir, "shots");
  if (!existsSync(shots)) return { kept: [], removed: [] };
  const docs = [`${dir}.md`, ...mdFiles(dir)];
  const root = projectRoot(dir);
  if (root) docs.push(...mdFiles(path.join(root, "project-management", "requirements")));
  const text = docs.filter((f) => existsSync(f)).map((f) => readFileSync(f, "utf8")).join("\n");
  const kept = [];
  const removed = [];
  for (const name of readdirSync(shots).sort()) {
    const p = path.join(shots, name);
    if (name.startsWith(".") || !statSync(p).isFile()) continue;
    if (text.includes(name)) kept.push(name);
    else {
      removed.push(name);
      if (!dry) rmSync(p);
    }
  }
  return { kept, removed };
}

function main(argv) {
  const [cmd, task, ...rest] = argv;
  if (cmd !== "prune" || !task || rest.some((a) => a !== "--dry")) throw new Error("usage: node shots.mjs prune <crew>/tasks/<id> [--dry]");
  if (!existsSync(task)) throw new Error(`No task folder at ${task}.`);
  const dry = rest.includes("--dry");
  const { kept, removed } = prune(task, { dry });
  const names = removed.length ? `: ${removed.join(", ")}` : "";
  console.log(`shots · ${kept.length} kept · ${removed.length} ${dry ? "would go" : "removed"}${names}`);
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
