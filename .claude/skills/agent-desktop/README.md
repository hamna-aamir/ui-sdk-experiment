# Agent Desktop

Lets Claude see and operate desktop apps through the accessibility tree: native and Electron apps, the iOS Simulator and Android Emulator, Figma desktop, a real browser. It runs headless, at the version the stack tested.

## When to Use This Skill

- Testing a desktop or Electron app a project ships
- Tapping through a native mobile build in the iOS Simulator or Android Emulator
- A cross-browser pass in real Chrome or Safari after Orca's browser checks pass
- Opening Figma desktop when the Figma tools can't reach a file
- Quitting or relaunching the app under test between checks

## What This Skill Does

1. **Checks It Is Ready**: The installed CLI against the tested version, and macOS Accessibility
2. **Loads the Binary's Own Guides**: `agent-desktop skills get desktop`, matched to the version
3. **Works Headless**: No real mouse or keyboard unless a person says yes
4. **Keeps One Session per Job**: Started and ended around the work
5. **Captures App Windows Only**: Never the whole screen, never traced pictures
6. **Saves Evidence Small**: JPG at about 800 px in the task's folder

## How to Use

### Basic Usage

In a project that has it:

```
check the settings window of the desktop app with agent-desktop
```

### Add It

```
aistack add agent-desktop
```

`aistack init` asks about it too. The CLI itself installs with `npm i -g agent-desktop@1.1.0`; `aistack update` and the app offer that whenever yours is missing or older than the tested version.

### Check It Is Ready

```
zsh .claude/skills/agent-desktop/scripts/ensure.zsh
```

It prints `ok`, `newer`, `missing`, `behind` or `no-permission`, with the fix.

## Example

```
> tap through sign-up in the simulator and tell me where it breaks
ensure.zsh: ok 1.1.0 1.1.0 · ready
snapshot --app Simulator -i → 14 refs; type email, password; click "Create account"
snapshot again: the "Verify your email" screen never appears; an alert says "Network error"
Saved shots/signup-error-ios-light.jpg (simctl) and noted it in the task.
```

## Tips

- macOS asks once per app for Accessibility: run `agent-desktop permissions --guide` from the app you work in (Orca, a terminal).
- A newer CLI than the tested one is only noted; the stack's maintainer moves the tested version.
- Web pages are tested in Orca's browser; the real browser is for a cross-browser pass only.
- Snapshots and screenshots can show private things on screen: keep them out of public places.

## Related Use Cases

- `nova`: its crew uses this skill for native apps, simulators, Figma desktop and the cross-browser pass
- `product-teardown`: screenshots of a web product, in Orca's browser

## The Tested Version

`TOOL` in this folder names the npm package and the version the stack was tried with. In a checkout of the stack, `aistack upstream agent-desktop` shows a newer release and moves the pin on a yes; members then get it with `aistack update`.
