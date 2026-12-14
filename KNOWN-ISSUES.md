# Known Issues & Scope Boundaries

This document tracks intentional scope limits and verified testing boundaries in Wakuframe `0.2.0`.

1. **Playwright Rendering Verified in Chromium Only (Firefox/WebKit Not Installed):**
   All 6 demo pages (`pages/showcase.html`, `dashboard.html`, `list.html`, `form.html`, `login.html`, `404.html`) plus `integrations/plain-html/index.html` were rendered via headless Chromium (`scripts/qa-render.mjs`) at `320`, `375`, `414`, `768`, `1024`, and `1440` px widths (0 console errors, 0 horizontal overflow, 375px touch tests passing). Firefox and WebKit binaries were not installed in this build environment, so Gecko/WebKit visual checks remain unverified.

2. **Tier 2 & Full-Stack Framework Runtimes Not Executed in Build Environment:**
   Python, Ruby on Rails, Go, Java, .NET, Elixir/Phoenix, and Hugo/Jekyll starters (`integrations/`) were not executed because their runtimes are unavailable in this build environment. Likewise, Next.js, Nuxt, SvelteKit, Astro, Express, full Laravel/CodeIgniter apps, and live jsDelivr/unpkg CDN URLs were not booted end-to-end (only `npm pack` + Vite 8 build, `plain-html`, and PHP CLI / `composer validate` / `php -l` / `wakuframe-publish` smoke tests ran).

3. **CSS-Only Tooltips Do Not Auto-Flip at Viewport Edges:**
   Tooltips (`.wk-tooltip` / `[data-wk-tooltip]`) use pure CSS `::after` pseudo-elements without runtime collision detection (plus lightweight tap toggling via `Wakuframe.initTooltips()`). Below `640px`, `--left` and `--right` tooltips reposition above the trigger, but triggers placed directly against the top or side viewport edge may still clip without sufficient margin.

4. **Static Table Sort Headers:**
   `.wk-table-sort` buttons in `pages/list.html` and `pages/showcase.html` provide accessible keyboard/screen-reader column controls and active direction styling, while row sorting itself is left to your backend or application script.

5. **Static Demo Actions & Form Submissions:**
   Demo pages (`pages/form.html`, `pages/list.html`, `pages/login.html`) contain no backend persistence; filter forms, record saves, and login actions demonstrate UI states and toast notifications only.
