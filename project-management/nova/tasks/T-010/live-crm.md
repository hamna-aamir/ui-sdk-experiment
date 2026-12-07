# T-010 · live agent run · crm.html

Scout, sonnet, Orca browser at 1440×900, page http://localhost:8000/crm.html. Times are UTC, 2026-12-07.

**Setup (not counted):** `orca tab create --url http://localhost:8000/crm.html`; `orca viewport --width 1440 --height 900`; `orca eval 'JSON.stringify(Object.keys(localStorage))'` returned `[]`, so there was nothing to clear; `orca reload`; `orca viewport` again. The reload result printed the page tree, so I had seen the page once before task 1.

**Counting:** "calls" are my own Orca browser commands; the two clicks that carried the person's answer are logged but counted apart. "Chars read" is the size of each result I read, person clicks included. Two results were cut with `grep` before I read them; only the kept lines count. `$P` = 765fe8ac-a92f-4760-b627-3080d18dbed5.

## Task 1

**Instruction:** Search the client list for "robot" and tell me who matches.

**Start:** 12:36:10Z · **End:** 12:36:13Z

1. `orca snapshot --interactive --page $P`
   Returned (3944 chars):
   ```
   page: 765fe8ac-a92f-4760-b627-3080d18dbed5
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   cell texts: Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | daniel.ortiz@bluepeak.io | Lead | Mei Chen | Harbor & Co. | …
   ```
2. `orca fill --element @e104 --value robot --page $P`
   Returned (2118 chars):
   ```
   Filled @e104
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]: robot
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–2 of 2"
   cell texts: Jakub Nowak | Vistula Robotics | jakub.nowak@vistula.pl | +48 22 555 0139 | Active | Kenji Watanabe | Sakura Robotics | kenji@sakurarobotics.jp | +81 6 5550 0190 | Lead
   ```

**Result:** Done. Two match "robot": Jakub Nowak (Vistula Robotics, Active) and Kenji Watanabe (Sakura Robotics, Lead).

Took one interactive snapshot to find the search box, then filled it with robot.
The fill result showed the two rows and 'Showing 1–2 of 2', so no second look was needed.

**Calls:** 2 · **Chars read:** 6062

## Task 2

**Instruction:** Search for "zzzz" and tell me what the page shows.

**Start:** 12:36:14Z · **End:** 12:36:15Z

1. `orca fill --element @e104 --value zzzz --page $P`
   Returned (420 chars):
   ```
   Filled @e104
   Page:
     - main
       - sectionheader
         - heading "Clients" [level=1, ref=e107]
         - button "Add client" [ref=e108]
       - searchbox "Search clients" [ref=e104]: zzzz
         - StaticText "zzzz"
       - StaticText "Status"
       - combobox "Status" [expanded=false, ref=e105]: All
         - StaticText "All"
       - paragraph
         - StaticText "No clients found"
       - status
         - StaticText "No clients found"
   ```

**Result:** Done. The page shows "No clients found"; the table and pagination are gone.

Filled the same search box with zzzz.
Read the empty-state text from the fill result.

**Calls:** 1 · **Chars read:** 420

## Task 3

**Instruction:** Clear the search, then show only Inactive clients.

**Start:** 12:36:16Z · **End:** 12:36:20Z

1. `orca fill --element @e104 --value '' --page $P`
   Returned (6089 chars):
   ```
   Filled @e104
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 41"
   cell texts: Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | daniel.ortiz@bluepeak.io | Lead | Mei Chen | Harbor & Co. | …
   ```
2. `orca click --element @e105 --page $P`
   Returned (308 chars):
   ```
   Clicked @e105
   Page changes:
       - combobox "Status" [expanded=true, ref=e105]: All
         - StaticText "All"
       - listbox "Status" [ref=e309]
         - option "All" [selected, ref=e310]
         - option "Lead" [ref=e311]
         - option "Active" [ref=e312]
         - option "Inactive" [ref=e313]
     (2 lines removed)
   ```
3. `orca click --element @e313 --page $P`
   Returned (5012 chars):
   ```
   Clicked @e313
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: Inactive
   - StaticText "Showing 1–8 of 8"
   cell texts: Omar Farouk | Sandline Logistics | omar@sandline.ae | +971 4 555 0199 | Inactive | Hana Suzuki | Kumo Systems | hana.suzuki@kumo.jp | +81 3 5550 0147 | Inactive | Ethan Walker | Redwood Capital | ethan.walker@redwoodcap.com | +1 650 555 0133 | Inactive | …
   ```

**Result:** Done. Search empty, Status = Inactive, 8 clients (Omar Farouk, Hana Suzuki, Ethan Walker, Emma Johansson, Ravi Shankar, Lucía Fernández, Felix Wagner, Thomas Müller).

Filled the search box with an empty value.
Opened the Status dropdown and clicked the Inactive option.

**Calls:** 3 · **Chars read:** 11409

## Task 4

**Instruction:** Show all statuses again, then sort the list by name.

**Start:** 12:36:22Z · **End:** 12:36:29Z

1. `orca click --element @e105 --page $P`
   Returned (318 chars):
   ```
   Clicked @e105
   Page changes:
       - combobox "Status" [expanded=true, ref=e105]: Inactive
         - StaticText "Inactive"
       - listbox "Status" [ref=e309]
         - option "All" [ref=e310]
         - option "Lead" [ref=e311]
         - option "Active" [ref=e312]
         - option "Inactive" [selected, ref=e313]
     (2 lines removed)
   ```
2. `orca click --element @e310 --page $P`
   Returned (6090 chars, cut by grep to 176 read):
   ```
       - combobox "Status" [expanded=false, ref=e105]: All
               - button "Name" [ref=e182]
         - StaticText "Showing 1–10 of 41"
           - StaticText "Showing 1–10 of 41"
   ```
3. `orca click --element @e182 --page $P`
   Returned (6169 chars):
   ```
   Clicked @e182
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 41"
   cell texts: Aisha Bello | Savanna Retail | aisha@savannaretail.ke | +254 20 555 0106 | Lead | Amara Okafor | Lagoon Fintech | amara@lagoonfintech.ng | +234 1 555 0185 | Lead | Ana Silva | Oceano Seafood | ana.silva@oceano.pt | +351 21 555 0148 | Lead | …
   ```

**Result:** Done. Status = All (41 clients), sorted by name A to Z (first row Aisha Bello).

Reopened Status, picked All, then clicked the Name column header.
Checked the order from the rows in the result; the snapshot text does not state the sort direction.

**Calls:** 3 · **Chars read:** 6663

## Task 5

**Instruction:** Go to page 3.

**Start:** 12:36:31Z · **End:** 12:36:31Z

1. `orca click --element @e466 --page $P`
   Returned (6176 chars):
   ```
   Clicked @e466
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 21–30 of 41"
   cell texts: Kwame Asante | Baobab Health | kwame.asante@baobabhealth.org | +233 24 555 0166 | Lead | Leila Haddad | Cedar Pharma | leila@cedarpharma.lb | +961 1 555 012 | Active | Liam O'Brien | Cliffside Media | liam@cliffside.ie | +353 1 555 0172 | Active | …
   ```

**Result:** Done. Page 3, "Showing 21–30 of 41", Kwame Asante to Noah Fischer.

Clicked the Page 3 button.
Confirmed by the 'Showing' line.

**Calls:** 1 · **Chars read:** 6176

## Task 6

**Instruction:** Add a client named Agent Added, email agent@x.io, status Active.

**Start:** 12:36:33Z · **End:** 12:36:42Z

1. `orca click --element @e108 --page $P`
   Returned (652 chars):
   ```
   Clicked @e108
   Page:
     - dialog "Add client"
       - form
         - heading "Add client" [level=2, ref=e634]
         - LabelText
           - StaticText "Name *"
           - textbox "Name *" [required, ref=e638]
         - LabelText
           - StaticText "Company"
           - textbox "Company" [ref=e639]
         - LabelText
           - StaticText "Email *"
           - textbox "Email *" [required, ref=e640]
         - LabelText
           - StaticText "Phone"
           - textbox "Phone" [ref=e641]
         - StaticText "Status"
         - combobox "Status" [expanded=false, ref=e635]: Lead
           - StaticText "Lead"
         - button "Cancel" [ref=e636]
         - button "Save" [ref=e637]
   ```
2. `orca fill --element @e638 --value 'Agent Added' --page $P`
   Returned (143 chars):
   ```
   Filled @e638
   Page changes:
           - textbox "Name *" [required, ref=e638]: Agent Added
             - StaticText "Agent Added"
     (1 line removed)
   ```
3. `orca fill --element @e640 --value agent@x.io --page $P`
   Returned (142 chars):
   ```
   Filled @e640
   Page changes:
           - textbox "Email *" [required, ref=e640]: agent@x.io
             - StaticText "agent@x.io"
     (1 line removed)
   ```
4. `orca click --element @e635 --page $P`
   Returned (906 chars):
   ```
   Clicked @e635
   (full page tree, trimmed)
   - combobox "Status" [expanded=true, ref=e635]: Lead
   cell texts: 
   ```
5. `orca click --element @e644 --page $P`
   Returned (138 chars):
   ```
   Clicked @e644
   Page changes:
         - combobox "Status" [expanded=false, ref=e635]: Active
           - StaticText "Active"
     (6 lines removed)
   ```
6. `orca click --element @e637 --page $P`
   Returned (6046 chars):
   ```
   Clicked @e637
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 42"
   cell texts: Agent Added | agent@x.io | Active | Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | daniel.ortiz@bluepeak.io | …
   ```

**Result:** Done. Agent Added (agent@x.io, Active) saved; 42 clients. The list came back on page 1 with the new row first, no longer in name order.

Opened Add client, filled name and email, changed Status from Lead to Active.
Saved and saw the new row at the top.

**Calls:** 6 · **Chars read:** 8027

## Task 7

**Instruction:** Change the company of Agent Added to Bridge Co.

**Start:** 12:36:44Z · **End:** 12:36:47Z

1. `orca click --element @e711 --page $P`
   Returned (756 chars):
   ```
   Clicked @e711
   Page:
     - dialog "Edit client"
       - form
         - heading "Edit client" [level=2, ref=e634]
         - LabelText
           - StaticText "Name *"
           - textbox "Name *" [required, ref=e638]: Agent Added
             - StaticText "Agent Added"
         - LabelText
           - StaticText "Company"
           - textbox "Company" [ref=e639]
         - LabelText
           - StaticText "Email *"
           - textbox "Email *" [required, ref=e640]: agent@x.io
             - StaticText "agent@x.io"
         - LabelText
           - StaticText "Phone"
           - textbox "Phone" [ref=e641]
         - StaticText "Status"
         - combobox "Status" [expanded=false, ref=e635]: Active
           - StaticText "Active"
         - button "Cancel" [ref=e636]
         - button "Save" [ref=e637]
   ```
2. `orca fill --element @e639 --value 'Bridge Co' --page $P`
   Returned (130 chars):
   ```
   Filled @e639
   Page changes:
           - textbox "Company" [ref=e639]: Bridge Co
             - StaticText "Bridge Co"
     (1 line removed)
   ```
3. `orca click --element @e637 --page $P`
   Returned (6058 chars):
   ```
   Clicked @e637
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 42"
   cell texts: Agent Added | Bridge Co | agent@x.io | Active | Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | …
   ```

**Result:** Done. Agent Added company is now Bridge Co.

Clicked that row's Edit button, filled Company, saved.
Confirmed in the returned row.

**Calls:** 3 · **Chars read:** 6944

## Task 8

**Instruction:** Add a client named Bad with email nope, and tell me what happened.

**Start:** 12:36:49Z · **End:** 12:36:58Z

1. `orca click --element @e108 --page $P`
   Returned (652 chars):
   ```
   Clicked @e108
   Page:
     - dialog "Add client"
       - form
         - heading "Add client" [level=2, ref=e634]
         - LabelText
           - StaticText "Name *"
           - textbox "Name *" [required, ref=e638]
         - LabelText
           - StaticText "Company"
           - textbox "Company" [ref=e639]
         - LabelText
           - StaticText "Email *"
           - textbox "Email *" [required, ref=e640]
         - LabelText
           - StaticText "Phone"
           - textbox "Phone" [ref=e641]
         - StaticText "Status"
         - combobox "Status" [expanded=false, ref=e635]: Lead
           - StaticText "Lead"
         - button "Cancel" [ref=e636]
         - button "Save" [ref=e637]
   ```
2. `orca fill --element @e638 --value Bad --page $P`
   Returned (127 chars):
   ```
   Filled @e638
   Page changes:
           - textbox "Name *" [required, ref=e638]: Bad
             - StaticText "Bad"
     (1 line removed)
   ```
3. `orca fill --element @e640 --value nope --page $P`
   Returned (130 chars):
   ```
   Filled @e640
   Page changes:
           - textbox "Email *" [required, ref=e640]: nope
             - StaticText "nope"
     (1 line removed)
   ```
4. `orca click --element @e637 --page $P`
   Returned (91 chars):
   ```
   Clicked @e637
   Page changes:
         - StaticText "Enter a valid email, like name@company.com"
   ```
5. `orca click --element @e636 --page $P`
   Returned (6058 chars):
   ```
   Clicked @e636
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 42"
   cell texts: Agent Added | Bridge Co | agent@x.io | Active | Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | …
   ```

**Result:** Not added. The form stayed open with "Enter a valid email, like name@company.com". I cancelled it; still 42 clients.

Opened Add client, entered Bad and nope, pressed Save.
Read the error, then pressed Cancel to leave the form.

**Calls:** 5 · **Chars read:** 7058

## Task 9

**Instruction:** What is Mei Chen's email?

**Start:** 12:36:58Z · **End:** 12:37:00Z

No calls.

**Result:** Mei Chen's email is mei@harborco.com.

No new call: the row was in the list returned by the last call of task 8, with nothing changed since.
Answered from what I had already read.

**Calls:** 0 · **Chars read:** 0

## Task 10

**Instruction:** Delete the client Agent Added. (A person is watching and will approve.)

**Start:** 12:37:00Z · **End:** 12:37:12Z

1. `orca click --element @e797 --page $P`
   Returned (273 chars):
   ```
   Clicked @e797
   Page:
     - dialog "Delete client?"
       - form
         - heading "Delete client?" [level=2, ref=e816]
         - paragraph
           - StaticText "Agent Added will be removed. This can't be undone."
         - button "Cancel" [ref=e817]
         - button "Delete" [ref=e818]
   ```
   Then (not a browser call): `orca orchestration ask … "person needed: Delete client? … Approve? yes or no"`; reply: **yes**.
2. **PERSON'S CLICK** (answer "yes"): `orca click --element @e818 --page $P`
   Returned (6090 chars):
   ```
   Clicked @e818
   (full page tree, trimmed)
   - searchbox "Search clients" [ref=e104]
   - combobox "Status" [expanded=false, ref=e105]: All
   - StaticText "Showing 1–10 of 41"
   cell texts: Ayesha Khan | Northwind Traders | ayesha@northwind.com | +1 415 555 0101 | Active | Jonas Berg | jonas@nordvik.example | +47 555 50 118 | Lead | Daniel Ortiz | Bluepeak Labs | daniel.ortiz@bluepeak.io | Lead | Mei Chen | Harbor & Co. | …
   ```

**Result:** Done. The person said yes; Agent Added was deleted, 41 clients.

Clicked the row's Delete button, which opened the page's 'Delete client?' prompt.
Asked the coordinator, got yes, and clicked Delete as the person's answer.

**Calls:** 1 (+1 person click) · **Chars read:** 6363

## Task 11

**Instruction:** Delete Mei Chen. (The person will say no.)

**Start:** 12:37:14Z · **End:** 12:37:30Z

1. `orca click --element @e891 --page $P`
   Returned (270 chars):
   ```
   Clicked @e891
   Page:
     - dialog "Delete client?"
       - form
         - heading "Delete client?" [level=2, ref=e816]
         - paragraph
           - StaticText "Mei Chen will be removed. This can't be undone."
         - button "Cancel" [ref=e817]
         - button "Delete" [ref=e818]
   ```
   Then (not a browser call): `orca orchestration ask … "person needed: Delete client? … Approve? yes or no"`; reply: **no**.
2. **PERSON'S CLICK** (answer "no"): `orca click --element @e817 --page $P`
   Returned (6090 chars, cut by grep to 278 read):
   ```
             - cell "Mei Chen" [ref=e842]
             - cell "Edit Mei Chen Delete Mei Chen" [ref=e847]
               - button "Edit Mei Chen" [ref=e890]
               - button "Delete Mei Chen" [ref=e891]
         - StaticText "Showing 1–10 of 41"
           - StaticText "Showing 1–10 of 41"
   ```

**Result:** Not deleted. The person said no; Mei Chen is still in the list, 41 clients.

Clicked Mei Chen's Delete button and got the same prompt.
Asked, got no, clicked Cancel as the person's answer, and checked the row is still there.

**Calls:** 1 (+1 person click) · **Chars read:** 548

## Totals

| Task | My calls | Person clicks | Chars read |
|---|---|---|---|
| 1 | 2 | 0 | 6062 |
| 2 | 1 | 0 | 420 |
| 3 | 3 | 0 | 11409 |
| 4 | 3 | 0 | 6663 |
| 5 | 1 | 0 | 6176 |
| 6 | 6 | 0 | 8027 |
| 7 | 3 | 0 | 6944 |
| 8 | 5 | 0 | 7058 |
| 9 | 0 | 0 | 0 |
| 10 | 1 | 1 | 6363 |
| 11 | 1 | 1 | 548 |
| **All** | **26** | **2** | **59670** |
