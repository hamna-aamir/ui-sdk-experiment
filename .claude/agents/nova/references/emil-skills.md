# Emil Kowalski's skills in the crew

Twenty-one skills from emilkowalski/skills (aiforui.dev/skills), on the aistack shelf as one group
(`aistack add emil`). `/nova init` installs them by stack (`skills/nova/references/stack-skills.md`),
and each member keeps only its own (`lean.mjs`). The crew uses fifteen of them: `ask-emil` (a signpost for people; this file is the crew's map), `write-swift` (the crew builds phones with Expo), `animate-expo`
(Expo's `expo-animation` is the same skill), `animation-vocabulary`, `find-animation-opportunities`
and `remove-animations` (`improve-animations` covers both) stay on the shelf for people. Invoke a skill with the Skill tool at the step
that needs it, once per run; not installed: skip it and say so where the step reports. They never
override the hand-off, the profile, the project's `CLAUDE.md`/`DESIGN.md` or your own file.

## Pixel

| When | Skill |
|---|---|
| Something moves (step 4) | `emil-design-eng`, then `choreograph` when several things move together, `apple-design` for fluid, physical motion on iOS-like surfaces |
| `tool: code`, a piece with real alternatives | `prototype`: two or three variants behind its picker, then pick one and say why |
| The design needs a library the project lacks (a drawer, OTP field, chart) | `pick-ui-library`: name it in the hand-off as a proposal; Build and Nova decide |

## Build

| When | Skill |
|---|---|
| Any motion | `animate` first (whether, which property, curve, duration); `choreograph` for groups; `gestures` for drag, swipe and sheets; `apple-design` when the hand-off asks for it |
| Anything animates | `animation-performance` before you call it done: composite-only properties, no jank at 60 fps |
| Expo or React Native | `expo-animation` (Expo's copy of Emil's `animate-expo`): the decisions, then the Reanimated and Gesture Handler code |
| Web screens on a phone | `mobile-native`: viewport, safe areas, tap highlight, overscroll, input zoom |
| The project uses Sonner | `ask-sonner` for any toast |
| Before you call a web screen done | `fix-layout-shift`, its `CATALOG.md` only: reserve space, size media, match font fallbacks, fixed-width numbers, same-size skeletons. Look for jumps in Orca's browser at 390 and 1440 wide, on load and after the main interactions. Never its script |
| About to add a dependency | `pick-ui-library` first; a new one still needs its note (and Nova's yes when the profile says so) |

## Check

| When | Skill |
|---|---|
| Station 6, the diff has motion | `review-animations` on it: a **block** is a 🔴, each other item a 🟠 or 🟡 as it ranks it, as `B-` findings with its evidence |
| Station 6, every changed screen | `break-ui`: feed it worst-case data (long names, unbroken emails, empty and huge lists, missing fields) in the running app; each break is a 🔴 or 🟠 by what the client would see |
| Station 6, every changed web screen | `fix-layout-shift`, its `CATALOG.md` only: the same look in Orca's browser at 390 and 1440 wide. Each jump is a 🟠, or a 🔴 when it moves something the user is about to press |
| A **layout shift audit** job (Nova's) | `fix-layout-shift` in full, as `check.md` › Layout shift audit says |
| Station 6, motion on a slow path (lists, scroll, large screens) | `animation-performance` for the frame budget |
| A **motion audit** job (Nova's) | `improve-animations`, read only: it covers what should move, what shouldn't and what moves badly. Write its findings in the task file as proposed cards (one line each: what, where, why); its plans become those cards, never subagents you start |

## Scout

| When | Skill |
|---|---|
| Ranking library options | `pick-ui-library`: its curated list is one source among the rest, versions checked |

## Nova

- **Finish, after rework from the team or the client:** run `learn-taste` on what they corrected.
  Show the rules it proposes; write them to the project's `DESIGN.md` (where Pixel, Check and
  Build already read) only after a yes. No lint checks or new skills unless asked.
- **"Audit layout shift" (or the like):** a Check job in the layout-shift-audit mode, run alone.
  Its proposed cards go the normal way too.
- **"Audit the animations" (or the like):** a Check job in the motion-audit mode above. Its
  proposed cards then go the normal way: quick jobs when they fit, else a PRD.
