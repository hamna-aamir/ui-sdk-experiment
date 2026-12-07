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
- 2026-12-07 · T-003 · "hidden" proved by reading the attribute while author CSS (display:flex/block) kept it on screen → prove hidden things by computed display or box size, never the attribute alone
- 2026-12-07 · T-003 · focus returned to a button the add had just hidden (empty state) → after any action that changes the list, check document.activeElement is a visible control
