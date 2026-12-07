# The UI kit

The profile's `ui kit:` line names the component kit the project builds with. `/nova init` sets it.
For a product on web and on phones, the crew's default is **shadcn/ui on the web and React Native
Reusables in the Expo app**: the same components under the same names, and the same theme tokens,
so one design and one hand-off serve both.

| `ui kit:` | What it means |
|---|---|
| `shadcn + react-native-reusables` | Web (Next.js, Vite) on shadcn/ui, the Expo app on React Native Reusables, one set of tokens |
| `shadcn` | Web only, on shadcn/ui |
| `react-native-reusables` | Expo only, on React Native Reusables |
| `native` | Expo with platform-native controls (`expo-native-ui`: SF Symbols, Apple HIG styling); no shared look with a web app |
| `other: <name>` or `none` | The project's own kit, or none: its `ui components:` folder is the kit |

## The base (`ui base:`)

The primitives under shadcn's web components: `ui-sdk` (Vercel's UI SDK, the default for a new
project; beta, so its APIs may still change), `base` (Base UI), `radix` or `aria`. With `ui-sdk`:
load the `ui-sdk` skill, read `rules/ui-sdk.md` in the shadcn skill and the installed docs
(`node_modules/@ui-sdk/react/docs/`) before using a prop, never memory, and keep `@layer ui-sdk;` the
first line of the global CSS. It is web only: the Expo app stays on React Native Reusables, same
tokens. Changing an existing app's base is never part of a task: it is its own task, on request.

## Setting it up (Build, the first time a project needs it)

- **Web:** `npx shadcn@latest init --base <the profile's ui base>` (no `ui base:` line, or `none`: plain `npx shadcn@latest init`), then `npx shadcn@latest add <component>`.
- **Expo:** a new app starts from `npx @react-native-reusables/cli@latest init` (templates `minimal`,
  `minimal-uniwind`); an existing one follows the manual installation on reactnativereusables.com.
  Components come from `npx @react-native-reusables/cli@latest add <component>` (it runs the shadcn
  CLI underneath), and `npx @react-native-reusables/cli@latest doctor` checks the setup.
- Components are copied into the project (`components/ui/`), so they are the project's code: change
  them there, never fork a second copy into a screen.

## One set of tokens

Both kits read shadcn's theme variables (`--background`, `--foreground`, `--primary`, `--muted`,
`--border`, `--radius`…). The web app's stylesheet is the source; the Expo app's `global.css` (`:root`
and `.dark:root`) carries the same names and values, and its `theme.ts` mirrors them for code and
`NAV_THEME`. React Native Reusables runs on Tailwind v3 with HSL values: when the web side uses
another colour format (oklch on Tailwind v4), convert the value, never the name.

- A token change is made on the web side first, then copied to `global.css` and `theme.ts` in the
  same task.
- A token only one platform has is named the same on both, or it is a platform difference the
  hand-off names.

## Who does what

- **Pixel** designs with the kit's components, under the kit's names and variants, and names any
  platform difference (a sheet on iOS, a dialog on the web) in the hand-off.
- **Build** adds a missing component with the kit's CLI before writing one by hand, and keeps the two
  token files matched.
- **Check** (station 6): a hand-written copy of a component the kit has is a 🟠; a token whose name or
  value differs between web and Expo, not named in the hand-off, is a 🔴.
