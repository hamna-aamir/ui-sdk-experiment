# Nova profile
owner: <git user.name>
approver: <optional: the one teammate who approves at team review; when set, only they may, their own requests included>
set up: <YYYY-MM-DD>

## People
team: <owner first, then every teammate, comma-separated: Munawar, Asif>
client: <the client's name or company, or none>

## Stack
summary: <one line, e.g. "Expo SDK 54 · React Native 0.81 · TypeScript · Expo Router">
kind: <mobile | web | desktop | backend | other>
platforms: <ios, android | web | ...>
framework: <expo | react-native | next | astro | vite-react | flutter | swift | other>
language: <typescript | ...>
package manager: <npm | pnpm | yarn | bun | ...>
docs: <versioned docs URL(s) Scout should prefer>
ui kit: <shadcn + react-native-reusables | shadcn | react-native-reusables | native | other: <name> | none>
ui base: <ui-sdk | base | radix | aria | none>

## Commands
dev: <cmd or none>
lint: <cmd or none>
typecheck: <cmd or none>
test: <cmd or none>
build: <cmd or none>

## Folders
screens: <e.g. src/app/>
features: <...>
ui components: <...>
theme: <...>
off limits: <paths Pixel never touches; Build only with a reason>

## Design
tool: <figma | code>
figma file: <url or none>
design system: <where tokens/components live in code, or the Figma page>
target device: <e.g. iPhone 16 Pro 402x874, or desktop 1440>
figma budget: 200/day · 10/min · warn 150 · stop 190 · floor 40 · job 10

## Way of working
approval gates: <design | none>
git: <none | commit | commit-push>
models: <quality | balanced | economy>
shots: <full | one | none>
build jobs: three
skills scope: <global | project>
dispatch: <orca | subagents>
hosting: <the hosted board's URL, or none>
usage limits: warn 60, stop 80
keep nova: <optional, one line per member: plugins, MCP servers, global skills or connectors it starts with>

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
