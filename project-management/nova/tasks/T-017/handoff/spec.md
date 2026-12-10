# Contacts table · hand-off spec (FINAL)

Status: final. Design approved by Hamna Amir on 2026-12-10; Last contacted became a date picker (typed parts plus a
month calendar) at her request the same day. The images in this folder show every state
(section 10). Where an image and this text disagree, this text wins.

One screen, desktop only, viewport 1440 × 900. Two pages are built from this spec, side by side:

- **plain**: `contacts.html`, plain HTML, CSS and JavaScript, no libraries.
- **ui-sdk**: `sdkcontacts.html`, ui-sdk web components for every control the kit ships; the table (which the kit
  doesn't ship) is built from `@ui-sdk/core` behaviours (`createGridFocus`).

**Both pages are the same to a person, pixel for pixel, in every state, and behave the same.** Nothing is shown
on only one page: no Dev button, no panel, no extra control. Where a rule below names a kit setting, it tells the
ui-sdk page how to reach the same result; the person sees no difference.

Target browser: Chromium (the Orca browser). Page language: `<html lang="en">`. Dates are formatted as US English
(`en-US`). The page title is "Contacts · CRM".

Controls used, and only these: table (as a data grid), button, text field, email field, date field with a calendar (date
picker), select menu, checkbox, dialog, confirm dialog, menu, pagination, status pill (styled text).

---

## 1. Tokens

Every colour, size, space, radius and text style on the page comes from these. Define them once as CSS custom
properties on `:root` and use the names; no raw value appears anywhere else. That includes white text on filled
buttons, icon strokes and glyphs, and shadows.

### Colour

| Token | Value | Use · contrast |
|---|---|---|
| `--fg` | `#1a1a1a` | text · 17.4:1 on `--surface` |
| `--muted` | `#666666` | secondary text, icons (the calendar glyph and its month chevrons too), placeholders, date separators, weekday letters · 5.74:1 on `--surface`, 5.49:1 on `--bg` |
| `--fg-disabled` | `#a3a3a3` | text of a disabled Previous/Next; the calendar's days after today and its disabled month chevron (inactive controls are exempt from WCAG 1.4.3) |
| `--line` | `#e3e3e3` | table, box and list borders, row dividers, secondary button edge |
| `--bg` | `#fafafa` | page; fill of a disabled Previous/Next |
| `--surface` | `#ffffff` | table, fields, buttons, dialogs, menus |
| `--accent` | `#2b59c3` | primary button, current page, checked box, focus ring, highlighted option, focused date part, selected calendar day, today's number and dot in the calendar (6.33:1 on `--surface`) · `--on-fill` on it 6.33:1 |
| `--accent-hover` | `#234bb0` | primary and current page under the pointer · `--on-fill` 7.76:1 |
| `--err` | `#c62828` | error text and edges, Delete text in the selection bar, danger button · 5.62:1 on white |
| `--err-hover` | `#a51f1f` | danger button under the pointer · `--on-fill` 7.46:1 |
| `--on-fill` | `#ffffff` | text and glyphs on a filled control (accent and err fills) |
| `--field-line` | `#8a8a8a` | field, select, date field and checkbox edge · 3.45:1 on white (WCAG 1.4.11) |
| `--field-line-hover` | `#5c5c5c` | those edges under the pointer |
| `--hover` | `#eceef2` | secondary button under the pointer; the calendar button under the pointer or while its calendar is open; a calendar day or month chevron under the pointer |
| `--row-hover` | `#f5f7fb` | row under the pointer |
| `--row-selected` | `#edf2fc` | selected row |
| `--bulk-bg` | `#edf2fc` | selection bar |
| `--scrim` | `rgba(0,0,0,.35)` | behind modal dialogs |
| `--status-lead-bg` / `--status-lead-fg` | `#fff4d6` / `#7a5200` | Lead pill · 6.32:1 |
| `--status-prospect-bg` / `--status-prospect-fg` | `#e1ecfd` / `#1f4b99` | Prospect pill · 6.98:1 |
| `--status-customer-bg` / `--status-customer-fg` | `#dcf3e2` / `#1d6b35` | Customer pill · 5.60:1 |
| `--status-inactive-bg` / `--status-inactive-fg` | `#eeeeee` / `#555555` | Inactive pill · 6.43:1 |

A status keeps its pill colours on a selected row too: the word carries the status, the tint is secondary (pill
text on `--row-selected` stays 5.60 to 6.98:1).

### Elevation

| Token | Value | Use |
|---|---|---|
| `--shadow-pop` | `0 8px 24px rgba(0,0,0,.14)` | select lists, Change status menu, the calendar |
| `--shadow-dialog` | `0 12px 40px rgba(0,0,0,.2)` | dialogs |

### Space (one scale)

`--space-1` 4px · `--space-2` 8px · `--space-3` 12px · `--space-4` 16px · `--space-6` 24px · `--space-8` 32px ·
`--space-12` 48px · `--space-16` 64px

### Radius

`--radius-sm` 4px (options, menu items, checkbox, date parts, calendar button, month chevrons) · `--radius-control` 6px
(buttons, fields, alert, calendar days) · `--radius-box` 8px (table, lists, menu, selection bar, empty box, calendar) · `--radius-dialog` 10px · `--radius-pill` 999px

### Type

| Token | Value |
|---|---|
| `--font-family` | `system-ui, -apple-system, "Segoe UI", sans-serif` |
| `--text-small` | 13px (header cells, row buttons, pills, error text) |
| `--text-label` | 14px (field labels, filter labels, selection-bar buttons, range line, alert) |
| `--text-body` | 15px (body, fields, buttons, options, menu items) |
| `--text-heading` | 17px (empty and no-match title) |
| `--text-title` | 20px (dialog titles) |
| `--text-display` | 24px (page title) |
| `--leading-body` | 1.5 |
| `--leading-title` | 1.3 |
| `--leading-display` | 1.25 |
| `--weight-regular` / `--weight-medium` / `--weight-semibold` / `--weight-bold` | 400 / 500 / 600 / 700 |

Numbers in the count, the selection count, dates, the range line, page buttons, the date field and the calendar days use tabular
figures (`font-variant-numeric: tabular-nums`).

### Motion

`--dur-fast` 150ms. Only colour changes move: `background-color`, `border-color` and `color` on buttons, fields,
checkboxes, table cells and calendar days, `var(--dur-fast) ease-out`. The date parts have no transition. Lists,
the menu, the calendar and the dialogs appear and disappear at once, with no animation. Never `transition: all`. No press scale.

### Sizes (not spacing)

| Token | Value | What |
|---|---|---|
| `--content-max` | 1200px | content width |
| `--control-h` | 40px | buttons, fields, selects, the date field |
| `--control-h-sm` | 32px | selection-bar buttons |
| `--page-btn` | 36px | page buttons: height and minimum width |
| `--row-btn-h` | 28px | Edit/Delete, sort buttons |
| `--row-h` | 48px | body row |
| `--head-h` | 44px | header row; checkbox click area height |
| `--check` | 18px | checkbox box |
| `--check-edge` | 1.5px | checkbox edge |
| `--glyph` | 12px | check and dash glyph |
| `--icon` | 16px | search icon |
| `--pill-h` | 24px | status pill height |
| `--chev` | 7px | chevron square |
| `--chev-edge` | 1.5px | chevron stroke |
| `--arrow-w` | 10px | sort arrow slot |
| `--date-part-w` | 34px | month and day part of the date field |
| `--date-year-w` | 48px | year part of the date field |
| `--date-part-h` | 28px | date part height; the calendar button is this square |
| `--cal-day` | 36px | calendar day cell, square (7 columns) |
| `--today-dot` | 4px | the dot under today's number in the calendar |
| `--focus-w` | 2px | focus ring width |
| `--dialog-w` | 560px | add/edit dialog |
| `--confirm-w` | 440px | delete confirm |
| `--search-w` | 320px | search field |
| `--filter-w` | 152px | Status and Owner filter selects |
| `--menu-min-w` | 180px | Change status menu |

Borders are 1px `--line` unless this spec says otherwise.

---

## 2. Layout at 1440 × 900

Base: every element and pseudo-element is `box-sizing: border-box`. `body` has `margin: 0`, `--font-family`,
`--text-body`, `--leading-body`, `--fg` text on `--bg`. Buttons and inputs take the page font (`font: inherit`).

One `<main>`: `max-width: calc(var(--content-max) + 2 * var(--space-8))` (1264), centred, padding `--space-8`
left, right and top, `--space-16` bottom. The content runs from x 120 to x 1320.

Top to bottom (y positions at 1440 × 900, page 1, nothing selected):

1. **Header** (flex row, space between, centred vertically, gap `--space-4`, margin below `--space-6`); Add contact
   at x 1203, y 32, 117 × 40.
   - Left, baseline-aligned with a gap of `--space-3`: the `<h1>` "Contacts" (`--text-display`, `--weight-bold`,
     `--leading-display`, margin 0) and the count ("28 contacts", `--text-body`, `--muted`, tabular).
   - Right: **Add contact**, primary button.
2. **Toolbar** (flex row, centred vertically, gap `--space-4`, min height `--control-h`, margin below `--space-4`),
   y 96:
   - Search field, `--search-w` wide (x 120).
   - "Status" label (`--text-label`, `--muted`), then `--space-2` after it the Status filter select,
     `--filter-w` wide (x 505).
   - "Owner" label, then `--space-2` after it the Owner filter select, `--filter-w` wide (x 724).
   - The selection bar (section 3), pushed to the right end of the same line (`margin-left: auto`), only while 1
     or more rows are selected. It is exactly `--control-h` high (x 931 to 1320 with "3 selected"), so the toolbar
     and the table never move when it appears.
3. **Table**, full content width, y 152; header row 44 high, then 10 body rows of 48 (527 high on a full page).
4. **Pager** (flex row, space between, centred vertically, gap `--space-4`, margin above `--space-4`): range line
   on the left, page buttons on the right (y 695 on a full page).

### Table

`table-layout: fixed`, `width: 100%`, `border-collapse: separate`, `border-spacing: 0`, background `--surface`,
1px `--line` border, radius `--radius-box`. The last row's outer corner cells take radius
`calc(var(--radius-box) - 1px)`.

| # | Column | Width | Header | Cell |
|---|---|---|---|---|
| 0 | select box | 48 | page checkbox | row checkbox |
| 1 | Name | 184 | sort button "Name" | name, `--weight-semibold` |
| 2 | Company | 184 | sort button "Company" | company |
| 3 | Email | the rest (246 at 1440) | "Email" | email |
| 4 | Owner | 128 | "Owner" | owner |
| 5 | Status | 112 | "Status" | status pill |
| 6 | Last contacted | 144 | sort button "Last contacted" | "Dec 4, 2026", or "Never" in `--muted` |
| 7 | Edit | 68, padding right `--space-1` | visually empty, screen-reader text "Edit" | Edit button |
| 8 | Delete | 84, padding left `--space-1` | visually empty, screen-reader text "Delete" | Delete button |

- Header row `--head-h` high; header text `--text-small`, `--weight-semibold`, `--muted`, left-aligned.
- Body rows `--row-h` high; text `--text-body`, `--fg`.
- Every cell: padding `0 var(--space-3)` (columns 7 and 8 as above, with `overflow: visible`; column 0 has no
  padding and centres its box), vertical centre, 1px `--line` bottom border (none on the last row).
- Long text stays on one line and ends with an ellipsis (`overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap`); the Name, Company and Email cells carry the full text in `title`.
- Row under the pointer: every cell `--row-hover`. Selected row: every cell `--row-selected` (hover doesn't change
  it).

### Pager

- A `<nav aria-label="Pages">`. Range line: `--text-label`, `--muted`, tabular, margin 0.
- Page buttons in a row, gap `--space-2`: **Previous**, one button per page ("1", "2", "3"), **Next**. Each is a
  secondary button `--page-btn` high, at least `--page-btn` wide, padding `0 var(--space-3)`, text centred.
- Current page: `--accent` fill and edge, `--on-fill` text, `aria-current="page"`; under the pointer
  `--accent-hover` fill and edge.
- At an end, Previous (page 1) or Next (last page) is **disabled**: text `--fg-disabled`, fill `--bg`, edge
  `--line`, `cursor: default`, no hover change. It stays in the Tab order with `aria-disabled="true"` and does
  nothing when pressed (use `aria-disabled`, not the `disabled` attribute).
- Accessible names: "Previous page", "Page 1" …, "Next page".
- With one page of results, the pager shows Previous (disabled), "1" (current), Next (disabled).

---

## 3. Components

### Buttons

| Kind | Look |
|---|---|
| secondary (default) | `--surface` fill, 1px `--line` edge, `--fg` text, `--text-body`, min height `--control-h`, padding `0 var(--space-4)`, radius `--radius-control`, gap `--space-2` between text and chevron, `white-space: nowrap`; hover fill `--hover` |
| primary | `--accent` fill and edge, `--on-fill` text; hover `--accent-hover` fill and edge |
| danger | `--err` fill and edge, `--on-fill` text; hover `--err-hover` fill and edge |
| danger text | secondary with `--err` text (the selection bar's Delete) |
| row (Edit, Delete) | secondary, min height `--row-btn-h`, padding `0 var(--space-3)`, `--text-small` |
| selection bar | secondary, min height `--control-h-sm`, padding `0 var(--space-3)`, `--text-label`; hover: fill stays `--surface`, edge turns `--field-line` |
| sort | no fill, no edge, colour inherits the header's `--muted` (`--fg` when its column is sorted or under the pointer), weight and size inherit, min height `--row-btn-h`, padding `0 var(--space-1)`, `margin-left: calc(-1 * var(--space-1))` so the text lines up with the column, gap `--space-1` before the arrow |

Hover styles apply only under `@media (hover: hover)`.

Sort arrow: a slot `--arrow-w` wide, text centred, after the label: "↑" while that column is ascending, "↓" while
descending, empty otherwise. An unsorted sort button under the pointer or with keyboard focus shows "↕" in
`--muted` in the slot.

Cursor: `pointer` on every button, on each checkbox and its whole cell, on list options and menu items, and on the
search field's clear (×) button. `default` on a disabled Previous/Next, on a calendar day after today, on a disabled month chevron and on a blank
calendar cell; `pointer` on the calendar button, the month chevrons and every other calendar day. `text` on the date
field's box. Text fields
keep the text cursor.

### Focus ring

Every focusable control: `outline: var(--focus-w) solid var(--accent); outline-offset: 1px`, on `:focus-visible`.
Exceptions:
- list options and menu items show focus as their `--accent` fill (no ring);
- a grid cell that takes focus itself draws the ring inside the cell:
  `outline-offset: calc(-1 * var(--focus-w))` (section 5, Grid);
- the date field: the whole box takes the ring while one of its parts has keyboard focus; the part itself shows
  the `--accent` fill (below). The calendar button inside it takes its own ring (the box takes none then).
- calendar days and month chevrons take the normal ring (2px, offset 1px), also on the selected day, where it sits
  1px outside the `--accent` fill.

### Text field (search, Name, Company, Email, Phone)

Height `--control-h`, width 100% of its slot, padding `0 var(--space-3)`, 1px `--field-line` edge, radius
`--radius-control`, `--surface`, `--text-body`, `--fg`. Placeholder `--muted`. Hover edge `--field-line-hover`.
Invalid (`aria-invalid="true"`) edge `--err` (also under the pointer). Edge colour changes over `--dur-fast`.
`autocomplete="off"` on every field. Email is `type="email"` with `spellcheck="false"`; Phone is `type="tel"`.

Search: `type="search"`, placeholder "Search name, company or email", the browser's own clear (×) button kept.
Icon: a magnifier, `--icon` square, colour `--muted`, `--space-3` from the left edge and centred vertically, never
taking the pointer; text starts at `calc(var(--space-3) + var(--icon) + var(--space-2))` (36). The icon is a circle
(centre 7,7, r 5) and a line from 11,11 to 14.5,14.5 in a 16 × 16 box, stroke 1.75, round caps, drawn in `--muted`
(a mask over a `--muted` fill, or inline SVG with `stroke="currentColor"`).

### Select (Status and Owner filters; Owner and Status in the dialog)

- Closed: a button the full width of its slot (`--filter-w` in the toolbar, the column in the dialog), field look
  (`--field-line` edge, `--surface` fill, padding `0 var(--space-3)`, radius `--radius-control`), value text on the
  left (ellipsis if long), chevron on the right (`justify-content: space-between`).
- Under the pointer only the edge changes, to `--field-line-hover`; the fill stays `--surface`.
- Chevron (here and on Change status): a `--chev` square showing two of its edges (right and bottom),
  `--chev-edge` thick, in `--muted`, turned so it points down (`translateY(-2px) rotate(45deg)`); while open it
  points up (`translateY(2px) rotate(-135deg)`).
- Open list: just below the trigger (`--space-1` gap), left-aligned, at least as wide as the trigger, above the
  page (`z-index` over the table), padding `--space-1`, `--surface`, 1px `--line`, radius `--radius-box`,
  `--shadow-pop`, `--text-body`, no bullets. Options: padding `var(--space-1) var(--space-3)`, radius
  `--radius-sm`, one line. The highlighted option: `--accent` fill, `--on-fill` text. The chosen option (when not
  highlighted): `--weight-semibold`, `--accent` text.
- Options: Status filter "All statuses", "Lead", "Prospect", "Customer", "Inactive"; Owner filter "All owners",
  "Ayesha Khan", "Daniel Ortiz", "Mei Chen", "Sofia Rossi"; dialog Owner the four people; dialog Status the four
  statuses.
- An APG select-only combobox: focus stays on the trigger while the list is open, the highlighted option is the
  trigger's `aria-activedescendant` (ui-sdk page: its Select with `virtual-focus`). Keys in section 5.
- Accessible name: its visible label ("Status", "Owner") plus its value.

### Selection bar

A group (`role="group"`, named "Selected contacts"): flex row, centred vertically, gap `--space-2`, padding
`var(--space-1) var(--space-1) var(--space-1) var(--space-4)` (4 top, right and bottom, 16 left), fill
`--bulk-bg`, radius `--radius-box`, no edge. Height: `--control-h-sm` + 2 × `--space-1` = 40.

Left to right:
1. The count, "3 selected": `--text-body`, `--weight-semibold`, `--fg`, tabular, margin right `--space-2`.
2. **Change status** with its chevron (a menu button), 3. **Delete** (danger text), 4. **Clear**: selection-bar
   buttons. Accessible names: "Change status", "Delete selected", "Clear selection".

### Change status menu

Opens below Change status (`--space-1` gap), left-aligned with it, at least `--menu-min-w` wide, the same look as
a select list. Items "Lead", "Prospect", "Customer", "Inactive" (no chosen mark), `role="menuitem"`; the menu is
named "Change status to". The focused item has the `--accent` fill and `--on-fill` text and no ring. Keys in
section 5.

### Checkbox

Box `--check` square, `--check-edge` `--field-line` edge, radius `--radius-sm`, `--surface`. Hover (unchecked)
edge `--field-line-hover`. Checked and mixed: `--accent` fill and edge, glyph `--glyph` square centred, in
`--on-fill`:
- check: path `M2.5 6.2 L4.9 8.6 L9.5 3.8` in a 12 × 12 box, stroke 2, round caps and joins;
- mixed: a line from 3,6 to 9,6, stroke 2, round caps.

The whole cell is the click target (48 wide, `--head-h` high). Accessible names: header "Select all contacts on
this page"; row "Select <Name>".

### Status pill

Text, not a control: `display: inline-flex`, centred, height `--pill-h`, padding `0 var(--space-2)`, radius
`--radius-pill`, `--text-small`, `--weight-medium`, the status's `-bg` fill and `-fg` text.

### Date field with calendar (Last contacted)

A date picker: the typed `mm / dd / yyyy` parts, plus a calendar button at the end of the box that opens a month
calendar under it. One look and one set of keys on both pages.

- **ui-sdk page:** its Date Picker (`ui-date-picker`, `locale="en-US"`, `weekday-format="two-letter"`,
  `max` = the computer's local today, `min="1900-01-01"`) holding its Date Input (`ui-date-input`, `locale="en-US"`)
  in place of the picker's own text input, its trigger (`ui-date-picker-trigger`) and its content
  (`ui-date-picker-content`, anchored to the field's box, `align="end"`, 4px gap) with the Calendar parts (Previous,
  heading, Next, grid). Write no `ui-date-picker-input`, no hint and no Clear. The page keeps the two in step: a day
  picked in the calendar fills the Date Input; a change in the Date Input sets the picker's value to that date when
  it is a real date from 1900-01-01 to today, else to `null`. Styled to this look; the typing rules below that the
  bare Date Input doesn't follow are added by the page.
- **Plain page:** hand-built, never `<input type="date">`; the calendar copies ui-sdk's Calendar (section 5).

Look:
- One box like a text field: height `--control-h`, width 100% of its slot, 1px `--field-line` edge, radius
  `--radius-control`, `--surface` fill, padding `0 var(--space-2)`, `cursor: text`, flex row, centred vertically.
  Hover: edge `--field-line-hover`. Error: edge `--err` (also under the pointer).
- Inside, always `mm / dd / yyyy` (en-US order), then the calendar button at the right end. No format hint anywhere.
- Parts: month and day `--date-part-w` wide, year `--date-year-w`, all `--date-part-h` high, padding
  `0 var(--space-1)`, radius `--radius-sm`, no edge, no fill, text centred, `--text-body`, tabular digits, no text
  caret, no transition.
- Separators "/" in `--muted`, `calc(var(--space-1) / 2)` (2px) on each side.
- An empty part shows its placeholder ("mm", "dd", "yyyy") in `--muted`.
- The focused part: `--accent` fill, `--on-fill` text and placeholder (6.33:1). While a part has keyboard focus the
  whole box takes the focus ring (2px `--accent`, offset 1px).
- The label "Last contacted" sits above like every field label; pressing it focuses the month. A press on the box
  or between parts focuses the nearest part (not on the calendar button, which does its own thing).
- **Calendar button**, last in the box: `--date-part-h` square (28 × 28), pushed to the right end (`margin-left:
  auto`), `calc(var(--space-1) / -2)` (−2px) right margin so it sits 6px from the box's right edge, no edge, no fill,
  radius `--radius-sm`, padding 0. Glyph: a 16px (`--icon`) calendar outline in `--muted` (a rounded rectangle 12 × 11
  at x 2, y 3, corner 1.5; a line across at y 6.5; two rings 3 long at x 5.5 and 10.5 from y 1.5; stroke 1.5, round
  caps), drawn as a mask over `--muted`, or the kit's own calendar icon at the same size and colour. Under the
  pointer and while its calendar is open: `--hover` fill. Keyboard focus: its own ring (the box takes none). It
  keeps its look when the field shows an error (only the box edge turns `--err`).

### Calendar (opens from the calendar button)

A non-modal popup (`role="dialog"`, named "Choose date") beside the date field's box: its right edge lines up with
the box's right edge, `--space-1` (4px) from it. It hangs outside the dialog, over the backdrop, like the select
lists.

**Which side.** The same rule on both pages (ui-sdk's Date Picker does it with its default 8px collision padding):
- The side is chosen each time the calendar is placed: when it opens, and again each time the month shown changes
  (Previous, Next, or a key that moves onto another month). It goes **below** the box if its height fits there
  with 8px (`--space-2`) to spare at the window's bottom edge; otherwise **above** the box (4px above it).
- Below, its height is capped to that room (its bottom never closer than 8px to the window's bottom edge) and the
  calendar scrolls inside (`overflow-y: auto`). The capped height is what counts as its height, so once below it
  stays below while open: a taller month reached while open is cut to the room and scrolls.
- Above, it is capped the same way at the window's top edge, and it moves below as soon as the month shown fits
  there.
- At 1440 × 900 in the dialog, with no errors showing (the box at y 553 to 593), it sits at x 698 to 976:
  - a month of 4 or 5 weeks (270px tall; 234px for 4 weeks) opens below, y 597 to 867;
  - a month of 6 weeks (306px; August 2026, May 2026, March 2024) opens above, y 243 to 549 (picture
    calendar-above);
  - opened below and turned to a 6-week month (December, then Previous four times to August 2026): stays below,
    y 597 to 892, 295px tall, and scrolls by 11px;
  - opened above on August 2026, then Previous to July (5 weeks): moves below, y 597 to 867.

- Box: `--surface`, 1px `--line` edge, radius `--radius-box`, `--shadow-pop`, padding `--space-3`. Width follows the
  grid: 7 × `--cal-day` + padding + edge = 278px.
- Header row (`margin-bottom: --space-2`), three items spread across: **Previous month** button, the month heading,
  **Next month** button.
  - The buttons: `--row-btn-h` square (28 × 28), no edge, no fill, radius `--radius-sm`, padding 0; a chevron like
    the selects' (`--chev` square, `--chev-edge` stroke, `--muted`) turned to point left (`rotate(135deg)`, nudged 1px
    right) or right (`rotate(-45deg)`, nudged 1px left). Under the pointer: `--hover` fill. Disabled: the chevron in
    `--fg-disabled`, no fill under the pointer, `cursor: default`, `aria-disabled="true"` (it stays focusable and a
    press does nothing). Next is disabled while the month shown is the current month; Previous while it is January
    1900.
  - The heading: month and year in full ("December 2026"), `--text-body`, `--weight-semibold`, `--leading-body`,
    `--fg`; a heading (level 2) with `aria-live="polite"`, so a month change is read out.
- Grid: 7 columns of `--cal-day`, no gaps, weeks starting on Sunday.
  - Weekday row: "Su Mo Tu We Th Fr Sa", each cell `--row-btn-h` (28px) high, centred, `--text-small`,
    `--weight-medium`, `--muted`; each is a column header named by the full day ("Sunday").
  - Day rows: one row per week the month touches (4 to 6; no fixed six), days of other months left blank (an empty
    cell, nothing shown, not focusable). Each day: `--cal-day` square, number centred, `--text-label`, tabular digits,
    `--fg`, radius `--radius-control`, colour changes `var(--dur-fast) ease-out`.
  - Under the pointer (a day that can be picked and isn't selected): `--hover` fill.
  - **Today**: number in `--accent`, `--weight-bold`, and a `--today-dot` round dot in the same colour centred under
    the number, `--space-1` from the cell's bottom. On the selected day the number and dot are `--on-fill`.
  - **Selected** (the field's date): `--accent` fill, `--on-fill` text, `--weight-semibold`.
  - **After today** (disabled): `--fg-disabled` text, no fill under the pointer, `cursor: default`. They can't be
    focused or picked.
  - **Keyboard focus**: the normal focus ring (2px `--accent`, offset 1px) around the cell.
- No Clear button, no presets, no month or year selects, no Today button.

ui-sdk page: the kit renders the days of the months before and after inside the grid (`data-outside`) even with
`show-outside-days` off; style them blank and not pressable (`visibility: hidden`) so the grid matches.

Pictures: calendar-open, calendar-selected, calendar-prev-month, calendar-focus-day, date-picked (section 10).

The value is an ISO date (`2026-11-02`) or empty. Keys, the save checks and accessibility are in section 5.

### Dialog (add and edit)

Modal (`showModal`), `--dialog-w` wide (at most `calc(100vw - 2 * var(--space-4))`), padding `--space-6`, no edge,
radius `--radius-dialog`, `--shadow-dialog`, `--surface`; backdrop `--scrim`. Centred in the viewport (x 440 to
1000 at 1440). Open lists may hang outside it (`overflow: visible`). A press on the backdrop does nothing. Esc or
Cancel closes it.

Top to bottom:
1. Title (`<h2>`, `--text-title`, `--weight-bold`, `--leading-title`, margin below `--space-4`): "Add contact" or
   "Edit contact". It names the dialog (`aria-labelledby`).
2. Alert (only after a save error, section 5): margin below `--space-4`, padding `var(--space-2) var(--space-3)`,
   1px `--err` edge, radius `--radius-control`, `--err` text, `--text-label`, `role="alert"`.
3. Fields in a 2-column grid (`1fr 1fr`), gap `--space-4`:
   - row 1: Name | Company
   - row 2, full width: Email
   - row 3: Owner (select) | Status (select)
   - row 4: Phone | Last contacted (date field with calendar)

   Each field: label above (`--text-label`, `--weight-medium`, margin below `--space-1`); Name, Company and Email
   end with " (required)" in `--muted`, `--weight-regular`. Error text under the field: `--text-small`, `--err`,
   margin above `--space-1`, tied to the field with `aria-describedby`; it takes no room while empty.
4. Actions, right-aligned, gap `--space-2`, margin above `--space-6`: **Cancel** (secondary), then the primary
   button "Add contact" (add) or "Save changes" (edit), which submits the form.

### Delete confirm

Alert dialog (`role="alertdialog"`), `--confirm-w` wide, the same look as the dialog. Title (`<h2>`,
`--text-title`, margin below `--space-4`), the message (`--text-body`, margin below `--space-6`, describes the
dialog), actions right-aligned, gap `--space-2`: **Cancel** (secondary, focused when it opens), then the danger
button. A press on the backdrop does nothing. Esc or Cancel closes it.

### Empty and no-match box

Shown in place of the table and the pager. `--surface`, 1px `--line`, radius `--radius-box`, padding
`var(--space-12) var(--space-4)`, centred text. Title `<h2>` (`--text-heading`, `--weight-bold`,
`--leading-title`, margin below `--space-1`); text `--muted`, margin below `--space-4`; one secondary button,
centred.

---

## 4. Copy

Exact text, typographic quotes and apostrophes as written (’ “ ” –).

| Where | Text |
|---|---|
| browser tab | Contacts · CRM |
| page title | Contacts |
| count (all contacts, never the filtered number) | `28 contacts` · `1 contact` · `0 contacts` |
| primary button | Add contact |
| search placeholder and accessible name | Search name, company or email |
| filter labels | Status · Owner |
| filter values | All statuses · Lead · Prospect · Customer · Inactive / All owners · Ayesha Khan · Daniel Ortiz · Mei Chen · Sofia Rossi |
| selection bar | `3 selected` · Change status · Delete · Clear |
| column headers | Name · Company · Email · Owner · Status · Last contacted (Edit and Delete headers: screen-reader text only) |
| sort button names | Sort by Name · Sort by Company · Sort by Last contacted |
| row buttons | Edit · Delete (names "Edit <Name>", "Delete <Name>") |
| no date | Never |
| range line | `Showing 1–10 of 28 contacts` · `Showing 21–28 of 28 contacts` · `Showing 21 of 21 contacts` (the page has one row, more than one in all) · `Showing 1 contact` (one in all) · empty when nothing shows |
| pager | Previous · 1 · 2 · 3 · Next |
| no contacts | title "No contacts yet" · text "People you add show here, with their company, owner and status." · button "Add your first contact" |
| no match | title "No contacts match" · text "Nothing found [for “<search>”] [in <Status>] [owned by <Owner>]. Try another search or filter." (each bracket only when that part is set, joined by single spaces; the search as typed, trimmed) · button "Clear search" (search only) / "Clear filters" (filters only) / "Clear search and filters" (both) |
| dialog titles | Add contact · Edit contact |
| field labels | Name (required) · Company (required) · Email (required) · Owner · Status · Phone · Last contacted |
| date placeholders | mm · dd · yyyy |
| calendar button name | `Choose date` (the field holds no usable date) · `Choose date, Friday, December 4, 2026` (the field holds a real date from 1900 to today: "Choose date, " then the date as `toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })`) |
| calendar | dialog name "Choose date" · buttons "Previous month", "Next month" (no visible text) · heading "December 2026" (`{ month: 'long', year: 'numeric' }`) · weekday letters Su · Mo · Tu · We · Th · Fr · Sa (names Sunday … Saturday) · each day named by its full date, "Thursday, December 10, 2026" |
| dialog buttons | Cancel · Add contact (add) / Save changes (edit) |
| Name error | Enter a name |
| Company error | Enter a company |
| Email errors | Enter an email address (empty) · Enter an email address like name@company.com (doesn't look like one) |
| Last contacted errors | Enter a full date or leave it empty · Enter the year in full, like 2026 · That date doesn’t exist · Enter today or an earlier date |
| save error, add | The contact wasn’t saved: this browser is blocking storage for this page. Allow site data for this page, then select Add contact again. |
| save error, edit | The contact wasn’t saved: this browser is blocking storage for this page. Allow site data for this page, then select Save changes again. |
| delete one | title "Delete this contact?" · text "<Name> (<Company>) will be deleted. This can’t be undone." · button "Delete contact" |
| delete several | title "Delete N contacts?" · text "<names> will be deleted. This can’t be undone." · button "Delete N contacts" |
| confirm cancel | Cancel |

Names in "delete several": up to 3 names, then "and N more". 2: "A and B"; 3: "A, B and C"; 5: "A, B, C and 2
more". Names in the order the rows show.

### Screen-reader announcements

One polite status region (`role="status"`, visually hidden with `position: absolute; width: 1px; height: 1px;
overflow: hidden; clip-path: inset(50%); white-space: nowrap`, so it never changes the page's size). Empty it, then
set the text on the next frame, so a repeat is read again.

| After | Text |
|---|---|
| a row's box, the header box, Space on a row | `3 selected` (the total) |
| Clear | `Selection cleared` |
| sort | `Sorted by Last contacted, descending` / `… ascending` (the column's visible name) |
| page change | `Page 2 of 3` |
| add | `Added Nadia Rahman` |
| save an edit | `Saved Olivia Bennett` |
| delete one | `Deleted Marcus Lee` |
| delete several | `Deleted 3 contacts` |
| Change status | `3 contacts moved to Customer` / `1 contact moved to Customer` |

---

## 5. Behaviour

### Data and storage

- Saved in `localStorage` under the key `contacts.v1` as JSON:
  `{"contacts":[{"id":1,"name":"…","company":"…","email":"…","phone":"…","owner":"…","status":"…","lastContacted":"2026-12-04"}, …],"nextId":29}`.
  `phone` is `""` when none; `lastContacted` is an ISO date or `null`.
- First load (the key is missing): the 28 sample contacts (section 9), ids 1 to 28, `nextId` 29, written at once.
  **Removing the key and reloading brings back the 28 samples**; the timing runs start from that.
- The key holds an empty list: show "No contacts yet" (never re-seed).
- The key can't be read as that shape: start from the samples and write them.
- Written after every add, edit, delete and Change status. Data stays after a reload.
- The list's own order (no sort) is the saved order; a new contact goes to the top.
- Search, filters, sort, page and selection are not saved: a reload starts at page 1, no search, All statuses, All
  owners, no sort, nothing selected.

### Storage refused (decided at approval)

- **Save in the dialog**: when writing to storage throws (blocked or full), the list does not change, the dialog
  stays open with everything typed, the alert shows the save-error text at the top of the dialog, and focus goes to
  the save button. Pressing it again once storage works saves normally. The alert is hidden the next time the
  dialog opens. To test: in the console,
  `Storage.prototype.setItem = () => { throw new DOMException("Blocked", "SecurityError") }`, then Save.
- **Delete and Change status**: no message (only the dialog shows the save error). The page catches the error and
  carries on: the change shows on screen as usual, and it is not kept after a reload.

### Header count

The count after "Contacts" is every saved contact, not what the search or filters show: "28 contacts" while a
search shows 1.

### Search and filter

- Search matches as you type (every keystroke): the trimmed text, ignoring case and accents, found anywhere in the
  name, company or email. "tomas" finds Tomás Rivera, "zoe" Zoë Laurent, "chloe" Chloé Dubois, "garcia" Mateo
  García; an accented query ("García") matches too. (Fold both sides: Unicode NFD, drop combining marks
  U+0300–U+036F, lower case.)
- The Status filter shows one status or All statuses; the Owner filter one owner or All owners. All three combine
  (AND).
- Any search keystroke or filter choice goes to page 1 and clears the selection.
- **No match**: the header and toolbar stay; the table and pager are hidden and the no-match box shows. Its button
  resets the search and both filters (search empty, All statuses, All owners), goes to page 1, and puts focus in
  the search field.
- **No contacts at all**: the toolbar, table and pager are hidden; the header (title, "0 contacts", Add contact) and
  the no-contacts box show. "Add your first contact" opens the add dialog.
- Hidden means `display: none` (`[hidden] { display: none !important }`), proved by computed display, never by the
  attribute alone.

### Sort

- Name, Company and Last contacted sort. The first press on a column sorts ascending (A–Z, oldest first); each
  press after flips it. One column at a time; another column's first press starts it ascending.
- Name and Company compare with `a.localeCompare(b, 'en')` (English order, accents sort with their base letter).
  Last contacted compares the ISO dates; "Never" counts as older than every date (first when ascending, last when
  descending). Equal values keep the saved order (the two Northwind Traders contacts).
- The sorted column's header cell has `aria-sort="ascending"` or `"descending"`; the others have none.
- Sorting goes to page 1, clears the selection, and keeps focus on the sort button.

### Pages

- 10 rows a page. Pages count what the search and filters show: 28 contacts → 3 pages (10, 10, 8).
- A page button goes to that page; Previous/Next one page; at an end they do nothing (disabled look).
- Changing page clears the selection. Focus stays on the button pressed (an end step keeps focus on it, now
  disabled).

### Selection

- A row's box selects or clears that row.
- **The header box** acts on the rows of this page only: when none or some are selected (mixed), a press selects
  all of them; when all are selected, a press clears them. It shows checked when every row of the page is
  selected, mixed when some are, empty otherwise.
- The selection holds rows of this page only. It clears on every search keystroke, filter change, sort and page
  change, after Change status, after a save, and after Clear; deleted rows leave it.
- The selection bar shows while 1 or more rows are selected; its count is the number selected.
- **Change status** applies the chosen status at once, with no confirm, to every selected contact; the selection
  clears.
- The bar's **Delete** asks to delete the selected rows shown on this page.

### Add and edit

- **Add contact** (header or "Add your first contact") opens the dialog empty: Name, Company, Email, Phone and Last
  contacted empty, **Owner "Ayesha Khan", Status "Lead"**. No errors, no alert. Focus in Name.
- **Edit** opens it filled from the row (the date as `mm / dd / yyyy`). Focus in Name.
- Checks, run on Save:
  - Name and Company: trimmed; empty → their error.
  - Email: trimmed; empty → "Enter an email address"; not matching `^[^\s@]+@[^\s@]+\.[^\s@]+$` → "Enter an email
    address like name@company.com".
  - Phone: optional, trimmed, no format check.
  - Last contacted: the date checks below.
- Errors appear only after the first Save: every invalid field gets its error text and red edge
  (`aria-invalid="true"`), and focus goes to the first invalid field in form order (Name, Company, Email, Last
  contacted; for the date, its month). After that first Save, each error clears as soon as its field becomes valid
  (while typing) and is re-checked when you leave the field (so a field broken again shows its error on leaving).
- Save with no errors: the contact is saved (name, company, email and phone trimmed), the dialog closes, and the
  saved contact is always shown: if the search or a filter would hide it, the search and both filters reset; the
  list goes to the page that holds it (a new contact is at the top of the saved order); the selection clears; focus
  goes to that contact's Edit button.
- Cancel or Esc: nothing saved; focus returns to the control that opened the dialog.
- Enter in any text field or date part of the dialog submits it, as Save does. Enter on a select opens it (closed)
  or picks the highlighted option (open) instead. Enter on the calendar button opens or closes the calendar; Enter
  in the calendar picks the focused day (or presses a month button); neither submits.

### Last contacted: keys

The same on both pages (these are ui-sdk Date Input's keys, checked live on 0.1.0-beta.24; the plain page copies
them):

- **Digits** fill the part and move to the next part when it is full (month and day 2 digits, year 4) or when the
  digit can't start a longer number (month 2–9 → 02–09, day 4–9 → 04–09).
- A second digit that would pass the part's top starts the part over: month 1 then 3 → 03, day 3 then 5 → 05. So a
  month of 13 can't be typed.
- **Day: any 1 to 31 can be typed, whatever the month or year.** A typed day stays as typed and is never moved to
  the month's last day by typing a month or year afterwards: 02 / 31 / 2026 stays on screen and Save shows "That
  date doesn’t exist". (The bare ui-sdk Date Input turns 02 then 31 into 02 / 03 and moves the 1 into the year, and
  moves a typed 31 to 29 when the month is typed after it; the ui-sdk page must stop both.)
- 0 then 0 leaves the part empty and moves on.
- **A month or day holding only 0 empties when focus leaves it** (Tab, an arrow, "/", a press elsewhere), so the
  date is half-typed and Save shows "Enter a full date or leave it empty". A lone 0 still in the part when Enter is
  pressed counts as empty in the same way. It is never saved: 0 / 15 / 2026 and 02 / 0 / 2026 can't be stored.
- A fifth year digit starts the year over.
- **"/", "-" or "."** moves to the next part, padding a one-digit month or day (1 → 01). On an empty part it does
  nothing.
- **ArrowLeft / ArrowRight** move between parts (no wrap).
- **Tab / Shift+Tab** stop on each part (month, day, year), then leave the field.
- **ArrowUp / ArrowDown** step by one and wrap: month 1–12; day 1 to the month's last day (29 for February with no
  year yet; 31 with no month yet); year 1–9999. On an empty part they start at today's month, day or year. On a day
  the month doesn't have (31 in February 2026), they step from that month's last day: ArrowUp → 01, ArrowDown → 27.
- **PageUp / PageDown** step month by 3, day by 7, year by 5, wrapping the same way. On an empty part they give
  today's month, day or year (as ArrowUp/ArrowDown do).
- **Home / End** go to the part's first and last value (month 01 and 12; day 01 and the month's last, 31 with no
  month yet; year 0001 and 9999).
- **Backspace**: a part still being typed loses its last digit; a full part empties; an empty part moves back to
  the previous part.
- **Delete** empties the part.
- Letters and other characters do nothing.
- Focusing a part and typing replaces it.
- **Paste**: a date pasted into any part, as `2026-11-02` or `11/02/2026`, fills every part. Pasted text that isn't
  a real date (a bad shape, month 13, 31 Feb) is ignored.
- A one-digit part left by Tab or an arrow shows as typed ("1"), on both pages, as ui-sdk does (a lone 0 is the
  exception above).

### Last contacted: the calendar

The same on both pages. These are ui-sdk's Date Picker and Calendar behaviours, run with real keys on release
0.1.0-beta.24 with `max` = today; the plain page copies them.

- **Opening.** A press on the calendar button, or Enter or Space on it, opens the calendar; pressing it again while
  open closes it (focus stays on the button). Typing keys in the date parts never open it.
- **Where it opens.** If the field holds a real date from 1900-01-01 to today, the calendar shows that date's month
  with that day selected and focused. Otherwise (empty, half-typed, a day the month doesn't have, a year before
  1900, a date after today) it shows the current month with nothing selected and focus on today. Today is the
  computer's local date, read when the calendar opens.
- **Days after today** are disabled: shown in `--fg-disabled`, not focusable, a press does nothing. Next month is
  disabled on the current month. Before 1900-01-01 the same, with Previous disabled on January 1900.
- **Keys on a day** (the grid has one Tab stop, the focused day):
  - ArrowLeft / ArrowRight: one day back or on. ArrowUp / ArrowDown: one week.
  - Home / End: the first (Sunday) or last (Saturday) day of that week.
  - PageUp / PageDown: one month back or on, the same day number, or the month's last day when it has fewer
    (Mar 31 → PageUp → Feb 28). Shift+PageUp / Shift+PageDown: one year, the same way.
  - A move that would land after today lands on today (Dec 5 → ArrowDown → Dec 10; Dec 6 → End → Dec 10;
    Dec 6 → PageDown → Dec 10; on today, ArrowRight stays). The same at 1900-01-01 going back.
  - Moving onto a day of another month turns the calendar to that month (the heading changes and is read out).
  - Enter or Space picks the focused day: the field fills (`mm / dd / yyyy`, two-digit month and day), the calendar
    closes, and focus goes back to the calendar button, now named with the date.
- **Escape** closes the calendar with nothing changed from the day, the Previous or Next month button, or the
  calendar button, and focus goes to (or stays on) the calendar button. It closes only the calendar, never the
  dialog; a second Escape closes the dialog as usual.
- **Tab** inside the calendar: Previous month, Next month (also when disabled), then the focused day. Tab from the
  day leaves the calendar, closes it, and moves on to Cancel. Shift+Tab from Previous month goes back to the
  calendar button and the calendar stays open; Tab from the calendar button goes to Previous month.
- **Focus leaving closes it.** Focus moving anywhere other than the calendar or its button closes it with nothing
  changed: Shift+Tab from the calendar button to the date's year included, and Tab from the day to Cancel. (Close it
  on the Tab or Shift+Tab key as well as on focus leaving.)
- **Leaving the window** (another app or another browser tab) closes it with nothing changed; if focus was in the
  calendar, it goes to the calendar button.
- **Previous / Next month** (a press, or Enter or Space on the button) turns one month; focus stays on the button.
  The grid's Tab stop then becomes the selected day if it is in the month shown, else today if it is, else the 1st
  (value Dec 4: Previous → Nov 1, Previous → Oct 1, Next → Nov 1, Next → Dec 4; value Nov 20: Next → Dec 10,
  today). This differs from PageUp/PageDown on a day, which keep the day number (above).
- **Pointer.** A press on a day picks it (same as Enter).
  A press on a disabled day or chevron does nothing. A press anywhere outside the calendar and its button (a date
  part, another field, the dialog) closes it with nothing changed.
- **Errors.** A picked day is always a real date not after today, so after the first Save its error clears at once
  (the usual rule: errors clear as soon as the field is valid). Opening, moving and closing without picking change
  nothing.
- The calendar closes whenever the dialog closes (Cancel, Escape, Save) and when a select in the dialog opens.
- No animation: it appears and disappears at once.

### Last contacted: checks on Save

Empty (no part filled) is fine and saves `null` ("Never"). Otherwise, in this order, the first that applies:

1. some parts filled but not all → "Enter a full date or leave it empty"
2. year before 1900 → "Enter the year in full, like 2026"
3. a day the month doesn't have (31 Feb, 29 Feb 2026, 31 Apr) → "That date doesn’t exist"
4. after the computer's local today → "Enter today or an earlier date" (today itself is fine)

The saved value is exactly the date shown (no shifting into another month or year).

Accessibility: the field is a group named "Last contacted"; the parts are spinbuttons named "month", "day", "year"
(`aria-valuemin`/`aria-valuemax` 1–12, 1–31, 1–9999, `aria-valuenow` the number, `aria-valuetext` the shown text
or "Empty"); each part is described by the error text (`aria-describedby`) and marked `aria-invalid="true"` with
it; the box takes the `--err` edge.

### Delete

- A row's Delete asks for that contact; the selection bar's Delete asks for the selected contacts.
- The confirm opens with focus on Cancel. Cancel or Esc: nothing deleted; focus returns to the control that opened
  it.
- Delete confirmed: the contacts are removed, saved, and leave the selection.

### Keyboard and focus (one list for both pages)

**Tab order** (no positive `tabindex`): Add contact, search, Status filter, Owner filter, [Change status, Delete,
Clear while the bar shows], the grid (one stop), Previous, the page buttons, Next. With no match: Add contact,
search, the filters, the no-match button. With no contacts: Add contact, "Add your first contact".

**Grid** (the table is an APG data grid on both pages; the ui-sdk page builds it with `createGridFocus`):
- `role="grid"`, named "Contacts", `aria-multiselectable="true"`; rows `role="row"` with `aria-selected` on body
  rows; header cells `role="columnheader"`, body cells `role="gridcell"`.
- Coordinates: row 0 is the header row, rows 1 to 10 the body rows of the page; columns 0 to 8 as in the column
  table. A cell with a control (the boxes, the sort buttons, Edit, Delete) puts focus on that control; every other
  cell (Email, Owner, Status and the Edit/Delete headers; Name, Company, Email, Owner, Status and Last contacted in
  the body) takes focus itself.
- **One Tab stop.** Tab reaches the grid once, on its active cell; Tab again leaves it for the pager. Before the
  grid is first entered the active cell is row 0, column 0 (the header box). The active cell is kept when focus
  leaves. The header row is part of the grid.
- **Arrow keys** move one cell; they stop at the edges (no wrap).
- **Home / End**: first / last cell of the row. **Ctrl+Home / Ctrl+End** (Cmd on a Mac): first / last cell of the
  grid (row 0 column 0; the last row's Delete).
- **PageUp / PageDown**: 10 rows up / down, stopping at the header row and the last row.
- **Space**: on a body row's text cell, selects or clears that row (as its box does), focus stays on the cell; on a
  header text cell, nothing; on a box, toggles it; on a button, presses it.
- **Enter**: on Edit opens the edit dialog; on Delete opens the delete confirm; on a sort button sorts. On any other
  cell Enter does nothing.
- When the page, sort, search or filter changes, the active cell keeps its column and moves to the last row if its
  row no longer exists.
- Whenever code moves focus into the grid (after a dialog closes, a save, a delete, Clear, a sort), that cell
  becomes the grid's active cell (its tab stop). Set this in code when you move focus, not only from a focus event.
- **Focused-cell look**: a cell that takes focus itself shows the ring drawn inside the cell
  (`outline: var(--focus-w) solid var(--accent); outline-offset: calc(-1 * var(--focus-w))`). A cell that focuses
  its control shows that control's normal ring. Nothing else changes: no row fill, no mark while focus is outside
  the grid.

**Selects** (both filters; Owner and Status in the dialog):
- Closed: ArrowDown or ArrowUp opens it with the chosen option highlighted; Enter or Space (or a click) opens it the
  same way.
- Open: ArrowDown/ArrowUp move the highlight and wrap at the ends; Home/End go to the first/last option; Enter or
  Space chooses the highlighted option and closes; Escape closes without choosing (inside a dialog it closes only
  the list, never the dialog; a second Escape closes the dialog); Tab closes without choosing and moves on; a press
  outside closes it. Choosing returns focus to the trigger. The pointer highlights an option on hover; a click
  chooses it.
- **Typeahead**: on a **closed** select, typing chooses the next option starting with what was typed, without
  opening, and a filter applies at once (page 1, selection cleared). On an **open** select, typing moves the
  highlight only. Keys typed within 500 ms form one query ("so" → Sofia Rossi); the same letter again steps to the
  next match and wraps (closed Owner filter on All owners: "a" → Ayesha Khan, "a" again → All owners); a longer query stays on the current
  option while it still matches; case and accents are ignored; Space joins a query already in progress (otherwise
  Space opens or chooses). Matching starts after the chosen (closed) or highlighted (open) option. Examples on the
  closed Status filter: "c" → Customer, then "a" → All statuses.
- Choosing an option in a filter (by key, click or typeahead) goes to page 1 and clears the selection.

**Change status menu** (APG menu button):
- On Change status: Enter, Space or ArrowDown opens the menu with the first item focused; ArrowUp opens it with the
  last item focused; a click opens it with the first item focused (a second click closes it).
- In the menu: ArrowDown/ArrowUp move and wrap; Home/End go to the first/last item; a letter moves to the next item
  starting with it (wrapping); Enter or Space applies the item; Escape closes and returns focus to Change status;
  Tab closes it and moves on; a press outside closes it. The pointer focuses an item on hover; a click applies it.

**Dialogs**:
- The add/edit dialog opens with focus in Name; the delete confirm opens with focus on Cancel.
- Tab order in the add/edit dialog: Name, Company, Email, Owner, Status, Phone, the date's month, day and year, the
  calendar button, [while the calendar is open: Previous month, Next month, the focused day], Cancel, the save
  button.
- Tab and Shift+Tab stay inside an open dialog.
- Escape closes an open select list or the calendar first (section 5); with none open, Escape or Cancel closes
  the dialog and returns focus to the control that opened it (Add contact, "Add your first
  contact", the row's Edit or Delete, or the selection bar's Delete).
- A press on the backdrop does nothing.

**Focus after a change to the list** (always a visible control, never something hidden or removed):

| After | Focus goes to |
|---|---|
| delete one | the Delete button of the row that was below it on the page; if it was the page's last row, the row above it (even when a row from the next page moves up into the gap); if it was the page's only row and this isn't page 1, the list goes back a page and focus goes to that page's last row's Delete |
| delete several | the header box |
| Change status | the header box (the menu and the bar are gone; on the ui-sdk page move focus there yourself after the menu has closed, since ui-sdk's Menu would return it to its removed trigger) |
| Clear (selection bar) | the header box |
| Clear search / Clear filters (no-match box) | the search field |
| a page button, Previous, Next | stays on the button pressed |
| sort | stays on the sort button |
| save (add or edit) | the saved contact's Edit button |
| Cancel or Esc in a dialog | the control that opened it |
| **fallback**, when the target is gone | the header box; else the empty box's button ("Add your first contact" or the no-match button); else Add contact |

So deleting the last contact puts focus on "Add your first contact"; a Change status that moves every shown row out
of the Status filter puts focus on the no-match button.

---

## 6. Accessibility

- Every control has a visible focus ring (section 3) that is never covered by anything.
- Names as in the copy table; the table is named "Contacts" (`aria-label`); the selection bar group "Selected
  contacts"; the menu "Change status to".
- Dialogs are named by their title; the confirm is `role="alertdialog"` described by its message; focus stays
  inside a modal dialog.
- Hidden things are hidden by `display: none` (check computed display, not only the attribute).
- Contrast is in the token table; targets are at least 24 × 24 (row buttons 28 high, checkbox cells 48 × 44, date
  parts 34 × 28, calendar button and month chevrons 28 × 28, calendar days 36 × 36).
- The calendar button: a `button` with `aria-haspopup="dialog"`, `aria-expanded` (true while open),
  `aria-controls` the calendar, named as in section 4. The calendar: `role="dialog"` named "Choose date" (not modal;
  focus is not trapped). Its month grid: `role="grid"` named by the month ("December 2026"), rows `role="row"`,
  weekday cells `role="columnheader"` named by the full day, day cells `role="gridcell"` named by the full date,
  with `aria-selected` (true on the field's date), `aria-current="date"` on today and `aria-disabled="true"` on days
  after today. One day has `tabindex="0"`, the rest `-1`; set it where code moves focus, not from focus events.
- No live region or hidden text changes the page's size.

---

## 7. Agent bridge

Nothing of any agent bridge is on screen, on either page: no Dev button, no panel, no badge, no extra control, no
layout room kept for one. The pictures in this folder are the whole page on both builds.

---

## 8. States not drawn

- Loading: none (the data is local and instant).
- Dark mode: none.
- Phone and tablet: out of scope (1440 only).

---

## 9. Sample data (first load)

28 contacts, in this saved order (ids 1 to 28). Phone "(none)" is saved as `""`; Last contacted "(none)" is saved
as `null` and shows "Never". Each owner has 7; statuses: Lead 8, Customer 8, Prospect 7, Inactive 5. Two people at
Northwind Traders (1, 6); two similar names (Sara Ahmed 3, Sarah Ahmad 12); accented names (Tomás, Chloé, Zoë,
García).

| id | Name | Company | Email | Phone | Owner | Status | Last contacted |
|---|---|---|---|---|---|---|---|
| 1 | Olivia Bennett | Northwind Traders | olivia.bennett@northwind.com | +1 415 555 0142 | Ayesha Khan | Customer | 2026-12-04 |
| 2 | Marcus Lee | Bluepeak Labs | marcus@bluepeaklabs.io | +1 312 555 0178 | Daniel Ortiz | Prospect | 2026-11-21 |
| 3 | Sara Ahmed | Harbor & Co. | sara.ahmed@harborco.com | +1 617 555 0103 | Mei Chen | Lead | 2026-12-08 |
| 4 | Tomás Rivera | Sandline Logistics | tomas.rivera@sandline.com | (none) | Sofia Rossi | Customer | 2026-10-15 |
| 5 | Hannah Schmidt | Verde Studio | hannah@verdestudio.de | +1 718 555 0129 | Ayesha Khan | Inactive | 2026-02-11 |
| 6 | James Whitaker | Northwind Traders | james.whitaker@northwind.com | +1 415 555 0187 | Daniel Ortiz | Customer | 2026-09-30 |
| 7 | Priya Nair | Monsoon Analytics | priya.nair@monsoon.ai | +1 408 555 0144 | Mei Chen | Prospect | 2026-11-02 |
| 8 | Lucas Martin | Atelier Nord | lucas.martin@ateliernord.fr | (none) | Sofia Rossi | Lead | (none) |
| 9 | Kenji Watanabe | Kumo Systems | kenji@kumosystems.jp | +1 206 555 0121 | Ayesha Khan | Customer | 2026-07-18 |
| 10 | Grace Okafor | Copperleaf Software | grace.okafor@copperleaf.io | +1 646 555 0119 | Daniel Ortiz | Prospect | 2026-12-01 |
| 11 | Erik Lindqvist | Fjordline Shipping | erik@fjordline.no | +1 907 555 0166 | Mei Chen | Inactive | 2026-01-06 |
| 12 | Sarah Ahmad | Granite & Oak | sarah.ahmad@graniteoak.com | +1 503 555 0164 | Sofia Rossi | Prospect | 2026-11-27 |
| 13 | Daniel Brooks | Lumen Health | daniel.brooks@lumenhealth.org | +1 617 555 0135 | Ayesha Khan | Lead | 2026-12-09 |
| 14 | Chloé Dubois | Saltmarsh Foods | chloe.dubois@saltmarsh.co | (none) | Daniel Ortiz | Inactive | 2025-12-19 |
| 15 | Ahmed Hassan | Brightwater Energy | ahmed.hassan@brightwater.com | +1 713 555 0190 | Mei Chen | Customer | 2026-08-25 |
| 16 | Mia Thompson | Tallis Robotics | mia@tallisrobotics.com | +1 206 555 0158 | Sofia Rossi | Lead | 2026-11-30 |
| 17 | Noah Fischer | Orchard Lane | noah.fischer@orchardlane.com | +1 720 555 0127 | Ayesha Khan | Prospect | 2026-10-03 |
| 18 | Isabella Costa | Meridian Bank | isabella.costa@meridianbank.com | +1 305 555 0147 | Daniel Ortiz | Customer | 2026-06-12 |
| 19 | William Chen | Pinecrest Schools | will.chen@pinecrest.edu | +1 919 555 0181 | Mei Chen | Lead | (none) |
| 20 | Amara Diallo | Quayside Events | amara@quaysideevents.com | +1 202 555 0110 | Sofia Rossi | Customer | 2026-05-20 |
| 21 | Liam O'Connor | Redstone Mining | liam.oconnor@redstone.com | +1 775 555 0112 | Ayesha Khan | Inactive | 2026-03-14 |
| 22 | Yuki Tanaka | Silverline Telecom | yuki.tanaka@silverline.net | (none) | Daniel Ortiz | Lead | 2026-11-12 |
| 23 | Fatima Malik | Tidewater Ports | fatima.malik@tidewater.com | +1 757 555 0137 | Mei Chen | Prospect | 2026-09-08 |
| 24 | Ben Carter | Union Square Retail | ben.carter@unionsquare.com | +1 212 555 0173 | Sofia Rossi | Inactive | 2026-04-22 |
| 25 | Zoë Laurent | Cliffside Media | zoe.laurent@cliffside.media | +1 310 555 0188 | Ayesha Khan | Lead | 2026-11-18 |
| 26 | Mateo García | Harlow Design | mateo@harlowdesign.com | +1 512 555 0136 | Daniel Ortiz | Customer | 2026-07-01 |
| 27 | Emma Novak | Kestrel Aviation | emma.novak@kestrelair.com | +1 303 555 0192 | Mei Chen | Lead | 2026-12-02 |
| 28 | Rohan Mehta | Vantage Retail Group | rohan.mehta@vantageretail.com | +1 408 555 0108 | Sofia Rossi | Prospect | 2026-08-07 |

Dates show as en-US short month: `toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })`
of the date at local midnight ("Dec 4, 2026").

---

## 10. States and their images

The images in this folder are named `contacts-<state>-web-light.jpg`, 1440 × 900, one per state (27). The content
is the sample data on first load unless the row says otherwise. Every dialog picture shows the calendar button at the
end of the date field. The pictures were taken on Dec 10, 2026, so that is today in them. Keyboard focus in a picture is drawn as the ring the
page shows on `:focus-visible`.

| State | What it shows |
|---|---|
| list | page 1, no sort, nothing selected, Previous disabled, "Showing 1–10 of 28 contacts" |
| hover | pointer on row 3 (Sara Ahmed): every cell `--row-hover` |
| grid-focus | keyboard focus on the Company cell of row 2 (Bluepeak Labs): the ring inside the cell |
| search-empty | search "zenith": the no-match box ("Nothing found for “zenith”. …", Clear search); table and pager hidden |
| no-contacts | no contacts saved: header with "0 contacts", the no-contacts box; toolbar, table and pager hidden |
| status-filter-open | Status filter open, "Customer" highlighted, "All statuses" chosen, focus on its trigger |
| owner-filter-open | Owner filter open, "Mei Chen" highlighted, "All owners" chosen, focus on its trigger |
| sorted | Last contacted, descending (↓): Daniel Brooks (Dec 9, 2026) first |
| page-3 | page 3: rows 21 to 28, Next disabled, "Showing 21–28 of 28 contacts" |
| selected | rows 1, 2 and 4 selected (Olivia Bennett, Marcus Lee, Tomás Rivera), header box mixed, the bar "3 selected", focus on row 4's box |
| status-menu | the same selection, the Change status menu open, "Customer" focused |
| add-empty | Add contact dialog, empty, Owner Ayesha Khan, Status Lead, focus in Name |
| add-errors | after Save with Name empty, Company "Cedar Bay Hotels", Email "nadia.rahman@cedarbay", Last contacted 02 / 31 / 2026: errors "Enter a name", "Enter an email address like name@company.com", "That date doesn’t exist"; focus in Name |
| add-error-future | Nadia Rahman, Cedar Bay Hotels, nadia.rahman@cedarbay.com, Last contacted tomorrow (12 / 11 / 2026 in the picture, taken on Dec 10, 2026): "Enter today or an earlier date"; focus on the month |
| date-typing | the same contact, Last contacted half-typed: "12 / dd / yyyy", keyboard focus on the day (filled `--accent`, the box ringed) |
| add-error-partial | after Save with "12 / dd / yyyy": "Enter a full date or leave it empty"; focus on the month |
| edit-filled | Edit contact for Olivia Bennett, every field filled, focus in Name |
| dialog-select-open | Edit contact for Olivia Bennett, the Status select open, "Prospect" highlighted, "Customer" chosen |
| save-error | Add contact filled (Nadia Rahman, Cedar Bay Hotels, nadia.rahman@cedarbay.com, +1 415 555 0150, Ayesha Khan, Lead, 12 / 09 / 2026), the save-error alert, focus on Add contact |
| date-picked | Add contact (Nadia Rahman, Cedar Bay Hotels, nadia.rahman@cedarbay.com) after picking Dec 9, 2026 in the calendar: the field shows 12 / 09 / 2026, the calendar is closed, keyboard focus on the calendar button (named "Choose date, Wednesday, December 9, 2026") |
| calendar-open | the same contact with Last contacted empty, the calendar open on December 2026: nothing selected, today (10) marked and focused, Dec 11 to 31 disabled, Next month disabled, the calendar button filled `--hover` |
| calendar-selected | Edit contact for Olivia Bennett (12 / 04 / 2026), the calendar open: Dec 4 selected and focused, today (10) marked, Dec 11 to 31 disabled |
| calendar-prev-month | the same after pressing Previous month: November 2026, Next month enabled, keyboard focus on Previous month (the grid's Tab stop is now Nov 1; nothing drawn for it) |
| calendar-above | Edit contact for Ahmed Hassan (08 / 25 / 2026, opened from page 2), the calendar open on August 2026, a six-week month that doesn't fit below: it opens above the field (y 243 to 549), Aug 25 selected and focused |
| calendar-focus-day | the same as calendar-selected after ArrowLeft three times: keyboard focus on Dec 1, Dec 4 still selected, today marked |
| delete-one | confirm for Marcus Lee (Bluepeak Labs), focus on Cancel |
| delete-many | confirm for the 3 selected: "Olivia Bennett, Marcus Lee and Tomás Rivera will be deleted. …", focus on Cancel |

---

## 11. Known differences

None on purpose: both pages look and behave as above. The builders may meet these, all allowed:

1. A one-digit date part left by Tab or an arrow shows as typed ("1") on both pages, as ui-sdk does (not padded to
   "01"). A lone 0 is not kept (section 5).
2. Screen readers may announce the date parts a little differently (the kit's spinbuttons against hand-built ones),
   and the calendar's days and month change a little differently (the kit's Calendar against a hand-built grid).
3. The ui-sdk page doesn't use the Date Picker's own text input: that input takes one typed string ("02/31/2026")
   and on Enter marks it invalid with its own message, "Enter a valid date.", and leaves the value unchanged; a date
   past `max` is marked the same way. Run on 0.1.0-beta.24. This spec keeps the typed parts and their own messages
   on both pages, so the ui-sdk page puts its Date Input where the picker's input would be (section 3) and takes
   the trigger, the popup and the Calendar from the Date Picker.
4. ui-sdk's Date Picker also opens its calendar with Alt+ArrowDown in its own text input. With the Date Input in its
   place that key does nothing on either page: the calendar opens from its button only.

Anything else a page can't match is written in that page's "Problems hit" list, with the reason.

---

## 12. Decisions at approval

- Approved by Hamna Amir, 2026-12-10 ("Approve").
- Last contacted is a segmented date field on both pages: ui-sdk's Date Input on the ui-sdk page, a hand-built one
  on the plain page (Hamna Amir, 2026-12-10).
- Last contacted is a date picker on both pages: the typed parts plus a calendar button that opens a month calendar
  under the field; ui-sdk's own Date Picker and Calendar on the ui-sdk page, a hand-built one on the plain page, the
  same look (Hamna Amir, 2026-12-10: "use date picker", "and for plan create one"). Days after today can't be
  picked; typed future dates stay errors.
- A typed 31 stays as typed and Save shows "That date doesn’t exist", on both pages (Nova, 2026-12-10).
- Search ignores accents (Hamna Amir, 2026-12-10).
- One keyboard list for both pages, the grid included (Hamna Amir, 2026-12-10).
- The save error shows in the add and edit dialog only; a storage failure on delete or Change status shows no
  message (section 5).
- A month or day holding only 0 empties when focus leaves it, so Save asks for a full date (both pages).
