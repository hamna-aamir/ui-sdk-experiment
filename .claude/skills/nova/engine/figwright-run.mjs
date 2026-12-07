#!/usr/bin/env node
// Chain figwright calls from a script. A job that makes many Figma edits (a whole screen, a sweep
// over every frame of a page) is far quicker as one script than as one tool call at a time: each
// create returns the id the next call needs, and nothing goes through the agent's context. Node 18
// or later, no packages.
//
//   node figwright-run.mjs <script.mjs> [--file <name>] [--root <dir>]
//       runs the script's default export with { call, claimed } and prints what it returns as JSON
//
//   import { connect } from "<nova>/engine/figwright-run.mjs";
//   const fw = await connect({ file: "Shop.Design" });
//   const frame = await fw.call("create_frame", { name: "Home", width: 390, height: 844 });
//   fw.close();
//
// It starts its own figwright server the way the project's .mcp.json does (npx @figwright/mcp@latest
// when that has none) and speaks MCP to it over stdio; the session's own figwright keeps working
// beside it. Every connect claims the file by name (list_files, then use_file with its session id),
// since the plugin is shared by every job and takes a new session id whenever Figma reconnects.
// `--file` names it; without it the one file open is used. Figma desktop drops the plugin's
// connection now and then, so those errors are retried a few times. The plugin's out-of-date warning
// is cut from every answer so JSON answers still parse.

import { spawn } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { projectRoot } from "./figma-budget.mjs";
import { SERVER, SERVER_CONFIG } from "./figwright.mjs";

const DROPPED = /Unable to establish connection|timed out|not connected|No plugin/i;
const OUT_OF_DATE = /\n*⚠️?\s*FIGWRIGHT PLUGIN OUT OF DATE[\s\S]*$/;

/** How the project starts figwright: its .mcp.json entry, else the one install writes. */
export function serverCommand(root) {
  try {
    const entry = JSON.parse(readFileSync(path.join(root, ".mcp.json"), "utf8"))?.mcpServers?.[SERVER];
    if (entry?.command) return { command: entry.command, args: entry.args ?? [], env: entry.env ?? {} };
  } catch {
    // no .mcp.json, or not JSON: the default
  }
  return { ...SERVER_CONFIG, env: {} };
}

/** A tool's answer as a value: the text parts joined, the warning cut, JSON parsed when it is JSON. */
export function answer(result) {
  const text = (result?.content ?? [])
    .filter((c) => c.type === "text")
    .map((c) => c.text)
    .join("")
    .replace(OUT_OF_DATE, "");
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Start a figwright server and claim `file`. Returns { call(name, args), claimed, close() }.
 * `server` replaces the project's command (tests); `wait` is the pause between retries.
 */
export async function connect({ root = projectRoot(null), file = "", server = null, retries = 6, wait = 3000 } = {}) {
  const { command, args, env } = server ?? serverCommand(root);
  const proc = spawn(command, args, { cwd: root, env: { ...process.env, ...env }, stdio: ["pipe", "pipe", "pipe"] });
  const pending = new Map();
  let buf = "";
  let id = 0;
  let exited = null;
  proc.stderr.on("data", (d) => {
    if (process.env.FIGWRIGHT_LOG) process.stderr.write(d);
  });
  proc.on("error", (e) => {
    exited = e;
    for (const p of pending.values()) p.reject(e);
    pending.clear();
  });
  proc.on("exit", (code) => {
    exited = new Error(`figwright server stopped (exit ${code})`);
    for (const p of pending.values()) p.reject(exited);
    pending.clear();
  });
  proc.stdout.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      let m;
      try {
        m = JSON.parse(line);
      } catch {
        continue; // a log line on stdout
      }
      const p = m.id != null && pending.get(m.id);
      if (!p) continue;
      pending.delete(m.id);
      if (m.error) p.reject(new Error(JSON.stringify(m.error)));
      else p.resolve(m.result);
    }
  });
  const send = (msg) => proc.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", ...msg })}\n`);
  const rpc = (method, params) =>
    new Promise((resolve, reject) => {
      if (exited) return reject(exited);
      const k = ++id;
      pending.set(k, { resolve, reject });
      send({ id: k, method, params });
    });

  const close = () => proc.kill();
  try {
    await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "nova-figwright-run", version: "1" } });
    send({ method: "notifications/initialized" });
  } catch (e) {
    close();
    throw e;
  }

  const once = async (name, a) => {
    const r = await rpc("tools/call", { name, arguments: a });
    // An old plugin ignores arguments it doesn't know and still answers ok: stop rather than build on that.
    if ((r?.content ?? []).some((c) => c.type === "text" && OUT_OF_DATE.test(c.text)))
      throw new Error(
        `${name}: the figwright plugin is out of date for this server, so its results are unverified. ` +
          "Replace the plugin's manifest.json and dist from the latest release zip, close the plugin and run it again, then rerun the script.",
      );
    const value = answer(r);
    if (r?.isError) throw new Error(`${name}: ${String(typeof value === "string" ? value : JSON.stringify(value)).slice(0, 600)}`);
    return value;
  };
  const call = async (name, a = {}) => {
    for (let i = 0; ; i++) {
      try {
        return await once(name, a);
      } catch (e) {
        if (exited || i >= retries || !DROPPED.test(e.message)) throw e;
        await sleep(wait * (i + 1));
      }
    }
  };

  let claimed;
  for (let i = 0; ; i++) {
    try {
      const open = (await call("list_files", {}))?.files ?? [];
      const hit = file ? open.find((f) => f.fileName === file) : open.length === 1 ? open[0] : null;
      if (!hit) {
        const names = open.map((f) => f.fileName).join(", ") || "none";
        throw new Error(file ? `${file} is not open in Figma desktop (open: ${names})` : `name the file with --file (open: ${names})`);
      }
      claimed = await call("use_file", { sessionId: hit.sessionId });
      break;
    } catch (e) {
      // The plugin can take a few seconds to list a file after Figma reconnects.
      if (exited || i >= retries || (!file && !DROPPED.test(e.message))) {
        close();
        throw e;
      }
      await sleep(wait);
    }
  }
  return { call, claimed, close };
}

async function main(argv) {
  const args = argv.slice(2);
  const opt = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args.splice(i, 2)[1] : null;
  };
  const file = opt("--file") ?? "";
  const root = projectRoot(opt("--root"));
  const script = args[0];
  if (!script) {
    console.error("usage: figwright-run.mjs <script.mjs> [--file <name>] [--root <dir>]");
    process.exit(1);
  }
  let fw;
  try {
    const run = (await import(pathToFileURL(path.resolve(script)).href)).default;
    if (typeof run !== "function") throw new Error(`${script} has no default export to run`);
    fw = await connect({ root, file });
    const out = await run({ call: fw.call, claimed: fw.claimed });
    if (out !== undefined) console.log(typeof out === "string" ? out : JSON.stringify(out, null, 2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  } finally {
    fw?.close();
  }
}

// realpath on both sides: through a symlinked skill folder (aistack add --link) the two differ
if (process.argv[1] && realpathSync(path.resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) main(process.argv);
