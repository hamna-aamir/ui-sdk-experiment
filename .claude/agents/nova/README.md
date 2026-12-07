# Nova

A crew of six AI helpers that fixes small, clear changes in minutes and turns every bigger request into a PRD, gets it approved by your team and your client, then designs, builds, checks and commits it, with a Kanban board to follow it all.

## When to Use This Agent

- A small fix (a colour, a shadow, a label, a button that doesn't work) should just be done, and shown working
- A request from a teammate or a client should become a proper PRD before anyone builds it
- You want your team, then your client, to approve plans and finished work
- You want a board that shows who asked for what and where it is
- You want screens designed, checked and built while you do something else

## What This Agent Does

1. **Quick jobs**: a small, clear change to what exists goes straight to Build, who makes it, uses it in the running app, proves the result (a screenshot, or a text read of the page with `shots: none`) and commits it once Nova has seen that proof. No PRD, research, QA or review round; Nova decides, and says so in one line. Several small asks go in one job. When it can't be checked in the app, the card says "Not verified" and what to click; when it turns out bigger, Nova says why and takes it the normal way
2. **PRD first**: every other request becomes a PRD, Draft → Team review → Client → Approved
3. **Cards**: an approved PRD is split into cards on the board, each carrying its requester
4. **Design and build**: Pixel designs, Check reviews, Scout researches, Build codes. In a code-first project Build starts each screen from Pixel's approved mock-up code instead of laying it out again, with Pixel's spec still deciding what gets built
5. **Reviews**: a teammate (never the requester, except on a hotfix) approves the result, then the client does. Build QA that couldn't see an acceptance item working stops at "Not verified" instead of passing with notes
6. **Board**: Backlog, In progress, In review, Client approval, Done, with the full history
7. **A tab per job**: in Orca every job opens in a fresh tab Orca launches for it, named after who works on what (`Pixel · T-012`, `Build · T-014`), where you can watch the member work (scrolling or clicking in it too), and closes when it is done; never a helper agent in Nova's session. A job that won't start is tried once more, and if it still fails Nova asks you
8. **Token care**: Nova and every job start lean (only what each role uses, plus what the profile's `keep` lines add) with the 1-hour prompt cache; Claude Code compacts Nova at 25% of its window, never while it is idle; jobs are one page or one screen size at a time; re-checks run on a lighter model; after two failed checks at one station Nova asks the team instead of sending the work back again; each job's tokens go in its task file
9. **Figma, the hybrid way**: Pixel and Check do the bulk of their Figma work through [figwright](https://github.com/awdr74100/figwright), a plugin you run in Figma desktop with no call limit, and big builds as one script of chained calls. Figma's own server takes a single read (quicker) and what figwright can't do (component keys, image hashes, the file's thumbnail, very big reads), planned as one call. A whole section goes to figwright as one batch, undone or rolled back as one step, and a hand-off's notes go on the frames as Dev Mode annotations and measurements. Each job may make 10 of those before it asks Nova. What they read is saved in the project, so later jobs don't read it again. Pixel lays the file out one way: a cover of 1920 × 1080 (16:9, Figma's thumbnail size) set as the file's thumbnail, and foundations and components as sections running left to right, each opened by an auto-width header, with its sub-groups stacked underneath under headers of their own. When a Figma detail matters, Pixel reads Figma's live docs
10. **Figma budget**: every call to Figma's own server is counted by a hook (200 a day and 10 a minute on a Professional seat, shared with your teammates), including calls made at the same moment. It warns past 150, stops the crew at 190 so you keep the last 10, and holds a Figma job back when fewer than 40 are left. When Figma itself says the seat is out, the crew stops calling it, tests once 2 minutes later and then hourly, and does other work in the meantime
11. **Desktop and real browsers**: through `agent-desktop` the crew drives native and Electron apps, the iOS Simulator and Android Emulator, Figma desktop as a last resort, and Safari for one cross-browser pass before team review; web pages are otherwise tested in Orca's browser only, one tab a job, never Playwright or headless Chromium, which overload the Mac when jobs run at once; headless unless a teammate says yes, app windows only
12. **Screenshots your way**: `/nova init` asks how Build and Check prove each screen: one picture per changed screen with the rest checked as text (the page's structure, its exact colours, sizes and spacing, and faults such as text cut off, a page wider than the screen, a covered button or a broken image), a picture of every state, or text only (fastest; nothing only a picture shows gets checked, and no Safari pass). Pixel's design pictures are taken in every mode. When a task closes, every shot no document cites is deleted; agent-desktop's own sessions stay in the gitignored log and go when the job is released
13. **Lean code**: Build writes the smallest complete change with [ponytail](https://github.com/dietrichgebert/ponytail) (the project's own helpers first, no dependency for a few lines), while the hand-off and your project's rules still decide what gets built. Check reviews the diff with ponytail-review at build QA, and when a task closes Nova lists every `shortcut:` Build left in the code, with its limit and when to upgrade
14. **Fewer rounds**: before they report, Pixel walks the brief, every state, the standing rules and the keyboard the way Check will and uses a code mock as a person would, and Build tries to fail its own build QA: every Acceptance item, each page used twice, pasted and hostile input. Nova sends work back before review when that pre-check is missing or short, and turns lessons that keep coming back into standing rules both pre-checks tick by name, so first reviews pass more often. Scout researches only when a task brings something new to the project (a library, an API, a platform behaviour) or Build asks, and then beside the first design review instead of after it; a design rework retakes only the shots it touched. A review that passed with notes gets no second review job: Nova checks the small rework itself, and Check comes back only after a real fail. `/nova stats` shows the effect
15. **Motion and taste, Emil Kowalski's way**: the crew uses [Emil Kowalski's skills](https://aiforui.dev/skills) station by station. Pixel choreographs motion, Build animates with the right curve, gesture and frame budget (on Expo too), Check blocks motion that fails a strict review and feeds every changed screen worst-case data, and Scout weighs libraries from a curated list. Ask Nova to "audit the animations" and Check proposes cards for motion to add, improve or remove. When a task needed your corrections, Nova offers to write them into `DESIGN.md` as rules the crew follows next time
16. **One UI kit for web and phones**: `/nova init` records the project's kit. For a product on both, it recommends shadcn/ui on the web and [React Native Reusables](https://reactnativereusables.com) in the Expo app: the same components under the same names and one set of theme tokens, so Pixel designs once, Build adds components with the kits' CLIs, and Check flags a token that drifts between the two
17. **A tidy project**: scratch code goes only in `project-management/nova/spikes/`, and when a task is done Nova clears its spikes, mock-ups and proof files (they stay in git). `/nova tidy` does the same for older tasks, after showing you the list
18. **Careful with Vercel and Supabase**: the crew never tests against the live database, leaves nothing running and deploys once per round. Nova reads the account's usage before a deploy or a database job, tells you from 60% of the plan and stops from 80%
19. **No jumping pages**: on the web, Build and Check look for layout shift on every changed screen; ask Nova to "audit layout shift" for a recorded run of the whole app
20. **UI SDK for new web projects**: `/nova init` recommends shadcn on Vercel's [UI SDK](https://ui-sdk.dev) base (beta) for a new web app. Projects that already have a base keep it until you ask for a change

## How to Use

### Basic Usage

**Terminal**, in your project's folder: `aistack add nova`. Then, in any Orca tab, start Claude and type `/nova up`: it checks that Orca can run the crew's jobs, and opens Nova in a new tab. Each job then opens in its own tab. `/nova up claude-aamir` runs the crew on that Claude account instead. Without Orca: `claude --agent nova`.

### Figma Projects

Once per machine, add the figwright plugin to Figma desktop: download the zip from [figwright's latest release](https://github.com/awdr74100/figwright/releases/latest), unzip it, then **Menu → Plugins → Development → Import plugin from manifest…** and pick its `manifest.json`. Whenever the crew works, keep the project's Figma file open and the plugin running (**Plugins → Development → Figwright**; **Run in background** hides it). Nova checks at start-up and tells you when it isn't connected.

### Ask for Something

Tell Nova what you need in your own words, or give it a file (a brief, an email). A question in your message gets answered first; Nova then carries on, or asks what you want next when the answer could change the request (or you only asked). A small, clear change it does at once as a quick job; anything else it writes up as a PRD, asking only what nobody wrote down.

### Approve

Approve in chat when Nova asks, or on the board's team link. Your client gets a link that shows only what they approve.

### A Quick Fix

Just ask: "make the card shadow dark instead of white", "the Save button on Settings does nothing". Nova makes it a quick job and comes back with proof of it working (a screenshot, unless the project chose text only), usually within minutes.

### An Urgent Bigger Fix

`/nova hotfix <change>` is for an urgent bug too big for a quick job: it skips the PRD and the design, and still goes through team review and the client. The teammate who starts a hotfix may approve it themselves at team review, so it does not wait on anyone else.

## Example

**Munawar**: The booking card's shadow is white; make it dark.

**Nova**: ✦ · T-031 · Quick job: dark shadow on the booking card. Fixing it now; you'll see it working.

**Nova**: ✦ · T-031 · Done · the card on /book shows a dark shadow in light and dark mode · a1b2c3d

**Asif**: Patients should be able to reschedule without calling the clinic.

**Nova**: ✦ · R-002 · PRD READY FOR TEAM REVIEW. Requested by: Asif. Open questions: none.

**Munawar**: Approve.

**Nova**: ✦ · R-002 · Client link ready to send to Acme Health.

## Tips

- The person typing is the requester unless they say "for Asif".
- Nobody approves their own request; Nova waits for another teammate. The one exception is a hotfix: whoever started it may approve it at team review.
- Agent and setup problems (a broken tool, a login or permission, an environment fix, how to do the work) never go on the board. Nova settles them or asks whoever is at the keyboard, and keeps a line in `project-management/nova/log/ops.md`.
- Everything lives in files, so closing Claude loses nothing: `/nova resume` picks it up.
- Keep the Figwright plugin running in Figma desktop: without it the crew falls back to Figma's own server for everything, and its daily limit.
- Need Figma's own server past the crew's cap? `FIGMA_BUDGET_OFF=1 claude` lets one session of yours through (still counted). The crew never uses it.
- Two failed checks in a row stop the rework loop: Nova asks whether to accept the work as it is, cut the scope, or allow one more round.
- Run `agent-desktop permissions --guide` once from Orca so the crew can see desktop apps; `/nova up` says when it can't, and those checks are marked not verified until it can.

## Related Use Cases

- `time-tracker` tracks the hours and wraps the crew up when the budget is used
- `ponytail-audit` gives a whole-repo version of the review Check runs on each diff
- `module-docs` turns approved PRDs into the client's module pages
- `feedback-intake` notes can become PRDs

## The Crew

| Helper | What it does |
|---|---|
| Nova | Writes the PRDs, holds every gate, hands out jobs, and is the only one who talks to you |
| Pixel | Designs the screens |
| Check | Checks the design and the build; never fixes anything itself |
| Scout | Finds the best way to build hard parts, and how to get unstuck |
| Build | Builds the approved design, with tests and screenshots, and commits; does quick jobs end to end |
| Note | Writes board notes, release notes and commit messages |

The board and anything the client sees show people (who asked, who approved), never these helpers.

## What Gets Installed

- **When you add it**: the six helpers, the `/nova` commands, `time-tracker` and `agent-desktop` (the skill; `/nova init` offers its CLI at the tested version), and `ponytail`, `ponytail-review` and `ponytail-debt` (from upstream, used by Build, Check and Nova).
- **During `/nova init`**: design skills that fit your stack, Emil Kowalski's among them (`mobile-native` on the web, `expo-animation` on Expo, `ask-sonner` with Sonner); optionally the hosted board on Vercel.
- **In your project**: `project-management/nova/` (profile, tasks, board, lessons; with Figma, the budget hook in `hooks/` and its lines in `.claude/settings.json`, and the saved Figma reads in `figma/` and each task's `figma/` folder) and PRDs in `project-management/requirements/`. With Figma, also figwright: its server in `.mcp.json`, its skills in `.claude/skills/` and `skills-lock.json`.
