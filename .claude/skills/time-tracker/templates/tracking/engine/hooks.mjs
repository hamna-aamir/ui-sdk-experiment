// The Claude Code hooks: every session checks in with the tracker.
//
//   node <tracking>/engine/hooks.mjs session-start   # SessionStart
//   node <tracking>/engine/hooks.mjs session-end     # SessionEnd
//   node <tracking>/engine/hooks.mjs prompt          # UserPromptSubmit
//   node <tracking>/engine/hooks.mjs pretooluse      # PreToolUse (file edits)
//
// Setup wires these into the project's .claude/settings.json.
//
// - session-start re-measures the hours (a normal collect) and tells the
//   session - and the person, as a one-line message - how much of the week's
//   and the month's budget is used and left.
// - session-end re-measures, so the timesheet is current when a session
//   closes.
// - Prompts are never refused: git, sync and every other request keep working
//   once the budget is used up. (Older versions blocked here, with a `prompt`
//   mode on UserPromptSubmit; setup now removes that hook and the mode does
//   nothing.)
// - pretooluse re-measures in memory only, then refuses file edits (Edit,
//   Write, MultiEdit, NotebookEdit) once the day, week or month has used up
//   the project's budget. Terminal commands - git, sync, tests - are never
//   touched, the tracker's own folder stays writable so the days can be named
//   and the PDFs rendered, and TIME_TRACKER_OVERRIDE=1 in the environment
//   lets everything through.
//
// Naming days, manual hours and PDFs stay in "update tracker": they need
// Claude, and a hook has no one to ask.
//
// A hook must never break a session. Anything that goes wrong - not set up,
// no computer name, no transcripts - is swallowed and the session carries on;
// the one deliberate failure is the edit block, exit code 2.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { toLocalDay } from "./blocks.mjs";
import { blockedMessage, budgetCaps, budgetFor, describeBudget, noteOverBudget } from "./budget.mjs";
import { collect } from "./collect.mjs";
import { loadConfig } from "./config.mjs";

/** Run `fn` with console output swallowed: a hook's stdout is read by Claude Code. */
function quietly(fn) {
  const saved = { log: console.log, warn: console.warn, error: console.error };
  console.log = console.warn = console.error = () => {};
  try {
    return fn();
  } catch {
    return null;
  } finally {
    Object.assign(console, saved);
  }
}

function readInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return {};
  }
}

/** The tools that change files; every other tool, Bash included, is never gated. */
const EDIT_TOOLS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);

/**
 * Whether a tool call is allowed through while the budget is used up: any tool
 * that does not edit files, an edit inside the tracker's own folder, or the
 * override.
 */
export function toolExempt(input, trackingDir, env = process.env) {
  if (env.TIME_TRACKER_OVERRIDE === "1") return true;
  if (!EDIT_TOOLS.has(input?.tool_name)) return true;
  const target = input?.tool_input?.file_path ?? input?.tool_input?.notebook_path;
  if (typeof target !== "string" || !target) return false;
  const rel = path.relative(trackingDir, path.resolve(input.cwd ?? process.cwd(), target));
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

function sessionStart(config) {
  const result = quietly(() => collect());
  const today = toLocalDay(Date.now(), config.timeZone);
  const budget = quietly(() => budgetFor(config, today));
  if (!budget) return;
  if (result?.computer && budget.over.length > 0) quietly(() => noteOverBudget(result.computer.fileId, config, budget));
  const summary = describeBudget(budget);
  const context = budget.exhausted
    ? `Time tracker - the project's hour budget is used up. ${summary} File edits are paused until it ` +
      'reopens; git, sync and other terminal commands still work, and TIME_TRACKER_OVERRIDE=1 lets edits through.'
    : `Time tracker - project hour budget. ${summary}`;
  process.stdout.write(
    `${JSON.stringify({
      systemMessage: `Time tracker: ${summary}`,
      hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: context },
    })}\n`,
  );
}

function sessionEnd(config) {
  const result = quietly(() => collect());
  const budget = quietly(() => budgetFor(config));
  if (result?.computer && budget?.over.length > 0) quietly(() => noteOverBudget(result.computer.fileId, config, budget));
}

function preToolUse(config, input) {
  const trackingDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  if (toolExempt(input, trackingDir)) return;
  // Re-measured in memory, so the minutes since the last collect count
  // without the timesheet being rewritten on every edit. A computer that
  // cannot measure (no name yet) is checked against the files alone.
  const result = quietly(() => collect({ write: false }));
  const today = result?.todayDay ?? toLocalDay(Date.now(), config.timeZone);
  const fresh = result?.computer ? { id: result.computer.fileId, months: result.months } : null;
  const budget = quietly(() => budgetFor(config, today, { fresh }));
  if (!budget?.exhausted) return;
  process.stderr.write(`${blockedMessage(budget)}\n`);
  process.exit(2);
}

function main() {
  const event = (process.argv[2] ?? "").toLowerCase();
  const input = readInput();
  const config = quietly(() => loadConfig());
  // No budget, no checks: the hooks only measure at the session's edges.
  if (!config?.trackFrom) return;
  if (event === "session-start") {
    if (budgetCaps(config)) sessionStart(config);
    else quietly(() => collect());
  } else if (event === "session-end") {
    sessionEnd(config);
  } else if (event === "pretooluse") {
    if (budgetCaps(config)) preToolUse(config, input);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch {
    // Never break the session over the tracker.
  }
}
