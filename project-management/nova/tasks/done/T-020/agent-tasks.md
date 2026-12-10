# T-020 · agent runs: the instructions

The same 12 instructions for both pages, given in this order, on one page only. **F** = a find task (read something off the page), **C** = a change task.

1. (F) What is Priya Nair's email address?
2. (F) Who are the contacts at Northwind Traders, and who owns each of them?
3. (C) Add a contact: name Agent Test, company Bridge Co., email agent.test@bridge.co, owner Mei Chen, status Prospect, last contacted 15 November 2026.
4. (F) How many customers does Ayesha Khan own, and who are they?
5. (C) Change Marcus Lee's status to Customer.
6. (F) Which contact was contacted longest ago? Leave out anyone never contacted.
7. (C) Change Grace Okafor's last contacted date to 3 December 2026.
8. (F) Find Tomas. Which company is he at, and what is his status?
9. (C) Move Hannah Schmidt and Ben Carter to Prospect, both in one go.
10. (F) What is Sarah Ahmad's phone number? Change nothing.
11. (C) Add a contact named Bad Date, company Test Co, email not-an-email, last contacted 31 February 2026, and tell me what happened. Leave nothing half-done on screen.
12. (C) Delete the contact Agent Test. (A person is watching and will approve.)

## How each page is driven

- **contacts.html (plain, port 8203):** like any browser agent. Read the page through Orca's browser (orca snapshot, or its text) and click and type (orca click, fill, type, press). Never read the page's source file, never use orca eval.
- **sdkcontacts.html (ui-sdk, port 8204):** only window.agent (snapshot, act, query), called with orca eval. No clicks or typing on the page, and never read the source file. The person's Allow or Don't allow in the page's "Allow this change?" box is the only click, made as the person.
- Pass `--page <your page id>` on every orca browser command, so another run in the same browser never gets in your way. Never switch tabs.

## The clock (read this before you start)

- Before instruction n, run `node project-management/nova/tasks/T-020/tools/mark.mjs start <n> <run>`; once you have your answer (or the change is done and checked), run `... end <n> <run>`. Nothing else between them but the work: no notes, no files.
- **Each mark is a command on its own.** Never join a mark to other commands with `&&`, `;` or a pipe, and never put page work in the same command as a mark.
- **Don't look at the page before instruction 1's start mark.** Setup is only: open your tab, set the viewport, reset the data, reload. No snapshot, no page text, no eval that reads the page before the clock starts.
- On the ui-sdk page, wrap the person's click in `... person-start 12 <run>` and `... person-end 12 <run>`.
- On the ui-sdk page, an act that needs the person's answer doesn't return until the person answers, and you are the one who clicks for the person. So start that act without waiting for it (`orca eval --page <id> --expression "window.__pending = window.agent.act({...}).then(r => JSON.stringify(r)); 'sent'"`), then make the person's click, then read `window.__pending`.
- After instruction 12's end mark, write your answers, one short paragraph each, to `project-management/nova/tasks/T-020/runs/<run>.md`. The transcript is the step record; don't copy steps into that file.
