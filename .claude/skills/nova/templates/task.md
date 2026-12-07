# <id> · <title>

Lane: QUICK | FULL | FAST | HOTFIX
Status: INTAKE
Requested by: <a person on the team list, never a member>
PRD: <R-### | none>
Type: <feature | bug | chore>
Opened: <YYYY-MM-DD>
Updated: <YYYY-MM-DD>
Board note: <about 100 characters, plain words, what the board shows>
Tokens: 0k · 0 runs
Screens: <screens or routes this touches>
History: project-management/nova/tasks/<id>/history.md (closed findings, old QA passes, finished rescue rounds, older Log lines)

<!-- This file is the CURRENT STATE only; keep it under about 150 lines. Note moves anything finished to history.md at each station change. The top block, Brief, Acceptance, Approvals and History are what the board shows people; never name a member there. -->

## Brief
<what, for whom, in which moment; what the product does here today and must not lose; cite files and the PRD's requirements. QUICK and HOTFIX: the requester's words, word for word>

## Acceptance
- [ ] <checkable statement>

## Out of scope
<explicit>

## Design
Tool: <figma | code>
Where: <Figma links with node ids | tool: code, the dev-only route <screens>/design-preview/<id>/ or project-management/nova/tasks/<id>/mockups/>
Design system changes:
References:
Skills used:
Hand-off: project-management/nova/tasks/<id>/handoff/ (spec.md + images, written after approval)
Open questions for Nova:
Rework change list:

## Design QA
QA passes: 0 · fails: 0 · last full: - · re-checks since full: 0
<check: the latest pass only, plus findings still open>

## Research
<scout: ### Pre-build (5a), ### Addendum (5a), ### BLK-n · rescue r/2; closed rounds become one line pointing to history.md>

## Build
Blockers: <none | BLK-n · symptom · visit v · rescue r/2 · open|fixed|workaround|escalated>
Files touched:
Research used:
Components added/changed:
Checks:
Verified: <QUICK: yes · what you did → what happened · shot or .txt | no · what blocked · to check: what to click>
Shots: project-management/nova/tasks/<id>/shots/
Checklist:
<Build fills each item with its own evidence; Check re-checks it at station 6>
Open questions:
Deviations from the design:
Release note:
Rework change list:

## Build QA
QA passes: 0 · fails: 0 · last full: - · re-checks since full: 0
<check: the latest pass only, plus findings still open>

## Approvals
<one line per approval, each round kept, people's names only:>
<- Design: approved YYYY-MM-DD by <name>: "<notes>" | not gated, checked YYYY-MM-DD>
<- Team: approved YYYY-MM-DD by <name>, done | sent to <client>: "<notes>" (a teammate who is not the requester; on a HOTFIX the requester may approve their own; done = no client step, sent to = station 10)>
<- Client: approved YYYY-MM-DD by <name>: "<notes>">
<- Checked: YYYY-MM-DD by <name>: "<notes>" (a person saw it working when the crew couldn't: NOT VERIFIED)>
Waivers: <none>

## Where to see it
<written at station 8, one line per place: - [label](url): a Figma link with its node id for each design change, the Vercel URL of each changed page for each code change>

## Commit
<Note's message draft, then the hash>

## History
<what the board shows people, oldest first: - YYYY-MM-DD · <team | client> · <name> asked for changes: "<notes>">

## Log
<the last 5 lines only; older lines move to history.md>
- <ISO time> · INTAKE opened
<!-- dispatch lines: <time> · station <n> · <member> · model: <opus|sonnet|haiku> · mode: <FULL|PARTIAL> -->
