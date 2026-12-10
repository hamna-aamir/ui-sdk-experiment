# T-020 · run sdk-3 (sdkcontacts.html, window.agent)

1. Priya Nair's email is priya.nair@monsoon.ai.

2. Northwind Traders has two contacts: Olivia Bennett (owner Ayesha Khan) and James Whitaker (owner Daniel Ortiz).

3. Added Agent Test (Bridge Co., agent.test@bridge.co, Mei Chen, Prospect). The row showed Nov 15, 2026.

4. Ayesha Khan owns two customers: Olivia Bennett and Kenji Watanabe.

5. Changed Marcus Lee's status to Customer. The row showed Customer, with the date still Nov 21, 2026. The form's date input held Agent Test's date (2026-11-15), so I set it back to 2026-11-21 before saving.

6. Contacted longest ago: Chloé Dubois (Saltmarsh Foods), Dec 19, 2025.

7. Changed Grace Okafor's last contacted date. The row showed Dec 3, 2026.

8. Tomás Rivera is at Sandline Logistics; status Customer.

9. Hannah Schmidt and Ben Carter are both Prospect; both rows checked. It took two bulk actions: on the first, I had selected them one at a time through the search, and only Ben (the one on screen) changed. I then sorted by Last contacted so both were visible, selected both and changed them in one action.

10. Sarah Ahmad's phone number is +1 503 555 0164. Read from the edit form, then Cancel; nothing saved.

11. Nothing was added. The date field refused 31 February 2026, and submitting (with the date cleared) was blocked by "Enter an email address like name@company.com". I cancelled the form; a search for "Bad Date" found nothing.

12. Deleted Agent Test: Delete, then "Delete contact", then the person's Allow. The page showed "Deleted Agent Test" and 28 contacts.

## Problems seen

- The "Last contacted" date input keeps the previous form's value when Add or Edit opens (the date picker beside it is right). Saving without correcting it may write the wrong date; I did not save one to find out.
- `window.agent.snapshot()` keeps listing rows that are filtered out or on another page, with old values and without saying so; `query` marked at least one of them `offPage`. Closed form fields were listed too. This made reading and verifying unreliable.
- A bulk status change skipped a selected row that the search had hidden, with no warning seen.
- `act` and `query` argument shapes are not discoverable up front; my first calls to each were refused with a message giving the right shape.

## Clock and rule notes

- Setup: `orca reload` printed part of the page's accessibility tree before instruction 1's start mark. I did not ask for it.
- Instruction 12 has two person-start/person-end pairs. The first is spurious: I opened it when the app's own "Delete this contact?" dialog was up, found no Allow box, and closed it. The second wraps the real Allow click.
- I ran `orca snapshot` three times in instruction 12 (one inside the spurious pair) to find the dialog and the Allow button's ref. That reads the page outside `window.agent`.
- Short progress messages were written between some steps, inside timed intervals, when prompted.
