#!/usr/bin/env node
// A lean start for Nova and its crew. Node 18 or later, no packages.
//
// Every call a session makes sends its whole start-up text again: the global skill listing,
// every plugin's skills, user MCP servers and hooks. A crew session needs few of them, so it
// starts with the project's own settings only (`--setting-sources project,local`) and gets back
// just what its role uses:
//
//   every role         orca-cli and orchestration (your global skills), Orca's own hooks
//                      (they tell Orca a worker's state), your settings' env
//   nova, pixel, check   the Figma plugin (its skills and server, already logged in); not
//                      build, which builds from Pixel's hand-off and never opens Figma
//   nova, pixel, check, build   agent-desktop
//   pixel              the design skills (better-ui, emil-design-eng, impeccable), the impeccable
//                      plugin and your Mobbin MCP server, when you have one (design references);
//                      the frontend-design plugin only while the project has no DESIGN.md, and
//                      design-taste-frontend only on a `kind: web` project (or no kind yet)
//   check              the judging skills check.md names: impeccable (skill or plugin),
//                      better-ui and ponytail-review (it reviews Build's diff at station 6)
//   build              the skills build.md names (better-ui, emil-design-eng, expo-animation,
//                      ponytail, expo-native-ui unless the profile's `ui kit:` is another kit) and
//                      graft (skill, MCP server and hooks)
//   pixel, build, check   shadcn with a shadcn `ui kit:`, ui-sdk with `ui base: ui-sdk`
//   pixel, build, check, scout, nova   Emil Kowalski's skills, as references/emil-skills.md
//                      in agents/nova hands them out (EMIL below)
//   nova               grilling (its agent file preloads it), ponytail-debt (Finish), a global
//                      time-tracker (aistack leaves it out of a project when you have it globally), your
//                      status line; no idle
//                      compaction, no away summaries, no precomputed compactions (Nova
//                      resets by /clear and the files)
//
// The kept global skills are links in a folder passed with --add-dir, so they keep their own
// names (`grilling`, not `plugin:grilling`) and the members' docs name them as they are.
//
// Each also starts with the 1-hour prompt cache on any login (`ENABLE_PROMPT_CACHING_1H`). Nova
// keeps your claude.ai connectors (Higgsfield, Gmail...); the members start without them
// (`ENABLE_CLAUDEAI_MCP_SERVERS=false`), and Figma comes from its plugin instead.
//
// The project's profile can give a member more, one line per member:
//
//   keep nova: higgsfield, vercel
//   keep pixel: connectors, higgsfield, mobbin
//
// Each name is `connectors` (the claude.ai connectors), an installed plugin, a server in your
// MCP config or a global skill; a name that is none of them is left out. Your own config is only
// read, never changed: what a role gets is written to <crew>/log/lean/<role>-<hash>/
// (settings.json, .claude/skills/ of skill links, mcp.json), which is gitignored.
//
//   node lean.mjs prime <role>                   Nova, right before `orca orchestration
//                                                worker-start`: the next claude started in this
//                                                project's Orca tabs is that member's job
//   node lean.mjs launch [--role <role>] [--config <dir>] [--settings <json or file>]
//                                                the armaze `claude` wrapper: prints the extra
//                                                env and arguments, one per line (`env\tK=V`,
//                                                `arg\t<arg>`), or nothing. Without --role it
//                                                takes the primed role when it is under 2
//                                                minutes old (and removes it). --settings is
//                                                the caller's own --settings, folded in, since
//                                                only the last --settings counts.
//
//   --root <dir>   the project (default: the git top level of the current folder)
//
// NOVA_LEAN=0 turns it off: launch then prints nothing and sessions start with everything.
// Any error also prints nothing, so a start is never blocked by this.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, unlinkSync, utimesSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROLES = ["nova", "pixel", "check", "build", "scout", "note"];
const PRIME_TTL_MS = 120_000;

const DESIGN_SKILLS = ["better-ui", "emil-design-eng", "impeccable"];
// Emil Kowalski's skills (the aistack group "emil") each role uses: agents/nova/references/emil-skills.md.
// A skill a project doesn't have (ask-sonner, say) is simply not there to keep.
const EMIL = {
  pixel: ["apple-design", "choreograph", "prototype", "pick-ui-library"],
  build: ["animate", "choreograph", "gestures", "mobile-native", "animation-performance", "apple-design",
    "pick-ui-library", "ask-sonner", "fix-layout-shift"],
  check: ["review-animations", "break-ui", "animation-performance", "improve-animations", "fix-layout-shift"],
  scout: ["pick-ui-library"],
  nova: ["learn-taste"],
};

// What each role gets back. Skills are folders in the config dir's skills/, plugins are
// installed plugin names, hooks are patterns matched against a hook's command. `project` is what
// readProject finds; left out, nothing is dropped for it.
export function profile(role, project = {}) {
  const p = { skills: ["orca-cli", "orchestration"], plugins: [], hooks: [/orca/i], mcp: [], statusLine: false, nova: false };
  if (["nova", "pixel", "check", "build"].includes(role)) {
    if (role !== "build") p.plugins.push("figma"); // Build never opens Figma: it builds from Pixel's hand-off
    p.skills.push("agent-desktop"); // native apps, simulators, Figma desktop, the browser pass, Nova's chores
  }
  if (role === "pixel") {
    p.skills.push(...DESIGN_SKILLS);
    if (!project.kind || project.kind === "web") p.skills.push("design-taste-frontend"); // web pages only
    if (!project.designMd) p.plugins.push("frontend-design"); // sets a direction; DESIGN.md already has one
    p.plugins.push("impeccable"); // impeccable ships as a plugin too
    p.mcp.push("mobbin"); // design references, when you have it as an MCP server
  }
  // Check judges, it doesn't make: only the skills check.md names (impeccable, better-ui, ponytail-review)
  if (role === "check") {
    p.skills.push("impeccable", "better-ui");
    p.plugins.push("impeccable");
  }
  if (role === "build") {
    p.skills.push("better-ui", "emil-design-eng", "expo-animation", "graft", "ponytail");
    // a native look; a shared kit (shadcn, React Native Reusables) would fight it
    if (!project.uiKit || project.uiKit === "native") p.skills.push("expo-native-ui");
    p.hooks.push(/graft/i);
    p.mcp.push("graft");
  }
  if (role === "check") p.skills.push("ponytail-review");
  // the project's UI kit: shadcn's own skill when a member has it globally, and Vercel's ui-sdk
  // skill when the kit's base is UI SDK (the profile's `ui base:`, references/ui-kit.md)
  if (["pixel", "build", "check"].includes(role)) {
    if (project.uiKit?.includes("shadcn")) p.skills.push("shadcn");
    if (project.uiBase === "ui-sdk") p.skills.push("ui-sdk");
  }
  if (role === "nova") {
    p.skills.push("grilling", "ponytail-debt", "time-tracker"); // a global time-tracker: aistack then leaves it out of the project
    p.statusLine = true;
    p.nova = true;
  }
  p.skills.push(...(EMIL[role] || []));
  return p;
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

// Only the hook commands that match: a matcher group with none left is dropped.
export function keepHooks(hooks, patterns) {
  const out = {};
  for (const [event, groups] of Object.entries(hooks || {})) {
    if (!Array.isArray(groups)) continue;
    const kept = [];
    for (const g of groups) {
      const hs = (g?.hooks || []).filter((h) => patterns.some((re) => re.test(h?.command || "")));
      if (hs.length) kept.push({ ...g, hooks: hs });
    }
    if (kept.length) out[event] = kept;
  }
  return out;
}

// The install path of an installed plugin, by name (any marketplace, any scope).
export function pluginPath(installed, name) {
  const plugins = installed?.plugins || {};
  for (const [id, entries] of Object.entries(plugins)) {
    if (id.split("@")[0] !== name) continue;
    for (const e of [].concat(entries)) if (e?.installPath && existsSync(e.installPath)) return e.installPath;
  }
  return null;
}

// The settings a role starts with: its hooks, the user's env, Nova's status line and quiet
// compaction, then the caller's own --settings on top.
export function leanSettings(user, role, extra = {}) {
  const p = profile(role);
  const s = {};
  if (user?.env && typeof user.env === "object") s.env = { ...user.env };
  // workers run with permissions bypassed; without this the user's own answer to Claude's
  // bypass warning is lost and every worker waits on that prompt
  if (user?.skipDangerousModePermissionPrompt) s.skipDangerousModePermissionPrompt = true;
  const hooks = keepHooks(user?.hooks, p.hooks);
  if (Object.keys(hooks).length) s.hooks = hooks;
  if (p.statusLine && user?.statusLine) s.statusLine = user.statusLine;
  if (p.nova) {
    s.idleCompaction = false;
    s.awaySummaryEnabled = false;
    s.precomputeCompactionEnabled = false;
  }
  return { ...s, ...extra };
}

// What decides a member's optional skills: a DESIGN.md at the root, and the profile's `kind:`,
// `ui kit:` and `ui base:` (a template placeholder counts as unset).
export function readProject(root) {
  let text = "";
  try {
    text = readFileSync(path.join(root, "project-management", "nova", "profile.md"), "utf8");
  } catch {}
  const line = (key) => {
    const v = text.match(new RegExp(`^${key}\\s*:\\s*(.*)$`, "im"))?.[1].trim().toLowerCase();
    return v && !v.startsWith("<") ? v : undefined;
  };
  return { designMd: existsSync(path.join(root, "DESIGN.md")), kind: line("kind"), uiKit: line("ui kit"), uiBase: line("ui base") };
}

// The profile's `keep <member>: <names>` lines, as { member: [names] }. A missing profile, `none`
// and the template's `<...>` placeholder give nothing.
export function readKeep(root) {
  let text;
  try {
    text = readFileSync(path.join(root, "project-management", "nova", "profile.md"), "utf8");
  } catch {
    return {};
  }
  const out = {};
  for (const line of text.split("\n")) {
    const m = line.match(/^keep\s+([a-z]+)\s*:\s*(.*)$/i);
    if (!m || /^</.test(m[2].trim())) continue;
    const role = m[1].toLowerCase();
    const names = m[2].toLowerCase().split(/[\s,]+/).filter((n) => n && n !== "none");
    out[role] = [...new Set([...(out[role] || []), ...names])];
  }
  return out;
}

function userMcp(config, home) {
  // ~/.claude keeps its MCP servers in ~/.claude.json; another config dir keeps them inside itself
  const file = path.resolve(config) === path.join(home, ".claude") ? path.join(home, ".claude.json") : path.join(config, ".claude.json");
  return readJson(file)?.mcpServers || {};
}

function parseExtra(value) {
  if (!value) return {};
  const v = value.trim();
  const parsed = v.startsWith("{") ? JSON.parse(v) : JSON.parse(readFileSync(v, "utf8"));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("--settings must be a JSON object");
  return parsed;
}

// Writes <crew>/log/lean/<role>-<hash>/ and returns the env and arguments that start the role
// lean. The folder is named by its content and never rewritten, so a start can't pull it from
// under a session that is still running; ones untouched for two weeks are removed.
export function build({ root, role, config, home = os.homedir(), extra = {}, keep = [], now = Date.now() }) {
  const p = profile(role, readProject(root));
  const installed = readJson(path.join(config, "plugins", "installed_plugins.json"));
  const servers = userMcp(config, home);
  let connectors = role === "nova";
  for (const name of keep) {
    if (name === "connectors") connectors = true;
    else if (pluginPath(installed, name)) p.plugins.includes(name) || p.plugins.push(name);
    else if (servers[name]) p.mcp.includes(name) || p.mcp.push(name);
    else if (existsSync(path.join(config, "skills", name, "SKILL.md"))) p.skills.includes(name) || p.skills.push(name);
  }
  const skills = [...new Set(p.skills)]
    .map((name) => path.join(config, "skills", name))
    .filter((src) => existsSync(path.join(src, "SKILL.md")))
    .map((src) => [path.basename(src), realpathSync(src)]);
  const user = readJson(path.join(config, "settings.json")) || {};
  const settings = JSON.stringify(leanSettings(user, role, extra), null, 2) + "\n";
  let mcp = null;
  if (p.mcp.length) {
    const kept = Object.fromEntries(p.mcp.filter((n) => servers[n]).map((n) => [n, servers[n]]));
    if (Object.keys(kept).length) mcp = JSON.stringify({ mcpServers: kept }, null, 2) + "\n";
  }
  const base = path.join(root, "project-management", "nova", "log", "lean");
  const hash = createHash("sha1").update(JSON.stringify([settings, skills, mcp])).digest("hex").slice(0, 10);
  const dir = path.join(base, `${role}-${hash}`);
  if (!existsSync(dir)) {
    const tmp = `${dir}.tmp.${process.pid}`;
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(path.join(tmp, ".claude", "skills"), { recursive: true });
    for (const [name, target] of skills) symlinkSync(target, path.join(tmp, ".claude", "skills", name));
    writeFileSync(path.join(tmp, "settings.json"), settings);
    if (mcp) writeFileSync(path.join(tmp, "mcp.json"), mcp);
    try {
      renameSync(tmp, dir);
    } catch {
      rmSync(tmp, { recursive: true, force: true }); // another start made the same folder first
    }
  }
  const t = now / 1000;
  try {
    utimesSync(dir, t, t);
  } catch {}
  for (const f of readdirSync(base)) {
    const old = path.join(base, f);
    if (old === dir || !/^[a-z]+-[0-9a-f]{10}$/.test(f)) continue;
    try {
      if (now - statSync(old).mtimeMs > 14 * 86_400_000) rmSync(old, { recursive: true, force: true });
    } catch {}
  }

  const args = ["--setting-sources", "project,local", "--settings", path.join(dir, "settings.json"), "--add-dir", dir];
  for (const name of new Set(p.plugins)) {
    const at = pluginPath(installed, name);
    if (at) args.push("--plugin-dir", at);
  }
  if (mcp) args.push("--mcp-config", path.join(dir, "mcp.json"));
  const env = ["ENABLE_PROMPT_CACHING_1H=1"];
  if (!connectors) env.push("ENABLE_CLAUDEAI_MCP_SERVERS=false");
  return { env, args, dir };
}

const primeFile = (root) => path.join(root, "project-management", "nova", "log", "lean", "next");

export function prime(root, role, now = Date.now()) {
  if (!ROLES.includes(role)) throw new Error(`role must be one of: ${ROLES.join(", ")}`);
  const f = primeFile(root);
  mkdirSync(path.dirname(f), { recursive: true });
  const tmp = `${f}.${process.pid}`;
  writeFileSync(tmp, `${role} ${now}\n`);
  renameSync(tmp, f);
}

// The primed role, once: the file is moved away first, so two starts can't both take it.
export function take(root, now = Date.now()) {
  const f = primeFile(root);
  if (!existsSync(f)) return null;
  const mine = `${f}.taken.${process.pid}`;
  try {
    renameSync(f, mine);
  } catch {
    return null;
  }
  try {
    const [role, at] = readFileSync(mine, "utf8").trim().split(/\s+/);
    const age = now - Number(at);
    return ROLES.includes(role) && age >= 0 && age < PRIME_TTL_MS ? role : null;
  } finally {
    try {
      unlinkSync(mine);
    } catch {}
  }
}

function gitRoot(cwd) {
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return cwd;
  }
}

function main(argv, env = process.env) {
  const opt = {};
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if (["--root", "--role", "--config", "--settings"].includes(argv[i])) opt[argv[i].slice(2)] = argv[++i];
    else rest.push(argv[i]);
  }
  const root = path.resolve(opt.root || gitRoot(process.cwd()));
  const [cmd, role] = rest;
  if (cmd === "prime" && rest.length === 2) {
    prime(root, role.toLowerCase());
    return;
  }
  if (cmd !== "launch" || rest.length !== 1) throw new Error("usage: node lean.mjs prime <role> | launch [--role <role>] [--config <dir>] [--settings <json>]  [--root <dir>]");
  if (env.NOVA_LEAN === "0" || !existsSync(path.join(root, "project-management", "nova"))) return;
  const r = opt.role ? opt.role.toLowerCase() : take(root);
  if (!r || !ROLES.includes(r)) return;
  const config = opt.config || env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");
  if (!existsSync(config) || !statSync(config).isDirectory()) return;
  const out = build({ root, role: r, config, extra: parseExtra(opt.settings), keep: readKeep(root)[r] || [] });
  const lines = [...out.env.map((e) => `env\t${e}`), ...out.args.map((a) => `arg\t${a}`)];
  process.stdout.write(lines.join("\n") + "\n");
}

// compared as real paths: the skill folder is often a link (aistack add --link, or a linked engine)
if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(path.resolve(process.argv[1]))) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    // prime is Nova's own call and should say what went wrong; launch must never block a start
    if (process.argv[2] === "prime") {
      console.error(err.message);
      process.exit(1);
    }
  }
}
