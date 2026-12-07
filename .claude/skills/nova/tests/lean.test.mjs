// Tests for lean.mjs, which starts Nova and its crew with only what each role uses.
//
//   node --test skills/nova/tests/
//
// Every test builds a fake config dir (skills, settings, installed plugins, MCP servers) and a
// project in a temporary folder; nothing reads your own ~/.claude.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { build, keepHooks, leanSettings, prime, profile, readKeep, readProject, ROLES, take } from "../engine/lean.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "engine", "lean.mjs");

function setup() {
  const home = realpathSync(mkdtempSync(path.join(tmpdir(), "nova-lean-")));
  const config = path.join(home, ".claude");
  for (const s of ["orca-cli", "orchestration", "impeccable", "graft", "expo-ui"]) {
    mkdirSync(path.join(config, "skills", s), { recursive: true });
    writeFileSync(path.join(config, "skills", s, "SKILL.md"), `---\nname: ${s}\n---\n`);
  }
  writeFileSync(path.join(config, "settings.json"), JSON.stringify({
    env: { FOO: "1" },
    statusLine: { type: "command", command: "hud" },
    enabledPlugins: { "vercel@x": true },
    hooks: {
      SessionStart: [{ hooks: [{ type: "command", command: "node graft-hooks.cjs session-start" }, { type: "command", command: "trail start" }] }],
      Stop: [{ hooks: [{ type: "command", command: "zsh ~/.claude/hooks/orca-bell.zsh" }] }],
      PreToolUse: [{ matcher: "*", hooks: [{ type: "command", command: "if [ -z \"${ORCA_AGENT_HOOK_PORT-}\" ]; then :; fi" }] }],
    },
  }));
  const figma = path.join(config, "plugins", "cache", "official", "figma", "2.0.0");
  mkdirSync(figma, { recursive: true });
  writeFileSync(path.join(config, "plugins", "installed_plugins.json"), JSON.stringify({
    plugins: {
      "figma@official": [{ scope: "user", installPath: figma }],
      "frontend-design@official": [{ scope: "user", installPath: path.join(config, "gone") }],
    },
  }));
  writeFileSync(path.join(home, ".claude.json"), JSON.stringify({ mcpServers: { graft: { command: "graft", args: ["mcp"] }, vercel: { url: "x" } } }));
  const root = path.join(home, "project");
  mkdirSync(path.join(root, "project-management", "nova"), { recursive: true });
  return { home, config, root, figma };
}

test("each role keeps its own few things", () => {
  assert.deepEqual(profile("note").skills, ["orca-cli", "orchestration"]);
  assert.deepEqual(profile("note").plugins, []);
  assert.deepEqual(profile("scout").plugins, []);
  assert.deepEqual(profile("pixel").plugins, ["figma", "frontend-design", "impeccable"]);
  assert.deepEqual(profile("check").skills, ["orca-cli", "orchestration", "agent-desktop", "impeccable", "better-ui", "ponytail-review",
    "review-animations", "break-ui", "animation-performance", "improve-animations", "fix-layout-shift"]);
  assert.deepEqual(profile("check").plugins, ["figma", "impeccable"]); // no frontend-design: Check judges, Pixel makes
  assert.ok(profile("pixel").skills.includes("design-taste-frontend") && profile("pixel").plugins.includes("frontend-design"));
  assert.deepEqual(profile("build").mcp, ["graft"]);
  assert.deepEqual(profile("build").plugins, []); // never opens Figma
  for (const r of ["nova", "check"]) assert.ok(profile(r).plugins.includes("figma"), r);
  assert.ok(profile("nova").nova && profile("nova").statusLine);
  assert.ok(profile("nova").skills.includes("grilling"));
  assert.ok(profile("build").skills.includes("expo-native-ui") && !profile("build").skills.includes("impeccable"));
  assert.ok(!profile("build").statusLine);
  assert.ok(profile("build").skills.includes("ponytail"));
  assert.ok(!ROLES.includes("nano")); // Build does the mechanical jobs itself
  assert.ok(profile("check").skills.includes("ponytail-review") && !profile("check").skills.includes("ponytail"));
  assert.ok(profile("nova").skills.includes("ponytail-debt"));
  assert.ok(profile("nova").skills.includes("time-tracker") && !profile("pixel").skills.includes("time-tracker"));
  for (const role of ["note", "scout", "pixel"]) assert.ok(!profile(role).skills.some((s) => s.startsWith("ponytail")), role);
  for (const r of ["nova", "pixel", "check", "build"]) assert.ok(profile(r).skills.includes("agent-desktop"), r);
  assert.ok(!profile("scout").skills.includes("agent-desktop"));
});

test("Emil Kowalski's skills go to the roles references/emil-skills.md names", () => {
  const has = (role, ...names) => names.every((n) => profile(role).skills.includes(n));
  assert.ok(has("pixel", "apple-design", "choreograph", "prototype", "pick-ui-library"));
  assert.ok(has("build", "animate", "choreograph", "gestures", "mobile-native", "animation-performance", "ask-sonner"));
  assert.ok(has("check", "review-animations", "break-ui", "improve-animations"));
  assert.ok(has("scout", "pick-ui-library"));
  // dropped from the crew: duplicates (animate-expo is expo-animation) or covered by another (improve-animations)
  for (const n of ["animate-expo", "animation-vocabulary", "find-animation-opportunities", "remove-animations"]) {
    for (const role of ROLES) assert.ok(!profile(role).skills.includes(n), `${role} ${n}`);
  }
  assert.ok(has("nova", "learn-taste"));
  // layout shift: Build looks for it, Check judges it; ask-emil (a signpost for people) and write-swift stay on the shelf
  assert.ok(has("build", "fix-layout-shift") && has("check", "fix-layout-shift"));
  for (const n of ["ask-emil", "write-swift"]) for (const role of ROLES) assert.ok(!profile(role).skills.includes(n), `${role} ${n}`);
  assert.deepEqual(profile("note").skills, ["orca-cli", "orchestration"]);
  assert.ok(!profile("check").skills.includes("animate") && !profile("build").skills.includes("review-animations")); // Check judges, Build makes
  // every name here is a skill on the shelf and in the reference file
  const doc = readFileSync(path.join(here, "..", "..", "..", "agents", "nova", "references", "emil-skills.md"), "utf8");
  for (const role of ["pixel", "build", "check", "scout", "nova"]) {
    for (const n of profile(role).skills) {
      const up = path.join(here, "..", "..", n, "UPSTREAM");
      if (existsSync(up) && readFileSync(up, "utf8").includes("group: emil") && n !== "emil-design-eng") assert.ok(doc.includes("`" + n + "`"), n);
    }
  }
});

test("a global impeccable plugin is kept for pixel and check", () => {
  const { config, root } = setup();
  const imp = path.join(config, "plugins", "cache", "impeccable", "impeccable", "1.0.0");
  mkdirSync(imp, { recursive: true });
  const file = path.join(config, "plugins", "installed_plugins.json");
  const inst = JSON.parse(readFileSync(file, "utf8"));
  inst.plugins["impeccable@impeccable"] = [{ scope: "user", installPath: imp }];
  writeFileSync(file, JSON.stringify(inst));
  for (const role of ["pixel", "check"]) assert.ok(build({ root, role, config }).args.includes(imp), role);
  assert.ok(!build({ root, role: "build", config }).args.includes(imp));
});

test("only matching hook commands are kept, and empty groups go", () => {
  const hooks = {
    Stop: [{ hooks: [{ command: "orca-bell" }, { command: "trail stop" }] }],
    SessionEnd: [{ hooks: [{ command: "trail end" }] }],
  };
  assert.deepEqual(keepHooks(hooks, [/orca/i]), { Stop: [{ hooks: [{ command: "orca-bell" }] }] });
});

test("Nova's settings keep the status line and turn background compaction off; the caller's own go on top", () => {
  const user = { env: { A: "1" }, statusLine: { command: "hud" }, hooks: {} };
  assert.deepEqual(leanSettings(user, "nova", { skipDangerousModePermissionPrompt: true }), {
    env: { A: "1" }, statusLine: { command: "hud" },
    idleCompaction: false, awaySummaryEnabled: false, precomputeCompactionEnabled: false,
    skipDangerousModePermissionPrompt: true,
  });
  assert.deepEqual(leanSettings(user, "note"), { env: { A: "1" } });
});

test("a user who turned off Claude's bypass warning keeps that, so a job never waits on it", () => {
  const user = { env: { A: "1" }, skipDangerousModePermissionPrompt: true };
  assert.deepEqual(leanSettings(user, "check"), { env: { A: "1" }, skipDangerousModePermissionPrompt: true });
  assert.equal(leanSettings({}, "check").skipDangerousModePermissionPrompt, undefined);
});

test("build writes a role's folder once, with skill links, hooks, plugins and MCP", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  const out = build({ root: s.root, role: "build", config: s.config, home: s.home });
  assert.deepEqual(out.env, ["ENABLE_PROMPT_CACHING_1H=1", "ENABLE_CLAUDEAI_MCP_SERVERS=false"]);
  assert.match(path.basename(out.dir), /^build-[0-9a-f]{10}$/);
  assert.deepEqual(out.args, [
    "--setting-sources", "project,local",
    "--settings", path.join(out.dir, "settings.json"),
    "--add-dir", out.dir,
    "--mcp-config", path.join(out.dir, "mcp.json"),
  ]);
  const skills = path.join(out.dir, ".claude", "skills");
  assert.equal(readlinkSync(path.join(skills, "graft")), path.join(s.config, "skills", "graft"));
  assert.ok(existsSync(path.join(skills, "orca-cli")));
  assert.ok(!existsSync(path.join(skills, "impeccable")) && !existsSync(path.join(skills, "expo-ui")));
  const settings = JSON.parse(readFileSync(path.join(out.dir, "settings.json"), "utf8"));
  assert.deepEqual(Object.keys(settings.hooks).sort(), ["PreToolUse", "SessionStart", "Stop"]);
  assert.deepEqual(settings.hooks.SessionStart[0].hooks.map((h) => h.command), ["node graft-hooks.cjs session-start"]);
  assert.equal(settings.enabledPlugins, undefined);
  assert.deepEqual(JSON.parse(readFileSync(path.join(out.dir, "mcp.json"), "utf8")), { mcpServers: { graft: { command: "graft", args: ["mcp"] } } });
  // the same content gives the same folder, untouched
  assert.equal(build({ root: s.root, role: "build", config: s.config, home: s.home }).dir, out.dir);
});

test("a plugin whose install path is gone is left out, and old folders are removed after two weeks", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  const old = build({ root: s.root, role: "pixel", config: s.config, home: s.home, extra: { a: 1 } });
  assert.ok(!old.args.includes(path.join(s.config, "gone")));
  const t0 = Date.now() / 1000 - 15 * 86_400;
  utimesSync(old.dir, t0, t0);
  const now = build({ root: s.root, role: "pixel", config: s.config, home: s.home });
  assert.notEqual(now.dir, old.dir);
  assert.ok(!existsSync(old.dir));
});

test("a primed role is taken once, and only while it is fresh", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  prime(s.root, "pixel", 1_000_000);
  assert.equal(take(s.root, 1_030_000), "pixel");
  assert.equal(take(s.root, 1_030_000), null);
  prime(s.root, "check", 1_000_000);
  assert.equal(take(s.root, 1_200_000), null);
  assert.throws(() => prime(s.root, "boss"), /role must be one of/);
});

test("the launch command prints env and args, and nothing when it doesn't apply", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  const env = { PATH: process.env.PATH, HOME: s.home };
  const launch = (args, more = {}) => spawnSync("node", [cli, "launch", "--root", s.root, ...args], { encoding: "utf8", env: { ...env, ...more } });
  const r = launch(["--role", "Nova", "--config", s.config, "--settings", '{"x":true}']);
  assert.equal(r.status, 0, r.stderr);
  const lines = r.stdout.trim().split("\n");
  assert.deepEqual(lines.slice(0, 2), ["env\tENABLE_PROMPT_CACHING_1H=1", "arg\t--setting-sources"]); // Nova keeps the connectors
  const settings = lines.find((l) => l.endsWith("settings.json")).slice(4);
  assert.equal(JSON.parse(readFileSync(settings, "utf8")).x, true);
  assert.equal(launch(["--config", s.config]).stdout, ""); // nothing primed
  assert.equal(launch(["--role", "nova", "--config", s.config], { NOVA_LEAN: "0" }).stdout, "");
  assert.equal(launch(["--role", "nova", "--config", path.join(s.home, "nope")]).stdout, "");
  assert.equal(launch(["--role", "nova", "--config", s.config, "--settings", "{broken"]).stdout, "");
  rmSync(path.join(s.root, "project-management"), { recursive: true });
  assert.equal(launch(["--role", "nova", "--config", s.config]).stdout, ""); // not a Nova project
  const bad = spawnSync("node", [cli, "prime", "boss", "--root", s.root], { encoding: "utf8", env });
  assert.equal(bad.status, 1);
});

test("Pixel keeps the user's Mobbin server when there is one, and starts without MCP when there isn't", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  assert.deepEqual(profile("pixel").mcp, ["mobbin"]);
  const without = build({ root: s.root, role: "pixel", config: s.config, home: s.home });
  assert.ok(!without.args.includes("--mcp-config"));
  const mobbin = { type: "http", url: "https://api.mobbin.com/mcp" };
  writeFileSync(path.join(s.home, ".claude.json"), JSON.stringify({ mcpServers: { graft: { command: "graft", args: ["mcp"] }, mobbin } }));
  const out = build({ root: s.root, role: "pixel", config: s.config, home: s.home });
  assert.ok(out.args.includes("--mcp-config"));
  assert.deepEqual(JSON.parse(readFileSync(path.join(out.dir, "mcp.json"), "utf8")), { mcpServers: { mobbin } });
});

test("the profile's keep lines are read per member; none, placeholders and a missing profile give nothing", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  assert.deepEqual(readKeep(s.root), {});
  writeFileSync(path.join(s.root, "project-management", "nova", "profile.md"), [
    "# Nova profile", "## Way of working", "git: commit",
    "keep Nova: higgsfield, vercel", "keep pixel: connectors higgsfield,mobbin", "keep pixel: Higgsfield",
    "keep check: none", "keep build: <plugins, MCP servers, connectors or skills>", "  keep note: x", "",
  ].join("\n"));
  assert.deepEqual(readKeep(s.root), { nova: ["higgsfield", "vercel"], pixel: ["connectors", "higgsfield", "mobbin"], check: [] });
});

test("Nova keeps the claude.ai connectors; a member gets them, plugins, servers and skills only when kept", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  const higgs = path.join(s.config, "plugins", "cache", "higgsfield", "higgsfield", "0.14.0");
  mkdirSync(higgs, { recursive: true });
  const installed = JSON.parse(readFileSync(path.join(s.config, "plugins", "installed_plugins.json"), "utf8"));
  installed.plugins["higgsfield@higgsfield"] = [{ scope: "user", installPath: higgs }];
  writeFileSync(path.join(s.config, "plugins", "installed_plugins.json"), JSON.stringify(installed));
  assert.deepEqual(build({ root: s.root, role: "nova", config: s.config, home: s.home }).env, ["ENABLE_PROMPT_CACHING_1H=1"]);
  const plain = build({ root: s.root, role: "pixel", config: s.config, home: s.home });
  assert.deepEqual(plain.env, ["ENABLE_PROMPT_CACHING_1H=1", "ENABLE_CLAUDEAI_MCP_SERVERS=false"]);
  assert.ok(!plain.args.includes(higgs) && !plain.args.includes("--mcp-config"));
  const kept = build({ root: s.root, role: "pixel", config: s.config, home: s.home, keep: ["connectors", "higgsfield", "vercel", "expo-ui", "figma", "nothing-here"] });
  assert.deepEqual(kept.env, ["ENABLE_PROMPT_CACHING_1H=1"]);
  assert.equal(kept.args.filter((a) => a === s.figma).length, 1, "a plugin the role has already is passed once");
  assert.ok(kept.args.includes(higgs));
  assert.deepEqual(JSON.parse(readFileSync(path.join(kept.dir, "mcp.json"), "utf8")), { mcpServers: { vercel: { url: "x" } } });
  assert.ok(existsSync(path.join(kept.dir, ".claude", "skills", "expo-ui")));
  assert.ok(!kept.args.some((a) => a.includes("nothing-here")));
});

test("the launch command gives a member what the profile keeps for it", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  writeFileSync(path.join(s.root, "project-management", "nova", "profile.md"), "keep build: connectors, vercel\n");
  const r = spawnSync("node", [cli, "launch", "--root", s.root, "--role", "build", "--config", s.config], { encoding: "utf8", env: { PATH: process.env.PATH, HOME: s.home } });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!r.stdout.includes("ENABLE_CLAUDEAI_MCP_SERVERS"));
  const mcp = r.stdout.split("\n").find((l) => l.endsWith("mcp.json")).slice(4);
  assert.deepEqual(Object.keys(JSON.parse(readFileSync(mcp, "utf8")).mcpServers), ["graft", "vercel"]);
});

test("Pixel's direction skills and Build's native look follow the project", (t) => {
  const s = setup();
  t.after(() => rmSync(s.home, { recursive: true, force: true }));
  // unknown project: nothing dropped
  assert.ok(profile("pixel").skills.includes("design-taste-frontend") && profile("pixel").plugins.includes("frontend-design"));
  assert.ok(profile("build").skills.includes("expo-native-ui"));
  assert.deepEqual(readProject(s.root), { designMd: false, kind: undefined, uiKit: undefined, uiBase: undefined });
  writeFileSync(path.join(s.root, "project-management", "nova", "profile.md"),
    ["# Nova profile", "kind: mobile", "ui kit: shadcn + react-native-reusables", ""].join("\n"));
  writeFileSync(path.join(s.root, "DESIGN.md"), "# Design\n");
  const project = readProject(s.root);
  assert.deepEqual(project, { designMd: true, kind: "mobile", uiKit: "shadcn + react-native-reusables", uiBase: undefined });
  assert.ok(!profile("pixel", project).skills.includes("design-taste-frontend")); // not a web project
  assert.ok(!profile("pixel", project).plugins.includes("frontend-design")); // DESIGN.md sets the direction
  assert.ok(profile("pixel", project).plugins.includes("impeccable"));
  assert.ok(!profile("build", project).skills.includes("expo-native-ui")); // the shared kit's look
  assert.ok(profile("build", { uiKit: "native" }).skills.includes("expo-native-ui"));
  assert.ok(profile("pixel", { kind: "web" }).skills.includes("design-taste-frontend"));
  // a template placeholder counts as unset
  writeFileSync(path.join(s.root, "project-management", "nova", "profile.md"), "kind: <mobile | web>\nui kit: <shadcn | native>\n");
  assert.deepEqual({ ...readProject(s.root), designMd: undefined }, { designMd: undefined, kind: undefined, uiKit: undefined, uiBase: undefined });
});

test("ui base: ui-sdk gives Pixel, Build and Check the ui-sdk skill; no line changes nothing", (t) => {
  const s = setup(t);
  const file = path.join(s.root, "project-management", "nova", "profile.md");
  writeFileSync(file, "ui kit: shadcn + react-native-reusables\nui base: ui-sdk\n");
  assert.equal(readProject(s.root).uiBase, "ui-sdk");
  writeFileSync(file, "ui kit: shadcn\nui base: <ui-sdk | base | radix | aria | none>\n");
  assert.equal(readProject(s.root).uiBase, undefined);
  for (const r of ["pixel", "build", "check"]) assert.ok(profile(r, { uiKit: "shadcn", uiBase: "ui-sdk" }).skills.includes("ui-sdk"), r);
  for (const r of ["nova", "scout", "note"]) assert.ok(!profile(r, { uiKit: "shadcn", uiBase: "ui-sdk" }).skills.includes("ui-sdk"), r);
  for (const r of ["pixel", "build", "check"]) assert.ok(!profile(r, { uiKit: "shadcn", uiBase: "base" }).skills.includes("ui-sdk"), r);
  // an existing project, with no ui base line, starts every member exactly as before
  for (const r of ROLES)
    assert.deepEqual(profile(r, { uiKit: "shadcn" }).skills.filter((n) => n !== "shadcn"), profile(r, {}).skills.filter((n) => n !== "expo-native-ui"), r);
});

test("a shadcn kit keeps the shadcn skill for Pixel, Build and Check", () => {
  for (const r of ["pixel", "build", "check"]) {
    assert.ok(profile(r, { uiKit: "shadcn" }).skills.includes("shadcn"), r);
    assert.ok(profile(r, { uiKit: "shadcn + react-native-reusables" }).skills.includes("shadcn"), r);
    assert.ok(!profile(r, { uiKit: "native" }).skills.includes("shadcn") && !profile(r).skills.includes("shadcn"), r);
  }
  assert.ok(!profile("nova", { uiKit: "shadcn" }).skills.includes("shadcn"));
});
