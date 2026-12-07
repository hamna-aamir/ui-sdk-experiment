# Proof: shots or text

The profile's `shots:` line says how Build and Check prove a screen. No line,
or a placeholder, means `full`. It never changes Pixel's pictures: those are
the design the team approves.

| `shots:` | Pictures Build and Check take | The design is checked by |
|---|---|---|
| `full` | every state: default, empty, error, dark, the narrow width, the feel pass and the back test | the pictures, against the hand-off |
| `one` | one per changed screen: its default state, light, on the main platform | text proof (below), and that one picture for what text can't show |
| `none` | none | text proof only |

In every mode you still run the app and use the change. A picture or a text
read of a screen you never used proves nothing.

## Text proof (`one` and `none`)

For each changed screen and each state the hand-off (or the brief) names,
reach the state in the running app, then save one text file in
`tasks/<id>/shots/`, named as its picture would be with `.txt`:
`<screen>-<state>-<platform>-<mode>.txt`. Cite it by name, like a shot;
Finish deletes the uncited ones. It holds, each part only where it applies:

1. **Structure.** Web: `orca snapshot` of the job's tab. Native and desktop:
   agent-desktop's snapshot (headless). Keep the lines for the changed part of
   the screen, not the whole page. It shows what is there: each element, its
   label and role, the copy, in order.
2. **Values (web).** One `orca eval` that returns, for each element the
   spec.md (or the brief) gives values for, its computed colour, background,
   font size, weight and line height, padding, gap, radius, border and box
   size. One line per element. Dark: switch the page the way the project does
   (its theme toggle, class or attribute) and read the same elements again.
3. **Faults (web).** One `orca eval` that lists, for the changed screen: the
   page wider than the viewport (`documentElement.scrollWidth > innerWidth`);
   text cut or spilling (an element whose `scrollWidth > clientWidth` or
   `scrollHeight > clientHeight` while it clips or ellipsizes); a changed
   element partly outside the viewport, or covered (`elementFromPoint` at its
   centre is neither it nor inside it); a broken image (`complete` and
   `naturalWidth === 0`). A clean screen reads `faults: none`. Text the hand-off truncates on purpose (a long title ending in an ellipsis) is listed as `truncated`, not as a fault. Run it at the
   target width and at the narrow one.

**Native and desktop** have no computed styles to read, so the values are
checked in the code instead: the screen uses the token or component the spec
names for each value.

**Code against the design** (Build before it reports, Check on its own):
with `tool: code`, the real screen against Pixel's mock screen, which Build
started from: the same components, tokens, layout, order and copy, only the
sample data replaced. With `tool: figma`, each value in spec.md appears in the
code as its token. A difference is a deviation, written as one.

**The feel pass and the back test** are proved the same way: one line each,
what you did and what the read showed after (`back from the sheet → snapshot:
Settings list, no dialog`; `scrolled the list to the end → last row's bottom
812, tab bar's top 820`).

## What only a picture shows

Some faults only show in a picture: an overlap the faults read missed, an
empty band under a bar, a cramped sheet, how a font renders, anything that
looks wrong while every value is right.

- `one`: look at the screen's one picture for these, once.
- `none`: they go unchecked. Say so once: Build under `Lean:`, Check under
  `Unverified:` as `shots: none · visual-only items not checked`. That line is
  not a finding and does not make a verdict NOT VERIFIED.

## Where each mode changes the rules

- **Quick jobs.** `Verified: yes · <what you did> → <what happened> · <proof>`,
  where the proof is the shot (`full`, `one`) or the `.txt` (`none`), read
  after the action, so it shows the result. Nova checks that file instead of
  opening a picture.
- **The Safari pass** (Station 6 · BROWSERS) is about how WebKit draws, which
  text can't show. `full` and `one`: one Safari shot per changed page, as
  written. `none`: skipped, and the Build QA section says
  `Browsers: skipped (shots: none)`.
- **Check's own evidence** is text too (a snapshot or values line, file:line).
  With `one`, take a picture only when a finding can't be shown any other way,
  one per finding.
- **Team review and the board** show only the pictures there are. With `none`,
  a reviewer looks at the running app or the `Where to see it` links.
