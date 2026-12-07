#!/usr/bin/env node
// Reads how much of a project's Vercel and Supabase plans is used. Node 18 or later, no packages.
//
//   node quota.mjs check [--for deploy|db] [--daily] [--root <dir>]
//
// One line per reading, `<ok|warn|stop|unknown> <service> <meter> [<pct>%]`:
//   stop vercel active-cpu 83%
//   ok supabase status active-healthy
//   unknown vercel not logged in
// `ok none` when the project uses neither. warn from 60% and stop from 80% of the plan, or the
// profile's `usage limits: warn 60, stop 80`. --for deploy reads only Vercel, --for db only
// Supabase. --daily prints today's earlier reading when there is one and calls nothing. Each run
// is appended to project-management/nova/log/usage.log. It always exits 0 (1 for bad arguments):
// the lines are the answer, and a reading it could not get is `unknown`, never a guess.
//
// What the services offer (checked 2026-12-04; only read-only calls are made, and never a login):
//   Vercel    `vercel billing overview --json` gives the plan and the account's status, and
//             `vercel billing usage --json` the period's usage per service, with no limits. So the
//             share is worked out against the Hobby plan's included amounts (HOBBY below, from
//             vercel.com/docs/plans/hobby); on another plan the line is `ok vercel plan <name>`.
//             The fields inside `services` are not documented, so they are read loosely, and a
//             meter whose unit can't be told is left out rather than guessed.
//   Supabase  The Management API has no usage figures. GET /v1/projects/<ref> gives the project's
//             status, which says when it has been paused or taken down; that is the reading. Its
//             numbers are only on the dashboard's Usage page.
// The Vercel CLI runs in the folder that holds .vercel/, with `--global-config .vercel-local` when
// that folder is there. The Supabase token is SUPABASE_ACCESS_TOKEN from the environment or the
// app's .env.local; it is never printed or logged.

import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TIMEOUT_MS = 15000;
const SKIP = new Set(["node_modules", "dist", "build"]);

// [meter, included on Hobby, the unit it is counted in]
const HOBBY = [
  ["fast-data-transfer", 100, "gb"],
  ["fast-origin-transfer", 10, "gb"],
  ["active-cpu", 4, "hours"],
  ["provisioned-memory", 360, "gbhours"],
  ["function-invocations", 1_000_000, "count"],
  ["edge-requests", 1_000_000, "count"],
  ["cdn-requests", 1_000_000, "count"],
  ["image-transformations", 5_000, "count"],
  ["image-cache-reads", 300_000, "count"],
  ["image-cache-writes", 100_000, "count"],
];
const SUPABASE_STOP = ["INACTIVE", "GOING_DOWN", "PAUSING", "REMOVED", "INIT_FAILED", "RESTORE_FAILED", "PAUSE_FAILED"];
const SUPABASE_OK = ["ACTIVE_HEALTHY"];

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const reading = (state, service, meter, pct = null) => ({ state, service, meter, pct });

// The folders that hold .vercel/project.json and supabase/, nearest the root first, four levels down.
export function detect(root) {
  const found = { vercel: null, supabase: null };
  const crew = path.join(root, "project-management", "nova");
  const skip = [path.join(crew, "log"), path.join(crew, "spikes")];
  let level = [root];
  for (let depth = 0; depth <= 4 && level.length && !(found.vercel && found.supabase); depth++) {
    const next = [];
    for (const dir of level) {
      if (!found.vercel && existsSync(path.join(dir, ".vercel", "project.json"))) found.vercel = dir;
      if (!found.supabase && (existsSync(path.join(dir, "supabase", "migrations")) || existsSync(path.join(dir, "supabase", "config.toml")))) found.supabase = dir;
      let entries = [];
      try {
        entries = readdirSync(dir, { withFileTypes: true });
      } catch {}
      for (const e of entries.sort((a, b) => (a.name < b.name ? -1 : 1))) {
        const p = path.join(dir, e.name);
        if (e.isDirectory() && !e.name.startsWith(".") && !SKIP.has(e.name) && !skip.includes(p)) next.push(p);
      }
    }
    level = next;
  }
  return found;
}

export function limits(root) {
  const fallback = { warn: 60, stop: 80 };
  let text = "";
  try {
    text = readFileSync(path.join(root, "project-management", "nova", "profile.md"), "utf8");
  } catch {}
  const m = text.match(/^usage limits\s*:\s*warn\s+(\d+)\s*,\s*stop\s+(\d+)\s*$/im);
  if (!m) return fallback;
  const warn = Number(m[1]);
  const stop = Number(m[2]);
  return warn >= 1 && stop <= 100 && warn < stop ? { warn, stop } : fallback;
}

export function grade(used, limit, { warn, stop }) {
  if (!Number.isFinite(limit) || limit <= 0 || !Number.isFinite(used)) return "ok";
  const pct = (used / limit) * 100;
  return pct >= stop ? "stop" : pct >= warn ? "warn" : "ok";
}

// ---------- Vercel

// Runs the CLI with stdin closed. Stops the moment it asks for a login, and after the timeout.
const LOGIN = /vercel login|no existing credentials|not authenticated|please log ?in|log in to vercel/i;

function vercel(dir, args, env, deadline) {
  return new Promise((resolve) => {
    const config = existsSync(path.join(dir, ".vercel-local")) ? ["--global-config", ".vercel-local"] : [];
    let out = "";
    let err = "";
    let done = false;
    const finish = (r) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try {
        process.kill(-child.pid, "SIGKILL"); // the whole group: a wrapper script's children too
      } catch {
        child.kill("SIGKILL");
      }
      child.stdout?.destroy();
      child.stderr?.destroy();
      resolve(r);
    };
    const child = spawn("vercel", [...config, ...args], { cwd: dir, env: { ...env, CI: "1" }, stdio: ["ignore", "pipe", "pipe"], detached: true });
    const timer = setTimeout(() => finish({ fail: "timed out" }), Math.max(0, deadline - Date.now()));
    const login = () => LOGIN.test(err);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => {
      err += d;
      if (login()) finish({ fail: "not logged in" });
    });
    child.on("error", (e) => finish({ fail: e.code === "ENOENT" ? "not installed" : "no usage numbers" }));
    child.on("close", () => {
      const json = (text) => {
        try {
          return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
        } catch {
          return null;
        }
      };
      // an answer on stdout; a refusal as JSON on stderr ({"status":"error","reason":"permission_denied"…})
      const data = json(out);
      const refused = data?.status === "error" ? data : json(err);
      if (data && data.status !== "error") return finish({ data });
      if (login() || LOGIN.test(out) || /auth/i.test(refused?.reason ?? "")) return finish({ fail: "not logged in" });
      finish({ fail: /permission|forbidden|denied/i.test(refused?.reason ?? "") ? "no access" : "no usage numbers" });
    });
  });
}

// A service entry's amount in the meter's own unit, or null when the unit can't be told.
function amount(entry, kind) {
  let v = entry.usage ?? entry.quantity ?? entry.value ?? entry.total;
  let unit = entry.unit ?? entry.usageUnit ?? "";
  if (v && typeof v === "object") {
    unit = v.unit ?? unit;
    v = v.value ?? v.quantity ?? v.amount;
  }
  if (typeof v === "string") {
    const m = v.trim().match(/^([\d.,]+)\s*(.*)$/);
    if (!m) return null;
    unit = m[2] || unit;
    v = Number(m[1].replace(/,/g, ""));
  }
  if (!Number.isFinite(v)) return null;
  const u = String(unit).trim().toLowerCase();
  if (kind === "count") return u === "k" ? v * 1e3 : u === "m" ? v * 1e6 : v;
  if (kind === "gb") {
    const per = { b: 1e-9, bytes: 1e-9, kb: 1e-6, mb: 1e-3, gb: 1, tb: 1e3 }[u];
    return per === undefined ? null : v * per;
  }
  if (kind === "gbhours") return /gb.?h/.test(u) ? v : null;
  if (/^(ms|milliseconds)$/.test(u)) return v / 3.6e6;
  if (/^(s|sec|secs|seconds)$/.test(u)) return v / 3600;
  if (/^(m|min|mins|minutes)$/.test(u)) return v / 60;
  return /h/.test(u) ? v : null;
}

async function readVercel(dir, env, lim, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  const overview = await vercel(dir, ["billing", "overview", "--json"], env, deadline);
  if (overview.fail) return [reading("unknown", "vercel", overview.fail)];
  const out = [];
  const status = overview.data.status ?? overview.data.billing?.status;
  if (status && slug(status) !== "active") out.push(reading("stop", "vercel", `account ${slug(status)}`));
  const named = overview.data.billing?.plan ?? overview.data.plan;
  const plan = typeof named === "string" ? slug(named) : "";
  if (!plan) return [...out, reading("unknown", "vercel", "plan not readable")];
  if (plan !== "hobby") return [...out, reading("ok", "vercel", `plan ${plan}`)];
  const usage = await vercel(dir, ["billing", "usage", "--json"], env, deadline);
  if (usage.fail) return [...out, reading("unknown", "vercel", usage.fail)];
  // a meter can come as several rows (per region, per project): add them up before grading
  const used = new Map();
  for (const entry of Array.isArray(usage.data.services) ? usage.data.services : []) {
    const name = slug(entry?.name ?? entry?.service ?? entry?.label ?? entry?.id ?? "");
    const row = HOBBY.find(([key]) => name.includes(key));
    const n = row ? amount(entry, row[2]) : null;
    if (n !== null) used.set(row, (used.get(row) ?? 0) + n);
  }
  for (const [row, n] of used) out.push(reading(grade(n, row[1], lim), "vercel", row[0], Math.round((n / row[1]) * 100)));
  return used.size ? out : [...out, reading("unknown", "vercel", "no usage numbers")];
}

// ---------- Supabase

function envFile(dir) {
  const out = {};
  let text = "";
  try {
    text = readFileSync(path.join(dir, ".env.local"), "utf8");
  } catch {}
  for (const l of text.split("\n")) {
    const m = l.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  }
  return out;
}

async function readSupabase(dir, env, timeoutMs) {
  const file = envFile(dir);
  const token = env.SUPABASE_ACCESS_TOKEN || file.SUPABASE_ACCESS_TOKEN;
  if (!token) return [reading("unknown", "supabase", "not logged in")];
  let ref = "";
  try {
    ref = readFileSync(path.join(dir, "supabase", ".temp", "project-ref"), "utf8").trim();
  } catch {}
  if (!ref) {
    const url = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || file.SUPABASE_URL || file.NEXT_PUBLIC_SUPABASE_URL || "";
    ref = url.match(/^https?:\/\/([a-z0-9]+)\.supabase\./i)?.[1] ?? "";
  }
  if (!/^[a-z0-9]+$/i.test(ref)) return [reading("unknown", "supabase", "no project ref")];
  try {
    const res = await fetch(`${env.SUPABASE_API_URL || "https://api.supabase.com"}/v1/projects/${ref}`, {
      headers: { authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.status === 401 || res.status === 403) return [reading("unknown", "supabase", "not logged in")];
    const status = res.ok ? (await res.json().catch(() => ({}))).status : null;
    if (typeof status !== "string") return [reading("unknown", "supabase", "no usage numbers")];
    const state = SUPABASE_OK.includes(status) ? "ok" : SUPABASE_STOP.includes(status) ? "stop" : "warn";
    return [reading(state, "supabase", `status ${slug(status)}`)];
  } catch (e) {
    return [reading("unknown", "supabase", e.name === "TimeoutError" ? "timed out" : "no network")];
  }
}

// ---------- check

export const format = (r) => `${r.state} ${r.service} ${r.meter}${r.pct === null ? "" : ` ${r.pct}%`}`;

function parse(line) {
  const m = line.match(/^(ok|warn|stop|unknown) (\S+) (.*?)(?: (\d+)%)?$/);
  return m ? reading(m[1], m[2], m[3], m[4] === undefined ? null : Number(m[4])) : null;
}

// The latest run logged on this UTC day, per service.
function today(file, services, now) {
  let text = "";
  try {
    text = readFileSync(file, "utf8");
  } catch {}
  const day = new Date(now).toISOString().slice(0, 10);
  const out = [];
  for (const service of services) {
    const rows = text.split("\n").map((l) => l.split(" · ")).filter(([at, line]) => at?.startsWith(day) && line?.split(" ")[1] === service);
    if (!rows.length) return null;
    const last = rows.at(-1)[0];
    out.push(...rows.filter(([at]) => at === last).map(([, line]) => parse(line)).filter(Boolean));
  }
  return out;
}

export async function check(root, { for: purpose, daily = false, env = process.env, now = Date.now(), timeoutMs = TIMEOUT_MS } = {}) {
  const found = detect(root);
  const services = ["vercel", "supabase"].filter((s) => found[s] && (!purpose || (purpose === "deploy") === (s === "vercel")));
  if (!services.length) return [];
  const crew = path.join(root, "project-management", "nova");
  const file = path.join(crew, "log", "usage.log");
  if (daily) {
    const earlier = today(file, services, now);
    if (earlier && !earlier.some((r) => r.state === "unknown")) return earlier;
  }
  const lim = limits(root);
  const out = [];
  if (services.includes("vercel")) out.push(...(await readVercel(found.vercel, env, lim, timeoutMs)));
  if (services.includes("supabase")) out.push(...(await readSupabase(found.supabase, env, timeoutMs)));
  if (existsSync(crew)) {
    mkdirSync(path.dirname(file), { recursive: true });
    const at = new Date(now).toISOString();
    appendFileSync(file, out.map((r) => `${at} · ${format(r)}\n`).join(""));
  }
  return out;
}

async function main(argv) {
  const usage = "usage: node quota.mjs check [--for deploy|db] [--daily] [--root <dir>]";
  const [cmd, ...rest] = argv;
  if (cmd !== "check") throw new Error(usage);
  const opts = {};
  let root;
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--daily") opts.daily = true;
    else if (rest[i] === "--for" && ["deploy", "db"].includes(rest[i + 1])) opts.for = rest[++i];
    else if (rest[i] === "--root" && rest[i + 1]) root = rest[++i];
    else throw new Error(usage);
  }
  for (let d = process.cwd(); !root; d = path.dirname(d)) {
    if (existsSync(path.join(d, "project-management", "nova"))) root = d;
    if (d === path.dirname(d)) break;
  }
  if (!root) {
    try {
      root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    } catch {
      root = process.cwd();
    }
  }
  const out = await check(path.resolve(root), opts);
  console.log(out.length ? out.map(format).join("\n") : "ok none");
  process.exit(0); // never held open by a child that would not die
}

// compared as real paths: the skill folder is often a link (aistack add --link)
if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(path.resolve(process.argv[1]))) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
