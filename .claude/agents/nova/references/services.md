# Vercel and Supabase: spend little

Both plans have monthly limits, and a project that passes one is blocked for the rest of the
month: no deploys, no database, for the whole team. Deploys are rarely what uses a plan up.
Things that keep running do: scheduled jobs, test runs against the live database, loops that call
the live app. So in a project that uses either service:

1. **Never test against the live database.** Tests, spikes and seeds run on a local Supabase or a
   test project the profile or the task names. Live gets only the task's reviewed migration, after
   a dry run, by whoever the profile's `off limits` and the owner's go already allow.
2. **Leave nothing running.** No job installs or leaves a scheduled or background job (launchd,
   cron, a watch loop, a dev or preview server) without the owner's yes in the task file. One the
   product needs is written there with how often it runs and how to pause it; anything else you
   started, you stop before you report.
3. **One deploy per round.** A deploy is anything that makes Vercel build: a CLI deploy, or a push
   to a repo Vercel is connected to, previews included. Station 8's "Where to see it" link or the
   release needs one; "to see if it works" needs none: build and look locally.
4. **Measure locally.** Screenshots, measuring, audits and click-throughs run against the local
   server, never the deployed URL: every page load there is counted.
5. **No open-ended loops.** A script that calls the live app, its API, the database or a paid
   model has a fixed number of calls and stops on the first error.

## Before you deploy or touch the hosted database

Run `node <nova>/engine/quota.mjs check --for deploy` (`<nova>` is the Nova skill folder your prompt names) (or `--for db`) and read its
lines:

- `ok`: carry on.
- `warn` (60% of the plan or more): carry on, and put the line in your report.
- `stop` (80% or more, or the account or project is blocked or paused): don't. Report the line to
  Nova and end the job there.
- `unknown` (not logged in, no access to the team, no network, no numbers): don't guess. Report the line to Nova, who
  asks the person.

Vercel's numbers are the period's usage against the Hobby plan's included amounts. Supabase gives
no usage numbers to scripts, only whether the project is up: its figures are on the dashboard
(Organization › Usage). So when a job would add a lot there (a large seed, an import, file
uploads), say how much to Nova before you run it.
