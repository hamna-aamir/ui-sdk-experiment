# Nova profile
owner: Hamna Amir
set up: 2026-12-07

## People
team: Hamna Amir
client: none

## Stack
summary: Vite · React · TypeScript · shadcn on Base UI (not built yet)
kind: web
platforms: web
framework: vite-react
language: typescript
package manager: none
docs: https://vite.dev/guide/, https://react.dev/reference/react, https://ui.shadcn.com/docs, https://base-ui.com/react/overview
ui kit: shadcn
ui base: base

## Commands
dev: none
lint: none
typecheck: none
test: none
build: none

## Folders
screens: none
features: none
ui components: none
theme: none
off limits: none

## Design
tool: code
figma file: none
design system: none yet
target device: desktop 1440 and phone 390

## Way of working
approval gates: design
git: commit
models: quality
shots: none
build jobs: three
skills scope: project
dispatch: orca
hosting: none
usage limits: warn 60, stop 80
<!-- approval gates: design = a teammate approves each design before it is built. Team review of the
     finished work (station 8) and the client's approval (station 10, unless client: none) always run.
     figma budget (tool: figma): the seat's reads through the official Figma server in a rolling 24 hours and per
     minute (figwright, the crew's usual path, has no limit); the hook warns past warn, refuses at stop (the rest is
     kept for people) and Nova starts no official-path Figma job with fewer than floor left; a crew job asks Nova
     before more than job official calls.
     ui kit: the component kit, and for web plus phones one set of tokens on both: agents/nova/references/ui-kit.md.
     ui base: the primitives under shadcn's web components (the same file); none without shadcn.
     usage limits: the share of the Vercel and Supabase plans at which Nova warns and stops (agents/nova/references/services.md).
     shots: how Build and Check prove a screen. full = a picture of every state; one = one picture per
     changed screen, the rest checked as text (the page's structure, exact values, faults); none = text only.
     Pixel's design pictures are taken in every mode. No line means full.
     build jobs: three = a build runs as three short jobs (code and tests, screenshots, checks and report);
     one = a single job does all three (a trial: compare the two with /nova stats). No line means three.
     keep <member>: the crew starts lean (only what each member uses). Each name brings one of yours back for that
     member: `connectors` (your claude.ai connectors; Nova always has them), a plugin you installed, an MCP server
     from your own config or a global skill. One line per member, e.g. `keep pixel: connectors, higgsfield`.
     Delete the line when nothing is kept. It applies to sessions started after the change.
     hosting: set by /nova init when the board is deployed; its secret lives in log/hosting.json (gitignored).
     Written by /nova init. Re-run it to change an answer; the crew reads this file and never edits it. -->
