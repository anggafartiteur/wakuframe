# Known Issues & Scope Boundaries

This document tracks intentional scope limits and browser notes in Wakuframe `0.6.5`.

1. **Color Scales `color-mix()` & Legacy Themes Scope:**
   - Full 11-step OKLCH color scales and surface hover/soft tints rely on CSS `color-mix()` (supported in Chrome 111+, Firefox 113+, Safari 16.2+ without legacy fallbacks).
   - Classic `dist/themes/default.min.css`, `dark.min.css`, and `mint.min.css` remain working for backward compatibility, are marked legacy in docs, and are scheduled for removal before `1.0.0`.
   - **Native form control chrome (`Firefox`, `WebKit`):** Unstyled scrollbars inside `.wk-table-wrap` and `.wk-demo-gallery`, plus default focus/font smoothing metrics in `<select>`/`<input>` controls, reflect native engine rendering.

2. **Package Registries:**
   Public package registry installs (`npm`, `Packagist`, `PyPI`) are not yet published. Install via GitHub Releases, jsDelivr GitHub CDN, or copied `dist/` files.

3. **CSS-Only Tooltips Do Not Auto-Flip at Viewport Edges:**
   Tooltips (`.wk-tooltip` / `[data-wk-tooltip]`) use pure CSS `::after` pseudo-elements without runtime collision detection (plus lightweight tap toggling via `Wakuframe.initTooltips()`). Below `640px`, `--left` and `--right` tooltips reposition above the trigger, but triggers placed directly against the top or side viewport edge may still clip without sufficient margin.

4. **Static Table Sort Headers:**
   `.wk-table-sort` buttons in `pages/list.html` and the live table demo page (`/demo/data-display/table/`) provide accessible keyboard/screen-reader column controls and active direction styling, while row sorting itself is left to your backend or application script.

5. **Static Demo Actions & Form Submissions:**
   Demo pages (`pages/form.html`, `pages/list.html`, `pages/login.html`) contain no backend persistence; filter forms, record saves, and login actions demonstrate UI states and toast notifications only.

6. **Temporary `/id/` Redirect Stubs (Removable Before `1.0.0`):**
   The public website is now English-only. Nine minimal `noindex` HTML redirect stubs remain at the former `/id/` paths (landing, demo hub, support, roadmap, about, docs bridge, blog index, and both former blog posts) forwarding to their English equivalents; they can be removed before `1.0.0`. (`id/blog/feed.xml` was removed without a stub.)
