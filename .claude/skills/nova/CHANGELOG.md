# Nova Commands: changelog

What changed in each release of `nova`, newest first. Versions follow [Semantic Versioning](https://semver.org/); each release is tagged `nova-vX.Y.Z` in the stack.

## 2.2.0 - 2026-12-04

**Finished tasks clean up after themselves, Nova watches your Vercel and Supabase accounts and stops before a limit, the crew looks for layout shift, and new web projects start on shadcn's UI SDK base.**

Get it with `aistack update` (or the `Nova 2.1.0 → 2.2.0` row in the app), then restart Nova. Run `/nova tidy` once in each project to clear what older tasks left behind; it shows the list and asks first.

### Added

- **Clean-up at Finish.** When a task is done, `clean.mjs` deletes its mock-ups, proof files and spike folder and commits just those deletions. The task file, its history, the hand-off, the saved Figma reads and every picture a document cites stay. It deletes only what git can give back: a file that was never committed, is ignored or has changed since is left and named. It works on one task folder only and refuses anything else. The task file's Log says which commit still has what was cleared. Nothing is cleared while a task is open.
- **`/nova tidy`** does the same for tasks finished before this release: it lists what would go with sizes, and clears only after a yes.
- **A usage watch for Vercel and Supabase.** `quota.mjs check` reads the period's Vercel usage against the Hobby plan's included amounts, and whether the Supabase project is up. Nova runs it at Up (once a day) and before a deploy or a database job: from 60% it tells you, from 80% (or a blocked account, or a paused project) it stops those jobs and asks. Change the two numbers with `usage limits: warn 60, stop 80` in the profile. When it can't read a number it says so and asks; it never guesses and never starts a login.
- **Rules for spending little** (`references/services.md`), read in projects that use either service: no tests against the live database, nothing left running, one deploy per round, measuring on the local server, no open-ended loops.
- **Layout shift.** In web projects Build and Check look for content that jumps while a page loads or after a click, using Emil Kowalski's `fix-layout-shift` catalogue in Orca's browser. Ask Nova to "audit layout shift" for the full recorded run: one Check job, run alone, that proposes a card per shift.
- **UI SDK.** `/nova init` asks the base for shadcn's components in a new web project and recommends [UI SDK](https://ui-sdk.dev) (beta). It is recorded as `ui base:` in the profile, and Pixel, Build and Check then load Vercel's `ui-sdk` skill. Phones stay on React Native Reusables with the same tokens.

### Changed

- **Spikes live in one place.** Every member's scratch code goes only in `project-management/nova/spikes/<task id>/`, never at the project root, and stays there until the task finishes.
- **Mock-ups are no longer kept for ever.** After Finish a task's mock-ups are in git history, not in the folder.
- **Existing projects keep their UI base.** Nova reads it from the project and never changes it; moving a project to UI SDK is its own task, on request.
- **One exception to the browser rule.** The layout shift audit may use headless Chrome through Playwright, installed in the task's spike folder. Every other job still tests in Orca's browser and Safari only.
- Emil Kowalski's `pick-ui-library` and `gestures` now point to Base UI's Drawer instead of Vaul.
- `AGENT.md`'s line budget goes from 960 to 975 for the usage watch and the clean-up.

### Good to know

- Supabase gives scripts no usage numbers, only whether a project is up. Its figures are on the dashboard (Organization › Usage), so there the rules are the protection.
- The Vercel percentages are for Hobby teams; on other plans the line is `ok vercel plan <name>`.

## 2.1.0 - 2026-11-29

**Fewer review jobs and lighter starts: Nova checks a notes-only rework itself instead of sending it back to Check, a Figma design re-check no longer runs the code checks, each job reads only the part of its instructions it needs, and `build jobs: one` in the profile tries a build as a single job.**

Get it with `aistack update` (or the `Nova 2.0.0 → 2.1.0` row in the app), then restart Nova. Nothing to change in the profile; to try single-job builds, add `build jobs: one` under `## Way of working`.

### Added

- **`build jobs: one` (a trial).** A build normally runs as three short jobs (code and tests, screenshots, checks and report). With `build jobs: one` in the profile, one job does all three. Run a few tasks each way and compare jobs, time and tokens per task with `/nova stats` before keeping it. No line means three.

### Changed

- **No Check job after a pass with notes.** A review with no 🔴 has passed. When Nova sends its 🟠 notes back, it checks the rework itself at its own station check: each finding against the change list's evidence, and for a build the profile's lint, typecheck and tests. It writes `Notes checked by Nova` in the QA section. Check is sent again only after a FAIL or NOT VERIFIED, when the rework spread wide or came without a change list, when a check goes red, or when the evidence doesn't settle a finding. In three projects' logs most re-check jobs followed a review that had already passed.
- **A design re-check on a Figma project skips lint, typecheck and tests.** No code changed there. Code-first projects and every build re-check still run them.
- **Each job reads less.** A quick job and a commit job read `build.md` without the full-build rules, now in `agents/nova/references/build-full.md` (about 20 KB less). Pixel reads the Figma rules (`references/pixel-figma.md`, 11 KB) only with `tool: figma`, Check reads the build review (`references/check-build.md`, 7 KB) only at station 6, and `/nova` commands no longer load Init (`skills/nova/references/init.md`, 12 KB). The text is moved, not rewritten. The line budgets drop with them: `build.md` 275 to 120, `check.md` 175 to 160, `pixel.md` 260 to 225, `SKILL.md` 540 to 330.
- **`board push` reads only changed screenshots.** `pushed.json` keeps each sent shot's size and time beside its hash, so a push no longer reads and hashes every picture of every card. Older entries are read once more and then kept the new way.
- A `claude` started in a Nova project's Orca tab starts Node for the lean start only when Nova primed a job, not on every start.

### Fixed

- With Nova installed as a link (`aistack add --link nova`), `board.mjs`, `figwright.mjs`, `figwright-run.mjs` and `figma-budget.mjs` did nothing and exited 0 when run. They run now.
- A damaged `board.json` or `pushed.json` no longer stops `board build`, `push` and `pull`: the engine says so and carries on without it (a damaged `board.json` loses only the cards' move history).
- Build, Scout and Note were told their memory loads by itself; in an Orca job it doesn't, so their files now name the memory file to read.
- `/nova`'s argument hint lists `stats`, and the Run command no longer names two people for the board's PRD priority.

## 2.0.0 - 2026-11-25

**A leaner crew: Nano is retired and Build does its mechanical jobs, Scout researches only when a task brings something new, each member starts with fewer skills, and `/nova init` records a UI kit, with shadcn on the web and React Native Reusables in the Expo app as the default for products on both.**

Get it with `aistack update` (or the `Nova 1.9.0 → 2.0.0` row in the app), then restart Nova. To set the new `ui kit:` line, run `/nova init` and pick Stack and folders. A `keep nano:` line in the profile is now ignored; delete it when you next touch the file.

### Added

- **A UI kit in the profile.** `ui kit:` names the project's component kit, and `/nova init` detects it (`components.json`, `@react-native-reusables`, `@rn-primitives`). For a product on web and phones it recommends shadcn/ui on the web and React Native Reusables in the Expo app: the same components under the same names and one set of theme tokens. Pixel designs with the kit's components, Build adds missing ones with the kits' CLIs and keeps the web and Expo tokens matched, and Check flags a hand-written copy of a kit component (🟠) or a token that differs between the two (🔴). The rules are in `agents/nova/references/ui-kit.md`.
- **Build can ask for research.** Build that meets a library, API or platform behaviour the project hasn't used, with no brief covering it, reports `NEEDS RESEARCH` and Nova sends Scout first.

### Changed

- **Scout's pre-build research (station 5a) runs only for new ground:** a library, API, service or platform behaviour new to the project, an integration, or a design whose feasibility is in doubt. Otherwise Nova logs `5a: not needed` with the reason and Build goes straight on. When it runs, it still starts beside the first design review.
- **Nova reads less.** The Figma path and budget rules, the agent-desktop rules and the rules for agent and setup problems moved out of Nova's file into `agents/nova/references/` (`figma.md`, `desktop.md`, `setup-problems.md`), which Nova opens when one of them comes up. Its file is about 150 lines shorter, and its line budget goes from 1100 to 960.
- **Members start with fewer skills.** Pixel gets the `frontend-design` plugin only while the project has no `DESIGN.md`, and `design-taste-frontend` only on a `kind: web` project. Build gets `expo-native-ui` only with `ui kit: native` (or no kit set), since its native look would fight a shared kit. Check's motion audit runs `improve-animations` alone.
- `/nova init` installs `expo-native-ui` only for `ui kit: native`.

### Removed

- **Nano.** Build does tests, renames, type and lint fixes and repeated rows itself, so a task saves a dispatch and a review per mechanical job. The `Nano jobs:` line is gone from new task files; older ones keep theirs, and the board still reads them.
- The crew no longer uses `animate-expo` (Expo's `expo-animation` is the same skill), `animation-vocabulary`, or `find-animation-opportunities` and `remove-animations` (`improve-animations` covers both). They stay on the shelf for people.

## 1.9.0 - 2026-11-23

**The crew uses figwright 0.8.0: Pixel builds each Figma section in one call that undoes or rolls back as one step, documents components and tokens without an official call, and leaves the hand-off's notes on the frames as Dev Mode annotations and measurements.**

Get it with `aistack update` (or the `Nova 1.8.1 → 1.9.0` row in the app), then restart Nova. Update the figwright plugin in Figma desktop too: copy the new zip's `manifest.json` and `dist` from [figwright's latest release](https://github.com/awdr74100/figwright/releases/latest) over the old ones, then run the plugin again.

### Added

- **One section, one call.** Pixel builds a container, its rows, text, sizing and bindings in a single figwright `batch`, each step naming what an earlier one made. It is one undo step in Figma, and a failure rolls the whole section back instead of leaving half of it behind.
- **Hand-off notes in the file.** Pixel puts the spec's sizes and its motion and behaviour notes on the Build page frames as Dev Mode annotations and measurements (on the figwright path). `spec.md` stays what Build reads. Check flags an annotation that contradicts the frame or the spec, and a developer note left as a text layer.
- **Better design-system writes.** Tokens get scopes and a description when they are made. A library file's token collections are published, which figwright would otherwise hide. Tokens and styles are changed in place, never deleted and remade. Components get their description and code name.

### Changed

- Component descriptions, variable descriptions, scopes and publishing, style links, grid styles, annotations and measurements now go through figwright, not the official Figma server, which saves those calls from the daily budget.
- Clipping, text alignment, strike-through, variable modes, sizes inside instances and library tokens are tried through figwright first and read back. Only what didn't apply goes into the job's one official call. The list of what figwright can't do is now component keys, image hashes, the file's thumbnail and very big reads.
- Projects' `figma-build` and `figma-codegen` skills are added again, once per machine, when Nova is written for a newer figwright than the copies. That is how projects get figwright 0.8.0's guidance. Edits to those copies are replaced.

### Fixed

- A script run through `figwright-run.mjs` kept going when figwright said the plugin was out of date. An old plugin ignores arguments it doesn't know and still answers ok, so it now stops and says how to update the plugin. Nova also uses the official server until the plugin is updated.

## 1.8.1 - 2026-11-18

**Nova has your claude.ai connectors (Higgsfield, Gmail, Drive…) again, and a `keep` line in the project's profile gives Nova or any member your other plugins, MCP servers and skills.**

Get it with `aistack update` (or the `Nova 1.8.0 → 1.8.1` row in the app), then restart Nova.

### Fixed

- Nova's `/mcp` was empty, and your claude.ai connectors (Higgsfield, Gmail, Drive…) were missing from Nova. Nova's own session now starts with them. Crew jobs still start without them unless their `keep` line lists `connectors`.
- You couldn't get a plugin or MCP server you have outside Nova into Nova or a member, and installing one from inside Nova never showed up. Now a `keep <member>: <names>` line in `project-management/nova/profile.md` brings it back, one line per member, e.g. `keep nova: higgsfield, vercel` or `keep pixel: connectors, higgsfield`. Each name is `connectors` (the claude.ai connectors), a plugin you installed, an MCP server from your own config or a global skill. A name that is none of these is left out, so a start is never blocked. It applies to sessions started after the change.
- Nova told you lean doesn't allow a plugin or MCP server. Now it installs it if needed, writes the `keep` line and tells you to restart.

## 1.8.0 - 2026-11-14

**The crew uses Emil Kowalski's skills station by station: Pixel names and choreographs motion, Build animates with the right curve, gesture and frame budget, Check blocks motion that fails a strict review and breaks every screen with worst-case data, and Nova turns your corrections into rules in `DESIGN.md`.**

Get it with `aistack update` (or the `Nova 1.7.0 → 1.8.0` row in the app), then re-run `/nova init` and pick "Models, screenshots, skills and hosting" to install the new skills. Until then the crew skips the ones a project doesn't have.

### Added

- **Emil Kowalski's skills in the crew**, from the stack's `emil` group, described in `agents/nova/references/emil-skills.md`:
  - **Pixel:** `choreograph` and `apple-design` for motion, `animation-vocabulary` to name it in the hand-off, `prototype` for real alternatives in code mock-ups, `pick-ui-library` when a design needs a library the project lacks.
  - **Build:** `animate` (`animate-expo`, then `expo-animation`, on Expo), `choreograph`, `gestures`, `animation-performance` and `apple-design` for motion; `mobile-native` on web screens; `ask-sonner` in Sonner projects; `pick-ui-library` before any new dependency.
  - **Check:** at build QA, `review-animations` on a diff with motion (its block is a 🔴) and `break-ui` on every changed screen in the running app.
  - **Scout:** `pick-ui-library` and `animation-vocabulary` as sources.
- **Motion audit.** Ask Nova to "audit the animations" and Check runs `find-animation-opportunities`, `improve-animations` and `remove-animations` read-only, then writes proposed cards that Nova sizes as quick jobs or a PRD.
- **Taste at Finish.** When a task needed rework from the team or the client, Nova runs `learn-taste` on the corrections and writes the rules it proposes into the project's `DESIGN.md` after your yes.
- `/nova init` installs them by stack. Every project gets the general ones. `mobile-native` is added on the web, `animate-expo` on Expo and React Native, and `ask-sonner` when `package.json` lists `sonner`.

### Fixed

- The lean start keeps a global `impeccable` plugin for Pixel and Check. Until now it was only kept when installed as a skill folder, so a plugin install was silently left out of their jobs.

## 1.7.0 - 2026-11-12

**Each project chooses how Build and Check prove a screen: a picture of every state, one picture per screen with the rest checked as text, or text only.**

Get it with `aistack update` (or the `Nova 1.6.0 → 1.7.0` row in the app), then re-run `/nova init` and pick "Models, screenshots, skills and hosting" to choose. Until then a project keeps a picture of every state, as before.

### Added

- **`shots:` in the profile** (`full | one | none`), asked at `/nova init`. `full` is what the crew did until now. `one` takes one picture per changed screen (its default state) and checks every other state as text. `none` checks everything as text: fastest, but nothing only a picture shows is checked, there is no Safari pass, and the board has no build pictures. Pixel's design pictures are taken in every mode, since they are the design the team approves.
- **Text proof** (`agents/nova/references/proof.md`): per state, a `.txt` beside the shots with the page's structure (`orca snapshot`, or agent-desktop's for native apps), the exact computed values of the elements the spec names (`orca eval`, light and dark), and a faults read (a page wider than the screen, text cut off or spilling, a covered or off-screen element, a broken image). Build and Check also compare the screen's code with Pixel's mock (`tool: code`) or the spec's values with their tokens (`tool: figma`). Quick jobs with `shots: none` give Nova the `.txt` instead of a picture.

### Changed

- The line budget covers `references/proof.md` (90 lines).

## 1.6.0 - 2026-11-12

**Build and Check each name the excuses that come before a miss, cards aim for about 300 changed lines, and a test holds the crew's own files to a line budget.**

Get it with `aistack update` (or the `Nova 1.5.4 → 1.6.0` row in the app).

### Added

- **Excuses that come before a miss.** Build has a table of eight thoughts that usually come before a missed Acceptance item, a broken deploy or a skipped test ("It worked when I opened it", "This test is flaky; skip it for now", "e2e can be left to CI"), each with what to do instead. Check has six that come before a soft review ("Build's pre-check already covers it", "Lint, typecheck and tests are green, so it works").
- **A size for a card.** Nova aims for about 300 changed lines a card, tests and lockfiles aside, and splits a card likely to pass 1,000 by flow or by layer. Build says under `Lean:` why a change past about 1,000 lines couldn't be smaller.
- **Checks on the crew's own files** (`tests/crew-files.test.mjs`). Each crew file has a line budget, so a change that needs room cuts something first or raises the budget with its reason here; every crew member's front matter names it and says what it does; every `references/` doc the crew points to exists.
- **Rejected changes** (`references/rejected-changes.md`). One row per change to the crew's instructions that was tried and turned down, so nobody proposes it again without knowing how it went.

## 1.5.4 - 2026-11-09

**Pixel lays Figma files out one way: a 1920 × 1080 cover set as the file thumbnail, and foundations and components as left-to-right sections with auto-width headers.**

Get it with `aistack update` (or the `Nova 1.5.3 → 1.5.4` row in the app).

### Fixed

- **The cover.** A cover Pixel creates or redoes is one 1920 × 1080 frame (16:9, the size Figma recommends for file thumbnails) on the first page, set as the file thumbnail, with what must show kept 80 px from every edge.
- **Foundations and components pages.** Each group (Colour, Typography, Spacing…; each component or family) is a Figma section, and the sections run left to right in one row, 200 px apart, never stacked or in a grid. Sections have no auto layout in Figma, so each holds one vertical auto-layout frame and is resized to it after every change.
- **Headers.** Every section opens with an auto-layout header that hugs its content (auto width, never fixed), and each sub-group stacked underneath opens with its own, one text style smaller. Pixel's pre-check ticks the layout.
- **Figma's own docs.** When a Figma detail matters, Pixel reads the help centre and the Plugin API reference live instead of working from memory.

## 1.5.3 - 2026-11-08

**`/nova stats` counts each member's jobs right when jobs run side by side, compares like with like, and gives every task its real time, crew time, pictures and lines of code.**

Get it with `aistack update` (or the `Nova 1.5.2 → 1.5.3` row in the app).

### Added

- One line per task under `/nova stats`, with the medians above them: how long it took in real time (its first log line to Nova's DONE line, nights and waits included; not the time-tracker's hours), how long a crew job was running on it, the pictures kept in its folder, the lines its commits changed (from the hashes under `## Commit`, without lockfiles or the crew's own records) and its tokens. `--json` has them as `perTask`.

### Fixed

- Job times, rework rounds, start-up and hand-on: when Nova ran two jobs on one task at once (research beside a review), the first member to finish took the other's time. Each job is now its own member's run of lines, matched to the dispatch that names that member or station, and a line written late no longer closes someone else's job.
- The pre-check line counted NOT VERIFIED as failed while the line above it didn't; both now count failures the same way, with not verified apart. Next to `with a pre-check` it shows the first reviews from before Check recorded it (`not stated`) instead of `without none`.
- The task count left out requests (R-), and tokens count only the tasks the log shows in the period, without the template's `0k`.
- A quick job that writes no line of its own counts as a job from its dispatch to its result.

## 1.5.2 - 2026-11-08

**Nova answers a question before it starts on the work, Pixel gets Mobbin for references, and Check and Nova start with exactly the skills they use.**

Get it with `aistack update` (or the `Nova 1.5.1 → 1.5.2` row in the app).

### Changed

- **A question comes first.** When a message asks something, even inside a request ("why is the header grey? make it white"), Nova answers it before sizing the work or starting a task. Only a question: it asks what you want next. A request whose answer changes nothing: it carries on. An answer that could change the request: it asks how to go on, with the choices.
- Check's lean start keeps only the judging skills its instructions name (`impeccable`, `better-ui`, `ponytail-review`). `design-taste-frontend`, `emil-design-eng` and the `frontend-design` plugin are Pixel's making tools and stay with Pixel.

### Fixed

- Pixel's lean start keeps your Mobbin MCP server when you have one, so its reference search runs as its instructions say instead of always falling back.
- Nova's lean start keeps a global `time-tracker`. `aistack` leaves it out of a project when you have it globally, so Nova lost hours and commit tracking.

## 1.5.1 - 2026-11-07

**Build starts without the Figma plugin, which it never uses: it builds from Pixel's hand-off and never opens Figma.**

Get it with `aistack update` (or the `Nova 1.5.0 → 1.5.1` row in the app).

### Fixed

- Build's lean start no longer loads the Figma plugin (its skills and server). Nova, Pixel and Check still get it. Build keeps `agent-desktop` for desktop apps and simulators.

## 1.5.0 - 2026-11-06

**Pre-checks aim at what first reviews actually catch, Nova sends work back before review when the pre-check is missing, and `/nova stats` counts every review.**

Get it with `aistack update` (or the `Nova 1.4.0 → 1.5.0` row in the app).

### Added

- **The pre-check gate.** Before a design or build review, Nova reads the `Pre-check:` line. It must count every Acceptance item (`acceptance n/n`; every finding id on a rework), tick each Standing rule by name, and cover the whole task when the build took several jobs. Otherwise the work goes back to the member with what is missing and no Check job is spent. It isn't a FAIL and doesn't count toward the rework limit; a second short hand-in goes to Check anyway, with the gap named.
- Pixel's pre-check adds a **keyboard walk** (every focus visible and never under a pinned bar, nothing inert takes focus, Tab and Esc leave every layer, hidden screen-reader text never resizes the page) and, for code mocks, **use it as a person would** (act, leave mid-save, come back, visit each screen again).
- Build's pre-check adds **use it twice** (each changed route visited again without a reload, two mounted copies where the framework holds them, every submit repeated, leave mid-save and come back) and **hostile input** (pasted tabs and new lines, long text, markup in stored text, encoded and dot-segment paths, file-suffix addresses, values the database refuses).
- `/nova stats` splits first reviews by whether the work had a pre-check (`with a pre-check … · without …`), from the `pre-check yes|no` Check now puts on its verdict line, and reports NOT VERIFIED verdicts on their own.

### Changed

- **Lessons become Standing rules by theme.** When three lessons from at least two tasks are the same kind of miss, however each was worded, Nova replaces them with one named Standing rule written as a check. Pixel and Build tick each one by name in their pre-checks, and Check ranks work that breaks one at least 🟠. The "confirmed 3 times" rule never fired, because no two lessons are worded alike.
- Pre-checks run over the whole task: when a build took several jobs, the job that hands in to build QA pre-checks all of them. A rework writes its `Pre-check:` under the change list.
- Check logs every verdict in one form: `<Design|Build> QA <FULL|PARTIAL re-check n>: <verdict> · 🔴n 🟠n 🟡n · pre-check yes|no`. It never edits a wrong line; it adds `correction: void the <HH:MM:SS> line (<why>)` instead.
- Pixel, Check, Build and Scout write activity-log lines with `printf` and `date -u`, so no line's time is typed by hand.
- Before suggesting a cure, `/nova stats` looks at what the crew already does (the pre-checks and their gate, the Standing rules), sorts the failed first reviews' 🔴 by kind, and treats NOT VERIFIED as a setup problem, not the work.

### Fixed

- `/nova stats` missed verdicts worded "station 2 …", so a task's first design FAIL could go uncounted and a later re-check PASS count as its first pass. It also missed re-checks that name no station, counted a replaced job's verdict that a correction had voided, and dropped log lines whose date was lost.

## 1.4.0 - 2026-11-06

**The crew tests web pages in Orca's browser and Safari only, so parallel jobs no longer overload the Mac with headless browsers.**

Get it with `aistack update` (or the `Nova 1.3.0 → 1.4.0` row in the app).

### Changed

- Pixel, Build and Check test pages in Orca's browser only (Safari through agent-desktop when `orca` isn't on PATH). They never use Playwright, Puppeteer, headless Chromium or Chrome, even when the project has them. Several jobs run at once, and their headless browsers together loaded the Mac until apps stalled, got killed or reloaded.
- Jobs no longer run the project's browser test suites (Playwright, Cypress, Vitest browser mode). They leave them to CI and say so in the report (`e2e: left to CI`).
- Each job opens one Orca browser tab, reuses it for every page, state and width, and closes it before it reports.
- `Station 6 · BROWSERS` runs in Safari (WebKit, the engine Orca's Chromium doesn't show) in one private window, closed afterwards, and no longer opens Chrome. Nova runs one Station 6 job at a time. A clean pass is `Browsers: Safari ✓`.

### Removed

- Build's fallback to the project's Playwright when `orca` isn't on PATH.

## 1.3.0 - 2026-11-05

**Fewer review rounds and less waiting: Pixel and Build check their own work the way Check will, research runs beside the design review, and `/nova stats` shows where the time goes.**

Get it with `aistack update` (or the `Nova 1.2.1 → 1.3.0` row in the app).

### Added

- `/nova stats [--since YYYY-MM-DD]` (`engine/stats.mjs`, `--json` for the figures): from the activity log and the task files, how many first design and build reviews failed, the rework rounds and how long they took, each member's job time, the start-up and hand-on waits between jobs (gaps over 30 minutes are waits on people and are left out) and the tokens a task. Nova adds the biggest cost it shows and what would cut it.
- Pixel's **pre-check** before it reports: every Acceptance item and every rule the brief states or cites mapped to a screen and state, every state on every platform and width, the standing design rules read again against each screen, tokens, components, contrast and motion. The Design section gets a `Pre-check:` line.
- Build's **pre-check**, now the first step before it reports: it tries to fail its own build QA (each Acceptance item and spec rule in the running app, including the case that must be refused; each new test made to fail once; the diff read for raw values, one-off components and mock leftovers). The Build section gets a `Pre-check:` line.

### Changed

- In the FULL lane, Scout's pre-build research (`5a pre-build, early`) starts together with Check's first design QA instead of after the design gate, so Build can usually start as soon as the design is approved. A design rework doesn't start it again; the rework rule at the first BUILD visit covers what changed. While both run, Scout and Check edit the task file section by section, never as a whole file.
- A design rework retakes only the shots of the screens and states its change list touched (all of them only when a token or shared component changed), with `Shots retaken: <n> of <total>` under the change list.

## 1.2.1 - 2026-11-05

**In a code-first project, Pixel's hand-off reuses the screenshots the team approved instead of shooting every screen again.**

Get it with `aistack update` (or the `Nova 1.2.0 → 1.2.1` row in the app).

### Changed

- Pixel (`tool: code`) names its gate shots the hand-off way (`<screen>-<state>-<platform>-<mode>.jpg`) and, at the hand-off, copies each one whose mock screen hasn't changed since it was taken. Only screens changed after their shot (a rework, a fix asked for at approval) and states the gate didn't show are shot again, and the report says how many were reused and how many shot.
- Build's and Check's shots of the real app are unchanged: they are what proves the build matches the design.

## 1.2.0 - 2026-11-05

**In a code-first project, Build starts each screen from Pixel's approved mock-up code instead of laying it out again from the spec.**

Get it with `aistack update` (or the `Nova 1.1.2 → 1.2.0` row in the app).

### Changed

- Build (`tool: code`, mock route under `design-preview/<id>/`): after promoting the `<Name>Draft` tokens and components, it moves each approved mock screen's markup into the real screen, then replaces what the mock fakes (sample data, links between mock screens, states the mock didn't show, dev-only imports) and deletes the mock. `spec.md` is still the contract: where the mock and the spec differ, Build builds the spec. Its report says the mock screens were moved over and their sample data replaced.
- Pixel keeps mock screens buildable: the real components and tokens, the layout exactly as approved, and the sample data in one place per screen, so it is plain what Build replaces.
- Check's code review at build QA also flags anything carried over from the mock screens: sample data, a dev-only import or a link to a mock route.
- Figma projects, and code-first projects whose mock-ups are plain HTML in `tasks/<id>/mockups/`, are built from the spec as before.

## 1.1.2 - 2026-11-05

**`/nova up` works on Orca 1.4.250, and Nova now always opens in a new tab: the chat you ran it from is never closed.**

Get it with `aistack update` (or the `Nova 1.1.1 → 1.1.2` row in the app).

### Fixed

- On Orca 1.4.250, `/nova up` passed its check and then stopped with "Orca wouldn't start the crew's run.": Orca now names the new run `runId`, not `id`. Both are read, and when Orca does refuse, the message says why.

### Changed

- From any Claude chat, `/nova up` opens Nova in a new tab named Nova and brings it to the front. It no longer types `/exit` into the chat and waits for it to quit, which is what failed in the earlier fixes. From a plain shell in an Orca tab, that shell still turns into Nova.
- The Orca version note is gone on 1.4.250, the release the crew is now tested on.

### Removed

- `tabs.zsh relaunch` and the `log/relaunch` and `log/relaunch.log` files it used (a leftover `log/relaunch` is deleted).

## 1.1.1 - 2026-11-05

**`/nova up` starts Nova again from a chat that `/exit` can't close: Nova opens in a tab of its own instead.**

Get it with `aistack update` (or the `Nova 1.1.0 → 1.1.1` row in the app).

### Fixed

- From a background session (one opened from Claude Code's agent view, or `claude --bg`), `/nova up` waited on Claude's daemon to quit after typing `/exit`, which it never does, and ended with "Claude … didn't quit; Nova not started". It now sees that the chat runs in the daemon and opens Nova in a new Orca tab named Nova; the chat stays as it is.
- From an Orca chat (Orca's Chat surface, which has no terminal tab), `/nova up` stopped with "--here needs to run inside an Orca terminal tab". It opens Nova a tab of its own too.
- A plain Claude tab still becomes Nova as before, with Orca's `orca-agent-view` plugin or without it.

## 1.1.0 - 2026-11-05

**Build and Nano write the smallest complete change with ponytail, Check reviews the diff with ponytail-review, and Finish lists every deliberate shortcut.**

Get it with `aistack update` (or the `Nova 1.0.0 → 1.1.0` row in the app); adding or updating Nova adds the three ponytail skills too.

### Added

- `needs:` now brings `ponytail`, `ponytail-review` and `ponytail-debt`, copies of [dietrichgebert/ponytail](https://github.com/dietrichgebert/ponytail)'s skills kept in step with upstream. These are the skills, not the plugin: no always-on hooks and no band.
- Build invokes `ponytail` at level `full` (never `ultra`) on every code change in every lane. It decides how; the hand-off, the Brief, the profile and the project's rules still decide what. The Build section gains `Lean:` (what was skipped or not checked, the risks, and where the rules asked for more) and `Shortcuts:` (each `shortcut: <limit>, <when to upgrade>` comment it left).
- Nano follows `ponytail` the same way, with its closing lines in the Log and its report.
- Check runs `ponytail-review` on the diff at a FULL station-6 pass. Must fix becomes 🔴, Should fix 🟠 and Nice to have 🟡, as ordinary `B-` findings. Shortcuts Build listed count as decisions, not findings.
- At Finish and at a quick job's close, Nova runs `ponytail-debt` on the files the task changed and writes them under `## Shortcuts` in the task file.

### Changed

- Lean starts keep `ponytail` for Build and Nano, `ponytail-review` for Check and `ponytail-debt` for Nova, so a global install reaches the crew too.

## 1.0.0 - 2026-11-05

**The first release of Nova with its own version: the agent, the nova skill and the board as they are in aistack 0.34.0.** From now on a Nova change is a Nova release (`nova-vX.Y.Z`), shown in aistack as `Nova 1.0.0 → 1.1.0`, and no longer bumps aistack itself. The agent (`agents/nova`) and this skill always carry the same version; the board (`tools/nova-board`) is part of it.

Nova's history before 1.0.0 (and that of design-unicorn and studio, its earlier names) is in the stack's root `CHANGELOG.md`, up to aistack 0.33.0.
