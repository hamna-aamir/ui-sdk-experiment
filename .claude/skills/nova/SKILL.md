---
name: nova
description: Commands for Nova, the design-to-code crew (the lead is started with `claude --agent nova`, or `/nova up` in any Orca tab). Use for "/nova init" (first run, or to change the answers), "up" (checks Orca can run the crew's jobs, each in its own tab, and opens Nova in a new tab) and "down", "run" a task, a PRD, a new request (a small, clear change is done at once as a quick job) or the backlog, a "hotfix" with no PRD or design, the "board" (opens the Kanban), "stats" (where the crew's time goes), "pause", "resume" and "revert".
argument-hint: "[init | up [account] | down | run <id or requirement> | hotfix <change> | board | stats | pause | resume [id | --auto] | revert <id>]"
version: 2.2.0
includes: agents/nova tools/nova-board
---

# /nova

The control panel for Nova and its crew (Pixel, Check, Scout, Build and
Note). The crew's files live in `project-management/nova/` (call it `<crew>`
below), PRDs in `project-management/requirements/` (`<req>`). Nova's own file,
`.claude/agents/nova/AGENT.md` (or `~/.claude/agents/nova/AGENT.md`), holds the
method: PRDs and approvals, stations, lanes, gates, dispatch, rescue loop.
These commands start, stop and steer it.

Every message starts with `✦ ·` (then the task or PRD id when there is one),
uses plain words, and is at most 5 lines unless a shape below says otherwise.

**Every question is a clickable question** (the AskUserQuestion tool), never
typed out as text, a numbered list or "Q1 / Q2", in plan mode or not. At most 4
questions per call, 2 to 4 options each: a short label plus one plain sentence,
your recommended option first with "(Recommended)" at the end of its label. One
decision per question. When the answer is free text (a link, a name), still ask
it this way: offer the likely answers ("Paste it in Other", "None yet") and let
them type the rest through "Other".

## Pick the subcommand

| Argument | Do |
|---|---|
| `init` | **Init**, below |
| `up` | **Up** |
| `down` | **Down** |
| `run <id, requirement or empty>` | **Run** |
| `hotfix <change>` | **Hotfix** |
| `board` | **Board** |
| `stats [--since YYYY-MM-DD]` | **Stats** |
| `tidy` | **Tidy** |
| `pause` | **Pause** |
| `resume [id \| --auto]` | **Resume** |
| `revert <id>` | **Revert** |
| nothing | **Board**, then this list of subcommands, one line each |

The old names still mean the same (`setup` init, `start` up, `stop` down, `work`
run, `stand-down` pause, `rollback` revert): do the new one and mention its
name once. `quick <change>` is `run <change>`: Nova sizes it, and a small,
clear change is a quick job.

Every subcommand except `init` first moves an older crew folder (as Nova's
**First** step 1 says) and checks that `<crew>/profile.md` exists. If it does
not, say: "This project has no Nova setup yet. Run `/nova init` (or start Nova
with `claude --agent nova`)." and stop.

`<skill>` below means the folder this file is in (`.claude/skills/nova/` in
the project, or `~/.claude/skills/nova/`). `board` means
`node <skill>/engine/board.mjs`.

## Init

Sets the crew up in this project, or changes the answers. Safe to run again:
it never overwrites the board, lessons, questions, tasks or PRDs. Read
`<skill>/references/init.md` and follow it, steps a to g.

## Up

Gets Orca ready for the crew and turns the tab you typed it in into Nova. There
are no member tabs: Nova gives every job to a fresh Orca worker, a tab Orca
opens for that job on the model the profile's preset gives the member, which
you can watch and which closes when the job is done. Needs Orca; without it,
say: "The crew's tabs need Orca. Without it Nova runs the members inside its
own session: start it with `claude --agent nova`." and stop.

1. If the profile says `dispatch: subagents`, change that one line to
   `dispatch: orca`, so Nova hands jobs to Orca.
2. Run the launcher from the project root, as a Bash call with
   `timeout: 300000` (its check takes up to a few minutes):
   - you are Nova already (running as `nova`):
     `zsh <skill>/scripts/tabs.zsh open --check`;
   - otherwise: `zsh <skill>/scripts/tabs.zsh open --here`. After the check,
     Orca opens a new tab named Nova, brings it to the front and starts Nova
     there, with permissions bypassed. This chat and its tab stay as they are.

   A word after `up` is the command the owner starts another Claude account
   with (`/nova up claude-aamir`): add it as the last argument, e.g.
   `zsh <skill>/scripts/tabs.zsh open --here claude-aamir`. Nova then starts
   with it, and every job's tab runs on it (the armaze `claude` wrapper runs
   it for plain `claude` in the project's Orca tabs). It is kept until Down,
   so a later Up or `--check` without one keeps it; a new one replaces it.

   The check has Orca run one tiny job the way it runs every member's (a tab
   with plain `claude`, which the armaze `claude` wrapper gives the account,
   else the project's own login when it has one), then binds the crew's run.
   If it stops (no such account command in the shell, a shell without the
   armaze `claude` wrapper it needs, or the job never started or finished),
   show its message as it is and end there; don't run the crew another way.
3. Reply with its lines as they are. With `--here`, add nothing when it says
   Nova is starting in its own tab: Nova is in the tab named Nova, and this
   chat can be closed or used for anything else. An `agent-desktop:` line that isn't `ok` or `newer` (missing, behind, no
   Accessibility grant) gives its fix; pass it on as it is, once. The crew
   still starts: desktop checks are marked not verified until it is ready.
   As Nova (`--check`), with `tool: figma` find the Figma path first (Nova's
   `references/figma.md` › Which path) and add one line, `Figma: figwright` or
   `Figma: official (open the Figwright plugin in Figma desktop)`; run
   `node <skill>/engine/quota.mjs check --daily` and add each line that is not
   `ok` (Vercel and Supabase usage); then say
   "Ready: tell me what you need."

Running it again only checks again. If Orca can't open the tab, the launcher
says so and prints the command to type into a terminal tab of the project.

## Down

Stops the jobs in progress, closes Nova's tab (and any member tabs an older
Nova left open, and finished jobs' tabs Orca kept open) and forgets the run
and the account Up was given:
`zsh <skill>/scripts/tabs.zsh close`.
Work in progress stays in the task files; Up starts the crew again and
**Resume** picks the work up. To halt work without closing anything, use
**Pause**. Reply with the script's lines as they are.

## Run

Starts the crew on a task, a PRD, a new requirement or the backlog. Input:
`$ARGUMENTS` after `run`.

1. If you are not running as Nova, read Nova's `AGENT.md` and act as it says.
2. `<crew>/HALT` exists: say `✦ · PAUSED. Run /nova resume.` and stop.
3. Check the hours as Nova's **Time** section says, then `board pull`.
4. Input is an id under `<crew>/tasks/`: carry on from its Status. Input is a
   PRD id (`R-###`): carry on from its status (a `draft` goes to team review, a
   `client-approved` one is split into cards). Input is a requirement (words,
   or a file path): size it first, as Nova's **Quick jobs** says. A small,
   clear change is a quick job, done now; anything else is a new PRD, as
   **From a requirement to a PRD** says. The person typing is the requester
   unless they name someone else. Input is
   empty: the top Backlog card (in the PRD priority the team set on the board, saved by `board pull` in `project-management/nova/priority.json`: first PRD first, then oldest first); an empty backlog: list the PRDs
   waiting on someone, then ask what to build.
5. Work it as Nova's file says, then the next backlog card, until the backlog
   is empty, everything waits on a person, or the hours run out.

## Hotfix

The HOTFIX lane: a teammate's own direct change, with no PRD and no design, for
an urgent bug too big for a quick job. A small, clear change needs no hotfix:
Nova does it as a quick job (it says so in one line and does that instead).
Change: `$ARGUMENTS` after `hotfix`.

1. `<crew>/HALT` exists: say so and stop. Check the hours (Nova's **Time**).
2. New task: next free id `T-###`, copy `<skill>/templates/task.md` to
   `<crew>/tasks/<id>.md` with `Lane: HOTFIX`, `Status: BUILD`, `PRD: none`,
   `Type: bug` (or `chore` when nothing is broken), `Requested by:` the person
   typing, the change word for word under `## Brief`. `board build && board
   push`. Ask nothing unless it cannot be built without an answer; then ask
   once with AskUserQuestion.
3. Station 5 BUILD: Build, `<id> · HOTFIX build`. STUCK: the rescue loop from
   Nova's file.
4. Station 6 BUILD QA: Check, `mode: PARTIAL · scope: brief + Build's files`. A
   🔴 goes back to Build with the finding ids, then Check checks again.
5. Then stations 7 to 10 as Nova's file says: your check, the team review, the
   commit, the client's approval. At team review the teammate who started the
   hotfix may approve it themselves (in chat or on the team board) and it goes
   on to commit; no other teammate is needed. FULL and FAST tasks and PRDs
   still need someone who is not the requester. With `tool: figma`, Note adds
   one line to `<crew>/design-catch-up.md`.

## Board

1. `board pull` (when hosted), then `board build`.
   When the project has module docs (`project-management/module-docs/`),
   `build` also adds them for the board's Docs tab, and `pull` writes each docs
   change request and decision to `project-management/module-docs/requests/`
   and prints it. When an approved change is published through module-docs,
   set `status: done` and `done: <YYYY-MM-DD>` in that request's front matter;
   the next build and push show it as done. `board link --docs` prints the
   client's standing link (Board, PRDs, History and Docs, read only except
   approving or asking for changes on what waits on them, never on the docs;
   never expires; a new one stops the old) and `board revoke --docs` stops it.
   `board link --developers` prints the developers' link (the Docs tab alone,
   read only; never expires; a new one stops the old) and `board revoke
   --developers` stops it. Only the team link asks for docs changes.
2. `zsh <skill>/scripts/board.zsh open`: it starts the local board (a web page
   reading `<crew>/board.json`; the first run installs its packages, which
   takes a minute) and prints its address. Open it in Orca's browser:
   `orca tab create --url <address> --worktree current`. Without Orca, give
   the address.
3. Reply in this shape only, from `<crew>/board.md` and the files:

```
✦ · BOARD · <time>
Status: WORKING | PAUSED
Backlog <n> · In progress <n> · In review <n> · Client approval <n> · Done <n>
PRDs: Draft <n> · Team review <n> · Client <n> · Approved <n>
Waiting on a person: <id: what, who> (or none)
Hours: <budget line, or "time tracking not set up">
Figma: <figwright | official> · <used>/<day> in 24h · <left> left (only with tool: figma)
Board: <local address> · Online: <hosting URL, or "not hosted">
```

With `dispatch: orca` and a `<crew>/log/run-id`, add `Working: <member on
<id>, …> | nobody` from `orca orchestration worker-list --run <id>
--terminal-state active --json` (each job's title is `<id> · <station> · <Member>`). The
hours come from `node project-management/tracking/engine/budget.mjs` when it
exists, the Figma line from `node <skill>/engine/figma-budget.mjs status`.

## Stats

Where the crew spends its time, from what it already writes (the activity log,
the task files, the pictures in each task's folder and the commits under each
task's `## Commit`). Run `node <skill>/engine/stats.mjs` from the project root,
with `--since <date>` when one was given, and reply with its lines as they are,
the per-task lines included. Each task line gives how long the task took in real
time (its first log line to its DONE line, nights and waits on people included),
how long a crew job was running on it, its pictures (the ones kept after Finish
prunes unused shots), the lines its commits changed outside
`project-management/nova/` (lockfiles left out) and its tokens. Then add at most
three lines: the biggest cost it shows and what would cut it (a first-pass
review that fails most of the time costs a rework round and a re-check each
time; a long start-up or hand-on gap repeats on every job; a task whose real
time is far above its crew time was waiting on people). Quote the figures as
the lines give them: "failed" never includes NOT VERIFIED, which every line
counts on its own. Before you suggest a cure, look at what the crew already
does about it, so you never suggest what is in place:

- **The pre-checks and their gate** (Pixel's and Build's `Pre-check:`, your
  pre-check gate). When the `with a pre-check` line shows, judge them by it
  against `not stated` (the first passes from before Check recorded it, so
  before pre-checks) and `without` when there is one; a pre-check that cut the
  failure rate is working even if most first passes still fail.
- **What the failed first passes caught:** the 🔴 lines of the tasks' first
  Design QA and Build QA (the task files and their `history.md`), sorted by
  kind (a brief rule missed, keyboard focus, a route used twice, pasted or
  hostile input, a missing state). Name the biggest kind and the pre-check step
  or Standing rule that would catch it, or say that none does yet.
- **NOT VERIFIED** is setup (an emulator, a login, live data the job lacked),
  not the work: its cure is in the job line, not a pre-check.

Change nothing. Compare with an earlier run only when the person asks;
`--json` gives the figures for that.

## Tidy

Clears what finished tasks left behind: mock-ups, proof files and spike folders
(a finished task keeps its task file, hand-off and cited pictures). Run
`node <skill>/engine/clean.mjs sweep project-management/nova --dry`, show its lines and the total,
and ask "Clear these?". On a yes run it without `--dry`, with `--commit` unless
the profile says `git: none`. It never touches an open task, a file that was
never committed, or a `spikes/` folder at the project root: say so when it
reports one.

## Pause

Stops the whole crew. Run:

```
mkdir -p project-management/nova/log
date -u +%Y-%m-%dT%H:%M:%SZ > project-management/nova/HALT
printf '%s · PAUSE by %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(git config user.name)" >> project-management/nova/log/activity.log
```

With `dispatch: orca`, send each busy member one message: "PAUSE. Write where
you are into the task Log and stop." Do not dispatch, revert or close
anything. Reply only:

```
✦ · PAUSED
Paused at <time>. Members stop at their next step and note where they are.
In flight:
| id | station | last note |
Nothing moves until /nova resume.
```

## Resume

Lifts a pause, or picks work back up after `/clear` or a new session.
`/nova resume --auto` is the hands-off pickup, e.g. after a `/clear` you
typed yourself: it asks nobody and never lifts a pause.

**`--auto`:**

1. `<crew>/HALT` exists: say `✦ · PAUSED. Run /nova resume.` and stop.
2. `board pull`. Read only `<crew>/board.md` and the task files of the tasks
   that are not DONE, never their `history.md`.
3. Bind the run in `<crew>/log/run-id` (`orca orchestration run-use`) and list
   its jobs still running (`orca orchestration worker-list --run <id>
   --terminal-state active --json`). A task with a job running: leave it.
   Then start the wait again (step 4 of "dispatch: orca"); a `worker_done`
   that arrived in the meantime comes with it.
4. Every other task, in board order: carry on from its station, as the task
   Log says. At a gate, post the gate message again and wait for the team.
5. Log `<time> · NOVA · resumed` and end the turn on the wait.

**Without `--auto`:**

1. `rm -f project-management/nova/HALT` and log `RESUME by <name>` to
   `<crew>/log/activity.log`.
2. `board pull`. Read only `<crew>/board.md` and the task file(s) involved,
   never their `history.md`. Check the hours (Nova's **Time**).
3. **An id given:** say its lane, station, open finding ids and next action in
   3 lines and carry on from there. At a gate, post the gate message again and
   wait.
4. **No id:** list every task that is not DONE with its station, and every PRD
   waiting on someone. Ask one question (AskUserQuestion): which first, or all
   in board order. Do not dispatch until they answer; then dispatch that task's
   current station again with the note "the previous run was interrupted; the
   task Log says where it stopped".

## Revert

Undoes a task's code changes and reopens it. Task: the id after `revert`.

Read `<crew>/tasks/<id>.md` (look in `tasks/done/` too): the Build section's
`Files touched` and the `## Commit` hash(es). Say which case applies before
doing anything:

- **Not committed** (no hash): `git checkout -- <files>` for tracked files and
  `git clean -f -- <files>` for new ones among them. Show the exact list and
  ask "Discard these?" (Yes / No). Only on yes, run it.
- **Committed**: `git revert --no-edit <hash>` for each of the task's commits,
  newest first, on the current branch. Ask "Revert <hashes>?" first. Push only
  when the profile says `git: commit-push` (never force).

Never `git reset --hard`, never touch files not on the list, never create a
branch. Then move the task file back from `tasks/done/` if it is there, set
Status to DESIGN QA (the design still stands) or DESIGN if they say the design
is rejected too (a QUICK task: BUILD, in its lane), log `REVERT · <what was undone>` in the task Log, a line under
`## History` (`- <date> · team · <name> reverted it: "<why>"`) and
`<crew>/log/activity.log`, then `board build && board push`. Reply with what
was undone and where the task now sits.
