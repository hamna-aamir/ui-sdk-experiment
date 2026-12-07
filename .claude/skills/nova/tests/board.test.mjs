// Tests for Nova's board engine.
//
//   node --test skills/nova/tests/
//
// Every test builds its own project in a temporary folder; push and pull talk to a
// small HTTP server started here, never to a real hosted board.

import assert from "node:assert/strict";
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { createHash } from "node:crypto";

import {
  appendToSection,
  applyEvent,
  batches,
  build,
  dropPathGroups,
  link,
  loadDocsEngine,
  readDocs,
  revoke,
  section,
  ownApprovalBlocked,
  columnOf,
  parsePrd,
  parseProfile,
  parseApprovals,
  parseWhereToSee,
  parseTask,
  paths,
  person,
  pull,
  push,
  shotsToSend,
  shrinkJpeg,
  shrinkSteps,
  stageOf,
  noRequester,
} from "../engine/board.mjs";
import { parseFeature } from "../../module-docs/templates/module-docs/engine/requirements.mjs";

const here = path.dirname(new URL(import.meta.url).pathname);
const template = (name) => readFileSync(path.join(here, "..", "templates", name), "utf8");

function project() {
  const root = mkdtempSync(path.join(tmpdir(), "nova-board-"));
  const p = paths(root);
  mkdirSync(p.done, { recursive: true });
  mkdirSync(p.log, { recursive: true });
  writeFileSync(
    p.profile,
    "# Nova profile\nproject: Acme Shop\nowner: Munawar\nset up: 2026-10-01\n\n## People\nteam: Munawar, Asif\nclient: Acme\n\n## Way of working\nhosting: none\n",
  );
  return p;
}

function task(id, fields, extra = "") {
  const top = Object.entries(fields)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  return `# ${id} · ${fields.Title ?? "A task"}\n\n${top}\n\n## Brief\nLet people pay with a saved card.\n\n## Acceptance\n- [x] Saved card shows\n- [ ] Expired card warns\n\n## Approvals\n<- Team: approved YYYY-MM-DD by <name>: "<notes>">\nWaivers: none\n\n## History\n\n## Log\n- 2026-10-02T10:00:00Z · station 5 · build · model: opus\n- 2026-10-02T11:00:00Z · PIXEL · T-001 · mock done\n${extra}`;
}

function prd(id, status, requester = "Asif") {
  return template("prd.md")
    .replace("# <Title, in the words the client would use>", "# Pay with a saved card")
    .replace("<R-###>", id)
    .replace("- **Status:** draft", `- **Status:** ${status}`)
    .replace("<one sentence: what this lets someone do>", "Customers pay in one tap with a card they saved before.")
    .replace("<a person, never a member>", requester)
    .replace("- **Opened:** <YYYY-MM-DD>", "- **Opened:** 2026-10-01");
}

function writePrd(p, id, status, requester) {
  const dir = path.join(p.req, "modules", "checkout", "features");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${id}-saved-card.md`);
  writeFileSync(file, prd(id, status, requester));
  return file;
}

test("profile: team starts with the owner, client and hosting none are empty", () => {
  assert.deepEqual(parseProfile("owner: Munawar\nteam: Asif\nclient: none\nhosting: none\n"), {
    owner: "Munawar",
    team: ["Munawar", "Asif"],
    client: "",
    hosting: "",
    project: "",
    approver: "",
  });
  assert.deepEqual(parseProfile("owner: Munawar\nteam: <owner first>\nclient: Acme\n").team, ["Munawar"]);
});

test("columns come from the station; PRD stages from the status", () => {
  assert.equal(columnOf("INTAKE").column, "backlog");
  for (const s of ["DESIGN", "DESIGN QA", "CHECK", "RESEARCH", "BUILD", "BUILD QA"]) assert.equal(columnOf(s).column, "in-progress");
  assert.deepEqual(columnOf("DESIGN GATE"), { column: "in-progress", badge: "Waiting on team" });
  assert.deepEqual(columnOf("BLOCKED"), { column: "in-progress", badge: "Blocked" });
  assert.deepEqual(columnOf("NOT VERIFIED"), { column: "in-review", badge: "Not verified" });
  assert.equal(columnOf("TEAM REVIEW").column, "in-review");
  assert.equal(columnOf("COMMIT").column, "in-review");
  assert.equal(columnOf("CLIENT").column, "client");
  assert.equal(columnOf("DONE").column, "done");
  assert.equal(stageOf("draft"), "draft");
  assert.equal(stageOf("team-review"), "team");
  assert.equal(stageOf("client-review"), "client");
  for (const s of ["client-approved", "building", "built"]) assert.equal(stageOf(s), "approved");
  assert.equal(stageOf("rejected"), "rejected");
});

test("a requester is a person, never a crew member", () => {
  assert.deepEqual(person("Asif"), { name: "Asif", member: false });
  for (const v of ["Nova", "pixel", "Build", "the designer", "Claude", "<a person>", ""]) assert.equal(person(v).name, "Unknown", v);
  assert.equal(person("Nova", "").name, "");
});

test("nobody named: the profile's project line, else the repo folder's name, capitalised", () => {
  assert.equal(noRequester({ project: "Acme Shop" }, "/x/shop"), "Acme Shop");
  assert.equal(noRequester({ project: "" }, "/Users/me/girudo"), "Girudo");
  assert.equal(parseProfile("project: Acme Shop\n").project, "Acme Shop");
});

test("the task template parses, placeholders stay empty", () => {
  const t = parseTask(template("task.md").replace("# <id> · <title>", "# T-001 · Saved cards"), "x");
  assert.equal(t.id, "T-001");
  assert.equal(t.column, "backlog");
  assert.equal(t.requestedBy, "");
  assert.equal(t.prd, "");
  assert.equal(t.note, "");
  assert.deepEqual(t.acceptance, []);
});

test("module-docs reads a Nova PRD: status and summary", () => {
  const f = parseFeature(prd("R-001", "client-approved"), "checkout");
  assert.equal(f.title, "Pay with a saved card");
  assert.equal(f.status, "client-approved");
  assert.equal(f.summary, "Customers pay in one tap with a card they saved before.");
  const n = parsePrd(prd("R-001", "client-approved"), "checkout", "f.md");
  assert.equal(n.id, "R-001");
  assert.equal(n.stage, "approved");
  assert.equal(n.requestedBy, "Asif");
});

test("build: board.json and board.md show people, columns and the PRD", () => {
  const p = project();
  try {
    writePrd(p, "R-001", "building");
    writeFileSync(
      path.join(p.tasks, "T-001.md"),
      task("T-001", { Title: "Saved cards", Lane: "FULL", Status: "BUILD QA", "Requested by": "Asif", PRD: "R-001", Type: "feature", Opened: "2026-10-02", Updated: "2026-10-03", "Board note": "Checking the build against the design" }),
    );
    writeFileSync(
      path.join(p.done, "T-000.md"),
      task("T-000", { Title: "Card list", Lane: "FAST", Status: "DONE", "Requested by": "Pixel", PRD: "none", Type: "bug", Opened: "2026-09-20", Updated: "2026-09-25" }),
    );
    mkdirSync(path.join(p.tasks, "T-001", "shots"), { recursive: true });
    writeFileSync(path.join(p.tasks, "T-001", "shots", "1-list.png"), "png");
    writeFileSync(path.join(p.tasks, "T-001", "shots", "notes.txt"), "not an image");

    const { board, warnings } = build(p, new Date("2026-10-03T12:00:00Z"));
    assert.deepEqual(warnings, ['T-000: "Requested by" isn\'t a person; the board shows Acme Shop']);
    const [t0, t1] = board.cards;
    assert.equal(t1.column, "in-progress");
    assert.equal(t1.prdTitle, "Pay with a saved card");
    assert.deepEqual(t1.shots, ["project-management/nova/tasks/T-001/shots/1-list.png"]);
    assert.deepEqual(t1.acceptance, [
      { text: "Saved card shows", done: true },
      { text: "Expired card warns", done: false },
    ]);
    assert.equal(t0.column, "done");
    assert.equal(t0.requestedBy, "Acme Shop");
    assert.equal(board.project.noRequester, "Acme Shop");
    assert.equal(t0.type, "bug");
    assert.equal(board.prds[0].stage, "approved");
    assert.deepEqual(board.people, ["Munawar", "Asif"]);
    assert.equal(board.project.client, "Acme");

    const md = readFileSync(p.md, "utf8");
    assert.match(md, /## In progress\n\n\| id \| title \| requested by/);
    assert.match(md, /\| T-001 \| Saved cards \| Asif \| feature \| R-001 \| 2026-10-03 \| Checking the build against the design \|/);
    const json = readFileSync(p.json, "utf8");
    for (const member of ["PIXEL", "Pixel", "build · model"]) assert.ok(!md.includes(member), `board.md names ${member}`);
    assert.ok(!json.includes("PIXEL ·"), "board.json carries the Log");
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("build: a Figma project's board carries the Figma count, a code project's doesn't", () => {
  const p = project();
  try {
    const now = new Date("2026-10-03T12:00:00Z");
    assert.equal(build(p, now).board.figma, undefined);
    writeFileSync(p.profile, `${readFileSync(p.profile, "utf8")}\n## Design\ntool: figma\n`);
    mkdirSync(path.join(p.log, "figma-calls"), { recursive: true });
    const calls = [now.getTime() - 3_600_000, now.getTime() - 60_000, now.getTime() - 30 * 3_600_000];
    writeFileSync(path.join(p.log, "figma-calls", "2026-10-03.log"), `${calls.slice(0, 2).join("\n")}\n`);
    writeFileSync(path.join(p.log, "figma-calls", "2026-10-02.log"), `${calls[2]}\n`);
    assert.deepEqual(build(p, now).board.figma, { used: 2, day: 200, stop: 190 });
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("build: a card's moves are kept from one build to the next", () => {
  const p = project();
  try {
    const file = path.join(p.tasks, "T-001.md");
    const fields = { Title: "Saved cards", Lane: "FULL", Status: "INTAKE", "Requested by": "Asif", PRD: "R-001", Opened: "2026-10-02" };
    writeFileSync(file, task("T-001", fields));
    build(p, new Date("2026-10-02T09:00:00Z"));
    writeFileSync(file, task("T-001", { ...fields, Status: "DESIGN" }));
    build(p, new Date("2026-10-03T09:00:00Z"));
    writeFileSync(file, task("T-001", { ...fields, Status: "DESIGN QA" }));
    build(p, new Date("2026-10-04T09:00:00Z"));
    writeFileSync(file, task("T-001", { ...fields, Status: "DONE" }));
    const { board } = build(p, new Date("2026-10-09T09:00:00Z"));
    assert.deepEqual(board.cards[0].moves, [
      { date: "2026-10-02", to: "backlog" },
      { date: "2026-10-03", to: "in-progress" },
      { date: "2026-10-09", to: "done" },
    ]);
    assert.equal(board.cards[0].doneAt, "2026-10-09");
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("appendToSection replaces placeholders, keeps the next section, creates a missing one", () => {
  const text = "# T\n\n## Approvals\n<- Team: approved …>\nWaivers: none\n\n## Commit\nabc\n";
  assert.equal(
    appendToSection(text, "Approvals", "- Team: approved 2026-10-03 by Asif: \"ok\""),
    "# T\n\n## Approvals\n\n- Team: approved 2026-10-03 by Asif: \"ok\"\nWaivers: none\n\n## Commit\nabc\n",
  );
  assert.equal(appendToSection("# T\n\n## Log\n- x\n", "History", "- h"), "# T\n\n## History\n\n- h\n\n## Log\n- x\n");
  assert.equal(appendToSection("# T\n", "History", "- h"), "# T\n\n## History\n\n- h\n");
});

test("applyEvent: approvals and change requests land in the files; an old board request writes nothing", () => {
  const p = project();
  try {
    const prdFile = writePrd(p, "R-001", "team-review", "Asif");
    const taskFile = path.join(p.tasks, "T-001.md");
    writeFileSync(taskFile, task("T-001", { Status: "CLIENT", "Requested by": "Asif" }));

    assert.equal(
      applyEvent(p, { kind: "approve", item: "R-001", stage: "team", name: "Munawar", notes: "Looks right", at: "2026-10-03T10:00:00Z" }, { "R-001": "Asif" }),
      'approved · R-001 · team · Munawar: "Looks right"',
    );
    assert.match(readFileSync(prdFile, "utf8"), /## Approvals\n\n- Team: approved 2026-10-03 by Munawar: "Looks right"\n\n## Cards/);

    assert.match(
      applyEvent(p, { kind: "approve", item: "R-001", stage: "team", name: "Asif", at: "2026-10-03T10:00:00Z" }, { "R-001": "Asif" }),
      /the requester can't approve their own/,
    );

    applyEvent(p, { kind: "changes", item: "t-001", stage: "client", name: "Dana (Acme)", notes: 'Make it "bigger"\nplease', at: "2026-10-04T08:00:00Z" });
    assert.match(readFileSync(taskFile, "utf8"), /## History\n\n- 2026-10-04 · client · Dana \(Acme\) asked for changes: "Make it 'bigger' please"\n\n## Log/);

    // a request stored by the old form is skipped by name, never read as an approval, and no inbox file appears
    const line = applyEvent(p, { id: 7, kind: "request", title: "Export to CSV", name: "Asif", type: "feature", body: "Monthly export.", at: "2026-10-05T08:00:00Z" });
    assert.equal(line, "skipped · e7 · a new-requirement request (the board no longer takes them)");
    assert.ok(!existsSync(path.join(p.req, "inbox")));

    assert.equal(applyEvent(p, { kind: "approve", item: "T-404", stage: "team", name: "Asif" }), "skipped · T-404 · no such PRD or task any more");
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("a client answer from the standing link is written like one from an item link: Client, by the client's name", () => {
  const p = project();
  try {
    const prdFile = writePrd(p, "R-001", "client-review", "Asif");
    const taskFile = path.join(p.tasks, "T-001.md");
    writeFileSync(taskFile, task("T-001", { Status: "CLIENT", "Requested by": "Asif" }));

    assert.match(applyEvent(p, { kind: "approve", item: "R-001", stage: "client", name: "Ted", notes: "Go ahead", at: "2026-10-29T10:00:00Z" }), /^approved · R-001 · client · Ted: "Go ahead"/);
    assert.match(readFileSync(prdFile, "utf8"), /- Client: approved 2026-10-29 by Ted: "Go ahead"/);
    assert.match(applyEvent(p, { kind: "approve", item: "T-001", stage: "client", name: "Ted", at: "2026-10-29T11:00:00Z" }), /^approved · T-001 · client · Ted/);
    assert.match(readFileSync(taskFile, "utf8"), /- Client: approved 2026-10-29 by Ted: ""/);
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("a HOTFIX requester may approve their own at team review; FULL tasks and PRDs are still flagged", () => {
  const p = project();
  try {
    writePrd(p, "R-001", "team-review", "Asif");
    writeFileSync(path.join(p.tasks, "T-001.md"), task("T-001", { Lane: "FULL", Status: "TEAM REVIEW", "Requested by": "Asif" }));
    writeFileSync(path.join(p.tasks, "T-002.md"), task("T-002", { Lane: "HOTFIX", Status: "TEAM REVIEW", "Requested by": "Munawar" }));
    const { board } = build(p, new Date("2026-10-03T12:00:00Z"));
    const blocked = ownApprovalBlocked(board);
    assert.deepEqual(blocked, { "T-001": "Asif", "R-001": "Asif" });

    const hotfix = applyEvent(p, { kind: "approve", item: "T-002", stage: "team", name: "Munawar", notes: "My fix", at: "2026-10-03T10:00:00Z" }, blocked);
    assert.equal(hotfix, 'approved · T-002 · team · Munawar: "My fix"');
    assert.match(readFileSync(path.join(p.tasks, "T-002.md"), "utf8"), /- Team: approved 2026-10-03 by Munawar: "My fix"\n/);

    assert.match(
      applyEvent(p, { kind: "approve", item: "T-001", stage: "team", name: "asif", at: "2026-10-03T10:00:00Z" }, blocked),
      /the requester can't approve their own/,
    );
    assert.match(
      applyEvent(p, { kind: "approve", item: "R-001", stage: "team", name: "Asif", at: "2026-10-03T10:00:00Z" }, blocked),
      /the requester can't approve their own/,
    );
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("push and pull talk to the hosted board with the secret, and only resend changed screenshots", async () => {
  const p = project();
  const seen = [];
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      seen.push({ method: req.method, url: req.url, auth: req.headers.authorization, body: body ? JSON.parse(body) : null });
      res.setHeader("content-type", "application/json");
      if (req.url.startsWith("/api/sync") && req.method === "GET") {
        res.end(JSON.stringify({ cursor: "c2", events: [{ kind: "approve", item: "T-001", stage: "team", name: "Munawar", notes: "Good", at: "2026-10-05T09:00:00Z" }] }));
      } else res.end("{}");
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    writeFileSync(path.join(p.log, "hosting.json"), JSON.stringify({ url: `http://127.0.0.1:${server.address().port}/`, secret: "s3cret" }));
    writeFileSync(path.join(p.tasks, "T-001.md"), task("T-001", { Status: "TEAM REVIEW", "Requested by": "Asif" }));
    mkdirSync(path.join(p.tasks, "T-001", "shots"), { recursive: true });
    writeFileSync(path.join(p.tasks, "T-001", "shots", "a.png"), "one");
    build(p);

    // images go first, on their own; the board goes last, with no images
    assert.match(await push(p), /with 1 screenshot\.$/);
    assert.equal(seen[0].auth, "Bearer s3cret");
    assert.deepEqual(Object.keys(seen[0].body.images), ["project-management/nova/tasks/T-001/shots/a.png"]);
    assert.equal(seen[0].body.board, undefined);
    assert.equal(seen[1].body.board.cards[0].column, "in-review");
    assert.equal(seen[1].body.images, undefined);
    // nothing changed: the board alone
    await push(p);
    assert.equal(seen.length, 3);
    assert.equal(seen[2].body.images, undefined);

    assert.deepEqual(await pull(p), ['approved · T-001 · team · Munawar: "Good"']);
    assert.equal(seen[3].url, "/api/sync?since=");
    assert.equal(JSON.parse(readFileSync(path.join(p.log, "sync.json"), "utf8")).cursor, "c2");
    await pull(p);
    assert.equal(seen[4].url, "/api/sync?since=c2");
  } finally {
    server.close();
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("shotsToSend: every column's shots, by the hash of the file on disk; big JPEGs shrunk, others left out by name", () => {
  const p = project();
  try {
    const shots = (id) => path.join(p.tasks, id, "shots");
    writeFileSync(path.join(p.tasks, "T-001.md"), task("T-001", { Status: "BUILD", "Requested by": "Asif" }));
    writeFileSync(path.join(p.tasks, "T-002.md"), task("T-002", { Status: "INTAKE", "Requested by": "Asif" }));
    for (const id of ["T-001", "T-002"]) mkdirSync(shots(id), { recursive: true });
    writeFileSync(path.join(shots("T-001"), "a.jpg"), "small");
    writeFileSync(path.join(shots("T-001"), "big.jpg"), Buffer.alloc(1_600_000, 1));
    writeFileSync(path.join(shots("T-002"), "huge.png"), Buffer.alloc(1_600_000, 2));
    writeFileSync(path.join(shots("T-002"), "stuck.jpg"), Buffer.alloc(1_600_000, 3));
    const { board } = build(p);
    assert.deepEqual(board.cards.map((c) => c.column), ["in-progress", "backlog"]);

    const asked = [];
    const shrink = (file) => (asked.push(path.basename(file)), path.basename(file) === "big.jpg" ? Buffer.from("shrunk") : null);
    const first = shotsToSend(p, board, shrink);
    const base = "project-management/nova/tasks/";
    assert.deepEqual(first.shots.map((s) => s.shot), [`${base}T-001/shots/a.jpg`, `${base}T-001/shots/big.jpg`]);
    assert.equal(first.shots[1].data, Buffer.from("shrunk").toString("base64"));
    assert.deepEqual(first.shrunk, [`${base}T-001/shots/big.jpg`]);
    // a PNG over the limit is never re-encoded; a JPEG no step gets small enough is named, not dropped quietly
    assert.deepEqual(first.left, [`${base}T-002/shots/huge.png`, `${base}T-002/shots/stuck.jpg`]);
    assert.deepEqual(asked, ["big.jpg", "stuck.jpg"]);

    // the hash is the file on disk, not the shrunk bytes: once recorded, neither is sent or shrunk again
    first.record(first.shots);
    const sent = JSON.parse(readFileSync(path.join(p.log, "pushed.json"), "utf8"));
    const bigHash = createHash("sha1").update(Buffer.alloc(1_600_000, 1)).digest("hex");
    assert.equal(sent[`${base}T-001/shots/big.jpg`].hash, bigHash);
    assert.equal(sent[`${base}T-001/shots/big.jpg`].size, 1_600_000);
    asked.length = 0;
    const again = shotsToSend(p, board, shrink);
    assert.deepEqual(again.shots, []);
    assert.deepEqual(asked, ["stuck.jpg"]);

    // an entry written before 2.1.0 is the bare hash: not sent again, and kept the new way from then on
    writeFileSync(path.join(p.log, "pushed.json"), JSON.stringify({ ...sent, [`${base}T-001/shots/big.jpg`]: bigHash }));
    assert.deepEqual(shotsToSend(p, board, shrink).shots, []);
    assert.equal(JSON.parse(readFileSync(path.join(p.log, "pushed.json"), "utf8"))[`${base}T-001/shots/big.jpg`].size, 1_600_000);

    // a changed file goes again; a listed file that is gone is skipped quietly
    writeFileSync(path.join(shots("T-001"), "a.jpg"), "changed");
    rmSync(path.join(shots("T-002"), "stuck.jpg"));
    const third = shotsToSend(p, board, shrink);
    assert.deepEqual(third.shots.map((s) => s.shot), [`${base}T-001/shots/a.jpg`]);
    assert.deepEqual(third.left, [`${base}T-002/shots/huge.png`]);
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("batches stay under the request cap; one shot bigger than a batch goes alone", () => {
  const shot = (n, size) => ({ shot: `s${n}`, hash: "", data: "x".repeat(size) });
  const split = batches([shot(1, 4), shot(2, 4), shot(3, 3), shot(4, 9), shot(5, 1)], 10);
  assert.deepEqual(split.map((b) => b.map((s) => s.shot)), [["s1", "s2"], ["s3"], ["s4", "s5"]]);
  assert.deepEqual(batches([]), []);
  assert.deepEqual(batches([shot(1, 12)], 10).map((b) => b.length), [1]);
});

test("push sends the images in batches, then the board; a failed batch is sent again next time", async () => {
  const p = project();
  const seen = [];
  let failAt = 2;
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      seen.push(JSON.parse(body));
      res.setHeader("content-type", "application/json");
      if (seen.length === failAt) {
        res.statusCode = 413;
        return res.end(JSON.stringify({ error: "too big" }));
      }
      res.end("{}");
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    writeFileSync(path.join(p.log, "hosting.json"), JSON.stringify({ url: `http://127.0.0.1:${server.address().port}`, secret: "s" }));
    writeFileSync(path.join(p.tasks, "T-001.md"), task("T-001", { Status: "BUILD", "Requested by": "Asif" }));
    const dir = path.join(p.tasks, "T-001", "shots");
    mkdirSync(dir, { recursive: true });
    // 1.2 MB each is 1.6 MB as base64: one per 3 MB batch
    for (const n of ["a", "b", "c"]) writeFileSync(path.join(dir, `${n}.jpg`), Buffer.alloc(1_200_000, n.charCodeAt(0)));
    writeFileSync(path.join(dir, "d.png"), Buffer.alloc(1_600_000, 4));
    build(p);

    await assert.rejects(push(p, { shrink: () => null }), /413 too big/);
    assert.equal(Object.keys(JSON.parse(readFileSync(path.join(p.log, "pushed.json"), "utf8"))).length, 1);

    failAt = 0;
    seen.length = 0;
    const out = await push(p, { shrink: () => null });
    assert.equal(seen.length, 3);
    assert.deepEqual(seen.slice(0, 2).map((b) => Object.keys(b.images).map((f) => path.basename(f))), [["b.jpg"], ["c.jpg"]]);
    assert.ok(seen.slice(0, 2).every((b) => !b.board && JSON.stringify(b).length < 4_500_000));
    assert.equal(seen[2].images, undefined);
    assert.equal(seen[2].board.version, 1);
    assert.equal(out.split(" Left out")[0], `Pushed the board to ${`http://127.0.0.1:${server.address().port}`} with 2 screenshots.`);
    assert.match(out, /Left out, too big to send \(the board shows "Screenshot not available"\): T-001 d\.png\.$/);
  } finally {
    server.close();
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("shrinkSteps: quality first, then narrower, never wider than the image", () => {
  assert.deepEqual(shrinkSteps(5337), [
    { quality: 80 },
    { quality: 65 },
    { quality: 50 },
    { quality: 60, width: 1600 },
    { quality: 60, width: 1280 },
    { quality: 60, width: 1024 },
    { quality: 60, width: 800 },
  ]);
  assert.deepEqual(shrinkSteps(1280), [{ quality: 80 }, { quality: 65 }, { quality: 50 }, { quality: 60, width: 1024 }, { quality: 60, width: 800 }]);
  assert.deepEqual(shrinkSteps(0), [{ quality: 80 }, { quality: 65 }, { quality: 50 }]);
  assert.equal(shrinkJpeg("/nope.jpg", { platform: "linux" }), null);
});

test("shrinkJpeg re-encodes a JPEG over the limit with sips and leaves the file alone", { skip: process.platform !== "darwin" && "sips is macOS only" }, () => {
  const dir = mkdtempSync(path.join(tmpdir(), "nova-shrink-"));
  try {
    // random noise as a 24-bit BMP, turned into a JPEG that is far over the limit
    const w = 1400;
    const h = 1000;
    const row = w * 3;
    const bmp = Buffer.alloc(54 + row * h);
    bmp.write("BM", 0);
    bmp.writeUInt32LE(bmp.length, 2);
    bmp.writeUInt32LE(54, 10);
    bmp.writeUInt32LE(40, 14);
    bmp.writeInt32LE(w, 18);
    bmp.writeInt32LE(h, 22);
    bmp.writeUInt16LE(1, 26);
    bmp.writeUInt16LE(24, 28);
    for (let i = 54; i < bmp.length; i++) bmp[i] = Math.floor(Math.random() * 256);
    writeFileSync(path.join(dir, "noise.bmp"), bmp);
    const file = path.join(dir, "noise.jpg");
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "100", path.join(dir, "noise.bmp"), "--out", file], { stdio: "ignore" });
    const before = readFileSync(file);
    assert.ok(before.length > 1_500_000, `the fixture is ${before.length} bytes`);

    const small = shrinkJpeg(file);
    assert.ok(small && small.length <= 1_500_000);
    assert.deepEqual([...small.subarray(0, 2)], [0xff, 0xd8]);
    assert.ok(readFileSync(file).equals(before));
    assert.equal(shrinkJpeg(file, { limit: 1000 }), null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("without hosting, push and pull say so and write nothing", async () => {
  const p = project();
  try {
    assert.match(await push(p), /nothing to push/);
    assert.deepEqual(await pull(p), ["No hosted board (no log/hosting.json); nothing to pull."]);
    assert.ok(!existsSync(path.join(p.log, "sync.json")));
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("build: the first time a card is seen, it opened in Backlog and moved to where it is on its Updated day", () => {
  const p = project();
  try {
    writeFileSync(path.join(p.done, "T-001.md"), task("T-001", { Status: "DONE", "Requested by": "Asif", Opened: "2026-09-01", Updated: "2026-09-20" }));
    const { board } = build(p, new Date("2026-10-20T09:00:00Z"));
    assert.deepEqual(board.cards[0].moves, [
      { date: "2026-09-01", to: "backlog" },
      { date: "2026-09-20", to: "done" },
    ]);
    assert.equal(board.cards[0].doneAt, "2026-09-20");
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// Module docs on the board
// ---------------------------------------------------------------------------

const engineTemplate = path.join(here, "..", "..", "module-docs", "templates", "module-docs", "engine");

const overview = (id, name, status, whatItIs, built = "", followUps = "") =>
  `---\nmodule: ${id}\nname: "${name}"\nstatus: ${status}\nupdated: 2026-10-20\nsource: "research/internal/where-it-came-from.md"\n---\n\n## What it is\n\n${whatItIs}\n\n## What's built now\n\n${built}\n\n## Open follow-ups\n\n${followUps}\n`;

const entry = (date, title, kind, changed) =>
  kind === "backfill"
    ? `---\ndate: ${date}\ntitle: "${title}"\nkind: backfill\ncommits: [abc1234]\n---\n\n## What changed\n\n${changed}\n`
    : `---\ndate: ${date}\ntitle: "${title}"\nkind: work\nsessions: [s1]\nrefs: [x]\n---\n\n## What changed\n\n${changed}\n\n## Why and the plan\n\nSo people can find it.\n\n## Decisions made\n\n- Keep it short.\n\n## Open follow-ups\n\n`;

/** A project with module docs: alpha (a page and history), beta (a page that fails lint), gamma (no page). */
function docsProject() {
  const p = project();
  cpSync(engineTemplate, path.join(p.docs, "engine"), { recursive: true });
  writeFileSync(
    path.join(p.docs, "config.json"),
    JSON.stringify({
      version: 1,
      installed: "2026-10-15T09:00:00.000Z",
      requests: { approver: "Munawar" },
      requirements: { dir: "project-management/requirements", comingNext: ["draft", "team-review", "client-review", "client-approved", "building"] },
      modules: [
        { id: "alpha", name: "Alpha", paths: ["src/alpha/**"] },
        { id: "beta", name: "Beta", paths: [] },
        { id: "gamma", name: "Gamma", paths: [] },
      ],
    }),
  );
  const alpha = path.join(p.docs, "modules", "alpha");
  mkdirSync(path.join(alpha, "history"), { recursive: true });
  writeFileSync(
    path.join(alpha, "overview.md"),
    overview("alpha", "Alpha", "in-progress", "A place to keep notes (`src/alpha/page.tsx`, `src/alpha/list.tsx`).", "- Notes can be written.\n- The `notes` table holds them."),
  );
  writeFileSync(path.join(alpha, "history", "2026-09-01-first-notes.md"), entry("2026-09-01", "The first notes page.", "backfill", "- The notes page arrived under `src/alpha/`."));
  writeFileSync(path.join(alpha, "history", "2026-10-16-notes-search.md"), entry("2026-10-16", "Notes can be searched.", "work", "- A search box (`(alpha)`) finds notes."));
  writeFileSync(path.join(alpha, "history", "2026-10-16-notes-sort.md"), entry("2026-10-16", "Notes can be sorted.", "work", "- A sort menu."));
  writeFileSync(path.join(alpha, "history", "2026-10-17-broken.md"), entry("2026-10-17", "A broken entry \u2014 with an em dash.", "work", "- Something."));
  mkdirSync(path.join(p.docs, "modules", "beta"), { recursive: true });
  writeFileSync(path.join(p.docs, "modules", "beta", "overview.md"), overview("beta", "Beta", "in-progress", "Bad \u2014 dash."));

  const features = path.join(p.req, "modules", "alpha", "features");
  mkdirSync(features, { recursive: true });
  const status = { "R-010": "draft", "R-011": "client-approved", "R-012": "building", "R-013": "built", "R-014": "client-review" };
  for (const [id, st] of Object.entries(status)) {
    writeFileSync(path.join(features, `${id}-x.md`), prd(id, st).replace("# Pay with a saved card", `# ${id} - Notes feature ${st} (D-002)`));
  }
  return p;
}

test("dropPathGroups: only a group of path spans goes; every other code span stays (the five gallery lines)", () => {
  const lines = [
    [
      "The whole `(auth)` area moved under `src/app/(auth)/`, and the create-account form picked up the new spacing figures (`src/app/(auth)/create-account/create-account-form.tsx`).",
      "The whole `(auth)` area moved under `src/app/(auth)/`, and the create-account form picked up the new spacing figures.",
    ],
    ["All application code, including the profile pages, now lives under `src/` (`src/app/profile/`).", "All application code, including the profile pages, now lives under `src/`."],
    [
      "Added the supporting components, each documented in the design system, plus `src/lib/qr` and `src/lib/social`.",
      "Added the supporting components, each documented in the design system, plus `src/lib/qr` and `src/lib/social`.",
    ],
    [
      "The friends and find folders now live under `src/app/friends/` and `src/app/find/`, as all application code moved into `src/`.",
      "The friends and find folders now live under `src/app/friends/` and `src/app/find/`, as all application code moved into `src/`.",
    ],
    [
      "All application code, including the lobby, game and stream folders, moved under `src/` (`src/app/lobby/`, `src/app/game/`, `src/app/stream/`).",
      "All application code, including the lobby, game and stream folders, moved under `src/`.",
    ],
  ];
  for (const [before, now] of lines) assert.equal(dropPathGroups(before), now);
  assert.equal(dropPathGroups("A group of words (`Button` and `Card`) stays."), "A group of words (`Button` and `Card`) stays.");
  assert.equal(dropPathGroups("Mixed (`Button`, `src/x.tsx`) stays."), "Mixed (`Button`, `src/x.tsx`) stays.");
  assert.equal(dropPathGroups("A route group (`(auth)`) goes."), "A route group goes.");
});

test("readDocs: modules in config order, lint failures skipped with a warning, Coming next in words, nothing internal", async () => {
  const p = docsProject();
  try {
    const { docs, warnings } = await readDocs(p);
    assert.equal(docs.installed, "2026-10-15");
    assert.equal(docs.approver, "Munawar");
    assert.deepEqual(docs.modules.map((m) => m.id), ["alpha", "beta", "gamma"]);
    const [alpha, beta, gamma] = docs.modules;

    assert.equal(alpha.status, "in-progress");
    assert.equal(alpha.updated, "2026-10-20");
    assert.equal(alpha.hasPage, true);
    assert.deepEqual(alpha.whatItIs, [{ p: "A place to keep notes." }]);
    assert.deepEqual(alpha.built, [{ list: ["Notes can be written.", "The `notes` table holds them."] }]);
    assert.deepEqual(alpha.followUps, []);
    assert.deepEqual(alpha.history.map((e) => e.key), ["2026-10-16-notes-sort", "2026-10-16-notes-search", "2026-09-01-first-notes"]);
    assert.equal(alpha.history[2].kind, "backfill");
    assert.deepEqual(alpha.history[2].sections, [{ heading: "What changed", blocks: [{ list: ["The notes page arrived under `src/alpha/`."] }] }]);
    assert.deepEqual(alpha.history[1].sections[0].blocks, [{ list: ["A search box finds notes."] }]);
    assert.deepEqual(alpha.history[1].sections.map((s) => s.heading), ["What changed", "Why and the plan", "Decisions made", "Open follow-ups"]);
    assert.deepEqual(
      alpha.comingNext.map((c) => [c.title, c.status]),
      [
        ["Notes feature draft", "proposed"],
        ["Notes feature client-approved", "approved"],
        ["Notes feature building", "building"],
        ["Notes feature client-review", "proposed"],
      ],
    );
    assert.equal(alpha.comingNext[0].summary, "Customers pay in one tap with a card they saved before.");

    assert.equal(beta.hasPage, false);
    assert.equal(beta.status, "not-started");
    assert.equal(beta.name, "Beta");
    assert.deepEqual(gamma, { id: "gamma", name: "Gamma", status: "not-started", updated: "", hasPage: false, whatItIs: [], built: [], followUps: [], comingNext: [], history: [] });

    assert.equal(warnings.length, 2);
    assert.match(warnings[0], /^module docs: project-management\/module-docs\/modules\/alpha\/history\/2026-10-17-broken\.md fails lint \(.*em dash.*\); left out of the history$/);
    assert.match(warnings[1], /modules\/beta\/overview\.md fails lint .*; drawn as no page$/);

    const json = JSON.stringify(docs);
    for (const internal of ["source", "sessions", "commits", "refs", "research/internal", "abc1234", "R-01", "D-002", p.root]) assert.ok(!json.includes(internal), `docs carry ${internal}`);
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("build: docs go into board.json only when the project has module docs, and the build never fails on them", async () => {
  const p = project();
  try {
    assert.deepEqual(await readDocs(p), { docs: null, warnings: [] });
    const { board } = build(p, new Date("2026-10-21T09:00:00Z"), await readDocs(p));
    assert.ok(!("docs" in board));
    assert.ok(!("docs" in JSON.parse(readFileSync(p.json, "utf8"))));
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
  const q = docsProject();
  try {
    const { board, warnings } = build(q, new Date("2026-10-21T09:00:00Z"), await readDocs(q));
    assert.equal(board.docs.modules.length, 3);
    assert.equal(warnings.length, 2);
    assert.equal(JSON.parse(readFileSync(q.json, "utf8")).docs.modules[0].name, "Alpha");
  } finally {
    rmSync(q.root, { recursive: true, force: true });
  }
  // a broken engine (a fresh project, so the import is not cached) leaves the docs out with one warning
  const r = docsProject();
  try {
    writeFileSync(path.join(r.docs, "engine", "pages.mjs"), "export const broken = ;\n");
    const read = await readDocs(r);
    assert.equal(read.docs, null);
    assert.match(read.warnings[0], /^module docs could not be read/);
    const { board } = build(r, new Date("2026-10-21T09:00:00Z"), read);
    assert.ok(!("docs" in board));
  } finally {
    rmSync(r.root, { recursive: true, force: true });
  }
});

test("applyEvent: docs requests and decisions land in module-docs/requests and read back on the board", async () => {
  const p = docsProject();
  try {
    const engine = await loadDocsEngine(p);
    const docs = { engine, modules: { alpha: "Alpha" } };
    const dir = path.join(p.docs, "requests");

    const asked = applyEvent(p, { id: 12, kind: "doc-request", module: "alpha", target: "page", name: "Asif", from: "team", wrong: "A sentence in What it is is hard to follow.", should: "", at: "2026-10-21T08:00:00Z" }, {}, docs);
    assert.equal(
      asked,
      'doc request · project-management/module-docs/requests/2026-10-21-a-sentence-in-what-it-is-is-hard-to-foll.md · Alpha, the whole page · Asif: "A sentence in What it is is hard to follow." · should say: "Not given"',
    );
    const file = path.join(dir, "2026-10-21-a-sentence-in-what-it-is-is-hard-to-foll.md");
    const text = readFileSync(file, "utf8");
    assert.match(text, /^---\nevent: 12\nmodule: alpha\nabout: page\nasked: 2026-10-21\nby: Asif\nfrom: team\nstatus: open\n---\n\n## What is wrong\n\nA sentence in What it is is hard to follow\.\n\n## What it should say\n\nNot given\n$/);

    const entryLine = applyEvent(
      p,
      { id: 13, kind: "doc-request", module: "alpha", target: "2026-10-16-notes-search", entryDate: "2026-10-16", entryTitle: "Notes can be searched.", name: "Ted", from: "client", wrong: "A sentence in What it is is hard to follow.", should: "Say it finds notes by title.", at: "2026-10-21T09:00:00Z" },
      {},
      docs,
    );
    assert.match(entryLine, /requests\/2026-10-21-a-sentence-in-what-it-is-is-hard-to-foll-2\.md · Alpha, the entry "Notes can be searched\." \(2026-10-16\) · Ted: .* should say: "Say it finds notes by title\."$/);

    assert.equal(applyEvent(p, { id: 12, kind: "doc-request", module: "alpha", target: "page", name: "Asif", wrong: "x" }, {}, docs), "skipped · e12 · already written");

    assert.equal(
      applyEvent(p, { id: 14, kind: "doc-decide", request: "e12", decision: "approve", name: "Munawar", from: "team", notes: "Agreed, one line is enough.", at: "2026-10-22T10:00:00Z" }, {}, docs),
      'doc approved · project-management/module-docs/requests/2026-10-21-a-sentence-in-what-it-is-is-hard-to-foll.md · Munawar (team): "Agreed, one line is enough."',
    );
    assert.match(readFileSync(file, "utf8"), /status: approved\ndecided: 2026-10-22\ndecided-by: Munawar\ndecided-from: team\n---\n\n## What is wrong\n\nA sentence .*\n\n## What it should say\n\nNot given\n\n## Decision notes\n\nAgreed, one line is enough\.\n$/);
    assert.match(applyEvent(p, { id: 15, kind: "doc-decide", request: "e12", decision: "decline", name: "Munawar", notes: "No" }, {}, docs), /^skipped · e12 · already decided \(approved\)$/);
    assert.match(applyEvent(p, { id: 16, kind: "doc-decide", request: "e13", decision: "decline", name: "Ted", from: "client", notes: "Not needed after all", at: "2026-10-22T11:00:00Z" }, {}, docs), /^doc turned down · .*-2\.md · Ted \(client\): "Not needed after all"$/);
    assert.equal(applyEvent(p, { id: 17, kind: "doc-decide", request: "e99", decision: "approve", name: "Munawar" }, {}, docs), "skipped · e99 · no such request any more");
    assert.equal(applyEvent(p, { id: 18, kind: "doc-request", module: "alpha", name: "Asif", wrong: "x" }), "skipped · e18 · doc request · this project has no module docs");

    // the director publishes the change and marks it done
    writeFileSync(file, readFileSync(file, "utf8").replace("status: approved", "status: done\ndone: 2026-10-23"));
    writeFileSync(path.join(dir, "2026-10-21-broken.md"), "no front matter\n");
    const { docs: read, warnings } = await readDocs(p);
    assert.match(warnings.at(-1), /requests\/2026-10-21-broken\.md does not parse .*; skipped$/);
    assert.deepEqual(read.requests, [
      {
        id: "e12",
        module: "alpha",
        target: { kind: "page" },
        asker: "Asif",
        from: "team",
        asked: "2026-10-21",
        wrong: "A sentence in What it is is hard to follow.",
        should: "",
        state: "done",
        decision: { by: "Munawar", from: "team", date: "2026-10-22", notes: "Agreed, one line is enough." },
        done: "2026-10-23",
      },
      {
        id: "e13",
        module: "alpha",
        target: { kind: "entry", key: "2026-10-16-notes-search", date: "2026-10-16", title: "Notes can be searched." },
        asker: "Ted",
        from: "client",
        asked: "2026-10-21",
        wrong: "A sentence in What it is is hard to follow.",
        should: "Say it finds notes by title.",
        state: "declined",
        decision: { by: "Ted", from: "client", date: "2026-10-22", notes: "Not needed after all" },
      },
    ]);
    assert.ok(!JSON.stringify(read.requests).includes(".md"), "request file names reach the board");
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("pull writes docs events and prints them; link and revoke --docs and --developers call the board", async () => {
  const p = docsProject();
  const seen = [];
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      seen.push({ method: req.method, url: req.url, body: body ? JSON.parse(body) : null });
      res.setHeader("content-type", "application/json");
      if (req.url.startsWith("/api/sync")) {
        res.end(
          JSON.stringify({
            cursor: "21",
            events: [
              { id: 20, kind: "doc-request", module: "alpha", target: "page", name: "Hamna", from: "team", wrong: "Out of date", should: "", at: "2026-10-21T08:00:00Z" },
              { id: 21, kind: "doc-decide", request: "e20", decision: "decline", name: "Munawar", from: "team", notes: "It is current", at: "2026-10-21T09:00:00Z" },
            ],
          }),
        );
      } else if (req.url === "/api/links") res.end(JSON.stringify({ url: "https://board.example/d/tok" }));
      else res.end(JSON.stringify({ revoked: 1 }));
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    writeFileSync(path.join(p.log, "hosting.json"), JSON.stringify({ url: `http://127.0.0.1:${server.address().port}`, secret: "s" }));
    assert.deepEqual(await pull(p), [
      'doc request · project-management/module-docs/requests/2026-10-21-out-of-date.md · Alpha, the whole page · Hamna: "Out of date" · should say: "Not given"',
      'doc turned down · project-management/module-docs/requests/2026-10-21-out-of-date.md · Munawar (team): "It is current"',
    ]);
    assert.deepEqual(readdirSync(path.join(p.docs, "requests")), ["2026-10-21-out-of-date.md"]);

    assert.equal(await link(p, "--docs"), "The client's standing link (Board, PRDs, History and Docs; they approve or ask for changes only on what waits on them, never on the docs; never expires; the old one no longer works): https://board.example/d/tok");
    assert.deepEqual(seen.at(-1), { method: "POST", url: "/api/links", body: { kind: "docs" } });
    assert.equal(await revoke(p, "--docs"), "Revoked 1 docs link.");
    assert.deepEqual(seen.at(-1), { method: "POST", url: "/api/links/revoke", body: { kind: "docs" } });
    assert.equal(await link(p, "--developers"), "The developers' link (the Docs tab alone, read only; never expires; the old one no longer works): https://board.example/d/tok");
    assert.deepEqual(seen.at(-1), { method: "POST", url: "/api/links", body: { kind: "developers" } });
    assert.equal(await revoke(p, "--developers"), "Revoked 1 developers' link.");
    assert.deepEqual(seen.at(-1), { method: "POST", url: "/api/links/revoke", body: { kind: "developers" } });
  } finally {
    server.close();
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("a team approval of a task carries its route (done, or sent to the client) and Where to see it is read", () => {
  const p = project();
  try {
    const file = path.join(p.tasks, "T-001.md");
    writeFileSync(file, task("T-001", { Status: "TEAM REVIEW", "Requested by": "Asif" }, "\n## Where to see it\n- [Home page](https://acme.vercel.app/)\n- Hero: https://figma.com/design/abc?node-id=1-2\n- not a link\n"));
    assert.deepEqual(parseTask(readFileSync(file, "utf8")).whereToSee, [
      { label: "Home page", url: "https://acme.vercel.app/" },
      { label: "Hero", url: "https://figma.com/design/abc?node-id=1-2" },
    ]);
    assert.deepEqual(parseWhereToSee("- javascript:alert(1)\n- [x](http://a.b)"), [{ label: "x", url: "http://a.b" }]);
    assert.deepEqual(parseWhereToSee("- [Board](https://a.b/c): the approve panel"), [{ label: "Board", url: "https://a.b/c" }]);

    const done = applyEvent(p, { kind: "approve", item: "T-001", stage: "team", name: "Munawar", route: "done", notes: "Fine", at: "2026-10-03T10:00:00Z" });
    assert.equal(done, 'approved · T-001 · team · Munawar: "Fine" · NEXT: commit, then Done');
    const sent = applyEvent(p, { kind: "approve", item: "T-001", stage: "team", name: "Munawar", route: "client", at: "2026-10-04T10:00:00Z" });
    assert.match(sent, /NEXT: commit, then Client approval$/);
    const text = readFileSync(file, "utf8");
    assert.match(text, /- Team: approved 2026-10-03 by Munawar, done: "Fine"/);
    assert.match(text, /- Team: approved 2026-10-04 by Munawar, sent to Acme: ""/);
    assert.deepEqual(parseApprovals(section(text, "Approvals")).map((a) => [a.name, a.route ?? "", a.notes]), [
      ["Munawar", "done", "Fine"],
      ["Munawar", "client", ""],
    ]);

    const down = applyEvent(p, { kind: "changes", item: "T-001", stage: "client", name: "Ted", notes: "Wrong colour", at: "2026-10-05T10:00:00Z" });
    assert.match(down, /^turned down · T-001 · client · Ted: "Wrong colour" · NEXT: back to build/);
    assert.match(readFileSync(file, "utf8"), /· client · Ted asked for changes: "Wrong colour"/);
  } finally {
    rmSync(p.root, { recursive: true, force: true });
  }
});

test("an approver line in the profile reaches the board's project", () => {
  assert.equal(parseProfile("owner: A\napprover: Munawar\nteam: A, Munawar").approver, "Munawar");
});
