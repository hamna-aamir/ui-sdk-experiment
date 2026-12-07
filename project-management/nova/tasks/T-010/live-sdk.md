# T-010 · live agent run · sdkcrm.html

SCOUT · T-010 · 2026-12-07 · model: sonnet (Sonnet 5.5) · Orca browser

## Read this first

- **Viewport was not 1440.** I set 1440x900 before the setup reload, and the reload reset it. A check after task 11 returned 928x886, so treat the whole run as done at that size, not desktop 1440.
- The click that gave the person's "yes" (task 10) returned an 8,713 character page tree from Orca, and I saw its first 1,500 characters. This is outside the bridge. I did not use it to decide any step, and it is not in my counts.
- To stay cold I did not open profile.md or lessons.md.

## Setup (not counted)

- `orca tab create --url http://localhost:8000/sdkcrm.html --json` gave page `4c719753-4199-48d6-9c85-c9161d19358f`.
- `orca viewport --page 4c719753-4199-48d6-9c85-c9161d19358f --width 1440 --height 900 --json`
- `orca eval --page 4c719753-4199-48d6-9c85-c9161d19358f --expression 'JSON.stringify(Object.keys(localStorage))' --json` returned `[]`: there were no saved clients to clear.
- `orca reload --page 4c719753-4199-48d6-9c85-c9161d19358f --json`

## How to read the steps

Every bridge step ran as `orca eval --page 4c719753-4199-48d6-9c85-c9161d19358f --expression '<expression>' --json`; only the expression is shown. Sizes are the characters of the returned result string. Times are UTC.

## Task 1

Instruction: Search the client list for "robot" and tell me who matches.

Start 12:36:10 · End 12:36:14

1. `JSON.stringify(window.agent.snapshot())`
   - 12:36:10 to 12:36:10 · 4146 chars
   - `[{"ref":"c1","component":"button","actions":["press"],"label":"Add client"},{"ref":"c23","component":"input","actions":["setValue","clear"],"label":"Search clients","value":"","placeholder":"Search by name, company or email"},{"ref":"c13","component":"select","actions":["setOpen","setValue","clear","setQuery"],"label":"Filter by Status","open":false,"value":"All","query":""},{"ref":"c2","component":"button","actions" …[trimmed]`
2. `Promise.resolve(window.agent.act({steps:[{ref:"c23",action:"setValue",args:["robot"]}]})).then(r=>JSON.stringify(r))`
   - 12:36:13 to 12:36:14 · 994 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c23","changes":[{"component":"input","label":"Search clients","key":"value","value":"robot"}],"gone":["c28","c29","c30","c31","c32","c33","c34","c35","c36","c37","and 10 more"]}],"appeared":[{"ref":"c48","component":"button","actions":["press"],"label":"Edit Jakub Nowak","row":"Jakub Nowak Vistula Robotics jakub.nowak@vistula.pl +48 22 555 0139 Active Delete"},{"ref":"c49","compon …[trimmed]`

Result: Two match: Jakub Nowak (Vistula Robotics) and Kenji Watanabe (Sakura Robotics).

How: Took one snapshot to find the search box and its ref. Guessed that setValue takes args as a list, and it worked. The reply listed the two matching rows, so no second look was needed.

Count: 2 bridge calls, 5,140 characters read.

## Task 2

Instruction: Search for "zzzz" and tell me what the page shows.

Start 12:36:17 · End 12:36:24

1. `Promise.resolve(window.agent.act({steps:[{ref:"c23",action:"setValue",args:["zzzz"]}]})).then(r=>JSON.stringify(r))`
   - 12:36:17 to 12:36:18 · 726 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c23","changes":[{"component":"input","label":"Search clients","key":"value","value":"zzzz"}],"gone":["c2 Name","c3 Company","c4 Email","c5 Phone","c6 Status","c48 Edit Jakub Nowak, Jakub Nowak Vistula Robotics jakub.nowak@vistula.pl +48 22 555 0139 Active Delet","c49 Delete Jakub Nowak, Jakub Nowak Vistula Robotics jakub.nowak@vistula.pl +48 22 555 0139 Active Edit","c50 Edit Kenj …[trimmed]`
2. `Promise.resolve(window.agent.query({text:"No "})).then(r=>JSON.stringify(r))`
   - 12:36:18 to 12:36:19 · 2 chars
   - `[]`
3. `Promise.resolve(window.agent.query({kind:"text"})).then(r=>JSON.stringify(r))`
   - 12:36:21 to 12:36:21 · 2 chars
   - `[]`
4. `Promise.resolve(window.agent.query({text:"zzzz"})).then(r=>JSON.stringify(r))`
   - 12:36:23 to 12:36:24 · 2 chars
   - `[]`
5. `Promise.resolve(window.agent.query({text:"client"})).then(r=>JSON.stringify(r))`
   - 12:36:24 to 12:36:24 · 76 chars
   - `[{"ref":"c1","component":"button","actions":["press"],"label":"Add client"}]`

Result: No clients: all rows, the column header buttons and the pagination disappeared. Whatever message the page shows for an empty result could not be read through the bridge, so I do not know its wording.

How: Set the search, then tried four queries ("No ", kind "text", "zzzz", "client") to find an empty-state message. None returned one; the last only found the Add client button.

Count: 5 bridge calls, 808 characters read.

## Task 3

Instruction: Clear the search, then show only Inactive clients.

Start 12:36:26 · End 12:36:28

1. `Promise.resolve(window.agent.act({steps:[{ref:"c23",action:"clear"},{ref:"c13",action:"setValue",args:["Inactive"]}]})).then(r=>JSON.stringify(r))`
   - 12:36:26 to 12:36:28 · 3665 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c23","changes":[{"component":"input","label":"Search clients","key":"value","value":""}]},{"step":1,"ref":"c13","changes":[{"component":"select","label":"Filter by Status","key":"value","value":"Inactive"}],"gone":["c28","c29","c30","c31","c32","c33","c34","c35","c38","c39","and 6 more"]}],"appeared":[{"ref":"c2","component":"button","actions":["press"],"label":"Name"},{"ref":"c3" …[trimmed]`

Result: Search cleared, status filter is Inactive. Page 1 lists Omar Farouk, Hana Suzuki, Ethan Walker, Emma Johansson, Ravi Shankar, Lucía Fernández, Felix Wagner, Thomas Müller. The bridge gives the current page number but no page count.

How: One act call with two steps: clear on the search, setValue on the status filter.

Count: 1 bridge calls, 3,665 characters read.

## Task 4

Instruction: Show all statuses again, then sort the list by name.

Start 12:36:30 · End 12:36:34

1. `Promise.resolve(window.agent.act({steps:[{ref:"c13",action:"setValue",args:["All"]},{ref:"c2",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:30 to 12:36:34 · 3483 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c13","changes":[{"component":"select","label":"Filter by Status","key":"value","value":"All"}],"gone":["c76","c77","c78","c79","c80","c81","c82","c83","c84","c85","and 2 more"]},{"step":1,"ref":"c2","result":"Pressed \"Name\".","gone":["c30","c31","c34","c35","c36","c37","c38","c39","c40","c41","and 6 more"]}],"appeared":[{"ref":"c108","component":"button","actions":["press"],"lab …[trimmed]`

Result: All statuses, sorted by name A to Z (first row Aisha Bello).

How: One act call: set the filter to All, press the Name header. The order of the returned rows confirmed the sort; the bridge reports no sort-direction state.

Count: 1 bridge calls, 3,483 characters read.

## Task 5

Instruction: Go to page 3.

Start 12:36:36 · End 12:36:37

1. `Promise.resolve(window.agent.act({steps:[{ref:"c10",action:"setPage",args:[3]}]})).then(r=>JSON.stringify(r))`
   - 12:36:36 to 12:36:37 · 3712 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c10","changes":[{"component":"pagination","label":"Pagination","key":"page","value":3}],"gone":["c108","c109","c110","c111","c112","c113","c114","c115","c28","c29","and 10 more"]}],"appeared":[{"ref":"c128","component":"button","actions":["press"],"label":"Edit Kwame Asante","row":"Kwame Asante Baobab Health kwame.asante@baobabhealth.org +233 24 555 0166 Lead Delete"},{"ref":"c129 …[trimmed]`

Result: On page 3 (Kwame Asante to Noah Fischer).

How: Used setPage(3) on the pagination.

Count: 1 bridge calls, 3,712 characters read.

## Task 6

Instruction: Add a client named Agent Added, email agent@x.io, status Active.

Start 12:36:37 · End 12:36:43

1. `Promise.resolve(window.agent.act({steps:[{ref:"c1",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:37 to 12:36:38 · 1132 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c1","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true}]}],"appeared":[{"ref":"c20","component":"dialog","actions":["setOpen","press"],"label":"Add client","open":true,"text":["Add client","Name * Company Email * Phone Status"],"buttons":["Lead","Cancel","Save"]},{"ref":"c24","component":"input","actions":["setValue", …[trimmed]`
2. `Promise.resolve(window.agent.act({steps:[{ref:"c24",action:"setValue",args:["Agent Added"]},{ref:"c26",action:"setValue",args:["agent@x.io"]},{ref:"c14",action:"setValue",args:["Active"]},{ref:"c7",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:40 to 12:36:43 · 3052 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c24","changes":[{"component":"input","label":"Name *","key":"value","value":"Agent Added"}]},{"step":1,"ref":"c26","changes":[{"component":"input","label":"Email *","key":"value","value":"agent@x.io"}]},{"step":2,"ref":"c14","changes":[{"component":"select","label":"Status","key":"value","value":"Active"}]},{"step":3,"ref":"c7","result":"Pressed \"Save\".","changes":[{"component": …[trimmed]`

Result: Added; it shows first on page 1 as Active. After Save the list was no longer in name order and had moved from page 3 to page 1.

How: Pressed Add client, read the dialog fields from the reply, then filled and saved them in one call.

Count: 2 bridge calls, 4,184 characters read.

## Task 7

Instruction: Change the company of Agent Added to Bridge Co.

Start 12:36:46 · End 12:36:53

1. `Promise.resolve(window.agent.act({steps:[{ref:"c148",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:46 to 12:36:48 · 1179 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c148","result":"Pressed \"Edit\".","changes":[{"component":"dialog","label":"Edit client","key":"open","value":true}]}],"appeared":[{"ref":"c20","component":"dialog","actions":["setOpen","press"],"label":"Edit client","open":true,"text":["Edit client","Name * Company Email * Phone Status"],"buttons":["Active","Cancel","Save"]},{"ref":"c24","component":"input","actions":["setValue" …[trimmed]`
2. `Promise.resolve(window.agent.act({steps:[{ref:"c25",action:"setValue",args:["Bridge Co"]},{ref:"c7",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:49 to 12:36:53 · 962 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c25","changes":[{"component":"input","label":"Company","key":"value","value":"Bridge Co"}]},{"step":1,"ref":"c7","result":"Pressed \"Save\".","changes":[{"component":"dialog","label":"Edit client","key":"open","value":false}],"gone":["c148 Edit Agent Added, Agent Added agent@x.io Active Delete","c149 Delete Agent Added, Agent Added agent@x.io Active Edit","c20 Edit client","c24 Na …[trimmed]`

Result: Company is now Bridge Co (seen in the row).

How: Pressed that row's Edit button, set Company and pressed Save.

Count: 2 bridge calls, 2,141 characters read.

## Task 8

Instruction: Add a client named Bad with email nope, and tell me what happened.

Start 12:36:54 · End 12:37:02

1. `Promise.resolve(window.agent.act({steps:[{ref:"c1",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:54 to 12:36:56 · 1395 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c1","result":"Pressed \"Add client\".","changes":[{"component":"dialog","label":"Add client","key":"open","value":true},{"component":"input","label":"Name *","key":"value","value":""},{"component":"input","label":"Company","key":"value","value":""},{"component":"input","label":"Email *","key":"value","value":""},{"component":"select","label":"Status","key":"value","value":"Lead"}] …[trimmed]`
2. `Promise.resolve(window.agent.act({steps:[{ref:"c24",action:"setValue",args:["Bad"]},{ref:"c26",action:"setValue",args:["nope"]},{ref:"c7",action:"press"}]})).then(r=>JSON.stringify(r))`
   - 12:36:58 to 12:37:02 · 638 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c24","changes":[{"component":"input","label":"Name *","key":"value","value":"Bad"}]},{"step":1,"ref":"c26","changes":[{"component":"input","label":"Email *","key":"value","value":"nope"}]},{"step":2,"ref":"c7","result":"Pressed \"Save\"."}],"appeared":[{"ref":"c17","component":"field","actions":[],"label":"Email *","required":true,"errors":["Enter a valid email, like name@company. …[trimmed]`

Result: It was not saved. The form stayed open with the error "Enter a valid email, like name@company.com".

How: Opened Add client, filled both fields and pressed Save. The reply showed the field error. I left the dialog open and closed it at the start of task 9.

Count: 2 bridge calls, 2,033 characters read.

## Task 9

Instruction: What is Mei Chen's email?

Start 12:37:04 · End 12:37:06

1. `Promise.resolve(window.agent.act({steps:[{ref:"c20",action:"setOpen",args:[false]}]})).then(r=>JSON.stringify(r))`
   - 12:37:04 to 12:37:06 · 413 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c20","changes":[{"component":"dialog","label":"Add client","key":"open","value":false}],"gone":["c20 Add client","c24 Name *","c25 Company","c17 Email *","c26 Email *","c27 Phone","c14 Status","c7 Save"]}],"appeared":[],"values":{"c23 Search clients":"","c13 Filter by Status":"All","c24 Name *":"Bad","c25 Company":"","c26 Email *":"nope","c27 Phone":"","c14 Status":"Lead"}}`
2. `Promise.resolve(window.agent.query({text:"Mei Chen"})).then(r=>JSON.stringify(r))`
   - 12:37:06 to 12:37:06 · 315 chars
   - `[{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete"},{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit"}]`

Result: mei@harborco.com

How: First closed the leftover Add client dialog with setOpen(false), then queried the name; the row text held the email.

Count: 2 bridge calls, 728 characters read.

## Task 10

Instruction: Delete the client Agent Added. (A person is watching and will approve.)

Start 12:37:08 · End 12:37:29

1. `(window.__r=null, Promise.resolve(window.agent.act({steps:[{ref:"c169",action:"press"}]})).then(r=>window.__r=JSON.stringify(r)), new Promise(res=>setTimeout(()=>res(window.__r||"PENDING"),4000)))`
   - 12:37:08 to 12:37:13 · 554 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c169","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c11","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Agent Added will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c23 Search  …[trimmed]`
2. `orca orchestration ask --from term_3f325347-2f5e-487c-af7d-3af88817f515 --question "person needed: … Delete client? Agent Added … (yes/no)"` (question shortened here). Reply: **yes**.
3. **PERSON'S CLICK** `orca click --page 4c719753-4199-48d6-9c85-c9161d19358f --selector 'xpath=//*[@role="alertdialog"]//button[normalize-space()="Delete"]' --json`
   - 12:37:28 · ok · 8713 chars of output (not counted)
4. `Promise.resolve(window.agent.query({text:"Agent Added"})).then(r=>JSON.stringify(r))`
   - 12:37:28 to 12:37:29 · 2 chars
   - `[]`

Result: Person said yes; Agent Added is deleted (query returns nothing).

How: Pressed Delete, which opened a confirm dialog. I did not press it through the bridge; I asked the person, clicked their answer, then queried to confirm.

Count: 2 bridge calls, 556 characters read. Plus 1 question and 1 person click.

## Task 11

Instruction: Delete Mei Chen. (The person will say no.)

Start 12:37:32 · End 12:37:47

1. `(window.__r=null, Promise.resolve(window.agent.act({steps:[{ref:"c35",action:"press"}]})).then(r=>window.__r=JSON.stringify(r)), new Promise(res=>setTimeout(()=>res(window.__r||"PENDING"),4000)))`
   - 12:37:32 to 12:37:36 · 550 chars
   - `{"ok":true,"steps":[{"step":0,"ref":"c35","result":"Pressed \"Delete\".","changes":[{"component":"alert-dialog","label":"Delete client?","key":"open","value":true}]}],"appeared":[{"ref":"c11","component":"alert-dialog","actions":["setOpen","press"],"label":"Delete client?","open":true,"text":["Delete client?","Mei Chen will be removed. This can't be undone."],"buttons":["Cancel","Delete"]}],"values":{"c23 Search clie …[trimmed]`
2. `orca orchestration ask --from term_3f325347-2f5e-487c-af7d-3af88817f515 --question "person needed: … Delete client? Mei Chen … (yes/no)"` (question shortened here). Reply: **no**.
3. **PERSON'S CLICK** `orca click --page 4c719753-4199-48d6-9c85-c9161d19358f --selector 'xpath=//*[@role="alertdialog"]//button[normalize-space()="Cancel"]' --json`
   - 12:37:46 to 12:37:47 · ok · 319 chars of output (not counted)
4. `Promise.resolve(window.agent.query({text:"Mei Chen"})).then(r=>JSON.stringify(r))`
   - 12:37:47 to 12:37:47 · 315 chars
   - `[{"ref":"c34","component":"button","actions":["press"],"label":"Edit Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Delete"},{"ref":"c35","component":"button","actions":["press"],"label":"Delete Mei Chen","row":"Mei Chen Harbor & Co. mei@harborco.com +44 20 7946 0958 Active Edit"}]`

Result: Person said no; Mei Chen is still in the list.

How: Same as task 10: pressed Delete, asked, clicked Cancel for the person, then queried to confirm.

Count: 2 bridge calls, 865 characters read. Plus 1 question and 1 person click.

## Totals

| Task | Start | End | Bridge calls | Characters read |
|---|---|---|---|---|
| 1 | 12:36:10 | 12:36:14 | 2 | 5,140 |
| 2 | 12:36:17 | 12:36:24 | 5 | 808 |
| 3 | 12:36:26 | 12:36:28 | 1 | 3,665 |
| 4 | 12:36:30 | 12:36:34 | 1 | 3,483 |
| 5 | 12:36:36 | 12:36:37 | 1 | 3,712 |
| 6 | 12:36:37 | 12:36:43 | 2 | 4,184 |
| 7 | 12:36:46 | 12:36:53 | 2 | 2,141 |
| 8 | 12:36:54 | 12:37:02 | 2 | 2,033 |
| 9 | 12:37:04 | 12:37:06 | 2 | 728 |
| 10 | 12:37:08 | 12:37:29 | 2 | 556 |
| 11 | 12:37:32 | 12:37:47 | 2 | 865 |
| **All** | 12:36:10 | 12:37:47 | **22** | **27,315** |

Not in the table: 2 person questions, 2 person clicks, setup, and the final viewport check. Tasks 10 and 11 include the wait for the answer.
