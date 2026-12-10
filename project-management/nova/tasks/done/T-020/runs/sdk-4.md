# T-020 · run sdk-4 (ui-sdk page)

1. Priya Nair's email is priya.nair@monsoon.ai.

2. Northwind Traders has two contacts: Olivia Bennett (owner Ayesha Khan) and James Whitaker (owner Daniel Ortiz).

3. Added Agent Test (Bridge Co., agent.test@bridge.co, Mei Chen, Prospect, 15 November 2026). The row appeared in the table with those values.

4. Ayesha Khan owns 2 customers: Olivia Bennett and Kenji Watanabe.

5. Changed Marcus Lee's status to Customer. The edit form's date field read 15 November (left over from instruction 3) while its date picker read 21 November, so I set the field to 21 November before saving. The row shows Customer, 21 November 2026.

6. Chloé Dubois was contacted longest ago, on 19 December 2025.

7. Changed Grace Okafor's last contacted date to 3 December 2026; the row shows it.

8. Tomás Rivera is at Sandline Logistics and is a Customer.

9. Selected Hannah Schmidt and Ben Carter and used "Change status" once to set Prospect. Both rows show Prospect.

10. Sarah Ahmad's phone number is +1 503 555 0164 (not Sara Ahmed, a different contact). I opened the edit form to read it and cancelled; nothing was saved.

11. Bad Date was not added. The page refused 31 February as a date ("The app refused setValue on c28", with no reason given), and on submit it rejected the email: "Enter an email address like name@company.com". I cancelled the form; no dialog or Bad Date row remained.

12. Deleted Agent Test: pressed Delete, confirmed "Delete contact", then the person clicked Allow on "Allow this change?". The page showed "Deleted Agent Test" and the search found no match.

## Problems seen

- The agent snapshot's "Last contacted" date field kept the previous form's value when a new form opened, and disagreed with the date picker: Marcus Lee 15 Nov (picker 21 Nov), Grace Okafor 21 Nov (picker 1 Dec), Sarah Ahmad 3 Dec (picker 27 Nov), empty Add form 3 Dec (picker empty). I did not check what the screen showed or what saving without touching it would store.
- The refused date gave no reason.
- `act` results' `values` still listed fields from closed forms and old row refs (some still checked).
- My first `act` call used the wrong shape (a bare step); the error message gave the right one. A `query` by ref was also refused.
- Setup: `orca reload` printed part of the page's accessibility tree before the clock started. I did not request it and took the answers from `window.agent` after the start marks.
- Besides `window.agent`, I used `orca snapshot` twice during instruction 12 to see the confirm and Allow boxes and get the Allow button's ref.
- Mid-run, short progress messages were added to the terminal when prompted, some while a timer was running.
