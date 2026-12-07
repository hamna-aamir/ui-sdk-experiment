---
name: agent-desktop
description: Drive native desktop apps (Electron and native apps, the iOS Simulator and Android Emulator, Figma desktop, a real Chrome or Safari for a cross-browser pass) through the agent-desktop CLI, headless, at the version the stack tested.
version: 1.0.0
---

# agent-desktop

[agent-desktop](https://github.com/vercel-labs/agent-desktop) reads a desktop app's accessibility
tree and acts on it: `snapshot` gives a ref for every element, an action takes a ref, and a fresh
snapshot checks what happened. It has no model inside; the loop runs in you. It is for **native
windows**: desktop and Electron apps, the iOS Simulator and Android Emulator, Figma desktop, a
real browser window. Web pages are tested in Orca's browser; a real browser through agent-desktop
is only for a cross-browser pass that someone asked for (in Nova: Check's pass before team review).

## First, every session

1. `zsh <this skill>/scripts/ensure.zsh`. It prints one line and exits 1 when agent-desktop can't
   be used here:
   - `ok …` or `newer …`: carry on.
   - `missing` or `behind`: tell the person the command on that line (`npm i -g agent-desktop@<v>`),
     or run `zsh <this skill>/scripts/ensure.zsh --install` when they said yes. Never update it
     past the tested version on your own.
   - `no-permission`: macOS hasn't given the app you run in (Orca, a terminal) Accessibility.
     Tell the person to run `agent-desktop permissions --guide`; never grant it yourself.

   Until it says `ok` or `newer`, mark every step that needed it `not verified: agent-desktop not
   ready` and carry on with the rest.
2. Load the guides that ship with the binary, which match its version, and follow them:
   `agent-desktop skills get desktop` and `agent-desktop skills get platform`. For flags,
   `agent-desktop <command> --help`. This skill doesn't repeat them.

## House rules

- **Headless.** Never pass `--headed` (it moves the real pointer, types on the real keyboard and
  takes focus from whoever is at the Mac) unless a person said yes to it for this piece of work.
  Then turn the cursor overlay on (`session start --cursor`) so they can see it. A step that
  can't run headless without that yes is marked `not verified: needs headed input`. Never switch
  to headed to get past a headless failure.
- **One session per job.** `export AGENT_DESKTOP_SESSION=$(agent-desktop session start --name
  <job or task id> | sed -n 's/.*"session_id":"\([^"]*\)".*/\1/p')` before the first command, and
  `agent-desktop session end` when you are done. When `AGENT_DESKTOP_HOME` is set (Nova sets it to
  the project's gitignored `project-management/nova/log/desktop`), sessions stay in the project.
- **App windows only.** Capture with `agent-desktop screenshot --app "<the app>" <file>`: the app
  under test, the Simulator, Figma, the browser you were asked to use. Never `--screen` (the whole
  display shows mail, chats and anything else that is open), never `--screenshots` tracing (it
  keeps unredacted pictures of every step), never `--debug --screenshot`, and never write
  clipboard contents to a file.
- **Evidence goes where the work lives.** A screenshot worth keeping is a JPG about 800 px wide in
  the task's folder, cited by name where it is used (on macOS: `sips -s format jpeg -Z 800 a.png
  --out a.jpg`, then delete the PNG). Anything not cited may be deleted when the task closes.
- **Leave the desktop as you found it.** Quit what you launched; don't touch apps that aren't part
  of the work (Mail, Messages, other browser profiles, password managers). Never type a password
  or grant a permission in a system dialog.
- **Retry** an action only when its `disposition.retry` is `safe`. Otherwise read the live state
  first; a repeat can click or submit twice.

## Simulators

The iOS Simulator and the Android Emulator are windows like any other: snapshot the `Simulator`
app (or the emulator's window) and act on its refs to tap, type and navigate. Keep taking their
screenshots with `xcrun simctl io booted screenshot --type=jpeg` and `adb exec-out screencap -p`:
those are the device's own pixels, without the window frame.
