# T-020 run plain-4

1. Priya Nair's email is priya.nair@monsoon.ai.

2. Two contacts at Northwind Traders: Olivia Bennett, owned by Ayesha Khan, and James Whitaker, owned by Daniel Ortiz.

3. Added Agent Test (Bridge Co., agent.test@bridge.co, Mei Chen, Prospect, Nov 15, 2026). The row appeared and the count went from 28 to 29.

4. Ayesha Khan owns 2 customers: Olivia Bennett and Kenji Watanabe.

5. Changed Marcus Lee's status to Customer. The row showed Customer and the page said "Saved Marcus Lee".

6. Chloé Dubois was contacted longest ago, on Dec 19, 2025.

7. Changed Grace Okafor's last contacted date to Dec 3, 2026. The page said "Saved Grace Okafor".

8. Tomás Rivera is at Sandline Logistics and is a Customer.

9. Selected Hannah Schmidt and Ben Carter under the Inactive filter and used Change status → Prospect once. The page said "2 contacts moved to Prospect".

10. Sarah Ahmad's phone number is +1 503 555 0164. Read from the edit form, then Cancel; nothing changed. (Sara Ahmed is a different contact.)

11. The contact was not added. The form showed "Enter an email address like name@company.com" and "That date doesn’t exist". I cancelled the form; the count stayed at 29.

12. Deleted Agent Test, confirming the "Delete this contact?" box myself. The page said "Deleted Agent Test" and the count went to 28.

## Problems seen

- Changing the search dropped the row selection: Hannah, selected under one search, was no longer selected after searching for Ben, so instruction 9 needed a filter showing both.
- In instruction 9 one click failed with "Unknown ref" because the first checkbox click had renumbered the rows.
- Phone numbers are not shown in the table, only in the edit form.
- Setup: `orca reload` printed a page snapshot by itself, so part of the page was visible to me before the start mark of instruction 1.
- Timing: during the run I was prompted several times to post a short progress line, some of them inside a timed instruction.
- The search box was left filled with "Agent Test" at the end.
