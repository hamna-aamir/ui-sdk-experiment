# Lessons

What the crew learned the hard way. Every member reads this at the start of a job.
Newest first, one line each:

`- <YYYY-MM-DD> · <id> · <what went wrong> → <what to do instead>`

When three lessons from at least two tasks are the same kind of miss, however each is
worded, Nova replaces them with one Standing rule, a check someone can run:

`- **<short-name>** · <the check that would have caught them all> (<task ids>)`

Pixel and Build tick every Standing rule by name in their pre-check, and Check holds the
work to them.

## Standing rules

## Lessons
- 2026-12-10 · T-019 · a blind fair-test rework read Build's memory because its dispatch line said only 'follow the Fair-test rules in your task file' while build.md says to read memory first → every job line of a blind build, reworks included, says 'Do NOT read .claude/agent-memory/build/' in so many words
- 2026-12-10 · T-019 · the page guarded the agent's setValue on the date picker but not the inner date-input's clear and setValue or the picker's setMonth, so an agent could stall the bridge or save a date the field didn't show → list every bridge entry the kit exposes for a field (snapshot) and guard and test each one, not only the one the page uses
- 2026-12-10 · T-017 · the date field went through two design rounds and both builds before Hamna saw it as a control and asked for a date picker → when a brief names a control people pick from (a date, a colour, a file), show the team the control itself at the design gate and ask whether it is typed, picked or both
- 2026-12-10 · T-017 · the brief named a date field and the design swapped it for a typed text field on its own call, so the team's answer meant a redraw after design QA → when a design wants a different control from the one the brief names, ask before drawing it
- 2026-12-08 · T-015 · clean.mjs finish deleted the pictures and logs a report in research/ links to (it only reads task documents), and the move to done/ broke the report's paths → for a task whose output is a report, point the report at tasks/done/<id>/ before Finish and restore anything the clean-up removes that the report cites
- 2026-12-08 · T-014 · build QA passed a kit date field that saves 31 Feb as 3 Feb 0006 and a number field that turns -5 into 5 and 1e3 into 13 → at build QA, feed every date and number field impossible and odd values (31 Feb, 0, -5, 1e3, paste) and read what is saved, not only what is shown
- 2026-12-08 · T-015 · the agent under test read a task list that also held the expected answers, so its run was not blind → give an agent under test only the instructions; keep the answers in a separate file it is told not to open
- 2026-12-08 · T-012 · raw colours left in a mock (#fff on filled controls, SVG glyph strokes, a shadow) → every colour, white-on-fill and icon strokes included, is a token before design QA
- 2026-12-08 · T-012 · hand-off notes leaned on a file the builders may not open (crm.html) and on values only the mock's code held → when builders work blind, spec.md restates every value, copy string and the sample data
- 2026-12-07 · T-003 · "hidden" proved by reading the attribute while author CSS (display:flex/block) kept it on screen → prove hidden things by computed display or box size, never the attribute alone
- 2026-12-07 · T-003 · focus returned to a button the add had just hidden (empty state) → after any action that changes the list, check document.activeElement is a visible control
