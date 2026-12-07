#!/usr/bin/env node
// How many tokens a Nova session uses, read from Claude Code's own transcript. Node 18 or
// later, no packages.
//
//   node usage.mjs self               Nova's own session (the one running this command)
//   node usage.mjs job <dispatch id>  the session of one Orca job (a ctx_… id)
//
//   --root <dir>   the project (default: the git top level of the current folder)
//
// Prints one line: `<pct>% · <context>k context · <processed> processed · <n> calls`, plus
// `· <n> cold` when some calls after the first had to write most of their context to the cache
// again. context is what the session sends with every call now (the % is of the model's window,
// the same figure the status line shows); processed is everything every call sent and got back,
// summed, which is what a long session burns. Exits 1 when no transcript is found.
//
// Transcripts are <config>/projects/<project path with every non-alphanumeric as ->/<session>.jsonl,
// under CLAUDE_CONFIG_DIR, Orca's injected config dir, the project's .claude-local and ~/.claude.
// Nova's session is CLAUDE_CODE_SESSION_ID's transcript, else the newest one that names the
// nova agent. A job's is the one whose first prompt carries Orca's `--dispatch-id <id>`.

import { execFileSync } from "node:child_process";
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync, realpathSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Every current model has a 1M window in Claude Code; Haiku 4.x, Sonnet and Opus up to 4.5 and the
// Claude 3 models have 200k.
const SMALL_WINDOW = /claude-(3|haiku-4|(opus|sonnet)-4($|-[0-5]($|-)))/;

export function windowFor(model, env = process.env) {
  const n = Number(env.NOVA_CONTEXT_WINDOW);
  if (Number.isFinite(n) && n > 0) return n;
  return model && SMALL_WINDOW.test(model) ? 200_000 : 1_000_000;
}

// Sum a transcript's API calls. One call can be written as several lines (one per content
// block), each with the same message id and usage, so calls are counted once per id.
// Side chains (a subagent's calls) are left out: they are counted as the member's job.
export function readUsage(text) {
  const seen = new Set();
  let calls = 0;
  let processed = 0;
  let context = 0;
  let first = 0;
  let cold = 0;
  let ttl = null;
  let model = null;
  for (const line of text.split("\n")) {
    if (!line.includes('"usage"')) continue;
    let rec;
    try {
      rec = JSON.parse(line);
    } catch {
      continue;
    }
    const msg = rec.message;
    if (rec.type !== "assistant" || rec.isSidechain || !msg?.usage) continue;
    const key = msg.id || rec.requestId || rec.uuid;
    if (seen.has(key)) continue;
    seen.add(key);
    const u = msg.usage;
    const sent = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
    calls += 1;
    processed += sent + (u.output_tokens || 0);
    context = sent;
    if (calls === 1) first = sent;
    // most of the context written again: the cache had expired (or was rebuilt by a compaction)
    else if (sent >= 10_000 && (u.cache_creation_input_tokens || 0) * 2 >= sent) cold += 1;
    const cc = u.cache_creation || {};
    if (cc.ephemeral_1h_input_tokens > 0) ttl = "1h";
    else if (cc.ephemeral_5m_input_tokens > 0) ttl = "5m";
    if (msg.model && !msg.model.startsWith("<")) model = msg.model;
  }
  return { calls, processed, context, model, first, cold, ttl };
}

export function slug(dir) {
  return dir.replace(/[^A-Za-z0-9]/g, "-");
}

// The folders that may hold this project's transcripts, existing ones only, no repeats.
export function transcriptDirs(root, env = process.env, home = os.homedir()) {
  const configs = [env.CLAUDE_CONFIG_DIR, env.ORCA_CLAUDE_INJECTED_CONFIG_DIR, path.join(root, ".claude-local"), path.join(home, ".claude")];
  const out = [];
  for (const c of configs) {
    if (!c || !existsSync(c)) continue;
    let real;
    try {
      real = realpathSync(c);
    } catch {
      continue;
    }
    const d = path.join(real, "projects", slug(root));
    if (existsSync(d) && !out.includes(d)) out.push(d);
  }
  return out;
}

function transcripts(dirs) {
  const out = [];
  for (const d of dirs) {
    for (const f of readdirSync(d)) {
      if (!f.endsWith(".jsonl")) continue;
      const p = path.join(d, f);
      out.push({ path: p, mtime: statSync(p).mtimeMs });
    }
  }
  return out.sort((a, b) => b.mtime - a.mtime);
}

function head(file, bytes = 262_144) {
  const fd = openSync(file, "r");
  try {
    const buf = Buffer.alloc(bytes);
    const n = readSync(fd, buf, 0, bytes, 0);
    return buf.subarray(0, n).toString("utf8");
  } finally {
    closeSync(fd);
  }
}

// The session running this command is the one writing its transcript now, so the newest of
// CLAUDE_CODE_SESSION_ID's transcript and the newest nova one wins: after a /clear the id may
// still name the old session, whose full transcript would ask for a clear after every job.
export function findSelf(dirs, sessionId) {
  const own = sessionId ? dirs.map((d) => path.join(d, `${sessionId}.jsonl`)).find((p) => existsSync(p)) : null;
  let best = own ? { path: own, mtime: statSync(own).mtimeMs } : null;
  for (const t of transcripts(dirs)) {
    if (best && t.mtime <= best.mtime) break;
    if (head(t.path).includes('"agentName":"nova"')) {
      best = t;
      break;
    }
  }
  return best ? best.path : null;
}

// The first prompt of an Orca job is Orca's preamble, which spells out the job's dispatch id.
function firstPrompt(text) {
  for (const line of text.split("\n")) {
    if (!line.includes('"type":"user"')) continue;
    try {
      const rec = JSON.parse(line);
      if (rec.type !== "user" || rec.isSidechain) continue;
      const c = rec.message?.content;
      return typeof c === "string" ? c : JSON.stringify(c ?? "");
    } catch {
      return null; // cut off by head(): too long to be a preamble line we can read
    }
  }
  return null;
}

export function findJob(dirs, dispatchId) {
  const needle = `--dispatch-id ${dispatchId}`;
  for (const t of transcripts(dirs)) {
    const text = head(t.path, 1_048_576);
    if (!text.includes(needle)) continue;
    if (firstPrompt(text)?.includes(needle)) return t.path;
  }
  return null;
}

function short(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  return `${Math.round(n / 1000)}k`;
}

export function describe(u, env = process.env) {
  const pct = Math.round((u.context / windowFor(u.model, env)) * 100);
  const cold = u.cold ? ` · ${u.cold} cold` : "";
  return `${pct}% · ${short(u.context)} context · ${short(u.processed)} processed · ${u.calls} calls${cold}`;
}

function gitRoot(cwd) {
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return cwd;
  }
}

function main(argv) {
  let root = null;
  const args = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--root") root = argv[++i];
    else args.push(argv[i]);
  }
  root = path.resolve(root || gitRoot(process.cwd()));
  const dirs = transcriptDirs(root);
  const [cmd, id] = args;
  let file;
  if (cmd === "self" && args.length === 1) file = findSelf(dirs, process.env.CLAUDE_CODE_SESSION_ID);
  else if (cmd === "job" && /^ctx_[A-Za-z0-9]+$/.test(id || "") && args.length === 2) file = findJob(dirs, id);
  else throw new Error("usage: node usage.mjs self | job <dispatch id>  [--root <dir>]");
  if (!file) throw new Error(cmd === "job" ? `No transcript names ${id}.` : "Nova's transcript wasn't found.");
  const u = readUsage(readFileSync(file, "utf8"));
  if (!u.calls) throw new Error("The transcript has no calls yet.");
  console.log(describe(u));
}

// compared as real paths: the skill folder is often a link (aistack add --link, or a linked engine)
if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(path.resolve(process.argv[1]))) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
