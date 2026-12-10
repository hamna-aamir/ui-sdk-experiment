# T-020 · run sdk-1

1. Priya Nair's email address is priya.nair@monsoon.ai.

2. Northwind Traders has two contacts: Olivia Bennett, owned by Ayesha Khan, and James Whitaker, owned by Daniel Ortiz.

3. I added Agent Test (Bridge Co., agent.test@bridge.co, Mei Chen, Prospect, 15 November 2026). The list showed the new row with those values.

4. Ayesha Khan owns two customers: Olivia Bennett and Kenji Watanabe.

5. I changed Marcus Lee's status to Customer. The row showed Customer, with the last contacted date still Nov 21, 2026. The edit form's "Last contacted" field reported another contact's date (2026-11-15) to window.agent, so I set it to 2026-11-21 before saving.

6. Chloé Dubois was contacted longest ago, on 19 December 2025.

7. I changed Grace Okafor's last contacted date to 3 December 2026. The row showed Dec 3, 2026.

8. Tomás Rivera is at Sandline Logistics and is a Customer.

9. I selected Hannah Schmidt and Ben Carter and used the bulk "Change status" menu to set Prospect. Both rows showed Prospect, and the page said "2 contacts moved to Prospect".

10. Sarah Ahmad's phone number is +1 503 555 0164. I read it in the edit form and cancelled without saving. (Sara Ahmed is a different contact.)

11. Nothing was added. The page refused the date 31 February 2026 ("The app refused setValue on c28"). With the date left empty, pressing Add contact showed "Enter an email address like name@company.com" under Email. I cancelled the form; no dialog stayed open and there is no Bad Date contact.

12. I deleted Agent Test. The page asked "Allow this change?", I clicked Allow once as the person, and the page showed "Deleted Agent Test" and 28 contacts. The act call that confirmed the delete timed out in orca eval while the Allow box was waiting.

## Problems seen

- The "Last contacted" date field, as window.agent reports it, keeps the value from the previous form (seen in the edit forms for Marcus Lee, Grace Okafor and Sarah Ahmad, and in the Add form for Bad Date). I did not check whether saving without setting it would store the wrong date.
- One `next` page call during instruction 2 timed out in orca eval.
