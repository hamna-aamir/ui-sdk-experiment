# Init

The **Init** command of `/nova` (`skills/nova/SKILL.md`). `<crew>` is `project-management/nova/`,
`<skill>` the nova skill folder (`.claude/skills/nova/` in the project, or `~/.claude/skills/nova/`)
and `board` means `node <skill>/engine/board.mjs`.

Sets the crew up in this project, or changes the answers. Safe to run again:
it never overwrites the board, lessons, questions, tasks or PRDs.

**Re-run.** If `<crew>/profile.md` already exists, show its People, Stack,
Design and Way of working sections as a short summary and ask with
AskUserQuestion, multiSelect, "What do you want to change?": Team and client /
Stack and folders / Design tool, gates and git / Models, screenshots, skills and hosting.
Re-ask only the parts picked, keep every other line as it is (a Figma profile
without a `figma budget:` line gets the template's, and a profile without a
`shots:` line keeps `full` until that part is re-asked), then run steps d, e and g. Nothing picked: run d, e and g only (that repairs missing files and
skills). A profile with `approval gates: design, release` becomes `design`
(team review always runs now); say so once.

### a. Detect the stack

Read what exists at the project root (the git top level, else the current
folder). Look, do not guess:

- `package.json`: dependencies and devDependencies (expo, react-native, next,
  astro, vite, react, vue, svelte, tailwindcss, typescript...) and `scripts`.
- `app.json` / `app.config.*` (Expo: SDK version, platforms), `next.config.*`,
  `astro.config.*`, `vite.config.*`, `tsconfig.json`.
- `pubspec.yaml` (Flutter), `Package.swift` or `*.xcodeproj` (Swift),
  `build.gradle*` (Android / Kotlin), `pyproject.toml`, `Cargo.toml`, `go.mod`.
- The lockfile for the package manager: `package-lock.json` npm,
  `pnpm-lock.yaml` pnpm, `yarn.lock` yarn, `bun.lockb` / `bun.lock` bun.

Fill the profile from it (the shape is `<skill>/templates/profile.md`):

- **Stack.** `summary` is one line with versions ("Expo SDK 54 · React Native
  0.81 · TypeScript · Expo Router"). `kind`, `platforms`, `framework`,
  `language`, `package manager`. `docs`: the versioned docs for that framework
  and version (for example the Expo docs for that SDK, the Next.js docs for that
  major version). `ui kit` (`.claude/agents/nova/references/ui-kit.md`):
  `components.json` on a web stack is `shadcn`; `@react-native-reusables` or
  `@rn-primitives` in an Expo app's `package.json` is `react-native-reusables`;
  a repo with both apps on those is `shadcn + react-native-reusables`; else ask.
  `ui base` on a shadcn web app: `ui-sdk` when its `package.json` lists
  `@ui-sdk/react`, else the `base` from `npx shadcn@latest info --json`. Record
  what is there: init never changes an existing app's base.
- **Commands** from `package.json` scripts, run through the package manager
  (`pnpm lint`, `npm run typecheck`). A command with no script is `none`. Other
  stacks: the usual one when its tool is there (`flutter test`, `cargo test`).
- **Folders** from what exists: screens (`app/`, `src/app/`, `src/pages/`,
  `src/screens/`), features, ui components (`components/ui/`,
  `src/components/`), theme (`theme/`, `src/theme/`, `tailwind.config.*`,
  tokens). `off limits`: generated files, database and migrations, anything
  that looks like money or auth logic; leave `none` if nothing fits.
- **Design.** `target device` from the kind: a phone app gets a current phone
  (for example "iPhone 16 Pro 402x874"), a website gets "desktop 1440 and phone
  390".
- `owner` is `git config user.name` (else the login name). `set up` is today.

Show it in at most 8 lines (stack summary, commands, folders, target device),
then AskUserQuestion "Is this your stack?":

- **Looks right (Recommended)**
- **Fix something**: ask what to change, in their words, and change only that
- **Not built yet - I'll describe it**: as for an empty project, below

**Empty project** (nothing above found): ask with AskUserQuestion what it will
be (Mobile app / Website / Web app / Web and mobile app / Something else), then the framework with
options for that kind, recommended first: mobile Expo / React Native CLI /
Flutter / Swift; website Next.js / Astro / Vite + React; web app Next.js /
Vite + React / Remix; web and mobile Next.js + Expo with `ui kit: shadcn +
react-native-reusables` (Recommended). For anything with a web side, also ask the
base for shadcn's components: **UI SDK (Recommended, beta)**, Vercel's new
primitives, whose APIs may still change / **Base UI**, shadcn's stable default /
**Radix**; write it as `ui base:` (Build sets the app up with it at the first
build). Commands and folders are `none` until the code exists;
Nova fills them in after the first build (by re-running init's
step a).


### b. The team and the client

One AskUserQuestion call:

1. **Team.** "Who is on the team? They request work and approve PRDs and
   finished work." Offer `<owner> only` and "Add names in Other" (comma
   separated: "Munawar, Asif"). The owner is always first.
2. **Client.** "Who approves for the client?" Offer "Name them in Other" and
   "No client: the team approves" (`client: none`, station 10 is skipped).

### c. How the crew works

One AskUserQuestion call with these four questions, recommended option first:

1. **Design tool.** "Where do designs live?" Figma (Recommended) / Design in
   code (no Figma: Pixel works in the code and shows screenshots). If Figma:
   after the call, ask for the Figma file link with AskUserQuestion too:
   "Paste the link in Other" / "No file yet".
2. **Design gate.** "Should a teammate approve each design before it is
   built?" Yes (Recommended) / No: Nova approves after its own review. (Team
   review of the finished work and the client's approval always happen.)
3. **Git.** "What should the crew do with git?" Commit, don't push
   (Recommended) / Commit and push / No commits: you commit yourself.
4. **Models.** "Which models?" Quality (Recommended): Opus designs, reviews and
   builds, costs the most / Balanced: Opus leads, Sonnet does the work, costs
   less / Economy: Sonnet and Haiku, cheapest, expect more rework.

Then one more AskUserQuestion with two questions:

5. **Skills scope.** "Install the design skills for…" All my projects, global
   (Recommended) / This project only.
6. **Screenshots.** "How should Build and Check prove each screen?" (Pixel's
   design pictures are taken in every mode.) One picture per screen
   (Recommended): the rest checked as text, the page's structure, exact values
   and faults; much faster, overlaps and odd rendering are seen only on that
   one picture / Every state: a picture of each state, dark and narrow too,
   the safest and the slowest / Text only: fastest; nothing only a picture
   shows is checked, no Safari pass, and the board has no build pictures.

Map the answers: gates `design` | `none`; git `commit` | `commit-push` |
`none`; models `quality` | `balanced` | `economy`; skills scope `global` |
`project`; screenshots `one` | `full` | `none`.

Check for Orca without asking: `command -v orca`. Found: `dispatch: orca`, and
say "Orca found: each crew job opens in its own tab you can watch." Missing:
`dispatch: subagents`, and say "No Orca: crew members run as subagents in this
session."

### d. Install the supporting skills

Read `<skill>/references/stack-skills.md`. Take the core set, plus every row
that matches the confirmed stack and design tool. Run `aistack list --names`
and drop any name it does not show (as `skills/<name>` or `plugins/<name>`).
Then install, passing plain names:

- scope global: `aistack add --global <names>`
- scope project: `aistack add --to <project root> <names>`

aistack skips what is already installed. If `aistack` is not on PATH, list
the names and the command, and carry on. If the install fails for one name,
say which in one line and carry on.

Then agent-desktop's CLI: run `zsh .claude/skills/agent-desktop/scripts/ensure.zsh`
(or under `~/.claude/skills/` for scope global). Not `ok` or `newer`: ask
(AskUserQuestion) "Install agent-desktop <version> so the crew can test
native apps, simulators and real browsers?" and on yes run it again with
`--install`; on macOS a `no-permission` line means the person runs
`agent-desktop permissions --guide` from the app they work in (Orca). A no:
say the crew marks those checks not verified, and carry on.

### e. Write the crew folder

Create `<crew>` if missing. From `<skill>/templates/`:

- `profile.md`: written with the answers (`hosting: none` until step f). This
  is the only file a re-run rewrites, and it keeps every line that was not
  re-asked.
- `lessons.md`, `questions.md`: copied only if missing.
- `task.md` and `prd.md` are **not** copied; they stay in `<skill>/templates/`
  and Nova copies them for each new task and PRD.

Also create, if missing: `tasks/`, `tasks/done/`, `research/index.md` (a
`# Research library` heading and one line: "Proven fixes and notes, newest
first. Scout checks here first."), `summaries/`, `<req>/modules/`, and
`<req>/register.md` with a `# Requirements register` heading and the header
`| ID | Module | Ask | Type | Status | Requested by | Updated |` and its
`|---|…|` line. For `tool: figma` also create `design-catch-up.md` with a
`# Design catch-up` heading and one line: "Code changes the Figma file has not
caught up with yet, one per line." Then `board build`.

**Figma budget** (`tool: figma` only). Run `node <skill>/engine/figma-budget.mjs
install` from the project root. It copies the budget hook to
`<crew>/hooks/figma-budget.mjs` and wires it into the project's
`.claude/settings.json` (other hooks are kept), so every session in the project
counts its reads through the official Figma server, the person's own too
(figwright's calls and the tools Figma exempts aren't counted). Past 150 in a
rolling 24 hours the agent is warned; at 190, or at 10 in a minute, the call is
refused. When Figma itself refuses a call (teammates share the seat), every
counted call is refused until a test call is due: 2 minutes later, then hourly. The
numbers are the profile's `figma budget:` line. Both files are committed so
teammates get the hook; the count itself stays in `<crew>/log/` on each
machine. If it says the settings file isn't valid JSON, tell the team in one
line and carry on.

**figwright** (`tool: figma` only). Run `node <skill>/engine/figwright.mjs
install` from the project root. It adds figwright to the project's `.mcp.json`
(`npx @figwright/mcp@latest`), enables it in `.claude/settings.json` for
people's own sessions (the crew's bypass-permission sessions load it without
asking), and adds figwright's `figma-build` and
`figma-codegen` skills to `.claude/skills/` (with `npx skills add`, which also
writes `skills-lock.json`; when the stack's Nova was written for a newer
figwright than the copies, it adds them again, once per machine). All of it is
committed. figwright reaches Figma
through a plugin in Figma desktop, so the crew's design work has no call limit;
the official Figma server stays as the fallback under the budget. Then tell the
team, once: "In Figma desktop: download the plugin zip from
github.com/awdr74100/figwright/releases/latest, unzip it, then Menu → Plugins →
Development → Import plugin from manifest… and pick its manifest.json. Run it
(Plugins → Development → Figwright) whenever the crew works, with the
project's Figma file open." A "NOT added" line means no network for the skills:
say so and carry on.

Append to the project's `.gitignore` each of these lines that is missing:

```
project-management/nova/spikes/
project-management/nova/log/
project-management/nova/HALT
```

### f. The hosted board (optional)

Ask with AskUserQuestion: "Put the board online so the team and the client can
approve from a link?" Not now (Recommended when there is no client) / Yes, on
Vercel. On a re-run, only when "Models, screenshots, skills and hosting" was picked.

On yes, run `zsh <skill>/scripts/board.zsh deploy` from the project root and
reply with its lines. It needs the `vercel` CLI, logged in (`vercel whoami`);
when that fails it says what to run, and you tell the team in one line and
carry on with `hosting: none`. On first run it creates a Vercel project for
this repo (`nova-board-<repo>`), asks Vercel for a Neon Postgres database,
sets the board's secret, deploys, prints the hosted URL and the team link, and
writes `<crew>/log/hosting.json` (gitignored: it holds the secret). Write the
URL into the profile's `hosting:` line. Never paste the secret into chat or a
committed file.

### g. Finish

At most 5 lines: what was set up (team, client, stack, gates, git, models,
dispatch, hosting, skills installed or listed), then the next steps:

- `/time-tracker setup`, if `project-management/tracking/config.json` is missing
- `/reload-skills` to load the new skills (restart Claude instead if plugins
  were added)
- "Then tell Nova what you need: it writes the PRD first."
