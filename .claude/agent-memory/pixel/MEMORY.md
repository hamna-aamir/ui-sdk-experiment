# Pixel lessons
- Orca tab in the background (another job's tab active) → real :hover and :focus-visible never match; copy the page's own :hover/:focus-visible rules onto a class at shot time and say so (T-007)
- `orca viewport` resets on goto, and setting it again fires resize, which closes open menus → set the viewport before and after goto, then open menus by eval (T-007)
- Hover shot by forced class on an element with a colour transition → wait past the transition (sleep 0.4) before the screenshot, and read the computed colour (T-007)
- Changing demo text in a fixed-layout table → check row heights at 1440 after; long unbroken emails wrap mid-word (overflow-wrap:anywhere) (T-007)
