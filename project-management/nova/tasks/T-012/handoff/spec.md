# Deals table · hand-off spec (FINAL)

Status: final. Design approved by Hamna Amir on 2026-12-08. The images in this folder show every state
(section 10). Where an image and this text disagree, this text wins.

One screen, desktop only, viewport 1440 × 900. Two builds use this spec:

- **plain**: one HTML file, plain HTML, CSS and JavaScript, no libraries.
- **ui-sdk**: one HTML file built with ui-sdk web components; where ui-sdk ships no component, it is built from
  `@ui-sdk/core` behaviours.

Everything here applies to both, except the parts marked **ui-sdk only**. Both pages look the same, pixel for
pixel, in every state, apart from the ui-sdk only parts and the items under "Known differences".

Target browser: Chromium (the Orca browser). Page language: `<html lang="en">`. Numbers and dates are
formatted as US English (`en-US`).

---

## 1. Tokens

Every colour, size, space, radius and text style on the page comes from these. Define them once as CSS custom
properties on `:root` and use the names; no raw value appears anywhere else. That includes white text on filled
buttons, icon strokes and glyphs, and shadows.

### Colour

| Token | Value | Use · contrast |
|---|---|---|
| `--fg` | `#1a1a1a` | text · 17.4:1 on `--surface` |
| `--muted` | `#666666` | secondary text, icons, placeholders · 5.74:1 on `--surface`, 5.49:1 on `--bg` |
| `--fg-disabled` | `#a3a3a3` | text of a disabled Previous/Next · 2.52:1 (inactive controls are exempt from WCAG 1.4.3) |
| `--line` | `#e3e3e3` | table, box and list borders, row dividers |
| `--bg` | `#fafafa` | page; fill of a disabled Previous/Next |
| `--surface` | `#ffffff` | table, fields, buttons, dialogs, menus, panel |
| `--accent` | `#2b59c3` | primary button, current page, checked box, focus ring, highlighted option · `--on-fill` on it 6.33:1; ring 6.33:1 on white |
| `--accent-hover` | `#234bb0` | primary under the pointer · `--on-fill` 7.76:1 |
| `--err` | `#c62828` | error text and edges, Delete text, danger button · 5.62:1 on white |
| `--err-hover` | `#a51f1f` | danger button under the pointer · `--on-fill` 7.46:1 |
| `--on-fill` | `#ffffff` | text and glyphs on any filled control (accent, err, fg fills) |
| `--field-line` | `#8a8a8a` | edges of fields, selects and checkboxes · 3.45:1 on white (WCAG 1.4.11) |
| `--field-line-hover` | `#5c5c5c` | those edges under the pointer |
| `--hover` | `#eceef2` | secondary button under the pointer |
| `--row-hover` | `#f5f7fb` | table row under the pointer · `--fg` 16.2:1, `--muted` 5.35:1 |
| `--row-selected` | `#edf2fc` | selected row · `--fg` 15.5:1, `--muted` 5.11:1, checkbox edge 3.08:1 |
| `--bulk-bg` | `#edf2fc` | selection bar |
| `--scrim` | `rgba(0,0,0,.35)` | behind modal dialogs |
| `--stage-lead-bg` / `--stage-lead-fg` | `#fff4d6` / `#7a5200` | Lead pill · 6.32:1 |
| `--stage-qualified-bg` / `--stage-qualified-fg` | `#e1ecfd` / `#1f4b99` | Qualified pill · 6.98:1 |
| `--stage-proposal-bg` / `--stage-proposal-fg` | `#efe7fb` / `#5a3592` | Proposal pill · 7.42:1 |
| `--stage-won-bg` / `--stage-won-fg` | `#dcf3e2` / `#1d6b35` | Won pill · 5.60:1 |
| `--stage-lost-bg` / `--stage-lost-fg` | `#eeeeee` / `#555555` | Lost pill · 6.43:1 |

### Elevation

| Token | Value | Use |
|---|---|---|
| `--shadow-pop` | `0 8px 24px rgba(0,0,0,.14)` | select lists, the Change stage menu, the Dev button |
| `--shadow-dialog` | `0 12px 40px rgba(0,0,0,.2)` | dialogs, the Agent bridge panel |

### Space (one scale)

`--space-1` 4px · `--space-2` 8px · `--space-3` 12px · `--space-4` 16px · `--space-6` 24px · `--space-8` 32px ·
`--space-12` 48px · `--space-16` 64px

### Radius

`--radius-sm` 4px (checkbox, list and menu items) · `--radius-control` 6px (buttons, fields, alert, panel lists) ·
`--radius-box` 8px (table, empty box, selection bar, popups) · `--radius-dialog` 10px (dialogs, panel) ·
`--radius-pill` 999px (stage pill)

### Type

Font: `--font-family: system-ui, -apple-system, "Segoe UI", sans-serif`.
Mono (Dev panel only): `--font-mono-family: ui-monospace, SFMono-Regular, Menlo, monospace`.

| Token | Size | Used for |
|---|---|---|
| `--text-mono` | 12px | Dev panel lists and code in its headings (line height `--leading-mono` 1.45) |
| `--text-small` | 13px | table header, Edit/Delete row buttons, stage pill, field errors, Dev panel |
| `--text-label` | 14px | field labels, the "Stage" filter label, range line, selection-bar buttons, dialog alert |
| `--text-body` | 15px | body, fields, buttons, list and menu items |
| `--text-heading` | 17px | empty and no-match titles, "Agent bridge" |
| `--text-title` | 20px | dialog titles |
| `--text-display` | 24px | page title "Deals" |

Line heights: `--leading-body` 1.5 (everything not listed), `--leading-title` 1.3 (dialog titles, empty titles,
"Agent bridge"), `--leading-display` 1.25 ("Deals"), `--leading-mono` 1.45.
Weights: `--weight-regular` 400, `--weight-medium` 500, `--weight-semibold` 600, `--weight-bold` 700.
Numbers in the count, Value, Close date, range line, page buttons and selection count use tabular figures
(`font-variant-numeric: tabular-nums`).

### Motion

`--dur-fast` 150ms. Only colour changes move: `background-color`, `border-color` and `color` on buttons, fields,
checkboxes and table cells, `var(--dur-fast) ease-out`. Menus, lists, dialogs and the panel appear and disappear
at once, with no animation. Never `transition: all`. No press scale.

### Sizes (not spacing)

| Token | Value | What |
|---|---|---|
| `--content-max` | 1200px | content width |
| `--control-h` | 40px | buttons, fields, selects |
| `--control-h-sm` | 32px | selection-bar buttons, Dev button |
| `--page-btn` | 36px | page buttons: height and minimum width |
| `--row-btn-h` | 28px | Edit/Delete, sort buttons, Dev panel buttons |
| `--row-h` | 48px | body row |
| `--head-h` | 44px | header row; checkbox click area height |
| `--check` | 18px | checkbox box |
| `--check-edge` | 1.5px | checkbox edge |
| `--glyph` | 12px | check and dash glyph |
| `--icon` | 16px | search icon |
| `--pill-h` | 24px | stage pill height |
| `--chev` | 7px | chevron (a 7 × 7 corner of two 1.5px edges, turned 45°) |
| `--focus-w` | 2px | focus ring width |
| `--dialog-w` | 520px | add/edit dialog |
| `--confirm-w` | 440px | delete confirm |
| `--search-w` | 320px | search field |
| `--filter-w` | 168px | Stage filter select |
| `--menu-min-w` | 180px | Change stage menu |
| `--dev-h` | 300px | Agent bridge panel height (ui-sdk only) |

Borders are 1px `--line` unless this spec says otherwise.

---

## 2. Layout at 1440 × 900

Base: every element and pseudo-element is `box-sizing: border-box`. `body` has `margin: 0`, `--font-family`,
`--text-body`, `--leading-body`, `--fg` text on `--bg`. Buttons and inputs take the page font (`font: inherit`).

Page background `--bg`. One `<main>`: `max-width: calc(var(--content-max) + 2 * var(--space-8))` (1264),
centred, padding `--space-8` left, right and top, `--space-16` bottom. The content therefore runs from x 120 to
x 1320.

Top to bottom:

1. **Header** (flex row, space between, centred vertically, margin below `--space-6`)
   - Left, baseline-aligned with a gap of `--space-3`: the `<h1>` "Deals" (`--text-display`, `--weight-bold`,
     `--leading-display`) and the count ("24 deals", `--text-body`, `--muted`, tabular).
   - Right: **Add deal**, primary button.
2. **Toolbar** (flex row, centred vertically, gap `--space-4`, min height `--control-h`, margin below `--space-4`)
   - Search field, `--search-w` wide.
   - "Stage" label (`--text-label`, `--muted`) then, `--space-2` after it, the Stage filter select,
     `--filter-w` wide.
   - The selection bar (section 3), pushed to the right end of the same line (`margin-left: auto`), only while 1 or
     more rows are selected. It is exactly `--control-h` high, so the toolbar and the table never move when it
     appears.
3. **Table**, full content width.
4. **Pager** (flex row, space between, centred, margin above `--space-4`): range line on the left, page buttons
   on the right.

### Table

`table-layout: fixed`, `border-collapse: separate`, `border-spacing: 0`, background `--surface`, 1px `--line`
border, radius `--radius-box`. The last row's outer corner cells take radius `calc(var(--radius-box) - 1px)`.

| # | Column | Width | Header | Cell |
|---|---|---|---|---|
| 1 | select box | 48 | page checkbox | row checkbox |
| 2 | Deal | the rest (264 at 1440) | sort button "Deal" | deal name, `--weight-semibold` |
| 3 | Company | 200 | "Company" | company |
| 4 | Owner | 150 | "Owner" | owner |
| 5 | Stage | 124 | "Stage" | stage pill |
| 6 | Value | 128, right-aligned | sort button "Value" | "$48,000" |
| 7 | Close date | 132 | sort button "Close date" | "Dec 19, 2026" |
| 8 | Edit | 68, padding right `--space-1` | visually empty, screen-reader text "Edit" | Edit button |
| 9 | Delete | 84, padding left `--space-1` | visually empty, screen-reader text "Delete" | Delete button |

- Header row `--head-h` high; header text `--text-small`, `--weight-semibold`, `--muted`.
- Body rows `--row-h` high; text `--text-body`, `--fg`.
- Every cell: padding `0 var(--space-3)` (columns 8 and 9 as above; column 1 has none and centres its box),
  vertical centre, 1px `--line` bottom border (none on the last row).
- Long text stays on one line and ends with an ellipsis (`overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap`); the Deal and Company cells carry the full text in `title`.
- Row under the pointer: every cell `--row-hover`. Selected row: every cell `--row-selected` (hover doesn't change
  it).

### Pager

- Range line: `--text-label`, `--muted`, tabular.
- Page buttons in a row, gap `--space-2`: **Previous**, one button per page ("1", "2", "3"), **Next**. Each is a
  secondary button `--page-btn` high, at least `--page-btn` wide, padding `0 var(--space-3)`, text centred.
- Current page: `--accent` fill and edge, `--on-fill` text; under the pointer `--accent-hover`.
- At an end, Previous (page 1) or Next (last page) is **disabled**: text `--fg-disabled`, fill `--bg`, edge
  `--line`, `cursor: default`, no hover change. It stays in the Tab order with `aria-disabled="true"` and does
  nothing when pressed (this is what ui-sdk's Pagination does; the plain page does the same with `aria-disabled`,
  not the `disabled` attribute).
- The pager is a `<nav aria-label="Pages">`. The current page button has `aria-current="page"`. Accessible names:
  "Previous page", "Page 1" … , "Next page".

---

## 3. Components

### Buttons

| Kind | Look |
|---|---|
| secondary (default) | `--surface` fill, 1px `--line` edge, `--fg` text, `--text-body`, height `--control-h`, padding `0 var(--space-4)`, radius `--radius-control`, gap `--space-2` between text and chevron; hover fill `--hover` |
| primary | `--accent` fill and edge, `--on-fill` text; hover `--accent-hover` fill and edge |
| danger | `--err` fill and edge, `--on-fill` text; hover `--err-hover` |
| danger text | secondary with `--err` text (the selection bar's Delete) |
| row (Edit, Delete) | secondary, height `--row-btn-h`, padding `0 var(--space-3)`, `--text-small` |
| selection bar | secondary, height `--control-h-sm`, padding `0 var(--space-3)`, `--text-label`; hover: fill stays `--surface`, edge `--field-line` |
| sort | no fill, no edge, colour inherits the header's `--muted` (`--fg` when its column is sorted or under the pointer), height `--row-btn-h`, padding `0 var(--space-1)`, pulled left by `--space-1` (Value: pulled right) so the text lines up with the column |

Hover styles apply only under `@media (hover: hover)`.

Cursor: `pointer` on every button (header, row, sort, page, select triggers, selection bar, dialog, Dev panel),
on each checkbox and its whole cell, on list options and menu items, and on the search field's clear (×) button.
`default` on a disabled Previous/Next. Text, number and date fields keep the text cursor.

### Focus ring

Every focusable control: `outline: var(--focus-w) solid var(--accent); outline-offset: 1px`, on `:focus-visible`.
Exceptions: list options and menu items show focus as their `--accent` fill (no ring); a focused table cell in the
ui-sdk grid draws the ring inside the cell (see section 7).

### Text field (search, Deal name, Company)

Height `--control-h`, padding `0 var(--space-3)`, 1px `--field-line` edge, radius `--radius-control`, `--surface`,
`--text-body`. Placeholder `--muted`. Hover edge `--field-line-hover`. Invalid (`aria-invalid="true"`) edge
`--err` (also under the pointer).

Search: `type="search"`, the browser's own clear (×) button kept. Icon: a magnifier, `--icon` square, colour
`--muted`, `--space-3` from the left edge and centred vertically; text starts at
`calc(var(--space-3) + var(--icon) + var(--space-2))` (36). The icon is a circle (centre 7,7, r 5) and a line
from 11,11 to 14.5,14.5 in a 16 × 16 box, stroke 1.75, round caps, drawn in `--muted` (use it as a mask over a
`--muted` fill, or inline SVG with `stroke="currentColor"`).

### Select (Stage filter, Owner, Stage in the dialog)

- Closed: a button the full width of its slot, field look (`--field-line` edge, `--surface` fill, padding
  `0 var(--space-3)`), value text on the left, chevron on the right.
- Under the pointer only the edge changes, to `--field-line-hover`; the fill stays `--surface` (a select never takes
  a button's `--hover` fill). Invalid keeps the `--err` edge.
- Chevron (here and on Change stage): a `--chev` square showing two of its edges (right and bottom), 1.5px, in
  `--muted`, turned so it points down (`translateY(-2px) rotate(45deg)`); while open it points up
  (`translateY(2px) rotate(-135deg)`). It sits `--space-2` after the text (the button's gap).
- Open list: just below (`--space-1` gap), left-aligned, at least as wide as the trigger, padding `--space-1`,
  `--surface`, 1px `--line`, radius `--radius-box`, `--shadow-pop`, `--text-body`. Options: padding
  `var(--space-1) var(--space-3)`, radius `--radius-sm`. The highlighted option: `--accent` fill, `--on-fill`
  text. The chosen option (when not highlighted): `--weight-semibold`, `--accent` text.
- Keyboard (APG select-only combobox, focus stays on the trigger while the list is open; ui-sdk: `virtual-focus`):
  - closed: Enter, Space, ArrowDown or ArrowUp open it with the chosen option highlighted; typing a letter chooses
    the next option starting with it, without opening;
  - open: ArrowDown/ArrowUp move the highlight and wrap at the ends; Home/End go to the first/last; typing a letter
    moves the highlight to the next option starting with it; Enter or Space chooses and closes; Esc closes without
    choosing; Tab closes without choosing and moves on.
  - Choosing returns focus to the trigger. The pointer highlights on hover; a click chooses.
  - Esc inside a dialog closes an open list first; a second Esc closes the dialog.
- Accessible name: its visible label ("Stage", "Owner").

### Selection bar

A group (`role="group"`, named "Selected deals"): flex row, centred vertically, gap `--space-2`, padding
`var(--space-1) var(--space-1) var(--space-1) var(--space-4)` (4 top, right and bottom, 16 left), fill
`--bulk-bg`, radius `--radius-box`, no edge. Height: `--control-h-sm` + 2 × `--space-1` = 40.

Left to right:
1. The count, "3 selected": `--text-body`, `--weight-semibold`, `--fg`, tabular figures, margin right `--space-2`
   (so 16 from the count to Change stage).
2. **Change stage** (with its chevron), 3. **Delete** (danger text, `--err`), 4. **Clear**: selection-bar buttons
   (section 3 Buttons: `--control-h-sm` high, padding `0 var(--space-3)`, `--text-label`, `--surface` fill, 1px
   `--line` edge; under the pointer the fill stays `--surface` and the edge turns `--field-line`).

### Change stage menu (selection bar)

Trigger: selection-bar button "Change stage" with a chevron (as on the select: `--muted`, down; up while open). The menu opens below it, `--menu-min-w` wide at
least, same look as the select list, items "Lead", "Qualified", "Proposal", "Won", "Lost" (no chosen mark).
Keyboard (APG menu button): Enter, Space or ArrowDown open it with the first item focused, ArrowUp with the last;
ArrowDown/ArrowUp wrap; Home/End; typing a letter moves to the next item starting with it; Enter or Space applies
the item; Esc closes and returns focus to "Change stage"; Tab closes. A click on the trigger opens it with the
first item focused; a click on an item applies it.

### Checkbox

Box `--check` square, `--check-edge` `--field-line` edge, radius `--radius-sm`, `--surface`. Hover (unchecked)
edge `--field-line-hover`. Checked and mixed: `--accent` fill and edge, glyph `--glyph` square centred, in
`--on-fill`:
- check: path `M2.5 6.2 L4.9 8.6 L9.5 3.8` in a 12 × 12 box, stroke 2, round caps and joins;
- mixed: a line from 3,6 to 9,6, stroke 2, round caps.

The whole cell is the click target (48 wide, `--head-h` high). Accessible names: header "Select all deals on this
page"; row "Select <Deal name>". The header box is mixed when some, not all, rows of the page are selected.

### Stage pill

Text, not a control: `display: inline-flex`, height `--pill-h`, padding `0 var(--space-2)`, radius
`--radius-pill`, `--text-small`, `--weight-medium`, the stage's `-bg` fill and `-fg` text.

### Value field (add/edit)

A number field: one behaviour for the person on both pages.
- Whole US dollars from 0 to 99,999,999. Shown without a $ sign and without separators ("48000").
- No step buttons, no drag-to-change label, the mouse wheel never changes it.
- ArrowUp/ArrowDown add or take away 1.
- Leaving the field (or saving): a decimal rounds to the nearest whole dollar ("1200.6" → "1201"); a number below
  0 becomes 0; above 99,999,999 becomes 99,999,999.
- Empty is the only error: "Enter a value of 0 or more".

| Page | Field |
|---|---|
| plain | `<input type="number" min="0" max="99999999" step="1" inputmode="numeric">`, the spin buttons hidden (`appearance: textfield` and `::-webkit-inner-spin-button { -webkit-appearance: none }`), a non-passive `wheel` listener that cancels the wheel while it has focus, and a `change` listener that rounds and clamps. |
| ui-sdk | Number Input with `min="0"`, `max="99999999"`, `step="1"`, `format` `{ useGrouping: false, maximumFractionDigits: 0 }`, no increment/decrement parts, no scrub area (its wheel is off by default). |

### Close date field (add/edit)

A date typed one part at a time (month, day, year), no calendar button, one behaviour for the person on both pages.
- Each part is filled by typing digits and moves to the next part when full; ArrowUp/ArrowDown step the part;
  ArrowLeft/ArrowRight move between parts; Backspace and Delete clear (how far differs by kit: Known
  differences 8); Tab moves through the parts, then out.
- While the whole date is empty the field shows its part placeholders in `--muted`.
- The value is an ISO date ("2026-12-19"); a half-typed date counts as empty.
- Empty or half-typed is the only error: "Enter a full close date".
- Enter in a part saves the dialog, as in any field.

| Page | Field |
|---|---|
| plain | `<input type="date">` with the calendar button hidden (`::-webkit-calendar-picker-indicator { display: none }`); the page never calls `showPicker()`. Its text is `--muted` while `value` is empty and `validity.badInput` is false, `--fg` otherwise. |
| ui-sdk | Date Input (`locale="en-US"`), its segments styled as one field: the same 40 high box, edge, radius and padding as a text field; empty segments (`data-empty`) in `--muted`, separators (`data-type="literal"`) in `--muted`. |

### Dialog (add and edit)

Modal, `--dialog-w` wide, padding `--space-6`, radius `--radius-dialog`, `--shadow-dialog`, `--surface`; backdrop
`--scrim`. Centred in the viewport. A press outside does nothing (ui-sdk: `close-on-outside-press="false"`).
Esc or Cancel closes it.

Top to bottom:
1. Title (`--text-title`, `--weight-bold`, `--leading-title`, margin below `--space-4`): "Add deal" or
   "Edit deal". It names the dialog.
2. Alert (only in the save-error state, see section 5): margin below `--space-4`, padding
   `var(--space-2) var(--space-3)`, 1px `--err` edge, radius `--radius-control`, `--err` text, `--text-label`,
   `role="alert"`.
3. Fields in a 2-column grid, gap `--space-4`:
   - row 1, full width: Deal name
   - row 2, full width: Company
   - row 3: Owner (select) | Stage (select)
   - row 4: Value in US dollars | Close date
   Each field: label above (`--text-label`, `--weight-medium`, margin below `--space-1`); required fields end
   with " (required)" in `--muted`, `--weight-regular`. Error text under the field: `--text-small`, `--err`,
   margin above `--space-1`, tied to the field with `aria-describedby`; the field gets `aria-invalid="true"`.
4. Actions, right-aligned, gap `--space-2`, margin above `--space-6`: **Cancel** (secondary), then the primary
   button "Add deal" (add) or "Save changes" (edit).

### Delete confirm

Alert dialog, `--confirm-w` wide, same look as the dialog. Title (`--text-title`), the message (`--text-body`,
margin below `--space-6`), actions right-aligned, gap `--space-2`: **Cancel** (secondary, focused when it opens),
then the danger button. A press outside does nothing. Esc or Cancel closes it.

### Empty and no-match box

Shown in place of the table and the pager. `--surface`, 1px `--line`, radius `--radius-box`, padding
`var(--space-12) var(--space-4)`, centred text. Title `<h2>` (`--text-heading`, `--weight-bold`,
`--leading-title`, margin below `--space-1`); text `--muted`, margin below `--space-4`; one secondary button,
centred.

---

## 4. Copy

All text on the page, exactly. Straight quotes are `"`; curly ones as shown.

| Where | Text |
|---|---|
| `<title>` | Deals · CRM |
| Page title | Deals |
| Count | `24 deals` · `1 deal` · `0 deals` (all deals saved, never the filtered count) |
| Header button | Add deal |
| Search placeholder and name | Search deals or companies |
| Filter label | Stage |
| Filter options | All stages · Lead · Qualified · Proposal · Won · Lost |
| Table headers | Deal · Company · Owner · Stage · Value · Close date · (screen-reader only) Edit · Delete |
| Sort button names | Sort by Deal · Sort by Value · Sort by Close date (visible text: Deal, Value, Close date) |
| Sort arrows | `↑` ascending · `↓` descending · `↕` (in `--muted`) on an unsorted sort button under the pointer or with keyboard focus; arrow box 10px wide, gap `--space-1` |
| Row buttons | Edit · Delete (names: "Edit <Deal name>", "Delete <Deal name>") |
| Selection bar | `3 selected` · Change stage · Delete (name "Delete selected") · Clear (name "Clear selection"); the bar's group name "Selected deals"; the menu's name "Change stage to" |
| Range line | `Showing 1–10 of 24 deals` (en dash) · last page `Showing 21–24 of 24 deals` · a page with one row `Showing 21 of 21 deals` · one deal in all `Showing 1 deal` |
| Pager | Previous · 1 · 2 · 3 · Next |
| No deals | title `No deals yet` · text `Deals you add show here, with their stage, value and close date.` · button `Add your first deal` |
| No match, search only | title `No deals match` · text `Nothing found for “zenith”. Try another deal or company name.` · button `Clear search` |
| No match, stage only | `Nothing found in Lost. Try another stage.` · button `Show all stages` |
| No match, both | `Nothing found for “zenith” in Lost. Try another name or stage.` · button `Clear search and stage` |
| Add dialog | title `Add deal` · button `Add deal` |
| Edit dialog | title `Edit deal` · button `Save changes` |
| Field labels | `Deal name (required)` · `Company (required)` · `Owner` · `Stage` · `Value in US dollars (required)` · `Close date (required)` |
| Field errors | `Enter a deal name` · `Enter a company` · `Enter a value of 0 or more` · `Enter a full close date` |
| Save error (add) | `The deal wasn’t saved: this browser is blocking storage for this page. Allow site data for this page, then select Add deal again.` |
| Save error (edit) | `The deal wasn’t saved: this browser is blocking storage for this page. Allow site data for this page, then select Save changes again.` |
| Cancel | Cancel |
| Delete one | title `Delete this deal?` · text `Bluepeak pilot (Bluepeak Labs) will be deleted. This can’t be undone.` · button `Delete deal` |
| Delete several | title `Delete 3 deals?` · text, 2 or 3 deals: `Bluepeak pilot, Harbor expansion and Sandline fleet tracking will be deleted. This can’t be undone.` · more than 3: `Bluepeak pilot, Harbor expansion, Sandline fleet tracking and 2 more will be deleted. This can’t be undone.` · button `Delete 3 deals` |

In the several-delete text the names follow the order the rows show on the page, top to bottom (with a sort, the
sorted order), not the saved order.

The search term in the no-match text is the trimmed search, shown as typed. Values: `$` + en-US grouping, no cents
(`$48,000`, `$215,000`). Dates: en-US short month (`Dec 19, 2026`, `Jan 8, 2027`).

### Screen-reader announcements

One polite status region (`role="status"`, visually hidden, never changing the page's size). Text, after the
action:

| Action | Text |
|---|---|
| select or clear a row, the page box | `3 selected` (the total) |
| Clear | `Selection cleared` |
| sort | `Sorted by Value, descending` / `… ascending` |
| page change | `Page 2 of 3` |
| add | `Added Cedar Bay pilot` |
| save an edit | `Saved Northwind renewal` |
| delete one | `Deleted Bluepeak pilot` |
| delete several | `Deleted 3 deals` |
| change stage | `3 deals moved to Won` / `1 deal moved to Won` |

---

## 5. Behaviour

### Data and storage

- Saved in `localStorage` under the key `deals.v1` as JSON: `{"deals":[{"id":1,"name":"…","company":"…",
  "owner":"…","stage":"…","value":48000,"close":"2026-12-19"}, …],"nextId":25}`. `value` is a whole number of
  dollars; `close` is an ISO date.
- First load (the key is missing): the 24 sample deals (section 9), ids 1 to 24, `nextId` 25, written at once.
- The key holds an empty list: show "No deals yet" (never re-seed).
- The key can't be read as that shape: start from the sample deals and write them.
- Written after every add, edit, delete and change of stage. Data stays after a reload.
- The list's own order (no sort) is the saved order; a new deal goes to the top.

### Save error (approved: add and edit dialog only)

When writing to storage throws on Save in the dialog (storage blocked or full): nothing changes in the list, the
dialog stays open with everything typed, the alert appears at the top of the dialog with the save-error text, and
focus goes to the save button. Fixing it and pressing the button again saves normally (the alert goes on the next
open). To test: in the console, `Storage.prototype.setItem = () => { throw new DOMException("Blocked", "SecurityError") }`,
then Save.

A storage failure on delete or on Change stage shows no message (approved): the page catches the error and carries
on, the change shows in the list as usual, and it is not kept after a reload. Only the add and edit dialog shows
the save error.

### Search and filter

- Search matches as you type: case-insensitive, the trimmed text found anywhere in the deal name or the company.
- The Stage filter shows one stage or All stages.
- Either change goes to page 1 and clears the selection.
- No match: the toolbar stays; the table and pager are replaced by the no-match box. Its button clears the search
  and the filter and puts focus in the search field.
- No deals at all: the toolbar, table and pager are hidden; the header (title, "0 deals", Add deal) and the
  no-deals box show. "Add your first deal" opens the add dialog.

### Sort

- Deal, Value and Close date sort. First press: ascending; each press after: the other way. One column at a time.
  Deal by `localeCompare`, Value by number, Close date by date. Equal values keep the saved order.
- The sorted column's `<th>` has `aria-sort="ascending"` or `"descending"`; the others have none.
- Sorting goes to page 1, clears the selection, keeps focus on the sort button.

### Pages

- 10 rows a page. Pages count what the search and filter show. 24 deals → 3 pages (10, 10, 4).
- A page button goes to that page; Previous/Next one page; at an end they do nothing (disabled look, above).
- Changing page clears the selection. Focus stays on the button pressed (an end step keeps focus, now disabled).

### Selection

- A row's box selects that row. The header box selects all rows of this page, or clears them all when every one
  is selected; it is mixed when some are.
- The selection holds rows of this page only. It clears when the page, search, filter or sort changes, after
  Change stage, after a save and after Clear; deleted rows leave it.
- The selection bar shows while 1 or more rows are selected.
- Change stage applies at once, with no confirm, to every selected deal.
- **Focus after Clear and after Change stage**: the selection bar is gone, so focus goes to the header box ("Select
  all deals on this page"). If the list is then empty (Change stage moved every shown deal out of the Stage
  filter), focus goes to the no-match box's button. On the ui-sdk page the header box's cell (row 0, column 0)
  becomes the grid's active cell, set in code. ui-sdk's Menu returns focus to its trigger when it closes; here the
  trigger is removed with the bar, so after a stage is chosen the page moves focus to the header box itself, after
  the menu has closed. Esc in the menu still returns focus to Change stage (the bar is still there).

### Add and edit

- Add deal (header or "Add your first deal") opens the dialog empty: Owner = Ayesha Khan, Stage = Lead. Focus in
  Deal name.
- Edit opens it filled from the row. Focus in Deal name.
- Errors appear only after the first Save: every invalid field gets its error and red edge, and focus goes to the
  first invalid field (in the order of the form). After that, each error clears as soon as its field becomes
  valid. Deal name and Company count as empty when they hold only spaces; they are saved trimmed.
- Save with no errors: the deal is saved, the dialog closes, and the saved deal is always shown: if the search or
  filter would hide it, both are cleared; the list goes to the page that holds it; the selection clears; focus goes
  to that deal's Edit button.
- Cancel or Esc: nothing saved; focus returns to the control that opened the dialog.

### Delete

- A row's Delete asks for that deal; the selection bar's Delete asks for all selected deals.
- Cancel or Esc: nothing deleted; focus returns to the control that opened it.
- Delete one: focus goes to the Delete button of the row that takes its place, or the row above when it was the
  last row; when it was the only row on a page after the first, the list goes back one page and focus goes to the
  last row's Delete.
- Delete several: focus goes to the header box.
- Whenever the list ends up empty: focus goes to the no-deals box's button.

### Focus after any change to the list

After every action that changes the list, focus is on a visible control, never on something hidden or removed.
The order of preference, when the named target is gone: the header box, the no-deals or no-match box's button,
Add deal.

### Keyboard (plain page)

Tab order: Add deal, search, Stage filter, [Change stage, Delete, Clear while the bar shows], header box, Sort by
Deal, Sort by Value, Sort by Close date, then for each row its box, Edit, Delete, then Previous, the page buttons,
Next. No positive `tabindex`.

The ui-sdk page differs only inside the table (section 7) and in the Dev button (section 8).

---

## 6. Accessibility

- Every control has a visible focus ring (section 3) that is never covered by anything. On the ui-sdk page, the open
  Dev panel never covers it either (section 8, "Focus never under the panel").
- Names as in the copy table; the table is named "Deals" (`aria-label`).
- Dialogs: `aria-labelledby` their title; the confirm is `role="alertdialog"` described by its message; Tab stays
  inside a modal dialog.
- Hidden things are hidden by `display: none` (check computed display, not only the attribute): a stylesheet
  `display` must never keep a `[hidden]` element on screen.
- Contrast is in the token table; targets are at least 24 × 24 (row buttons 28 high, checkbox cells 48 × 44).

---

## 7. The table in the ui-sdk version: a grid (ui-sdk only)

ui-sdk ships no table, so the ui-sdk page builds it from `@ui-sdk/core` `createGridFocus` as an APG data grid. It
looks exactly like the plain table; only the keyboard and the focus of a cell differ.

- `role="grid"`, named "Deals", `aria-multiselectable="true"`; rows `role="row"` with `aria-selected` on body rows;
  header cells `role="columnheader"` (with `aria-sort` as above), body cells `role="gridcell"`.
- Grid coordinates: row 0 is the header row, rows 1 to 10 the body rows on the page; columns 0 to 8 as in the
  column table. Cells with a control (the boxes, the sort buttons, Edit, Delete) take focus on that control;
  every other cell (Company, Owner, Stage, Edit and Delete headers, Deal, Company, Owner, Stage, Value, Close date
  in the body) takes focus itself.
- **One Tab stop.** Tab reaches the grid once, on the active cell; Tab again leaves it for the pager. Before the
  grid is entered, the active cell is row 0, column 0 (the page box). The active cell is kept when focus leaves.
- **Arrow keys** move one cell; they stop at the edges (no wrap).
- **Home / End**: first / last cell of the row. **Ctrl+Home / Ctrl+End** (Cmd on a Mac): first / last cell of the
  grid. **PageUp / PageDown**: 10 rows up / down (so the header row and the last row).
- **Space**: on a body row's text cell, selects or clears that row (as its box does), focus stays on the cell; on
  a box, toggles it; on Edit, Delete or a sort button, presses it (as a button does).
- **Enter**: on Edit opens the edit dialog; on Delete opens the delete confirm; on a sort button sorts. On any
  other cell Enter does nothing.
- When a dialog or the confirm closes, or after a sort, a select, a delete or a save, focus lands where section 5
  says, and that cell becomes the grid's active cell (its tab stop). Set this in code when you move focus, not
  only from a `focus` event.
- When the page, sort or filter changes, the active cell keeps its column and moves to the last row if its row no
  longer exists.
- **Focused-cell look**: a cell that takes focus itself shows the same ring, drawn inside the cell:
  `outline: var(--focus-w) solid var(--accent); outline-offset: calc(-1 * var(--focus-w))`. A cell that focuses its
  control shows that control's normal ring. Nothing else changes: no row fill, no extra mark while focus is
  outside the grid. The ↕ hint shows on a focused unsorted sort button, as on the plain page.

Tab order on the ui-sdk page: Add deal, search, Stage filter, [Change stage, Delete, Clear], the grid, Previous,
page buttons, Next, Dev.

---

## 8. Agent bridge (ui-sdk only)

### The bridge

- `createAgent` from `@ui-sdk/web/agent`, created once on load and exposed as `window.agent`. Every control a
  person uses is a ui-sdk part (Button, Input, Select, Checkbox, Number Input, Date Input, Dialog, Alert Dialog,
  Menu, Pagination), so `agent.snapshot()` lists it with the names in the copy table.
- Rows are reached through their parts: each row's checkbox, Edit and Delete carry the row's text (`row`), so an
  agent selects, edits and deletes a deal with them. The grid adds no agent actions of its own; sorting is the
  three Sort by buttons; pages are Pages.
- The confirm's danger button carries `data-agent-confirm`: `Deletes Bluepeak pilot for good` (one) or
  `Deletes 3 deals for good` (several), written from the app's state. The bridge's `allow` asks the person with
  `window.confirm("An agent asks to: <that text>. Allow it?")` for a marked step and allows every other step.
- When the browser supports WebMCP (`document.modelContext`), register the tools with `registerTools(agent,
  { allow: () => true })` (the bridge's own `allow` already asks).
- The Dev button and panel sit inside one wrapper with `data-agent-hidden`, so they stay out of what the agent sees.

### Dev button

Fixed, `--space-4` from the bottom and left edges, above the page. Secondary look, height `--control-h-sm`,
padding `0 var(--space-3)`, `--text-small`, `--weight-semibold`, `--shadow-pop`. Text "Dev".
`aria-expanded` and `aria-controls` point at the panel. While the panel is open: `--fg` fill and edge,
`--on-fill` text (hover keeps it). It toggles the panel.

### Agent bridge panel

- A non-modal dialog (`role="dialog"`, `aria-modal="false"`, named "Agent bridge"), docked at the bottom:
  fixed, `--space-4` from the left and right edges, its bottom `calc(var(--space-4) + var(--control-h-sm) +
  var(--space-2))` (56) from the bottom, height `--dev-h`; padding `var(--space-3) var(--space-4) var(--space-4)`,
  1px `--line`, radius `--radius-dialog`, `--surface`, `--shadow-dialog`, `--text-small`.
- While it is open the page gets more room at the bottom (`main` padding-bottom
  `calc(var(--dev-h) + var(--control-h-sm) + var(--space-2) + 2 * var(--space-4))`, 372), so every row and the
  pager can scroll above it. The page stays fully usable beside it.
- Layout: a 2-column grid, `3fr 2fr`, column gap `--space-4`, row gap `--space-2`.
  - Head row across both columns, centred, gap `--space-2`: "Agent bridge" (`--text-heading`, `--weight-bold`,
    margin right `--space-2`); the status line (`--muted`, takes the free width, `role="status"`); then buttons
    (secondary, height `--row-btn-h`, padding `0 var(--space-3)`, `--text-small`): **Sample act**,
    **Sample query**, **Refresh**, **Copy JSON**, **Close**.
  - Left column: heading "What an agent sees · `agent.snapshot()`", then the snapshot list.
  - Right column: heading "Calls · `agent.act` and `agent.query`", then the calls list.
  - Headings: `--text-small`, `--weight-semibold`, `--muted`; the code in `--font-mono-family` `--text-mono`.
  - Lists fill the rest of the height and scroll inside (`overscroll-behavior: contain`): 1px `--line`, radius
    `--radius-control`, `--font-mono-family` `--text-mono` / `--leading-mono`; each item padding
    `var(--space-1) var(--space-2)`, 1px `--line` divider, long text wraps anywhere.
- Opening moves focus to Close. Close, Esc inside the panel, or Dev again closes it and returns focus to Dev.

### Focus never under the panel

While the panel is open, no focused control on the page may sit under it (WCAG 2.2 2.4.11). Two parts, both
removed when the panel closes:

1. `html` gets `scroll-padding-bottom: calc(var(--dev-h) + var(--control-h-sm) + var(--space-2) + 2 *
   var(--space-4))` (372, the same as `main`'s extra bottom room). The browser's own focus scrolling (Tab,
   `focus()`) then keeps the focused control above the panel.
2. A check, run from a `focusin` listener on `document` and also right after every place the code moves focus (the
   grid's arrow keys, focus after a dialog, a save, a delete, Clear, Change stage, a page change): if the focused
   element's bottom is lower than the panel's top minus `--space-4`, scroll the window down by the difference
   (`window.scrollBy(0, bottom - (panelTop - 16))`). Elements inside the panel and the Dev button are left alone.

The image `deals-dev-panel-focus-web-light.jpg` shows it: the panel open, focus on row 10's Company cell, the page
scrolled so the cell sits above the panel.

### What it shows (live, never a sample)

- **Snapshot list**: the live `agent.snapshot()`, one item per entry, in order:
  line 1 `<ref>` (`--accent`, bold) `<component> · "<label>"`, then `row "<row text>"` in `--muted` when the entry
  has a row different from its label (first 60 characters, then …); line 2 its state keys that are present
  (`value`, `checked`, `open`), as `key <JSON value>` joined by ` · `; line 3 `items: <labels, comma-separated>`
  in `--muted` when it has items; last line `actions: <names, comma-separated>` in `--muted`.
- It is read when the panel opens, after every logged call, and on Refresh. Status line:
  `<n> entries · read <HH:MM:SS>` (local time, 24-hour).
- **Calls list**: every `agent.act` and `agent.query` call made through `window.agent` (from the panel, the
  console, or WebMCP), oldest first, the newest scrolled into view, at most the last 50. Each item: line 1
  `agent.act(<the argument as JSON>)` with `agent.act` / `agent.query` in `--accent` bold; line 2 the result as the
  API returns it:
  - `act` with `ok: true`: `→ ok` then the result as JSON in `--muted`, cut to 300 characters with …;
  - `act` with `ok: false`: `→ error · steps[<error.step>]: <error.message>` in `--err`;
  - `query` that returns a list: `→ <n> found` then the list as JSON in `--muted`, cut to 300 characters;
  - `query` that returns `{ error }`: `→ error: <error>` in `--err`.
- No calls yet: one item in `--muted`: `No calls yet. Use Sample act or Sample query, or call window.agent in the
  console.`
- **Sample act** runs `agent.act({ steps: [{ ref: "Search deals or companies", action: "setValue",
  args: ["north"] }] })` (the search really changes). **Sample query** runs `agent.query({ text: "Northwind" })`.
  Both are logged like any call.
- **Copy JSON** copies `JSON.stringify(agent.snapshot(), null, 2)`; status `Copied <n> entries as JSON`, or
  `Couldn’t copy: the browser blocked the clipboard`.

The design's picture of the panel shows the shapes only; the built page shows whatever its bridge returns.

---

## 9. Sample data (first load)

Owners, in this order: Ayesha Khan, Daniel Ortiz, Mei Chen, Sofia Rossi.
Stages, in this order: Lead, Qualified, Proposal, Won, Lost.

| id | Deal | Company | Owner | Stage | Value | Close date |
|---|---|---|---|---|---|---|
| 1 | Northwind renewal | Northwind Traders | Ayesha Khan | Proposal | 48000 | 2026-12-19 |
| 2 | Bluepeak pilot | Bluepeak Labs | Daniel Ortiz | Qualified | 12500 | 2027-01-15 |
| 3 | Harbor expansion | Harbor & Co. | Mei Chen | Won | 86000 | 2026-11-28 |
| 4 | Sandline fleet tracking | Sandline Logistics | Sofia Rossi | Lead | 23000 | 2027-02-27 |
| 5 | Verde Studio rebrand | Verde Studio | Ayesha Khan | Lost | 9800 | 2026-11-14 |
| 6 | Cliffside media plan | Cliffside Media | Daniel Ortiz | Proposal | 31200 | 2027-01-08 |
| 7 | Monsoon analytics seats | Monsoon Analytics | Mei Chen | Qualified | 54000 | 2027-02-10 |
| 8 | Atelier Nord storefront | Atelier Nord | Sofia Rossi | Lead | 7500 | 2027-03-05 |
| 9 | Kumo Systems support | Kumo Systems | Ayesha Khan | Won | 19900 | 2026-10-30 |
| 10 | Copperleaf upgrade | Copperleaf Software | Daniel Ortiz | Proposal | 64500 | 2026-12-31 |
| 11 | Fjordline onboarding | Fjordline Shipping | Mei Chen | Lead | 15000 | 2027-03-20 |
| 12 | Granite & Oak fit-out | Granite & Oak | Sofia Rossi | Qualified | 128000 | 2027-04-02 |
| 13 | Lumen Health pilot | Lumen Health | Ayesha Khan | Proposal | 42000 | 2027-01-22 |
| 14 | Saltmarsh licences | Saltmarsh Foods | Daniel Ortiz | Lost | 11000 | 2026-11-05 |
| 15 | Brightwater analytics | Brightwater Energy | Mei Chen | Won | 73400 | 2026-12-02 |
| 16 | Tallis Robotics trial | Tallis Robotics | Sofia Rossi | Lead | 5000 | 2027-02-14 |
| 17 | Orchard Lane catalogue | Orchard Lane | Ayesha Khan | Qualified | 26800 | 2027-01-29 |
| 18 | Meridian Bank rollout | Meridian Bank | Daniel Ortiz | Proposal | 215000 | 2027-03-31 |
| 19 | Pinecrest renewal | Pinecrest Schools | Mei Chen | Won | 38000 | 2026-11-20 |
| 20 | Quayside events package | Quayside Events | Sofia Rossi | Lead | 8900 | 2027-04-18 |
| 21 | Redstone audit tools | Redstone Mining | Ayesha Khan | Qualified | 47500 | 2027-02-06 |
| 22 | Silverline add-on seats | Silverline Telecom | Daniel Ortiz | Lead | 3600 | 2027-01-12 |
| 23 | Tidewater data migration | Tidewater Ports | Mei Chen | Proposal | 91000 | 2027-02-20 |
| 24 | Union Square retail kit | Union Square Retail | Sofia Rossi | Lost | 17250 | 2026-10-24 |

---

## 10. States and their images

The images in this folder are named `deals-<state>-web-light.jpg`, 1440 × 900. Each is one state of the page
as below. In every picture the content is the sample data on first load unless the row says otherwise.

| State | What it shows |
|---|---|
| list | page 1, no sort, nothing selected, Previous disabled |
| hover-focus | pointer on row 3 (row fill `--row-hover`), keyboard focus on row 2's Edit (ring) |
| grid-focus (ui-sdk only) | keyboard focus on the Company cell of row 2 (ring inside the cell); pointer on row 3 |
| search-empty | search "zenith": the no-match box, search only |
| no-deals | every deal deleted: header with "0 deals", the no-deals box |
| filter-open | Stage filter open, "Won" highlighted, "All stages" chosen |
| sorted | Value, descending (↓), Meridian Bank rollout first |
| page-3 | page 3: rows 21 to 24, Next disabled, "Showing 21–24 of 24 deals" |
| selected | rows 1, 2 and 4 selected, header box mixed, the bar "3 selected", focus on row 4's box |
| stage-menu | the same selection, Change stage menu open, "Won" highlighted |
| add-empty | Add deal dialog, empty, focus in Deal name |
| add-errors | after Save on an empty form, then Deal name filled: errors on Company, Value and Close date; focus in Company |
| save-error | Add deal filled (Cedar Bay pilot, Cedar Bay Hotels, 18000, 2027-02-12), the alert, focus on Add deal |
| edit-filled | Edit deal for Northwind renewal |
| dialog-select-open | Edit deal, the Stage select open, "Won" highlighted, "Proposal" chosen |
| delete-one | confirm for Bluepeak pilot, focus on Cancel |
| delete-many | confirm for 3 selected deals, focus on Cancel |
| dev (ui-sdk only) | the Dev button, panel closed |
| dev-panel (ui-sdk only) | the panel open, focus on Close; its entries and calls are an illustration of the shapes |
| dev-panel-focus (ui-sdk only) | the panel open, keyboard focus on row 10's Company cell, the page scrolled so it sits above the panel |

The yellow band across the top of the ui-sdk only pictures is a note on the picture, not part of either page.

Loading: none (the data is local and instant). Dark mode: none.

---

## 11. Known differences

Each page uses its own kit's natural field; the look and the behaviour above are the same. These differences
can't be removed without hand-building what the kit or the browser already gives, so they stay and are listed for
the report:

1. **Close date part order.** The plain `<input type="date">` writes its parts in the order of the computer's
   regional format (mm/dd/yyyy in the US; dd/mm/yyyy on a Mac set to the UK, as in the design's pictures). The
   ui-sdk Date Input uses `locale="en-US"`: always mm/dd/yyyy. The error text names no order for that reason.
2. **Close date placeholders.** The plain field greys its placeholder only while the whole date is empty; the
   ui-sdk field greys each empty part, also in a half-typed date.
3. **ArrowUp/ArrowDown on an empty date part.** ui-sdk starts from today's month, day or year; the browser's
   native field starts where Chromium starts it.
4. **Letters in Value.** ui-sdk's Number Input refuses letters and, on leaving, returns text it can't read to the
   last good number. The plain number field lets the browser's number characters through (`e`, `+`, `-`, `.`);
   text the browser can't read counts as empty, so Save shows the Value error.
5. **Pasted Value text with `$` or commas.** Each kit's field handles it its own way; neither page adds parsing
   for it.
6. **A half dollar.** Rounding of exactly .5 follows each kit (the plain page rounds .5 up).
7. **The browser's own date picker.** The plain page hides the calendar button and never opens the picker; if
   Chromium still opens its picker from a shortcut, that comes from the browser.
8. **Backspace in a date part.** ui-sdk: Backspace removes the last digit, then empties the part, then moves back
   to the previous part; Delete empties the part. Plain (Chromium's field): Backspace and Delete empty the whole
   part at once and focus stays in it.
9. **Pasting a date.** ui-sdk: a date pasted into any part (`2026-11-02`, or as en-US writes it, `11/02/2026`)
   fills every part. Plain: Chromium's date field takes no pasted text; the person types the date.
10. **A day the month doesn't have.** ui-sdk keeps the day inside its month: changing January 31 to February shows
    the 28th. Plain: Chromium keeps the parts as typed; a date that doesn't exist (February 31) has no value, so it
    counts as half-typed and Save shows "Enter a full close date".

By design, not differences to fix: the grid keyboard (section 7) and the Agent bridge (section 8) are ui-sdk only.

---

## 12. Decisions at approval

- Approved by Hamna Amir, 2026-12-08.
- The save-error state is kept, in the add and edit dialog (section 5).
- A storage failure on delete or on Change stage shows no message (section 5).
- The grid gives the agent bridge no actions of its own: each row's box, Edit and Delete carry select, edit and
  delete (section 8).
