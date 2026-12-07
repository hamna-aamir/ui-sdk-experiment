# Stack skills

The skills `/nova init` installs for the crew. Take the core set, then
every row whose condition matches the profile. Members use a skill when it is
there and skip it when it is not.

## Core (always)

| Name | Who leans on it |
|---|---|
| `grilling` | Nova, at intake |
| `impeccable` | Pixel; Check (audit, critique) |
| `frontend-design` | Pixel, while the project has no `DESIGN.md` |
| `better-ui` | Pixel, Check, Build |
| `emil-design-eng` | Pixel, Build (motion) |
| The rest of Emil Kowalski's general skills: `pick-ui-library`, `prototype`, `animate`, `choreograph`, `apple-design`, `gestures`, `animation-performance`, `break-ui`, `review-animations`, `improve-animations`, `learn-taste` | Pixel, Build, Check, Scout, Nova: who uses which, and when, is `.claude/agents/nova/references/emil-skills.md` |
| `agent-desktop` | Check (native apps, simulators, the browser pass), Build, Pixel (Figma desktop), Nova (chores). Comes with Nova (`needs:`); its CLI installs at the tested version (below) |

## By stack

| When the profile says | Add |
|---|---|
| `kind: web` and the work is marketing or landing pages | `design-taste-frontend` |
| `framework: expo` or `react-native` | `expo-animation` |
| `framework: expo` or `react-native`, and `ui kit: native` | `expo-native-ui` (its native look would fight a shared shadcn one) |
| `kind: web` (any web app or site) | `mobile-native`, `fix-layout-shift` |
| `package.json` lists `sonner` | `ask-sonner` |
| `ui base: ui-sdk` | `ui-sdk` (Vercel's skill for UI SDK) |

## By design tool

| When the profile says | Add |
|---|---|
| `tool: figma` | `figma` |

## Notes

- `impeccable`, `frontend-design` and `figma` are Claude Code plugins on the
  shelf, not skill folders. `aistack` installs them the same way; with
  `--global` they go in at user scope.
- `time-tracker` and the `nova` skill come with the Nova agent already.
  Don't list them here.
- Before installing, drop every name `aistack list --names` doesn't show
  (it prints `skills/<name>` and `plugins/<name>`, then group names such as
  `emil`). Install Emil's skills by name as above, not as the group, so a
  project gets only the ones its stack uses.
- When the shelf gains skills for other stacks (Flutter, Swift, Next.js...),
  add a row here.
