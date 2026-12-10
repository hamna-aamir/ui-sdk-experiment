# T-020 · run plain-3 (contacts.html)

1. Priya Nair's email is priya.nair@monsoon.ai.

2. Northwind Traders has two contacts: Olivia Bennett (owner Ayesha Khan) and James Whitaker (owner Daniel Ortiz).

3. Added Agent Test (Bridge Co., agent.test@bridge.co, Mei Chen, Prospect, 15 November 2026). The page showed "Added Agent Test", the count went from 28 to 29, and the new row matched.

4. Ayesha Khan owns 2 customers: Olivia Bennett and Kenji Watanabe.

5. Changed Marcus Lee's status from Prospect to Customer. The page showed "Saved Marcus Lee" and the row read Customer.

6. Chloé Dubois was contacted longest ago, on Dec 19, 2025 (sorted by Last contacted, leaving out the two marked Never).

7. Changed Grace Okafor's last contacted date from Dec 1 to Dec 3, 2026. The page showed "Saved Grace Okafor" and the row read Dec 3, 2026.

8. Tomás Rivera is at Sandline Logistics and is a Customer.

9. Filtered to Inactive, selected Hannah Schmidt and Ben Carter, and used Change status > Prospect once. The page showed "2 contacts moved to Prospect" and both left the Inactive list.

10. Sarah Ahmad's phone number is +1 503 555 0164 (not the similarly named Sara Ahmed). I read it in the edit form and pressed Cancel, so nothing changed.

11. The contact was not added. The form showed "Enter an email address like name@company.com" and "That date doesn’t exist". I pressed Cancel; the form closed and the count stayed at 29.

12. Deleted Agent Test, confirming in the "Delete this contact?" box. The page showed "Deleted Agent Test" and the count went back to 28. The search box still holds "Agent Test", showing "No contacts match".

## Problems seen

- No page faults seen. The phone number is not in the table, so reading it means opening the edit form.
- Setup: `orca reload` printed part of the page before instruction 1's start mark. I did not ask for it.
- Instruction 5: I first used `orca press`, which does not exist (the command is `orca keypress`), and had to retry. I used `keypress` for the filter lists, although the brief names it `press`.
- Instruction 9: one chained click failed with "Unknown ref" because the page re-rendered after the first selection; I took a new snapshot and went on.
- Several times during the run I was prompted to tell the user what I was doing, and wrote a short line between steps, some of them while an instruction's clock was running. This adds a little to those times.
