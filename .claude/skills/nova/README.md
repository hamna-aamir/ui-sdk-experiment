# Nova Commands

The `/nova` commands that set up, start, steer and stop the Nova crew, and open its Kanban board.

## When to Use This Skill

- Setting Nova up in a project, or changing the answers
- Turning the tab you are in into Nova, with every crew job in its own Orca tab
- Seeing the board, pausing the crew, or undoing a task

## What This Skill Does

1. **Init**: reads your stack, asks about team, client, design, git, models and screenshots (a picture of every state, one per screen with the rest checked as text, or text only); with Figma it adds figwright (Figma through a desktop plugin, no call limit) and the Figma budget hook for the fallback
2. **Up and down**: checks Orca can run the crew's jobs and opens Nova in a new tab; down stops the jobs and closes it
3. **Run and hotfix**: start a PRD, a card or a new request (a small, clear change is done at once as a quick job), or an urgent bigger fix
4. **Board**: opens the Kanban in Orca's browser, and prints a summary
5. **Stats**: where the crew's time goes in this project (how often first reviews fail, rework rounds, job time per member, the waits between jobs, tokens a task), split by whether the work had a pre-check, so you can see whether a release made it faster
6. **Pause, resume, revert**: halt everything, pick it back up, undo a task's code
7. **Tidy**: clears the mock-ups, proof files and spikes that finished tasks left behind, after showing you the list and its size
8. **Usage watch**: at Up, Nova reads how much of the Vercel plan is used and whether the Supabase project is up, and tells you when a limit is near

## How to Use

### Basic Usage

`/nova init` once per project, then `/nova up` in any Orca tab.

### Every Command

| Command | What it does |
|---|---|
| `/nova init` | Set up, or change your answers (team, client, stack, gates, git, models, screenshots, hosting) |
| `/nova up [account]` | Check that Orca can run the crew here, then open Nova in a new tab named Nova. Each job then opens in its own tab, permissions bypassed, and closes when done. An account (`/nova up claude-aamir`) runs Nova and every job on it |
| `/nova down` | Stop the jobs in progress and close Nova's tab |
| `/nova run <request, R-### or T-###>` | Do a small change at once as a quick job, write a PRD, carry one on, or work a card; empty works the backlog |
| `/nova hotfix <change>` | An urgent fix too big for a quick job, with no PRD or design, still reviewed by the team and the client; whoever starts it may approve it at team review |
| `/nova board` | Open the board and print where everything stands |
| `/nova stats [--since YYYY-MM-DD]` | Where the crew's time goes: how often the first design and build review fail, rework rounds and their length, job time per member, the waits between jobs, tokens a task, first reviews with and without a pre-check, and per task its real time, crew time, pictures, lines of code and tokens |
| `/nova pause` / `/nova resume` | Stop all work now / carry on (`--auto` picks up from the files without asking anyone, e.g. after a `/clear` you typed) |
| `/nova revert <T-###>` | Undo a task's code and reopen it |

The old names (`setup`, `start`, `stop`, `work`, `stand-down`, `rollback`) still work, and `/nova quick <change>` is `/nova run <change>`.

### The Hosted Board

`/nova init` can put the board on Vercel with a small Neon database. The team gets one link with approve buttons (new requirements come through Nova, never the board); each client link shows only the PRD or work it is for. When the project has module docs, the board also has a Docs tab where people read each module and ask for a change; the client gets one standing link with the Board, PRDs, History and Docs, where they approve or ask for changes on what waits on them and ask for docs changes.

## Example

```
/nova up
  Checking that Orca can run the crew's jobs here (takes under a minute)…
  Jobs: each opens in its own Orca tab and closes when it is done
  Nova: a new tab named Nova
Ready. Nova is starting in its own tab; this chat stays open.
```

## Tips

- To try a build as one job instead of three, add `build jobs: one` under `## Way of working` in `project-management/nova/profile.md`, run a few tasks, and compare jobs, time and tokens per task with `/nova stats`.
- `/nova up` never closes the chat you run it from: Nova starts in a new tab named Nova, which Orca brings to the front. From a plain shell (`zsh .claude/skills/nova/scripts/tabs.zsh open --here`), that tab turns into Nova instead.
- `/nova up` says whether `agent-desktop` is ready (installed at the tested version, macOS Accessibility granted to Orca) and gives the one fix when it isn't. Its sessions go to `project-management/nova/log/desktop/` (gitignored, through `AGENT_DESKTOP_HOME` in `.claude/settings.local.json`) and are deleted when the job is released; a failed job's stays a week.
- When a task closes, Nova deletes its shots that no document cites (`node .claude/skills/nova/engine/shots.mjs prune <task folder> --dry` shows which); the cited ones stay as the record.
- The board is view only on your machine; answers come in through the hosted links or chat.
- Every job runs in a fresh tab named after who works on what (`Pixel · T-012`), so you can see at a glance who is busy. A member starts each job from the task file, never from what it did before. You can watch a job's tab while it runs, scrolling or clicking in it too; Nova closes it at the end. A finished job's tab stays open only while Claude in it is busy, because then someone is using it; `/nova up` and `/nova down` close it once it is idle.
- The crew runs on the project's own login when it has one (`aistack init`), through the armaze plugin's `claude` wrapper, else on the Claude account Orca has selected. If your shell doesn't load the wrapper, `/nova up` stops and says so.
- `/nova up claude-aamir` runs the crew on another Claude account: give it the command you start that account with, such as a `claude-aamir` function in your `~/.zshrc`. Nova starts with it, and the wrapper runs it for plain `claude` in the project's Orca tabs, which is how Orca starts each job. That includes a `claude` you type in another Orca tab of the project. It is kept until `/nova down`.
- Nova keeps its own context small: Claude Code compacts it at 25% of the window, in Orca and elsewhere, and Nova never clears itself. Claude Code never compacts Nova while it is idle, and Nova's wait for a job wakes every 55 minutes, inside the hour the cache keeps its context.
- Nova and every job start lean and with the 1-hour prompt cache, on any login. Through the armaze wrapper, a session starts with the project's own settings and only what its role uses of yours: orca-cli and orchestration, Orca's own hooks and your settings' `env` for all; the Figma plugin for Nova, Pixel and Check (Build builds from the hand-off and never opens Figma); `agent-desktop` for Nova, Pixel, Check and Build; the design skills, the frontend-design and impeccable plugins and your Mobbin MCP server (when you have one) for Pixel; `impeccable` (skill or plugin) and `better-ui` for Check; Emil Kowalski's skills to the members that use them (`.claude/agents/nova/references/emil-skills.md`); Build's skills and graft for Build; `grilling`, a global `time-tracker`, your status line and your claude.ai connectors (Higgsfield, Gmail…) for Nova. The rest of your global skills, plugins, hooks and MCP servers stay out, and so do the connectors for the members (`node .claude/skills/nova/engine/lean.mjs` has the list). Your own `claude` sessions are untouched, and `NOVA_LEAN=0` turns it off.
- To give Nova or a member more, add a `keep` line to `project-management/nova/profile.md`, one per member, such as `keep nova: higgsfield, vercel` or `keep pixel: connectors, higgsfield`. Each name is `connectors`, a plugin you installed, an MCP server from your own config or a global skill, and a name that is none of these is left out. It applies to sessions started after the change, so restart Nova. Or just ask Nova ("let Pixel use Higgsfield"): it installs what is missing and writes the line.
- `node .claude/skills/nova/engine/usage.mjs self` (or `job <dispatch id>`) prints what a session uses: its context now, every token it has sent and received, and how many calls found the cache cold; `usage.mjs advise` says whether Nova would clear now.
- In a Figma project the crew works through figwright: once per machine import its plugin into Figma desktop (the zip from [its latest release](https://github.com/awdr74100/figwright/releases/latest), then **Menu → Plugins → Development → Import plugin from manifest…**), and keep it running with the project's file open while the crew works. figwright updates itself on each launch; when the plugin falls behind, Nova says so: copy the new zip's `manifest.json` and `dist` over the old ones.
- With the plugin running, a job still uses Figma's own server for a single read and for what figwright can't do; without it, for everything. That server allows 200 reads a day and 10 a minute on a Professional seat, shared with your teammates ([Figma's limits](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/)). Every session counts this machine's reads over a rolling 24 hours (`node .claude/skills/nova/engine/figma-budget.mjs status`), calls made at the same moment included; the tools Figma exempts and figwright's aren't counted. Past 150 the agent is warned, at 190 or 10 in a minute the call is refused, and Nova starts no official-only Figma job with fewer than 40 left (a figwright job then runs with no official calls). Each crew job is told to ask Nova before its 11th official call (`job 10` in the profile's line). When Figma itself refuses a call, every counted call waits for a test call (2 minutes later, then hourly); `log/figma-resets.log` notes when Figma took calls again. Change the numbers in the profile's `figma budget:` line (Enterprise allows 600 a day and 20 a minute). `FIGMA_BUDGET_OFF=1` lets one of your own sessions through.
- Big Figma builds run as one script of chained figwright calls: `node .claude/skills/nova/engine/figwright-run.mjs <script.mjs> --file "<file name>"` runs the script's default export with `{ call }`, claims the file and retries the plugin's dropped connections.
- What the crew reads from Figma is saved in `project-management/nova/figma/map.md` and each task's `figma/` folder, so later jobs don't read it again. The hand-off and design QA always read Figma live.
- `/nova up` runs one tiny job first. If Orca changes how it starts jobs, or the login is missing, Up stops there and says why, before any work starts.

## Related Use Cases

- `agents/nova`, the crew these commands run
- `time-tracker`, the hours budget the crew respects

## Files

- `project-management/nova/`: `profile.md`, `tasks/`, `board.json` and `board.md` (written by the board engine), `lessons.md`, `questions.md`, `log/` (gitignored: Nova's tab and run ids, the hosted board's secret, the Figma call count, each job's count and refusals), `hooks/figma-budget.mjs` (the Figma budget hook, Figma projects only), `figma/map.md` and `tasks/<id>/figma/` (saved Figma reads)
- With Figma: figwright's server in `.mcp.json`, enabled in `.claude/settings.json`, its `figma-build` and `figma-codegen` skills in `.claude/skills/`, and `skills-lock.json`. When a new Nova is written for a newer figwright, Nova adds those two skills again, once per machine, so they teach the new tools
- `project-management/requirements/`: PRDs under `modules/<module>/features/`, and `register.md`

## Only Nova Notifies

Orca's "Claude finished" notification can't be muted for one tab, so with the crew working every job pings you. To hear only Nova, swap it for the terminal bell, which stays quiet in a crew job's tab (the hook asks Orca whether its tab is one of the crew's jobs):

1. In Orca, Settings → Notifications: turn **Agent task complete** off and **Terminal Bell** on.
2. Copy `scripts/orca-bell.zsh` to `~/.claude/hooks/orca-bell.zsh`.
3. In `~/.claude/settings.json`, and in any other config dir your projects use (a `.claude-local/`, Orca's account profiles), add the hook under `hooks`:

```json
"Stop": [{ "hooks": [{ "type": "command", "command": "zsh \"$HOME/.claude/hooks/orca-bell.zsh\"", "timeout": 5 }] }],
"Notification": [{ "matcher": "permission_prompt|elicitation_dialog", "hooks": [{ "type": "command", "command": "zsh \"$HOME/.claude/hooks/orca-bell.zsh\"", "timeout": 5 }] }]
```

Every other Claude tab still notifies when it finishes or needs you; the notification reads "Bell in <project>" instead of Claude's last message. Member tabs from before 0.27.0 stay quiet too until `/nova down` closes them.
