# Known Issues & Scope Boundaries

This document tracks intentional scope limits, engine notes, and verified testing boundaries in Wakuframe `0.6.3`.

1. **Automated Cross-Browser Verified (Chromium, Firefox, WebKit); Limited Real-Phone Check:**
   All 6 kit pages (`pages/*.html`), the `pages/showcase.html` compatibility index, all 38 manifest-driven `/demo/<group>/<slug>/` component pages, and all public website pages are verified automatically in GitHub Actions CI across **Chromium, Firefox (sharded into `firefox-site` and `firefox-demo`), and WebKit** (`320`, `375`, `414`, `768`, `1024`, `1440` px widths on site + sampled demo pages, `375`/`1280` across every demo page, `375px` touch emulation, and `dir="rtl"` layout checks at `375px` & `1280px` with zero broken layouts/overflow/runtime errors). Checked on real phones (`Samsung Galaxy Flip 5` and `iPhone 17 Pro`) and worked; broader coverage across other phones, tablets, and OS versions remains unverified. Use [docs/REAL-DEVICE-CHECKLIST.md](docs/REAL-DEVICE-CHECKLIST.md) when verifying additional hardware.

2. **Color Scales `color-mix()` & Legacy Themes Scope:**
   - Full 11-step OKLCH color scales and surface hover/soft tints rely on CSS `color-mix()` (supported cleanly in Chrome 111+, Firefox 113+, Safari 16.2+ without legacy fallbacks).
   - Classic `dist/themes/default.min.css`, `dark.min.css`, and `mint.min.css` remain working and tested for backward compatibility, are marked legacy in docs, and are scheduled for removal before `1.0.0`.
   - **Native form control chrome (`Firefox`, `WebKit`):** Unstyled scrollbars inside `.wk-table-wrap` and `.wk-demo-gallery`, plus default focus/font smoothing metrics in `<select>`/`<input>` controls, reflect native engine rendering (`showcase.html`, `form.html`, `list.html` in CI engine renders).
   - **Mobile checkbox/radio `isMobile` emulation (`Firefox`):** Playwright's `isMobile` context flag is unsupported in Firefox and omitted during Firefox touch runs; layout and tap-target sizing remain verified at `375x812` with `hasTouch: true`.

3. **CI-Verified Real Stacks vs. Unverified Starters:**
   Real-project Chromium smoke tests (`375x812` and `1280x800`, shell/form/table, interactive widgets, persisted dark theme switch, and dynamic fragment re-initialization) are **verified in CI** for **Laravel**, **Vite**, **Django**, and **Static** (`v0.4.0` release zip over HTTP and `file://`). Optional stretches (**CodeIgniter 4** and **Next.js**), **Flask**, **FastAPI**, **Nuxt**, **SvelteKit**, **Astro**, **Express**, and all Tier 2 starters (**Rails**, **Go**, **Java/Spring**, **.NET**, **Elixir/Phoenix**, **Hugo/Jekyll**) remain unverified starters (`not run in CI`). Live package registry installs (`npm`, `Packagist`, `PyPI`) are not yet published.

4. **CSS-Only Tooltips Do Not Auto-Flip at Viewport Edges:**
   Tooltips (`.wk-tooltip` / `[data-wk-tooltip]`) use pure CSS `::after` pseudo-elements without runtime collision detection (plus lightweight tap toggling via `Wakuframe.initTooltips()`). Below `640px`, `--left` and `--right` tooltips reposition above the trigger, but triggers placed directly against the top or side viewport edge may still clip without sufficient margin.

5. **Static Table Sort Headers:**
   `.wk-table-sort` buttons in `pages/list.html` and the live table demo page (`/demo/data-display/table/`) provide accessible keyboard/screen-reader column controls and active direction styling, while row sorting itself is left to your backend or application script.

6. **Static Demo Actions & Form Submissions:**
   Demo pages (`pages/form.html`, `pages/list.html`, `pages/login.html`) contain no backend persistence; filter forms, record saves, and login actions demonstrate UI states and toast notifications only.

7. **Temporary `/id/` Redirect Stubs (Removable Before `1.0.0`):**
   The public website is now English-only. Nine minimal `noindex` HTML redirect stubs remain at the former `/id/` paths (landing, demo hub, support, roadmap, about, docs bridge, blog index, and both former blog posts) forwarding to their English equivalents; they can be removed before `1.0.0`. (`id/blog/feed.xml` was removed without a stub.)
