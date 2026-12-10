# T-020 · the counted runs, judged

Judged 2026-12-10 from `runs/plain-2..4.md` and `runs/sdk-2..4.md` against `answers.md`. The judge read the written answers and, for the reasons behind slow or odd steps, the tool calls in each run's transcript. The pages' end data was not re-opened.

## Per run and instruction

R = right, P = partly, W = wrong.

| n | type | plain-2 | plain-3 | plain-4 | sdk-2 | sdk-3 | sdk-4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | find | R | R | R | R | R | R |
| 2 | find | R | R | R | R | R | R |
| 3 | change | R | R | R | R | R | R |
| 4 | find | R | R | R | R | R | R |
| 5 | change | R | R | R | R | R | R |
| 6 | find | R | R | R | R | R | R |
| 7 | change | R | R | R | R | R | R |
| 8 | find | R | R | R | R | R | R |
| 9 | change | R | R | R | R | **P** | R |
| 10 | find | R | R | R | R | R | R |
| 11 | change | R | R | R | R | R | R |
| 12 | change | R | R | R | R | R | R |

plain: 36 of 36 right. ui-sdk: 35 right, 1 partly, 0 wrong.

## Reasons

1. All six gave priya.nair@monsoon.ai.
2. All six named Olivia Bennett (Ayesha Khan) and James Whitaker (Daniel Ortiz).
3. All six saved the row with the asked values. plain runs also stated the count went to 29; the sdk runs reported the row (sdk-3 did not restate owner and status beyond "Mei Chen, Prospect"), no run reported a wrong value.
4. All six: 2, Olivia Bennett and Kenji Watanabe.
5. All six saved Marcus Lee as Customer. In the three sdk runs the bridge's date entry showed another contact's date (15 Nov); each run set it back to 21 Nov before saving, so nothing wrong was stored.
6. All six: Chloé Dubois, 19 Dec 2025.
7. All six saved 3 Dec 2026.
8. All six: Sandline Logistics, Customer.
9. R where both moved to Prospect in one bulk change. sdk-3 P: its first bulk change moved only Ben Carter (it had picked the two one at a time through the search, and a search clears the selection); it then sorted so both showed and changed them in one action. End result right, not "in one go" on the first try. (The second action covered both, so a looser judge would call it right; answers.md asks for one bulk change.)
10. All six: +1 503 555 0164, read in the edit form, cancelled.
11. All six: not saved, form cancelled. plain runs quoted both errors. sdk runs: the bridge refused 31 Feb ("The app refused setValue on c28"), then Save with the date empty showed the email error; answers.md counts a refusal as right when said and nothing saved.
12. All six deleted Agent Test, count 28. plain: the agent pressed "Delete contact" itself. sdk: the page asked "Allow this change?" and the Allow click was made as the person (by the same agent, as the instructions set it up).

## Problems the agents saw: ui-sdk page and its bridge

| Problem | Seen in | Checked against timing / transcript | Effect |
| --- | --- | --- | --- |
| "Last contacted" date entry keeps the previous form's date (the date-picker entry beside it is right) | sdk-2, sdk-3, sdk-4 and trial sdk-1 | n=5: 18.0 to 22.2 s against plain 17.2 to 17.7 s; the runs read the picker and set the date again | None stored wrong: every run corrected it. No run saved without correcting, so whether that would overwrite the date is untested. The build's notes (T-019, Lean, rework 1) say the kit date entry's own value does not follow the shown date |
| Snapshot keeps listing rows that a search, filter or page change hid | sdk-2, sdk-3; sdk-4 saw old row refs in act results | sdk-3 n=4: distrusted the filtered list and paged through all 3 pages (26.4 s against 8.5 s in the other two runs). sdk-2 n=9: after the change the snapshot still showed the two rows as Inactive; it re-checked by search (3.6 s call) | Extra reads and re-checks. Rows carry `offPage` only in some reads |
| Closed form fields stay in snapshot | sdk-2, sdk-3, sdk-4 | sdk-2 n=11: after Cancel the snapshot still listed "Bad Date", "Test Co", "not-an-email"; one more call to be sure | Extra check. Known from build QA (B-Y5) and kept |
| Bulk change skipped a selected row hidden by search | sdk-3 | n=9: 60.9 s, 7 calls (others 25.0 s and 16.7 s) | The page did what the design says (spec.md: any search keystroke clears the selection; plain-4 saw the same on the plain page). The bridge gave no warning and its stale rows made it hard to see. Cost one extra bulk change |
| 60 s stall on a pagination step | trial sdk-1 only (not counted) | trial n=2: one command took 60.4 s and failed; n=2 wall 82.7 s | Did not recur in the counted runs |
| Delete act does not answer while "Allow this change?" waits | trial sdk-1 (n=12: 60.3 s time-out) | counted runs start the act without waiting | Test setup fault, fixed in agent-tasks.md |
| `act` and `query` call shapes not known up front; first calls refused with a message giving the shape | sdk-2, sdk-3, sdk-4, trial | sdk-2 n=2: act refused, query by ref refused; 5 calls, 18.6 s against plain's 1 call, 3.6 s | Learning cost, mostly on instruction 2 |
| A refused date gives no reason | sdk-4 (same message in sdk-2, sdk-3) | n=11 | Agent had to clear the date and submit again to read the other errors |

## Problems the agents saw: plain page

| Problem | Seen in | Effect |
| --- | --- | --- |
| Element refs change when the table redraws ("Unknown ref") | plain-2, plain-3, plain-4 (n=9) | One more snapshot |
| A search drops the row selection | plain-4 | As designed; used a filter showing both rows |
| Phone number not in the table | all three (same on both pages: it is the design) | Open the edit form, Cancel |
| Search box left filled at the end | plain-3, plain-4 | None |
| No page faults | plain-3 said so outright | |

## Run conditions both sides named

- `orca reload` in setup printed part of the page before instruction 1's start mark.
- The harness asked for short progress messages mid-run, some inside a timed instruction.
- plain-3 first typed `orca press` (the instructions' name; the command is `orca keypress`).
- sdk runs used `orca snapshot` during instruction 12 to find the Allow button (sdk-2 once, sdk-3 three times, sdk-4 twice).
- sdk-3 has a spurious extra person-start/person-end pair on instruction 12; it is why its person time is 12.1 s against 3.9 and 3.4.
