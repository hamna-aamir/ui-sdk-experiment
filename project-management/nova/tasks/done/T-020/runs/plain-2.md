# T-020 · run plain-2 (contacts.html)

1. Priya Nair's email is priya.nair@monsoon.ai.

2. Northwind Traders has two contacts: Olivia Bennett (owner Ayesha Khan) and James Whitaker (owner Daniel Ortiz).

3. Added Agent Test (Bridge Co., agent.test@bridge.co, Mei Chen, Prospect, 15 November 2026) through the Add contact form. The row showed those values and the count went from 28 to 29.

4. Ayesha Khan owns 2 customers: Olivia Bennett and Kenji Watanabe.

5. Changed Marcus Lee's status from Prospect to Customer in the edit form. The row showed Customer after saving.

6. Chloé Dubois was contacted longest ago, on 19 December 2025 (Lucas Martin and William Chen show "Never" and were left out).

7. Changed Grace Okafor's last contacted date from 1 to 3 December 2026. The row showed Dec 3, 2026 after saving.

8. Tomás Rivera is at Sandline Logistics and is a Customer.

9. Selected Hannah Schmidt and Ben Carter and used Change status > Prospect. Both rows showed Prospect, and the page said "2 contacts moved to Prospect".

10. Sarah Ahmad's phone number is +1 503 555 0164 (Granite & Oak, not Sara Ahmed of Harbor & Co.). Read it from the edit form and pressed Cancel; nothing changed.

11. The contact was not added. The form showed "Enter an email address like name@company.com" and "That date doesn’t exist". I pressed Cancel; the form closed and the count stayed at 29.

12. Deleted Agent Test and confirmed in the "Delete this contact?" box (I clicked "Delete contact" myself). The page said "Deleted Agent Test" and the count went back to 28.

## Problems seen

- Phone numbers are not shown in the table; the edit form has to be opened to read one.
- Element refs change when the table redraws: after ticking Hannah Schmidt, the earlier ref for Ben Carter's checkbox was unknown and the page had to be read again.
- Run conditions: `orca reload` in the setup printed part of the page before instruction 1's start mark (not asked for). Several times the harness asked me for a short progress message mid-run, some of them inside a timed instruction, which adds to those times.
