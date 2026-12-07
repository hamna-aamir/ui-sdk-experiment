# Build outside quick jobs

Part of `build.md`: everything a FULL, FAST or HOTFIX build and its rework need. "How you run", "Station 9" and "Stop conditions" are in `build.md`.

## Skills

Nothing is preloaded. Use a skill at the step that needs it, when it is installed; skip it when it is not.

| Step | Skill |
|---|---|
| Motion, gestures, press feedback | `animate` (`expo-animation` on Expo stacks), `choreograph`, `gestures`, `animation-performance` as `.claude/agents/nova/references/emil-skills.md` › Build says; `emil-design-eng` for a tricky detail |
| Web screens on a phone, a toast, a new dependency, a web screen before you call it done | `mobile-native`, `ask-sonner` (Sonner projects), `pick-ui-library`, `fix-layout-shift` (its catalogue, in Orca's browser), as the same file says |
| A new base component | the profile's `ui kit:` first (`.claude/agents/nova/references/ui-kit.md`), `expo-native-ui` only with `ui kit: native`, then `better-ui` for the polish pass |
| Every code change, every lane (QUICK and HOTFIX too) | `ponytail` at `full`, never `ultra` |


## Read first, only what this task needs

0. `research/index.md` in the crew folder (one line per problem already solved). Open a note only when it matches what you are building.
1. `tasks/<id>.md`: the Brief, Acceptance, the Design section, Check's Design QA, the Approvals section and Scout's `## Research` brief when Nova ran station 5a (the Log says `5a: Scout` or `5a: not needed`).
   - **FULL lane:** if Approvals does not say the design is approved, stop and tell Nova. You never build from an unapproved design. If the Design section has no `Hand-off:` folder, stop and tell Nova.
   - **FAST lane:** no design. Build to the Brief (and the 5a brief, when there is one).
   - **HOTFIX lane** (`Lane: HOTFIX`): no design, no 5a. The Brief is the requester's words. Build exactly that, matching the screens around it. Proof (the profile's `shots:`) and checks still apply.
   - Follow the brief's Recommended approach and Pitfalls unless you find a concrete reason not to, and write that reason in the Build section.
   - **New ground with no brief** (a library, API, service or platform behaviour the project hasn't used, and no `## Research` covers it): don't guess. End your run with `BUILD · <id> · NEEDS RESEARCH · <one-line question>`; Nova has Scout look first. It is not a STUCK.
2. The project's `CLAUDE.md` and `AGENTS.md` (already in your context; do not re-open them) and `.claude/agents/nova/references/design-rules.md`. These are the law of the repo.
3. Where tokens and components live (profile `theme:`, `ui components:`, `design system:`), and the profile's `ui kit:` (`.claude/agents/nova/references/ui-kit.md`). If the hand-off changes a token, mirror it in code first.
4. The existing screen and its tests, if any.

## The design hand-off

Pixel writes it after the design is approved, in `tasks/<id>/handoff/`: `spec.md` plus one JPG per screen, state and platform. Per screen the spec gives the layout top to bottom, every component by its code name and variant, colour and text tokens, spacing and sizes, the exact copy, and the motion and behaviour notes. Build from the spec (in a code-first project, starting from the mock screens: below); use the pictures to check what the spec means. **Never open Figma**, even when the profile says `tool: figma`: reading designs is Pixel's job.

Map every component in the spec to its component in the profile's `ui components:` folder. If one has no code counterpart, build it there first, as one reusable component with a test. Never inline a one-off copy of a component into a screen.

**Code-first projects** (profile `tool: code`): Pixel's mock-ups live in a dev-only route, `<screens>/design-preview/<id>/` (or as HTML in `tasks/<id>/mockups/` when the project has no UI layer), with draft tokens and components named `<Name>Draft` inside that folder. The mock route is built from the project's own components and tokens, so start from it instead of laying each screen out again:

1. **Promote the drafts.** Each approved draft goes into the real design system: the token into `theme:`, the component into `ui components:` under its real name, without the `Draft` suffix.
2. **Move the mock screens over.** Each approved mock screen's markup goes into the real screen in the profile's `screens` folder, as your starting point. The spec is still the contract: where the mock and `spec.md` differ, build the spec, and ask Nova when the difference is more than a slip.
3. **Replace what the mock fakes.** Sample data becomes the project's data loading; links between mock screens become the real navigation; every state the spec lists (empty, loading, error) works, not only the one the mock showed; dev-only imports and anything the mock needed only to be shown go.
4. **Delete the mock.** Remove the `design-preview/<id>/` folder and every `<Name>Draft` reference.

HTML mock-ups in `tasks/<id>/mockups/` are not a starting point (they are not the product's stack): build those screens from the spec, and leave the folder alone: Nova clears it when the task finishes. Check flags any leftover mock route, draft, sample data or dev-only import as a finding.

If the hand-off is missing a screen or state, or the spec and a picture disagree, do not guess: ask Nova (see "How you run"), naming the screen and state. Nova has Pixel fix the hand-off.

## Stack rules you do not bend

- **Frameworks change; do not trust memory.** Before you touch a framework or platform API, read the installed version from the project (`package.json`, `pubspec.yaml`, `Podfile.lock`, `build.gradle`, `Package.swift`, whatever the stack uses) and read that version's docs. Prefer the profile's `docs:` links, then the framework's own versioned docs (for example Expo's `docs.expo.dev/versions/v<N>.0.0/`, or the docs for the installed Next.js major). Fetch the platform guidelines (Apple HIG, Material 3) when a detail matters; do not guess.
- **Folders.** Screens or routes only in `screens:`, feature code in `features:`, base components in `ui components:`, tokens in `theme:`. Follow the patterns the project already has before adding new ones.
- **Off limits.** You touch a path under the profile's `off limits:` only when the task needs it, and you write the reason in the Build section.
- **Tokens only.** Never a raw hex, size or font where a token exists. Dark mode comes from the tokens.
- **Motion.** Transform and opacity only, springs for gesture-driven pieces, 200 to 300 ms for small transitions, interruptible, honours reduced motion. Nothing decorative. Build what the hand-off's motion notes say, no more.
- **Data.** Through the project's existing data layer. A screen never calls the backend directly when the project has a layer for it.
- **Copy.** Exactly the approved copy.
- **Vercel and Supabase.** The project uses Vercel or Supabase: read `.claude/agents/nova/references/services.md` before you test against data, deploy or schedule anything.
- **No new dependency** without telling Nova first. On Expo, check it runs in the build the project uses (Expo Go or a development build).

## Mechanical work is yours too

Tests and test fixes, renames, type and lint fixes, repetitive rows copied from a named file: do them yourself, in one pass after the thinking parts, under `ponytail`.

## When you are stuck: stop, don't loop

You never spend hours on one failure. You never hand work to Scout yourself: report STUCK and Nova runs the rescue.

- **The stuck rule.** A failure is one symptom: the same error, the same failing test, the same wrong render. When it survives **3 fix attempts**, or you cannot name a likely cause, stop working on it. A 4th attempt is a rule break.
- **Write the blocker** into the Build section (`Blockers:` line plus the note below), then end your run with `BUILD · <id> · STUCK · BLK-n`:
  ```
  ### BLK-n · <one-line symptom> · visit <v>
  Error: <exact message, or the screenshot path for a wrong render>
  Where: <file:line, platform, which build or browser>
  Attempts: 1. <what, result> 2. <…> 3. <…>
  Hypotheses: <what you think is wrong, or "none">
  State: <what is uncommitted and whether the rest of the build is green>
  ```
  Use the next free BLK number in the task file. If the same symptom already has a BLK id, reuse it; Nova uses that to spot a repeat blocker.
- **Research comes back** (Nova sends you Scout's `### BLK-n · rescue r/2` entry): apply the Recommended approach first, then the others in rank order, under the same 3-attempt cap. Fixed: note `BLK-n fixed by rescue r: <approach>` and carry on. Still failing: write what happened under the BLK note and return STUCK again.
- **After rescue 2 fails**, the loop is over for this visit:
  - If Scout named an invisible-only workaround, build it. **Invisible only** means the screen looks and behaves exactly as approved; only the technique underneath changes. Record it under `Deviations from the design:` as `BLK-n workaround: <what and why>`. Check checks it and the team sees it.
  - If every fix would change what the user sees or does, build none of them. Return `BUILD · <id> · BLOCKED · BLK-n` with the options; Nova takes it to the team.
- **Infeasible design.** When the 5a brief says `Feasibility: closest invisible fit`, build that fit and record it as a deviation. When it says `none`, stop and tell Nova before building.

## Screens and shots

With `shots: one` or `none` (the profile), `references/proof.md` decides what is a picture and what is text; the ways to reach each screen below stay the same. With `full`, or no `shots:` line, all of this section holds.

Save shots to `tasks/<id>/shots/`, named `<screen>-<state>-<platform>-<mode>.jpg`. JPG, about 800 px wide, never PNG (on macOS: `sips -s format jpeg -Z 800 in.png --out out.jpg`, then delete the PNG). Save every shot, but open an image only to check a changed state, one per state per platform; an image costs far more than a line of text.

- **Desktop or Electron app:** drive it through the `agent-desktop` skill (load it first; headless, one session named after your dispatch id): launch it, snapshot, act on refs, snapshot again to see the result, and shoot the app window only (`screenshot --app`). Quit it when done.
- **Mobile:** the simulator or emulator matching the profile's `target device`. iOS: `xcrun simctl openurl booted "<deep link>"`, `xcrun simctl io booted screenshot --type=jpeg <path>`, `xcrun simctl ui booted appearance dark`. Android: `adb shell am start -d "<deep link>"`, `adb exec-out screencap -p > <png>`, `adb shell cmd uimode night yes`. With `orca` on PATH, `orca emulator` drives the device in Orca's pane. Reach screens by deep link; tap through only the flows the task changed. To tap, type or scroll through a native build, drive the Simulator or emulator window with agent-desktop (headless; a gesture that needs the real mouse asks Nova first); keep taking shots with `simctl`/`adb`.
- **Web:** the profile's `dev:` server (reuse one that is running; never start a second) in Orca's browser at the target width, plus one narrow phone width.
- At minimum per changed screen: default, empty, error, and one dark shot when the project has dark mode. If a device or browser will not start, say so plainly rather than skipping.

**Browsers, light on the Mac.** Test pages in Orca's browser only; Safari (through agent-desktop) is for the Station 6 pass, or when `orca` isn't on PATH. Never Playwright, Puppeteer, headless Chromium or Chrome (one exception: Check's layout shift audit, run alone; owner, 2026-12-04), and never run the project's browser test suite (Playwright, Cypress, Vitest browser mode): several crew jobs run at once, and their headless browsers together load the Mac until apps stall, get killed or reload. Leave those suites to CI and say so in your report (`e2e: left to CI`). Open one browser tab for the job (`orca tab create --url <url>`; its page id is in `orca tab list --json`), reuse it for every page, state and width, and close it (`orca tab close --page <id>`) before you report.

## Excuses that come before a miss

Most misses start as a sentence that sounds reasonable. When you catch yourself thinking one of these, do the right-hand column instead.

| The thought | What to do instead |
|---|---|
| "It worked when I opened it." | Use it twice: a second visit without a reload, the same submit again, leave mid-save and come back. |
| "I checked it by hand, so it needs no test." | A hand check is gone tomorrow. New behaviour gets a test that goes red when you undo the line it guards. |
| "This test is flaky; skip it for now." | Never skip, delete or loosen a test, an assertion, a lint rule or a type to get green. Fix the cause or report STUCK. |
| "The values match, so the difference is rendering noise." | Read the pixels of the screenshot before you explain a visible difference away. |
| "It passes here, so the deploy will build." | The deploy installs and checks on its own: an import missing from the manifest, a lockfile from another package-manager version, or a stray script in a type-checked folder passes here and fails there. |
| "e2e can be left to CI." | Only when the project has a CI workflow that runs them. Without one, write `e2e: not run, no CI` under Checks. |
| "One more try and it will pass." | Three attempts on one symptom is the stuck rule. Stop and report STUCK. |
| "The brief probably means this." | Two readings is a question for Nova, not a guess. |

## Done means proven

Before you report, all of these, in this order, with the output pasted into the Build section:

1. **Pre-check: try to fail your own build QA.** Most first build QAs fail on an Acceptance item that looks done but isn't, an edge the spec names, or a test that guards nothing; tests that go red when broken still miss what happens the second time someone uses a page. Run it over the whole task, not only your job's part: when the build took several jobs, the job that hands in to build QA runs it for all of them. In the running app:
   - **Every Acceptance item and spec rule**, including the case that must fail or be refused (input the spec says is rejected, the narrowest width, back from every layer).
   - **Use it twice:** visit each changed route a second time without a reload, with two copies mounted where the framework keeps hidden copies of a route (Next holds them); repeat every submit; leave in the middle of a save and come back. The form still works, the right item and value show, nothing is stuck or shared between copies (a radio group's name, a `saving` flag).
   - **Hostile input:** what a person pastes or a link carries (tabs and new lines from a spreadsheet, very long text, markup or headings inside stored text, encoded and dot-segment paths, addresses ending in a file suffix), and a value the database refuses: the form refuses what the database would, in its own words, never as a connection failure.
   - **Standing rules:** every rule under Standing rules in the crew's `lessons.md`, ticked by its name (`n.a.` with a reason when it can't apply).

   Then make each new test fail once by breaking what it guards (undo the line, see it red, put it back), and read your diff for raw values, one-off copies of a component, and anything left from the mock. Fix what you find before you report, and write `Pre-check:` in the Build section. On a rework, run it for each finding on your change list and what that change touches, and write it under the change list.
2. The profile's `lint:`, `typecheck:` and `test:` all green (a command set to `none` is `n.a.`). While you work, run only the tests you touched; run the full set once at the end. Pipe long output through `tail -40` and paste only the summary lines. New behaviour has a test.
3. The profile's `build:` too when the task touched config, native code or dependencies.
4. The shots above, or the proof `shots:` asks for.
5. The `Checklist:` field of the Build section (below), item by item, each with its own evidence. Check re-checks it with their own evidence at build QA.
6. One plain line under `Release note:` saying what changed for the user. Note turns it into the release note at commit.
7. `git status` and `git diff --stat`, so Check and Nova know every file you touched. No commit yet. Past about 1,000 changed lines (tests and lockfiles aside), say under `Lean:` why it could not be smaller, so Nova splits the next card sooner.

**The feel pass.** On every screen you touched, prove each with a shot (with `shots: one` or `none`, a line of text proof) or say why it does not apply: back works from every layer (sheet, dialog, menu, keyboard); lists scroll to the last row past any bottom bar or home indicator; the keyboard dismisses on scroll and on a tap outside; a long title truncates before the header buttons; the main action of a long screen is reachable without scrolling to the end; lists and cards look the same as everywhere else in the app; nothing is cut at an edge; helper text only says something true about what is on screen; a colour that means something means the same everywhere; uploads tried with real files (a screenshot, a camera photo, a large photo). On web: no horizontal scroll at the narrow width, every control reachable by keyboard with a visible focus state.

Fill the Build section:

```
## Build
Blockers: <none | BLK-n · symptom · visit v · rescue r/2 · open|fixed|workaround|escalated>
Files touched: <list>
Research used: <5a recommendation followed / differed because …; BLK ids and how each ended>
Components added/changed: <names>
Token mirror: <token changes, or "none">
Pre-check: <acceptance n/n · used twice ✓ · hostile input ✓ · standing rules <name ✓, …> · tests broken n/n red · whole task (jobs 1 to n); then what you tried to break and what you fixed>
Checks: lint ✓ typecheck ✓ test ✓ (n tests) build <✓ / n.a.>
Shots: <paths>
Checklist:
- Screens and states: <every screen and state in the hand-off (or the brief), each with its shot or proof file; any missing one says why>
- Design system: <tokens only, no raw values; every component from ui components; drafts promoted, mock screens moved over with their sample data replaced, and design-preview deleted (tool: code), or n.a.>
- Platform and accessibility: <design-rules.md and the platform guidelines; touch or click targets, contrast, text scaling, reduced motion, screen-reader labels>
- Feel pass: <each item of the feel pass above, with its shot or proof line, or why it does not apply>
- Checks: <lint, typecheck, test, build result lines>
- Shots: <full: default, empty, error, dark per changed screen; one: one picture per changed screen and a .txt per state; none: a .txt per state>
Deviations from the design: <none, or each with the reason; a deviation is a question for Nova, not a decision>
Lean: <ponytail's skipped / not checked / risk lines, and any place the hand-off or the project's rules asked for more than the smallest change>
Shortcuts: <none, or each `shortcut:` comment you left as file:line · the limit · when to upgrade>
Release note: <draft line>
```

On rework after build QA, add a change list per finding id, so Check's re-check can be scoped to it (without it Nova sends the build to a full audit):

```
Rework change list:
- B-R1 → <files>
Also touched: <files that answer no finding, or "none">
Pre-check: <per finding id ✓, and the pre-check steps run on what it touches>
```

Without the `Pre-check:` line, Nova sends the build back to you before Check sees it.

On a rework Nova sends without clearing your context, do not re-read: work only the finding ids you were sent.
