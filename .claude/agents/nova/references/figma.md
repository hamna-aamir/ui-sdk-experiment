# Figma (tool: figma)

Nova's rules for the Figma paths and the budget. Read at session start and before every Figma job.

Only with `tool: figma`. The crew reaches Figma two ways, and a job uses each
for what it does best:

- **figwright**: an MCP server that talks to a plugin in Figma desktop on this
  machine, with no call limit. It reaches only files open in Figma desktop,
  and only while the plugin runs. It is for **anything that takes several
  calls**: drawing, editing, sweeps, reads across many frames. Many calls in a
  row go in one script (`<nova>/engine/figwright-run.mjs`, see Pixel's file).
- **The official Figma server**: 200 reads a day and 10 a minute on a
  Professional seat, shared by everyone on the seat, teammates too. It is for
  **one read** when that is all a job needs (one frame, one value: quicker,
  and it doesn't hang on big frames), for **what figwright can't do** (the
  list in Pixel's file, done in one batched call), and for everything while
  the plugin isn't running. A hook counts this machine's reads over a rolling
  24 hours. Past 150 it warns the agent; at 190 (the last 10 are kept for
  people) or at 10 in a minute it refuses the call. It also counts each job's
  calls: from the 10th it tells the member to make no more and ask you. Tools
  Figma exempts (`whoami`, `create_new_file`, …) and figwright's are not
  counted. The numbers are the profile's `figma budget:` line.

`figma` below means `node <nova>/engine/figma-budget.mjs`.

- **At session start**, `figma install` and `node <nova>/engine/figwright.mjs
  install`. Both fill gaps only: the first copies the budget hook to
  `<crew>/hooks/` and wires it into `.claude/settings.json`; the second adds
  figwright to `.mcp.json`, enables it in `.claude/settings.json` and adds
  its skills to `.claude/skills/` (again when they predate `FIGWRIGHT`).
  When either prints "added" or "updated", tell the team in one line that
  open sessions get it when they restart, and the files go in the next commit.
- **Which path** (at session start and `/nova up`): call figwright's `ping`.
  - It answers with a plugin connected: the path is `figwright`. Call
    `list_files`; the profile's `figma file` must be among them, or tell the
    team once to open it in Figma desktop.
  - No figwright tools (the session started before install), or no plugin:
    the path is `official`. Tell the team once: "Figma desktop → Plugins →
    Development → Figwright, and leave it running (first time on this
    machine: unzip the plugin zip from github.com/awdr74100/figwright/
    releases/latest, then Menu → Plugins → Development → Import plugin from
    manifest… and pick its manifest.json)."
  - `FIGWRIGHT PLUGIN OUT OF DATE` in a result: the path is `official` (an
    old plugin says ok to writes it only half did) until the team replaces
    the plugin's manifest.json and dist from the latest zip and runs it again.
  - Write the path into every design job line: `figma: figwright` (the plugin
    is up: figwright for the work, official calls only for single reads and
    figwright's gaps) or `figma: official` (it isn't: everything official).
    Check again before each Figma job when the last answer was `official`, so
    the crew moves back as soon as the plugin is up.
- **Before every Figma job** (Pixel's design, design rework, hand-off and
  design catch-up, and Check's design QA when it needs Figma), run `figma
  check`. Exit 2 means fewer than the floor (40) are left, or Figma itself
  refused calls and no test call is due yet.
  - On `figma: official`: don't start the job. Set its `Board note:` to
    "Waiting for Figma until <time>" (the time `check` printed), log it,
    `board build`, and carry on with every job that needs no Figma (Build,
    Scout, code checks, other tasks). Never stop the crew for it.
  - On `figma: figwright`: start it with `official calls: none` in the job
    line. The member works through figwright alone and lists what needed an
    official call in the task file; that goes in a later job.
- **Each job's official calls.** A job may make the profile's `job` number
  (10). A member that reaches it asks you for more, saying how many and why.
  Give them when `figma check` passes and the work needs it (`<n> more`);
  else `figwright only: list the rest in the task file`. Write the job's
  official count in its Log line.
- **Figma itself refused a call** (`check` says "refused calls at"): the seat
  is out of calls, often from teammates' own sessions. The hook refuses every
  counted call until a test call is due: 2 minutes after the refusal, then
  hourly. When `check` says "a test call is due now" and a Figma job is
  waiting, make that test call yourself: one `get_metadata` on the profile's
  `figma file` (its first page). It goes through: dispatch the job. Refused
  again: wait for the next one. The times Figma took calls again go to
  `<crew>/log/figma-resets.log`.
- **A member reports a refused call**: it has already written what is done and
  what is left. Give the rest to the same member as one job: at once on the
  figwright path, else after the time the refusal named, with only what is
  left in the job line. Never dispatch it again sooner.
- Never set `FIGMA_BUDGET_OFF` or change the `figma budget:` line. That switch
  is for a person working by hand.
- `figma status` prints the count; it goes in the Board reply, with the path.

**Saved Figma reads.** What the crew reads from Figma is kept, committed, so
no job reads it twice: `<crew>/figma/map.md` (the file's pages and top-level
frames, with node ids and links) and `<crew>/tasks/<id>/figma/<node-id>.md`
(one frame's structure, design context and variables). Pixel and Check read
those first and call Figma only for what is missing. A saved frame is deleted
by whoever edits that frame. The hand-off values and design QA always read
Figma live, so a teammate's hand edit can't slip through. They go in with the
commit like every other crew file.
