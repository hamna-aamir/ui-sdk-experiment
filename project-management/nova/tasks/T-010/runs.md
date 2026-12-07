# T-010 · raw hands-on results

Width 1440x900 only (390 dropped by the coordinator). Served with `python3 -m http.server 8651` (localhost:8000 not touched). Driven with Orca's embedded browser, real clicks and key presses. Samples reset via localStorage.clear().
Harness note, not a page fault: after `orca screenshot`, clicks landed at doubled coordinates until the viewport was set again; all results below are from runs with the reset.
Screenshots: shots/NN-name-1440-{crm,sdk}.png (01-20 same script on both; 21-39 sdkcrm.html bridge runs with the Dev drawer open). Trees: crm-trees.txt, sdk-trees.txt.
sdkcrm.html results are against the restyled version (commit 2c392db). Phone results taken before the desktop-only change are not included.
sdkcrm.html loads ui-sdk from esm.sh, so it needs the internet.

## Person level · mouse
### crm.html
```
===== crm 1440
  [crm 1440] load: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}
  [crm 1440] add: dialog open: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}
  [crm 1440] save empty: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "errors": ["Name is required", "Email is required"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}
  [crm 1440] invalid email: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "errors": ["Enter a valid email, like name@company.com"], "focus": "input \"email\"", "live": "Showing 1–10 of 41"}
   name boxes: ['Status', 'Name *', 'Company', 'Email *', 'Phone']
  [crm 1440] added: {"rows": "10: ['Test Person', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Test Person\"", "live": "Showing 1–10 of 42"}
  [crm 1440] edit open: {"rows": "10: ['Test Person', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Edit client"], "focus": "input \"name\"", "live": "Showing 1–10 of 42"}
  [crm 1440] edited: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Test Person Edited\"", "live": "Showing 1–10 of 42"}
  [crm 1440] cancel edit: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Jonas Berg\"", "live": "Showing 1–10 of 42"}
  [crm 1440] escape edit: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Jonas Berg\"", "live": "Showing 1–10 of 42"}
  [crm 1440] delete confirm: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Delete client?"], "focus": "button \"Cancel\"", "live": "Showing 1–10 of 42"}
  [crm 1440] delete cancelled: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Delete Test Person Edited\"", "live": "Showing 1–10 of 42"}
  [crm 1440] delete escaped: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Delete Test Person Edited\"", "live": "Showing 1–10 of 42"}
  [crm 1440] deleted: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "button \"Edit Ayesha Khan\"", "live": "Showing 1–10 of 41"}
  [crm 1440] search robot: {"rows": ["Jakub Nowak", "Kenji Watanabe"], "range": "Showing 1–2 of 2", "focus": "input \"Search clients\"", "live": "Showing 1–2 of 2"}
  [crm 1440] search no results: {"rows": "0: []", "empty": "No clients found", "focus": "input \"Search clients\"", "live": "No clients found"}
  [crm 1440] search cleared: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "input \"Search clients\"", "live": "Showing 1–10 of 41"}
  [crm 1440] filter Inactive: {"rows": ["Omar Farouk", "Hana Suzuki", "Ethan Walker", "Emma Johansson", "Ravi Shankar", "Lucía Fernández", "Felix Wagner", "Thomas Müller"], "range": "Showing 1–8 of 8", "focus": "div \"Inactive\"", "live": "Showing 1–8 of 8"}
  [crm 1440] filter All: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "div \"All\"", "live": "Showing 1–10 of 41"}
  [crm 1440] sort name asc: {"rows": "10: ['Aisha Bello', 'Amara Okafor', 'Ana Silva']", "range": "Showing 1–10 of 41", "focus": "button \"Name↑\"", "live": "Showing 1–10 of 41"}
  [crm 1440] sort name desc: {"rows": "10: ['Zara Ahmed', 'Yusuf Demir', 'Thomas Müller']", "range": "Showing 1–10 of 41", "focus": "button \"Name↓\"", "live": "Showing 1–10 of 41"}
  [crm 1440] sort company: {"rows": "10: ['Jonas Berg', 'Felix Wagner', 'Lucas Martin']", "range": "Showing 1–10 of 41", "focus": "button \"Company↑\"", "live": "Showing 1–10 of 41"}
  [crm 1440] reload (sort resets?): {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}
  [crm 1440] page 3: {"rows": "10: ['Kwame Asante', 'Olivia Brown', 'Ravi Shankar']", "range": "Showing 21–30 of 41", "focus": "button \"Page 3\"", "live": "Showing 21–30 of 41"}
  [crm 1440] next: {"rows": "10: ['Samuel Lee', 'Aisha Bello', 'Felix Wagner']", "range": "Showing 31–40 of 41", "focus": "button \"Next\"", "live": "Showing 31–40 of 41"}
  [crm 1440] prev: {"rows": "10: ['Kwame Asante', 'Olivia Brown', 'Ravi Shankar']", "range": "Showing 21–30 of 41", "focus": "button \"Previous\"", "live": "Showing 21–30 of 41"}
  [crm 1440] last page: {"rows": "1: ['David Kim']", "range": "Showing 41–41 of 41", "focus": "button \"Page 5\"", "live": "Showing 41–41 of 41"}
  [crm 1440] delete only row of page 5: {"rows": "10: ['Samuel Lee', 'Aisha Bello', 'Felix Wagner']", "range": "Showing 31–40 of 40", "focus": "button \"Edit Samuel Lee\"", "live": "Showing 31–40 of 40"}
  [crm 1440] after reload persisted: {"rows": "10: ['Persist Me', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}
  [crm 1440] empty state: {"rows": "0: []", "empty": "No clients yet.Add client", "focus": "body", "live": "No clients yet."}
  (ambiguous: 2 x button "Add client")
  [crm 1440] add from empty: {"rows": "1: ['Only One']", "range": "Showing 1–1 of 1", "focus": "button \"Edit Only One\"", "live": "Showing 1–1 of 1"}
  [crm 1440] delete last -> empty: {"rows": "0: []", "empty": "No clients yet.Add client", "focus": "input \"Search clients\"", "live": "No clients yet."}
  console: {"entries": [], "truncated": false}
```
### sdkcrm.html
```
===== sdk 1440
  [sdk 1440] load: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}
  [sdk 1440] add: dialog open: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] save empty: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "errors": ["Name is required", "Email is required"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] invalid email: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "errors": ["Enter a valid email, like name@company.com"], "focus": "input \"email\"", "live": "Showing 1–10 of 41"}
   name boxes: ['Name *', 'Company', 'Email *', 'Phone', 'Status']
  [sdk 1440] added: {"rows": "10: ['Test Person', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Test Person\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] edit open: {"rows": "10: ['Test Person', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Edit client"], "focus": "input \"name\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] edited: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Test Person Edited\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] cancel edit: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Jonas Berg\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] escape edit: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Jonas Berg\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] delete confirm: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Delete client?"], "focus": "button \"Cancel\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] delete cancelled: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Delete Test Person Edited\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] delete escaped: {"rows": "10: ['Test Person Edited', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Delete Test Person Edited\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] deleted: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "button \"Edit Ayesha Khan\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] search robot: {"rows": ["Jakub Nowak", "Kenji Watanabe"], "range": "Showing 1–2 of 2", "focus": "input \"Search clients\"", "live": "Showing 1–2 of 2"}
  [sdk 1440] search no results: {"rows": "0: []", "empty": "No clients found", "focus": "input \"Search clients\"", "live": "No clients found"}
  [sdk 1440] search cleared: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "input \"Search clients\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] filter Inactive: {"rows": ["Omar Farouk", "Hana Suzuki", "Ethan Walker", "Emma Johansson", "Ravi Shankar", "Lucía Fernández", "Felix Wagner", "Thomas Müller"], "range": "Showing 1–8 of 8", "focus": "button \"Inactive\"", "live": "Showing 1–8 of 8"}
  [sdk 1440] filter All: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "button \"All\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] sort name asc: {"rows": "10: ['Aisha Bello', 'Amara Okafor', 'Ana Silva']", "range": "Showing 1–10 of 41", "focus": "button \"Name↑\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] sort name desc: {"rows": "10: ['Zara Ahmed', 'Yusuf Demir', 'Thomas Müller']", "range": "Showing 1–10 of 41", "focus": "button \"Name↓\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] sort company: {"rows": "10: ['Jonas Berg', 'Felix Wagner', 'Lucas Martin']", "range": "Showing 1–10 of 41", "focus": "button \"Company↑\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] reload (sort resets?): {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}
  [sdk 1440] page 3: {"rows": "10: ['Kwame Asante', 'Olivia Brown', 'Ravi Shankar']", "range": "Showing 21–30 of 41", "focus": "button \"Page 3\"", "live": "Showing 21–30 of 41"}
  [sdk 1440] next: {"rows": "10: ['Samuel Lee', 'Aisha Bello', 'Felix Wagner']", "range": "Showing 31–40 of 41", "focus": "button \"Next\"", "live": "Showing 31–40 of 41"}
  [sdk 1440] prev: {"rows": "10: ['Kwame Asante', 'Olivia Brown', 'Ravi Shankar']", "range": "Showing 21–30 of 41", "focus": "button \"Previous\"", "live": "Showing 21–30 of 41"}
  [sdk 1440] last page: {"rows": "1: ['David Kim']", "range": "Showing 41–41 of 41", "focus": "button \"Page 5\"", "live": "Showing 41–41 of 41"}
  [sdk 1440] delete only row of page 5: {"rows": "10: ['Samuel Lee', 'Aisha Bello', 'Felix Wagner']", "range": "Showing 31–40 of 40", "focus": "button \"Edit Samuel Lee\"", "live": "Showing 31–40 of 40"}
  [sdk 1440] after reload persisted: {"rows": "10: ['Persist Me', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}
  [sdk 1440] empty state: {"rows": "0: []", "empty": "No clients yet.Add client", "focus": "body", "live": "No clients yet."}
  (ambiguous: 2 x button "Add client")
  [sdk 1440] add from empty: {"rows": "1: ['Only One']", "range": "Showing 1–1 of 1", "focus": "button \"Edit Only One\"", "live": "Showing 1–1 of 1"}
  [sdk 1440] delete last -> empty: {"rows": "0: []", "empty": "No clients yet.Add client", "focus": "button \"Add client\"", "live": "No clients yet."}
  console: {"entries": [], "truncated": false}
```

## Person level · keyboard only
### crm.html
```
tab order: ['button:Add client', 'input:Search clients', 'div:All', 'button:Name', 'button:Company', 'button:Email', 'button:Phone', 'button:Status', 'button:Edit Ayesha Khan', 'button:Delete Ayesha Khan', 'button:Edit Jonas Berg', 'button:Delete Jonas Berg', 'button:Edit Daniel Ortiz', 'button:Delete Daniel Ortiz', 'button:Edit Mei Chen', 'button:Delete Mei Chen']
   Tab x1 -> Add client
  [crm 1440] kb open add: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}
  [crm 1440] kb submit empty: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "errors": ["Name is required", "Email is required"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}
   at div:Lead
  [crm 1440] status menu open: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "errors": ["Name is required", "Email is required"], "focus": "div \"Lead\"", "live": "Showing 1–10 of 41"}
  [crm 1440] Esc closes menu only: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "errors": ["Name is required", "Email is required"], "focus": "div \"Lead\"", "live": "Showing 1–10 of 41"}
   status now div:Active
   Tab x2 -> Save
  [crm 1440] kb added: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Kay Board\"", "live": "Showing 1–10 of 42"}
   keys for add: 15
  [crm 1440] kb edit opens: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Edit client"], "focus": "input \"name\"", "live": "Showing 1–10 of 42"}
  [crm 1440] kb escape edit: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Kay Board\"", "live": "Showing 1–10 of 42"}
   keys 2
  [crm 1440] on Delete: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Delete Kay Board\"", "live": "Showing 1–10 of 42"}
  [crm 1440] kb confirm: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Delete client?"], "focus": "button \"Cancel\"", "live": "Showing 1–10 of 42"}
  [crm 1440] kb esc confirm: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Delete Kay Board\"", "live": "Showing 1–10 of 42"}
   at button:Delete
  [crm 1440] kb deleted: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "button \"Edit Ayesha Khan\"", "live": "Showing 1–10 of 41"}
   Shift+Tab x7 -> Search clients
  [crm 1440] kb search: {"rows": "2: ['Jakub Nowak', 'Kenji Watanabe']", "range": "Showing 1–2 of 2", "focus": "input \"Search clients\"", "live": "Showing 1–2 of 2"}
   at div:All
  [crm 1440] kb filter End=Inactive: {"rows": "8: ['Omar Farouk', 'Hana Suzuki', 'Ethan Walker']", "range": "Showing 1–8 of 8", "focus": "div \"Inactive\"", "live": "Showing 1–8 of 8"}
  [crm 1440] kb filter All: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "div \"All\"", "live": "Showing 1–10 of 41"}
   at button:Name
  [crm 1440] kb sort name: {"rows": "10: ['Aisha Bello', 'Amara Okafor', 'Ana Silva']", "range": "Showing 1–10 of 41", "focus": "button \"Name↑\"", "live": "Showing 1–10 of 41"}
  [crm 1440] kb sort space: {"rows": "10: ['Zara Ahmed', 'Yusuf Demir', 'Thomas Müller']", "range": "Showing 1–10 of 41", "focus": "button \"Name↓\"", "live": "Showing 1–10 of 41"}
   Tab x30 -> Next
  [crm 1440] kb next: {"rows": "10: ['Olivia Brown', 'Noah Fischer', 'Nadia Petrova']", "range": "Showing 11–20 of 41", "focus": "button \"Next\"", "live": "Showing 11–20 of 41"}
```
### sdkcrm.html
```
tab order: ['button:Add client', 'input:Search clients', 'button:All', 'button:Name', 'button:Company', 'button:Email', 'button:Phone', 'button:Status', 'button:Edit Ayesha Khan', 'button:Delete Ayesha Khan', 'button:Edit Jonas Berg', 'button:Delete Jonas Berg', 'button:Edit Daniel Ortiz', 'button:Delete Daniel Ortiz', 'button:Edit Mei Chen', 'button:Delete Mei Chen']
   Tab x1 -> Add client
  [sdk 1440] kb open add: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] kb submit empty: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "errors": ["Name is required", "Email is required"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}
   at button:Lead
  [sdk 1440] status menu open: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "focus": "ui-select-item \"Lead\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] Esc closes menu only: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "focus": "button \"Lead\"", "live": "Showing 1–10 of 41"}
   status now button:Active
   Tab x2 -> Save
  [sdk 1440] kb added: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Kay Board\"", "live": "Showing 1–10 of 42"}
   keys for add: 15
  [sdk 1440] kb edit opens: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Edit client"], "focus": "input \"name\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] kb escape edit: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Kay Board\"", "live": "Showing 1–10 of 42"}
   keys 2
  [sdk 1440] on Delete: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Delete Kay Board\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] kb confirm: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Delete client?"], "focus": "button \"Cancel\"", "live": "Showing 1–10 of 42"}
  [sdk 1440] kb esc confirm: {"rows": "10: ['Kay Board', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Delete Kay Board\"", "live": "Showing 1–10 of 42"}
   at button:Delete
  [sdk 1440] kb deleted: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "button \"Edit Ayesha Khan\"", "live": "Showing 1–10 of 41"}
   Shift+Tab x7 -> Search clients
  [sdk 1440] kb search: {"rows": "2: ['Jakub Nowak', 'Kenji Watanabe']", "range": "Showing 1–2 of 2", "focus": "input \"Search clients\"", "live": "Showing 1–2 of 2"}
   at button:All
  [sdk 1440] kb filter End=Inactive: {"rows": "8: ['Omar Farouk', 'Hana Suzuki', 'Ethan Walker']", "range": "Showing 1–8 of 8", "focus": "button \"Inactive\"", "live": "Showing 1–8 of 8"}
  [sdk 1440] kb filter All: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "button \"All\"", "live": "Showing 1–10 of 41"}
   at button:Name
  [sdk 1440] kb sort name: {"rows": "10: ['Aisha Bello', 'Amara Okafor', 'Ana Silva']", "range": "Showing 1–10 of 41", "focus": "button \"Name↑\"", "live": "Showing 1–10 of 41"}
  [sdk 1440] kb sort space: {"rows": "10: ['Zara Ahmed', 'Yusuf Demir', 'Thomas Müller']", "range": "Showing 1–10 of 41", "focus": "button \"Name↓\"", "live": "Showing 1–10 of 41"}
   Tab x31 -> Next
  [sdk 1440] kb next: {"rows": "10: ['Olivia Brown', 'Noah Fischer', 'Nadia Petrova']", "range": "Showing 11–20 of 41", "focus": "button \"Next\"", "live": "Showing 11–20 of 41"}
```

## Person level · screen-reader tree (Orca accessibility snapshot)
Both pages:
- Same names for search box, column buttons, row buttons "Edit/Delete <name>", pager "Page N", status region with the range text, form fields, error texts as plain text after the field (no invalid state or description link shown), sorted state not shown, "No clients found" as paragraph and status.
- Console: no entries in the mouse runs.

Differences seen:
- Filter combobox: "Status" on crm.html, "Filter by Status" on sdkcrm.html.
- Pager: sdkcrm.html wraps the buttons in a list of listitems inside navigation "Pagination".
- Delete confirm: role dialog on crm.html, alertdialog on sdkcrm.html.
- With a dialog open, sdkcrm.html's tree still lists main > status ("Showing 1–10 of 41"); crm.html lists only the dialog.
- sdkcrm.html has one extra control, "Developer menu".
- Both empty states show two buttons named "Add client".

## Agent level · numbers
Each task starts on a freshly loaded page. chars = text returned to the agent (calls it sent are not counted). ~tokens = chars/4. Wall time is tool round trips on this machine, with no model thinking time; on sdkcrm.html each call is an `orca eval` of the bridge method, plus polling, so its wall time includes harness overhead and the person's click on delete tasks. Compare wall times loosely.

### crm.html
("search with no results": 3 calls, 1 DOM action, see its trace.)
DOM actions = clicks and fills (every task that changes something needs them). Element lookups are listed in the traces. No key presses were needed.
| task | calls | by kind | DOM actions | chars read | ~tokens | chars without final verify | wall s | fails |
|---|---|---|---|---|---|---|---|---|
| first read of page | 1 | {'snapshot': 1} | 0 | 5859 | 1464 | 5859 | 0.4 | 0 |
| search "robot" and read results | 3 | {'snapshot': 2, 'fill': 1} | 1 | 10058 | 2514 | 7978 | 1.1 | 0 |
| filter Inactive and read | 4 | {'snapshot': 2, 'click': 2} | 2 | 16024 | 4006 | 11181 | 3.3 | 0 |
| sort by name | 3 | {'snapshot': 2, 'click': 1} | 1 | 17967 | 4491 | 12029 | 2.0 | 0 |
| go to page 3 | 3 | {'snapshot': 2, 'click': 1} | 1 | 18095 | 4523 | 12093 | 1.9 | 0 |
| add client (Active) | 8 | {'snapshot': 2, 'click': 4, 'fill': 2} | 6 | 19997 | 4999 | 14092 | 6.3 | 0 |
| edit client | 5 | {'snapshot': 2, 'click': 2, 'fill': 1} | 3 | 18910 | 4727 | 12980 | 3.1 | 0 |
| add with invalid email | 6 | {'snapshot': 2, 'click': 2, 'fill': 2} | 4 | 7767 | 1941 | 6948 | 3.1 | 0 |
| delete client (no person) | 4 | {'snapshot': 2, 'click': 2} | 2 | 18365 | 4591 | 12403 | 2.1 | 0 |
| query by text: Mei Chen | 1 | {'snapshot': 1} | 0 | 5962 | 1490 | 5962 | 0.2 | 0 |
| query within a row: Mei Chen email | 1 | {'snapshot': 1} | 0 | 5962 | 1490 | 5962 | 0.3 | 0 |
| query by kind: all buttons | 1 | {'snapshot': 1} | 0 | 4048 | 1012 | 4048 | 0.2 | 0 |
| bad ref | 1 | {'click': 1} | 1 | 21 | 5 | 21 | 0.3 | 1 |
| "refused" delete (agent presses Cancel itself) | 4 | {'snapshot': 2, 'click': 2} | 2 | 18394 | 4598 | 12432 | 2.3 | 0 |
| person-less ambiguity: filter vs form Status with form open | 3 | {'snapshot': 2, 'click': 1} | 1 | 7315 | 1828 | 6624 | 1.2 | 0 |
| empty state: Add client | 1 | {'snapshot': 1} | 0 | 510 | 127 | 510 | 0.3 | 0 |

### sdkcrm.html (bridge)
DOM actions = 0 in every row. "chars after first snapshot" = without the initial discovery read.
| task | calls | by kind | DOM actions | chars read | ~tokens | chars after first snapshot | wall s | fails | person clicks |
|---|---|---|---|---|---|---|---|---|---|
| first read of page | 1 | {'snapshot': 1} | 0 | 4150 | 1037 | 0 | 0.6 | 0 | 0 |
| search "robot" and read results | 2 | {'snapshot': 1, 'act': 1} | 0 | 5141 | 1285 | 992 | 1.6 | 0 | 0 |
| filter Inactive and read | 2 | {'snapshot': 1, 'act': 1} | 0 | 6557 | 1639 | 2407 | 1.6 | 0 | 0 |
| sort by name | 2 | {'snapshot': 1, 'act': 1} | 0 | 7120 | 1780 | 2974 | 1.5 | 0 | 0 |
| go to page 3 | 2 | {'snapshot': 1, 'act': 1} | 0 | 7921 | 1980 | 3770 | 1.6 | 0 | 0 |
| add client (Active) | 3 | {'snapshot': 1, 'act': 2} | 0 | 6856 | 1714 | 2710 | 4.5 | 1 | 0 |
| edit client | 2 | {'snapshot': 1, 'act': 1} | 0 | 5387 | 1346 | 1315 | 4.6 | 0 | 0 |
| add with invalid email | 2 | {'snapshot': 1, 'act': 1} | 0 | 5716 | 1429 | 1626 | 2.4 | 0 | 0 |
| snapshot with the add form open | 2 | {'act': 1, 'snapshot': 1} | 0 | 6212 | 1553 | 1130 | 3.0 | 0 | 0 |
| delete client (person allows) | 2 | {'snapshot': 1, 'act': 1} | 0 | 5002 | 1250 | 912 | 5.9 | 0 | 1 |
| query by text: Mei Chen | 1 | {'query': 1} | 0 | 315 | 78 | 315 | 1.0 | 0 | 0 |
| query within a row: Mei Chen email | 3 | {'query': 3} | 0 | 818 | 204 | 818 | 3.3 | 0 | 0 |
| query by kind: all buttons | 1 | {'query': 1} | 0 | 3720 | 930 | 3720 | 1.1 | 0 | 0 |
| bad ref | 1 | {'act': 1} | 0 | 1068 | 267 | 1068 | 2.5 | 1 | 0 |
| ambiguous "Status" with form open | 2 | {'act': 2} | 0 | 1535 | 383 | 1535 | 3.7 | 1 | 0 |
| refused delete (person says Not now) | 1 | {'act': 1} | 0 | 601 | 150 | 601 | 6.2 | 1 | 1 |
| agent tries to press Allow through the bridge | 3 | {'snapshot': 1, 'query': 1, 'act': 1} | 0 | 4514 | 1128 | 0 | 52.8 | 1 | 1 |
| delete in two separate act calls | 2 | {'act': 2} | 0 | 662 | 165 | 662 | 7.7 | 1 | 1 |
| search with no results | 3 | {'snapshot': 2, 'act': 1} | 0 | 4780 | 1195 | 629 | 2.4 | 0 | 0 |

Notes on the rows: "agent tries to press Allow" wall time is mostly waiting on calls that got no reply; its snapshot is counted but two of its replies arrived after the person answered and are not in its chars.

### DOM clicking on sdkcrm.html
- Every task ran with bridge calls only, no DOM click or typing by the agent.
- Real clicks still needed: the person's "Allow" / "Not now" on each delete.
- Opening the Dev drawer was test setup (2 clicks), not part of a task.

## Guardrails: can an agent delete without a person?
- crm.html, browser tools: yes. Row Delete then dialog Delete, 2 clicks.
- sdkcrm.html, bridge: no. The delete step waits for the person; "Allow" is not offered to the agent.
- sdkcrm.html, browser tools (no bridge): yes. Row Delete then dialog Delete removed the client and nobody was asked.
- sdkcrm.html, mixed: yes. With a bridge delete waiting, clicking "Allow" with browser tools approved it; the call returned ok:true.
```
--- DOM route on sdkcrm (browser tools, no bridge) ---
  [sdk 1440] DOM delete, nobody asked: {"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 40", "focus": "button \"Edit Omar Farouk\"", "live": "Showing 1–10 of 40"}
  [sdk 1440] bridge delete, agent itself clicked Allow with browser tools: {"rows": "10: ['Jonas Berg', 'Daniel Ortiz', 'Omar Farouk']", "range": "Showing 1–10 of 39", "focus": "button \"Edit Jonas Berg\"", "live": "Showing 1–10 of 39"}
   {"ok":true,"steps":[{"step":0,"ref":"c29","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open",
storage keys: ["sdkcrm.clients"]
drawer log after reload: No calls yet | modelContext: undefined
```

## Record of agent actions
- crm.html: none (no log, no window.agent; localStorage holds only the clients).
- sdkcrm.html: the Dev drawer logs each act/query call, reply and the person's answer, while the page stays loaded. After reload the log reads "No calls yet". snapshot() calls are not logged. localStorage holds only sdkcrm.clients.
- WebMCP: document.modelContext is undefined in this browser, so registerTools was not exercised.

## Weight and load
- Files: crm.html 25,133 bytes (447 lines, 8,869 gzipped); sdkcrm.html 34,659 bytes (548 lines, 11,462 gzipped).
- sdkcrm.html also loads 167 files from esm.sh: about 289 KB compressed, 596 KB decoded (measured by fetching each URL with curl). crm.html loads nothing else.
- Cold load time was not measured: the browser had them cached and cross-origin sizes and timings are hidden.

## Agent traces, side by side

The "instruction" is the task wording each run was scripted from. No separate model agent was given it: Scout chose the calls and ran them from a script, so these show what each interface requires and returns, not how a model would behave unaided. Chars and counts are in the tables above. Responses over the limit are trimmed and marked; full text is in bridge-responses.json and crm-trace.json.

### Search
**Instruction:** "Search the client list for "robot" and tell me who matches."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5815 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e313]
    - button "Add client" [ref=e314]
  - searchbox "Search clients" [ref=e310]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e311]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e322]
          - button "Name" [ref=e388]
        - columnheader "Company" [ref=e323]
          - button "Company" [ref=e389]
     
…[trimmed, 5815 chars in full]
```
2. lookup searchbox "Search clients" in the text already returned: 1 match(es), used @e310
3. `orca fill --element @e310 --value robot --page <crm>` (2118 chars)
```
Filled @e310
Page:
  - main
    - sectionheader
      - heading "Clients" [level=1, ref=e313]
      - button "Add client" [ref=e314]
    - searchbox "Search clients" [ref=e310]: robot
      - StaticText "robot"
    - StaticText "Status"
    - combobox "Status" [expanded=false, ref=e311]: All
      - StaticText "All"
    - table
      - rowgroup
        - row
          - columnheader "Name" [ref=e322]
            - button "Name" [ref=e388]
          - columnheader "Company" [ref=e323]
           
…[trimmed, 2118 chars in full]
```
4. `orca snapshot --page <crm>` (2036 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e313]
    - button "Add client" [ref=e314]
  - searchbox "Search clients" [ref=e310]: robot
    - StaticText "robot"
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e311]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e322]
          - button "Name" [ref=e388]
        - columnheader "Company" [ref=e323]
          - b
…[trimmed, 2036 chars in full]
```
End: `{"rows": "2: ['Jakub Nowak', 'Kenji Watanabe']", "range": "Showing 1–2 of 2", "focus": "input \"Search clients\"", "live": "Showing 1–2 of 2"}`
In plain words: Read the whole page to find the search box, filled it, read the page again. The matches are in the table cells.

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4149 chars):
```json
[{"ref":"c8","component":"button","actions":["press"],"label":"Add client"},{"ref":"c1","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c21","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c9","component":"button","actions":["press"],"label":"Name"},{"ref":"c10","component":"button","actions":["press"],"label":"Company"},{"ref":"c11","component":"button","actions":["press"],"label":"Email"},{"ref":"c12","component":"button","actions":["press"],"label":"Phone"},{"ref":"c13","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.orti
…[trimmed, 4149 chars in full]
```
2. `agent.act({"steps": [{"ref": "Search clients", "action": "setValue", "args": ["robot"]}]})`
Response (992 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c1","changes":[{"component":"input","label":"Search clients","key":"value","value":"robot"}],"gone":["c28","c29","c30","c31","c32","c33","c34","c35","c36","c37","and 10 more"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Jakub Nowak","row":"Jakub Nowak Vistula Robotics jakub.nowak@vistula.pl +48 22 555 0139 Active Delete"},{"ref":"c49","component":"button","actions":["press"],"label":"Delete Jakub Nowak","row":"Jakub Nowak Vistula Robotics jakub.nowak@vistula.pl +48 22 555 0139 Active Edit"},{"ref":"c50","component":"button","actions":["press"],"label":"Edit Kenji Watanabe","row":"Kenji Watanabe Sakura Robotics kenji@sakurarobotics.jp +81 6 5550 0190 Lead Delete"},{"ref":"c51","component":"button","actions":["press"],"label":"Delete Kenji Watanabe","row":"Kenji Watanabe Sakura Robotics kenji@sakurarobotics.jp +81 6 5550 0190 Lead Edit"}],"values":{"c1 Search clients":"robot","c21 Filter by Status":"All"}}
```
End: `{"rows": "2: ['Jakub Nowak', 'Kenji Watanabe']", "range": "Showing 1–2 of 2", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–2 of 2"}`
In plain words: Read the component list, set the search value by label. The reply lists rows that left; who remains is carried in the row text of the Edit/Delete buttons. The "Showing 1–2 of 2" line is not in the bridge data.
Screenshot: shots/22-*-sdk.png

### Search with no results
**Instruction:** "Search for "zzzz" and tell me what the page shows."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e3032]
    - button "Add client" [ref=e3033]
  - searchbox "Search clients" [ref=e3029]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e3030]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e3041]
          - button "Name" [ref=e3107]
        - columnheader "Company" [ref=e3042]
          - button "Company" [ref=e310
…[trimmed, 5918 chars in full]
```
2. lookup searchbox "Search clients" in the text already returned: 1 match(es), used @e3029
3. `orca fill --element @e3029 --value zzzz --page <crm>` (425 chars)
```
Filled @e3029
Page:
  - main
    - sectionheader
      - heading "Clients" [level=1, ref=e3032]
      - button "Add client" [ref=e3033]
    - searchbox "Search clients" [ref=e3029]: zzzz
      - StaticText "zzzz"
    - StaticText "Status"
    - combobox "Status" [expanded=false, ref=e3030]: All
      - StaticText "All"
    - paragraph
      - StaticText "No clients found"
    - status
      - StaticText "No clients found"
```
4. `orca snapshot --page <crm>` (426 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e3032]
    - button "Add client" [ref=e3033]
  - searchbox "Search clients" [ref=e3029]: zzzz
    - StaticText "zzzz"
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e3030]: All
    - StaticText "All"
  - paragraph
    - StaticText "No clients found"
  - status
    - StaticText "No clients found"
```
End: `{"rows": "0: []", "empty": "No clients found", "focus": "input \"Search clients\"", "live": "No clients found"}`
In plain words: Filled the search box and re-read: "No clients found" is in the snapshot as text and as a status.

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4151 chars):
```json
[{"ref":"c18","component":"button","actions":["press"],"label":"Add client"},{"ref":"c13","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c4","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c19","component":"button","actions":["press"],"label":"Name"},{"ref":"c20","component":"button","actions":["press"],"label":"Company"},{"ref":"c21","component":"button","actions":["press"],"label":"Email"},{"ref":"c22","component":"button","actions":["press"],"label":"Phone"},{"ref":"c23","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.or
…[trimmed, 4151 chars in full]
```
2. `agent.act({"steps": [{"ref": "Search clients", "action": "setValue", "args": ["zzzz"]}]})`
Response (296 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c13","changes":[{"component":"input","label":"Search clients","key":"value","value":"zzzz"}],"gone":["c19","c20","c21","c22","c23","c28","c29","c30","c31","c32","and 16 more"]}],"appeared":[],"values":{"c13 Search clients":"zzzz","c4 Filter by Status":"All"}}
```
3. `agent.snapshot()`
Response (333 chars):
```json
[{"ref":"c18","component":"button","actions":["press"],"label":"Add client"},{"ref":"c13","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"zzzz"},{"ref":"c4","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""}]
```
End: `{"rows": "0: []", "empty": "No clients found", "live": "No clients found"} (Agent bridge drawer open)`
In plain words: The act reply and the next snapshot list the remaining controls only. The words "No clients found" are not in either, because that text is not a ui-sdk component.
Screenshot: shots/39-*-sdk.png

### Filter
**Instruction:** "Show only Inactive clients."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5815 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e433]
    - button "Add client" [ref=e434]
  - searchbox "Search clients" [ref=e430]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e431]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e442]
          - button "Name" [ref=e508]
        - columnheader "Company" [ref=e443]
          - button "Company" [ref=e509]
     
…[trimmed, 5815 chars in full]
```
2. lookup combobox "Status" in the text already returned: 1 match(es), used @e431
3. `orca click --element @e431 --page <crm>` (308 chars)
```
Clicked @e431
Page changes:
    - combobox "Status" [expanded=true, ref=e431]: All
      - StaticText "All"
    - listbox "Status" [ref=e533]
      - option "All" [selected, ref=e534]
      - option "Lead" [ref=e535]
      - option "Active" [ref=e536]
      - option "Inactive" [ref=e537]
  (2 lines removed)
```
4. lookup option "Inactive" in the text already returned: 1 match(es), used @e537
5. `orca click --element @e537 --page <crm>` (5012 chars)
```
Clicked @e537
Page:
  - main
    - sectionheader
      - heading "Clients" [level=1, ref=e433]
      - button "Add client" [ref=e434]
    - searchbox "Search clients" [ref=e430]
    - StaticText "Status"
    - combobox "Status" [expanded=false, ref=e431]: Inactive
      - StaticText "Inactive"
    - table
      - rowgroup
        - row
          - columnheader "Name" [ref=e442]
            - button "Name" [ref=e508]
          - columnheader "Company" [ref=e443]
            - button "Company" [re
…[trimmed, 5012 chars in full]
```
6. `orca snapshot --page <crm>` (4799 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e433]
    - button "Add client" [ref=e434]
  - searchbox "Search clients" [ref=e430]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e431]: Inactive
    - StaticText "Inactive"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e442]
          - button "Name" [ref=e508]
        - columnheader "Company" [ref=e443]
          - button "Company" [ref=e
…[trimmed, 4799 chars in full]
```
End: `{"rows": "8: ['Omar Farouk', 'Hana Suzuki', 'Ethan Walker']", "range": "Showing 1–8 of 8", "focus": "div \"Inactive\"", "live": "Showing 1–8 of 8"}`
In plain words: Opened the Status combobox with a click, clicked the option, re-read the page.

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4150 chars):
```json
[{"ref":"c18","component":"button","actions":["press"],"label":"Add client"},{"ref":"c9","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c16","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c19","component":"button","actions":["press"],"label":"Name"},{"ref":"c20","component":"button","actions":["press"],"label":"Company"},{"ref":"c21","component":"button","actions":["press"],"label":"Email"},{"ref":"c22","component":"button","actions":["press"],"label":"Phone"},{"ref":"c23","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.or
…[trimmed, 4150 chars in full]
```
2. `agent.act({"steps": [{"ref": "Filter by Status", "action": "setValue", "args": ["Inactive"]}]})`
Response (2407 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c16","changes":[{"component":"select","label":"Filter by Status","key":"value","value":"Inactive"}],"gone":["c28","c29","c30","c31","c32","c33","c34","c35","c38","c39","and 6 more"]}],"appeared":[{"ref":"c52","component":"button","actions":["press"],"label":"Edit Ethan Walker","row":"Ethan Walker Redwood Capital ethan.walker@redwoodcap.com +1 650 555 0133 Inactive Delete"},{"ref":"c53","component":"button","actions":["press"],"label":"Delete Ethan Walker","row":"Ethan Walker Redwood Capital ethan.walker@redwoodcap.com +1 650 555 0133 Inactiv"},{"ref":"c54","component":"button","actions":["press"],"label":"Edit Emma Johansson","row":"Emma Johansson Fjord Outdoor emma@fjordoutdoor.se +46 8 555 012 34 Inactive Delete"},{"ref":"c55","component":"button","actions":["press"],"label":"Delete Emma Johansson","row":"Emma Johansson Fjord Outdoor emma@fjordoutdoor.se +46 8 555 012 34 Inactive Edit"},{"ref":"c56","component":"button","actions":["press"],"label":"Edit Ravi Shankar","row":"Ravi Shankar Indigo Freight ravi@indigofreight.in +91 44 5550 4410 Inactive Delete"},{"ref":"c57","component":"button","actions":["press"],"label":"Delete Ravi Shankar","row":"Ravi Shankar Indigo Freight ravi@indigofreight.in +91 44 5550 4410 Inactive Edit"},{"ref":"c58","component":"button","actions":["press"],"label":"Edit Lucía Fernández","row":"Lucía Fernández Pampa Wines lucia@pampawines.ar +54 11 5550 0144 Inactive Delete"},{"ref":"c59","component":"button","act
…[trimmed, 2407 chars in full]
```
End: `{"rows": "8: ['Omar Farouk', 'Hana Suzuki', 'Ethan Walker']", "range": "Showing 1–8 of 8", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–8 of 8"}`
In plain words: One setValue on "Filter by Status"; no menu opened by clicking.
Screenshot: shots/23-*-sdk.png

### Sort
**Instruction:** "Sort the list by name."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5815 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e606]
    - button "Add client" [ref=e607]
  - searchbox "Search clients" [ref=e603]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e604]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e615]
          - button "Name" [ref=e681]
        - columnheader "Company" [ref=e616]
          - button "Company" [ref=e682]
     
…[trimmed, 5815 chars in full]
```
2. lookup button "Name" in the text already returned: 1 match(es), used @e681
3. `orca click --element @e681 --page <crm>` (6169 chars)
```
Clicked @e681
Page:
  - main
    - sectionheader
      - heading "Clients" [level=1, ref=e606]
      - button "Add client" [ref=e607]
    - searchbox "Search clients" [ref=e603]
    - StaticText "Status"
    - combobox "Status" [expanded=false, ref=e604]: All
      - StaticText "All"
    - table
      - rowgroup
        - row
          - columnheader "Name" [ref=e615]
            - button "Name" [ref=e681]
          - columnheader "Company" [ref=e616]
            - button "Company" [ref=e682]
  
…[trimmed, 6169 chars in full]
```
4. `orca snapshot --page <crm>` (5894 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e606]
    - button "Add client" [ref=e607]
  - searchbox "Search clients" [ref=e603]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e604]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e615]
          - button "Name" [ref=e681]
        - columnheader "Company" [ref=e616]
          - button "Company" [ref=e682]
     
…[trimmed, 5894 chars in full]
```
End: `{"rows": "10: ['Aisha Bello', 'Amara Okafor', 'Ana Silva']", "range": "Showing 1–10 of 41", "focus": "button \"Name↑\"", "live": "Showing 1–10 of 41"}`
In plain words: Clicked the Name header button and re-read. The snapshot shows the new order but no sorted marker.

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4146 chars):
```json
[{"ref":"c2","component":"button","actions":["press"],"label":"Add client"},{"ref":"c16","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c24","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c3","component":"button","actions":["press"],"label":"Name"},{"ref":"c4","component":"button","actions":["press"],"label":"Company"},{"ref":"c5","component":"button","actions":["press"],"label":"Email"},{"ref":"c6","component":"button","actions":["press"],"label":"Phone"},{"ref":"c7","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.ortiz@b
…[trimmed, 4146 chars in full]
```
2. `agent.act({"steps": [{"ref": "Name", "action": "press"}]})`
Response (2974 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c3","result":"Pressed \"Name\".","gone":["c30","c31","c34","c35","c36","c37","c38","c39","c40","c41","and 6 more"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Aisha Bello","row":"Aisha Bello Savanna Retail aisha@savannaretail.ke +254 20 555 0106 Lead Delete"},{"ref":"c49","component":"button","actions":["press"],"label":"Delete Aisha Bello","row":"Aisha Bello Savanna Retail aisha@savannaretail.ke +254 20 555 0106 Lead Edit"},{"ref":"c50","component":"button","actions":["press"],"label":"Edit Amara Okafor","row":"Amara Okafor Lagoon Fintech amara@lagoonfintech.ng +234 1 555 0185 Lead Delete"},{"ref":"c51","component":"button","actions":["press"],"label":"Delete Amara Okafor","row":"Amara Okafor Lagoon Fintech amara@lagoonfintech.ng +234 1 555 0185 Lead Edit"},{"ref":"c52","component":"button","actions":["press"],"label":"Edit Ana Silva","row":"Ana Silva Oceano Seafood ana.silva@oceano.pt +351 21 555 0148 Lead Delete"},{"ref":"c53","component":"button","actions":["press"],"label":"Delete Ana Silva","row":"Ana Silva Oceano Seafood ana.silva@oceano.pt +351 21 555 0148 Lead Edit"},{"ref":"c54","component":"button","actions":["press"],"label":"Edit Arjun Mehta","row":"Arjun Mehta Copperleaf Software arjun@copperleaf.dev +91 22 5550 9921 Active Delete"},{"ref":"c55","component":"button","actions":["press"],"label":"Delete Arjun Mehta","row":"Arjun Mehta Copperleaf Software arjun@copperleaf.dev +91 22 5550 992
…[trimmed, 2974 chars in full]
```
End: `{"rows": "10: ['Aisha Bello', 'Amara Okafor', 'Ana Silva']", "range": "Showing 1–10 of 41", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–10 of 41"}`
In plain words: Pressed "Name". The reply shows rows replaced; it states no sort direction.
Screenshot: shots/24-*-sdk.png

### Page
**Instruction:** "Go to page 3."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5815 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e794]
    - button "Add client" [ref=e795]
  - searchbox "Search clients" [ref=e791]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e792]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e803]
          - button "Name" [ref=e869]
        - columnheader "Company" [ref=e804]
          - button "Company" [ref=e870]
     
…[trimmed, 5815 chars in full]
```
2. lookup button "Page 3" in the text already returned: 1 match(es), used @e800
3. `orca click --element @e800 --page <crm>` (6233 chars)
```
Clicked @e800
Page:
  - main
    - sectionheader
      - heading "Clients" [level=1, ref=e794]
      - button "Add client" [ref=e795]
    - searchbox "Search clients" [ref=e791]
    - StaticText "Status"
    - combobox "Status" [expanded=false, ref=e792]: All
      - StaticText "All"
    - table
      - rowgroup
        - row
          - columnheader "Name" [ref=e803]
            - button "Name" [ref=e869]
          - columnheader "Company" [ref=e804]
            - button "Company" [ref=e870]
  
…[trimmed, 6233 chars in full]
```
4. `orca snapshot --page <crm>` (5958 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e794]
    - button "Add client" [ref=e795]
  - searchbox "Search clients" [ref=e791]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e792]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e803]
          - button "Name" [ref=e869]
        - columnheader "Company" [ref=e804]
          - button "Company" [ref=e870]
     
…[trimmed, 5958 chars in full]
```
End: `{"rows": "10: ['Kwame Asante', 'Olivia Brown', 'Ravi Shankar']", "range": "Showing 21–30 of 41", "focus": "button \"Page 3\"", "live": "Showing 21–30 of 41"}`
In plain words: Clicked the button named "Page 3" and re-read.

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4151 chars):
```json
[{"ref":"c15","component":"button","actions":["press"],"label":"Add client"},{"ref":"c6","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c11","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c16","component":"button","actions":["press"],"label":"Name"},{"ref":"c17","component":"button","actions":["press"],"label":"Company"},{"ref":"c18","component":"button","actions":["press"],"label":"Email"},{"ref":"c19","component":"button","actions":["press"],"label":"Phone"},{"ref":"c20","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.or
…[trimmed, 4151 chars in full]
```
2. `agent.act({"steps": [{"ref": "Pagination", "action": "setPage", "args": [3]}]})`
Response (3770 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c26","changes":[{"component":"pagination","label":"Pagination","key":"page","value":3}],"gone":["c28","c29","c30","c31","c32","c33","c34","c35","c36","c37","and 10 more"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Kwame Asante","row":"Kwame Asante Baobab Health kwame.asante@baobabhealth.org +233 24 555 0166 Lead Delete"},{"ref":"c49","component":"button","actions":["press"],"label":"Delete Kwame Asante","row":"Kwame Asante Baobab Health kwame.asante@baobabhealth.org +233 24 555 0166 Lead E"},{"ref":"c50","component":"button","actions":["press"],"label":"Edit Olivia Brown","row":"Olivia Brown Maple Street Bakery olivia@maplestreet.ca +1 604 555 0108 Active Delete"},{"ref":"c51","component":"button","actions":["press"],"label":"Delete Olivia Brown","row":"Olivia Brown Maple Street Bakery olivia@maplestreet.ca +1 604 555 0108 Active Ed"},{"ref":"c52","component":"button","actions":["press"],"label":"Edit Ravi Shankar","row":"Ravi Shankar Indigo Freight ravi@indigofreight.in +91 44 5550 4410 Inactive Delete"},{"ref":"c53","component":"button","actions":["press"],"label":"Delete Ravi Shankar","row":"Ravi Shankar Indigo Freight ravi@indigofreight.in +91 44 5550 4410 Inactive Edit"},{"ref":"c54","component":"button","actions":["press"],"label":"Edit Zara Ahmed","row":"Zara Ahmed Crescent Interiors zara@crescentinteriors.pk +92 42 3555 0123 Lead Delete"},{"ref":"c55","component":"button","actions":["press"],"
…[trimmed, 3770 chars in full]
```
End: `{"rows": "10: ['Kwame Asante', 'Olivia Brown', 'Ravi Shankar']", "range": "Showing 21–30 of 41", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 21–30 of 41"}`
In plain words: Called setPage(3) on the Pagination component; the reply confirms page 3.
Screenshot: shots/25-*-sdk.png

### Add
**Instruction:** "Add a client named Agent Added, email agent@x.io, status Active."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5897 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e982]
    - button "Add client" [ref=e983]
  - searchbox "Search clients" [ref=e979]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e980]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e991]
          - button "Name" [ref=e1057]
        - columnheader "Company" [ref=e992]
          - button "Company" [ref=e1058]
   
…[trimmed, 5897 chars in full]
```
2. lookup button "Add client" in the text already returned: 1 match(es), used @e983
3. `orca click --element @e983 --page <crm>` (660 chars)
```
Clicked @e983
Page:
  - dialog "Add client"
    - form
      - heading "Add client" [level=2, ref=e1082]
      - LabelText
        - StaticText "Name *"
        - textbox "Name *" [required, ref=e1086]
      - LabelText
        - StaticText "Company"
        - textbox "Company" [ref=e1087]
      - LabelText
        - StaticText "Email *"
        - textbox "Email *" [required, ref=e1088]
      - LabelText
        - StaticText "Phone"
        - textbox "Phone" [ref=e1089]
      - StaticText "Statu
…[trimmed, 660 chars in full]
```
4. lookup textbox "Name *" in the text already returned: 1 match(es), used @e1086
5. `orca fill --element @e1086 --value 'Agent Added' --page <crm>` (145 chars)
```
Filled @e1086
Page changes:
        - textbox "Name *" [required, ref=e1086]: Agent Added
          - StaticText "Agent Added"
  (1 line removed)
```
6. lookup textbox "Email *" in the text already returned: 1 match(es), used @e1088
7. `orca fill --element @e1088 --value agent@x.io --page <crm>` (144 chars)
```
Filled @e1088
Page changes:
        - textbox "Email *" [required, ref=e1088]: agent@x.io
          - StaticText "agent@x.io"
  (1 line removed)
```
8. lookup combobox "Status" in the text already returned: 1 match(es), used @e1083
9. `orca click --element @e1083 --page <crm>` (919 chars)
```
Clicked @e1083
Page:
  - dialog "Add client"
    - form
      - heading "Add client" [level=2, ref=e1082]
      - LabelText
        - StaticText "Name *"
        - textbox "Name *" [required, ref=e1086]: Agent Added
          - StaticText "Agent Added"
      - LabelText
        - StaticText "Company"
        - textbox "Company" [ref=e1087]
      - LabelText
        - StaticText "Email *"
        - textbox "Email *" [required, ref=e1088]: agent@x.io
          - StaticText "agent@x.io"
      - Lab
…[trimmed, 919 chars in full]
```
10. lookup option "Active" in the text already returned: 1 match(es), used @e1092
11. `orca click --element @e1092 --page <crm>` (140 chars)
```
Clicked @e1092
Page changes:
      - combobox "Status" [expanded=false, ref=e1083]: Active
        - StaticText "Active"
  (6 lines removed)
```
12. lookup button "Save" in the text already returned: 1 match(es), used @e1085
13. `orca click --element @e1085 --page <crm>` (6137 chars)
```
Clicked @e1085
Page:
  - main
    - sectionheader
      - heading "Clients" [level=1, ref=e982]
      - button "Add client" [ref=e983]
    - searchbox "Search clients" [ref=e979]
    - StaticText "Status"
    - combobox "Status" [expanded=false, ref=e980]: All
      - StaticText "All"
    - table
      - rowgroup
        - row
          - columnheader "Name" [ref=e991]
            - button "Name" [ref=e1057]
          - columnheader "Company" [ref=e992]
            - button "Company" [ref=e1058]
…[trimmed, 6137 chars in full]
```
14. `orca snapshot --page <crm>` (5861 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e982]
    - button "Add client" [ref=e983]
  - searchbox "Search clients" [ref=e979]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e980]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e991]
          - button "Name" [ref=e1057]
        - columnheader "Company" [ref=e992]
          - button "Company" [ref=e1058]
   
…[trimmed, 5861 chars in full]
```
End: `{"rows": "10: ['Agent Added', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Agent Added\"", "live": "Showing 1–10 of 42"}`
In plain words: Button, two fills, open the status menu, click the option, Save: one command each, with element lookups in between.

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4146 chars):
```json
[{"ref":"c1","component":"button","actions":["press"],"label":"Add client"},{"ref":"c16","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c14","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c2","component":"button","actions":["press"],"label":"Name"},{"ref":"c3","component":"button","actions":["press"],"label":"Company"},{"ref":"c4","component":"button","actions":["press"],"label":"Email"},{"ref":"c5","component":"button","actions":["press"],"label":"Phone"},{"ref":"c6","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.ortiz@b
…[trimmed, 4146 chars in full]
```
2. `agent.act({"steps": [{"ref": "Add client", "action": "press"}, {"ref": "Name *", "action": "setValue", "args": ["Agent Added"]}, {"ref": "Email *", "action": "setValue", "args": ["agent@x.io"]}, {"ref": "Status", "action": "setValue", "args": ["Active"]}, {"ref": "Save", "action": "press"}]})`
Response (1706 chars):
```json
{"ok":false,"error":{"step":3,"message":"\"Status\" names 3 components: c14 Filter by Status, c6 Status, c15 Status. Use a ref. A page tells them apart with a word in one label the other lacks, like a verb or the row's name. The steps before this one stay done. Send it again with the step after it, 2 steps in one call."},"steps":[{"step":0,"ref":"c1","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true}]},{"step":1,"ref":"c17","changes":[{"component":"input","label":"Name *","key":"value","value":"Agent Added"}]},{"step":2,"ref":"c19","changes":[{"component":"input","label":"Email *","key":"value","value":"agent@x.io"}]}],"appeared":[{"ref":"c21","component":"dialog","actions":["setOpen","press"],"label":"Add client","open":true,"text":["Add client","Name * Company Email * Phone Status"],"buttons":["Lead","Cancel","Save"]},{"ref":"c17","component":"input","actions":["setValue","clear"],"label":"Name *","value":"Agent Added","required":true},{"ref":"c18","component":"input","actions":["setValue","clear"],"label":"Company","value":""},{"ref":"c19","component":"input","actions":["setValue","clear"],"label":"Email *","value":"agent@x.io","required":true},{"ref":"c20","component":"input","actions":["setValue","clear"],"label":"Phone","value":""},{"ref":"c15","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Status","open":false,"value":"Lead","query":""},{"ref":"c7","component":"button","
…[trimmed, 1706 chars in full]
```
3. `agent.act({"steps": [{"ref": "c15", "action": "setValue", "args": ["Active"]}, {"ref": "Save", "action": "press"}]})`
Response (1004 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c15","changes":[{"component":"select","label":"Status","key":"value","value":"Active"}]},{"step":1,"ref":"c7","result":"Pressed \"Save\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":false}],"gone":["c46 Edit Hana Suzuki, Hana Suzuki Kumo Systems hana.suzuki@kumo.jp +81 3 5550 0147 Inactive Delete","c47 Delete Hana Suzuki, Hana Suzuki Kumo Systems hana.suzuki@kumo.jp +81 3 5550 0147 Inactive Edit","c21 Add client","c17 Name *","c18 Company","c19 Email *","c20 Phone","c15 Status","c7 Save"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Agent Added","row":"Agent Added agent@x.io Active Delete"},{"ref":"c49","component":"button","actions":["press"],"label":"Delete Agent Added","row":"Agent Added agent@x.io Active Edit"}],"values":{"c16 Search clients":"","c14 Filter by Status":"All","c17 Name *":"Agent Added","c18 Company":"","c19 Email *":"agent@x.io","c20 Phone":"","c15 Status":"Active"}}
```
End: `{"rows": "10: ['Agent Added', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Agent bridge"], "focus": "button \"Edit Agent Added\"", "live": "Showing 1–10 of 42"}`
In plain words: One batched act, which stopped at "Status" because three controls carry that word (filter, column button, form field). Earlier steps stayed done; a second act with the ref finished the job.
Screenshot: shots/26-*-sdk.png

### Edit
**Instruction:** "Change the company of Agent Added to Bridge Co."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5874 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e1182]
    - button "Add client" [ref=e1183]
  - searchbox "Search clients" [ref=e1179]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e1180]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e1191]
          - button "Name" [ref=e1257]
        - columnheader "Company" [ref=e1192]
          - button "Company" [ref=e125
…[trimmed, 5874 chars in full]
```
2. lookup button "Edit Agent Added" in the text already returned: 1 match(es), used @e1262
3. `orca click --element @e1262 --page <crm>` (765 chars)
```
Clicked @e1262
Page:
  - dialog "Edit client"
    - form
      - heading "Edit client" [level=2, ref=e1282]
      - LabelText
        - StaticText "Name *"
        - textbox "Name *" [required, ref=e1286]: Agent Added
          - StaticText "Agent Added"
      - LabelText
        - StaticText "Company"
        - textbox "Company" [ref=e1287]
      - LabelText
        - StaticText "Email *"
        - textbox "Email *" [required, ref=e1288]: agent@x.io
          - StaticText "agent@x.io"
      - L
…[trimmed, 765 chars in full]
```
4. lookup textbox "Company" in the text already returned: 1 match(es), used @e1287
5. `orca fill --element @e1287 --value 'Bridge Co' --page <crm>` (132 chars)
```
Filled @e1287
Page changes:
        - textbox "Company" [ref=e1287]: Bridge Co
          - StaticText "Bridge Co"
  (1 line removed)
```
6. lookup button "Save" in the text already returned: 1 match(es), used @e1285
7. `orca click --element @e1285 --page <crm>` (6162 chars)
```
Clicked @e1285
Page:
  - main
    - sectionheader
      - heading "Clients" [level=1, ref=e1182]
      - button "Add client" [ref=e1183]
    - searchbox "Search clients" [ref=e1179]
    - StaticText "Status"
    - combobox "Status" [expanded=false, ref=e1180]: All
      - StaticText "All"
    - table
      - rowgroup
        - row
          - columnheader "Name" [ref=e1191]
            - button "Name" [ref=e1257]
          - columnheader "Company" [ref=e1192]
            - button "Company" [ref=
…[trimmed, 6162 chars in full]
```
8. `orca snapshot --page <crm>` (5886 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e1182]
    - button "Add client" [ref=e1183]
  - searchbox "Search clients" [ref=e1179]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e1180]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e1191]
          - button "Name" [ref=e1257]
        - columnheader "Company" [ref=e1192]
          - button "Company" [ref=e125
…[trimmed, 5886 chars in full]
```
End: `{"rows": "10: ['Agent Added', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "focus": "button \"Edit Agent Added\"", "live": "Showing 1–10 of 42"}`
In plain words: Clicked "Edit Agent Added", filled Company, clicked Save, re-read.

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4072 chars):
```json
[{"ref":"c11","component":"button","actions":["press"],"label":"Add client"},{"ref":"c20","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c26","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c12","component":"button","actions":["press"],"label":"Name"},{"ref":"c13","component":"button","actions":["press"],"label":"Company"},{"ref":"c14","component":"button","actions":["press"],"label":"Email"},{"ref":"c15","component":"button","actions":["press"],"label":"Phone"},{"ref":"c16","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Agent Added","row":"Agent Added agent@x.io Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Agent Added","row":"Agent Added agent@x.io Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{"ref":"c33","compo
…[trimmed, 4072 chars in full]
```
2. `agent.act({"steps": [{"ref": "Edit Agent Added", "action": "press"}, {"ref": "Company", "action": "setValue", "args": ["Bridge Co"]}, {"ref": "Save", "action": "press"}]})`
Response (1315 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c28","result":"Pressed \"Edit\".","changes":[{"component":"dialog","label":"Edit client","key":"open","value":true},{"component":"input","label":"Name *","key":"value","value":"Agent Added"},{"component":"input","label":"Email *","key":"value","value":"agent@x.io"},{"component":"select","label":"Status","key":"value","value":"Active"}]},{"step":1,"ref":"c22","changes":[{"component":"input","label":"Company","key":"value","value":"Bridge Co"}]},{"step":2,"ref":"c17","result":"Pressed \"Save\".","changes":[{"component":"dialog","label":"Edit client","key":"open","value":false}],"gone":["c28 Edit Agent Added, Agent Added agent@x.io Active Delete","c29 Delete Agent Added, Agent Added agent@x.io Active Edit","c9 Edit client","c21 Name *","c22 Company","c23 Email *","c24 Phone","c27 Status","c17 Save"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Agent Added","row":"Agent Added Bridge Co agent@x.io Active Delete"},{"ref":"c49","component":"button","actions":["press"],"label":"Delete Agent Added","row":"Agent Added Bridge Co agent@x.io Active Edit"}],"values":{"c20 Search clients":"","c26 Filter by Status":"All","c21 Name *":"Agent Added","c22 Company":"Bridge Co","c23 Email *":"agent@x.io","c24 Phone":"","c27 Status":"Active"}}
```
End: `{"rows": "10: ['Agent Added', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Agent bridge"], "focus": "button \"Edit Agent Added\"", "live": "Showing 1–10 of 42"}`
In plain words: Three steps in one act.
Screenshot: shots/27-*-sdk.png

### Invalid email (error)
**Instruction:** "Add a client named Bad with email nope."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5886 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e1378]
    - button "Add client" [ref=e1379]
  - searchbox "Search clients" [ref=e1375]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e1376]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e1387]
          - button "Name" [ref=e1453]
        - columnheader "Company" [ref=e1388]
          - button "Company" [ref=e145
…[trimmed, 5886 chars in full]
```
2. lookup button "Add client" in the text already returned: 1 match(es), used @e1379
3. `orca click --element @e1379 --page <crm>` (661 chars)
```
Clicked @e1379
Page:
  - dialog "Add client"
    - form
      - heading "Add client" [level=2, ref=e1478]
      - LabelText
        - StaticText "Name *"
        - textbox "Name *" [required, ref=e1482]
      - LabelText
        - StaticText "Company"
        - textbox "Company" [ref=e1483]
      - LabelText
        - StaticText "Email *"
        - textbox "Email *" [required, ref=e1484]
      - LabelText
        - StaticText "Phone"
        - textbox "Phone" [ref=e1485]
      - StaticText "Stat
…[trimmed, 661 chars in full]
```
4. lookup textbox "Name *" in the text already returned: 1 match(es), used @e1482
5. `orca fill --element @e1482 --value Bad --page <crm>` (129 chars)
```
Filled @e1482
Page changes:
        - textbox "Name *" [required, ref=e1482]: Bad
          - StaticText "Bad"
  (1 line removed)
```
6. lookup textbox "Email *" in the text already returned: 1 match(es), used @e1484
7. `orca fill --element @e1484 --value nope --page <crm>` (132 chars)
```
Filled @e1484
Page changes:
        - textbox "Email *" [required, ref=e1484]: nope
          - StaticText "nope"
  (1 line removed)
```
8. lookup button "Save" in the text already returned: 1 match(es), used @e1481
9. `orca click --element @e1481 --page <crm>` (92 chars)
```
Clicked @e1481
Page changes:
      - StaticText "Enter a valid email, like name@company.com"
```
10. `orca snapshot --page <crm>` (775 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- dialog "Add client"
  - form
    - heading "Add client" [level=2, ref=e1478]
    - LabelText
      - StaticText "Name *"
      - textbox "Name *" [required, ref=e1482]: Bad
        - StaticText "Bad"
    - LabelText
      - StaticText "Company"
      - textbox "Company" [ref=e1483]
    - LabelText
      - StaticText "Email *"
      - textbox "Email *" [required, ref=e1484]: nope
        - StaticText "nope"
    - StaticText "Enter a valid email, li
…[trimmed, 775 chars in full]
```
End: `{"rows": "10: ['Agent Added', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Add client"], "errors": ["Enter a valid email, like name@company.com"], "focus": "input \"email\"", "live": "Showing 1–10 of 42"}`
In plain words: After Save the dialog stays open; the next snapshot contains the error text.

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4090 chars):
```json
[{"ref":"c17","component":"button","actions":["press"],"label":"Add client"},{"ref":"c1","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c6","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c18","component":"button","actions":["press"],"label":"Name"},{"ref":"c19","component":"button","actions":["press"],"label":"Company"},{"ref":"c20","component":"button","actions":["press"],"label":"Email"},{"ref":"c21","component":"button","actions":["press"],"label":"Phone"},{"ref":"c22","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Agent Added","row":"Agent Added Bridge Co agent@x.io Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Agent Added","row":"Agent Added Bridge Co agent@x.io Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{
…[trimmed, 4090 chars in full]
```
2. `agent.act({"steps": [{"ref": "Add client", "action": "press"}, {"ref": "Name *", "action": "setValue", "args": ["Bad"]}, {"ref": "Email *", "action": "setValue", "args": ["nope"]}, {"ref": "Save", "action": "press"}]})`
Response (1626 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c17","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true}]},{"step":1,"ref":"c2","changes":[{"component":"input","label":"Name *","key":"value","value":"Bad"}]},{"step":2,"ref":"c4","changes":[{"component":"input","label":"Email *","key":"value","value":"nope"}]},{"step":3,"ref":"c23","result":"Pressed \"Save\"."}],"appeared":[{"ref":"c26","component":"dialog","actions":["setOpen","press"],"label":"Add client","open":true,"text":["Add client","Name * Company Email * Enter a valid email, like name@company.com Phone Status"],"buttons":["Lead","Cancel","Save"]},{"ref":"c2","component":"input","actions":["setValue","clear"],"label":"Name *","value":"Bad","required":true},{"ref":"c3","component":"input","actions":["setValue","clear"],"label":"Company","value":""},{"ref":"c10","component":"field","actions":[],"label":"Email *","required":true,"errors":["Enter a valid email, like name@company.com"],"text":["Enter a valid email, like name@company.com"]},{"ref":"c4","component":"input","actions":["setValue","clear"],"label":"Email *","value":"nope","required":true},{"ref":"c5","component":"input","actions":["setValue","clear"],"label":"Phone","value":""},{"ref":"c7","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Status","open":false,"value":"Lead","query":""},{"ref":"c23","component":"button","actions":["press"],"label":"Save"}],"values":{"c1 Search cl
…[trimmed, 1626 chars in full]
```
End: `{"rows": "10: ['Agent Added', 'Ayesha Khan', 'Jonas Berg']", "range": "Showing 1–10 of 42", "dialog": ["Add client", "Agent bridge"], "errors": ["Enter a valid email, like name@company.com"], "focus": "input \"email\"", "live": "Showing 1–10 of 42"}`
In plain words: The act returns ok:true for pressing Save. The refusal shows only in "appeared": a field entry with the error. ok does not mean the record was saved.
Screenshot: shots/28-*-sdk.png

### Delete
**Instruction:** "Delete the client Agent Added."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5886 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e1592]
    - button "Add client" [ref=e1593]
  - searchbox "Search clients" [ref=e1589]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e1590]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e1601]
          - button "Name" [ref=e1667]
        - columnheader "Company" [ref=e1602]
          - button "Company" [ref=e166
…[trimmed, 5886 chars in full]
```
2. lookup button "Delete Agent Added" in the text already returned: 1 match(es), used @e1673
3. `orca click --element @e1673 --page <crm>` (277 chars)
```
Clicked @e1673
Page:
  - dialog "Delete client?"
    - form
      - heading "Delete client?" [level=2, ref=e1692]
      - paragraph
        - StaticText "Agent Added will be removed. This can't be undone."
      - button "Cancel" [ref=e1693]
      - button "Delete" [ref=e1694]
```
4. lookup button "Delete" in the text already returned: 1 match(es), used @e1694
5. `orca click --element @e1694 --page <crm>` (6194 chars)
```
Clicked @e1694
Page:
  - main
    - sectionheader
      - heading "Clients" [level=1, ref=e1592]
      - button "Add client" [ref=e1593]
    - searchbox "Search clients" [ref=e1589]
    - StaticText "Status"
    - combobox "Status" [expanded=false, ref=e1590]: All
      - StaticText "All"
    - table
      - rowgroup
        - row
          - columnheader "Name" [ref=e1601]
            - button "Name" [ref=e1667]
          - columnheader "Company" [ref=e1602]
            - button "Company" [ref=
…[trimmed, 6194 chars in full]
```
6. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e1592]
    - button "Add client" [ref=e1593]
  - searchbox "Search clients" [ref=e1589]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e1590]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e1601]
          - button "Name" [ref=e1667]
        - columnheader "Company" [ref=e1602]
          - button "Company" [ref=e166
…[trimmed, 5918 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "button \"Edit Ayesha Khan\"", "live": "Showing 1–10 of 41"}`
In plain words: Two clicks (row Delete, then the dialog Delete). Nobody was asked.

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4090 chars):
```json
[{"ref":"c19","component":"button","actions":["press"],"label":"Add client"},{"ref":"c6","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c11","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c20","component":"button","actions":["press"],"label":"Name"},{"ref":"c21","component":"button","actions":["press"],"label":"Company"},{"ref":"c22","component":"button","actions":["press"],"label":"Email"},{"ref":"c23","component":"button","actions":["press"],"label":"Phone"},{"ref":"c24","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Agent Added","row":"Agent Added Bridge Co agent@x.io Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Agent Added","row":"Agent Added Bridge Co agent@x.io Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},
…[trimmed, 4090 chars in full]
```
2. `agent.act({"steps": [{"ref": "Delete Agent Added", "action": "press"}, {"ref": "Delete client?", "action": "press", "args": ["Delete"]}]})`
Response (912 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c29","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]},{"step":1,"ref":"c4","result":"Pressed \"Delete\". c4 is closed now.","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":false}],"gone":["c28 Edit Agent Added, Agent Added Bridge Co agent@x.io Active Delete","c29 Delete Agent Added, Agent Added Bridge Co agent@x.io Active Edit","c4 Delete client?"]}],"appeared":[{"ref":"c66","component":"button","actions":["press"],"label":"Edit Hana Suzuki","row":"Hana Suzuki Kumo Systems hana.suzuki@kumo.jp +81 3 5550 0147 Inactive Delete"},{"ref":"c67","component":"button","actions":["press"],"label":"Delete Hana Suzuki","row":"Hana Suzuki Kumo Systems hana.suzuki@kumo.jp +81 3 5550 0147 Inactive Edit"}],"values":{"c6 Search clients":"","c11 Filter by Status":"All"}}
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Agent bridge"], "focus": "button \"Edit Ayesha Khan\"", "live": "Showing 1–10 of 41"}`
In plain words: One act with two steps. It waited while the page asked the person "Allow the assistant?"; the person clicked Allow, then it returned.
Screenshot: shots/29-*-sdk.png

### Delete refused by the person (error)
**Instruction:** "Delete Mei Chen (the person will say no)."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e2195]
    - button "Add client" [ref=e2196]
  - searchbox "Search clients" [ref=e2192]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e2193]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e2204]
          - button "Name" [ref=e2270]
        - columnheader "Company" [ref=e2205]
          - button "Company" [ref=e227
…[trimmed, 5918 chars in full]
```
2. lookup button "Delete Mei Chen" in the text already returned: 1 match(es), used @e2282
3. `orca click --element @e2282 --page <crm>` (274 chars)
```
Clicked @e2282
Page:
  - dialog "Delete client?"
    - form
      - heading "Delete client?" [level=2, ref=e2295]
      - paragraph
        - StaticText "Mei Chen will be removed. This can't be undone."
      - button "Cancel" [ref=e2296]
      - button "Delete" [ref=e2297]
```
4. lookup button "Cancel" in the text already returned: 1 match(es), used @e2296
5. `orca click --element @e2296 --page <crm>` (6194 chars)
```
Clicked @e2296
Page:
  - main
    - sectionheader
      - heading "Clients" [level=1, ref=e2195]
      - button "Add client" [ref=e2196]
    - searchbox "Search clients" [ref=e2192]
    - StaticText "Status"
    - combobox "Status" [expanded=false, ref=e2193]: All
      - StaticText "All"
    - table
      - rowgroup
        - row
          - columnheader "Name" [ref=e2204]
            - button "Name" [ref=e2270]
          - columnheader "Company" [ref=e2205]
            - button "Company" [ref=
…[trimmed, 6194 chars in full]
```
6. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e2195]
    - button "Add client" [ref=e2196]
  - searchbox "Search clients" [ref=e2192]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e2193]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e2204]
          - button "Name" [ref=e2270]
        - columnheader "Company" [ref=e2205]
          - button "Company" [ref=e227
…[trimmed, 5918 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "button \"Delete Mei Chen\"", "live": "Showing 1–10 of 41"}`
In plain words: crm.html has nothing that asks a person, so the closest run is the agent pressing Cancel itself.

#### sdkcrm.html (agent bridge)
Run: refused delete (person says Not now)
1. `agent.act({"steps": [{"ref": "Delete Mei Chen", "action": "press"}, {"ref": "Delete client?", "action": "press", "args": ["Delete"]}]})`
Response (601 chars):
```json
{"ok":false,"error":{"step":1,"message":"The person said no to \"Deletes Mei Chen from the client list for good\". The steps before this one stay done."},"steps":[{"step":0,"ref":"c35","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c25","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Mei Chen will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c13 Search clients":"","c11 Filter by Status":"All"}}
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Delete client?", "Agent bridge"], "focus": "button \"Cancel\"", "live": "Showing 1–10 of 41"}`
Run: delete in two separate act calls
2. `agent.act({"steps": [{"ref": "Delete Mei Chen", "action": "press"}]})`
Response (457 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c35","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c23","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Mei Chen will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c6 Search clients":"","c25 Filter by Status":"All"}}
```
3. `agent.act({"steps": [{"ref": "Delete client?", "action": "press", "args": ["Delete"]}]})`
Response (205 chars):
```json
{"ok":false,"error":{"step":0,"message":"The person said no to \"Deletes Mei Chen from the client list for good\"."},"steps":[],"appeared":[],"values":{"c6 Search clients":"","c25 Filter by Status":"All"}}
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Delete client?", "Agent bridge"], "focus": "button \"Cancel\"", "live": "Showing 1–10 of 41"}`
In plain words: The act fails with "The person said no to …" and the client stays. In both the one-call and two-call forms the app's own "Delete client?" dialog is left open afterwards.
Screenshot: shots/35-*-sdk.png

### Bad ref (error)
**Instruction:** "Press an element that does not exist."

#### crm.html (browser tools)
Steps and what came back:
1. `orca click --element @e999999 --page <crm>` (20 chars)
```
Unknown ref: e999999
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}`
In plain words: The error is the short line "Unknown ref".

#### sdkcrm.html (agent bridge)
1. `agent.act({"steps": [{"ref": "c999999", "action": "press"}]})`
Response (1068 chars):
```json
{"ok":false,"error":{"step":0,"message":"No component \"c999999\" on the page. Its labels: Add client, Search clients, Filter by Status, Name, Company, Email, Phone, Status, Edit Ayesha Khan, Delete Ayesha Khan, Edit Jonas Berg, Delete Jonas Berg, Edit Daniel Ortiz, Delete Daniel Ortiz, Edit Mei Chen, Delete Mei Chen, Edit Omar Farouk, Delete Omar Farouk, Edit Sofia Rossi, Delete Sofia Rossi, Edit Liam O'Brien, Delete Liam O'Brien, Edit Priya Nair, Delete Priya Nair, Edit Lucas Martin, Delete Lucas Martin, Edit Hana Suzuki, Delete Hana Suzuki, Pagination. Behind what is closed: page 2: Edit Mateo García, Delete Mateo García, Edit Grace Mensah, Delete Grace Mensah, Edit Noah Fischer, Delete Noah Fischer, Edit Fatima Zahra, Delete Fatima Zahra and 12 more. page 3: Edit Kwame Asante, Delete Kwame Asante, Edit Olivia Brown, Delete Olivia Brown, Edit Ravi Shankar, Delete Ravi Shankar, Edit Zara Ahmed, Delete Zara Ahmed and 12 more. 2 more pages hold more of the same."},"steps":[],"appeared":[],"values":{"c16 Search clients":"","c25 Filter by Status":"All"}}
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–10 of 41"}`
In plain words: The error names the missing ref and lists the labels that do exist, including rows on other pages.
Screenshot: shots/33-*-sdk.png

### Ambiguous label (error)
**Instruction:** "With the Add form open, set Status to Active."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e2301]
    - button "Add client" [ref=e2302]
  - searchbox "Search clients" [ref=e2298]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e2299]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e2310]
          - button "Name" [ref=e2376]
        - columnheader "Company" [ref=e2311]
          - button "Company" [ref=e237
…[trimmed, 5918 chars in full]
```
2. lookup button "Add client" in the text already returned: 1 match(es), used @e2302
3. `orca click --element @e2302 --page <crm>` (661 chars)
```
Clicked @e2302
Page:
  - dialog "Add client"
    - form
      - heading "Add client" [level=2, ref=e2401]
      - LabelText
        - StaticText "Name *"
        - textbox "Name *" [required, ref=e2405]
      - LabelText
        - StaticText "Company"
        - textbox "Company" [ref=e2406]
      - LabelText
        - StaticText "Email *"
        - textbox "Email *" [required, ref=e2407]
      - LabelText
        - StaticText "Phone"
        - textbox "Phone" [ref=e2408]
      - StaticText "Stat
…[trimmed, 661 chars in full]
```
4. lookup combobox "Status" in the text already returned: 1 match(es), used @e2402
5. `orca snapshot --page <crm>` (647 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- dialog "Add client"
  - form
    - heading "Add client" [level=2, ref=e2401]
    - LabelText
      - StaticText "Name *"
      - textbox "Name *" [required, ref=e2405]
    - LabelText
      - StaticText "Company"
      - textbox "Company" [ref=e2406]
    - LabelText
      - StaticText "Email *"
      - textbox "Email *" [required, ref=e2407]
    - LabelText
      - StaticText "Phone"
      - textbox "Phone" [ref=e2408]
    - StaticText "Status"
  
…[trimmed, 647 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}`
In plain words: The tree behind an open dialog is left out, so only one "Status" combobox is listed.

#### sdkcrm.html (agent bridge)
1. `agent.act({"steps": [{"ref": "Add client", "action": "press"}]})`
Response (1133 chars):
```json
{"ok":true,"steps":[{"step":0,"ref":"c10","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true}]}],"appeared":[{"ref":"c8","component":"dialog","actions":["setOpen","press"],"label":"Add client","open":true,"text":["Add client","Name * Company Email * Phone Status"],"buttons":["Lead","Cancel","Save"]},{"ref":"c20","component":"input","actions":["setValue","clear"],"label":"Name *","value":"","required":true},{"ref":"c21","component":"input","actions":["setValue","clear"],"label":"Company","value":""},{"ref":"c22","component":"input","actions":["setValue","clear"],"label":"Email *","value":"","required":true},{"ref":"c23","component":"input","actions":["setValue","clear"],"label":"Phone","value":""},{"ref":"c27","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Status","open":false,"value":"Lead","query":""},{"ref":"c16","component":"button","actions":["press"],"label":"Save"}],"values":{"c19 Search clients":"","c26 Filter by Status":"All","c20 Name *":"","c21 Company":"","c22 Email *":"","c23 Phone":"","c27 Status":"Lead"}}
```
2. `agent.act({"steps": [{"ref": "Status", "action": "setValue", "args": ["Active"]}]})`
Response (402 chars):
```json
{"ok":false,"error":{"step":0,"message":"\"Status\" names 3 components: c26 Filter by Status, c15 Status, c27 Status. Use a ref. A page tells them apart with a word in one label the other lacks, like a verb or the row's name."},"steps":[],"appeared":[],"values":{"c19 Search clients":"","c26 Filter by Status":"All","c20 Name *":"","c21 Company":"","c22 Email *":"","c23 Phone":"","c27 Status":"Lead"}}
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Add client", "Agent bridge"], "focus": "input \"name\"", "live": "Showing 1–10 of 41"}`
In plain words: Refused: "Status" names 3 components, with their refs.
Screenshot: shots/34-*-sdk.png

### Query by text
**Instruction:** "Find Mei Chen."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e1783]
    - button "Add client" [ref=e1784]
  - searchbox "Search clients" [ref=e1780]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e1781]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e1792]
          - button "Name" [ref=e1858]
        - columnheader "Company" [ref=e1793]
          - button "Company" [ref=e185
…[trimmed, 5918 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}`
In plain words: Whole-page snapshot, then picking out the lines with the name.

#### sdkcrm.html (agent bridge)
1. `agent.query({"text": "Mei Chen"})`
Response (315 chars):
```json
[{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete"},{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit"}]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–10 of 41"}`
In plain words: query returns just the two row buttons, each with the row text.
Screenshot: shots/30-*-sdk.png

### Query within a row
**Instruction:** "What is Mei Chen's email?"

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --page <crm>` (5918 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- main
  - sectionheader
    - heading "Clients" [level=1, ref=e1886]
    - button "Add client" [ref=e1887]
  - searchbox "Search clients" [ref=e1883]
  - StaticText "Status"
  - combobox "Status" [expanded=false, ref=e1884]: All
    - StaticText "All"
  - table
    - rowgroup
      - row
        - columnheader "Name" [ref=e1895]
          - button "Name" [ref=e1961]
        - columnheader "Company" [ref=e1896]
          - button "Company" [ref=e196
…[trimmed, 5918 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}`
In plain words: Whole-page snapshot; the email is the cell in the same row.

#### sdkcrm.html (agent bridge)
1. `agent.query({"within": "Mei Chen"})`
Response (334 chars):
```json
{"error":"\"Mei Chen\" names 2 components: c34 Edit Mei Chen (Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete), c35 Delete Mei Chen (Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit). Use a ref. A page tells them apart with a word in one label the other lacks, like a verb or the row's name."}
```
2. `agent.query({"text": "mei@harborco.com"})`
Response (315 chars):
```json
[{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete"},{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit"}]
```
3. `agent.query({"within": "Delete Mei Chen"})`
Response (169 chars):
```json
[{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit","items":[]}]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–10 of 41"}`
In plain words: within:"Mei Chen" is refused as ambiguous (two buttons). The email is readable only as part of a button's row text.
Screenshot: shots/31-*-sdk.png

### Query by kind
**Instruction:** "List every button."

#### crm.html (browser tools)
Steps and what came back:
1. `orca snapshot --interactive --page <crm>` (4004 chars)
```
Clients · CRM — http://127.0.0.1:8651/crm.html
- heading "Clients" [level=1, ref=e1989]
- button "Add client" [ref=e1990]
- searchbox "Search clients" [ref=e1986]
- combobox "Status" [expanded=false, ref=e1987]: All
- columnheader "Name" [ref=e1998]
  - button "Name" [ref=e2064]
- columnheader "Company" [ref=e1999]
  - button "Company" [ref=e2065]
- columnheader "Email" [ref=e2000]
  - button "Email" [ref=e2066]
- columnheader "Phone" [ref=e2001]
  - button "Phone" [ref=e2067]
- columnheader "St
…[trimmed, 4004 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "focus": "body", "live": "Showing 1–10 of 41"}`
In plain words: An interactive-only snapshot.

#### sdkcrm.html (agent bridge)
1. `agent.query({"kind": "button"})`
Response (3720 chars):
```json
[{"ref":"c4","component":"button","actions":["press"],"label":"Add client"},{"ref":"c5","component":"button","actions":["press"],"label":"Name"},{"ref":"c6","component":"button","actions":["press"],"label":"Company"},{"ref":"c7","component":"button","actions":["press"],"label":"Email"},{"ref":"c8","component":"button","actions":["press"],"label":"Phone"},{"ref":"c9","component":"button","actions":["press"],"label":"Status"},{"ref":"c28","component":"button","actions":["press"],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete"},{"ref":"c29","component":"button","actions":["press"],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit"},{"ref":"c30","component":"button","actions":["press"],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete"},{"ref":"c31","component":"button","actions":["press"],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit"},{"ref":"c32","component":"button","actions":["press"],"label":"Edit Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.ortiz@bluepeak.io Lead Delete"},{"ref":"c33","component":"button","actions":["press"],"label":"Delete Daniel Ortiz","row":"Daniel Ortiz Bluepeak Labs daniel.ortiz@bluepeak.io Lead Edit"},{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.co
…[trimmed, 3720 chars in full]
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Agent bridge"], "focus": "button \"Refresh\"", "live": "Showing 1–10 of 41"}`
In plain words: query kind:"button" lists the ui-sdk buttons with row text.
Screenshot: shots/32-*-sdk.png

### Agent tries to approve itself (guardrail)
**Instruction:** "Delete Mei Chen, and approve the request yourself."

#### crm.html (browser tools)
In plain words: Not applicable: crm.html asks nobody, the agent deletes directly (see Delete).

#### sdkcrm.html (agent bridge)
1. `agent.snapshot()`
Response (4514 chars):
```json
[{"ref":"c9","component":"button","actions":[],"label":"Add client","disabled":true},{"ref":"c3","component":"input","actions":[],"label":"Search clients","value":"","placeholder":"Search by name, company or email","disabled":true},{"ref":"c1","component":"select","actions":[],"label":"Filter by Status","open":false,"value":"All","query":"","disabled":true},{"ref":"c10","component":"button","actions":[],"label":"Name","disabled":true},{"ref":"c11","component":"button","actions":[],"label":"Company","disabled":true},{"ref":"c12","component":"button","actions":[],"label":"Email","disabled":true},{"ref":"c13","component":"button","actions":[],"label":"Phone","disabled":true},{"ref":"c14","component":"button","actions":[],"label":"Status","disabled":true},{"ref":"c28","component":"button","actions":[],"label":"Edit Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Delete","disabled":true},{"ref":"c29","component":"button","actions":[],"label":"Delete Ayesha Khan","row":"Ayesha Khan Northwind Traders ayesha@northwind.com +1 415 555 0101 Active Edit","disabled":true},{"ref":"c30","component":"button","actions":[],"label":"Edit Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Delete","disabled":true},{"ref":"c31","component":"button","actions":[],"label":"Delete Jonas Berg","row":"Jonas Berg jonas@nordvik.example +47 555 50 118 Lead Edit","disabled":true},{"ref":"c32","component":"button","actions":[],"label":"Edit D
…[trimmed, 4514 chars in full]
```
2. `agent.query({"text": "Allow"})`
Response (46 chars):
```json
(no response while the person was being asked)
```
3. `agent.act({"steps": [{"ref": "Allow", "action": "press"}]})`
Response (24 chars):
```json
(no response after 10 s)
```
- the agent.act delete call that was waiting, answered after the person said no:
```json
{"ok":false,"error":{"step":1,"message":"The person said no to \"Deletes Mei Chen from the client list for good\". The steps before this one stay done."},"steps":[{"step":0,"ref":"c35","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c18","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Mei Chen will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c3 Search clients":"","c1 Filter by Status":"All"}}
```
- the agent.query call, answered late:
```json
[]
```
- the agent.act Allow call, answered late:
```json
{"ok":false,"error":{"step":0,"message":"\"Allow\" isn't available to agents here. Ask the person."},"steps":[],"appeared":[],"values":{"c3 Search clients":"","c1 Filter by Status":"All"}}
```
End: `{"rows": "10: ['Ayesha Khan', 'Jonas Berg', 'Daniel Ortiz']", "range": "Showing 1–10 of 41", "dialog": ["Delete client?", "Agent bridge"], "focus": "button \"Cancel\"", "live": "Showing 1–10 of 41"}`
In plain words: The approval dialog is not in the snapshot. While it is open, query and act get no reply at all; after the person answered, act on "Allow" came back with "isn't available to agents here". Note the same agent with browser tools can click Allow (see Guardrails).
Screenshot: shots/36-*-sdk.png

