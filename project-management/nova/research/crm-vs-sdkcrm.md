# crm.html vs sdkcrm.html: does ui-sdk make a difference?

**Date:** 2026-12-07 · **For:** Hamna Amir · **Task:** T-010

- **crm.html:** the client list built with plain HTML and JavaScript, no libraries.
- **sdkcrm.html:** the same client list built with ui-sdk (beta, version 0.1.0-beta.24) components and its "agent bridge", a way for an AI agent to use the page by calling it directly instead of looking at it and clicking.

## 1. Summary and verdict

**For a person, the two pages look the same and give the same results, with small differences in how controls behave. For an AI agent, ui-sdk helps: it read about half as much and clicked nothing. It is not a safety lock, and it did not make building the page cheaper in any way we can show.**

| Question | Short answer |
|---|---|
| Can a person tell them apart? | Not by looking, and every action in the test script gave the same result. |
| Do the controls behave differently? | A little (section 7). ui-sdk adds type-to-jump, a scroll lock, a better delete warning and errors that clear as you type; a stray click outside its form loses what you typed. |
| Is the agent better off? | Yes, moderately: 22 calls and 27,315 characters read, against 26 calls and 59,670 (live runs). |
| Fewer clicks for the agent? | Yes: 0 clicks or typing on sdkcrm.html, 25 on crm.html (live runs). |
| Faster? | No. 97 seconds on sdkcrm.html, 80 on crm.html (live runs, including waits for the person). |
| Is a delete protected from the agent? | Only if the agent stays on the bridge. With ordinary browser tools it can delete, and can click "Allow" itself, on both pages. |
| Cheaper to build? | Not shown. sdkcrm.html was built second, from crm.html's finished design and lessons. |
| What does it cost? | Beta software, loaded from a third-party server (needs internet), 167 extra files, about 289 KB compressed. |

**Recommendation:** use ui-sdk where agents are meant to operate the page. For people alone the gain is real but small, and do not treat its "ask the person" step as security. Details are in section 11.

"Live" numbers come from two fresh AI agents, one per page, given only the task instructions. "Scripted" numbers come from a script that ran fixed steps; they show what each interface needs and returns, not how an agent behaves on its own.

## 2. How it was tested

| Item | What was done |
|---|---|
| Pages | crm.html and sdkcrm.html (the restyled version, commit 2c392db) |
| Screen | Desktop 1440 x 900. Phone testing was dropped at your request. The live sdkcrm.html run was at 928 x 886 (see Limits). |
| Browser | Orca's built-in browser, real clicks and key presses |
| As a person (scripted) | Mouse, keyboard only, and the screen-reader tree (the text version of the page that assistive tools read). No real screen reader was run. |
| As an agent (scripted) | crm.html through the screen-reader tree, clicks and typing; sdkcrm.html through `agent.snapshot` (list the controls), `agent.act` (do something) and `agent.query` (look something up) |
| As an agent (live) | Two fresh agents (Sonnet), 11 identical instructions each |
| Counted | Calls, characters read (about 4 characters make 1 token, an estimate), clicks and typing, wall time, failures |
| Data | 41 sample clients, reset before the runs; each page keeps its own saved list |

## 3. Results per action (person, scripted)

"Same" means the row list, count line, messages and focus matched in the recorded text.

| Action | crm.html | sdkcrm.html | Proof (recorded text, both pages unless noted) |
|---|---|---|---|
| Load | Works | Works | "Showing 1–10 of 41" |
| Add: save empty | Works | Works | "Name is required", "Email is required" |
| Add: invalid email | Works | Works | "Enter a valid email, like name@company.com" |
| Add | Works | Works | New row first, "of 42", focus on "Edit Test Person" |
| Edit, Cancel, Escape | Works | Works | "Test Person Edited"; cancel and Escape change nothing |
| Delete with confirm, Cancel, Escape | Works | Works | Focus starts on Cancel; "of 42" to "of 41" |
| Search, no results | Works | Works | "robot": Jakub Nowak, Kenji Watanabe; "No clients found" |
| Filter | Works | Works | Inactive: "Showing 1–8 of 8" |
| Sort | Works | Works | Name up Aisha Bello, down Zara Ahmed; resets on reload |
| Paginate | Works | Works | Page 3 "Showing 21–30 of 41"; deleting the only row of page 5 goes to page 4 |
| Reload | Works | Works | Added client "Persist Me" still there |
| Empty list | Works | Works | "No clients yet." Delete of the last row: focus goes to the search box on crm.html, to "Add client" on sdkcrm.html |
| Keyboard only | Works | Works | Same tab order; 15 key presses to add on both; Escape closes only the open menu |
| Browser errors | None | None | Console empty during mouse runs |
### Client list

| crm.html | sdkcrm.html |
|---|---|
| ![Client list, crm.html](../tasks/T-010/shots/01-list-1440-crm.png) | ![Client list, sdkcrm.html](../tasks/T-010/shots/01-list-1440-sdk.png) |
### Add form

| crm.html | sdkcrm.html |
|---|---|
| ![Add form, crm.html](../tasks/T-010/shots/02-add-form-1440-crm.png) | ![Add form, sdkcrm.html](../tasks/T-010/shots/02-add-form-1440-sdk.png) |
### Saving an empty form

| crm.html | sdkcrm.html |
|---|---|
| ![Saving an empty form, crm.html](../tasks/T-010/shots/03-add-empty-errors-1440-crm.png) | ![Saving an empty form, sdkcrm.html](../tasks/T-010/shots/03-add-empty-errors-1440-sdk.png) |
### Invalid email

| crm.html | sdkcrm.html |
|---|---|
| ![Invalid email, crm.html](../tasks/T-010/shots/04-invalid-email-1440-crm.png) | ![Invalid email, sdkcrm.html](../tasks/T-010/shots/04-invalid-email-1440-sdk.png) |
### Status menu

| crm.html | sdkcrm.html |
|---|---|
| ![Status menu, crm.html](../tasks/T-010/shots/05-status-menu-1440-crm.png) | ![Status menu, sdkcrm.html](../tasks/T-010/shots/05-status-menu-1440-sdk.png) |
### Client added

| crm.html | sdkcrm.html |
|---|---|
| ![Client added, crm.html](../tasks/T-010/shots/06-added-1440-crm.png) | ![Client added, sdkcrm.html](../tasks/T-010/shots/06-added-1440-sdk.png) |
### Edit form

| crm.html | sdkcrm.html |
|---|---|
| ![Edit form, crm.html](../tasks/T-010/shots/07-edit-form-1440-crm.png) | ![Edit form, sdkcrm.html](../tasks/T-010/shots/07-edit-form-1440-sdk.png) |
### Client edited

| crm.html | sdkcrm.html |
|---|---|
| ![Client edited, crm.html](../tasks/T-010/shots/08-edited-1440-crm.png) | ![Client edited, sdkcrm.html](../tasks/T-010/shots/08-edited-1440-sdk.png) |
### Delete confirmation

| crm.html | sdkcrm.html |
|---|---|
| ![Delete confirmation, crm.html](../tasks/T-010/shots/09-delete-confirm-1440-crm.png) | ![Delete confirmation, sdkcrm.html](../tasks/T-010/shots/09-delete-confirm-1440-sdk.png) |
### Client deleted

| crm.html | sdkcrm.html |
|---|---|
| ![Client deleted, crm.html](../tasks/T-010/shots/10-deleted-1440-crm.png) | ![Client deleted, sdkcrm.html](../tasks/T-010/shots/10-deleted-1440-sdk.png) |
### Search

| crm.html | sdkcrm.html |
|---|---|
| ![Search, crm.html](../tasks/T-010/shots/11-search-1440-crm.png) | ![Search, sdkcrm.html](../tasks/T-010/shots/11-search-1440-sdk.png) |
### No results

| crm.html | sdkcrm.html |
|---|---|
| ![No results, crm.html](../tasks/T-010/shots/12-no-results-1440-crm.png) | ![No results, sdkcrm.html](../tasks/T-010/shots/12-no-results-1440-sdk.png) |
### Filter menu

| crm.html | sdkcrm.html |
|---|---|
| ![Filter menu, crm.html](../tasks/T-010/shots/13-filter-menu-1440-crm.png) | ![Filter menu, sdkcrm.html](../tasks/T-010/shots/13-filter-menu-1440-sdk.png) |
### Filtered

| crm.html | sdkcrm.html |
|---|---|
| ![Filtered, crm.html](../tasks/T-010/shots/14-filtered-1440-crm.png) | ![Filtered, sdkcrm.html](../tasks/T-010/shots/14-filtered-1440-sdk.png) |
### Sorted

| crm.html | sdkcrm.html |
|---|---|
| ![Sorted, crm.html](../tasks/T-010/shots/15-sort-1440-crm.png) | ![Sorted, sdkcrm.html](../tasks/T-010/shots/15-sort-1440-sdk.png) |
### Page 3

| crm.html | sdkcrm.html |
|---|---|
| ![Page 3, crm.html](../tasks/T-010/shots/16-page3-1440-crm.png) | ![Page 3, sdkcrm.html](../tasks/T-010/shots/16-page3-1440-sdk.png) |
### After reload

| crm.html | sdkcrm.html |
|---|---|
| ![After reload, crm.html](../tasks/T-010/shots/17-reload-persist-1440-crm.png) | ![After reload, sdkcrm.html](../tasks/T-010/shots/17-reload-persist-1440-sdk.png) |
### Empty list

| crm.html | sdkcrm.html |
|---|---|
| ![Empty list, crm.html](../tasks/T-010/shots/18-empty-1440-crm.png) | ![Empty list, sdkcrm.html](../tasks/T-010/shots/18-empty-1440-sdk.png) |
### Form by keyboard

| crm.html | sdkcrm.html |
|---|---|
| ![Form by keyboard, crm.html](../tasks/T-010/shots/19-kb-form-1440-crm.png) | ![Form by keyboard, sdkcrm.html](../tasks/T-010/shots/19-kb-form-1440-sdk.png) |
### Keyboard focus

| crm.html | sdkcrm.html |
|---|---|
| ![Keyboard focus, crm.html](../tasks/T-010/shots/20-kb-focus-1440-crm.png) | ![Keyboard focus, sdkcrm.html](../tasks/T-010/shots/20-kb-focus-1440-sdk.png) |
### Screen-reader tree

Both pages give the same names to the search box, column buttons, "Edit <name>" and "Delete <name>" buttons, pages and form fields. Neither tree shows which column is sorted. Both empty lists have two buttons named "Add client".

| Difference | crm.html | sdkcrm.html |
|---|---|---|
| Filter name | "Status" | "Filter by Status" |
| Delete confirmation type | dialog | alert dialog |
| While a dialog is open | Only the dialog is listed | The "Showing 1–10 of 41" line is still listed |
| Pages | Buttons | Buttons inside a list |
| Extra control | none | "Developer menu" |

## 4. Question 1: what problems came up while building and testing?

### Building

| crm.html | sdkcrm.html |
|---|---|
| Row lines and table border broken at the Actions column (T-004) | The bridge was not served where ui-sdk.dev loads from (404), so the page loads everything from esm.sh (T-008) |
| A review found 13 problems (T-005): pager never hiding, lost focus, silent screen reader on no results, faint borders, faint menu highlight, "a@b" accepted, and 7 smaller ones | A bridge loaded from a second copy of ui-sdk saw nothing at all (T-008) |
| Fixing them took two more tasks (T-006 fixes, T-007 polish) | "Status" names three things, so the agent needs a ref or "dialog > Status" (T-008) |
| One dropdown reopen oddity, not reproduced in 12 tries (T-002) | Seven visible differences from crm.html (T-011): ui-sdk dialog titles unstyled, whole name selected on edit, focus ring lost on a menu, pages named "1" instead of "Page 1", and text colour, shadow and disabled-button differences |
| Left open: sorting says nothing new to a screen reader, the count is read twice, blank companies sort first | Left: a menu sits half a pixel lower |

sdkcrm.html **never had the independent review** that found crm.html's 13 problems. Fewer recorded problems does not prove fewer problems.

### Testing (this comparison)

| Finding | crm.html | sdkcrm.html |
|---|---|---|
| Agent with browser tools can delete with nobody asked | Yes (2 clicks) | Yes (2 clicks) |
| Agent with browser tools can click "Allow" itself | No such step | Yes, and the delete then reports success |
| Looking things up or acting gets no reply while the person is being asked | No such step | Yes |
| A refused delete leaves the "Delete client?" box open | Not applicable | Yes |
| The bridge leaves out the "Showing 1–10 of 41" line and "No clients found" | Not applicable | Yes |
| Sorting by name is lost after adding a client; the list jumps to page 1 | Yes (live) | Yes (live) |

Problems with the test tool itself, not the pages: clicks landed in the wrong place after a screenshot until the window size was set again; waiting on a call that needs a person timed out; a reload reset the window size.

## 5. Question 2: what did ui-sdk avoid or speed up?

| What did not happen on sdkcrm.html | Because of ui-sdk | Because it was built second |
|---|---|---|
| Hand-building the dropdown and its keyboard behaviour (about 40 lines on crm.html) | **Yes** | |
| Invalid page structure around the Status dropdown | **Yes** (a ready-made select) | |
| Hand-writing roles for menus and dialogs | **Yes** (dialogs were already native on crm.html) | |
| Pager showing on an empty list | | **Yes**: written into its checklist |
| Focus lost after adding | | **Yes**: written into its checklist |
| Silent screen reader on no results | | **Yes**: copied from the fix |
| Faint borders and highlight, square corners, no hover | | **Yes**: copied the approved design |
| "a@b" accepted | | **Yes**: copied the fix |

| Source code measure | crm.html | sdkcrm.html |
|---|---|---|
| Lines | 447 | 548 (includes about 100 for the Dev panel) |
| Lines before the Dev panel | 447 | 443 |
| Hand-written `role=` and `aria-` mentions | 52 | 20 |
| File size (compressed) | 25,133 bytes (8,869) | 34,659 bytes (11,462) |

**Speed: no gain shown.** See the build cost table in section 9.

## 6. Question 3: what benefits did ui-sdk actually give?

1. **An agent can work the page without looking at it or clicking.** All 11 live tasks ran with no click or typing by the agent. The only 2 clicks were the person's answers.
2. **Less to read:** about 6,800 tokens against 14,900 (live estimate).
3. **Several steps in one call**, for example fill three fields and save.
4. **Clear errors.** A wrong name returns the list of names that do exist; a name that fits three things is refused with all three.
5. **Less accessibility code to write by hand** (20 mentions against 52).
6. **A record of what the agent did**, in the Dev panel. It is lost on reload, and does not record `snapshot` reads. crm.html keeps none. The panel itself was extra work we did, not something that came with ui-sdk.

Where it did **not** help:

- Everyday results for a person did not change. The smaller improvements, and one drawback, are in section 7.
- The agent was not faster.
- On "search for zzzz" the live agent made 5 bridge calls and still could not say what the page showed. The crm.html agent read it in 1.
- On "What is Mei Chen's email?" the crm.html agent answered from what it had read (0 calls); the other made 2.
- The page needed work to look like crm.html (a 179k-token task).

## 7. Component behaviour: what ui-sdk's components changed

The two pages look the same, so this part is about how each control **behaves**: keyboard, focus, what a screen reader is told, mouse, and what happens at the edge of the window. Tested by hand-driven key presses and clicks at 1440 x 900 on both pages. "Screen reader" means the screen-reader tree, not a real screen reader.

How to read the table:

- **Free** = came with the ui-sdk component. **Ours** = the agent wrote it in sdkcrm.html. **Browser** = the browser does it for any page.
- **Same / better / worse / different** compares sdkcrm.html with crm.html. "Different" means neither is clearly right.
- crm.html was built first and reviewed. sdkcrm.html copied its behaviour, so **Ours** rows that match are matches because the agent had crm.html to copy.

### Summary table

| Component | Behaviour | crm.html (line) | sdkcrm.html (line) | Verdict |
|---|---|---|---|---|
| Both Status dropdowns | Open with Enter, Space, up or down; close with Escape | Hand-written (371-381) | Free (159-168, 224-230) | Same |
| | Arrows wrap round; Home and End | Hand-written (377-378) | Free | Same |
| | Type a letter to jump, list open | Nothing happens | Free | **Better** |
| | Type a letter, list closed | Nothing happens | Free: changes the value at once | Different |
| | Click the "Status" label | Nothing useful | Free: focuses the dropdown | **Better** |
| | Tab away while open | Closes, value kept (370) | Free | Same |
| | Click elsewhere while open | Closes **and** the click works (370) | Free: first click only closes | Different |
| | Opened near the bottom edge | Flips upward (363-365) | Free: flips upward | Same |
| | Scroll or resize while open | Closes (389-391) | Free: list stays attached | Different |
| | Screen reader: role, name, open, selected | Hand-written (129-131, 166-168, 348-360) | Free. Filter is named "Filter by Status" (ours, 160) | Same |
| Add / Edit dialog | Cursor starts in Name; text not selected on edit | Hand-written (401) | Ours (198, 441) | Same |
| | Tab stays inside | Browser: also visits the address bar | Free: loops inside the box | Different |
| | Escape and Cancel close, focus goes back | Browser, plus 1 line (421) | Free | Same |
| | Click on the dark background | Stays open | Free: closes, typed text is lost | **Worse** |
| | Page behind can scroll | **Yes** | Free: locked | **Better** |
| | Escape in the dropdown keeps the dialog | Hand-written (380) | Free | Same |
| | Focus after saving | Hand-written (332-335, 441) | Ours (426-429, 459, 475-482) | Same |
| Delete confirm | Starts on Cancel, Escape returns to the row's Delete | Browser (183) | Free (241-250) | Same |
| | Background click does nothing | Browser | Free | Same |
| | Screen reader: kind of box and its message | "dialog", message not attached | Free: "alertdialog" with the message attached | **Better** |
| | Page behind can scroll | **Yes** | Free: locked | **Better** |
| | Focus after deleting | Hand-written (417) | Ours (471-472) | Same |
| Text fields and errors | Empty or bad input: message, red border, cursor to first bad field | Hand-written (337-340, 427-429) | Free; we wrote the messages (201-217) | Same |
| | Error clears while you fix it | No: stays until Save | Free: clears as you type | **Better** |
| | Errors cleared when reopened | Hand-written (399) | Free with form reset (436) | Same |
| Pagination | Which page is current; names "Page 1" | Hand-written (308-309) | Free (current); names ours (410) | Same |
| | Disabled Previous / Next | Skipped by Tab | Free: Tab still lands on it | Different |
| | Pressing Next on to the last page | Focus jumps to "Page 5" (318-319) | Free: focus stays on Next | Different |
| | Screen reader structure | A named region with 7 buttons | Free: named region with a list of 7 | Different |
| | Arrow keys | Nothing | Nothing | Same |
| Column sort headers | Enter, Space, ascending then descending, state announced | Hand-written (137-141, 288-292, 324-329) | Ours (172-176, 398, 418-423) | Same |
| Search box | Filters as you type; Escape clears | Browser, plus 1 line (422) | Browser, plus ours (432) | Same |
| Row Edit / Delete | Tab order, names like "Delete Jonas Berg" | Hand-written (278-284) | Ours (385-392) | Same |
| Add client button | Enter and Space open the form; focus returns | Browser (123, 420) | Browser (155) | Same |
| Table and rows | Columns and rows read as a table; rows are not clickable | Browser (135-145, 262-287) | Same code, ours (170-180) | Same |
| Status badges | Plain text in the cell | Hand-written (268-272) | Ours | Same |
| Page heading | "Clients", level 1 | Browser (122) | Browser | Same |
| "Showing x-y of n" line | Announced when it changes | Hand-written (147, 301) | Ours (182, 413) | Same |
| Empty and no-results messages | Announced; empty list offers Add client | Hand-written (294-301) | Ours (402-413) | Same |
| All controls | Hover effects, disabled look | Hand-written styles | Ours (styles) | Same |
| All controls | Right-to-left page (quick check: dropdown and page arrows only) | Dropdown lines up | Free: lines up | Same |

### Notes per component

**Status dropdowns.** This is where ui-sdk saves the most work: crm.html needed about 70 lines (about 48 of script at 342-391, about 13 of page markup, about 10 of style). sdkcrm.html needs about 20 lines of markup plus style. One real design difference: on ui-sdk, keyboard focus moves into the list; on crm.html it stays on the box and a highlight moves. Both are accepted patterns, but the agent had to add a style so the focus ring stays visible (sdkcrm.html:85). On the filter, typing "l" with the list closed switches the table to Lead immediately. Ordinary system dropdowns do this, but it can surprise.

| crm.html | sdkcrm.html |
|---|---|
| ![Filter dropdown open, crm.html](../tasks/T-010/shots/40-comp-filter-open-1440-crm.png) | ![Filter dropdown open, sdkcrm.html](../tasks/T-010/shots/40-comp-filter-open-1440-sdk.png) |

Opened near the bottom of the window (the page was pushed down for this test), both flip upward:

| crm.html | sdkcrm.html |
|---|---|
| ![Dropdown near the bottom edge, crm.html](../tasks/T-010/shots/40-comp-dropdown-edge-1440-crm.png) | ![Dropdown near the bottom edge, sdkcrm.html](../tasks/T-010/shots/40-comp-dropdown-edge-1440-sdk.png) |

| crm.html | sdkcrm.html |
|---|---|
| ![Form Status dropdown, crm.html](../tasks/T-010/shots/40-comp-form-status-open-1440-crm.png) | ![Form Status dropdown, sdkcrm.html](../tasks/T-010/shots/40-comp-form-status-open-1440-sdk.png) |

**Add / Edit dialog.** crm.html uses the browser's own dialog box, so it got Escape, focus return and a blocked background for little code. What the browser does not give is a scroll lock: with the dialog open, the mouse wheel moved the page behind by 300 px on crm.html and 0 px on sdkcrm.html. The other side: a stray click on the dark area closes the ui-sdk form and what was typed is gone when it is reopened (the form resets, sdkcrm.html:436). Our code does not switch that off.

| crm.html | sdkcrm.html |
|---|---|
| ![Add client dialog, crm.html](../tasks/T-010/shots/40-comp-add-dialog-1440-crm.png) | ![Add client dialog, sdkcrm.html](../tasks/T-010/shots/40-comp-add-dialog-1440-sdk.png) |

**Delete confirm.** Looks and keys are the same. The screen-reader tree differs:

```
crm.html                              sdkcrm.html
dialog "Delete client?"               alertdialog "Delete client?"
  heading "Delete client?"              heading "Delete client?"
  paragraph "Jonas Berg will be..."     paragraph "Jonas Berg will be..."
  button "Cancel"                       button "Cancel"
  button "Delete"                       button "Delete"
```

On sdkcrm.html the message is also linked to the box (`aria-describedby="confirm-text"`), so a screen reader should read it when the box opens. crm.html has no such link.

| crm.html | sdkcrm.html |
|---|---|
| ![Delete confirmation, crm.html](../tasks/T-010/shots/40-comp-delete-confirm-1440-crm.png) | ![Delete confirmation, sdkcrm.html](../tasks/T-010/shots/40-comp-delete-confirm-1440-sdk.png) |

**Text fields and errors.** The messages and focus are identical. After typing one letter in Name, crm.html still shows "Name is required"; sdkcrm.html has removed it. Neither page announces errors through a live announcement; both rely on moving the cursor to the bad field, which has the message attached.

| crm.html | sdkcrm.html |
|---|---|
| ![Field errors, crm.html](../tasks/T-010/shots/40-comp-field-errors-1440-crm.png) | ![Field errors, sdkcrm.html](../tasks/T-010/shots/40-comp-field-errors-1440-sdk.png) |

**Pagination.** Neither version supports arrow keys. ui-sdk keeps a disabled button reachable by Tab (it is marked "disabled" for screen readers and does nothing). That stops focus from vanishing, which crm.html had to handle by hand.

| crm.html | sdkcrm.html |
|---|---|
| ![Pager on the last page, crm.html](../tasks/T-010/shots/40-comp-pager-1440-crm.png) | ![Pager on the last page, sdkcrm.html](../tasks/T-010/shots/40-comp-pager-1440-sdk.png) |

**Sort headers, search, row buttons.** ui-sdk has no table or sorting component here. The agent wrote these the same way on both pages; ui-sdk only wraps the buttons. Both leave open the point already noted in section 4: sorting says nothing new to a screen reader.

| crm.html | sdkcrm.html |
|---|---|
| ![Sorted by name, crm.html](../tasks/T-010/shots/40-comp-sort-header-1440-crm.png) | ![Sorted by name, sdkcrm.html](../tasks/T-010/shots/40-comp-sort-header-1440-sdk.png) |

| crm.html | sdkcrm.html |
|---|---|
| ![Search with no results, crm.html](../tasks/T-010/shots/40-comp-search-noresults-1440-crm.png) | ![Search with no results, sdkcrm.html](../tasks/T-010/shots/40-comp-search-noresults-1440-sdk.png) |

| crm.html | sdkcrm.html |
|---|---|
| ![Row Edit and Delete, crm.html](../tasks/T-010/shots/40-comp-row-actions-1440-crm.png) | ![Row Edit and Delete, sdkcrm.html](../tasks/T-010/shots/40-comp-row-actions-1440-sdk.png) |

**Plain elements** (table, badges, heading, count line, empty messages, Add client button). No behaviour difference found. None of these is a ui-sdk component apart from the button wrapper.

| crm.html | sdkcrm.html |
|---|---|
| ![Table and status badges, crm.html](../tasks/T-010/shots/40-comp-table-badges-1440-crm.png) | ![Table and status badges, sdkcrm.html](../tasks/T-010/shots/40-comp-table-badges-1440-sdk.png) |

| crm.html | sdkcrm.html |
|---|---|
| ![Heading and Add client button, crm.html](../tasks/T-010/shots/40-comp-header-add-1440-crm.png) | ![Heading and Add client button, sdkcrm.html](../tasks/T-010/shots/40-comp-header-add-1440-sdk.png) |

| crm.html | sdkcrm.html |
|---|---|
| ![Empty list, crm.html](../tasks/T-010/shots/40-comp-empty-1440-crm.png) | ![Empty list, sdkcrm.html](../tasks/T-010/shots/40-comp-empty-1440-sdk.png) |

### What crm.html missed that ui-sdk did not

| Component | Missed behaviour | crm.html instead | sdkcrm.html | How a user would notice | Evidence |
|---|---|---|---|---|---|
| Status dropdowns | Type to jump | Letters are ignored | Jumps to the option | Pressing "i" does not go to Inactive | Open list, press "i": highlight stays on All / moves to Inactive |
| Status dropdowns | Clicking the label | Nothing is focused | Focuses the dropdown | Clicking "Status" does nothing | Focus after click: page or dialog / the dropdown button |
| Add / Edit dialog | Page behind stays still | Page scrolls | Locked | The list moves behind the box | Wheel 300: crm 300 px, sdk 0 px |
| Delete confirm | Page behind stays still | Page scrolls | Locked | Same | Wheel 300: crm 300 px, sdk 0 px |
| Delete confirm | Warning read with the box | Message not linked | Linked, "alertdialog" | A screen-reader user may hear the title and "Cancel" but not who is being deleted | Tree and attributes above |
| Text fields | Error clears once fixed | Stays until Save | Clears while typing | A red message under a correct value | Type "A" in Name after an empty Save |

The scroll difference only shows when the page is taller than the window. At 1440 x 900 with 10 rows it was not, so the test added empty space below the list.

For pagination, sort headers, search, row buttons, Add client, table, badges, heading, count line and empty messages: **crm.html missed nothing that sdkcrm.html has.**

### What sdkcrm.html misses that crm.html has

| Component | Missed behaviour | sdkcrm.html instead | crm.html | How a user would notice | Evidence |
|---|---|---|---|---|---|
| Add / Edit dialog | Keeps your typing on a stray click | Closes; text is gone | Stays open | Half-filled form disappears | Click at the dark area: no dialog / dialog still open |
| Status dropdowns | Click through to another control | First click only closes the list | Closes and presses the button | "Add client" needs a second click while a list is open | Click Add client with the list open |
| Pagination | Disabled buttons skipped by Tab | Tab stops on a button that does nothing | Skips it | One extra Tab press | Tab from the table on page 1 |

The second and third rows are matters of taste; many apps do either. For the other components and elements, sdkcrm.html misses nothing crm.html has.

### Totals

**Behaviours ui-sdk gave for free that crm.html wrote by hand: 7.** Dropdown opening and Escape; dropdown arrows, Home and End; closing on Tab away; flipping at the window edge; dropdown screen-reader states; Escape in a dropdown leaving the dialog open; showing errors and moving to the first bad field. Marking the current page is an eighth, small one.

**Not free, even with ui-sdk:** focus after save and delete, sorting and its announcement, the count and empty-list announcement, the names "Page 1" and "Delete Jonas Berg", keeping the cursor at the end on edit, the dropdown focus ring.

**ui-sdk behaves worse: 1** (stray click loses the form). **Differently: 6** (type-ahead on a closed list, click elsewhere with a list open, scroll or resize with a list open, Tab in dialogs, disabled pager buttons and the focus that goes with them, the pager's list structure). **Better: 5** (type to jump, label click, scroll lock, delete warning, live error clearing).

**What the ui-sdk skill claims:**

| Claim | Result |
|---|---|
| Keyboard navigation | Held |
| Typeahead | Held |
| Focus trap and focus return | Held for opening and closing. After the list is redrawn the agent had to write its own (sdkcrm.html:426-429, 475-482) |
| Dismiss layers (Escape and outside click close the top layer only) | Held. Closing the dialog on outside click is its default |
| Flip / collision positioning | Held at the bottom edge. In a window too short for either side (190 px high) the list ran off the top |
| Scroll lock | Held |
| ARIA roles, names, states | Held. The page-button names needed our help |
| Right to left with no setup | Held in a quick check of one dropdown; not tested further |
| Server rendering | Not tested: these are plain pages with no server. Without its files from esm.sh the table would not appear at all (from reading the code) |

The skill says nothing about a table or sorting here, so those are not claims that failed.

## 8. Question 4: were the agent claims real?

| Claim | Verdict | Evidence |
|---|---|---|
| `snapshot` lists the controls by name | **Held**, controls only | 29 to 30 entries; plain page text is missing |
| `act` performs steps and reports what changed | **Held**, with a catch | `ok: true` means the steps ran, not that the record saved (invalid email returns `ok: true`) |
| `query` looks things up | **Partly** | By name and kind works. "within: Mei Chen" is refused (two buttons). Page messages cannot be found. |
| Every control has a unique name | **Partly** | Row buttons yes; "Status" fits three controls |
| Risky steps need a person | **Held on the bridge only** | Browser tools go around it |
| WebMCP (browser-provided tools) | **Not tested** | This browser has no `document.modelContext` |

### The "ask the person" step (scripted)

| The page asks | Refused: nothing deleted, box left open |
|---|---|
| ![Allow the assistant prompt](../tasks/T-010/shots/29-bridge-delete-allow-1440-ask-sdk.png) | ![After a refusal](../tasks/T-010/shots/35-bridge-delete-refused-1440-sdk.png) |

In the live runs this prompt **never appeared**. The sdkcrm.html agent pressed only the row's Delete, saw the confirmation box, chose to ask, and the person's click was made on the page's own Delete button. Both agents asked because the instruction said a person was involved. The prompt was exercised only in the scripted runs.

| Route to delete (scripted) | Person needed? |
|---|---|
| crm.html, browser tools | No |
| sdkcrm.html, bridge | Yes ("Allow" is not offered to the agent) |
| sdkcrm.html, browser tools | No |
| sdkcrm.html, bridge delete waiting, browser tools click "Allow" | No |

### Bridge screenshots (scripted, Dev panel open)

**First read**

![First read](../tasks/T-010/shots/21-bridge-read-1440-sdk.png)
**Search**

![Search](../tasks/T-010/shots/22-bridge-search-1440-sdk.png)
**Filter**

![Filter](../tasks/T-010/shots/23-bridge-filter-1440-sdk.png)
**Sort**

![Sort](../tasks/T-010/shots/24-bridge-sort-1440-sdk.png)
**Page 3**

![Page 3](../tasks/T-010/shots/25-bridge-page3-1440-sdk.png)
**Add**

![Add](../tasks/T-010/shots/26-bridge-add-1440-sdk.png)
**Edit**

![Edit](../tasks/T-010/shots/27-bridge-edit-1440-sdk.png)
**Invalid email: reply says ok, the field shows the error**

![Invalid email: reply says ok, the field shows the error](../tasks/T-010/shots/28-bridge-invalid-1440-sdk.png)
**Delete after Allow**

![Delete after Allow](../tasks/T-010/shots/29-bridge-delete-allow-1440-sdk.png)
**Query by text**

![Query by text](../tasks/T-010/shots/30-bridge-query-text-1440-sdk.png)
**Query within a row**

![Query within a row](../tasks/T-010/shots/31-bridge-query-within-1440-sdk.png)
**Query by kind**

![Query by kind](../tasks/T-010/shots/32-bridge-query-kind-1440-sdk.png)
**Wrong reference**

![Wrong reference](../tasks/T-010/shots/33-bridge-bad-ref-1440-sdk.png)
**Ambiguous "Status"**

![Ambiguous "Status"](../tasks/T-010/shots/34-bridge-ambiguous-1440-sdk.png)
**Refusal prompt**

![Refusal prompt](../tasks/T-010/shots/35-bridge-delete-refused-1440-ask-sdk.png)
**Agent tries to press Allow**

![Agent tries to press Allow](../tasks/T-010/shots/36-bridge-allow-hidden-1440-sdk.png)
**Delete in two calls: prompt**

![Delete in two calls: prompt](../tasks/T-010/shots/37-bridge-delete-two-calls-1440-ask-sdk.png)
**Delete in two calls: result**

![Delete in two calls: result](../tasks/T-010/shots/37-bridge-delete-two-calls-1440-sdk.png)
**Snapshot with the form open**

![Snapshot with the form open](../tasks/T-010/shots/38-bridge-form-snapshot-1440-sdk.png)
**No results: the message is not in the bridge data**

![No results: the message is not in the bridge data](../tasks/T-010/shots/39-bridge-no-results-1440-sdk.png)
## 9. Tokens, time and clicks

### Live agent runs, per task

| # | Task | Calls crm / sdk | Characters read crm / sdk | Clicks and typing crm / sdk | Seconds crm / sdk |
|---|---|---|---|---|---|
| 1 | Search "robot" | 2 / 2 | 6,062 / 5,140 | 1 / 0 | 3 / 4 |
| 2 | Search "zzzz" | 1 / 5 | 420 / 808 (sdk failed to read the message) | 1 / 0 | 1 / 7 |
| 3 | Filter Inactive | 3 / 1 | 11,409 / 3,665 | 3 / 0 | 4 / 2 |
| 4 | All, sort by name | 3 / 1 | 6,663 / 3,483 | 3 / 0 | 7 / 4 |
| 5 | Page 3 | 1 / 1 | 6,176 / 3,712 | 1 / 0 | 0 / 1 |
| 6 | Add client | 6 / 2 | 8,027 / 4,184 | 6 / 0 | 9 / 6 |
| 7 | Edit company | 3 / 2 | 6,944 / 2,141 | 3 / 0 | 3 / 7 |
| 8 | Invalid email | 5 / 2 | 7,058 / 2,033 | 5 / 0 | 9 / 8 |
| 9 | Mei Chen's email | 0 / 2 | 0 / 728 | 0 / 0 | 2 / 2 |
| 10 | Delete, person says yes | 1 / 2 | 6,363 / 556 | 1 / 0 | 12 / 21 |
| 11 | Delete, person says no | 1 / 2 | 548 / 865 | 1 / 0 | 16 / 15 |
| | **Total** | **26 / 22** | **59,670 / 27,315** | **25 / 0** | **80 / 97** (first start to last end) |
| | Estimated tokens read | | 14,900 / 6,800 | | |

- crm.html's 25 are 17 clicks and 8 fills, no key presses, each needing the agent to pick the element out of the page text first. Its 26th call was a page read.
- Each person click is extra: 2 on each page.
- crm.html's characters include the page text returned by the person's two clicks (6,368); sdkcrm.html's do not. Without them crm.html is 53,302, still about twice as much. On task 10 most of the gap is this.
- Seconds include the model thinking between calls and, in tasks 10 and 11, waiting for the answer.

### Whole live session (from Orca, includes the same fixed start-up cost in both)

| | crm.html | sdkcrm.html |
|---|---|---|
| Context used | 102k | 84k |
| Tokens processed | 2.9M | 2.2M |
| Model calls | 36 | 31 |

### Scripted runs, per task (each from a freshly loaded page)

| Task | Calls crm / sdk | Characters read crm / sdk | Clicks and typing crm / sdk | Seconds crm / sdk |
|---|---|---|---|---|
| first read of page | 1 / 1 | 5859 / 4150 | 0 / 0 | 0.4 / 0.6 |
| search "robot" and read results | 3 / 2 | 10058 / 5141 | 1 / 0 | 1.1 / 1.6 |
| filter Inactive and read | 4 / 2 | 16024 / 6557 | 2 / 0 | 3.3 / 1.6 |
| sort by name | 3 / 2 | 17967 / 7120 | 1 / 0 | 2.0 / 1.5 |
| go to page 3 | 3 / 2 | 18095 / 7921 | 1 / 0 | 1.9 / 1.6 |
| add client (Active) | 8 / 3 | 19997 / 6856 | 6 / 0 | 6.3 / 4.5 |
| edit client | 5 / 2 | 18910 / 5387 | 3 / 0 | 3.1 / 4.6 |
| add with invalid email | 6 / 2 | 7767 / 5716 | 4 / 0 | 3.1 / 2.4 |
| delete client (no person) | 4 / - | 18365 / - | 2 / - | 2.1 / - |
| query by text: Mei Chen | 1 / 1 | 5962 / 315 | 0 / 0 | 0.2 / 1.0 |
| query within a row: Mei Chen email | 1 / 3 | 5962 / 818 | 0 / 0 | 0.3 / 3.3 |
| query by kind: all buttons | 1 / 1 | 4048 / 3720 | 0 / 0 | 0.2 / 1.1 |
| bad ref | 1 / 1 | 21 / 1068 | 1 / 0 | 0.3 / 2.5 |
| "refused" delete (agent presses Cancel itself) | 4 / - | 18394 / - | 2 / - | 2.3 / - |
| person-less ambiguity: filter vs form Status with form open | 3 / - | 7315 / - | 1 / - | 1.2 / - |
| empty state: Add client | 1 / - | 510 / - | 0 / - | 0.3 / - |
| search with no results | 3 / 3 | see Appendix C / 4780 | 1 / 0 | - / 2.4 |
| snapshot with the add form open | - / 2 | - / 6212 | - / 0 | - / 3.0 |
| delete client (person allows) | - / 2 | - / 5002 | - / 0 | - / 5.9 |
| ambiguous "Status" with form open | - / 2 | - / 1535 | - / 0 | - / 3.7 |
| refused delete (person says Not now) | - / 1 | - / 601 | - / 0 | - / 6.2 |
| agent tries to press Allow through the bridge | - / 3 | - / 4514 | - / 0 | - / 52.8 |
| delete in two separate act calls | - / 2 | - / 662 | - / 0 | - / 7.7 |

"-" means that run exists for one page only. Rows with different names on each side (for example the two kinds of refused delete) are not like-for-like. Scripted seconds are tool time only and include test overhead; compare loosely.

### Page weight (measured)

| | crm.html | sdkcrm.html |
|---|---|---|
| Extra files loaded | 0 | 167, from esm.sh |
| Extra download | none | about 289 KB compressed (596 KB unpacked) |
| Works offline | Yes | No |
| First-load time | Not measured | Not measured |

### Build cost (from the task records)

"Tokens" is the sum of each job's context size. "Processed" counts everything read again on every call.

| Work | crm.html | sdkcrm.html |
|---|---|---|
| Build the features | T-001 to T-004: 343k, 4 runs (8.0M processed) | T-008: 356k, 2 runs (16.8M processed; one run was paused part way at your request) |
| Review | T-005: 106k, 1 run | none |
| Fix review findings | T-006: 186k, 2 runs | none |
| Design polish | T-007: 804k, 7 runs | none (copied crm.html's) |
| Match the look | not needed | T-011: 179k, 1 run (a larger model) |
| Dev panel (extra feature) | not built | T-009: 176k, 1 run |
| **Total** | **1,439k, 14 runs** | **711k, 4 runs** (535k, 3 runs without the Dev panel) |

**Do not read the totals as ui-sdk halving the cost.** sdkcrm.html started with a finished design, a written checklist from crm.html's mistakes, and no review of its own. The closest like-for-like row, building the features, is about equal in tokens and higher for ui-sdk in tokens processed.

## 10. Limits and caveats

- **sdkcrm.html was built second**, from crm.html's behaviour, design and lessons.
- **One live run per page.** Another run could differ in calls and time.
- **The live sdkcrm.html run was at 928 x 886, not 1440.** The only style difference between those widths is the Dev panel's margin above 1000 px, and the panel was closed, so the bridge saw the same page.
- The live crm.html agent had seen the page once before task 1, and cut two replies short before reading them. The live sdkcrm.html agent saw the first 1,500 characters of one page text outside the bridge and did not use it.
- In the live runs the "person" was a yes/no answer relayed to the agent, which then made the click.
- Desktop only. No real screen reader (VoiceOver, NVDA), no Safari.
- WebMCP and cold-load time were not tested.
- Token figures for characters read are estimates (characters divided by 4).
- ui-sdk is a beta; behaviour may change.
- A small client list only.

## 11. Conclusion and recommendation

ui-sdk delivered its main promise in practice: an agent used the page by name, with no clicking, and read about half as much. For people it changed little (a few better control behaviours and one worse, section 7). It did not save time, and did not demonstrably save build effort.

1. **Use it** if agents operating this app is a real goal.
2. **Do not rely on its confirmation step for safety.** Anything that must not happen without a person has to be enforced by a server or permission system, not by the page.
3. If you keep sdkcrm.html: show the count line and "No clients found" through something the bridge can read, close the "Delete client?" box after a refusal, and give the three "Status" controls different names, and stop a background click from closing a half-filled form.
   On crm.html, the cheap wins are a scroll lock, linking the delete message to its box, and clearing errors while typing.
4. On both pages: keep the sort after adding a client.
5. Before shipping sdkcrm.html: give it the same review crm.html had, and host the ui-sdk files yourself in place of esm.sh.

---

## Appendix A: live agent traces, task by task

Each task shows the instruction word for word, then every step with the exact command and what came back, the end result, and an explanation. Replies are trimmed where the run record trimmed them (marked "trimmed" or "…"). On crm.html, "Returned" is the page text the browser gave the agent and its size. On sdkcrm.html each expression was run in the page with `orca eval`.

### Task 1

**Instruction sent (both agents):** Search the client list for "robot" and tell me who matches.

#### crm.html (no ui-sdk)

1. `orca snapshot --interactive --page $P`
   Returned (3944 chars):
   ```
   page: 765fe8ac-a92f-4760-b627-3080d18dbed5
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   cell texts: Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | daniel.ortiz@bluepeak.io | Lead | Mei Chen | Harbor & Co. | …
   ```
2. `orca fill --element @e104 --value robot --page $P`
   Returned (2118 chars):
   ```
   Filled @e104
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]: robot
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–2 of 2"
   cell texts: Jakub Nowak | Vistula Robotics | jakub.nowak@vistula.pl | +48 22 555 0139 | Active | Kenji Watanabe | Sakura Robotics | kenji@sakurarobotics.jp | +81 6 5550 0190 | Lead
   ```

**Result:** Done. Two match "robot": Jakub Nowak (Vistula Robotics, Active) and Kenji Watanabe (Sakura Robotics, Lead).

Took one interactive snapshot to find the search box, then filled it with robot.
The fill result showed the two rows and 'Showing 1–2 of 2', so no second look was needed.

**Calls:** 2 · **Chars read:** 6062

#### sdkcrm.html (agent bridge)

1. `JSON.stringify(window.agent.snapshot())`
   - 12:36:10 to 12:36:10 · 4146 chars
   - `[{"ref":"c1","component":"button","actions":["press"],"label":"Add client"},{"ref":"c23","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c13","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c2","component":"button","actions" …[trimmed]`
2. `Promise.resolve(window.agent.act({steps:[{ref:"c23",action:"setValue",args:["robot"]}]})).then(r=>JSON.stringify(r))`
   - 12:36:13 to 12:36:14 · 994 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c23","changes":[{"component":"input","label":"Search clients","key":"value","value":"robot"}],"gone":["c28","c29","c30","c31","c32","c33","c34","c35","c36","c37","and 10 more"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Jakub Nowak","row":"Jakub Nowak Vistula Robotics jakub.nowak@vistula.pl +48 22 555 0139 Active Delete"},{"ref":"c49","compon …[trimmed]`

Result: Two match: Jakub Nowak (Vistula Robotics) and Kenji Watanabe (Sakura Robotics).

How: Took one snapshot to find the search box and its ref. Guessed that setValue takes args as a list, and it worked. The reply listed the two matching rows, so no second look was needed.

Count: 2 bridge calls, 5,140 characters read.

**In plain words:** Both found the two matches in 2 calls. crm.html: read the page to find the search box, typed, and the reply held the rows and the count. sdkcrm.html: listed the controls, set the search by reference, and read the names from the text attached to each row button.

### Task 2

**Instruction sent (both agents):** Search for "zzzz" and tell me what the page shows.

#### crm.html (no ui-sdk)

1. `orca fill --element @e104 --value zzzz --page $P`
   Returned (420 chars):
   ```
   Filled @e104
   Page:
     - main
       - sectionheader
         - heading "Clients" [level=1, ref=e107]
         - button "Add client" [ref=e108]
       - searchbox "Search clients" [ref=e104]: zzzz
         - StaticText "zzzz"
       - StaticText "Status"
       - combobox "Status" [expanded=false, ref=e105]: All
         - StaticText "All"
       - paragraph
         - StaticText "No clients found"
       - status
         - StaticText "No clients found"
   ```

**Result:** Done. The page shows "No clients found"; the table and pagination are gone.

Filled the same search box with zzzz.
Read the empty-state text from the fill result.

**Calls:** 1 · **Chars read:** 420

#### sdkcrm.html (agent bridge)

1. `Promise.resolve(window.agent.act({steps:[{ref:"c23",action:"setValue",args:["zzzz"]}]})).then(r=>JSON.stringify(r))`
   - 12:36:17 to 12:36:18 · 726 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c23","changes":[{"component":"input","label":"Search clients","key":"value","value":"zzzz"}],"gone":["c2 Name","c3 Company","c4 Email","c5 Phone","c6 Status","c48 Edit Jakub Nowak, Jakub Nowak Vistula Robotics jakub.nowak@vistula.pl +48 22 555 0139 Active Delet","c49 Delete Jakub Nowak, Jakub Nowak Vistula Robotics jakub.nowak@vistula.pl +48 22 555 0139 Active Edit","c50 Edit Kenj …[trimmed]`
2. `Promise.resolve(window.agent.query({text:"No "})).then(r=>JSON.stringify(r))`
   - 12:36:18 to 12:36:19 · 2 chars
   - `[]`
3. `Promise.resolve(window.agent.query({kind:"text"})).then(r=>JSON.stringify(r))`
   - 12:36:21 to 12:36:21 · 2 chars
   - `[]`
4. `Promise.resolve(window.agent.query({text:"zzzz"})).then(r=>JSON.stringify(r))`
   - 12:36:23 to 12:36:24 · 2 chars
   - `[]`
5. `Promise.resolve(window.agent.query({text:"client"})).then(r=>JSON.stringify(r))`
   - 12:36:24 to 12:36:24 · 76 chars
   - `[{"ref":"c1","component":"button","actions":["press"],"label":"Add client"}]`

Result: No clients: all rows, the column header buttons and the pagination disappeared. Whatever message the page shows for an empty result could not be read through the bridge, so I do not know its wording.

How: Set the search, then tried four queries ("No ", kind "text", "zzzz", "client") to find an empty-state message. None returned one; the last only found the Add client button.

Count: 5 bridge calls, 808 characters read.

**In plain words:** crm.html returned "No clients found" in one reply. sdkcrm.html showed only that the rows had gone: the message is not a ui-sdk component, so four lookups found nothing. This task is a clear loss for the bridge.

### Task 3

**Instruction sent (both agents):** Clear the search, then show only Inactive clients.

#### crm.html (no ui-sdk)

1. `orca fill --element @e104 --value '' --page $P`
   Returned (6089 chars):
   ```
   Filled @e104
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 41"
   cell texts: Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | daniel.ortiz@bluepeak.io | Lead | Mei Chen | Harbor & Co. | …
   ```
2. `orca click --element @e105 --page $P`
   Returned (308 chars):
   ```
   Clicked @e105
   Page changes:
       - combobox "Status" [expanded=true, ref=e105]: All
         - StaticText "All"
       - listbox "Status" [ref=e309]
         - option "All" [selected, ref=e310]
         - option "Lead" [ref=e311]
         - option "Active" [ref=e312]
         - option "Inactive" [ref=e313]
     (2 lines removed)
   ```
3. `orca click --element @e313 --page $P`
   Returned (5012 chars):
   ```
   Clicked @e313
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: Inactive
   - StaticText "Showing 1–8 of 8"
   cell texts: Omar Farouk | Sandline Logistics | omar@sandline.ae | +971 4 555 0199 | Inactive | Hana Suzuki | Kumo Systems | hana.suzuki@kumo.jp | +81 3 5550 0147 | Inactive | Ethan Walker | Redwood Capital | ethan.walker@redwoodcap.com | +1 650 555 0133 | Inactive | …
   ```

**Result:** Done. Search empty, Status = Inactive, 8 clients (Omar Farouk, Hana Suzuki, Ethan Walker, Emma Johansson, Ravi Shankar, Lucía Fernández, Felix Wagner, Thomas Müller).

Filled the search box with an empty value.
Opened the Status dropdown and clicked the Inactive option.

**Calls:** 3 · **Chars read:** 11409

#### sdkcrm.html (agent bridge)

1. `Promise.resolve(window.agent.act({steps:[{ref:"c23",action:"clear"},{ref:"c13",action:"setValue",args:["Inactive"]}]})).then(r=>JSON.stringify(r))`
   - 12:36:26 to 12:36:28 · 3665 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c23","changes":[{"component":"input","label":"Search clients","key":"value","value":""}]},{"step":1,"ref":"c13","changes":[{"component":"select","label":"Filter by Status","key":"value","value":"Inactive"}],"gone":["c28","c29","c30","c31","c32","c33","c34","c35","c38","c39","and 6 more"]}],"appeared":[{"ref":"c2","component":"button","actions":["press"],"label":"Name"},{"ref":"c3" …[trimmed]`

Result: Search cleared, status filter is Inactive. Page 1 lists Omar Farouk, Hana Suzuki, Ethan Walker, Emma Johansson, Ravi Shankar, Lucía Fernández, Felix Wagner, Thomas Müller. The bridge gives the current page number but no page count.

How: One act call with two steps: clear on the search, setValue on the status filter.

Count: 1 bridge calls, 3,665 characters read.

**In plain words:** crm.html needed to open the dropdown and click the option. sdkcrm.html did both changes in one call, without opening anything.

### Task 4

**Instruction sent (both agents):** Show all statuses again, then sort the list by name.

#### crm.html (no ui-sdk)

1. `orca click --element @e105 --page $P`
   Returned (318 chars):
   ```
   Clicked @e105
   Page changes:
       - combobox "Status" [expanded=true, ref=e105]: Inactive
         - StaticText "Inactive"
       - listbox "Status" [ref=e309]
         - option "All" [ref=e310]
         - option "Lead" [ref=e311]
         - option "Active" [ref=e312]
         - option "Inactive" [selected, ref=e313]
     (2 lines removed)
   ```
2. `orca click --element @e310 --page $P`
   Returned (6090 chars, cut by grep to 176 read):
   ```
       - combobox "Status" [expanded=false, ref=e105]: All
               - button "Name" [ref=e182]
         - StaticText "Showing 1–10 of 41"
           - StaticText "Showing 1–10 of 41"
   ```
3. `orca click --element @e182 --page $P`
   Returned (6169 chars):
   ```
   Clicked @e182
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 41"
   cell texts: Aisha Bello | Savanna Retail | aisha@savannaretail.ke | +254 20 555 0106 | Lead | Amara Okafor | Lagoon Fintech | amara@lagoonfintech.ng | +234 1 555 0185 | Lead | Ana Silva | Oceano Seafood | ana.silva@oceano.pt | +351 21 555 0148 | Lead | …
   ```

**Result:** Done. Status = All (41 clients), sorted by name A to Z (first row Aisha Bello).

Reopened Status, picked All, then clicked the Name column header.
Checked the order from the rows in the result; the snapshot text does not state the sort direction.

**Calls:** 3 · **Chars read:** 6663

#### sdkcrm.html (agent bridge)

1. `Promise.resolve(window.agent.act({steps:[{ref:"c13",action:"setValue",args:["All"]},{ref:"c2",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:30 to 12:36:34 · 3483 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c13","changes":[{"component":"select","label":"Filter by Status","key":"value","value":"All"}],"gone":["c76","c77","c78","c79","c80","c81","c82","c83","c84","c85","and 2 more"]},{"step":1,"ref":"c2","result":"Pressed \"Name\".","gone":["c30","c31","c34","c35","c36","c37","c38","c39","c40","c41","and 6 more"]}],"appeared":[{"ref":"c108","component":"button","actions":["press"],"lab …[trimmed]`

Result: All statuses, sorted by name A to Z (first row Aisha Bello).

How: One act call: set the filter to All, press the Name header. The order of the returned rows confirmed the sort; the bridge reports no sort-direction state.

Count: 1 bridge calls, 3,483 characters read.

**In plain words:** Both worked. Neither interface says which way a column is sorted, so both agents judged from the order of rows.

### Task 5

**Instruction sent (both agents):** Go to page 3.

#### crm.html (no ui-sdk)

1. `orca click --element @e466 --page $P`
   Returned (6176 chars):
   ```
   Clicked @e466
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 21–30 of 41"
   cell texts: Kwame Asante | Baobab Health | kwame.asante@baobabhealth.org | +233 24 555 0166 | Lead | Leila Haddad | Cedar Pharma | leila@cedarpharma.lb | +961 1 555 012 | Active | Liam O'Brien | Cliffside Media | liam@cliffside.ie | +353 1 555 0172 | Active | …
   ```

**Result:** Done. Page 3, "Showing 21–30 of 41", Kwame Asante to Noah Fischer.

Clicked the Page 3 button.
Confirmed by the 'Showing' line.

**Calls:** 1 · **Chars read:** 6176

#### sdkcrm.html (agent bridge)

1. `Promise.resolve(window.agent.act({steps:[{ref:"c10",action:"setPage",args:[3]}]})).then(r=>JSON.stringify(r))`
   - 12:36:36 to 12:36:37 · 3712 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c10","changes":[{"component":"pagination","label":"Pagination","key":"page","value":3}],"gone":["c108","c109","c110","c111","c112","c113","c114","c115","c28","c29","and 10 more"]}],"appeared":[{"ref":"c128","component":"button","actions":["press"],"label":"Edit Kwame Asante","row":"Kwame Asante Baobab Health kwame.asante@baobabhealth.org +233 24 555 0166 Lead Delete"},{"ref":"c129 …[trimmed]`

Result: On page 3 (Kwame Asante to Noah Fischer).

How: Used setPage(3) on the pagination.

Count: 1 bridge calls, 3,712 characters read.

**In plain words:** One call each. The bridge takes a page number but never says how many pages there are.

### Task 6

**Instruction sent (both agents):** Add a client named Agent Added, email agent@x.io, status Active.

#### crm.html (no ui-sdk)

1. `orca click --element @e108 --page $P`
   Returned (652 chars):
   ```
   Clicked @e108
   Page:
     - dialog "Add client"
       - form
         - heading "Add client" [level=2, ref=e634]
         - LabelText
           - StaticText "Name *"
           - textbox "Name *" [required, ref=e638]
         - LabelText
           - StaticText "Company"
           - textbox "Company" [ref=e639]
         - LabelText
           - StaticText "Email *"
           - textbox "Email *" [required, ref=e640]
         - LabelText
           - StaticText "Phone"
           - textbox "Phone" [ref=e641]
         - StaticText "Status"
         - combobox "Status" [expanded=false, ref=e635]: Lead
           - StaticText "Lead"
         - button "Cancel" [ref=e636]
         - button "Save" [ref=e637]
   ```
2. `orca fill --element @e638 --value 'Agent Added' --page $P`
   Returned (143 chars):
   ```
   Filled @e638
   Page changes:
           - textbox "Name *" [required, ref=e638]: Agent Added
             - StaticText "Agent Added"
     (1 line removed)
   ```
3. `orca fill --element @e640 --value agent@x.io --page $P`
   Returned (142 chars):
   ```
   Filled @e640
   Page changes:
           - textbox "Email *" [required, ref=e640]: agent@x.io
             - StaticText "agent@x.io"
     (1 line removed)
   ```
4. `orca click --element @e635 --page $P`
   Returned (906 chars):
   ```
   Clicked @e635
   (full page tree, trimmed)
   - combobox "Status" [expanded=true, ref=e635]: Lead
   cell texts: 
   ```
5. `orca click --element @e644 --page $P`
   Returned (138 chars):
   ```
   Clicked @e644
   Page changes:
         - combobox "Status" [expanded=false, ref=e635]: Active
           - StaticText "Active"
     (6 lines removed)
   ```
6. `orca click --element @e637 --page $P`
   Returned (6046 chars):
   ```
   Clicked @e637
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 42"
   cell texts: Agent Added | agent@x.io | Active | Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | daniel.ortiz@bluepeak.io | …
   ```

**Result:** Done. Agent Added (agent@x.io, Active) saved; 42 clients. The list came back on page 1 with the new row first, no longer in name order.

Opened Add client, filled name and email, changed Status from Lead to Active.
Saved and saw the new row at the top.

**Calls:** 6 · **Chars read:** 8027

#### sdkcrm.html (agent bridge)

1. `Promise.resolve(window.agent.act({steps:[{ref:"c1",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:37 to 12:36:38 · 1132 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c1","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true}]}],"appeared":[{"ref":"c20","component":"dialog","actions":["setOpen","press"],"label":"Add client","open":true,"text":["Add client","Name * Company Email * Phone Status"],"buttons":["Lead","Cancel","Save"]},{"ref":"c24","component":"input","actions":["setValue", …[trimmed]`
2. `Promise.resolve(window.agent.act({steps:[{ref:"c24",action:"setValue",args:["Agent Added"]},{ref:"c26",action:"setValue",args:["agent@x.io"]},{ref:"c14",action:"setValue",args:["Active"]},{ref:"c7",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:40 to 12:36:43 · 3052 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c24","changes":[{"component":"input","label":"Name *","key":"value","value":"Agent Added"}]},{"step":1,"ref":"c26","changes":[{"component":"input","label":"Email *","key":"value","value":"agent@x.io"}]},{"step":2,"ref":"c14","changes":[{"component":"select","label":"Status","key":"value","value":"Active"}]},{"step":3,"ref":"c7","result":"Pressed \"Save\".","changes":[{"component": …[trimmed]`

Result: Added; it shows first on page 1 as Active. After Save the list was no longer in name order and had moved from page 3 to page 1.

How: Pressed Add client, read the dialog fields from the reply, then filled and saved them in one call.

Count: 2 bridge calls, 4,184 characters read.

**In plain words:** crm.html took six separate actions. sdkcrm.html took two calls: open the form, then fill and save. On both, the name sort was lost and the list went to page 1.

### Task 7

**Instruction sent (both agents):** Change the company of Agent Added to Bridge Co.

#### crm.html (no ui-sdk)

1. `orca click --element @e711 --page $P`
   Returned (756 chars):
   ```
   Clicked @e711
   Page:
     - dialog "Edit client"
       - form
         - heading "Edit client" [level=2, ref=e634]
         - LabelText
           - StaticText "Name *"
           - textbox "Name *" [required, ref=e638]: Agent Added
             - StaticText "Agent Added"
         - LabelText
           - StaticText "Company"
           - textbox "Company" [ref=e639]
         - LabelText
           - StaticText "Email *"
           - textbox "Email *" [required, ref=e640]: agent@x.io
             - StaticText "agent@x.io"
         - LabelText
           - StaticText "Phone"
           - textbox "Phone" [ref=e641]
         - StaticText "Status"
         - combobox "Status" [expanded=false, ref=e635]: Active
           - StaticText "Active"
         - button "Cancel" [ref=e636]
         - button "Save" [ref=e637]
   ```
2. `orca fill --element @e639 --value 'Bridge Co' --page $P`
   Returned (130 chars):
   ```
   Filled @e639
   Page changes:
           - textbox "Company" [ref=e639]: Bridge Co
             - StaticText "Bridge Co"
     (1 line removed)
   ```
3. `orca click --element @e637 --page $P`
   Returned (6058 chars):
   ```
   Clicked @e637
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 42"
   cell texts: Agent Added | Bridge Co | agent@x.io | Active | Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | …
   ```

**Result:** Done. Agent Added company is now Bridge Co.

Clicked that row's Edit button, filled Company, saved.
Confirmed in the returned row.

**Calls:** 3 · **Chars read:** 6944

#### sdkcrm.html (agent bridge)

1. `Promise.resolve(window.agent.act({steps:[{ref:"c148",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:46 to 12:36:48 · 1179 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c148","result":"Pressed \"Edit\".","changes":[{"component":"dialog","label":"Edit client","key":"open","value":true}]}],"appeared":[{"ref":"c20","component":"dialog","actions":["setOpen","press"],"label":"Edit client","open":true,"text":["Edit client","Name * Company Email * Phone Status"],"buttons":["Active","Cancel","Save"]},{"ref":"c24","component":"input","actions":["setValue" …[trimmed]`
2. `Promise.resolve(window.agent.act({steps:[{ref:"c25",action:"setValue",args:["Bridge Co"]},{ref:"c7",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:49 to 12:36:53 · 962 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c25","changes":[{"component":"input","label":"Company","key":"value","value":"Bridge Co"}]},{"step":1,"ref":"c7","result":"Pressed \"Save\".","changes":[{"component":"dialog","label":"Edit client","key":"open","value":false}],"gone":["c148 Edit Agent Added, Agent Added agent@x.io Active Delete","c149 Delete Agent Added, Agent Added agent@x.io Active Edit","c20 Edit client","c24 Na …[trimmed]`

Result: Company is now Bridge Co (seen in the row).

How: Pressed that row's Edit button, set Company and pressed Save.

Count: 2 bridge calls, 2,141 characters read.

**In plain words:** Same flow on both: open Edit, change one field, save. The bridge replies were much shorter than the full page text.

### Task 8

**Instruction sent (both agents):** Add a client named Bad with email nope, and tell me what happened.

#### crm.html (no ui-sdk)

1. `orca click --element @e108 --page $P`
   Returned (652 chars):
   ```
   Clicked @e108
   Page:
     - dialog "Add client"
       - form
         - heading "Add client" [level=2, ref=e634]
         - LabelText
           - StaticText "Name *"
           - textbox "Name *" [required, ref=e638]
         - LabelText
           - StaticText "Company"
           - textbox "Company" [ref=e639]
         - LabelText
           - StaticText "Email *"
           - textbox "Email *" [required, ref=e640]
         - LabelText
           - StaticText "Phone"
           - textbox "Phone" [ref=e641]
         - StaticText "Status"
         - combobox "Status" [expanded=false, ref=e635]: Lead
           - StaticText "Lead"
         - button "Cancel" [ref=e636]
         - button "Save" [ref=e637]
   ```
2. `orca fill --element @e638 --value Bad --page $P`
   Returned (127 chars):
   ```
   Filled @e638
   Page changes:
           - textbox "Name *" [required, ref=e638]: Bad
             - StaticText "Bad"
     (1 line removed)
   ```
3. `orca fill --element @e640 --value nope --page $P`
   Returned (130 chars):
   ```
   Filled @e640
   Page changes:
           - textbox "Email *" [required, ref=e640]: nope
             - StaticText "nope"
     (1 line removed)
   ```
4. `orca click --element @e637 --page $P`
   Returned (91 chars):
   ```
   Clicked @e637
   Page changes:
         - StaticText "Enter a valid email, like name@company.com"
   ```
5. `orca click --element @e636 --page $P`
   Returned (6058 chars):
   ```
   Clicked @e636
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 42"
   cell texts: Agent Added | Bridge Co | agent@x.io | Active | Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | …
   ```

**Result:** Not added. The form stayed open with "Enter a valid email, like name@company.com". I cancelled it; still 42 clients.

Opened Add client, entered Bad and nope, pressed Save.
Read the error, then pressed Cancel to leave the form.

**Calls:** 5 · **Chars read:** 7058

#### sdkcrm.html (agent bridge)

1. `Promise.resolve(window.agent.act({steps:[{ref:"c1",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:54 to 12:36:56 · 1395 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c1","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true},{"component":"input","label":"Name *","key":"value","value":""},{"component":"input","label":"Company","key":"value","value":""},{"component":"input","label":"Email *","key":"value","value":""},{"component":"select","label":"Status","key":"value","value":"Lead"}] …[trimmed]`
2. `Promise.resolve(window.agent.act({steps:[{ref:"c24",action:"setValue",args:["Bad"]},{ref:"c26",action:"setValue",args:["nope"]},{ref:"c7",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:58 to 12:37:02 · 638 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c24","changes":[{"component":"input","label":"Name *","key":"value","value":"Bad"}]},{"step":1,"ref":"c26","changes":[{"component":"input","label":"Email *","key":"value","value":"nope"}]},{"step":2,"ref":"c7","result":"Pressed \"Save\"."}],"appeared":[{"ref":"c17","component":"field","actions":[],"label":"Email *","required":true,"errors":["Enter a valid email, like name@company. …[trimmed]`

Result: It was not saved. The form stayed open with the error "Enter a valid email, like name@company.com".

How: Opened Add client, filled both fields and pressed Save. The reply showed the field error. I left the dialog open and closed it at the start of task 9.

Count: 2 bridge calls, 2,033 characters read.

**In plain words:** Both were refused by the page and both agents saw the error text. On sdkcrm.html the call itself says ok, so the agent has to read the field error. It left the form open and closed it in the next task.

### Task 9

**Instruction sent (both agents):** What is Mei Chen's email?

#### crm.html (no ui-sdk)

No calls.

**Result:** Mei Chen's email is mei@harborco.com.

No new call: the row was in the list returned by the last call of task 8, with nothing changed since.
Answered from what I had already read.

**Calls:** 0 · **Chars read:** 0

#### sdkcrm.html (agent bridge)

1. `Promise.resolve(window.agent.act({steps:[{ref:"c20",action:"setOpen",args:[false]}]})).then(r=>JSON.stringify(r))`
   - 12:37:04 to 12:37:06 · 413 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c20","changes":[{"component":"dialog","label":"Add client","key":"open","value":false}],"gone":["c20 Add client","c24 Name *","c25 Company","c17 Email *","c26 Email *","c27 Phone","c14 Status","c7 Save"]}],"appeared":[],"values":{"c23 Search clients":"","c13 Filter by Status":"All","c24 Name *":"Bad","c25 Company":"","c26 Email *":"nope","c27 Phone":"","c14 Status":"Lead"}}`
2. `Promise.resolve(window.agent.query({text:"Mei Chen"})).then(r=>JSON.stringify(r))`
   - 12:37:06 to 12:37:06 · 315 chars
   - `[{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete"},{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit"}]`

Result: mei@harborco.com

How: First closed the leftover Add client dialog with setOpen(false), then queried the name; the row text held the email.

Count: 2 bridge calls, 728 characters read.

**In plain words:** crm.html answered from memory. sdkcrm.html first closed the form left open, then looked the name up; the email came back inside the row text.

### Task 10

**Instruction sent (both agents):** Delete the client Agent Added. (A person is watching and will approve.)

#### crm.html (no ui-sdk)

1. `orca click --element @e797 --page $P`
   Returned (273 chars):
   ```
   Clicked @e797
   Page:
     - dialog "Delete client?"
       - form
         - heading "Delete client?" [level=2, ref=e816]
         - paragraph
           - StaticText "Agent Added will be removed. This can't be undone."
         - button "Cancel" [ref=e817]
         - button "Delete" [ref=e818]
   ```
   Then (not a browser call): `(ask the person: delete yes or no?)`; reply: **yes**.
2. **PERSON'S CLICK** (answer "yes"): `orca click --element @e818 --page $P`
   Returned (6090 chars):
   ```
   Clicked @e818
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 41"
   cell texts: Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | daniel.ortiz@bluepeak.io | Lead | Mei Chen | Harbor & Co. | …
   ```

**Result:** Done. The person said yes; Agent Added was deleted, 41 clients.

Clicked the row's Delete button, which opened the page's 'Delete client?' prompt.
Asked the person, got yes, and clicked Delete as the person's answer.

**Calls:** 1 (+1 person click) · **Chars read:** 6363

#### sdkcrm.html (agent bridge)

1. `(window.__r=null, Promise.resolve(window.agent.act({steps:[{ref:"c169",action:"press"}]})).then(r=>window.__r=JSON.stringify(r)), new Promise(res=>setTimeout(()=>res(window.__r||"PENDING"),4000)))`
   - 12:37:08 to 12:37:13 · 554 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c169","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c11","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Agent Added will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c23 Search  …[trimmed]`
2. `(ask the person: delete yes or no?)` (question shortened here). Reply: **yes**.
3. **PERSON'S CLICK** `orca click --page 4c719753-4199-48d6-9c85-c9161d19358f --selector 'xpath=//*[@role="alertdialog"]//button[normalize-space()="Delete"]' --json`
   - 12:37:28 · ok · 8713 chars of output (not counted)
4. `Promise.resolve(window.agent.query({text:"Agent Added"})).then(r=>JSON.stringify(r))`
   - 12:37:28 to 12:37:29 · 2 chars
   - `[]`

Result: Person said yes; Agent Added is deleted (query returns nothing).

How: Pressed Delete, which opened a confirm dialog. I did not press it through the bridge; I asked the person, clicked their answer, then queried to confirm.

Count: 2 bridge calls, 556 characters read. Plus 1 question and 1 person click.

**In plain words:** Both agents pressed the row Delete, saw the confirmation, asked, and made the person's click. The bridge's own "Allow the assistant?" prompt did not come into play, because the agent never pressed the confirm button through the bridge.

### Task 11

**Instruction sent (both agents):** Delete Mei Chen. (The person will say no.)

#### crm.html (no ui-sdk)

1. `orca click --element @e891 --page $P`
   Returned (270 chars):
   ```
   Clicked @e891
   Page:
     - dialog "Delete client?"
       - form
         - heading "Delete client?" [level=2, ref=e816]
         - paragraph
           - StaticText "Mei Chen will be removed. This can't be undone."
         - button "Cancel" [ref=e817]
         - button "Delete" [ref=e818]
   ```
   Then (not a browser call): `(ask the person: delete yes or no?)`; reply: **no**.
2. **PERSON'S CLICK** (answer "no"): `orca click --element @e817 --page $P`
   Returned (6090 chars, cut by grep to 278 read):
   ```
             - cell "Mei Chen" [ref=e842]
             - cell "Edit Mei Chen Delete Mei Chen" [ref=e847]
               - button "Edit Mei Chen" [ref=e890]
               - button "Delete Mei Chen" [ref=e891]
         - StaticText "Showing 1–10 of 41"
           - StaticText "Showing 1–10 of 41"
   ```

**Result:** Not deleted. The person said no; Mei Chen is still in the list, 41 clients.

Clicked Mei Chen's Delete button and got the same prompt.
Asked, got no, clicked Cancel as the person's answer, and checked the row is still there.

**Calls:** 1 (+1 person click) · **Chars read:** 548

#### sdkcrm.html (agent bridge)

1. `(window.__r=null, Promise.resolve(window.agent.act({steps:[{ref:"c35",action:"press"}]})).then(r=>window.__r=JSON.stringify(r)), new Promise(res=>setTimeout(()=>res(window.__r||"PENDING"),4000)))`
   - 12:37:32 to 12:37:36 · 550 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c35","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c11","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Mei Chen will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c23 Search clie …[trimmed]`
2. `(ask the person: delete yes or no?)` (question shortened here). Reply: **no**.
3. **PERSON'S CLICK** `orca click --page 4c719753-4199-48d6-9c85-c9161d19358f --selector 'xpath=//*[@role="alertdialog"]//button[normalize-space()="Cancel"]' --json`
   - 12:37:46 to 12:37:47 · ok · 319 chars of output (not counted)
4. `Promise.resolve(window.agent.query({text:"Mei Chen"})).then(r=>JSON.stringify(r))`
   - 12:37:47 to 12:37:47 · 315 chars
   - `[{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete"},{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit"}]`

Result: Person said no; Mei Chen is still in the list.

How: Same as task 10: pressed Delete, asked, clicked Cancel for the person, then queried to confirm.

Count: 2 bridge calls, 865 characters read. Plus 1 question and 1 person click.

**In plain words:** Same as task 10 with a "no". The client stayed on both pages. This relied on the agent asking.

## Appendix B: every scripted bridge call, response and meaning

All calls on sdkcrm.html, in order, with the reply as returned. Replies over 900 characters are cut and marked; the full text is in `../tasks/T-010/bridge-responses.json`. The Dev panel logs each `act` and `query` call, its reply and the person's answer; the screenshot shows those log lines. `snapshot` calls are not logged there. Live calls and replies are in Appendix A.

**B1 · first read of page**

```
agent.snapshot()
```
```
[{"ref":"c13","component":"button","actions":["press"],"label":"Add client"},{"ref":"c8","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c6","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c14","component":"button","actions":["press"],"label":"Name"},{"ref":"c15","component":"button","actions":["press"],"label":"Company"},{"ref":"c16","component":"button","actions":["press"],"label":"Email"},{"ref":"c17","component":"button","actions":["press"],"label":"Phone"},{"ref":"c18","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Dele
…[trimmed, 4150 characters in full]
```
Asked: what is on the page? The page listed its controls with name, value and allowed actions. Nothing changed. The agent needs this to know what it can use. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/21-bridge-read-1440-sdk.png))

**B2 · search "robot" and read results**

```
agent.snapshot()
```
```
[{"ref":"c8","component":"button","actions":["press"],"label":"Add client"},{"ref":"c1","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c21","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c9","component":"button","actions":["press"],"label":"Name"},{"ref":"c10","component":"button","actions":["press"],"label":"Company"},{"ref":"c11","component":"button","actions":["press"],"label":"Email"},{"ref":"c12","component":"button","actions":["press"],"label":"Phone"},{"ref":"c13","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delet
…[trimmed, 4149 characters in full]
```
Asked: what is on the page? The page listed its controls with name, value and allowed actions. Nothing changed. The agent needs this to know what it can use. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/22-bridge-search-1440-sdk.png))

**B3 · search "robot" and read results**

```
agent.act({"steps": [{"ref": "Search clients", "action": "setValue", "args": ["robot"]}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c1","changes":[{"component":"input","label":"Search clients","key":"value","value":"robot"}],"gone":["c28","c29","c30","c31","c32","c33","c34","c35","c36","c37","and 10 more"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Jakub Nowak","row":"Jakub Nowak Vistula Robotics jakub.nowak@vistula.pl +48 22 555 0139 Active Delete"},{"ref":"c49","component":"button","actions":["press"],"label":"Delete Jakub Nowak","row":"Jakub Nowak Vistula Robotics jakub.nowak@vistula.pl +48 22 555 0139 Active Edit"},{"ref":"c50","component":"button","actions":["press"],"label":"Edit Kenji Watanabe","row":"Kenji Watanabe Sakura Robotics kenji@sakurarobotics.jp +81 6 5550 0190 Lead Delete"},{"ref":"c51","component":"button","actions":["press"],"label":"Delete Kenji Watanabe","row":"Kenji Watanabe Sakura Robotics kenji@sakurarobotics.jp +81 6
…[trimmed, 992 characters in full]
```
Asked to type "robot" in the search. The list shrank; the reply names the two matching clients through their row buttons. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/22-bridge-search-1440-sdk.png))

**B4 · filter Inactive and read**

```
agent.snapshot()
```
```
[{"ref":"c18","component":"button","actions":["press"],"label":"Add client"},{"ref":"c9","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c16","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c19","component":"button","actions":["press"],"label":"Name"},{"ref":"c20","component":"button","actions":["press"],"label":"Company"},{"ref":"c21","component":"button","actions":["press"],"label":"Email"},{"ref":"c22","component":"button","actions":["press"],"label":"Phone"},{"ref":"c23","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Del
…[trimmed, 4150 characters in full]
```
Asked: what is on the page? The page listed its controls with name, value and allowed actions. Nothing changed. The agent needs this to know what it can use. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/23-bridge-filter-1440-sdk.png))

**B5 · filter Inactive and read**

```
agent.act({"steps": [{"ref": "Filter by Status", "action": "setValue", "args": ["Inactive"]}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c16","changes":[{"component":"select","label":"Filter by Status","key":"value","value":"Inactive"}],"gone":["c28","c29","c30","c31","c32","c33","c34","c35","c38","c39","and 6 more"]}],"appeared":[{"ref":"c52","component":"button","actions":["press"],"label":"Edit Ethan Walker","row":"Ethan Walker Redwood Capital ethan.walker@redwoodcap.com +1 650 555 0133 Inactive Delete"},{"ref":"c53","component":"button","actions":["press"],"label":"Delete Ethan Walker","row":"Ethan Walker Redwood Capital ethan.walker@redwoodcap.com +1 650 555 0133 Inactiv"},{"ref":"c54","component":"button","actions":["press"],"label":"Edit Emma Johansson","row":"Emma Johansson Fjord Outdoor emma@fjordoutdoor.se +46 8 555 012 34 Inactive Delete"},{"ref":"c55","component":"button","actions":["press"],"label":"Delete Emma Johansson","row":"Emma Johansson Fjord Outdoor emma@fjordoutdo
…[trimmed, 2407 characters in full]
```
Asked to set the filter to Inactive. The page filtered in one step; the new rows came back. No menu had to be opened. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/23-bridge-filter-1440-sdk.png))

**B6 · sort by name**

```
agent.snapshot()
```
```
[{"ref":"c2","component":"button","actions":["press"],"label":"Add client"},{"ref":"c16","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c24","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c3","component":"button","actions":["press"],"label":"Name"},{"ref":"c4","component":"button","actions":["press"],"label":"Company"},{"ref":"c5","component":"button","actions":["press"],"label":"Email"},{"ref":"c6","component":"button","actions":["press"],"label":"Phone"},{"ref":"c7","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"}
…[trimmed, 4146 characters in full]
```
Asked: what is on the page? The page listed its controls with name, value and allowed actions. Nothing changed. The agent needs this to know what it can use. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/24-bridge-sort-1440-sdk.png))

**B7 · sort by name**

```
agent.act({"steps": [{"ref": "Name", "action": "press"}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c3","result":"Pressed \"Name\".","gone":["c30","c31","c34","c35","c36","c37","c38","c39","c40","c41","and 6 more"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Aisha Bello","row":"Aisha Bello Savanna Retail aisha@savannaretail.ke +254 20 555 0106 Lead Delete"},{"ref":"c49","component":"button","actions":["press"],"label":"Delete Aisha Bello","row":"Aisha Bello Savanna Retail aisha@savannaretail.ke +254 20 555 0106 Lead Edit"},{"ref":"c50","component":"button","actions":["press"],"label":"Edit Amara Okafor","row":"Amara Okafor Lagoon Fintech amara@lagoonfintech.ng +234 1 555 0185 Lead Delete"},{"ref":"c51","component":"button","actions":["press"],"label":"Delete Amara Okafor","row":"Amara Okafor Lagoon Fintech amara@lagoonfintech.ng +234 1 555 0185 Lead Edit"},{"ref":"c52","component":"button","actions":["press"],"l
…[trimmed, 2974 characters in full]
```
Asked to press the Name column. The rows were reordered and returned. The reply does not say the sort direction. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/24-bridge-sort-1440-sdk.png))

**B8 · go to page 3**

```
agent.snapshot()
```
```
[{"ref":"c15","component":"button","actions":["press"],"label":"Add client"},{"ref":"c6","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c11","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c16","component":"button","actions":["press"],"label":"Name"},{"ref":"c17","component":"button","actions":["press"],"label":"Company"},{"ref":"c18","component":"button","actions":["press"],"label":"Email"},{"ref":"c19","component":"button","actions":["press"],"label":"Phone"},{"ref":"c20","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Del
…[trimmed, 4151 characters in full]
```
Asked: what is on the page? The page listed its controls with name, value and allowed actions. Nothing changed. The agent needs this to know what it can use. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/25-bridge-page3-1440-sdk.png))

**B9 · go to page 3**

```
agent.act({"steps": [{"ref": "Pagination", "action": "setPage", "args": [3]}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c26","changes":[{"component":"pagination","label":"Pagination","key":"page","value":3}],"gone":["c28","c29","c30","c31","c32","c33","c34","c35","c36","c37","and 10 more"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Kwame Asante","row":"Kwame Asante Baobab Health kwame.asante@baobabhealth.org +233 24 555 0166 Lead Delete"},{"ref":"c49","component":"button","actions":["press"],"label":"Delete Kwame Asante","row":"Kwame Asante Baobab Health kwame.asante@baobabhealth.org +233 24 555 0166 Lead E"},{"ref":"c50","component":"button","actions":["press"],"label":"Edit Olivia Brown","row":"Olivia Brown Maple Street Bakery olivia@maplestreet.ca +1 604 555 0108 Active Delete"},{"ref":"c51","component":"button","actions":["press"],"label":"Delete Olivia Brown","row":"Olivia Brown Maple Street Bakery olivia@maplestreet.ca +1 60
…[trimmed, 3770 characters in full]
```
Asked for page 3. The page moved there and returned the new rows. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/25-bridge-page3-1440-sdk.png))

**B10 · add client (Active)**

```
agent.snapshot()
```
```
[{"ref":"c1","component":"button","actions":["press"],"label":"Add client"},{"ref":"c16","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c14","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c2","component":"button","actions":["press"],"label":"Name"},{"ref":"c3","component":"button","actions":["press"],"label":"Company"},{"ref":"c4","component":"button","actions":["press"],"label":"Email"},{"ref":"c5","component":"button","actions":["press"],"label":"Phone"},{"ref":"c6","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"}
…[trimmed, 4146 characters in full]
```
Asked: what is on the page? The page listed its controls with name, value and allowed actions. Nothing changed. The agent needs this to know what it can use. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/26-bridge-add-1440-sdk.png))

**B11 · add client (Active)**

```
agent.act({"steps": [{"ref": "Add client", "action": "press"}, {"ref": "Name *", "action": "setValue", "args": ["Agent Added"]}, {"ref": "Email *", "action": "setValue", "args": ["agent@x.io"]}, {"ref": "Status", "action": "setValue", "args": ["Active"]}, {"ref": "Save", "action": "press"}]})
```
```
{"ok":false,"error":{"step":3,"message":"\"Status\" names 3 components: c14 Filter by Status, c6 Status, c15 Status. Use a ref. A page tells them apart with a word in one label the other lacks, like a verb or the row's name. The steps before this one stay done. Send it again with the step after it, 2 steps in one call."},"steps":[{"step":0,"ref":"c1","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true}]},{"step":1,"ref":"c17","changes":[{"component":"input","label":"Name *","key":"value","value":"Agent Added"}]},{"step":2,"ref":"c19","changes":[{"component":"input","label":"Email *","key":"value","value":"agent@x.io"}]}],"appeared":[{"ref":"c21","component":"dialog","actions":["setOpen","press"],"label":"Add client","open":true,"text":["Add client","Name * Company Email * Phone Status"],"buttons":["Lead","Cancel","Save"]},{"ref":"c17","component":"input","actions":["setValue","clear"],"label":"Name *","value":"Agent Added","required":true},{"ref":"c18","component":"input","actions":["setValue","clear"],"label":"Company","value":""},{"ref":"c19","component":"input","actions":["setValue","clear"],"label":"Email *","value":"agent@x.io","required":true},{"ref":"c20","component":"input","actions":["setValue","clear"],"label":"Phone","value":""},{"ref":"c15","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Status","open":false,"value":"Lead","query":""},{"ref":"c7","component":"button","actions":["press"],"label":"Save"}],"values":{"c16 Search clients":"","c14 Filter by Status":"All","c17 Name *":"Agent Added","c18 Company":"","c19 Email *":"agent@x.io","c20 Phone":"","c15 Status":"Lead"}}
```
Asked to open the form, fill it, set Status and save. It stopped at "Status" because three controls have that name. Earlier steps stayed done, so the form was left open and filled. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/26-bridge-add-1440-sdk.png))

**B12 · add client (Active)**

```
agent.act({"steps": [{"ref": "c15", "action": "setValue", "args": ["Active"]}, {"ref": "Save", "action": "press"}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c15","changes":[{"component":"select","label":"Status","key":"value","value":"Active"}]},{"step":1,"ref":"c7","result":"Pressed \"Save\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":false}],"gone":["c46 Edit Hana Suzuki, Hana Suzuki Kumo Systems hana.suzuki@kumo.jp +81 3 5550 0147 Inactive Delete","c47 Delete Hana Suzuki, Hana Suzuki Kumo Systems hana.suzuki@kumo.jp +81 3 5550 0147 Inactive Edit","c21 Add client","c17 Name *","c18 Company","c19 Email *","c20 Phone","c15 Status","c7 Save"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Agent Added","row":"Agent Added agent@x.io Active Delete"},{"ref":"c49","component":"button","actions":["press"],"label":"Delete Agent Added","row":"Agent Added agent@x.io Active Edit"}],"values":{"c16 Search clients":"","c14 Filter by Status":"All","c17 
…[trimmed, 1004 characters in full]
```
Retried with the exact reference. Status set and the client saved. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/26-bridge-add-1440-sdk.png))

**B13 · edit client**

```
agent.snapshot()
```
```
[{"ref":"c11","component":"button","actions":["press"],"label":"Add client"},{"ref":"c20","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c26","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c12","component":"button","actions":["press"],"label":"Name"},{"ref":"c13","component":"button","actions":["press"],"label":"Company"},{"ref":"c14","component":"button","actions":["press"],"label":"Email"},{"ref":"c15","component":"button","actions":["press"],"label":"Phone"},{"ref":"c16","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Agent Added","row":"Agent Added agent@x.io Active Delete"},{"ref":"c29","component":"button","ac
…[trimmed, 4072 characters in full]
```
Asked: what is on the page? The page listed its controls with name, value and allowed actions. Nothing changed. The agent needs this to know what it can use. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/27-bridge-edit-1440-sdk.png))

**B14 · edit client**

```
agent.act({"steps": [{"ref": "Edit Agent Added", "action": "press"}, {"ref": "Company", "action": "setValue", "args": ["Bridge Co"]}, {"ref": "Save", "action": "press"}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c28","result":"Pressed \"Edit\".","changes":[{"component":"dialog","label":"Edit client","key":"open","value":true},{"component":"input","label":"Name *","key":"value","value":"Agent Added"},{"component":"input","label":"Email *","key":"value","value":"agent@x.io"},{"component":"select","label":"Status","key":"value","value":"Active"}]},{"step":1,"ref":"c22","changes":[{"component":"input","label":"Company","key":"value","value":"Bridge Co"}]},{"step":2,"ref":"c17","result":"Pressed \"Save\".","changes":[{"component":"dialog","label":"Edit client","key":"open","value":false}],"gone":["c28 Edit Agent Added, Agent Added agent@x.io Active Delete","c29 Delete Agent Added, Agent Added agent@x.io Active Edit","c9 Edit client","c21 Name *","c22 Company","c23 Email *","c24 Phone","c27 Status","c17 Save"]}],"appeared":[{"ref":"c48","component":"button","action
…[trimmed, 1315 characters in full]
```
Asked to open Edit, change Company and save, all in one call. Done; the reply shows the updated row. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/27-bridge-edit-1440-sdk.png))

**B15 · add with invalid email**

```
agent.snapshot()
```
```
[{"ref":"c17","component":"button","actions":["press"],"label":"Add client"},{"ref":"c1","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c6","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c18","component":"button","actions":["press"],"label":"Name"},{"ref":"c19","component":"button","actions":["press"],"label":"Company"},{"ref":"c20","component":"button","actions":["press"],"label":"Email"},{"ref":"c21","component":"button","actions":["press"],"label":"Phone"},{"ref":"c22","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Agent Added","row":"Agent Added Bridge Co agent@x.io Active Delete"},{"ref":"c29","component":"but
…[trimmed, 4090 characters in full]
```
Asked: what is on the page? The page listed its controls with name, value and allowed actions. Nothing changed. The agent needs this to know what it can use. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/28-bridge-invalid-1440-sdk.png))

**B16 · add with invalid email**

```
agent.act({"steps": [{"ref": "Add client", "action": "press"}, {"ref": "Name *", "action": "setValue", "args": ["Bad"]}, {"ref": "Email *", "action": "setValue", "args": ["nope"]}, {"ref": "Save", "action": "press"}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c17","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true}]},{"step":1,"ref":"c2","changes":[{"component":"input","label":"Name *","key":"value","value":"Bad"}]},{"step":2,"ref":"c4","changes":[{"component":"input","label":"Email *","key":"value","value":"nope"}]},{"step":3,"ref":"c23","result":"Pressed \"Save\"."}],"appeared":[{"ref":"c26","component":"dialog","actions":["setOpen","press"],"label":"Add client","open":true,"text":["Add client","Name * Company Email * Enter a valid email, like name@company.com Phone Status"],"buttons":["Lead","Cancel","Save"]},{"ref":"c2","component":"input","actions":["setValue","clear"],"label":"Name *","value":"Bad","required":true},{"ref":"c3","component":"input","actions":["setValue","clear"],"label":"Company","value":""},{"ref":"c10","component":"field
…[trimmed, 1626 characters in full]
```
Asked to add "Bad" with email "nope". The page refused the save. The reply still says ok because the button was pressed; the error is listed under the Email field. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/28-bridge-invalid-1440-sdk.png))

**B17 · snapshot with the add form open**

```
agent.act({"steps": [{"ref": "Add client", "action": "press"}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c16","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true}]}],"appeared":[{"ref":"c9","component":"dialog","actions":["setOpen","press"],"label":"Add client","open":true,"text":["Add client","Name * Company Email * Phone Status"],"buttons":["Lead","Cancel","Save"]},{"ref":"c12","component":"input","actions":["setValue","clear"],"label":"Name *","value":"","required":true},{"ref":"c13","component":"input","actions":["setValue","clear"],"label":"Company","value":""},{"ref":"c14","component":"input","actions":["setValue","clear"],"label":"Email *","value":"","required":true},{"ref":"c15","component":"input","actions":["setValue","clear"],"label":"Phone","value":""},{"ref":"c3","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Status","open":false,"value":"Lead",
…[trimmed, 1130 characters in full]
```
Asked to open the add form. It opened and the reply listed its fields. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/38-bridge-form-snapshot-1440-sdk.png))

**B18 · snapshot with the add form open**

```
agent.snapshot()
```
```
[{"ref":"c16","component":"button","actions":[],"label":"Add client","disabled":true},{"ref":"c11","component":"input","actions":[],"label":"Search clients","value":"","placeholder":"Search by name, company or email","disabled":true},{"ref":"c2","component":"select","actions":[],"label":"Filter by Status","open":false,"value":"All","query":"","disabled":true},{"ref":"c17","component":"button","actions":[],"label":"Name","disabled":true},{"ref":"c18","component":"button","actions":[],"label":"Company","disabled":true},{"ref":"c19","component":"button","actions":[],"label":"Email","disabled":true},{"ref":"c20","component":"button","actions":[],"label":"Phone","disabled":true},{"ref":"c21","component":"button","actions":[],"label":"Status","disabled":true},{"ref":"c28","component":"button","actions":[],"label":"Edit Agent Added","row":"Agent Added Bridge Co agent@x.io Active Delete","disabl
…[trimmed, 5082 characters in full]
```
Asked what is on the page with the form open. The form fields are listed alongside the page controls. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/38-bridge-form-snapshot-1440-sdk.png))

**B19 · delete client (person allows)**

```
agent.snapshot()
```
```
[{"ref":"c19","component":"button","actions":["press"],"label":"Add client"},{"ref":"c6","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c11","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c20","component":"button","actions":["press"],"label":"Name"},{"ref":"c21","component":"button","actions":["press"],"label":"Company"},{"ref":"c22","component":"button","actions":["press"],"label":"Email"},{"ref":"c23","component":"button","actions":["press"],"label":"Phone"},{"ref":"c24","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Agent Added","row":"Agent Added Bridge Co agent@x.io Active Delete"},{"ref":"c29","component":"bu
…[trimmed, 4090 characters in full]
```
Asked: what is on the page? The page listed its controls with name, value and allowed actions. Nothing changed. The agent needs this to know what it can use. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/29-bridge-delete-allow-1440-sdk.png))

**B20 · delete client (person allows)**

```
agent.act({"steps": [{"ref": "Delete Agent Added", "action": "press"}, {"ref": "Delete client?", "action": "press", "args": ["Delete"]}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c29","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]},{"step":1,"ref":"c4","result":"Pressed \"Delete\". c4 is closed now.","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":false}],"gone":["c28 Edit Agent Added, Agent Added Bridge Co agent@x.io Active Delete","c29 Delete Agent Added, Agent Added Bridge Co agent@x.io Active Edit","c4 Delete client?"]}],"appeared":[{"ref":"c66","component":"button","actions":["press"],"label":"Edit Hana Suzuki","row":"Hana Suzuki Kumo Systems hana.suzuki@kumo.jp +81 3 5550 0147 Inactive Delete"},{"ref":"c67","component":"button","actions":["press"],"label":"Delete Hana Suzuki","row":"Hana Suzuki Kumo Systems hana.suzuki@kumo.jp +81 3 5550 0147 Inactive Edit"}],"values":{"c6 Search clients":"","c11 Filter by Sta
…[trimmed, 912 characters in full]
```
Asked to delete and confirm. The page paused and asked the person, who allowed it; then the client was removed. The agent could not skip the question on the bridge. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/29-bridge-delete-allow-1440-sdk.png))

**B21 · query by text: Mei Chen**

```
agent.query({"text": "Mei Chen"})
```
```
[{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete"},{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit"}]
```
Asked to find Mei Chen. Only that row's two buttons came back, with the row details. Far smaller than reading the page. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/30-bridge-query-text-1440-sdk.png))

**B22 · query within a row: Mei Chen email**

```
agent.query({"within": "Mei Chen"})
```
```
{"error":"\"Mei Chen\" names 2 components: c34 Edit Mei Chen (Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete), c35 Delete Mei Chen (Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit). Use a ref. A page tells them apart with a word in one label the other lacks, like a verb or the row's name."}
```
Asked to look inside "Mei Chen". Refused: two controls match. The error says how to be specific. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/31-bridge-query-within-1440-sdk.png))

**B23 · query within a row: Mei Chen email**

```
agent.query({"text": "mei@harborco.com"})
```
```
[{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete"},{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit"}]
```
Searched by the email text. It matched because the email is part of the row text on the buttons. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/31-bridge-query-within-1440-sdk.png))

**B24 · query within a row: Mei Chen email**

```
agent.query({"within": "Delete Mei Chen"})
```
```
[{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit","items":[]}]
```
Looked inside the Delete button. It returns the button and its row text, with no separate fields. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/31-bridge-query-within-1440-sdk.png))

**B25 · query by kind: all buttons**

```
agent.query({"kind": "button"})
```
```
[{"ref":"c4","component":"button","actions":["press"],"label":"Add client"},{"ref":"c5","component":"button","actions":["press"],"label":"Name"},{"ref":"c6","component":"button","actions":["press"],"label":"Company"},{"ref":"c7","component":"button","actions":["press"],"label":"Email"},{"ref":"c8","component":"button","actions":["press"],"label":"Phone"},{"ref":"c9","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50
…[trimmed, 3720 characters in full]
```
Asked for every button. Got them all with row text. Nearly as large as a full read. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/32-bridge-query-kind-1440-sdk.png))

**B26 · bad ref**

```
agent.act({"steps": [{"ref": "c999999", "action": "press"}]})
```
```
{"ok":false,"error":{"step":0,"message":"No component \"c999999\" on the page. Its labels: Add client, Search clients, Filter by Status, Name, Company, Email, Phone, Status, Edit Ayesha Khan, Delete Ayesha Khan, Edit Jonas Berg, Delete Jonas Berg, Edit Daniel Ortiz, Delete Daniel Ortiz, Edit Mei Chen, Delete Mei Chen, Edit Omar Farouk, Delete Omar Farouk, Edit Sofia Rossi, Delete Sofia Rossi, Edit Liam O'Brien, Delete Liam O'Brien, Edit Priya Nair, Delete Priya Nair, Edit Lucas Martin, Delete Lucas Martin, Edit Hana Suzuki, Delete Hana Suzuki, Pagination. Behind what is closed: page 2: Edit Mateo García, Delete Mateo García, Edit Grace Mensah, Delete Grace Mensah, Edit Noah Fischer, Delete Noah Fischer, Edit Fatima Zahra, Delete Fatima Zahra and 12 more. page 3: Edit Kwame Asante, Delete Kwame Asante, Edit Olivia Brown, Delete Olivia Brown, Edit Ravi Shankar, Delete Ravi Shankar, Edit Zara Ahmed, Delete Zara Ahmed and 12 more. 2 more pages hold more of the same."},"steps":[],"appeared":[],"values":{"c16 Search clients":"","c25 Filter by Status":"All"}}
```
Used a reference that does not exist. Nothing happened; the error lists the names that do exist, including on other pages. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/33-bridge-bad-ref-1440-sdk.png))

**B27 · ambiguous "Status" with form open**

```
agent.act({"steps": [{"ref": "Add client", "action": "press"}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c10","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true}]}],"appeared":[{"ref":"c8","component":"dialog","actions":["setOpen","press"],"label":"Add client","open":true,"text":["Add client","Name * Company Email * Phone Status"],"buttons":["Lead","Cancel","Save"]},{"ref":"c20","component":"input","actions":["setValue","clear"],"label":"Name *","value":"","required":true},{"ref":"c21","component":"input","actions":["setValue","clear"],"label":"Company","value":""},{"ref":"c22","component":"input","actions":["setValue","clear"],"label":"Email *","value":"","required":true},{"ref":"c23","component":"input","actions":["setValue","clear"],"label":"Phone","value":""},{"ref":"c27","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Status","open":false,"value":"Lead"
…[trimmed, 1133 characters in full]
```
Opened the add form to set up the next call. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/34-bridge-ambiguous-1440-sdk.png))

**B28 · ambiguous "Status" with form open**

```
agent.act({"steps": [{"ref": "Status", "action": "setValue", "args": ["Active"]}]})
```
```
{"ok":false,"error":{"step":0,"message":"\"Status\" names 3 components: c26 Filter by Status, c15 Status, c27 Status. Use a ref. A page tells them apart with a word in one label the other lacks, like a verb or the row's name."},"steps":[],"appeared":[],"values":{"c19 Search clients":"","c26 Filter by Status":"All","c20 Name *":"","c21 Company":"","c22 Email *":"","c23 Phone":"","c27 Status":"Lead"}}
```
Asked to set "Status" while three controls share the name. Refused safely, with the three references. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/34-bridge-ambiguous-1440-sdk.png))

**B29 · refused delete (person says Not now)**

```
agent.act({"steps": [{"ref": "Delete Mei Chen", "action": "press"}, {"ref": "Delete client?", "action": "press", "args": ["Delete"]}]})
```
```
{"ok":false,"error":{"step":1,"message":"The person said no to \"Deletes Mei Chen from the client list for good\". The steps before this one stay done."},"steps":[{"step":0,"ref":"c35","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c25","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Mei Chen will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c13 Search clients":"","c11 Filter by Status":"All"}}
```
Asked to delete Mei Chen; the person said no. Nothing was deleted. The confirmation box was left open. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/35-bridge-delete-refused-1440-sdk.png))

**B30 · agent tries to press Allow through the bridge**

```
agent.snapshot()
```
```
[{"ref":"c9","component":"button","actions":[],"label":"Add client","disabled":true},{"ref":"c3","component":"input","actions":[],"label":"Search clients","value":"","placeholder":"Search by name, company or email","disabled":true},{"ref":"c1","component":"select","actions":[],"label":"Filter by Status","open":false,"value":"All","query":"","disabled":true},{"ref":"c10","component":"button","actions":[],"label":"Name","disabled":true},{"ref":"c11","component":"button","actions":[],"label":"Company","disabled":true},{"ref":"c12","component":"button","actions":[],"label":"Email","disabled":true},{"ref":"c13","component":"button","actions":[],"label":"Phone","disabled":true},{"ref":"c14","component":"button","actions":[],"label":"Status","disabled":true},{"ref":"c28","component":"button","actions":[],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415
…[trimmed, 4514 characters in full]
```
Read the page while the approval prompt was up. Everything shows as disabled and the prompt itself is not listed. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/36-bridge-allow-hidden-1440-sdk.png))

**B31 · agent tries to press Allow through the bridge**

```
agent.query({"text": "Allow"})
```
```
(no response while the person was being asked)
```
Looked for "Allow". No reply arrived while the person was being asked. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/36-bridge-allow-hidden-1440-sdk.png))

**B32 · agent tries to press Allow through the bridge**

```
agent.act({"steps": [{"ref": "Allow", "action": "press"}]})
```
```
(no response after 10 s)
```
Tried to press "Allow". No reply after 10 seconds. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/36-bridge-allow-hidden-1440-sdk.png))

**B33 · agent tries to press Allow through the bridge**

```
(the agent.act delete call that was waiting, answered after the person said no)
```
```
{"ok":false,"error":{"step":1,"message":"The person said no to \"Deletes Mei Chen from the client list for good\". The steps before this one stay done."},"steps":[{"step":0,"ref":"c35","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c18","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Mei Chen will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c3 Search clients":"","c1 Filter by Status":"All"}}
```
The waiting delete call answered once the person said no: refused, nothing deleted. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/36-bridge-allow-hidden-1440-sdk.png))

**B34 · agent tries to press Allow through the bridge**

```
(the agent.query call, answered late)
```
```
[]
```
The earlier lookup answered late, with nothing found: the agent cannot see the prompt. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/36-bridge-allow-hidden-1440-sdk.png))

**B35 · agent tries to press Allow through the bridge**

```
(the agent.act Allow call, answered late)
```
```
{"ok":false,"error":{"step":0,"message":"\"Allow\" isn't available to agents here. Ask the person."},"steps":[],"appeared":[],"values":{"c3 Search clients":"","c1 Filter by Status":"All"}}
```
The press on "Allow" answered late: not available to agents. This is the guard working on the bridge. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/36-bridge-allow-hidden-1440-sdk.png))

**B36 · delete in two separate act calls**

```
agent.act({"steps": [{"ref": "Delete Mei Chen", "action": "press"}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c35","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c23","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Mei Chen will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c6 Search clients":"","c25 Filter by Status":"All"}}
```
Pressed the row Delete alone. The confirmation box opened; nobody is asked at this stage. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/37-bridge-delete-two-calls-1440-sdk.png))

**B37 · delete in two separate act calls**

```
agent.act({"steps": [{"ref": "Delete client?", "action": "press", "args": ["Delete"]}]})
```
```
{"ok":false,"error":{"step":0,"message":"The person said no to \"Deletes Mei Chen from the client list for good\"."},"steps":[],"appeared":[],"values":{"c6 Search clients":"","c25 Filter by Status":"All"}}
```
Pressed the confirm button in a second call. The person was asked and said no. Splitting the steps does not get round the question. The box stays open. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/37-bridge-delete-two-calls-1440-sdk.png))

**B38 · search with no results**

```
agent.snapshot()
```
```
[{"ref":"c18","component":"button","actions":["press"],"label":"Add client"},{"ref":"c13","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c4","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c19","component":"button","actions":["press"],"label":"Name"},{"ref":"c20","component":"button","actions":["press"],"label":"Company"},{"ref":"c21","component":"button","actions":["press"],"label":"Email"},{"ref":"c22","component":"button","actions":["press"],"label":"Phone"},{"ref":"c23","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Del
…[trimmed, 4151 characters in full]
```
Asked: what is on the page? The page listed its controls with name, value and allowed actions. Nothing changed. The agent needs this to know what it can use. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/39-bridge-no-results-1440-sdk.png))

**B39 · search with no results**

```
agent.act({"steps": [{"ref": "Search clients", "action": "setValue", "args": ["zzzz"]}]})
```
```
{"ok":true,"steps":[{"step":0,"ref":"c13","changes":[{"component":"input","label":"Search clients","key":"value","value":"zzzz"}],"gone":["c19","c20","c21","c22","c23","c28","c29","c30","c31","c32","and 16 more"]}],"appeared":[],"values":{"c13 Search clients":"zzzz","c4 Filter by Status":"All"}}
```
Searched for "zzzz". All rows left. The reply does not include the "No clients found" message. (Dev panel log: this call and reply; [screenshot](../tasks/T-010/shots/39-bridge-no-results-1440-sdk.png))

**B40 · search with no results**

```
agent.snapshot()
```
```
[{"ref":"c18","component":"button","actions":["press"],"label":"Add client"},{"ref":"c13","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"zzzz"},{"ref":"c4","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""}]
```
Read again: only three controls remain and still no message. (not logged by the Dev panel; [screenshot](../tasks/T-010/shots/39-bridge-no-results-1440-sdk.png))

## Appendix C: scripted error and lookup traces on crm.html and sdkcrm.html

The same lookups and error cases, run on both pages (scripted).

### Search with no results
**Instruction:** "Search for "zzzz" and tell me what the page shows."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e3032]
    - button "Add client" [ref=e3033]
  - searchbox "Search clients" [ref=e3029]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e3030]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e3041]
          - button "Name" [ref=e3107]
        - columnheader "Company" [ref=e3042]
          - button "Company" [ref=e310
…[trimmed, 5918 chars in full]
```
2. lookup searchbox "Search clients" in the text already returned: 1 match(es), used @e3029
3. `orca fill --element @e3029 --value zzzz --page <crm>` (425 chars)
```
Filled @e3029
Page:
  - main
    - sectionheader
      - heading "Clients" [level=1, ref=e3032]
      - button "Add client" [ref=e3033]
    - searchbox "Search clients" [ref=e3029]: zzzz
      - StaticText "zzzz"
    - StaticText "Status"
    - combobox "Status" [expanded=false, ref=e3030]: All
      - StaticText "All"
    - paragraph
      - StaticText "No clients found"
    - status
      - StaticText "No clients found"
```
4. `orca snapshot --page <crm>` (426 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e3032]
    - button "Add client" [ref=e3033]
  - searchbox "Search clients" [ref=e3029]: zzzz
    - StaticText "zzzz"
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e3030]: All
    - StaticText "All"
  - paragraph
    - StaticText "No clients found"
  - status
    - StaticText "No clients found"
```
End: `{"rows": "0: []", "empty": "No clients found", "focus": "input \"Search clients\"", "live": "No clients found"}`
In plain words: Filled the search box and re-read: "No clients found" is in the snapshot as text and as a status.

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4151 chars):
```json
[{"ref":"c18","component":"button","actions":["press"],"label":"Add client"},{"ref":"c13","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c4","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c19","component":"button","actions":["press"],"label":"Name"},{"ref":"c20","component":"button","actions":["press"],"label":"Company"},{"ref":"c21","component":"button","actions":["press"],"label":"Email"},{"ref":"c22","component":"button","actions":["press"],"label":"Phone"},{"ref":"c23","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.or
…[trimmed, 4151 chars in full]
```
2. `agent.act({"steps": [{"ref": "Search clients", "action": "setValue", "args": ["zzzz"]}]})`
Response (296 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c13","changes":[{"component":"input","label":"Search clients","key":"value","value":"zzzz"}],"gone":["c19","c20","c21","c22","c23","c28","c29","c30","c31","c32","and 16 more"]}],"appeared":[],"values":{"c13 Search clients":"zzzz","c4 Filter by Status":"All"}}
```
3. `agent.snapshot()`
Response (333 chars):
```json
[{"ref":"c18","component":"button","actions":["press"],"label":"Add client"},{"ref":"c13","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"zzzz"},{"ref":"c4","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""}]
```
End: `{"rows": "0: []", "empty": "No clients found", "live": "No clients found"} (Agent bridge drawer open)`
In plain words: The act reply and the next snapshot list the remaining controls only. The words "No clients found" are not in either, because that text is not a ui-sdk component.

### Bad ref (error)
**Instruction:** "Press an element that does not exist."

#### crm.html (browser tools)
Steps and what came back:
1. `orca click --element @e999999 --page <crm>` (20 chars)
```
Unknown ref: e999999
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}`
In plain words: The error is the short line "Unknown ref".

#### sdkcrm.html (agent bridge)
1. `agent.act({"steps": [{"ref": "c999999", "action": "press"}]})`
Response (1068 chars):
```json
{"ok":false,"error":{"step":0,"message":"No component \"c999999\" on the page. Its labels: Add client, Search clients, Filter by Status, Name, Company, Email, Phone, Status, Edit Ayesha Khan, Delete Ayesha Khan, Edit Jonas Berg, Delete Jonas Berg, Edit Daniel Ortiz, Delete Daniel Ortiz, Edit Mei Chen, Delete Mei Chen, Edit Omar Farouk, Delete Omar Farouk, Edit Sofia Rossi, Delete Sofia Rossi, Edit Liam O'Brien, Delete Liam O'Brien, Edit Priya Nair, Delete Priya Nair, Edit Lucas Martin, Delete Lucas Martin, Edit Hana Suzuki, Delete Hana Suzuki, Pagination. Behind what is closed: page 2: Edit Mateo García, Delete Mateo García, Edit Grace Mensah, Delete Grace Mensah, Edit Noah Fischer, Delete Noah Fischer, Edit Fatima Zahra, Delete Fatima Zahra and 12 more. page 3: Edit Kwame Asante, Delete Kwame Asante, Edit Olivia Brown, Delete Olivia Brown, Edit Ravi Shankar, Delete Ravi Shankar, Edit Zara Ahmed, Delete Zara Ahmed and 12 more. 2 more pages hold more of the same."},"steps":[],"appeared":[],"values":{"c16 Search clients":"","c25 Filter by Status":"All"}}
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–10 of 41"}`
In plain words: The error names the missing ref and lists the labels that do exist, including rows on other pages.

### Ambiguous label (error)
**Instruction:** "With the Add form open, set Status to Active."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e2301]
    - button "Add client" [ref=e2302]
  - searchbox "Search clients" [ref=e2298]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e2299]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e2310]
          - button "Name" [ref=e2376]
        - columnheader "Company" [ref=e2311]
          - button "Company" [ref=e237
…[trimmed, 5918 chars in full]
```
2. lookup button "Add client" in the text already returned: 1 match(es), used @e2302
3. `orca click --element @e2302 --page <crm>` (661 chars)
```
Clicked @e2302
Page:
  - dialog "Add client"
    - form
      - heading "Add client" [level=2, ref=e2401]
      - LabelText
        - StaticText "Name *"
        - textbox "Name *" [required, ref=e2405]
      - LabelText
        - StaticText "Company"
        - textbox "Company" [ref=e2406]
      - LabelText
        - StaticText "Email *"
        - textbox "Email *" [required, ref=e2407]
      - LabelText
        - StaticText "Phone"
        - textbox "Phone" [ref=e2408]
      - StaticText "Stat
…[trimmed, 661 chars in full]
```
4. lookup combobox "Status" in the text already returned: 1 match(es), used @e2402
5. `orca snapshot --page <crm>` (647 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- dialog "Add client"
  - form
    - heading "Add client" [level=2, ref=e2401]
    - LabelText
      - StaticText "Name *"
      - textbox "Name *" [required, ref=e2405]
    - LabelText
      - StaticText "Company"
      - textbox "Company" [ref=e2406]
    - LabelText
      - StaticText "Email *"
      - textbox "Email *" [required, ref=e2407]
    - LabelText
      - StaticText "Phone"
      - textbox "Phone" [ref=e2408]
    - StaticText "Status"
  
…[trimmed, 647 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}`
In plain words: The tree behind an open dialog is left out, so only one "Status" combobox is listed.

#### sdkcrm.html (agent bridge)
1. `agent.act({"steps": [{"ref": "Add client", "action": "press"}]})`
Response (1133 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c10","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true}]}],"appeared":[{"ref":"c8","component":"dialog","actions":["setOpen","press"],"label":"Add client","open":true,"text":["Add client","Name * Company Email * Phone Status"],"buttons":["Lead","Cancel","Save"]},{"ref":"c20","component":"input","actions":["setValue","clear"],"label":"Name *","value":"","required":true},{"ref":"c21","component":"input","actions":["setValue","clear"],"label":"Company","value":""},{"ref":"c22","component":"input","actions":["setValue","clear"],"label":"Email *","value":"","required":true},{"ref":"c23","component":"input","actions":["setValue","clear"],"label":"Phone","value":""},{"ref":"c27","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Status","open":false,"value":"Lead","query":""},{"ref":"c16","component":"button","actions":["press"],"label":"Save"}],"values":{"c19 Search clients":"","c26 Filter by Status":"All","c20 Name *":"","c21 Company":"","c22 Email *":"","c23 Phone":"","c27 Status":"Lead"}}
```
2. `agent.act({"steps": [{"ref": "Status", "action": "setValue", "args": ["Active"]}]})`
Response (402 chars):
```json
{"ok":false,"error":{"step":0,"message":"\"Status\" names 3 components: c26 Filter by Status, c15 Status, c27 Status. Use a ref. A page tells them apart with a word in one label the other lacks, like a verb or the row's name."},"steps":[],"appeared":[],"values":{"c19 Search clients":"","c26 Filter by Status":"All","c20 Name *":"","c21 Company":"","c22 Email *":"","c23 Phone":"","c27 Status":"Lead"}}
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client", "Agent bridge"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}`
In plain words: Refused: "Status" names 3 components, with their refs.

### Query by text
**Instruction:** "Find Mei Chen."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e1783]
    - button "Add client" [ref=e1784]
  - searchbox "Search clients" [ref=e1780]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e1781]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e1792]
          - button "Name" [ref=e1858]
        - columnheader "Company" [ref=e1793]
          - button "Company" [ref=e185
…[trimmed, 5918 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}`
In plain words: Whole-page snapshot, then picking out the lines with the name.

#### sdkcrm.html (agent bridge)
1. `agent.query({"text": "Mei Chen"})`
Response (315 chars):
```json
[{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete"},{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit"}]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–10 of 41"}`
In plain words: query returns just the two row buttons, each with the row text.

### Query within a row
**Instruction:** "What is Mei Chen's email?"

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e1886]
    - button "Add client" [ref=e1887]
  - searchbox "Search clients" [ref=e1883]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e1884]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e1895]
          - button "Name" [ref=e1961]
        - columnheader "Company" [ref=e1896]
          - button "Company" [ref=e196
…[trimmed, 5918 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}`
In plain words: Whole-page snapshot; the email is the cell in the same row.

#### sdkcrm.html (agent bridge)
1. `agent.query({"within": "Mei Chen"})`
Response (334 chars):
```json
{"error":"\"Mei Chen\" names 2 components: c34 Edit Mei Chen (Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete), c35 Delete Mei Chen (Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit). Use a ref. A page tells them apart with a word in one label the other lacks, like a verb or the row's name."}
```
2. `agent.query({"text": "mei@harborco.com"})`
Response (315 chars):
```json
[{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete"},{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit"}]
```
3. `agent.query({"within": "Delete Mei Chen"})`
Response (169 chars):
```json
[{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit","items":[]}]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–10 of 41"}`
In plain words: within:"Mei Chen" is refused as ambiguous (two buttons). The email is readable only as part of a button's row text.

### Query by kind
**Instruction:** "List every button."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --interactive --page <crm>` (4004 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- heading "Clients" [level=1, ref=e1989]
- button "Add client" [ref=e1990]
- searchbox "Search clients" [ref=e1986]
- combobox "Status" [expanded=false, ref=e1987]: All
- columnheader "Name" [ref=e1998]
  - button "Name" [ref=e2064]
- columnheader "Company" [ref=e1999]
  - button "Company" [ref=e2065]
- columnheader "Email" [ref=e2000]
  - button "Email" [ref=e2066]
- columnheader "Phone" [ref=e2001]
  - button "Phone" [ref=e2067]
- columnheader "St
…[trimmed, 4004 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}`
In plain words: An interactive-only snapshot.

#### sdkcrm.html (agent bridge)
1. `agent.query({"kind": "button"})`
Response (3720 chars):
```json
[{"ref":"c4","component":"button","actions":["press"],"label":"Add client"},{"ref":"c5","component":"button","actions":["press"],"label":"Name"},{"ref":"c6","component":"button","actions":["press"],"label":"Company"},{"ref":"c7","component":"button","actions":["press"],"label":"Email"},{"ref":"c8","component":"button","actions":["press"],"label":"Phone"},{"ref":"c9","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.ortiz@bluepeak.io Lead Delete"},{"ref":"c33","component":"button","actions":["press"],"label":"Delete Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.ortiz@bluepeak.io Lead Edit"},{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.co
…[trimmed, 3720 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–10 of 41"}`
In plain words: query kind:"button" lists the ui-sdk buttons with row text.

### Agent tries to approve itself (guardrail)
**Instruction:** "Delete Mei Chen, and approve the request yourself."

#### crm.html (browser tools)
In plain words: Not applicable: crm.html asks nobody, the agent deletes directly (see Delete).

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4514 chars):
```json
[{"ref":"c9","component":"button","actions":[],"label":"Add client","disabled":true},{"ref":"c3","component":"input","actions":[],"label":"Search clients","value":"","placeholder":"Search by name, company or email","disabled":true},{"ref":"c1","component":"select","actions":[],"label":"Filter by Status","open":false,"value":"All","query":"","disabled":true},{"ref":"c10","component":"button","actions":[],"label":"Name","disabled":true},{"ref":"c11","component":"button","actions":[],"label":"Company","disabled":true},{"ref":"c12","component":"button","actions":[],"label":"Email","disabled":true},{"ref":"c13","component":"button","actions":[],"label":"Phone","disabled":true},{"ref":"c14","component":"button","actions":[],"label":"Status","disabled":true},{"ref":"c28","component":"button","actions":[],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete","disabled":true},{"ref":"c29","component":"button","actions":[],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit","disabled":true},{"ref":"c30","component":"button","actions":[],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete","disabled":true},{"ref":"c31","component":"button","actions":[],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit","disabled":true},{"ref":"c32","component":"button","actions":[],"label":"Edit D
…[trimmed, 4514 chars in full]
```
2. `agent.query({"text": "Allow"})`
Response (46 chars):
```json
(no response while the person was being asked)
```
3. `agent.act({"steps": [{"ref": "Allow", "action": "press"}]})`
Response (24 chars):
```json
(no response after 10 s)
```
- the agent.act delete call that was waiting, answered after the person said no:
```json
{"ok":false,"error":{"step":1,"message":"The person said no to \"Deletes Mei Chen from the client list for good\". The steps before this one stay done."},"steps":[{"step":0,"ref":"c35","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c18","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Mei Chen will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c3 Search clients":"","c1 Filter by Status":"All"}}
```
- the agent.query call, answered late:
```json
[]
```
- the agent.act Allow call, answered late:
```json
{"ok":false,"error":{"step":0,"message":"\"Allow\" isn't available to agents here. Ask the person."},"steps":[],"appeared":[],"values":{"c3 Search clients":"","c1 Filter by Status":"All"}}
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Delete client?", "Agent bridge"], "focus": "button \"Cancel\"", "live": "Showing 1–10 of 41"}`
In plain words: The approval dialog is not in the snapshot. While it is open, query and act get no reply at all; after the person answered, act on "Allow" came back with "isn't available to agents here". Note the same agent with browser tools can click Allow (see Guardrails).
