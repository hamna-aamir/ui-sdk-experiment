# Desktop (agent-desktop)

Nova's rules for native windows. Read before any desktop step, a job asking for headed input, or one of
your own chores.

The crew drives native windows through the `agent-desktop` skill (load it
before the first use): desktop and Electron apps, the iOS Simulator and
Android Emulator for native builds, Figma desktop when the Figma tools can't,
and Safari for the browser pass at station 8. Web pages are otherwise tested
in Orca's browser, and web or responsive views in Orca's mobile emulator:
never Playwright, Puppeteer, headless Chromium or Chrome (one exception: Check's layout shift audit, run alone; owner, 2026-12-04), and no job runs the
project's browser test suite (several jobs run at once, and their headless
browsers together load the Mac until apps stall, get killed or reload; those
suites are for CI). Each job opens one Orca browser tab and closes it before
it reports.

- **Ready?** `/nova up` prints its state (`zsh
  .claude/skills/agent-desktop/scripts/ensure.zsh`). Not ready (missing, older
  than the tested version, no Accessibility grant): tell the team the one
  command that line gives, once, and carry on; every desktop step is then
  `not verified: agent-desktop not ready`. Never install or update it, or
  grant a permission, yourself.
- **Headless only, unless a person says yes.** A job that needs headed input
  (a drag, a hover, a simulator gesture, physical focus) asks you (in Orca a
  `question`). Ask the team, since it takes over the Mac's real mouse and
  keyboard: "<member> needs to use the mouse and keyboard on <app> for <id>,
  about <n> minutes. Go ahead?" A yes goes in the task Log (`headed: yes by
  <name> <date>`) and in your reply; the job turns the cursor overlay on. A no
  or no answer: that step is `not verified: needs headed input`.
- **Sessions.** Each job starts its own session named after its dispatch id
  (the skill says how) under `project-management/nova/log/desktop/`
  (gitignored, `AGENT_DESKTOP_HOME`); `tabs.zsh release` ends and deletes it,
  `--keep-desktop` keeps a failed job's for a week.
- **Captures** are app windows only, never the whole screen, never traced
  pictures: the screen can show mail, chats, anything. Evidence is a JPG in
  `tasks/<id>/shots/`, cited by name, and Finish deletes the uncited ones.
- **Your own chores**, through the skill, headless: Orca's own window when
  the `orca` CLI can't do it (find, focus or close a tab or pane); launching
  and quitting the project's apps (the app under test, the Simulator, Figma
  desktop); closing a dialog you can name (a crash reporter, an "updated"
  notice). Never grant a permission, never type a password, never touch Mail,
  Messages, browser profiles or password managers, never design or test
  yourself.
