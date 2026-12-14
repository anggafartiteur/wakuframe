# Changelog

All notable changes to Wakuframe are documented in this file following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) conventions.

## [0.2.0] - 2026-12-14

### Added
- **Playwright Visual & Touch QA (`scripts/qa-render.mjs`):** Automated Chromium rendering over `file://` across `320`, `375`, `414`, `768`, `1024`, and `1440` px viewports plus `375x812` touch-emulation tests.
- **Mobile-First Hardening:**
  - `--wk-touch-target: 2.75rem` (`44px`) enforced on interactive buttons, nav links, icon triggers, tabs, checkboxes, and switches.
  - `16px` mobile input font sizing under `@media (max-width: 767px), (pointer: coarse)` to prevent iOS Safari focus auto-zoom.
  - `viewport-fit=cover` and `env(safe-area-inset-*)` support for notched viewports.
  - `@media (prefers-reduced-motion: reduce)` support in `src/css/base.css`.
  - Tap-accessible tooltips (`Wakuframe.initTooltips()`), stacked mobile table pattern (`.wk-table--stack`), and fixed mobile bottom navigation (`src/css/components/bottom-nav.css`).
  - Gzip performance budgets enforced in QA (`dist/wakuframe.min.css <= 12 KB`, `dist/wakuframe.min.js <= 8 KB`).
- **CSS `@layer` Cascade & Two-Tier Tokens:**
  - Explicit `@layer tokens, base, layout, components, utilities, overrides;` ordering across core, bundled, and standalone component CSS.
  - Split `tokens.css` into `src/css/tokens-core.css` (`--wk-raw-*`) and `src/css/tokens-semantic.css` (semantic `--wk-*` roles), keeping `src/css/tokens.css` as an `@import` entry.
- **Themes (`themes/`):** Added `themes/default.css`, `themes/dark.css`, and `themes/mint.css` with WCAG AA verified (`>= 4.5:1`) contrast pairs.
- **Modular Build Outputs (`scripts/build.mjs`):** Added `dist/wakuframe-core.{css,min.css}`, per-component `dist/components/*.{css,min.css,js,min.js}`, `dist/themes/*.{css,min.css}`, `dist/wakuframe.esm.js`, and `dist/wakuframe.d.ts`.
- **JS Lifecycle & Custom Events:** Added `Wakuframe.register(name, plugin)`, subtree-scoped `Wakuframe.init(root)` and `Wakuframe.destroy(root)`, and bubbling `wk:*` custom events (`wk:sidebar:*`, `wk:dropdown:*`, `wk:modal:*`, `wk:tab:change`, `wk:toast:show`).
- **Extension Proof & Governance:** Added `docs/EXTENDING.md` and gate example `extensions/callout/` (`callout.css`, `callout.js`) demonstrated on `pages/showcase.html` without editing core CSS/JS.
- **Universal Distribution & Documentation:** Added root `LICENSE` (MIT), root `index.html` redirect for GitHub Pages, complete `package.json` `exports` map & `files` whitelist, Tier 1 & Tier 2 starters under `integrations/` (npm, CDN, Plain HTML, PHP/Composer/Laravel/CodeIgniter, Vite/Next/Nuxt/SvelteKit/Astro/Express, Python, Rails, Go, Java/Spring, .NET, Elixir/Phoenix, Hugo/Jekyll), `docs/INSTALLATION.md`, and `docs/RELEASE-CHECKLIST.md`.
- **Version Alignment:** Updated `wakuframe.config.json` and `package.json` to `0.2.0`.

### Fixed
- Resolved mobile horizontal overflow defects (`wk-tooltip::after` display, `code` URL wrapping, `.wk-grid > *` `min-width: 0`, `<480px` button/input-group/chart wrapping, and `pre` max-width).
- Updated `.wk-card-title`, `.wk-feedback--valid`, and `.wk-swatch--*-soft` foreground pairings to use `inherit` / `--wk-color-ink` for consistent contrast across light and dark themes.

## [0.1.0] - 2026-12-13

### Added
- Initial clean-room MVP of Wakuframe neo-brutalist admin UI kit.
- Core tokens (`src/css/tokens.css`), base reset (`src/css/base.css`), responsive shell layout (`src/css/layout.css`), component stylesheets (`forms.css`, `data-display.css`, `feedback.css`), and utilities (`src/css/utilities.css`).
- Zero-dependency `file://`-compatible IIFE modules (`config.js`, `icons.js` with 34 SVG symbols, `sidebar.js`, `dropdown.js`, `modal.js`, `tabs.js`, `toast.js`, `index.js`).
- Six standalone HTML demo/starter pages (`dashboard.html`, `list.html`, `form.html`, `showcase.html`, `login.html`, `404.html`).
- Zero-dependency Node.js build (`scripts/build.mjs`) and static/mocked-DOM QA audit (`scripts/qa.mjs`).
