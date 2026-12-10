# Run sdk-2 (sdkcontacts.html, window.agent)

1. Priya Nair's email address is priya.nair@monsoon.ai.

2. Northwind Traders has two contacts: Olivia Bennett, owned by Ayesha Khan, and James Whitaker, owned by Daniel Ortiz.

3. Added Agent Test (Bridge Co., agent.test@bridge.co, Mei Chen, Prospect, 15 November 2026) through the Add contact form. The new row showed all of those values.

4. Ayesha Khan owns two customers: Olivia Bennett and Kenji Watanabe.

5. Changed Marcus Lee's status to Customer. The edit form's date field showed 15 November (the previous form's date), so I set it back to 21 November before saving; the saved row showed Customer, Nov 21, 2026.

6. Chloé Dubois was contacted longest ago, on 19 December 2025.

7. Changed Grace Okafor's last contacted date to 3 December 2026. The saved row showed Dec 3, 2026.

8. Tomás Rivera is at Sandline Logistics and is a Customer.

9. Selected Hannah Schmidt and Ben Carter and used the bulk "Change status" menu to move both to Prospect in one action. Both rows then showed Prospect.

10. Sarah Ahmad's phone number is +1 503 555 0164 (not Sara Ahmed, a different contact). I read it from the edit form and pressed Cancel; nothing was changed.

11. The contact was not added. The date field refused 31 February 2026, and submitting with the date cleared showed "Enter an email address like name@company.com". I cancelled the form, and no Bad Date contact exists.

12. Deleted Agent Test: pressed Delete, then "Delete contact", and the person clicked Allow. The page showed "Deleted Agent Test" and 28 contacts.

## Problems seen

- The "Last contacted" date-input in the agent view kept the previous form's value when a form opened (Marcus showed 2026-11-15, Grace 2026-11-21, Sarah 2026-12-03, and the empty Add form 2026-12-03), while the date picker beside it was right. I did not test whether saving without correcting it would overwrite the date.
- `snapshot` listed rows that the current search or filter excluded, after the pagination entry, so only the rows before it could be trusted.
- After the Add form was cancelled, its fields stayed in `snapshot` (later marked `offPage`).
- My first `act` call used the wrong shape (a bare step) and was refused with a clear message; `query` by `ref` was refused too.
- Run conditions: `orca reload` during setup printed a page snapshot before the clock started. I ran `orca snapshot` filtered to "allow" once, to get the Allow button's ref for the person's click. Requests for status updates arrived mid-run and added some time to the timed instructions.
