// Tests for tabs.zsh, which gets Orca ready for the Nova crew (/nova up) and stands it down.
//
//   node --test skills/nova/tests/
//
// Every job runs in a fresh tab Orca launches with plain `claude`, so Up checks the things that
// make such a tab fail: the project login reaching it through the armaze claude wrapper, and one
// real job starting and finishing. Every test builds its own project in a temporary folder;
// `orca` is a stub that logs what it was asked and plays a job that starts or never does.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const tabs = path.join(here, "..", "scripts", "tabs.zsh");
const plugin = path.join(here, "..", "..", "..", "oh-my-zsh", "armaze", "armaze.plugin.zsh");

// STUB_START=ready|unknown is what worker-start reports; STUB_LIST lists one working job.
// STUB_KEPT=1: Orca keeps finished jobs' tabs (worker-release answers retained, user_takeover),
// and the retained list holds ctx_1 (tab term_1) and ctx_7 (term_7, a tab that is gone).
// STUB_BUSY=1: Claude in a tab never goes idle.
const stub = (log) => `#!/bin/sh
echo "$*" >> "${log}"
case "$1 $2" in
  "--version "*) echo 1.4.250 ;;
  "orchestration run-use") exit 0 ;;
  "orchestration run-create")
    if [ -n "$STUB_OLD_RUN" ]; then echo '{"ok": true, "result": {"run": {"id": "run_old456"}}}'
    else echo '{"ok":true,"result":{"runId":"run_abc123","objective":"x"}}'; fi ;;
  "orchestration worker-start")
    if [ "$STUB_START" = unknown ]; then
      echo '{"ok": true, "result": {"taskId": "task_1", "dispatchId": "ctx_1", "state": "outcome_unknown", "stage": "turn_start_unobserved"}}'
      exit 1
    fi
    echo '{"ok": true, "result": {"taskId": "task_1", "dispatchId": "ctx_1", "state": "ready", "stage": "input_accepted"}}' ;;
  "orchestration check") echo '{"ok": true, "result": {"deliveryId": "delivery_1", "messages": [{"type": "worker_done"}]}}' ;;
  "orchestration worker-release")
    if [ -n "$STUB_KEPT" ]; then
      echo '{"ok": true, "result": {"dispatchId": "'"$4"'", "state": "retained", "reason": "user_takeover"}}'
    else
      echo '{"ok": true, "result": {"dispatchId": "'"$4"'", "state": "released"}}'
    fi ;;
  "orchestration worker-show")
    n=\${4#ctx_}
    if [ -n "$STUB_ORCA_247" ]; then
      echo '{"ok": true, "result": {"dispatchId": "'"$4"'", "state": "ready", "stage": "input_accepted", "terminal": "term_'"$n"'", "terminalState": "active"}}'
      exit 0
    fi
    printf '{\\n  "ok": true,\\n  "result": {\\n    "dispatch": {\\n      "id": "%s",\\n      "status": "completed"\\n    },\\n    "worker": {\\n      "state": "succeeded",\\n      "stage": "settled",\\n      "agentTerminalHandle": "term_%s"\\n    }\\n  }\\n}\\n' "$4" "$n" ;;
  "orchestration worker-list")
    case "$*" in
      *retained*)
        [ -n "$STUB_KEPT" ] && for n in 1 7; do
          printf '        {\\n          "dispatchId": "ctx_%s",\\n          "agentTerminalHandle": "term_%s",\\n          "resource": {\\n            "retainedReason": "user_takeover"\\n          }\\n        },\\n' $n $n
        done ;;
      *) [ -n "$STUB_LIST" ] && echo '{"ok": true, "result": {"rows": [{"dispatchId": "ctx_9", "terminalHandle": "term_9"}]}}' ;;
    esac ;;
  "terminal list") echo '{"ok": true, "result": {"terminals": [{"handle": "term_1"}, {"handle": "term_n"}]}}' ;;
  "terminal create") echo '{"ok": true, "result": {"terminal": {"processId": 1, "handle": "term_nova", "title": "Nova"}}}' ;;
  "terminal read")
    if [ -n "$STUB_BUSY" ]; then echo "· Working… ($$ s)"; else echo "✻ Brewed for 3m · done"; fi
    printf '%s\\n' "────" "\${STUB_DRAFT:-❯}" "────" "  status line $$" ;;
esac
exit 0
`;

function project({ login = false } = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "nova-tabs-"));
  spawnSync("git", ["init", "-q"], { cwd: dir });
  if (login) mkdirSync(path.join(dir, ".claude-local"));
  mkdirSync(path.join(dir, "project-management", "nova"), { recursive: true });
  writeFileSync(path.join(dir, "project-management", "nova", "profile.md"), "models: economy\n");
  const bin = path.join(dir, "stubbin");
  mkdirSync(bin);
  writeFileSync(path.join(bin, "orca"), stub(path.join(dir, "orca.log")));
  chmodSync(path.join(bin, "orca"), 0o755);
  // the interactive shell a tab would run, with or without the armaze plugin
  const zdot = path.join(dir, "zdot");
  mkdirSync(zdot);
  return { dir, bin, zdot, log: path.join(dir, "project-management", "nova", "log") };
}

function run(p, args, { zshrc = "", env = {} } = {}) {
  writeFileSync(path.join(p.zdot, ".zshrc"), zshrc);
  return spawnSync("zsh", [tabs, ...args], {
    cwd: p.dir,
    encoding: "utf8",
    env: { PATH: `${p.bin}:/usr/bin:/bin:/usr/sbin:/sbin:${process.env.PATH}`, HOME: p.dir, ZDOTDIR: p.zdot, ...env },
  });
}

function orcaLog(p) {
  const f = path.join(p.dir, "orca.log");
  return existsSync(f) ? readFileSync(f, "utf8") : "";
}

// An account is the command someone starts another Claude account with, a function in ~/.zshrc.
const someone = `claude-someone() { CLAUDE_CONFIG_DIR=$HOME/.claude-someone claude --skip "$@" }\n`;

test("up on an account checks the shell can run it, keeps it, and down forgets it", (t) => {
  const p = project({ login: true });
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const account = path.join(p.log, "account");
  let r = run(p, ["open", "--check", "claude-someone"], { zshrc: `source ${plugin}\n` });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /no claude-someone command/);
  r = run(p, ["open", "--check", "claude-someone"], { zshrc: someone });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /claude wrapper/);
  assert.doesNotMatch(orcaLog(p), /orchestration/);
  assert.ok(!existsSync(account));

  r = run(p, ["open", "--check", "claude-someone"], { zshrc: `source ${plugin}\n${someone}` });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Account: claude-someone/);
  assert.equal(readFileSync(account, "utf8").trim(), "claude-someone");
  r = run(p, ["open", "--check"], { zshrc: `source ${plugin}\n${someone}` });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Account: claude-someone/, "a later Up keeps it");

  assert.notEqual(run(p, ["open", "--check", "x;rm"]).status, 0);
  assert.notEqual(run(p, ["open", "--check", "claude-a", "claude-b"]).status, 0);
  assert.equal(run(p, ["close"]).status, 0);
  assert.ok(!existsSync(account));
});

test("an account the check fails on is not kept", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["open", "--check", "claude-someone"], { zshrc: `source ${plugin}\n${someone}`, env: { STUB_START: "unknown" } });
  assert.notEqual(r.status, 0);
  assert.ok(!existsSync(path.join(p.log, "account")));
});

test("up stops before any job when the project has a login and the shell has no wrapper", (t) => {
  const p = project({ login: true });
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["open", "--check"]);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /claude wrapper/);
  assert.doesNotMatch(orcaLog(p), /worker-start/);
});

test("up runs one check job through Orca, then binds the crew's run", (t) => {
  const p = project({ login: true });
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["open", "--check"], { zshrc: `source ${plugin}\n` });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Ready\./);
  const calls = orcaLog(p);
  assert.match(calls, /worker-start .*--agent claude --model haiku --worktree current/);
  assert.match(calls, /check --ack delivery_1/);
  assert.match(calls, /worker-release --dispatch ctx_1/);
  assert.match(calls, /terminal rename --terminal term_1 --title Nova · start-up check/);
  assert.doesNotMatch(calls, /agent launch|terminal create|terminal send/);
  assert.equal(readFileSync(path.join(p.log, "run-id"), "utf8").trim(), "run_abc123");
  assert.equal(readFileSync(path.join(p.log, "check-run"), "utf8").trim(), "run_abc123");
});

test("up stops and points at the login when the check job never starts", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["open", "--check"], { env: { STUB_START: "unknown" } });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /waiting for a\s+login/);
  assert.match(orcaLog(p), /worker-stop --dispatch ctx_1/);
  assert.ok(!existsSync(path.join(p.log, "run-id")), "the crew's run is not bound");
});

test("up binds the crew's run from an Orca before 1.4.250, whose run-create answers \"id\"", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["open", "--check"], { env: { STUB_OLD_RUN: "1" } });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(path.join(p.log, "run-id"), "utf8").trim(), "run_old456");
});

// `open --here` run from inside a chat: a stand-in `claude` (zsh under that name, as ps sees it)
// runs the script, its command line carrying the kind of chat. ` daemon run` is how a background
// session looks from inside (Claude Code's agent view hosts it in its daemon).
function runUnder(p, kind, args, { env = {} } = {}) {
  const fake = path.join(p.dir, "fake");
  mkdirSync(fake, { recursive: true });
  spawnSync("ln", ["-sf", "/bin/zsh", path.join(fake, "claude")]);
  writeFileSync(path.join(p.zdot, ".zshrc"), "");
  return spawnSync(path.join(fake, "claude"), ["-c", `: ${kind}; zsh "$@"; r=$?; exit $r`, "x", tabs, ...args], {
    cwd: p.dir,
    encoding: "utf8",
    env: { PATH: `${p.bin}:/usr/bin:/bin:/usr/sbin:/sbin:${process.env.PATH}`, HOME: p.dir, ZDOTDIR: p.zdot, ...env },
  });
}

// Every kind of chat gets the same: Nova in a new tab, brought to the front, and the chat left as
// it is (no /exit typed into it, its tab neither renamed nor typed into).
for (const [kind, label, handle] of [
  ["--plugin-dir orca-agent-view", "a plain Claude tab", "term_here"],
  ["daemon run", "a background session", "term_here"],
  ["chat", "an Orca chat, which has no terminal tab", ""],
]) {
  test(`up --here from ${label} opens Nova in a new tab and leaves the chat as it is`, (t) => {
    const p = project();
    t.after(() => rmSync(p.dir, { recursive: true, force: true }));
    mkdirSync(p.log, { recursive: true });
    writeFileSync(path.join(p.log, "relaunch"), "claude --agent nova\n");   // left by Nova 1.1.1
    const r = runUnder(p, kind, ["open", "--here"], { env: { ORCA_TERMINAL_HANDLE: handle } });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /Ready\. Nova is starting in its own tab; this chat stays open\./);
    assert.doesNotMatch(r.stdout, /Note: the crew was tried on Orca/);
    const calls = orcaLog(p);
    assert.match(calls, /terminal create --worktree current --title Nova --command claude --agent nova --name nova .* --focus --json/);
    assert.doesNotMatch(calls, /term_here|terminal send/);
    assert.match(readFileSync(path.join(p.log, "tabs.json"), "utf8"), /"nova": "term_nova"/);
    assert.ok(!existsSync(path.join(p.log, "relaunch")));
  });
}

test("down stops the jobs in progress and forgets the run", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  mkdirSync(p.log, { recursive: true });
  writeFileSync(path.join(p.log, "run-id"), "run_abc123\n");
  // Nova's tab and a member tab an older Nova kept
  writeFileSync(path.join(p.log, "tabs.json"), '{\n  "nova": "term_n",\n  "pixel": "term_p"\n}\n');
  novaTranscript(p, 90_000);
  const r = run(p, ["close"], { env: { STUB_LIST: "1", CLAUDE_CODE_SESSION_ID: "s1" } });
  assert.equal(r.status, 0, r.stderr);
  const calls = orcaLog(p);
  assert.match(calls, /worker-list --run run_abc123 --terminal-state active/);
  assert.match(calls, /worker-stop --dispatch ctx_9/);
  assert.match(calls, /terminal close --terminal term_p/);
  assert.match(calls, /terminal close --terminal term_n/);
  assert.ok(calls.indexOf("term_p") < calls.indexOf("term_n"), "Nova's tab closes last");
  assert.ok(!existsSync(path.join(p.log, "run-id")));
  assert.ok(!existsSync(path.join(p.log, "tabs.json")));
  assert.match(readFileSync(path.join(p.log, "activity.log"), "utf8"), /crew stood down, Nova's tab at 9% · 90k context/);
});

test("the bell hook stays quiet in a crew job's tab and rings elsewhere", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  mkdirSync(p.log, { recursive: true });
  writeFileSync(path.join(p.log, "run-id"), "run_abc123\n");
  // the hook only reaches ps when it is about to ring, so a logging ps tells the two apart
  const psLog = path.join(p.dir, "ps.log");
  writeFileSync(path.join(p.bin, "ps"), `#!/bin/sh\necho "$*" >> "${psLog}"\n`);
  chmodSync(path.join(p.bin, "ps"), 0o755);
  const bell = path.join(here, "..", "scripts", "orca-bell.zsh");
  const hook = (handle) => spawnSync("zsh", [bell], {
    cwd: p.dir, input: "{}", encoding: "utf8",
    env: { PATH: `${p.bin}:/usr/bin:/bin`, HOME: p.dir, ORCA_TERMINAL_HANDLE: handle, STUB_LIST: "1" },
  });
  assert.equal(hook("term_9").status, 0);
  assert.ok(!existsSync(psLog), "a crew job's tab doesn't ring");
  assert.equal(hook("term_other").status, 0);
  assert.ok(existsSync(psLog), "any other tab rings");
});

// Orca keeps a worker's tab open once it was scrolled, clicked or typed in (user_takeover), even
// after the job is done; release closes it anyway unless Claude in it is busy.
test("name gives a job's tab the member and the task instead of Orca's worker-task_…", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["name", "ctx_3", "Pixel · T-012"]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Tab of job ctx_3: Pixel · T-012/);
  assert.match(orcaLog(p), /worker-show --dispatch ctx_3 --json\nterminal rename --terminal term_3 --title Pixel · T-012 --json/);
  assert.notEqual(run(p, ["name", "ctx_3"]).status, 0);
  assert.notEqual(run(p, ["name", "term_3", "Pixel · T-012"]).status, 0, "takes a dispatch id, not a tab");
});

test("name finds the tab under Orca 1.4.247's \"terminal\" field too", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["name", "ctx_4", "Check · T-081"], { env: { STUB_ORCA_247: "1" } });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Tab of job ctx_4: Check · T-081/);
  assert.match(orcaLog(p), /terminal rename --terminal term_4 --title Check · T-081 --json/);
});

// A stub agent-desktop: `session list` names two sessions (ctx_1's and ctx_2's), the rest is logged.
function desktop(p) {
  const home = path.join(p.log, "desktop");
  for (const id of ["run-1", "run-2"]) mkdirSync(path.join(home, "sessions", id), { recursive: true });
  const log = path.join(p.dir, "desktop.log");
  writeFileSync(path.join(p.bin, "agent-desktop"), `#!/bin/sh
echo "$AGENT_DESKTOP_HOME $*" >> "${log}"
case "$1 $2" in
  "session list") echo '{"version":"2.6","ok":true,"command":"session","data":{"sessions":[{"ended_at":null,"name":"ctx_1","session_id":"run-1"},{"ended_at":null,"name":"ctx_2","session_id":"run-2"}]}}' ;;
esac
`);
  chmodSync(path.join(p.bin, "agent-desktop"), 0o755);
  return { home, calls: () => (existsSync(log) ? readFileSync(log, "utf8") : "") };
}

test("release ends the job's agent-desktop session and deletes it, leaving other jobs' alone", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const d = desktop(p);
  const r = run(p, ["release", "ctx_1"]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /agent-desktop: 1 session\(s\) ended and deleted/);
  const home = realpathSync(d.home);
  assert.match(d.calls(), new RegExp(`${home} session end run-1`));
  assert.doesNotMatch(d.calls(), /session end run-2/);
  assert.match(d.calls(), /session gc --ended --older-than 604800/);
  assert.ok(!existsSync(path.join(d.home, "sessions", "run-1")));
  assert.ok(existsSync(path.join(d.home, "sessions", "run-2")));
});

test("open says when the project's agent-desktop isn't ready, and carries on", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  desktop(p);
  const skill = path.join(p.dir, ".claude", "skills", "agent-desktop");
  mkdirSync(path.join(skill, "scripts"), { recursive: true });
  const src = path.join(here, "..", "..", "agent-desktop");
  writeFileSync(path.join(skill, "TOOL"), readFileSync(path.join(src, "TOOL")));
  writeFileSync(path.join(skill, "scripts", "ensure.zsh"), readFileSync(path.join(src, "scripts", "ensure.zsh")));
  writeFileSync(path.join(skill, "SKILL.md"), "---\nname: agent-desktop\n---\n");
  const local = path.join(p.dir, ".claude", "settings.local.json");
  writeFileSync(local, '{\n  "permissions": {"allow": ["Bash(ls)"]},\n  "env": {"FOO": "1"}\n}\n');
  const r = run(p, ["open", "--check"]);
  assert.match(r.stdout, /agent-desktop: missing - \d+\.\d+\.\d+ · install it: npm i -g agent-desktop@/);
  // its sessions go to the project's gitignored log, the team's own keys kept
  assert.match(r.stdout, /its sessions go to project-management\/nova\/log\/desktop/);
  const s = JSON.parse(readFileSync(local, "utf8"));
  assert.deepEqual(Object.keys(s), ["permissions", "env"]);
  assert.equal(s.env.FOO, "1");
  assert.equal(s.env.AGENT_DESKTOP_HOME, path.join(realpathSync(p.dir), "project-management", "nova", "log", "desktop"));
  assert.doesNotMatch(run(p, ["open", "--check"]).stdout, /its sessions go to/, "set once, then left alone");
});

test("release --keep-desktop ends a failed job's session but keeps it for a look", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const d = desktop(p);
  const r = run(p, ["release", "ctx_1", "--keep-desktop"]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /ended, kept for 7 days/);
  assert.match(d.calls(), /session end run-1/);
  assert.ok(existsSync(path.join(d.home, "sessions", "run-1")));
  assert.notEqual(run(p, ["release", "ctx_1", "--keep"]).status, 0);
});

test("release closes a finished job's tab that Orca kept open", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  mkdirSync(p.log, { recursive: true });
  writeFileSync(path.join(p.log, "run-id"), "run_abc123\n");
  const r = run(p, ["release", "ctx_1"], { env: { STUB_KEPT: "1" } });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Job ctx_1: closed/);
  const calls = orcaLog(p);
  assert.match(calls, /worker-release --dispatch ctx_1/);
  assert.match(calls, /terminal read --terminal term_1 --screen/);
  assert.match(calls, /terminal close --terminal term_1/);
  assert.doesNotMatch(calls, /term_7/, "a tab that is already gone is left alone");
});

test("release leaves a kept tab open while Claude in it is busy", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["release", "ctx_1"], { env: { STUB_KEPT: "1", STUB_BUSY: "1" } });
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /busy/);
  assert.doesNotMatch(orcaLog(p), /terminal close/);
});

test("release of a tab Orca closes itself closes nothing else", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["release", "ctx_1"]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Job ctx_1: closed/);
  assert.doesNotMatch(orcaLog(p), /worker-show|terminal close/);
});

test("tidy closes the kept tabs of the crew's runs", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  mkdirSync(p.log, { recursive: true });
  writeFileSync(path.join(p.log, "run-id"), "run_abc123\n");
  const r = run(p, ["tidy"], { env: { STUB_KEPT: "1" } });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Tab of job ctx_1: closed/);
  const calls = orcaLog(p);
  assert.match(calls, /worker-list --run run_abc123 --terminal-state retained/);
  assert.match(calls, /terminal close --terminal term_1/);
  assert.doesNotMatch(calls, /worker-show --dispatch ctx_7/);
});

test("release leaves a kept tab open when text is typed at its prompt", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["release", "ctx_1"], { env: { STUB_KEPT: "1", STUB_DRAFT: "❯ and one more thing" } });
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /has text typed/);
  assert.doesNotMatch(orcaLog(p), /terminal close/);
});

// Nova's own context, as a transcript under the fake HOME: a fresh start of <first> tokens, then
// a call that sends <context> tokens.
function novaTranscript(p, context, first = 95_000) {
  const root = realpathSync(p.dir);
  const dir = path.join(p.dir, ".claude", "projects", root.replace(/[^A-Za-z0-9]/g, "-"));
  mkdirSync(dir, { recursive: true });
  const usage = (sent) => ({ input_tokens: 2, cache_creation_input_tokens: 1000, cache_read_input_tokens: sent - 1002, output_tokens: 50 });
  writeFileSync(path.join(dir, "s1.jsonl"), [
    JSON.stringify({ type: "agent-name", agentName: "nova" }),
    JSON.stringify({ type: "assistant", message: { id: "m0", model: "claude-opus-5-5", usage: usage(first) } }),
    JSON.stringify({ type: "assistant", message: { id: "m1", model: "claude-opus-5-5", usage: usage(context) } }),
  ].join("\n") + "\n");
}

test("clear is gone: Nova no longer clears its own tab", (t) => {
  const p = project();
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const r = run(p, ["clear"], { env: { ORCA_TERMINAL_HANDLE: "term_n" } });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /^usage: /);
  assert.doesNotMatch(orcaLog(p), /terminal send/);
});

// The wrapper's Nova code ships with Nova (scripts/claude-wrap.zsh, which the wrapper sources from
// the project's skills). A Nova copy from before it has none, and the wrapper's inline copy of the
// same code runs instead. Both must behave alike, so each test runs both ways.
const wrapFile = path.join(here, "..", "scripts", "claude-wrap.zsh");
function withWrap(p, on) {
  if (!on) return;
  const dir = path.join(p.dir, ".claude", "skills", "nova", "scripts");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "claude-wrap.zsh"), readFileSync(wrapFile));
}

for (const wrap of [true, false]) {
const how = wrap ? "Nova's claude-wrap.zsh" : "the inline copy, for an older Nova";
test(`the claude wrapper gives Nova its compaction values, and nothing else (${how})`, (t) => {
  const p = project();
  withWrap(p, wrap);
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const out = path.join(p.dir, "claude.log");
  writeFileSync(path.join(p.bin, "claude"), `#!/bin/sh\necho "\${CLAUDE_AUTOCOMPACT_PCT_OVERRIDE:-none} \${CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS:-on} $*" >> "${out}"\n`);
  chmodSync(path.join(p.bin, "claude"), 0o755);
  const shell = (env) => spawnSync("zsh", ["-fc", `source ${plugin}; claude --agent nova --name nova; claude hi`], {
    cwd: p.dir, encoding: "utf8", env: { PATH: `${p.bin}:/usr/bin:/bin`, HOME: p.dir, ...env },
  });
  assert.equal(shell({}).status, 0);
  assert.equal(shell({ ORCA_TERMINAL_HANDLE: "term_n" }).status, 0);
  assert.equal(shell({ CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: "50" }).status, 0);
  assert.deepEqual(readFileSync(out, "utf8").trim().split("\n"), [
    "25 100000000 --agent nova --name nova", "none on hi",
    "25 100000000 --agent nova --name nova", "none on hi",
    "50 100000000 --agent nova --name nova", "50 on hi",
  ]);
});

test(`the claude wrapper starts Nova and a primed crew job lean, and leaves people's sessions alone (${how})`, (t) => {
  const p = project();
  withWrap(p, wrap);
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  const eng = path.join(p.dir, ".claude", "skills", "nova", "engine");
  mkdirSync(eng, { recursive: true });
  writeFileSync(path.join(eng, "lean.mjs"), readFileSync(path.join(here, "..", "engine", "lean.mjs")));
  const out = path.join(p.dir, "claude.log");
  writeFileSync(path.join(p.bin, "claude"), `#!/bin/sh\necho "\${ENABLE_CLAUDEAI_MCP_SERVERS:-on} $*" >> "${out}"\n`);
  chmodSync(path.join(p.bin, "claude"), 0o755);
  const node = path.dirname(process.execPath);
  const shell = (cmd, env = {}) => spawnSync("zsh", ["-fc", `source ${plugin}; ${cmd}`], {
    cwd: p.dir, encoding: "utf8", env: { PATH: `${p.bin}:${node}:/usr/bin:/bin`, HOME: p.dir, ...env },
  });
  const tab = { ORCA_TERMINAL_HANDLE: "term_1" };
  assert.equal(shell(`claude --agent nova --settings '{"a":1}' --model opus`).status, 0);
  assert.equal(shell("claude --model sonnet", tab).status, 0); // not primed: a person's session
  assert.equal(shell(`node ${path.join(eng, "lean.mjs")} prime build && claude --model sonnet`, tab).status, 0);
  assert.equal(shell("claude --model sonnet", tab).status, 0); // the prime is used up
  assert.equal(shell("claude -p hi --agent nova").status, 0);
  assert.equal(shell("claude --agent nova", { NOVA_LEAN: "0" }).status, 0);
  const lines = readFileSync(out, "utf8").trim().split("\n");
  const lean = path.join(realpathSync(p.dir), "project-management", "nova", "log", "lean");
  assert.match(lines[0], /^on --setting-sources project,local --settings \S+\/lean\/nova-[0-9a-f]{10}\/settings\.json --add-dir \S+\/nova-[0-9a-f]{10} --agent nova --model opus$/);
  const novaDir = lines[0].match(/--settings (\S+)\/settings\.json/)[1];
  assert.deepEqual(JSON.parse(readFileSync(path.join(novaDir, "settings.json"), "utf8")),
    { idleCompaction: false, awaySummaryEnabled: false, precomputeCompactionEnabled: false, a: 1 });
  assert.equal(lines[1], "on --model sonnet");
  assert.match(lines[2], /^false --setting-sources project,local --settings \S+\/lean\/build-[0-9a-f]{10}\/settings\.json --add-dir \S+ --model sonnet$/);
  assert.equal(lines[3], "on --model sonnet");
  assert.equal(lines[4], "on -p hi --agent nova");
  assert.equal(lines[5], "on --agent nova");
  assert.ok(novaDir.startsWith(lean) || realpathSync(novaDir).startsWith(lean));
});

test(`the claude wrapper runs the crew's account in the project's Orca tabs, and only there (${how})`, (t) => {
  const p = project({ login: true });
  withWrap(p, wrap);
  t.after(() => rmSync(p.dir, { recursive: true, force: true }));
  mkdirSync(p.log, { recursive: true });
  writeFileSync(path.join(p.log, "account"), "claude-someone\n");
  const out = path.join(p.dir, "claude.log");
  writeFileSync(path.join(p.bin, "claude"), `#!/bin/sh\necho "\${CLAUDE_CONFIG_DIR##*/} $*" >> "${out}"\n`);
  chmodSync(path.join(p.bin, "claude"), 0o755);
  mkdirSync(path.join(p.dir, "sub"));
  const shell = (env, cwd = p.dir) => spawnSync("zsh", ["-fc", `source ${plugin}; ${someone}; claude hi`], {
    cwd, encoding: "utf8", env: { PATH: `${p.bin}:/usr/bin:/bin`, HOME: p.dir, ...env },
  });
  const tab = { ORCA_TERMINAL_HANDLE: "term_1" };
  assert.equal(shell(tab).status, 0);
  assert.equal(shell(tab, path.join(p.dir, "sub")).status, 0);
  // Orca's selected profile doesn't count as yours, even when it is the account's own folder
  const own = path.join(p.dir, ".claude-someone");
  assert.equal(shell({ ...tab, CLAUDE_CONFIG_DIR: own, ORCA_CLAUDE_INJECTED_CONFIG_DIR: own }).status, 0);
  assert.equal(shell({}).status, 0);
  assert.equal(shell({ ...tab, CLAUDE_CONFIG_DIR: "/x" }).status, 0);
  assert.equal(shell({ ...tab, ARMAZE_CLAUDE_GLOBAL: "1" }).status, 0);
  assert.deepEqual(readFileSync(out, "utf8").trim().split("\n"), [
    ".claude-someone --skip hi", ".claude-someone --skip hi", ".claude-someone --skip hi",
    ".claude-local hi", "x hi", " hi",
  ]);
});
}
