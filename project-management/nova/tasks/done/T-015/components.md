SCOUT · T-015 · component behaviour pass · 2026-12-08

How tested: deals.html (plain) and sdkdeals.html (ui-sdk) served on 127.0.0.1:8203, one Orca tab each at 1440×900, fresh data, real key presses and mouse clicks. Page state was read by script. Not tested: a real screen reader by ear (status messages were read from the live regions), and real Cmd+V paste (it did nothing even in a plain text box in this browser, so it proves nothing). "Inserted text" below means `orca type`, which drops text in much as a paste would.

"Better" is judged for the person using the page.

## Search field
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Typing filters at once | yes | yes | same | |
| Esc | clears | clears | same | |
| No match, "Clear search" | clears, focus to search | same | same | |
| Enter, ArrowDown | stay in the field | same | same | |
| Result count read out | nothing | nothing | same | Neither tells a screen reader that the list changed or is empty. |

## Stage filter select
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Open list: arrows wrap, Home, End, letters | work | work | same | |
| Open list: PageUp / PageDown | nothing | first / last | ui-sdk | Small extra. |
| Closed: letter picks (l, then l again) | Lead, Lost | Lead, Lost | same | |
| Closed: End | nothing | opens on the last option | ui-sdk | |
| Esc | closes, focus on the select | same | same | |
| Tab while open | closes, value unchanged, moves on | same | same | |
| Click outside while open | closes, focus lost to the page | closes, focus back on the select | ui-sdk | |
| Result of filtering read out | nothing | nothing | same | |

## Table (plain) vs grid (ui-sdk)
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Tab stops | every box, sort button, Edit and Delete (36 on a full page) | one for the whole grid, next Tab is the pager | ui-sdk | The plain way is normal for a table but long by keyboard. |
| Arrow keys between cells | none | yes, stops at the edges | ui-sdk | |
| Home, End, PageUp/Down, Ctrl+Home/End | none | row ends, top/bottom, first/last cell | ui-sdk | |
| Click a plain cell | no focus | focus on the cell | ui-sdk | |
| Space on a text cell | nothing | selects the row, focus stays | ui-sdk | |
| Focus after a row is deleted | next row's Delete (last row: the one above) | same | same | |
| Focus after bulk delete or stage change | header checkbox | same, and arrows carry on from there | same | |

## Row and page checkboxes
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Space toggles, Enter does nothing | yes | yes | same | |
| Header shows mixed; clicking it selects all, then none | yes | yes | same | |
| "n selected" read out | yes | yes | same | |
| Shift+click for a range | no | no | same | Only the two clicked rows are selected. |
| Selection after changing page | cleared | cleared | same | |
| Esc | keeps selection | keeps selection | same | |

## Selection bar and Change stage menu
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Open with mouse | first item highlighted | menu focused, nothing highlighted until an arrow | different, neither | |
| Enter / ArrowDown open on first, ArrowUp on last | yes | yes | same | |
| Arrows wrap, Home, End, letters | work | work | same | |
| PageUp / PageDown | nothing | first / last | ui-sdk | Small extra. |
| Esc / Tab / click outside | back to button / moves on / closes, focus to page | same | same | |
| Choosing a stage | saved, read out, focus to header box | same | same | |
| Clear selection | "Selection cleared", focus to header box | same | same | |

## Sort headers
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Click, Enter, Space sort and flip | yes | yes | same | |
| Direction marked and read out, focus stays | yes | yes | same | |
| Reached by keyboard | Tab | arrows in the header row | different, neither | Follows from the grid. |

## Pagination
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Page buttons, "Page n of 3" read out | yes | yes | same | |
| Next on last page | stays focused, does nothing | same | same | |
| Arrows / Home in the pager | nothing | nothing | same | |

## Add / edit dialog
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Focus on open | Deal name | Deal name | same | |
| Tab and Shift+Tab stay inside | yes | yes | same | |
| Esc, Cancel | close, focus back on the opener | same | same | |
| Reopen after Esc | fields empty | fields empty | same | |
| Click outside | stays open, focus leaves the field (to the dialog) | stays open, focus stays in the field | ui-sdk | |
| Page scroll behind the dialog | still scrolls | locked | ui-sdk | Shown by making the page taller by script; at 1440×900 the real page barely needs to scroll. |
| Save | saved, read out, focus on that row's Edit | same | same | |

## Owner and Stage selects in the dialog
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Home, End, letters, "l o" reaches Lost, Space chooses | work | work | same | |
| PageUp / PageDown | nothing | first / last | ui-sdk | |
| Closed: letter picks without opening | yes | yes | same | |
| Closed: End | nothing | opens on the last option | ui-sdk | |
| Esc | closes the list only, second Esc closes the dialog | same | same | |
| Click outside with list open | list closes, focus to the dialog | list closes, focus back on the select | ui-sdk | |

## Value number field
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| ArrowUp/Down, stops at 0 | yes | yes | same | |
| PageUp, Home, End | nothing | +10, 0, 99999999 | ui-sdk | |
| Typing -5 | shows -5, becomes 0 on leaving | the "-" is refused, becomes 5 | plain | ui-sdk silently turns a negative into a positive. |
| Typing 1e3 | 1000 | the "e" is refused, becomes 13 | plain | Rare input, but the ui-sdk number is unexpected. |
| 1.5, 12abc, 999999999, 1,200 | 2, 12, 99999999, 1200 | same | same | |
| Inserted "-5" / "$1,200" / "2500.7" | 0 / 1200 / 2501 | 5 / 1200 / 2501 | plain | Only the negative differs. |
| Mouse wheel | value unchanged | unchanged | same | |

## Close date field
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Typing a date | day/month/year here (follows the computer's region) | month/day/year, matches the page's US dates | different, neither | |
| Parts named for screen readers | all read "Close date" by script | month, day, year | ui-sdk | The browser may add part names to its own field; not checked by ear. |
| Backspace | empties a part; date counts as incomplete | clears part by part, back to month | same | |
| Impossible date: 31 Feb 2026 | counts as incomplete, Save is refused with "Enter a full close date" | **saves 3 Feb of year 0006** (typed 02312026; stored "0006-02-03", "Added" announced) | plain | The worst finding. Day stops at "3" for February, the "1" and the year digits all go into the year. |
| Inserted "12/19/2026" | read as typed keys: 2026-12-12 (wrong order for this region) | 12/19/2026 | ui-sdk | |
| Inserted "2026-12-19" | year 61219 | 02/02/19 | same | Both turn it into nonsense. |

## Field errors
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Shown after Save, focus to the first bad field | yes | yes | same | |
| Cleared as fixed, back if emptied again | yes | yes | same | |
| Tied to the field for screen readers | yes (date: on the input) | yes (date: on the group) | same | |
| Announced when they appear | only through the focused field | also a polite live message | different, neither | ui-sdk's message may name a different field from the focused one (the date error on Save). |

## Delete confirm
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Focus on Cancel, Tab stays inside | yes | yes | same | |
| Enter on open | cancels | cancels | same | |
| Esc | closes, focus back on Delete | same | same | |
| Click outside | stays open, focus moves to the dialog box | stays open, focus stays on the button | ui-sdk | |
| Named and described as an alert dialog | yes | yes | same | |

## Status messages for screen readers
| Behaviour | plain | ui-sdk | Better | Note |
|---|---|---|---|---|
| Selection, sort, page, add, save, delete, stage change | all announced | all announced, same words | same | |
| Search and filter results, "no match" | silent | silent | same | A gap in both. |

## Missing in the plain page, there in ui-sdk because of ui-sdk
1. A grid: one Tab stop, arrow keys, Home/End, PageUp/Down, Ctrl+Home/End, Space selects a row. (The brief asked only the ui-sdk page to be a grid, so this is a planned difference that ui-sdk's behaviours made cheap, not something the plain build forgot.)
2. Page scroll locked behind dialogs.
3. Focus stays put (or returns to the select) after a click outside a dialog or an open list.
4. PageUp/PageDown in selects and the menu; End opens a closed select.
5. PageUp, Home and End in the Value field.
6. Date parts named month, day, year, in the page's US order.
7. A live announcement when a field error appears.

## Where the plain page was better
1. Close date: an impossible date is refused. ui-sdk saves 31 Feb 2026 as 3 Feb 0006.
2. Value: "-5" becomes 0; ui-sdk makes it 5.
3. Value: "1e3" is 1000; ui-sdk makes it 13.
4. Change stage menu opened by mouse highlights the first item (a matter of taste, scored "neither" above).

## What each build missed at its first build QA
Sources: tasks/done/T-013.md, T-014.md (Build QA) and their history.md.

| Build | First verdict | Missed | Status at end | Rework cost |
|---|---|---|---|---|
| T-013 plain | PASS · 0 blocking, 0 important, 1 polish | B-Y1: long text with no spaces spills out of the no-match box and delete confirm | fixed | one rework job for B-Y1: about 2 min, 19 calls, 76k context, 1.2M processed |
| T-014 ui-sdk | PASS WITH NOTES · 0 blocking, 1 important, 2 polish | B-O1: the agent bridge listed deleted deals and stale copies of rows | fixed | one rework job for B-O1: about 7 min, 39 calls, 104k context, 3.3M processed |
| | | B-Y1: Dev button and panel buttons are not ui-sdk parts | accepted as is | none |
| | | B-Y2: bridge calls the menu "Change stage", not "Change stage to" | kit behaviour, left | none |

Fixed during the build itself, before QA (not counted as QA misses): plain had focus returning to the wrong control after the dialog, and a half-typed date staying grey; ui-sdk had row checkboxes each becoming a Tab stop, fixed errors staying on screen, the menu's name, and the date placeholder colour.

Still there at the end, and not raised as findings by either build QA (found or confirmed in this pass; no rework spent): ui-sdk's impossible date being saved; plain's unlocked page scroll; silent search and filter results in both. ui-sdk's refused "-" was known and accepted (T-014 open questions); that it turns -5 into 5 against the spec's "below 0 becomes 0" is worth restating.
