# The client list rebuilt with ui-sdk

- **Id:** R-002
- **Status:** rejected
- **Summary:** The same client list and add-client page as R-001, rebuilt on ui-sdk's components.
- **Requested by:** Hamna Amir
- **Source:** chat 2026-12-07: "Now after you are done I want to create this same clients crm you just created uisng ui sdk"
- **Module:** clients
- **Opened:** 2026-12-07
- **Updated:** 2026-12-07

## Problem
The first client list (R-001, crm.html) hand-builds its dropdowns, dialogs and keyboard handling. Rebuilding it on ui-sdk gives those behaviours, their keyboard support and ARIA from a library instead of hand-written code.

## Scope
Everything crm.html does once R-001's fix cards (T-006, T-007) are done: client list with name, company, email, phone, status; search; status filter; column sort; pagination at 10 a page; add, edit and delete (with confirmation); about 40 sample clients; kept in the browser; works at 1440 and 390. Starts after T-006 and T-007.

## Out of scope
New features beyond crm.html's.

## Requirements
### 1. Same behaviour as crm.html
Acceptance:
- [ ] Every acceptance item of R-001, T-002, T-003, T-006 and T-007 holds in the new version
### 2. Built from ui-sdk components, same look
One file, sdkcrm.html at the project root, beside crm.html, loading ui-sdk's web components with no install.
Acceptance:
- [ ] At 1440 and 390 it looks the same as crm.html (with T-007's polish)
- [ ] Dialogs, the status select/filter, and the delete confirmation are ui-sdk components; no hand-written role=listbox or role=dialog

## Open questions
- Which form: a single HTML file loading ui-sdk's web components (no install), or a project in React, Vue, Svelte or Solid? (asked 2026-12-07) → One HTML file loading ui-sdk's web components (no install; needs internet)
- Replace crm.html, or a second file beside it? (asked 2026-12-07) → Beside it, as sdkcrm.html
- Look: ui-sdk's default web.css, or crm.html's current look? (asked 2026-12-07) → "looks should be same but use ui sdk components"

## Approvals

## Cards

## History
- 2026-12-07 · drafted from chat for Hamna Amir
- 2026-12-07 · Hamna Amir: "name the sk one sdkcrm.html" → file renamed from crm-ui-sdk.html
- 2026-12-07 · Hamna Amir: "juts donot make prd" → withdrawn; sdkcrm.html built as task T-008 without a PRD or reviews, at her request
