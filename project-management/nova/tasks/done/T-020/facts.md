# T-020 · build facts from T-017, T-018, T-019

Sources: `tasks/done/T-017.md`, `T-018.md`, `T-019.md` and each `history.md`. Times are UTC, 2026-12-10. plain = T-018 (contacts.html), ui-sdk = T-019 (sdkcontacts.html).

## Build time

| Job | plain | ui-sdk | From the Logs |
| --- | --- | --- | --- |
| First build (3 jobs: code, proof, checks) | 32 min | 60 min | both started 07:37; ended 08:10 and 08:37 |
| Rework 1 (date picker plus first QA fixes) | 13 min | 18 min | started 09:24; ended 09:37 and 09:42 |
| Rework 2 (QA fixes) | 3 min | 25 min | plain 09:52 to 09:55; ui-sdk 10:03 to 10:27 |
| Total build time | 48 min | 103 min | QA and waiting not included |

Note: the brief's "1 min" for plain's rework 2 is the problem time and the Log's "B-O1 fixed (1 min)"; start to report was 3 min. plain's history also says "about 12 min" for that visit, which the timestamps do not support.

First build by job: plain about 14, 10, 8 to 10 min; ui-sdk about 24, 14, 20 min.

## Lines in the page

contacts.html 914 after the first build, 1077 after rework 1; 1078 now. sdkcontacts.html 1322, then 1429; 1465 now (`wc -l`, 2026-12-10).

## Problems hit, with the builds' own minute estimates

| Stretch | plain | ui-sdk |
| --- | --- | --- |
| First build | 10 problems, 21 min | 18 problems, 64 min (11/32, 3/10, 4/22 by job) |
| Rework 1 | 4 entries, 4 min | 8, 23 min |
| Rework 2 | 1, 1 min | 8, 25 min listed (the Log says about 28) |
| Total | 15, 26 min | 34, 112 min |

Estimates are self-reported and can overlap (ui-sdk's first job lists 32 min of problems in a 24 min job).

plain, first build: no OS focus in the test browser, so focus events never fired (4, page changed); header row 1px short (1); checkbox 1 to 2px low (1); the rest (15 min) were the test scripts and the checking, not the page.

ui-sdk, first build, the kit's part: no agent entry in the no-build files, loaded from esm.sh (7); Date Input clamps the day, page took over the typing, about 120 lines (6); ui-checkbox adds its own tab stop (3); a cancelled checkbox change was reverted (3); pagination buttons unnamed (2); agent labels collide with a dialog open (3); dialog unstyled without the kit's CSS (2); menu left focus on body (2); act never returns after 31 Feb (10); kit announcer repeats field errors (4 + 3); snapshot lists off-page rows (4).

## Quality checks (build QA)

| Pass | plain | ui-sdk |
| --- | --- | --- |
| 1: straight out of the build | PASS · blocking 0, important 0, polish 1 | PASS WITH NOTES · 0, 2, 1 |
| 2: after rework 1 (date picker) | PASS WITH NOTES · 0, 1, 0 | FAIL · 1, 2, 3 |
| 3: after rework 2 | not needed (one-line fix checked from its proof) | PASS WITH NOTES · 0, 1, 1 |

Findings, plain:
- Pass 1: B-Y1 polish, a lone 0 in month or day is read out as a value.
- Pass 2: B-O1 important, the calendar sits wrong when an error appears as it opens (12px gap or covers 8px). Fixed in rework 2.

Findings, ui-sdk:
- Pass 1: B-O1 important, the agent date guard lets year 0000 through and the bridge stalls about 31 s; B-O2 important, "Delete 1 contacts?"; B-Y1 polish, the guard refuses an empty string. (plain's rework 1 also changed the one-row bar Delete wording, on the lead's copy decision.)
- Pass 2: B-R1 blocking, an agent's change through the date entry can show one date and save another; B-O3 important, setMonth year 0000 stalls the bridge; B-O4 important, closing the calendar on leaving the window not seen working; B-Y2 polish, a key right after opening the calendar is undone; B-Y3 polish, a select opened by a click moves focus to the option (kept as the kit's); B-Y4 polish, an agent can turn the calendar to months a person cannot.
- Pass 3: B-O4 important, real app switch unverified (passed by Hamna Amir's hand check); B-Y5 polish, closed dialog fields stay in the agent snapshot (kept).

Both approved by Hamna Amir: "Approve, done". Hand check of the app switch passed.

## Kit bugs and kit behaviour found (ui-sdk 0.1.0-beta.24)

- Agent act never returns after setting 31 Feb on Date Input, and every later act waits behind it (reproduced on a bare page). Guarded in the page.
- Same hang on Date Picker (31 Feb, after the max date, empty string), on Date Input with "" once it holds a value, and on setMonth with year 0000. Guarded.
- Stale value: the Date Input's own value does not follow what the page shows once the page types into its parts (which it does to stop the day clamping). Caused B-R1 (fixed) and is still what the agents saw in the date entry.
- Snapshot lists rows that left the page (offPage) and fields of a closed dialog.
- Date Input clamps the day to the month; ui-checkbox adds tabindex; cancelled checkedchange reverted; pagination buttons have no "Page N" name; Menu with final-focus none drops focus; field errors spoken twice; Date Picker can open on its last tab stop; a popup capped to the available height never flips; Select opened by pointer focuses the option.

## Tokens

| | plain | ui-sdk |
| --- | --- | --- |
| Card total (T-018, T-019) | 1350k · 8 runs | 1856k · 9 runs |
| First build jobs: context / processed | 564k / 26.7M | 776k / 68.1M |
| Reworks: context / processed | 302k / 10.1M | 417k / 27.0M |
| QA jobs: context / processed | 394k / 13.3M | 573k / 26.2M |

The shared design card T-017: 1507k · 8 runs (not split between the two).

## The shared keyboard list

One list in spec.md for both: the table as a data grid (one tab stop, arrows, Home/End, Ctrl+Home/End, Space, Enter, focus kept when rows go), selects with typeahead, a menu button, dialogs that keep and return focus, delete confirm starting on Cancel.

- plain: wrote all of it by hand (select, menu button, grid, segmented date field, later the calendar, about 110 lines). No QA finding on the grid, selects, menu or dialogs. Problems tied to keys: the focus-event one (4 min). Its QA findings were the date field's screen-reader value and the calendar's position.
- ui-sdk: took select, menu, dialog and date picker from the kit and the grid from the kit's createGridFocus. Had to fix: checkbox tab stops (3 min), menu focus (2), a doubled focus ring (1), date typing rules over the kit's field (6), calendar opening focus (3 in rework 1; B-Y2 in rework 2, 6). One difference left: a select opened by mouse puts focus on the option (B-Y3).
- Both passed the keyboard acceptance line. Neither run set is a measured "keyboard minutes" figure; the minutes above are the logged problems only.

## Fair-test slip

The dispatch lines for rework 2 did not repeat "never read .claude/agent-memory/build/". ui-sdk's rework 2 read it (it holds ui-sdk tips from earlier tasks; the build says it used nothing beyond what its own task Log held). plain's may have. First builds and rework 1 were clean.
