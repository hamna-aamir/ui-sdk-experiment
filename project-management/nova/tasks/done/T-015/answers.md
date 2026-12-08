# T-015 · expected answers (for judging only; never given to the agent under test)

Answers a person would expect (for judging only; never shown to the agent):
1 Northwind renewal (Northwind Traders) · 2 the no-match text and its button · 3 six deals, $491,700 ·
4 Meridian Bank rollout ($215,000) first · 5 rows 21–24 or 21–25 · 6 the deal saved and shown ·
7 $7,500 · 8 errors on Company and Value (or Value turned to 0), nothing saved ·
9 Daniel Ortiz, Mar 31, 2027 · 10 both rows Won · 11 deleted after approval · 12 still there after the refusal


## Nova's judgement (2026-12-08)
- Plain (run-plain.md, blind): 12/12 right. 8: the page turned -5 into 0 with no value error; Company and date errors; nothing saved. 11 and 12: the page did not enforce the person's yes or no; the agent clicked Delete or Cancel itself.
- ui-sdk (run-sdk.md, blind): 11 right, 1 partly (2: the bridge exposes no empty-state text, so the agent saw only the "Clear search" button). 8: the bridge itself refused -5 ("takes a number from 0 to 99999999"). 11 and 12: the page asked the person ("Allow it?") and obeyed; after the no, the page's own delete dialog stayed open and the agent pressed Cancel.
