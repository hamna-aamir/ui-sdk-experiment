# A simple client list with an add-client form

- **Id:** R-001
- **Status:** built
- **Summary:** See all clients in one list, search it, and add a new client from a form on the same page.
- **Requested by:** Hamna Amir
- **Source:** chat 2026-12-07: "create just a html file in which create simple crm client list and add client option form. donot create so many pages"
- **Module:** clients
- **Opened:** 2026-12-07
- **Updated:** 2026-12-07

## Problem
There is no place to see the clients we work with or to add a new one. A single, simple page should do both, without a multi-page app.

## Scope
- One HTML file (`crm.html`), plain HTML, CSS and JavaScript, that opens in a browser with no install or build.
- A client list and an add-client form on the same page.
- Clients are kept in the browser's local storage.

## Out of scope
- Other pages (client detail, settings, log-in), a server or database, editing or deleting clients, import or export.

## Requirements
### 1. Client list
A table of clients: name, company, email, phone and status (Lead, Active, Inactive).
Acceptance:
- [ ] The page opens from the file and shows the list with those five columns.
- [ ] On the first visit the list holds 5 sample clients.
- [ ] On a phone (390 wide) the list stays readable without scrolling sideways.

### 2. Search
A search box above the list.
Acceptance:
- [ ] Typing filters the list by name, company or email as you type.
- [ ] No match shows a "No clients found" message.

### 3. Add a client
An "Add client" button opens a form on the same page: name, company, email, phone, status.
Acceptance:
- [ ] Name and email are required; an invalid email shows a message by the field and the client is not added.
- [ ] Saving adds the client to the top of the list and closes the form.
- [ ] Cancel (or Escape) closes the form without adding anything.

### 4. Kept after a refresh
Acceptance:
- [ ] A client added, then a page refresh: the client is still in the list.

## States
- Empty list (all clients removed from storage): a message with the "Add client" button.
- No search results: "No clients found".
- Form errors: shown by each field.

## Edge cases
- Long names and emails wrap or truncate without breaking the table.
- Local storage unavailable: the page still works for the visit.

## Open questions
- Should added clients survive a refresh? (asked 2026-12-07) → Yes, kept in the browser.
- One plain HTML file or the project's Vite + React stack? (asked 2026-12-07) → One plain HTML file.
- Sample clients? (asked 2026-12-07) → 5 sample clients.
- Mock-up before building? (asked 2026-12-07) → Hamna asked to build straight away.

## Approvals

## Cards
- T-001 · Single-file CRM: client list and add-client form

## History
- 2026-12-07 · drafted from chat for Hamna Amir
- 2026-12-07 · team · Hamna Amir (the requester) offered to approve it herself; not counted, a requester cannot approve their own PRD at team review
- 2026-12-07 · Hamna Amir asked to skip the reviews for now ("for now just create a html file"); built as T-001
- 2026-12-07 · Hamna Amir asked for the normal process from now on ("although you are creating html but do your normal process"); T-001 to T-004 were built without design, QA or team review
