# T-007 hand-off · CRM visual polish

Approved 2026-12-07 by Hamna Amir. Build from this file; the mock is the reference, and where the two differ this file wins.

- **Mock:** `tasks/T-007/mockups/crm.html`. Serve `tasks/T-007/` (`python3 -m http.server`) and open `mockups/crm.html`. `?state=` empty · no-results · form-errors · menu-open · form-menu-open sets up one state.
- **Base:** `crm.html` as it is now, with T-006's fixes in it (uncommitted at hand-off time). `diff crm.html tasks/T-007/mockups/crm.html` is the whole change, and every line of that diff is listed below as either **build** or **do not build**.
- **Pictures:** `tasks/T-007/handoff/`, 20 JPGs named `crm-<state>-<desktop|phone>-light.jpg`. Desktop is 1440×900; phone is 390×844 with touch emulation, except `hover-phone`, which is a 390 window with a mouse. Light only, because the page has no dark mode.

## Clients list · `crm.html` (one page, 1440 and 390)

### What changes, in one view

| Finding | Change | Width | Picture |
|---|---|---|---|
| B-O4 | Input and combobox borders `#ccc` → `--field-line` (3.45:1 on white) | both | default, hover-field |
| B-O5 | Active menu option: a solid `--accent` fill with white text (was `#eef2fb`, 1.12:1) | both | menu-open, form-menu-open |
| B-Y3 | An empty Company or Phone line is left out of the phone card. Desktop keeps the blank cell | 390 | default-phone (Jonas Berg, Daniel Ortiz) |
| B-Y4 | The table keeps its rounded corners (`border-collapse:separate`) | 1440 | default-desktop |
| B-Y6 | Hover on buttons, sort headers, fields and desktop rows, only where the device can hover | both | hover-row, hover-sort, hover-field, hover-phone, hover-delete |
| B-Y7 | Phone sort chips and row buttons are at least `--touch` (40px) tall | 390 | default-phone, focus-chip |
| (kept) | Inputs get the same 2px `--accent` focus ring that buttons and comboboxes already have | both | focus-field |

### Layout
Unchanged from crm.html: header (title, Add client), toolbar (search, Status filter), table (desktop) or cards (phone), pager, and the form and delete dialogs. Only the following changes:
- **Phone row buttons:** `td.row-actions` gap goes from 0 to 8px, and the `button + button` margin goes to 0 (the gap now does that job). Buttons get `min-height:var(--touch)`, `padding:0 16px` and `font-size:14px`.
- **Phone sort chips:** `padding:0 14px; min-height:var(--touch)` (was `4px 10px`).
- **Phone cards:** a `td` with no content is not shown (`td:empty{display:none}`). The card closes the gap, so Jonas Berg's card has 4 lines instead of 5.
- **Desktop table:** `border-collapse:separate; border-spacing:0`. The last row's cells lose their bottom border (the table's own border closes the box). Its first and last cells get `border-bottom-left-radius` and `border-bottom-right-radius` set to `calc(var(--radius-box) - 1px)`, so the row hover tint does not poke past the rounded corner.

### Components
No component is added. The page's own elements change:
- `button`: default, secondary; `.primary`; `.danger`; the current page in `.pages`; `:disabled`, which gets no hover
- `input`, `.combo` (the Status filter and the form's Status field)
- `.listbox li` with `.active` and `[aria-selected="true"]`
- `.sort` (desktop header button; phone chip)
- `tbody tr` / `td` (desktop row; phone card)

### Tokens
New, in `:root`, with the exact values and comments from mockups/crm.html lines 8–20:

| Token | Value | Used for |
|---|---|---|
| `--field-line` | `#8a8a8a` | input and `.combo` border |
| `--field-line-hover` | `#5c5c5c` | field border under the pointer |
| `--hover` | `#eceef2` | secondary button and phone sort chip under the pointer |
| `--row-hover` | `#f5f7fb` | desktop table row under the pointer |
| `--accent-hover` | `#234bb0` | primary button and current page under the pointer |
| `--err-hover` | `#a51f1f` | danger button (Delete) under the pointer |
| `--radius-box` | `8px` | table, `.empty`, phone cards (`tbody tr` under 640px), `.listbox` |
| `--radius-control` | `6px` | `button`, `input`, `.combo` |
| `--touch` | `40px` | phone row buttons and sort chips, min height |

Every raw `8px` and `6px` radius listed in that table becomes its token. These keep their raw values (out of scope, not part of this design): `dialog` 10px, `.listbox li` 4px, pills 999px.

### Sizes
- Phone (≤640px): sort chips and row buttons are at least 40px tall (`--touch`). That is above WCAG 2.5.8's 24px minimum; the 44px preference in the design rules is for primary actions, and these are secondary. Measured in the mock: 5 chips at 40px, Edit and Delete at 40px.
- Desktop row buttons stay `padding:3px 10px; font-size:13px`, about 28px. That is a pointer target and out of scope (B-Y7 is phone only).
- Phone pager buttons are 37px (out of scope, above 24px).

### Copy
No copy changes.

### States
- **Default** (`crm-default-*`): fields have the darker `--field-line` border. The desktop table has rounded corners on all four sides. Phone cards leave out empty lines.
- **Hover** (pointer devices only, `@media (hover:hover)`):
  - secondary `button` → `background:var(--hover)`
  - `button.primary` and the current page button → `background` and `border-color` `var(--accent-hover)`
  - `button.danger` → `background` and `border-color` `var(--err-hover)` (`crm-hover-delete-desktop`)
  - `:disabled` buttons: no change
  - desktop `.sort` → `color:var(--fg)`, no background. While the column is unsorted, its empty `.arrow` shows a `--muted` `↕` (`.sort:hover .arrow:empty::before`). Once the column is sorted, ↑ or ↓ replaces it.
  - phone `.sort` chip (a 390 window with a mouse) → `background:var(--hover)`
  - `input` (not while `aria-invalid="true"`: the red stays) and `.combo` → `border-color:var(--field-line-hover)`
  - desktop `tbody tr:hover td` → `background:var(--row-hover)`. Phone cards do not tint (`tbody tr:hover td{background:none}` under 640px); the buttons and chips carry the hover there.
- **Focus** (`crm-focus-*`): `input:focus-visible { outline:2px solid var(--accent); outline-offset:1px; }`, the same ring as buttons and comboboxes. The other rings are unchanged from crm.html.
- **Menu open** (`crm-menu-open-*`, `crm-form-menu-open-*`): `.listbox li.active` (and `li.active[aria-selected="true"]`, so it beats the selected style) → `background:var(--accent); color:#fff`. The selected-but-not-active option keeps crm.html's accent text at weight 600. The pointer and the arrow keys share the one `.active` state, as now.
- **Empty, no results** (`crm-empty-*`, `crm-no-results-*`): the `.empty` box takes `--radius-box`. Nothing else changes.
- **Form errors** (`crm-form-errors-*`): unchanged apart from the field border token. An invalid field keeps `--err` with or without hover.
- **Loading:** n.a. The list reads localStorage at once.
- **Dark:** n.a. The page has no dark mode.

### Motion and behaviour
- Colour only, nothing moves. `button`: `transition: background-color .15s ease-out, border-color .15s ease-out, color .15s ease-out`. `input` and `.combo`: `transition: border-color .15s ease-out`. `td`: `transition: background-color .15s ease-out`. List named properties only, never `all`.
- No behaviour change: every action, key and focus move in crm.html stays as it is.

### Where the CSS goes (order matters)
1. Tokens in `:root`.
2. Base-rule edits in place: `button`, `input` and the new `input:focus-visible` after it, `table` and the three `tbody tr:last-child` rules after it, `td` transition, `.empty`, `.combo`, `.listbox`. Replace `.listbox li.active` with the new rule, placed **after** the `.listbox li[aria-selected="true"]` rule.
3. The `@media (hover:hover)` block **after** the listbox rules and **before** `@media (max-width:640px)`.
4. Inside the 640px block: the changed `th .sort`, `tbody tr`, `td.row-actions` and `td.row-actions button` rules; `td.row-actions button + button{margin-left:0}`; `td:empty{display:none}`; `tbody tr:hover td{background:none}`; then `@media (hover:hover){ th .sort:not(:disabled):hover{background:var(--hover)} }`. The last two must come after step 3, or they lose.

### DS changes
The nine tokens above. No component is added or renamed.

## Not CSS: every other line of the diff

| Line(s) in the mock | What | Build? |
|---|---|---|
| `SAMPLE`, line 196 | New row `Jonas Berg\|\|jonas@nordvik.example\|+47 555 50 118\|Lead` (no company), second in the list | **Build.** Without it, nothing in the sample list shows B-Y3. The details are made up: a 555 number and a `.example` domain. |
| `SAMPLE`, line 197 | Daniel Ortiz's phone `+1 212 555 0144` removed (now empty) | **Build.** It shows an empty Phone, the other half of B-Y3. |
| lines 190–193 | `?state=` clears the mock's storage, in its own `<script>` | **Do not build** (marked MOCK ONLY) |
| line 194 | `KEY = 'crm.clients.mock-t007'` | **Do not build.** Keep `crm.clients` |
| lines 449–461 | `?state=` script block | **Do not build** (marked MOCK ONLY) |

The sample list only seeds a browser with no saved list, because saved data always wins. Anyone with a list in `crm.clients` sees no change from the two sample rows.

`[hidden]{display:none !important}` and `.status{justify-self:start}` are T-006's. They are in both files once each, so they are not in the diff and need no work here.

**B-Y3 needs a truly empty cell.** `td:empty` only matches when the cell has no text and no whitespace. render() sets `td.textContent = c[key] || ''`, so an empty field gives an empty cell. Keep it that way: do not put a space, a dash or a `&nbsp;` in an empty cell.

## Pictures (20)
Desktop 1440×900: default, empty, no-results, form-errors, menu-open, form-menu-open, hover-row (Daniel Ortiz's row), hover-sort (Company header and Add client), hover-field (search and Status), hover-delete (the delete dialog, Delete under the pointer), focus-field (search), focus-row (first Edit).
Phone 390×844: default, empty, no-results, form-errors, menu-open, form-menu-open, focus-chip (Name), hover-phone (a 390 window with a mouse: Company chip, Add client, first Edit).
The hover and focus pictures were taken in a background browser tab. A background tab never matches real `:hover` or `:focus-visible`, so the page's own `:hover` and `:focus-visible` rules were copied onto a class at shot time. The mock file is not changed by this.
