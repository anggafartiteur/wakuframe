# Known Issues & Scope Boundaries

This document tracks intentional scope limits, engine notes, and verified testing boundaries in Wakuframe `0.4.0`.

1. **Automated Cross-Browser Verified (Chromium, Firefox, WebKit); Limited Real-Phone Check:**
   All 6 kit pages (`pages/*.html`) and all public website pages are verified automatically in GitHub Actions CI across **Chromium, Firefox, and WebKit** (`320`, `375`, `414`, `768`, `1024`, `1440` px widths + `375px` touch emulation, zero broken layouts/overflow/runtime errors). Checked on real phones (`Samsung Galaxy Flip 5` and `iPhone 17 Pro`) and worked; broader coverage across other phones, tablets, and OS versions remains unverified. Use [docs/REAL-DEVICE-CHECKLIST.md](docs/REAL-DEVICE-CHECKLIST.md) when verifying additional hardware.

2. **Minor Cosmetic Differences Between Engines (Non-Breaking):**
   - **Native form control chrome (`Firefox`, `WebKit`):** Unstyled scrollbars inside `.wk-table-wrap` and `.wk-demo-gallery`, plus default focus/font smoothing metrics in `<select>`/`<input>` controls, reflect native engine rendering (`showcase.html`, `form.html`, `list.html` in CI engine renders).
   - **Mobile checkbox/radio `isMobile` emulation (`Firefox`):** Playwright's `isMobile` context flag is unsupported in Firefox and omitted during Firefox touch runs; layout and tap-target sizing remain verified at `375x812` with `hasTouch: true`.

3. **Tier 2 & Full-Stack Framework Runtimes Not Executed in Build/CI Environment:**
   Python, Ruby on Rails, Go, Java, .NET, Elixir/Phoenix, and Hugo/Jekyll starters (`integrations/`) were not executed because their runtimes are unavailable in this build environment. Likewise, Next.js, Nuxt, SvelteKit, Astro, Express, full Laravel/CodeIgniter apps, and live jsDelivr/unpkg CDN URLs were not booted end-to-end (only `npm pack` + Vite 8 build, `plain-html`, and PHP CLI / `composer validate` / `php -l` / `wakuframe-publish` smoke tests ran).

4. **CSS-Only Tooltips Do Not Auto-Flip at Viewport Edges:**
   Tooltips (`.wk-tooltip` / `[data-wk-tooltip]`) use pure CSS `::after` pseudo-elements without runtime collision detection (plus lightweight tap toggling via `Wakuframe.initTooltips()`). Below `640px`, `--left` and `--right` tooltips reposition above the trigger, but triggers placed directly against the top or side viewport edge may still clip without sufficient margin.

5. **Static Table Sort Headers:**
   `.wk-table-sort` buttons in `pages/list.html` and `pages/showcase.html` provide accessible keyboard/screen-reader column controls and active direction styling, while row sorting itself is left to your backend or application script.

6. **Static Demo Actions & Form Submissions:**
   Demo pages (`pages/form.html`, `pages/list.html`, `pages/login.html`) contain no backend persistence; filter forms, record saves, and login actions demonstrate UI states and toast notifications only.
