# Time Tracker: changelog

What changed in each release of `time-tracker`, newest first. Versions follow [Semantic Versioning](https://semver.org/); each release is tagged `time-tracker-vX.Y.Z` in the stack.

## 1.0.1 - 2026-11-09

**A day never shows more than 24 hours, and every day is Pakistan time.** Run `aistack update`, then "update time tracker setup" in each project to sync its engine.

### Fixed

- A day could add up to more than 24 hours (`Fri 6 Nov 25h 47m`): the multipliers, manual hours and several computers' time were added on top of the measured day with no limit. A day now holds at most 24 hours. Over it, every task on the day shrinks by the same share, so the day reads 24h and its work types keep their proportions, in each computer's timesheet, on the merged PDFs and in the hour budget. The timesheet and the update say what it came to (`Capped from 25h 47m to 24h`); the PDF just shows 24h.
- Manual hours that would take a day past 24 hours (every computer's time on it together) are refused, with how much room is left, in the hours given too when the day's multiplier differs.

### Changed

- Every day runs midnight to midnight in Pakistan Standard Time (`Asia/Karachi`), whatever the computer's clock is set to; setup writes it, and work after midnight PKT counts on the next day. A project set up in another zone switches on its next collect and records the day as `pktFrom` in `config.json`. Days before it keep the hours they already recorded, so PDFs already sent don't change. The check shows which zone the days are in.

## 1.0.0 - 2026-11-05

**The first release with its own version: Time Tracker as it is in aistack 0.34.0.** From now on a change to it is its own release (`time-tracker-vX.Y.Z`), shown in aistack as `1.0.0 → 1.1.0`, and no longer bumps aistack itself.

Its history before 1.0.0 is in the stack's root `CHANGELOG.md`.
