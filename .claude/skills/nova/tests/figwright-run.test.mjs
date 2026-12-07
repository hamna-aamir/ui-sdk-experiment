// Tests for figwright-run.mjs, the client that lets a script chain figwright calls.
//
//   node --test skills/nova/tests/
//
// A stand-in figwright server (a small Node script speaking MCP over stdio) answers the calls, so
// no Figma, plugin or network is needed.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { answer, connect, serverCommand } from "../engine/figwright-run.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "engine", "figwright-run.mjs");

// Two files open; `flaky` drops the connection once; `stale` adds the plugin's warning to its JSON.
const FAKE = `
let dropped = false, claimed = null;
const files = [{ fileName: "Shop.Design", sessionId: "s-1" }, { fileName: "Shop.Components", sessionId: "s-2" }];
const reply = (id, result) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result }) + "\\n");
const text = (t, isError = false) => ({ content: [{ type: "text", text: typeof t === "string" ? t : JSON.stringify(t) }], isError });
let buf = "";
process.stdin.on("data", (d) => {
  buf += d;
  let i;
  while ((i = buf.indexOf("\\n")) >= 0) {
    const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
    if (m.method === "initialize") reply(m.id, { protocolVersion: "2025-06-18", capabilities: {} });
    if (m.method !== "tools/call") continue;
    const { name, arguments: a } = m.params;
    if (name === "list_files") reply(m.id, text({ files: process.env.ONE ? files.slice(0, 1) : files }));
    else if (name === "use_file") { claimed = a.sessionId; reply(m.id, text({ ok: true, sessionId: a.sessionId })); }
    else if (name === "create_frame") reply(m.id, text({ nodeId: "1:" + a.n, file: claimed }));
    else if (name === "flaky") { if (!dropped) { dropped = true; reply(m.id, text("Unable to establish connection to Figma", true)); } else reply(m.id, text({ ok: 1 })); }
    else if (name === "stale") reply(m.id, text(JSON.stringify({ ok: 2 }) + "\\n\\n⚠️ FIGWRIGHT PLUGIN OUT OF DATE: update it"));
    else reply(m.id, text("unknown tool " + name, true));
  }
});
`;

function setup(t) {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), "nova-fwrun-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(path.join(root, "fake.mjs"), FAKE);
  // the project's .mcp.json names the server, as figwright.mjs install writes it
  writeFileSync(path.join(root, ".mcp.json"), JSON.stringify({ mcpServers: { figwright: { command: process.execPath, args: [path.join(root, "fake.mjs")] } } }));
  return root;
}

test("the server command comes from .mcp.json, npx when it has none", (t) => {
  const root = setup(t);
  assert.equal(serverCommand(root).command, process.execPath);
  assert.deepEqual(serverCommand(path.join(root, "nowhere")), { command: "npx", args: ["-y", "@figwright/mcp@latest"], env: {} });
});

test("answers: text joined, JSON parsed, the out-of-date warning cut", () => {
  assert.deepEqual(answer({ content: [{ type: "text", text: '{"a":' }, { type: "text", text: "1}" }] }), { a: 1 });
  assert.deepEqual(answer({ content: [{ type: "text", text: '{"a":1}\n\n⚠️ FIGWRIGHT PLUGIN OUT OF DATE …' }] }), { a: 1 });
  assert.equal(answer({ content: [{ type: "text", text: "done" }] }), "done");
});

test("connect claims the named file, chains calls and retries a dropped connection", async (t) => {
  const root = setup(t);
  const fw = await connect({ root, file: "Shop.Components", wait: 10 });
  t.after(() => fw.close());
  assert.equal(fw.claimed.sessionId, "s-2");
  const a = await fw.call("create_frame", { n: 1 });
  const b = await fw.call("create_frame", { n: Number(a.nodeId.split(":")[1]) + 1 });
  assert.deepEqual(b, { nodeId: "1:2", file: "s-2" });
  assert.deepEqual(await fw.call("flaky"), { ok: 1 });
  await assert.rejects(fw.call("stale"), /stale: the figwright plugin is out of date/);
  await assert.rejects(fw.call("nope"), /nope: unknown tool nope/);
});

test("with two files open and none named, it says which are open", async (t) => {
  const root = setup(t);
  await assert.rejects(connect({ root, wait: 10 }), /name the file with --file \(open: Shop\.Design, Shop\.Components\)/);
});

test("a file that isn't open fails after the retries", async (t) => {
  const root = setup(t);
  await assert.rejects(connect({ root, file: "Other", retries: 1, wait: 10 }), /Other is not open in Figma desktop/);
});

test("the command line runs a script's default export and prints its result", (t) => {
  const root = setup(t);
  writeFileSync(
    path.join(root, "draw.mjs"),
    "export default async ({ call, claimed }) => { const f = await call('create_frame', { n: 7 }); return { claimed: claimed.sessionId, id: f.nodeId }; };",
  );
  const r = spawnSync("node", [cli, path.join(root, "draw.mjs"), "--root", root], { encoding: "utf8", env: { ...process.env, ONE: "1" } });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), { claimed: "s-1", id: "1:7" });
  const bad = spawnSync("node", [cli, path.join(root, "fake.mjs"), "--root", root], { encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /has no default export/);
});
