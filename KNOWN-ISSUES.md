# Known Issues & MVP Boundaries

This document tracks intentional MVP scope limits and known behavioral boundaries in Wakuframe `0.1.0`.

1. **No Live Browser MCP Spot-Check in Build Environment:**
   Chrome DevTools MCP was disconnected during automated build and QA execution. All CSS token rules, WCAG AA contrast ratios, HTML reference integrity, and JS DOM/keyboard interactions were verified programmatically via Node.js (`scripts/qa.mjs`), but visual rendering across Chromium, Firefox, and Safari viewports should be spot-checked directly in a browser.

2. **CSS-Only Tooltips Do Not Auto-Flip at Viewport Edges:**
   Tooltips (`.wk-tooltip` / `[data-wk-tooltip]`) are implemented with pure CSS pseudo-elements (`::after`) without runtime viewport collision detection. Tooltips positioned close to the top or side edges of the viewport may clip unless placed with sufficient margin.

3. **Static Table Sort Headers:**
   `.wk-table-sort` buttons in `pages/list.html` and `pages/showcase.html` provide accessible visual/keyboard controls and active direction indicators, but client-side row sorting is not implemented in JavaScript; sorting is expected to be handled by your backend or application script.

4. **Dark Theme Palette Is Deferred (Hook Only):**
   `src/css/tokens.css` documents the `[data-wk-theme="dark"]` selector hook and structures all downstream CSS around `--wk-*` tokens, but the light neo-brutalist theme is the only shipped palette in this MVP.

5. **Static Demo Actions & Form Submissions:**
   Demo pages (`pages/form.html`, `pages/list.html`, `pages/login.html`) contain no backend persistence. Filter submissions, form actions, and notification triggers demonstrate UI states and toast feedback only.
