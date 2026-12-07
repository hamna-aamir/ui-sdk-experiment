# Build lessons

- Orca browser click on an element below the fold fails ("outside the viewport") and a script that ignores the error looks like it did nothing → set `orca viewport` first and `scrollintoview` before each click, and check `ok` (T-003)
- `orca reload` resets the viewport to the pane size → set the viewport again after every reload (T-003)
- Testing a localStorage page in the browser would touch the user's saved data → serve it on a fresh local port so the origin starts empty (T-003)
- Moving a phone-only flex rule off a shared desktop rule can let a lower-specificity `gap` (e.g. the card grid gap) take over → re-measure the phone layout after any desktop CSS change (T-004)
- `dialog.close(value)` fires its close event later, so a read right after it in one eval sees the old list → await a tick (or re-read in a second eval) before judging a delete (T-006)
- Orca tab without window focus: real hover matches but Tab never gives `:focus-visible` (document.hasFocus() false) → one `orca mouse click` on blank page space first, then Tab (T-007)
- ui-sdk no-build page: ui-sdk.dev/web.js has no agent entry, and a bridge from a second core copy sees nothing → load components and agent from one esm.sh @ui-sdk/web@<version> and check agent.snapshot() is not [] (T-008)
- ui-sdk bridge counts controls behind a modal when resolving a label → same-named page controls make dialog steps ambiguous; use "dialog > Label" or give one a word the other lacks (T-008)
