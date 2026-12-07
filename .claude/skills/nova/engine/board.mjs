#!/usr/bin/env node
// Nova's board: read the task files and PRDs, write what the board shows, and keep the
// hosted board in step. Node 18 or later, no packages.
//
//   node board.mjs build              task files + PRDs (+ module docs) -> project-management/nova/board.json and board.md
//   node board.mjs push               send every card's new screenshots (in batches), then board.json, to the hosted board
//   node board.mjs pull               fetch approvals, change requests and docs requests; write them into the files
//   node board.mjs link <id>          a client link for one PRD or card (prints it)
//   node board.mjs link --team        the team's link (a new one each time; the old one stops working)
//   node board.mjs link --docs        the client's standing link: Board, PRDs, History and Docs, read only except
//                                     approving or asking for changes on what waits on them (never a docs change);
//                                     never expires (a new one stops the old)
//   node board.mjs link --developers  the developers' link: the Docs tab alone, read only; never expires (a new one stops the old)
//   node board.mjs revoke <id>        stop every client link for that item
//   node board.mjs revoke --docs      stop the client's standing link
//   node board.mjs revoke --developers  stop the developers' link
//
//   --root <dir>   the project (default: the git top level of the current folder)
//
// The board shows people, never crew members: a requester that is a member's name is shown
// as the project's name (the profile's project line, else the repo folder's name) with a warning. push, pull, link and revoke need log/hosting.json
// ({"url": "...", "secret": "..."}, written by /nova init); without it they say so and do nothing.
//
// Module docs: when the project has project-management/module-docs/ (config.json and engine/),
// build adds a `docs` field from its pages, its requirements and its change requests
// (module-docs/requests/*.md), using the project's own module-docs engine, imported at run time.
// Without that folder nothing changes. pull writes docs requests and decisions into requests/.

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync, renameSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { loadLimits, readCalls } from "./figma-budget.mjs";

export const COLUMNS = [
  { id: "backlog", title: "Backlog" },
  { id: "in-progress", title: "In progress" },
  { id: "in-review", title: "In review" },
  { id: "client", title: "Client approval" },
  { id: "done", title: "Done" },
];

export const PRD_STAGES = [
  { id: "draft", title: "Draft" },
  { id: "team", title: "Team review" },
  { id: "client", title: "Client" },
  { id: "approved", title: "Approved" },
];

// Names that may never stand for a person on the board.
export const MEMBERS = ["nova", "pixel", "check", "scout", "build", "note", "nano"]; // nano: retired, kept for older task files
const ROLE_WORDS = ["director", "designer", "reviewer", "researcher", "engineer", "writer", "apprentice", "agent", "crew", "claude"];

const IMAGE = /\.(png|jpe?g|webp|gif)$/i;
const MAX_SHOTS = 8;
const MAX_SHOT_BYTES = 1_500_000;
// Base64 characters per push request: a Vercel Function takes at most 4.5 MB of body, and one
// shot at the 1.5 MB limit is 2 MB as base64, so a batch always fits.
export const MAX_BATCH_CHARS = 3_000_000;

// The shape of board.json (tools/nova-board/lib/types.ts BOARD_SCHEMA): raise both together, only when
// the shape changes. The board app runs from the stack checkout and this engine from the project, so
// they can be different Nova releases; the board shows a banner when the numbers differ.
export const BOARD_SCHEMA = 1;

// The Nova release this engine belongs to: version: in the nova skill's SKILL.md, one folder up.
export function novaVersion() {
  try {
    const doc = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "SKILL.md"), "utf8");
    const fm = doc.match(/^---\n([\s\S]*?)\n---/);
    const v = fm && fm[1].match(/^version:\s*["']?([0-9][^"'\s]*)/m);
    return v ? v[1] : undefined;
  } catch {
    return undefined;
  }
}

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

export function projectRoot(argRoot) {
  if (argRoot) return path.resolve(argRoot);
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return process.cwd();
  }
}

export function paths(root) {
  const crew = path.join(root, "project-management", "nova");
  return {
    root,
    crew,
    req: path.join(root, "project-management", "requirements"),
    tasks: path.join(crew, "tasks"),
    done: path.join(crew, "tasks", "done"),
    log: path.join(crew, "log"),
    json: path.join(crew, "board.json"),
    md: path.join(crew, "board.md"),
    profile: path.join(crew, "profile.md"),
    docs: path.join(root, "project-management", "module-docs"),
  };
}

function read(file) {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

/** A file the engine wrote itself, parsed; `fallback` when it is missing, or damaged (said on stderr). */
function readJson(file, fallback) {
  const text = read(file);
  if (text == null) return fallback;
  try {
    return JSON.parse(text) ?? fallback;
  } catch {
    console.error(`${path.basename(file)} is damaged (not JSON); carrying on without it.`);
    return fallback;
  }
}

function list(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
}

function writeAtomic(file, text) {
  mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, file);
}

const rel = (root, file) => path.relative(root, file).split(path.sep).join("/");

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

const placeholder = (value) => !value || /^<.*>$/.test(value.trim()) || value.includes(" | ");

/** `key: value` lines of the profile (the first of each key). */
export function parseProfile(text) {
  const out = {};
  for (const line of (text ?? "").split("\n")) {
    const m = /^([a-z][a-z ]*):\s*(.*)$/.exec(line.trim());
    if (m && !(m[1] in out)) out[m[1]] = placeholder(m[2]) ? "" : m[2].trim();
  }
  const team = (out.team ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (out.owner && !team.some((t) => t.toLowerCase() === out.owner.toLowerCase())) team.unshift(out.owner);
  const client = out.client && !/^none$/i.test(out.client) ? out.client : "";
  const hosting = out.hosting && !/^none$/i.test(out.hosting) ? out.hosting : "";
  return { owner: out.owner ?? "", team, client, hosting, project: out.project ?? "", approver: out.approver ?? "" };
}

/** The body of `## <name>` (up to the next `## `), or "". */
export function section(text, name) {
  const lines = (text ?? "").split("\n");
  const start = lines.findIndex((l) => l.trim().toLowerCase() === `## ${name}`.toLowerCase());
  if (start === -1) return "";
  const out = [];
  for (const line of lines.slice(start + 1)) {
    if (/^## /.test(line)) break;
    out.push(line);
  }
  return out.join("\n").replace(/<!--[\s\S]*?-->/g, "").trim();
}

/** The first paragraph that isn't a placeholder. */
function firstParagraph(body) {
  for (const para of (body ?? "").split(/\n\s*\n/)) {
    const t = para.trim();
    if (t && !/^<[\s\S]*>$/.test(t)) return t.replace(/\s*\n\s*/g, " ");
  }
  return "";
}

/** `- Team: approved 2026-10-20 by Asif, done: "notes"` lines; `, done` or `, sent to Ted` (team approvals of tasks) is optional. */
export function parseApprovals(body) {
  const out = [];
  for (const line of (body ?? "").split("\n")) {
    const m = /^-\s*(Design|Team|Client):\s*approved\s+(\d{4}-\d{2}-\d{2})\s+by\s+(.+?)(?:,\s*(done|sent to .+?))?(?::\s*"(.*)")?\s*$/i.exec(line.trim());
    if (m) out.push({ kind: m[1].toLowerCase(), date: m[2], name: m[3].trim(), notes: m[5] ?? "", ...(m[4] ? { route: /^done$/i.test(m[4]) ? "done" : "client" } : {}) });
  }
  return out;
}

/** `- 2026-10-20 · team · Asif asked for changes: "notes"` lines (any `- date · …` line). */
export function parseHistory(body) {
  const out = [];
  for (const line of (body ?? "").split("\n")) {
    const m = /^-\s*(\d{4}-\d{2}-\d{2})\s*·\s*(.+)$/.exec(line.trim());
    if (!m) continue;
    const parts = m[2].split(/\s*·\s*/);
    const stage = parts.length > 1 && /^(team|client|design)$/i.test(parts[0]) ? parts.shift().toLowerCase() : "";
    out.push({ date: m[1], stage, text: parts.join(" · ") });
  }
  return out;
}

/** The "Where to see it" list of a task: `- [label](url)` or `- label: url` lines, http(s) links only. */
export function parseWhereToSee(body) {
  const out = [];
  for (const line of (body ?? "").split("\n")) {
    const t = line.trim().replace(/^[-*]\s+/, "");
    const md = /^\[(.+?)\]\((https?:\/\/[^\s)]+)\)(?:\s*[:\-]\s*.*)?$/.exec(t);
    const plain = /^(.+?):\s*(https?:\/\/\S+)\s*$/.exec(t);
    const m = md ?? plain;
    if (m) out.push({ label: m[1].trim(), url: m[2] });
  }
  return out;
}

function checklist(body) {
  const out = [];
  for (const line of (body ?? "").split("\n")) {
    const m = /^\s*-\s*\[( |x|X)\]\s*(.+)$/.exec(line);
    if (m && !placeholder(m[2])) out.push({ text: m[2].trim(), done: m[1] !== " " });
  }
  return out;
}

/**
 * A person's name, or `none` when it is empty, a placeholder or a crew member. Task and PRD
 * requesters pass "" and buildBoard fills in the project's name (noRequester).
 */
export function person(value, none = "Unknown") {
  const v = (value ?? "").trim();
  if (placeholder(v)) return { name: none, member: false };
  const words = v.toLowerCase().split(/[\s,()]+/);
  const member = words.some((w) => MEMBERS.includes(w) || ROLE_WORDS.includes(w));
  return member ? { name: none, member: true } : { name: v, member: false };
}

/** Who the board names when nobody is: the profile's `project:` line, else the repo folder's name, capitalised. */
export function noRequester(profile, root) {
  const name = profile.project || path.basename(root);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function columnOf(status) {
  const s = (status ?? "").trim().toUpperCase();
  if (s === "" || s === "INTAKE") return { column: "backlog", badge: "" };
  if (s === "TEAM REVIEW" || s === "COMMIT") return { column: "in-review", badge: "" };
  if (s === "CLIENT") return { column: "client", badge: "" };
  if (s === "DONE") return { column: "done", badge: "" };
  if (s === "BLOCKED") return { column: "in-progress", badge: "Blocked" };
  if (s === "DESIGN GATE") return { column: "in-progress", badge: "Waiting on team" };
  // Built (and, in the QUICK lane, committed) but not yet seen working: waits on a person to check it.
  if (s === "NOT VERIFIED") return { column: "in-review", badge: "Not verified" };
  return { column: "in-progress", badge: "" };
}

export function stageOf(status) {
  const s = (status ?? "").trim().toLowerCase().replace(/\s+/g, "-");
  if (s === "team-review") return "team";
  if (s === "client-review") return "client";
  if (["client-approved", "approved", "building", "built"].includes(s)) return "approved";
  if (s === "rejected") return "rejected";
  return "draft";
}

/** The top `Key: value` block of a task file, keys lower-cased. */
function topBlock(text) {
  const out = {};
  for (const line of (text ?? "").split("\n")) {
    if (/^## /.test(line)) break;
    const m = /^([A-Z][A-Za-z ]*):\s*(.*)$/.exec(line);
    if (m) out[m[1].toLowerCase()] = placeholder(m[2]) ? "" : m[2].trim();
  }
  return out;
}

export function parseTask(text, file = "") {
  const head = /^#\s+(T-\d+)\s*·\s*(.+)$/m.exec(text ?? "");
  if (!head) return null;
  const top = topBlock(text);
  const { column, badge } = columnOf(top.status);
  const requester = person(top["requested by"], "");
  const prd = /^R-\d+$/i.test(top.prd ?? "") ? top.prd.toUpperCase() : "";
  const type = /^(feature|bug|chore)$/i.test(top.type ?? "") ? top.type.toLowerCase() : top.lane === "HOTFIX" ? "bug" : "feature";
  return {
    id: head[1],
    title: head[2].trim(),
    type,
    lane: (top.lane ?? "").toUpperCase(),
    status: (top.status ?? "INTAKE").toUpperCase(),
    column,
    badge,
    requestedBy: requester.name,
    requesterWarning: requester.member,
    prd,
    opened: top.opened ?? "",
    updated: top.updated || top.opened || "",
    note: top["board note"] ?? "",
    summary: firstParagraph(section(text, "Brief")),
    brief: section(text, "Brief"),
    acceptance: checklist(section(text, "Acceptance")),
    whereToSee: parseWhereToSee(section(text, "Where to see it")),
    approvals: parseApprovals(section(text, "Approvals")),
    history: parseHistory(section(text, "History")),
    file,
  };
}

function bullet(text, label) {
  const m = new RegExp(`^- \\*\\*${label}:\\*\\*\\s*(.+)$`, "im").exec(text ?? "");
  const v = m?.[1]?.trim();
  return v && !placeholder(v) ? v : "";
}

export function parsePrd(text, module, file = "") {
  const title = /^# (.+)$/m.exec(text ?? "")?.[1]?.trim();
  if (!title) return null;
  const id = (bullet(text, "Id") || /\bR-\d{3,}\b/.exec(path.basename(file))?.[0] || "").toUpperCase();
  if (!id) return null;
  const status = (bullet(text, "Status") || "draft").toLowerCase().replace(/\s+/g, "-");
  const requester = person(bullet(text, "Requested by"), "");
  const cards = [...section(text, "Cards").matchAll(/\bT-\d+\b/g)].map((m) => m[0]);
  return {
    id,
    title,
    module,
    status,
    stage: stageOf(status),
    requestedBy: requester.name,
    requesterWarning: requester.member,
    summary: bullet(text, "Summary") || firstParagraph(section(text, "Problem")),
    source: bullet(text, "Source"),
    opened: bullet(text, "Opened"),
    updated: bullet(text, "Updated") || bullet(text, "Opened"),
    cards: [...new Set(cards)],
    approvals: parseApprovals(section(text, "Approvals")),
    history: parseHistory(section(text, "History")),
    body: (text ?? "").replace(/<!--[\s\S]*?-->\n?/g, "").trim(),
    file,
  };
}

// ---------------------------------------------------------------------------
// Reading the project
// ---------------------------------------------------------------------------

/**
 * The PRD priority Ted and Munawar set by dragging on the hosted board (written by `board pull` to
 * project-management/nova/priority.json): the PRD ids, first = work starts here. [] when none.
 */
export function readPriority(p) {
  try {
    const order = JSON.parse(read(path.join(p.root, "project-management", "nova", "priority.json")) ?? "{}").order;
    return Array.isArray(order) ? order.map(String) : [];
  } catch {
    return [];
  }
}

/** Sort by priority rank (named ids first, in order), else by id. */
const byPriority = (rank, key) => (a, b) =>
  (rank.has(key(a)) ? rank.get(key(a)) : 1e6) - (rank.has(key(b)) ? rank.get(key(b)) : 1e6) ||
  key(a).localeCompare(key(b), "en", { numeric: true });

export function readTasks(p) {
  const out = [];
  for (const dir of [p.tasks, p.done]) {
    for (const e of list(dir)) {
      if (!e.isFile() || !/^T-\d+\.md$/.test(e.name)) continue;
      const file = path.join(dir, e.name);
      const task = parseTask(read(file), rel(p.root, file));
      if (!task) continue;
      task.shots = shotsOf(p, dir, task.id);
      out.push(task);
    }
  }
  // Cards of a higher-priority PRD come first, so work starts from the first card of the first PRD.
  const rank = new Map(readPriority(p).map((id, i) => [id, i]));
  return out.sort((a, b) => (rank.has(a.prd) ? rank.get(a.prd) : 1e6) - (rank.has(b.prd) ? rank.get(b.prd) : 1e6) || a.id.localeCompare(b.id, "en", { numeric: true }));
}

function shotsOf(p, dir, id) {
  const shots = path.join(dir, id, "shots");
  return list(shots)
    .filter((e) => e.isFile() && IMAGE.test(e.name))
    .map((e) => e.name)
    .sort()
    .slice(0, MAX_SHOTS)
    .map((name) => rel(p.root, path.join(shots, name)));
}

export function readPrds(p) {
  const out = [];
  for (const m of list(path.join(p.req, "modules"))) {
    if (!m.isDirectory()) continue;
    const features = path.join(p.req, "modules", m.name, "features");
    for (const e of list(features)) {
      if (!e.isFile() || !e.name.endsWith(".md")) continue;
      const file = path.join(features, e.name);
      const prd = parsePrd(read(file), m.name, rel(p.root, file));
      if (prd) out.push(prd);
    }
  }
  return out.sort(byPriority(new Map(readPriority(p).map((id, i) => [id, i])), (x) => x.id));
}

function projectName(root) {
  try {
    const name = JSON.parse(read(path.join(root, "package.json")) ?? "{}").name;
    if (name) return String(name);
  } catch {}
  return path.basename(root);
}

// ---------------------------------------------------------------------------
// build
// ---------------------------------------------------------------------------

/** The moves a card or PRD gets the first time the board sees it: opened, then where it is now. */
function firstMoves(opened, updated, start, now, today) {
  const moves = [{ date: opened || updated || today, to: start }];
  if (now !== start) moves.push({ date: updated || opened || today, to: now });
  return moves;
}

/** This machine's Figma calls in the last 24 hours at build time, for the board's header (figma-budget.mjs counts them). */
export function figmaCount(root, now = new Date()) {
  const limits = loadLimits(root);
  return { used: readCalls(root, now.getTime()).length, day: limits.day, stop: limits.stop };
}

/**
 * The board from the files, carrying each card's moves over from the last build so the
 * history shows when it changed column.
 */
export function buildBoard(p, now = new Date(), docs = null) {
  const profileText = read(p.profile);
  const profile = parseProfile(profileText);
  const previous = readJson(p.json, { cards: [], prds: [] });
  const prevCards = new Map((previous.cards ?? []).map((c) => [c.id, c]));
  const prevPrds = new Map((previous.prds ?? []).map((c) => [c.id, c]));
  const today = now.toISOString().slice(0, 10);
  const warnings = [...(docs?.warnings ?? [])];
  const nobody = noRequester(profile, p.root);

  const prds = readPrds(p).map((prd) => {
    const before = prevPrds.get(prd.id);
    const moves = before?.moves ?? firstMoves(prd.opened, prd.updated, "draft", prd.stage, today);
    if (before && before.stage !== prd.stage) moves.push({ date: today, to: prd.stage });
    if (prd.requesterWarning) warnings.push(`${prd.id}: "Requested by" isn't a person; the board shows ${nobody}`);
    delete prd.requesterWarning;
    return { ...prd, requestedBy: prd.requestedBy || nobody, moves };
  });
  const prdTitle = new Map(prds.map((x) => [x.id, x.title]));

  const cards = readTasks(p).map((card) => {
    const before = prevCards.get(card.id);
    const moves = before?.moves ?? firstMoves(card.opened, card.updated, "backlog", card.column, today);
    if (before && before.column !== card.column) moves.push({ date: today, to: card.column });
    const doneAt = card.column === "done" ? ([...moves].reverse().find((m) => m.to === "done")?.date ?? card.updated) : "";
    if (card.requesterWarning) warnings.push(`${card.id}: "Requested by" isn't a person; the board shows ${nobody}`);
    delete card.requesterWarning;
    return { ...card, requestedBy: card.requestedBy || nobody, prdTitle: prdTitle.get(card.prd) ?? "", moves, doneAt };
  });

  const people = [...new Set([...profile.team, ...cards.map((c) => c.requestedBy), ...prds.map((x) => x.requestedBy)])]
    .filter((n) => n && n !== nobody);

  return {
    board: {
      version: BOARD_SCHEMA,
      ...(novaVersion() ? { nova: novaVersion() } : {}),
      generatedAt: now.toISOString(),
      project: { name: projectName(p.root), noRequester: nobody, owner: profile.owner, team: profile.team, client: profile.client, ...(profile.approver ? { approver: profile.approver } : {}) },
      columns: COLUMNS,
      prdStages: PRD_STAGES,
      people,
      cards,
      prds,
      ...(docs?.docs ? { docs: docs.docs } : {}),
      ...(/^tool:\s*figma\s*$/im.test(profileText ?? "") ? { figma: figmaCount(p.root, now) } : {}),
    },
    warnings,
  };
}

const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");

export function renderMarkdown(board) {
  const out = [
    "# Board",
    "",
    `Written by \`board.mjs build\` from the task files and PRDs at ${board.generatedAt.slice(0, 16).replace("T", " ")} UTC. Don't edit it by hand.`,
    "",
  ];
  for (const col of board.columns) {
    let cards = board.cards.filter((c) => c.column === col.id);
    if (col.id === "done") cards = cards.sort((a, b) => (b.doneAt || "").localeCompare(a.doneAt || ""));
    out.push(`## ${col.title}`, "");
    if (!cards.length) {
      out.push("_Nothing here._", "");
      continue;
    }
    out.push("| id | title | requested by | type | PRD | updated | note |", "|---|---|---|---|---|---|---|");
    for (const c of cards) {
      const note = [c.badge, c.note].filter(Boolean).join(": ");
      out.push(`| ${c.id} | ${cell(c.title)} | ${cell(c.requestedBy)} | ${c.type} | ${c.prd || "-"} | ${c.doneAt || c.updated} | ${cell(note)} |`);
    }
    out.push("");
  }
  out.push("## PRDs", "");
  if (!board.prds.length) out.push("_None yet._", "");
  else {
    out.push("| id | title | stage | requested by | module | updated | cards |", "|---|---|---|---|---|---|---|");
    const title = Object.fromEntries([...board.prdStages, { id: "rejected", title: "Rejected" }].map((s) => [s.id, s.title]));
    for (const x of board.prds) {
      out.push(`| ${x.id} | ${cell(x.title)} | ${title[x.stage]} (${x.status}) | ${cell(x.requestedBy)} | ${x.module} | ${x.updated} | ${x.cards.join(", ") || "-"} |`);
    }
    out.push("");
  }
  return out.join("\n");
}

/** `docs` is what `readDocs(p)` returned (it is async, so callers read it first); null leaves docs out. */
export function build(p, now = new Date(), docs = null) {
  const { board, warnings } = buildBoard(p, now, docs);
  writeAtomic(p.json, `${JSON.stringify(board, null, 2)}\n`);
  writeAtomic(p.md, `${renderMarkdown(board)}\n`);
  return { board, warnings };
}

// ---------------------------------------------------------------------------
// Module docs: the Docs tab's data and the change requests' files
// ---------------------------------------------------------------------------

/** A path code span: has a slash, ends in a file extension, or is a route group like (auth). */
export const isPathSpan = (s) => /\//.test(s) || /\.[a-z0-9]{1,5}$/i.test(s) || /^\([a-z0-9-]+\)$/i.test(s);
const PATH_GROUP = /\s*\(((?:\s*`[^`]+`\s*(?:,|;|\band\b|\bor\b)?)+)\s*\)/g;

/** Drop a parenthesised group made only of path code spans (an evidence citation); every other code span stays. */
export function dropPathGroups(text) {
  return String(text ?? "").replace(PATH_GROUP, (whole, inner) => {
    const spans = [...inner.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    return spans.length && spans.every(isPathSpan) ? "" : whole;
  });
}

/** Coming next: the requirement statuses the board draws, in its own words. */
export const COMING_STATUS = {
  draft: "proposed",
  "team-review": "proposed",
  "client-review": "proposed",
  "client-approved": "approved",
  building: "building",
};

export const DOC_REQUEST_STATES = ["open", "approved", "declined", "done"];
const REQUEST_ORDER = ["event", "module", "about", "entry-date", "entry-title", "asked", "by", "from", "status", "decided", "decided-by", "decided-from", "done"];
const NOT_GIVEN = "Not given";
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The project's module-docs engine, imported from its own folder, or null when the project has
 * no module docs (no config.json or no engine). Throws only when the engine is there but broken.
 */
export async function loadDocsEngine(p) {
  const engine = path.join(p.docs, "engine");
  if (!existsSync(path.join(p.docs, "config.json")) || !existsSync(path.join(engine, "pages.mjs"))) return null;
  const load = (name) => import(pathToFileURL(path.join(engine, name)).href);
  const [pages, requirements, config] = await Promise.all([load("pages.mjs"), load("requirements.mjs"), load("config.mjs")]);
  return { ...pages, ...requirements, loadConfig: config.loadConfig };
}

const blocksOf = (blocks) =>
  (blocks ?? []).map((b) => (b.type === "list" ? { list: b.items.map(dropPathGroups) } : { p: dropPathGroups(b.text) }));

function lintFails(engine, text, kind, fileName, tokens) {
  const { errors } = engine.lintText(text, { kind, fileName, tokens });
  return errors.length ? errors[0] : "";
}

function readModule(p, engine, mod, tokens, comingFor, warnings) {
  const dir = path.join(p.docs, "modules", mod.id);
  const out = {
    id: mod.id,
    name: String(mod.name ?? mod.id),
    status: "not-started",
    updated: "",
    hasPage: false,
    whatItIs: [],
    built: [],
    followUps: [],
    comingNext: comingFor(mod.id),
    history: [],
  };
  const ovFile = path.join(dir, "overview.md");
  const ovText = read(ovFile);
  if (ovText !== null) {
    const failed = lintFails(engine, ovText, "overview", "overview.md", tokens);
    if (failed) warnings.push(`module docs: ${rel(p.root, ovFile)} fails lint (${failed}); drawn as no page`);
    else {
      const ov = engine.parseOverview(ovText);
      const sec = (h) => blocksOf(ov.sections.find((s) => s.heading === h)?.blocks);
      Object.assign(out, {
        name: String(ov.meta.name || out.name),
        status: ov.meta.status === "in-progress" ? "in-progress" : "not-started",
        updated: String(ov.meta.updated ?? ""),
        hasPage: true,
        whatItIs: sec("What it is"),
        built: sec("What's built now"),
        followUps: sec("Open follow-ups"),
      });
    }
  }
  const histDir = path.join(dir, "history");
  for (const e of list(histDir)) {
    if (!e.isFile() || !e.name.endsWith(".md")) continue;
    const file = path.join(histDir, e.name);
    const text = read(file) ?? "";
    const failed = lintFails(engine, text, "entry", e.name, tokens);
    if (failed) {
      warnings.push(`module docs: ${rel(p.root, file)} fails lint (${failed}); left out of the history`);
      continue;
    }
    const entry = engine.parseEntry(text, e.name);
    out.history.push({
      key: e.name.replace(/\.md$/, ""),
      date: String(entry.meta.date),
      title: dropPathGroups(entry.meta.title).trim(),
      kind: entry.meta.kind === "backfill" ? "backfill" : "work",
      sections: entry.sections.map((s) => ({ heading: s.heading, blocks: blocksOf(s.blocks) })),
    });
  }
  out.history.sort((a, b) => (a.date === b.date ? b.key.localeCompare(a.key) : b.date.localeCompare(a.date)));
  return out;
}

/** `## <name>` body of a request file; "Not given" and placeholders read as "". */
const requestText = (text, name) => {
  const v = section(text, name);
  return v === NOT_GIVEN ? "" : v;
};

/** One request file as the board draws it, or null (with the reason) when it does not parse. */
export function parseDocRequest(engine, text) {
  const { data, problems } = engine.parseFrontMatter(text ?? "");
  if (problems.length) return { error: problems[0] };
  const event = String(data.event ?? "");
  if (!/^\d+$/.test(event)) return { error: 'front matter needs "event" (a number)' };
  if (!data.module) return { error: 'front matter needs "module"' };
  if (!DAY.test(String(data.asked ?? ""))) return { error: '"asked" must be YYYY-MM-DD' };
  const state = DOC_REQUEST_STATES.includes(data.status) ? data.status : "open";
  const about = String(data.about ?? "page");
  const req = {
    id: `e${event}`,
    module: String(data.module),
    target: about === "page" ? { kind: "page" } : { kind: "entry", key: about, date: String(data["entry-date"] ?? ""), title: String(data["entry-title"] ?? "") },
    asker: person(data.by).name,
    from: data.from === "client" ? "client" : "team",
    asked: String(data.asked),
    wrong: requestText(text, "What is wrong"),
    should: requestText(text, "What it should say"),
    state,
  };
  if (state !== "open" && data.decided) {
    req.decision = {
      by: person(data["decided-by"]).name,
      from: data["decided-from"] === "client" ? "client" : "team",
      date: String(data.decided),
      notes: requestText(text, "Decision notes"),
    };
  }
  if (state === "done") req.done = DAY.test(String(data.done ?? "")) ? String(data.done) : "";
  return { request: req };
}

function requestFiles(p) {
  const dir = path.join(p.docs, "requests");
  return list(dir)
    .filter((e) => e.isFile() && e.name.endsWith(".md") && !/^readme\.md$/i.test(e.name))
    .map((e) => path.join(dir, e.name))
    .sort();
}

/**
 * The `docs` field for board.json: `{ docs, warnings }`. `docs` is null when the project has no
 * module docs, or when they cannot be read (then one warning says why). Never throws.
 */
export async function readDocs(p) {
  const warnings = [];
  try {
    const engine = await loadDocsEngine(p);
    if (!engine) return { docs: null, warnings };
    const config = engine.loadConfig(path.join(p.docs, "config.json"));
    if (!config) return { docs: null, warnings: ["module docs: config.json does not parse; the board has no docs"] };
    // The engine's own defaults point at the engine's folder; every path is given explicitly.
    const tokens = engine.projectTokens(p.root);
    let requirements = null;
    if (config.requirements) {
      try {
        requirements = engine.readRequirements(config, p.root);
      } catch (err) {
        warnings.push(`module docs: the requirements could not be read (${err.message}); no Coming next`);
      }
    }
    const statuses = config.requirements?.comingNext ?? [];
    const comingFor = (id) =>
      requirements
        ? engine
            .comingNext(requirements, id, statuses)
            .filter((item) => COMING_STATUS[item.status])
            .map((item) => ({ title: engine.stripIds(item.title), summary: engine.stripIds(item.summary ?? ""), status: COMING_STATUS[item.status] }))
            .filter((item) => item.title)
        : [];
    const modules = config.modules.map((mod) => readModule(p, engine, mod, tokens, comingFor, warnings));
    const known = new Set(modules.map((m) => m.id));
    const requests = [];
    for (const file of requestFiles(p)) {
      const parsed = parseDocRequest(engine, read(file));
      if (parsed.error) warnings.push(`module docs: ${rel(p.root, file)} does not parse (${parsed.error}); skipped`);
      else if (!known.has(parsed.request.module)) warnings.push(`module docs: ${rel(p.root, file)} is for an unknown module; skipped`);
      else requests.push(parsed.request);
    }
    requests.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
    // Who decides docs requests on the team link (config requests.approver); "" = any teammate but the asker.
    const approver = String(config.requests?.approver ?? "").trim();
    return { docs: { installed: String(config.installed ?? "").slice(0, 10), modules, requests, approver }, warnings };
  } catch (err) {
    return { docs: null, warnings: [...warnings, `module docs could not be read (${err.message}); the board has no docs`] };
  }
}

function findDocRequest(p, engine, eventId) {
  for (const file of requestFiles(p)) {
    const text = read(file) ?? "";
    if (String(engine.parseFrontMatter(text).data.event ?? "") === String(eventId)) return { file, text };
  }
  return null;
}

function requestBody(wrong, should, notes) {
  const out = ["", "## What is wrong", "", wrong, "", "## What it should say", "", should || NOT_GIVEN, ""];
  if (notes !== null) out.push("## Decision notes", "", notes || NOT_GIVEN, "");
  return out.join("\n");
}

const oneLine = (s) => String(s ?? "").trim();

/** A docs request or decision from the hosted board into module-docs/requests/. Returns the line to print. */
export function applyDocEvent(p, ev, engine, modules = {}) {
  if (!engine) return `skipped · e${ev.id ?? "?"} · doc ${ev.kind === "doc-decide" ? "decision" : "request"} · this project has no module docs`;
  const date = (ev.at ?? new Date().toISOString()).slice(0, 10);
  const from = ev.from === "client" ? "client" : "team";
  const name = person(ev.name).name;
  const dir = path.join(p.docs, "requests");
  if (ev.kind === "doc-request") {
    if (findDocRequest(p, engine, ev.id)) return `skipped · e${ev.id} · already written`;
    const wrong = oneLine(ev.wrong);
    const should = oneLine(ev.should);
    let file = path.join(dir, `${date}-${slug(wrong)}.md`);
    for (let i = 2; existsSync(file); i++) file = path.join(dir, `${date}-${slug(wrong)}-${i}.md`);
    const entry = ev.target && ev.target !== "page";
    const data = {
      event: String(ev.id),
      module: String(ev.module ?? ""),
      about: entry ? String(ev.target) : "page",
      ...(entry ? { "entry-date": String(ev.entryDate ?? ""), "entry-title": String(ev.entryTitle ?? "") } : {}),
      asked: date,
      by: name,
      from,
      status: "open",
    };
    writeAtomic(file, engine.formatFrontMatter(data, REQUEST_ORDER) + requestBody(wrong, should, null));
    const moduleName = modules[data.module] ?? data.module;
    const target = entry ? `the entry ${quote(ev.entryTitle)} (${ev.entryDate ?? ""})` : "the whole page";
    return `doc request · ${rel(p.root, file)} · ${moduleName}, ${target} · ${name}: ${quote(wrong)} · should say: ${quote(should || NOT_GIVEN)}`;
  }
  // doc-decide
  const eventId = String(ev.request ?? "").replace(/^e/, "");
  const found = findDocRequest(p, engine, eventId);
  if (!found) return `skipped · e${eventId} · no such request any more`;
  const { data } = engine.parseFrontMatter(found.text);
  if (data.status && data.status !== "open") return `skipped · e${eventId} · already decided (${data.status})`;
  const approve = ev.decision === "approve";
  const notes = oneLine(ev.notes);
  const next = { ...data, status: approve ? "approved" : "declined", decided: date, "decided-by": name, "decided-from": from };
  const wrong = requestText(found.text, "What is wrong");
  const should = requestText(found.text, "What it should say");
  writeAtomic(found.file, engine.formatFrontMatter(next, REQUEST_ORDER) + requestBody(wrong, should, notes));
  return `doc ${approve ? "approved" : "turned down"} · ${rel(p.root, found.file)} · ${name} (${from}): ${quote(notes || NOT_GIVEN)}`;
}

// ---------------------------------------------------------------------------
// Hosting: push, pull, link, revoke
// ---------------------------------------------------------------------------

export function hosting(p) {
  try {
    const h = JSON.parse(read(path.join(p.log, "hosting.json")) ?? "null");
    if (h?.url && h?.secret) return { url: h.url.replace(/\/+$/, ""), secret: h.secret };
  } catch {}
  return null;
}

async function call(h, method, route, body) {
  const res = await fetch(`${h.url}${route}`, {
    method,
    headers: { authorization: `Bearer ${h.secret}`, ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  if (!res.ok) throw new Error(`${method} ${route}: ${res.status} ${json?.error ?? text.slice(0, 200)}`);
  return json ?? {};
}

/**
 * The steps `shrinkJpeg` tries, first fit wins: lower quality at the original width, then
 * narrower at q60, never wider than the image (`--resampleWidth` would upscale it).
 */
export function shrinkSteps(width) {
  return [{ quality: 80 }, { quality: 65 }, { quality: 50 }, ...[1600, 1280, 1024, 800].filter((w) => w < width).map((w) => ({ quality: 60, width: w }))];
}

/**
 * A JPEG over the limit re-encoded smaller with macOS `sips`, for the board only: the file on
 * disk is never changed. null when no step gets it under the limit, or there is no sips.
 */
export function shrinkJpeg(file, { limit = MAX_SHOT_BYTES, run = execFileSync, platform = process.platform } = {}) {
  if (platform !== "darwin") return null;
  const tmp = path.join(os.tmpdir(), `nova-shot-${process.pid}-${Date.now()}.jpg`);
  try {
    const width = Number(/pixelWidth:\s*(\d+)/.exec(run("sips", ["-g", "pixelWidth", file], { encoding: "utf8" }))?.[1]) || 0;
    for (const step of shrinkSteps(width)) {
      const resize = step.width ? ["--resampleWidth", String(step.width)] : [];
      run("sips", ["-s", "format", "jpeg", "-s", "formatOptions", String(step.quality), ...resize, file, "--out", tmp], { stdio: "ignore" });
      const out = readFileSync(tmp);
      if (out.length <= limit) return out;
    }
    return null;
  } catch {
    return null;
  } finally {
    rmSync(tmp, { force: true });
  }
}

/**
 * Every card's screenshots not sent before, in any column. A shot is known by the hash of the
 * file on disk (not of what is sent), so a shrink is redone only when the file changes. A JPEG
 * over the limit is shrunk on the way; one that can't be (or any other type over it) is left
 * out by name, and the board shows "Screenshot not available" for it. pushed.json keeps each
 * sent shot's size and time beside its hash, so a push reads only the files that changed (an
 * entry from before 2.1.0 is the bare hash: read once more, then kept the new way).
 */
export function shotsToSend(p, board, shrink = shrinkJpeg) {
  const sentFile = path.join(p.log, "pushed.json");
  const sent = readJson(sentFile, {});
  const shots = [];
  const shrunk = [];
  const left = [];
  let upgraded = false;
  for (const card of board.cards) {
    for (const shot of card.shots ?? []) {
      const file = path.join(p.root, shot);
      const was = sent[shot];
      let data, st;
      try {
        st = statSync(file);
        if (was && typeof was === "object" && was.size === st.size && was.mtimeMs === st.mtimeMs) continue;
        data = readFileSync(file);
      } catch {
        continue;
      }
      const hash = createHash("sha1").update(data).digest("hex");
      const stamp = { hash, size: st.size, mtimeMs: st.mtimeMs };
      if ((typeof was === "string" ? was : was?.hash) === hash) {
        sent[shot] = stamp;
        upgraded = true;
        continue;
      }
      if (data.length > MAX_SHOT_BYTES) {
        const small = /\.jpe?g$/i.test(shot) ? shrink(file) : null;
        if (!small || small.length > MAX_SHOT_BYTES) {
          left.push(shot);
          continue;
        }
        shrunk.push(shot);
        data = small;
      }
      shots.push({ shot, stamp, data: data.toString("base64") });
    }
  }
  if (upgraded) writeAtomic(sentFile, `${JSON.stringify(sent, null, 2)}\n`);
  /** Note a batch as sent, once its request has gone through, so a failed push resumes there. */
  const record = (batch) => {
    for (const s of batch) sent[s.shot] = s.stamp;
    writeAtomic(sentFile, `${JSON.stringify(sent, null, 2)}\n`);
  };
  return { shots, shrunk, left, record };
}

/** Shots split into requests of at most `limit` base64 characters; one bigger than that goes alone. */
export function batches(shots, limit = MAX_BATCH_CHARS) {
  const out = [];
  let size = 0;
  for (const s of shots) {
    if (!out.length || size + s.data.length > limit) {
      out.push([]);
      size = 0;
    }
    out.at(-1).push(s);
    size += s.data.length;
  }
  return out;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const shotName = (shot) => shot.split("/").slice(-3).join("/").replace("/shots/", " ");

export async function push(p, { shrink = shrinkJpeg } = {}) {
  const h = hosting(p);
  if (!h) return "No hosted board (no log/hosting.json); nothing to push.";
  const board = readJson(p.json, null) ?? build(p, new Date(), await readDocs(p)).board;
  const { shots, shrunk, left, record } = shotsToSend(p, board, shrink);
  // Images first, the board last: the board never lists a shot that has not arrived.
  for (const batch of batches(shots)) {
    await call(h, "POST", "/api/sync", { images: Object.fromEntries(batch.map((s) => [s.shot, s.data])) });
    record(batch);
  }
  await call(h, "POST", "/api/sync", { board });
  const n = shots.length;
  let out = `Pushed the board to ${h.url}${n ? ` with ${plural(n, "screenshot")}` : ""}${shrunk.length ? ` (${shrunk.length} shrunk to fit)` : ""}.`;
  if (left.length) out += ` Left out, too big to send (the board shows "Screenshot not available"): ${left.map(shotName).join(", ")}.`;
  return out;
}

function findTask(p, id) {
  for (const dir of [p.tasks, p.done]) {
    const file = path.join(dir, `${id}.md`);
    if (existsSync(file)) return file;
  }
  return null;
}

function findPrd(p, id) {
  for (const m of list(path.join(p.req, "modules"))) {
    if (!m.isDirectory()) continue;
    const features = path.join(p.req, "modules", m.name, "features");
    for (const e of list(features)) {
      if (!e.isFile() || !e.name.endsWith(".md")) continue;
      const file = path.join(features, e.name);
      if (parsePrd(read(file), m.name, file)?.id === id) return file;
    }
  }
  return null;
}

/**
 * Add a line at the end of `## <name>`, dropping the template's `<…>` placeholder lines there.
 * A missing section is created before `## History` / `## Log` (History: before `## Log`), else at the end.
 */
export function appendToSection(text, name, line) {
  const lines = text.replace(/\n+$/, "").split("\n");
  const isHead = (l, n) => l.trim().toLowerCase() === `## ${n}`.toLowerCase();
  const start = lines.findIndex((l) => isHead(l, name));
  if (start === -1) {
    const before = name.toLowerCase() === "history" ? ["log"] : ["history", "log"];
    let at = lines.findIndex((l) => before.some((n) => isHead(l, n)));
    if (at === -1) at = lines.length;
    const block = [`## ${name}`, "", line, ""];
    if (at === lines.length) block.pop();
    if (at > 0 && lines[at - 1].trim()) block.unshift("");
    lines.splice(at, 0, ...block);
    return `${lines.join("\n")}\n`;
  }
  let end = start + 1;
  while (end < lines.length && !/^## /.test(lines[end])) end++;
  const body = lines.slice(start + 1, end).filter((l) => !/^<.*>$/.test(l.trim()));
  while (body.length && !body[0].trim()) body.shift();
  while (body.length && !body[body.length - 1].trim()) body.pop();
  // an Approvals section ends with its Waivers line; new lines go above it
  const waivers = body.findIndex((l) => /^Waivers:/i.test(l.trim()));
  if (waivers === -1) body.push(line);
  else body.splice(waivers, 0, line);
  const rebuilt = ["", ...body];
  if (end < lines.length) rebuilt.push("");
  return `${[...lines.slice(0, start + 1), ...rebuilt, ...lines.slice(end)].join("\n")}\n`;
}

const quote = (s) => `"${String(s ?? "").replace(/\s*\n\s*/g, " ").replace(/"/g, "'").trim()}"`;
const slug = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "request";

/**
 * Write one event from the hosted board into the files. Returns the line to print.
 * `requesters` maps an id to the requester whose own team approval is flagged (ownApprovalBlocked).
 * `docs` carries the project's module-docs engine and module names, for docs requests (see pull).
 */
export function applyEvent(p, ev, requesters = {}, docs = { engine: null, modules: {} }) {
  if (ev.kind === "doc-request" || ev.kind === "doc-decide") return applyDocEvent(p, ev, docs.engine, docs.modules);
  const date = (ev.at ?? new Date().toISOString()).slice(0, 10);
  const name = person(ev.name).name;
  if (ev.kind === "prd-priority") {
    const order = Array.isArray(ev.order) ? ev.order.map(String) : [];
    writeAtomic(path.join(p.root, "project-management", "nova", "priority.json"), `${JSON.stringify({ order, by: name, at: ev.at ?? new Date().toISOString() }, null, 2)}\n`);
    return `priority · ${name} set the order · work starts from ${order[0] ?? "none"}, then ${order.slice(1, 4).join(", ")}`;
  }
  if (ev.kind === "prd-feedback") {
    const fid = String(ev.item ?? "").toUpperCase();
    const ffile = findPrd(p, fid);
    if (!ffile) return `skipped · ${fid} · no such PRD any more`;
    const side = ev.from === "client" ? "client" : "team";
    writeAtomic(ffile, appendToSection(read(ffile) ?? "", "History", `- ${date} · ${side} · ${name} left feedback: ${quote(ev.notes)}`));
    return `feedback · ${fid} · ${side} · ${name}: ${quote(ev.notes)} · NEXT: revise the PRD from it (the board keeps every version)`;
  }
  // the board's old request form; nothing on the board sends these any more
  if (ev.kind === "request") return `skipped · e${ev.id ?? "?"} · a new-requirement request (the board no longer takes them)`;
  const id = String(ev.item ?? "").toUpperCase();
  const file = id.startsWith("R-") ? findPrd(p, id) : findTask(p, id);
  if (!file) return `skipped · ${id} · no such PRD or task any more`;
  const stage = ev.stage === "client" ? "Client" : "Team";
  let text = read(file) ?? "";
  let route = "";
  if (ev.kind === "approve") {
    // A task approved at team review is either done or sent on to the client (ev.route "done" | "client").
    if (stage === "Team" && !id.startsWith("R-") && (ev.route === "done" || ev.route === "client")) {
      route = ev.route === "done" ? ", done" : `, sent to ${clientFirstName(p)}`;
    }
    text = appendToSection(text, "Approvals", `- ${stage}: approved ${date} by ${name}${route}: ${quote(ev.notes)}`);
  } else if (ev.kind === "changes") {
    text = appendToSection(text, "History", `- ${date} · ${stage.toLowerCase()} · ${name} asked for changes: ${quote(ev.notes)}`);
  } else {
    return `skipped · ${id} · unknown event ${ev.kind}`;
  }
  writeAtomic(file, text);
  const own = stage === "Team" && requesters[id] && requesters[id].toLowerCase() === name.toLowerCase();
  const turnedDown = ev.kind === "changes" && stage === "Client" && !id.startsWith("R-");
  const verb = ev.kind === "approve" ? "approved" : turnedDown ? "turned down" : "changes";
  const next = ev.kind === "approve" && route ? (ev.route === "done" ? " · NEXT: commit, then Done" : " · NEXT: commit, then Client approval") : turnedDown ? " · NEXT: back to build (design for a design change), then QA and team review again" : "";
  return `${verb} · ${id} · ${stage.toLowerCase()} · ${name}: ${quote(ev.notes)}${own ? " · NOTE: the requester can't approve their own" : ""}${next}`;
}

/** The client's first name from the profile's `client:` line ("Ted (ted@girudo.com)" -> "Ted"), else "the client". */
function clientFirstName(p) {
  const client = parseProfile(read(p.profile)).client;
  return client.replace(/\s*\(.*$/, "").trim() || "the client";
}

/**
 * The requester of every item whose own team approval does not count: every PRD and every task
 * except a HOTFIX, whose requester may approve it themselves at team review.
 */
export function ownApprovalBlocked(board) {
  const items = [...(board.cards ?? []).filter((c) => (c.lane ?? "").toUpperCase() !== "HOTFIX"), ...(board.prds ?? [])];
  // the profile's approver may approve what they asked for themselves
  const approver = (board.project?.approver ?? "").toLowerCase();
  return Object.fromEntries(items.filter((x) => !approver || x.requestedBy.toLowerCase() !== approver).map((x) => [x.id, x.requestedBy]));
}

export async function pull(p) {
  const h = hosting(p);
  if (!h) return ["No hosted board (no log/hosting.json); nothing to pull."];
  const syncFile = path.join(p.log, "sync.json");
  const state = JSON.parse(read(syncFile) ?? "{}");
  const res = await call(h, "GET", `/api/sync?since=${encodeURIComponent(state.cursor ?? "")}`);
  const board = readJson(p.json, null) ?? buildBoard(p).board;
  const requesters = ownApprovalBlocked(board);
  const events = res.events ?? [];
  const docs = { engine: null, modules: {} };
  if (events.some((ev) => ev.kind === "doc-request" || ev.kind === "doc-decide")) {
    docs.engine = await loadDocsEngine(p);
    const config = docs.engine?.loadConfig(path.join(p.docs, "config.json"));
    docs.modules = Object.fromEntries((config?.modules ?? []).map((m) => [m.id, m.name]));
  }
  const lines = events.map((ev) => applyEvent(p, ev, requesters, docs));
  writeAtomic(syncFile, `${JSON.stringify({ cursor: res.cursor ?? state.cursor ?? "" }, null, 2)}\n`);
  return lines.length ? lines : ["Nothing new on the hosted board."];
}

export async function link(p, item) {
  const h = hosting(p);
  if (!h) return "No hosted board (no log/hosting.json): show the client the PRD or screenshots yourself and record their answer.";
  if (item === "--team") {
    const res = await call(h, "POST", "/api/links", { kind: "team" });
    return `Team link (the old one no longer works): ${res.url}`;
  }
  if (item === "--docs") {
    const res = await call(h, "POST", "/api/links", { kind: "docs" });
    return `The client's standing link (Board, PRDs, History and Docs; they approve or ask for changes only on what waits on them, never on the docs; never expires; the old one no longer works): ${res.url}`;
  }
  if (item === "--developers") {
    const res = await call(h, "POST", "/api/links", { kind: "developers" });
    return `The developers' link (the Docs tab alone, read only; never expires; the old one no longer works): ${res.url}`;
  }
  const id = String(item ?? "").toUpperCase();
  if (!/^[RT]-\d+$/.test(id)) throw new Error("link needs a PRD or task id (R-001, T-004), --team, --docs or --developers");
  const res = await call(h, "POST", "/api/links", { kind: "client", item: id });
  return `Client link for ${id}: ${res.url}`;
}

export async function revoke(p, item) {
  const h = hosting(p);
  if (!h) return "No hosted board; nothing to revoke.";
  if (item === "--docs") {
    const res = await call(h, "POST", "/api/links/revoke", { kind: "docs" });
    return `Revoked ${res.revoked ?? 0} docs link${res.revoked === 1 ? "" : "s"}.`;
  }
  if (item === "--developers") {
    const res = await call(h, "POST", "/api/links/revoke", { kind: "developers" });
    return `Revoked ${res.revoked ?? 0} developers' link${res.revoked === 1 ? "" : "s"}.`;
  }
  const id = String(item ?? "").toUpperCase();
  const res = await call(h, "POST", "/api/links/revoke", { item: id });
  return `Revoked ${res.revoked ?? 0} link${res.revoked === 1 ? "" : "s"} for ${id}.`;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

async function main(argv) {
  const args = argv.slice();
  let root;
  const at = args.indexOf("--root");
  if (at !== -1) {
    root = args[at + 1];
    args.splice(at, 2);
  }
  const p = paths(projectRoot(root));
  const [cmd, arg] = args;
  if (!existsSync(p.crew)) throw new Error(`No Nova crew folder at ${rel(process.cwd(), p.crew) || p.crew}. Run /nova init first.`);
  switch (cmd) {
    case "build": {
      const { board, warnings } = build(p, new Date(), await readDocs(p));
      for (const w of warnings) console.error(`warning: ${w}`);
      const count = (id) => board.cards.filter((c) => c.column === id).length;
      const docs = board.docs ? ` · Docs ${board.docs.modules.length} modules, ${board.docs.requests.length} requests` : "";
      console.log(`Board: ${board.columns.map((c) => `${c.title} ${count(c.id)}`).join(" · ")} · PRDs ${board.prds.length}${docs}`);
      return;
    }
    case "push":
      console.log(await push(p));
      return;
    case "pull":
      for (const line of await pull(p)) console.log(line);
      return;
    case "link":
      console.log(await link(p, arg));
      return;
    case "revoke":
      console.log(await revoke(p, arg));
      return;
    default:
      throw new Error("usage: node board.mjs build | push | pull | link <id|--team|--docs|--developers> | revoke <id|--docs|--developers>  [--root <dir>]");
  }
}

// realpath on both sides: through a symlinked skill folder (aistack add --link) the two differ
if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(path.resolve(process.argv[1]))) {
  main(process.argv.slice(2)).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
