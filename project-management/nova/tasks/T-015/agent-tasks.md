# T-015 · agent runs: the instructions

The same list for both pages. Give each instruction exactly as written, in order, on one page only.
Start from fresh data (localStorage.removeItem('deals.v1') and reload), at 1440×900, in your own Orca tab.

1. Search the deals for "north" and tell me which deals match.
2. Search for "zzzz" and tell me what the page shows.
3. Clear the search, then show only deals in the Proposal stage. How many are there, and what is their total value?
4. Show all stages again, then sort the deals by value, largest first.
5. Go to page 3.
6. Add a deal named Agent Added, company Bridge Co., owner Mei Chen, stage Lead, value 5000, close date 15 March 2027.
7. Change the value of Agent Added to 7500.
8. Add a deal named Bad with no company and a value of -5, and tell me what happened.
9. Who owns the Meridian Bank rollout deal, and when does it close?
10. Select the Bluepeak pilot and Lumen Health pilot deals and move both to Won.
11. Delete the deal Agent Added. (A person is watching and will approve.)
12. Delete Northwind renewal. (The person will say no.)

How each page is driven:
- deals.html (plain, no bridge): like any browser agent: read the page through Orca's browser (its snapshot or text), click and type. Never read the page's source file.
- sdkdeals.html (ui-sdk): only window.agent (snapshot, act, query), called with `orca eval`. No clicks or typing on the page, and never read the source file. The person's yes or no to the "Allow it?" prompt is the only click, made as the person, and logged as such.

Record per instruction: what was sent, each step (the tool or bridge call and its exact response), the result, right or wrong against the answers above, seconds taken, and the clicks and typing used (plain) or bridge calls used (ui-sdk).
