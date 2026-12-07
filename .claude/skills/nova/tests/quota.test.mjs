// node --test skills/nova/tests/quota.test.mjs
// No network and no real accounts: a stub `vercel` on PATH and a local server as SUPABASE_API_URL.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { check, detect, grade, limits } from "../engine/quota.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "engine", "quota.mjs");
const TOKEN = "sbp_secret123";

function put(file, text = "") {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
}

function project(t, { vercel = true, supabase = true } = {}) {
  const root = realpathSync(mkdtempSync(path.join(os.tmpdir(), "nova-quota-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  put(path.join(root, "project-management", "nova", "profile.md"), "# Nova profile\n");
  const app = path.join(root, "apps", "web");
  if (vercel) put(path.join(app, ".vercel", "project.json"), "{}");
  if (supabase) {
    put(path.join(app, "supabase", "config.toml"));
    put(path.join(app, "supabase", ".temp", "project-ref"), "abcdefghij\n");
  }
  return { root, app, log: path.join(root, "project-management", "nova", "log", "usage.log") };
}

// A stand-in `vercel`: the script body runs with the real arguments, which it also appends to calls.log.
function stubVercel(t, body) {
  const bin = realpathSync(mkdtempSync(path.join(os.tmpdir(), "nova-quota-bin-")));
  t.after(() => rmSync(bin, { recursive: true, force: true }));
  const calls = path.join(bin, "calls.log");
  writeFileSync(path.join(bin, "vercel"), `#!/bin/sh\necho "$@" >> "${calls}"\n${body}\n`);
  chmodSync(path.join(bin, "vercel"), 0o755);
  return { PATH: `${bin}:/usr/bin:/bin`, calls: () => (existsSync(calls) ? readFileSync(calls, "utf8") : "") };
}
const HOBBY = `case "$*" in
  *overview*) echo '{"billing":{"plan":"hobby"},"status":"active"}' ;;
  *usage*) echo '{"services":[{"name":"Fluid Active CPU","usage":{"value":3.32,"unit":"hrs"}},{"name":"Function Invocations","usage":610000},{"name":"Fast Data Transfer","usage":"12 GB"},{"name":"Something New","usage":5}]}' ;;
esac`;

async function supabase(t, handler) {
  const seen = [];
  const server = http.createServer((req, res) => {
    seen.push({ url: req.url, auth: req.headers.authorization });
    handler(req, res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => server.close());
  return { url: `http://127.0.0.1:${server.address().port}`, seen };
}
const json = (body, code = 200) => (req, res) => {
  res.writeHead(code, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};
const line = (r) => r.map((x) => [x.state, x.service, x.meter, x.pct]);

function run(args, env) {
  return new Promise((resolve) => {
    const c = spawn("node", [cli, ...args], { env });
    let stdout = "";
    let stderr = "";
    c.stdout.on("data", (d) => (stdout += d));
    c.stderr.on("data", (d) => (stderr += d));
    c.on("close", (status) => resolve({ status, stdout, stderr }));
  });
}

test("detect finds the Vercel and Supabase folders and skips node_modules and Nova's log", (t) => {
  const p = project(t);
  put(path.join(p.root, "node_modules", "x", ".vercel", "project.json"), "{}");
  put(path.join(p.root, "project-management", "nova", "log", "board", ".vercel", "project.json"), "{}");
  assert.deepEqual(detect(p.root), { vercel: p.app, supabase: p.app });
  const none = project(t, { vercel: false, supabase: false });
  put(path.join(none.root, "node_modules", "x", ".vercel", "project.json"), "{}");
  put(path.join(none.root, "project-management", "nova", "log", "board", ".vercel", "project.json"), "{}");
  assert.deepEqual(detect(none.root), { vercel: null, supabase: null });
});

test("limits reads the profile line and falls back to 60 and 80", (t) => {
  const p = project(t);
  const profile = path.join(p.root, "project-management", "nova", "profile.md");
  assert.deepEqual(limits(p.root), { warn: 60, stop: 80 });
  writeFileSync(profile, "usage limits: warn 50, stop 70\n");
  assert.deepEqual(limits(p.root), { warn: 50, stop: 70 });
  for (const bad of ["usage limits: warn 90, stop 80", "usage limits: warn x", "usage limits: <warn 60, stop 80>", "usage limits: warn 0, stop 150"]) {
    writeFileSync(profile, `${bad}\n`);
    assert.deepEqual(limits(p.root), { warn: 60, stop: 80 }, bad);
  }
});

test("grade: 59 of 100 ok, 60 warn, 79 warn, 80 stop; no real limit is ok", () => {
  const l = { warn: 60, stop: 80 };
  assert.deepEqual([59, 60, 79, 80, 250].map((n) => grade(n, 100, l)), ["ok", "warn", "warn", "stop", "stop"]);
  for (const limit of [0, null, undefined, Infinity, NaN, -5]) assert.equal(grade(50, limit, l), "ok");
  assert.equal(grade(NaN, 100, l), "ok");
});

test("check gives one reading per meter and appends them to log/usage.log", async (t) => {
  const p = project(t);
  const v = stubVercel(t, HOBBY);
  const s = await supabase(t, json({ status: "ACTIVE_HEALTHY" }));
  const r = await check(p.root, { env: { PATH: v.PATH, SUPABASE_ACCESS_TOKEN: TOKEN, SUPABASE_API_URL: s.url } });
  assert.deepEqual(line(r), [
    ["stop", "vercel", "active-cpu", 83],
    ["warn", "vercel", "function-invocations", 61],
    ["ok", "vercel", "fast-data-transfer", 12],
    ["ok", "supabase", "status active-healthy", null],
  ]);
  assert.deepEqual(s.seen, [{ url: "/v1/projects/abcdefghij", auth: `Bearer ${TOKEN}` }]);
  const log = readFileSync(p.log, "utf8").trim().split("\n");
  assert.equal(log.length, 4);
  assert.match(log[0], /^\d{4}-\d\d-\d\dT[\d:.]+Z · stop vercel active-cpu 83%$/);
  assert.match(log[3], / · ok supabase status active-healthy$/);
  assert.ok(!/login/.test(v.calls()), "never starts a login");
});

test("a .vercel-local folder beside .vercel is passed as the CLI's config", async (t) => {
  const p = project(t, { supabase: false });
  mkdirSync(path.join(p.app, ".vercel-local"));
  const v = stubVercel(t, HOBBY);
  await check(p.root, { env: { PATH: v.PATH } });
  assert.ok(v.calls().split("\n").filter(Boolean).every((c) => c.includes("--global-config .vercel-local")), v.calls());
});

test("a meter with no limit or no unit is left out, never NaN; a plan with no table says so", async (t) => {
  const p = project(t, { supabase: false });
  const odd = stubVercel(t, `case "$*" in *overview*) echo '{"billing":{"plan":"hobby"}}' ;; *usage*) echo '{"services":[{"name":"Fast Data Transfer","usage":12},{"name":"Brand New Meter","usage":"9 GB"}]}' ;; esac`);
  assert.deepEqual(line(await check(p.root, { env: { PATH: odd.PATH } })), [["unknown", "vercel", "no usage numbers", null]]);
  const pro = stubVercel(t, HOBBY.replace("hobby", "pro"));
  assert.deepEqual(line(await check(p.root, { env: { PATH: pro.PATH } })), [["ok", "vercel", "plan pro", null]]);
});

test("a blocked Vercel account is a stop", async (t) => {
  const p = project(t, { supabase: false });
  const v = stubVercel(t, HOBBY.replace('"status":"active"', '"status":"blocked"'));
  assert.deepEqual(line(await check(p.root, { env: { PATH: v.PATH } }))[0], ["stop", "vercel", "account blocked", null]);
});

test("vercel missing from PATH gives unknown", async (t) => {
  const p = project(t, { supabase: false });
  assert.deepEqual(line(await check(p.root, { env: { PATH: "/nonexistent" } })), [["unknown", "vercel", "not installed", null]]);
});

test("a vercel that asks to log in gives 'not logged in' at once and starts no login", async (t) => {
  const p = project(t, { supabase: false });
  const v = stubVercel(t, `echo "> No existing credentials found. Starting login flow..." >&2\nexec sleep 60`);
  const started = Date.now();
  assert.deepEqual(line(await check(p.root, { env: { PATH: v.PATH } })), [["unknown", "vercel", "not logged in", null]]);
  assert.ok(Date.now() - started < 5000, "does not wait on the prompt");
});

test("a vercel that hangs silently times out", async (t) => {
  const p = project(t, { supabase: false });
  const v = stubVercel(t, "exec sleep 60");
  const started = Date.now();
  assert.deepEqual(line(await check(p.root, { env: { PATH: v.PATH }, timeoutMs: 400 })), [["unknown", "vercel", "timed out", null]]);
  assert.ok(Date.now() - started < 5000);
});

test("Supabase: no token makes no request; a refused token, a paused project and a dead server each read plainly", async (t) => {
  const p = project(t, { vercel: false });
  const s = await supabase(t, json({ status: "INACTIVE" }));
  assert.deepEqual(line(await check(p.root, { env: { SUPABASE_API_URL: s.url } })), [["unknown", "supabase", "not logged in", null]]);
  assert.equal(s.seen.length, 0);
  writeFileSync(path.join(p.app, ".env.local"), `OTHER=1\nSUPABASE_ACCESS_TOKEN="${TOKEN}"\n`);
  assert.deepEqual(line(await check(p.root, { env: { SUPABASE_API_URL: s.url } })), [["stop", "supabase", "status inactive", null]]);
  assert.equal(s.seen[0].auth, `Bearer ${TOKEN}`, "the token is read from the app's .env.local");
  const denied = await supabase(t, json({ message: "Unauthorized" }, 401));
  assert.deepEqual(line(await check(p.root, { env: { SUPABASE_API_URL: denied.url } })), [["unknown", "supabase", "not logged in", null]]);
  assert.deepEqual(line(await check(p.root, { env: { SUPABASE_API_URL: "http://127.0.0.1:9" } })), [["unknown", "supabase", "no network", null]]);
  rmSync(path.join(p.app, "supabase", ".temp"), { recursive: true });
  assert.deepEqual(line(await check(p.root, { env: { SUPABASE_API_URL: s.url } })), [["unknown", "supabase", "no project ref", null]]);
  writeFileSync(path.join(p.app, ".env.local"), `SUPABASE_ACCESS_TOKEN=${TOKEN}\nNEXT_PUBLIC_SUPABASE_URL=https://zyxwvutsrq.supabase.co\n`);
  await check(p.root, { env: { SUPABASE_API_URL: s.url } });
  assert.equal(s.seen.at(-1).url, "/v1/projects/zyxwvutsrq");
});

test("--daily reuses today's readings and runs nothing", async (t) => {
  const p = project(t, { supabase: false });
  const v = stubVercel(t, HOBBY);
  const first = await check(p.root, { env: { PATH: v.PATH }, daily: true });
  const calls = v.calls();
  const again = await check(p.root, { env: { PATH: "/nonexistent" }, daily: true });
  assert.deepEqual(line(again), line(first));
  assert.equal(v.calls(), calls);
  const tomorrow = await check(p.root, { env: { PATH: "/nonexistent" }, daily: true, now: Date.now() + 86400000 });
  assert.deepEqual(line(tomorrow), [["unknown", "vercel", "not installed", null]]);
});

test("--for deploy leaves Supabase out, --for db leaves Vercel out", async (t) => {
  const p = project(t);
  const v = stubVercel(t, HOBBY);
  const s = await supabase(t, json({ status: "ACTIVE_HEALTHY" }));
  const env = { PATH: v.PATH, SUPABASE_ACCESS_TOKEN: TOKEN, SUPABASE_API_URL: s.url };
  assert.ok((await check(p.root, { env, for: "deploy" })).every((r) => r.service === "vercel"));
  assert.equal(s.seen.length, 0);
  assert.deepEqual(line(await check(p.root, { env, for: "db" })), [["ok", "supabase", "status active-healthy", null]]);
});

test("the CLI prints the lines, exits 0, never shows the token, and says 'ok none' with neither service", async (t) => {
  const p = project(t);
  const v = stubVercel(t, HOBBY);
  const s = await supabase(t, json({ status: "ACTIVE_HEALTHY" }));
  const env = { ...process.env, PATH: `${v.PATH}:${path.dirname(process.execPath)}`, SUPABASE_ACCESS_TOKEN: TOKEN, SUPABASE_API_URL: s.url };
  const r = await run(["check", "--root", p.root], env);
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "stop vercel active-cpu 83%\nwarn vercel function-invocations 61%\nok vercel fast-data-transfer 12%\nok supabase status active-healthy\n");
  assert.ok(![r.stdout, r.stderr, readFileSync(p.log, "utf8")].join("\n").includes(TOKEN));
  const none = project(t, { vercel: false, supabase: false });
  const n = await run(["check", "--root", none.root], env);
  assert.equal(n.stdout, "ok none\n");
  assert.ok(!existsSync(none.log));
  const bad = await run(["check", "--for", "lunch"], env);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /usage: node quota\.mjs check/);
});

test("a Vercel login without access to the team's billing reads 'no access'", async (t) => {
  // what vercel 68 prints (on stderr, exit 1) when the logged-in account can't see the team
  const p = project(t, { supabase: false });
  const v = stubVercel(t, `echo '{"status":"error","reason":"permission_denied","message":"Couldn'"'"'t complete the invoices command.","data":{"httpStatus":403}}' >&2\nexit 1`);
  assert.deepEqual(line(await check(p.root, { env: { PATH: v.PATH } })), [["unknown", "vercel", "no access", null]]);
  const out = stubVercel(t, `echo '{"status":"error","reason":"not_authenticated","message":"Run vercel login."}' >&2\nexit 1`);
  assert.deepEqual(line(await check(p.root, { env: { PATH: out.PATH } })), [["unknown", "vercel", "not logged in", null]]);
});

// ---- from the final review: never `ok` on a guess, never a hung process, never a stale unknown

test("rows for the same meter are added up before grading", async (t) => {
  const p = project(t, { supabase: false });
  const v = stubVercel(t, `case "$*" in *overview*) echo '{"billing":{"plan":"hobby"}}' ;; *usage*) echo '{"services":[{"name":"Function Invocations","usage":500000},{"name":"Function Invocations (iad1)","usage":500000}]}' ;; esac`);
  assert.deepEqual(line(await check(p.root, { env: { PATH: v.PATH } })), [["stop", "vercel", "function-invocations", 100]]);
});

test("a plan that can't be read is unknown, never ok", async (t) => {
  const p = project(t, { supabase: false });
  for (const overview of ["{}", '{"billing":{"plan":{"id":"x"}}}', '{"billing":{"plan":""}}']) {
    const v = stubVercel(t, `echo '${overview}'`);
    assert.deepEqual(line(await check(p.root, { env: { PATH: v.PATH } })), [["unknown", "vercel", "plan not readable", null]], overview);
  }
});

test("harmless words on stderr don't read as a login prompt", async (t) => {
  const p = project(t, { supabase: false });
  const v = stubVercel(t, `echo "Changelog in https://vercel.com/changelog" >&2\n${HOBBY}`);
  assert.equal(line(await check(p.root, { env: { PATH: v.PATH } }))[0][2], "active-cpu");
});

test("a timed-out vercel wrapper leaves no process behind", async (t) => {
  const p = project(t, { supabase: false });
  const pidFile = path.join(p.root, "pid");
  const v = stubVercel(t, `sleep 30 &\necho $! > "${pidFile}"\nwait`); // a wrapper script, not exec: the sleep is a grandchild
  const started = Date.now();
  assert.deepEqual(line(await check(p.root, { env: { PATH: v.PATH }, timeoutMs: 3000 })), [["unknown", "vercel", "timed out", null]]);
  assert.ok(Date.now() - started < 5000, "one deadline for the whole read");
  await new Promise((r) => setTimeout(r, 200));
  const pid = Number(readFileSync(pidFile, "utf8"));
  assert.throws(() => process.kill(pid, 0), "the sleep it started is gone");
});

test("--daily does not reuse a reading that was unknown", async (t) => {
  const p = project(t, { supabase: false });
  assert.deepEqual(line(await check(p.root, { env: { PATH: "/nonexistent" }, daily: true })), [["unknown", "vercel", "not installed", null]]);
  const v = stubVercel(t, HOBBY);
  assert.equal(line(await check(p.root, { env: { PATH: v.PATH }, daily: true }))[0][0], "stop");
});

test("a spike holding .vercel is not taken for the project", (t) => {
  const p = project(t, { vercel: false, supabase: false });
  put(path.join(p.root, "project-management", "nova", "spikes", "T-1", ".vercel", "project.json"), "{}");
  assert.deepEqual(detect(p.root), { vercel: null, supabase: null });
});
