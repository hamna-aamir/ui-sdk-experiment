#!/usr/bin/env node
// Clears what a finished task no longer needs. Node 18 or later, no packages.
//
//   node clean.mjs finish <crew>/tasks/<id> [--dry] [--commit]
//   node clean.mjs sweep <crew> [--dry] [--commit]
//
// finish: trims the task's shots (shots.mjs), then deletes <crew>/spikes/<id>/ and everything in
// the task's folder that is not its record. The record is the task file (<id>.md beside the
// folder), the .md files directly in the folder (history.md), handoff/, shots/, figma/, and any
// picture whose name a kept document or a PRD cites, left where it is so the link still works. In
// a git repo it deletes only what git can give back: a file that is committed and unchanged. Any
// other file (untracked, ignored, changed since) is left and named; spikes/ always goes. It takes
// only <crew>/tasks/<id> or <crew>/tasks/done/<id>, with a task file beside it, and refuses a
// folder that is a link. When git can't read the repository it stops and deletes nothing. It writes
// one line under the task file's ## Log saying what went and the commit that still has it. Run it
// before the task moves to tasks/done/: after an uncommitted move git sees every file as new, and
// they would all be held.
// sweep: the same for every task with a task file in <crew>/tasks/done/ (shots untouched) and for the spikes of
// finished tasks. A spikes/ folder at the project root is reported, never deleted.
// --commit: commits just the deletions of tracked files (the pruned shots too), by path. Never pushes.
// --dry: prints what would go and changes nothing.

import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prune } from "./shots.mjs";

export const KEEP = ["handoff", "shots", "figma"];
const PICTURE = /\.(png|jpe?g|webp|gif|svg|pdf)$/i;

const posix = (p) => p.split(path.sep).join("/");

// <root>/project-management/nova, from any path inside it.
function crewOf(p) {
  let d = path.resolve(p);
  while (d !== path.dirname(d)) {
    if (path.basename(d) === "nova" && path.basename(path.dirname(d)) === "project-management") return d;
    d = path.dirname(d);
  }
  throw new Error(`Not a Nova task folder: ${p}`);
}

function git(cwd, args, input) {
  return execFileSync("git", args, { cwd, encoding: "utf8", input, stdio: ["pipe", "pipe", "ignore"], maxBuffer: 1 << 28, env: { ...process.env, GIT_LITERAL_PATHSPECS: "1" } });
}

// macOS hands file names back decomposed and git reports them composed: compare them composed.
const key = (p) => p.normalize("NFC");

// What git can give back in a folder: the files it tracks that are unchanged since the last commit.
// null when the folder is in no repository at all. A repository git can't read throws, so that
// nothing is deleted on a guess.
function gitState(dir) {
  let top;
  try {
    top = realpathSync(git(dir, ["rev-parse", "--show-toplevel"]).trim());
  } catch {
    for (let d = dir; ; d = path.dirname(d)) {
      if (existsSync(path.join(d, ".git"))) throw new Error(`git could not read the repository at ${d}: nothing was cleared.`);
      if (d === path.dirname(d)) return null;
    }
  }
  const abs = (rel) => key(path.join(top, rel));
  const tracked = new Set(git(top, ["ls-files", "-z", "--full-name", "--", dir]).split("\0").filter(Boolean).map(abs));
  const changed = new Set();
  const parts = git(top, ["status", "--porcelain", "-z", "--untracked-files=all", "--", dir]).split("\0");
  for (let i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    const xy = parts[i].slice(0, 2);
    changed.add(abs(parts[i].slice(3)));
    if (xy.includes("R") || xy.includes("C")) changed.add(abs(parts[++i] ?? "")); // the path it came from
  }
  let head = null;
  try {
    head = git(top, ["rev-parse", "--short", "HEAD"]).trim();
  } catch {}
  return { top, head, tracked, safe: (p) => tracked.has(key(p)) && !changed.has(key(p)) };
}

function mdText(files) {
  return files.filter((f) => existsSync(f)).map((f) => readFileSync(f, "utf8")).join("\n");
}
function mdIn(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) mdIn(path.join(dir, e.name), out);
    else if (e.isFile() && e.name.endsWith(".md")) out.push(path.join(dir, e.name));
  }
  return out;
}

// Deletes p (a file, a link or a folder, never following links) unless ctx.keep says a file
// stays. Returns the bytes freed and whether anything was left behind.
function clear(p, ctx) {
  const st = lstatSync(p);
  if (!st.isDirectory()) {
    if (ctx.keep(p, st)) return { bytes: 0, left: true };
    ctx.gone.push(p);
    if (!ctx.dry) unlinkSync(p);
    return { bytes: st.size, left: false };
  }
  let bytes = 0;
  let left = false;
  for (const name of readdirSync(p)) {
    const r = clear(path.join(p, name), ctx);
    bytes += r.bytes;
    left = left || r.left;
  }
  if (!left && !ctx.dry) rmdirSync(p);
  return { bytes, left };
}

function writeNote(file, line) {
  if (!existsSync(file)) return;
  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");
  const at = lines.findIndex((l) => /^## Log\s*$/.test(l));
  if (at < 0) {
    writeFileSync(file, `${text.replace(/\n*$/, "\n")}\n## Log\n${line}\n`);
    return;
  }
  let end = lines.findIndex((l, i) => i > at && /^## /.test(l));
  if (end < 0) end = lines.length;
  while (end > at + 1 && lines[end - 1].trim() === "") end--;
  lines.splice(end, 0, line);
  writeFileSync(file, lines.join("\n").replace(/\n*$/, "\n"));
}

// The task's folder, checked: only <crew>/tasks/<id> or <crew>/tasks/done/<id>, with its task file,
// never a link, never a path that resolves outside the crew folder.
function taskOf(task) {
  const raw = path.resolve(task);
  const crew = crewOf(raw);
  const id = path.basename(raw);
  const parent = path.dirname(raw);
  const no = () => new Error(`Not a Nova task folder: ${task}`);
  if (![path.join(crew, "tasks"), path.join(crew, "tasks", "done")].includes(parent) || id.startsWith(".") || id === "done") throw no();
  if (!existsSync(`${raw}.md`)) throw new Error(`No task at ${task} (no ${id}.md beside it).`);
  const crewReal = realpathSync(crew);
  let dir = null;
  if (existsSync(raw)) {
    if (!lstatSync(raw).isDirectory()) throw no(); // a link, or a file
    dir = realpathSync(raw);
    if (!dir.startsWith(crewReal + path.sep)) throw no();
  }
  return { id, dir, crew: crewReal, file: `${raw}.md`, root: path.dirname(path.dirname(crewReal)) };
}

// One task: what finish and sweep share. Returns the result and the tracked files it deleted.
function clearTask(task, { dry, shots }) {
  const { id, dir, crew, file, root } = taskOf(task);
  const result = { id, cleared: [], held: [], shots: null, note: null, commit: null };
  const rel = (p) => posix(path.relative(crew, p));
  const state = dir ? gitState(dir) : null;
  const gone = [];

  if (dir) {
    if (shots) {
      result.shots = prune(dir, { dry });
      gone.push(...result.shots.removed.map((n) => path.join(dir, "shots", n)));
    }
    const top = readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
    const kept = top.filter((e) => e.isFile() && e.name.endsWith(".md")).map((e) => path.join(dir, e.name));
    const cited = mdText([file, ...kept, ...mdIn(path.join(dir, "handoff")), ...mdIn(path.join(root, "project-management", "requirements"))]);
    const ctx = {
      dry,
      gone,
      keep(p, st) {
        if (st.isFile() && PICTURE.test(p) && cited.includes(path.basename(p))) return true;
        if (state && !state.safe(p)) {
          result.held.push(rel(p));
          return true;
        }
        return false;
      },
    };
    for (const e of top) {
      const p = path.join(dir, e.name);
      if (KEEP.includes(e.name) || kept.includes(p)) continue;
      const before = gone.length;
      const { bytes } = clear(p, ctx);
      if (gone.length > before) result.cleared.push({ rel: rel(p), bytes });
    }
  }

  const spikes = path.join(crew, "spikes", id);
  if (existsSync(spikes) || lstatSync(spikes, { throwIfNoEntry: false })) {
    const { bytes } = clear(spikes, { dry, gone: [], keep: () => false });
    result.cleared.push({ rel: rel(spikes), bytes });
  }

  const tracked = state ? gone.filter((p) => state.tracked.has(key(p))) : [];
  if (result.cleared.length && !dry) {
    const names = [...new Set(result.cleared.map((c) => (c.rel.startsWith("spikes/") ? "spikes" : path.posix.basename(c.rel))))].sort();
    result.note = `- cleared at Finish: ${names.join(", ")} (${tracked.length && state.head ? `in git at ${state.head}` : "not in git"})`;
    writeNote(file, result.note);
  }
  return { result, tracked, top: state?.top };
}

// Commits the deletions of these files and nothing else. Returns the new short hash, or throws.
function commitGone(top, files, message) {
  const spec = files.map((f) => posix(path.relative(top, f))).join("\0");
  git(top, ["commit", "-q", "--pathspec-from-file=-", "--pathspec-file-nul", "-m", message], spec);
  return git(top, ["rev-parse", "--short", "HEAD"]).trim();
}

export function finish(task, { dry = false, shots = true, commit = false } = {}) {
  const { result, tracked, top } = clearTask(task, { dry, shots });
  if (commit && !dry && tracked.length) {
    try {
      result.commit = commitGone(top, tracked, `${result.id}: clear the finished task's scratch files`);
    } catch (e) {
      result.commitError = String(e.message).trim().split("\n").pop();
    }
  }
  return result;
}

export function sweep(crew, { dry = false, commit = false } = {}) {
  const dir = crewOf(path.join(path.resolve(crew), "tasks"));
  const done = path.join(dir, "tasks", "done");
  const ids = existsSync(done)
    ? readdirSync(done, { withFileTypes: true }).filter((e) => e.isFile() && !e.name.startsWith(".") && e.name.endsWith(".md")).map((e) => e.name.replace(/\.md$/, "")).sort()
    : [];
  const out = { tasks: [], rootSpikes: existsSync(path.join(path.dirname(path.dirname(dir)), "spikes")), commit: null };
  const tracked = [];
  let top;
  for (const id of ids) {
    const r = clearTask(path.join(done, id), { dry, shots: false });
    if (!r.result.cleared.length && !r.result.held.length) continue;
    out.tasks.push(r.result);
    tracked.push(...r.tracked);
    top = top || r.top;
  }
  if (commit && !dry && tracked.length) {
    try {
      out.commit = commitGone(top, tracked, "Clear finished tasks' scratch files");
    } catch (e) {
      out.commitError = String(e.message).trim().split("\n").pop();
    }
  }
  return out;
}

const size = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);

function taskLines(r, dry) {
  const lines = [];
  if (r.cleared.length) {
    const parts = r.cleared.map((c) => `${c.rel.startsWith("spikes/") ? "spikes" : path.posix.basename(c.rel)} ${size(c.bytes)}`);
    lines.push(`clean · ${r.id} · ${dry ? "would clear · " : ""}${parts.join(" · ")} · total ${size(r.cleared.reduce((n, c) => n + c.bytes, 0))}`);
  } else lines.push(`clean · ${r.id} · nothing to clear`);
  if (r.held.length) lines.push(`clean · ${r.id} · kept, not in git: ${r.held.slice(0, 5).join(", ")}${r.held.length > 5 ? ` and ${r.held.length - 5} more` : ""}`);
  if (r.commitError) lines.push(`clean · commit failed: ${r.commitError}`);
  return lines;
}

function main(argv) {
  const [cmd, target, ...rest] = argv;
  const usage = "usage: node clean.mjs finish <crew>/tasks/<id> [--dry] [--commit] | sweep <crew> [--dry] [--commit]";
  if (!["finish", "sweep"].includes(cmd) || !target || rest.some((a) => a !== "--dry" && a !== "--commit")) throw new Error(usage);
  const dry = rest.includes("--dry");
  const commit = rest.includes("--commit");
  if (cmd === "finish") {
    const r = finish(target, { dry, commit });
    if (r.shots) {
      const names = r.shots.removed.length ? `: ${r.shots.removed.join(", ")}` : "";
      console.log(`shots · ${r.shots.kept.length} kept · ${r.shots.removed.length} ${dry ? "would go" : "removed"}${names}`);
    }
    console.log(taskLines(r, dry).join("\n"));
    return;
  }
  const r = sweep(target, { dry, commit });
  for (const t of r.tasks) console.log(taskLines(t, dry).join("\n"));
  const total = r.tasks.reduce((n, t) => n + t.cleared.reduce((m, c) => m + c.bytes, 0), 0);
  console.log(`clean · ${r.tasks.filter((t) => t.cleared.length).length} tasks · total ${size(total)}`);
  if (r.commitError) console.log(`clean · commit failed: ${r.commitError}`);
  if (r.rootSpikes) console.log("clean · a spikes/ folder at the project root was left alone: check it and delete it yourself");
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
