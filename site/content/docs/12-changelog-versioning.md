---
title: Changelog & Versioning
description: Pre-1.0 Semantic Versioning policy, API stability rules, and summary of v0.1.0 through v0.7.2 releases.
group: Reference
order: 12
slug: changelog-versioning
---

## Pre-1.0 Semantic Versioning Policy

Wakuframe follows Semantic Versioning (`0.MINOR.PATCH` while pre-1.0) and [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) formatting in [CHANGELOG.md]({{root}}CHANGELOG.md).

- **Pre-1.0 status (`v0.7.2`):** Wakuframe has not yet reached `v1.0.0`. Additive features bump `MINOR`, fixes bump `PATCH`, and breaking adjustments may still occur prior to `1.0.0`.
- **API stability surface:** Within a `0.x` minor series (and across `1.x+` major releases), public `.wk-*` class names, semantic `--wk-*` tokens, `data-wk-*` attribute hooks, `window.Wakuframe` methods, and `wk:*` custom event names are treated as public API and will not be changed without a deprecation notice in `CHANGELOG.md`.
- **Single-source version sync:** `wakuframe.config.json` and `package.json` share the authoritative version string (`0.7.2`), compiled into `src/js/config.js` and `dist/` on every `node scripts/build.mjs` run.

## Release Summary

### `v0.7.2` (2026-12-29)

- **Dropdown Focus Ring Token:** Switched `.wk-dropdown-item:focus-visible` and `--danger:focus-visible` to explicitly reference `var(--wk-role-primary-on-fill)` and `var(--wk-role-danger-on-fill)`, and added the dropdown focus ring check to the `6×2` contrast matrix.
- **Interactive Color Swatch Pages:** Rebuilt `docs/colors/` and `demo/start/colors/` from `palettes/colors.json` with live themed roles, fixed families, extras, and grays, click/Enter copy with clipboard fallback, and opt-in `dist/colors/utilities.min.css` loaded only on those two pages.

### `v0.7.1` (2026-12-29)

- **Fixed Color Set & 6 Themes:** Replaced old palette-relative hues with a fixed color set (`palettes/colors.json`: 12 families × 5 steps + nickname aliases, 8 extras, 9 grays) and 6 dual-mode themes (`pop`, `candy`, `acid`, `retro`, `forest`, `ocean`), plus opt-in `dist/colors/utilities.min.css`.
- **Contrast Fixes & Expanded Matrix:** Fixed dropdown focus ring contrast in dark mode, switched valid/invalid borders to role ink, honored per-role `onFill` (`Milk` on `retro` `danger` and `forest` `primary`), and enforced `border` on `surface`, `ink-muted`, `ink-inverse`, `hover`, and `soft` across all 6 themes × 2 modes.
- **Breaking Changes:** Removed `azure`, `indigo`, old `--wk-hue-*` tokens, 11-step OKLCH scales, and the `primary`/`secondary` pickers (`data-wk-primary`/`data-wk-secondary`, `Wakuframe.theme.HUES`, `ThemeHue`). Old stored `primary`/`secondary` prefs are ignored safely.

### `v0.7.0` (2026-12-26)

- **Typography & Corner Radius Presets:** Added `System` default plus 6 curated fonts (`data-wk-font`, allowlisted on-demand Google Fonts loader with `data-wk-font-load="off"` opt-out), 4 corner radius presets (`0`/`4`/`8`/`12px`) with `--wk-radius-inner`, unified `wk-theme-prefs` persistence (backward compatible with older prefs), updated `theme-panel` & `Copy settings`, and raised `theme.min.js` budget (`2048 B` → `2432 B`).

### `v0.6.6` (2026-12-21)

- **Pop Classic Warning & Light Inks:** Moved Pop Classic `warning` (light and dark) from yellow to the existing `orange` hue tokens (`#FF9F43` fill, `#A14F00` light ink, `#FFAA57` dark ink) and tuned light yellow ink from `#7A681D` to `#855C00` (warmer amber-brown, `5.76:1` on paper) with regenerated OKLCH scales and color snapshot.
- **Ko-fi Support & Footer-Only Trakteer:** Switched primary support placements (header, mobile drawer, hero, landing support section, docs sidebar, support page, and footers) to a plain Ko-fi ("Buy Me a Coffee") button image, kept Trakteer as an optional second-choice link in the shared site footer only, removed tracking/cookies wording from public pages and `theme-panel`, and added QA checks enforcing those rules.

### `v0.6.5` (2026-12-21)

- **Simplified Demo Navigation & `nav-submenu` Component:** Added optional `dist/components/nav-submenu.min.css` (`703 B` gzip, logical CSS), unified the nested `Components` → group → component sidebar across `pages/{dashboard,list,form,showcase}.html` (with demo-deletion comment) and `/demo/<group>/<slug>/`, removed `Components` from landing header, renamed hero CTA to `Demo hub`, and added `View live demo` on the demo hub.
- **Skip-Link Fix, Landing Previews & Blog Cleanup:** Fixed `.wk-site-skip` focus reveal under `prefers-reduced-motion: reduce`, replaced undefined `.wk-skip-link` on demo pages, upgraded landing **What you get** to 4 larger `landingPreview` blocks (`stat-card`, `table`, `input`, `alert`), removed the registry status card from `index.html`, and removed remaining testing/count claims from both blog posts.

### `v0.6.4` (2026-12-21)

- **Focused Landing Page & Inline Theme Studio:** Added `Wakuframe.themePanel.mount(container)` (`[data-wk-theme-panel-inline]`) synced with the floating dialog, a live admin preview beside the inline controls, `Copy settings` (emitting only non-default `<html>` attributes), and 4 curated manifest examples (`input`, `checkbox-radio`, `tabs`, `progress`).
- **Public Claims Cleanup:** Hero badge shows `v<version> · Updated <Mon D, YYYY>` linking to this page; removed public testing/count/clean-room/`MIT` claims, `Mobile & accessibility`, `Status & roadmap`, `/roadmap/` (redirect stub to `/blog/`), `Roadmap` nav/footer links, and `Known Issues` footer links. Replaced the browser matrix on `Accessibility & Browsers` with a plain **Browser support** section.

### `v0.6.3` (2026-12-21)

- **Light Yellow Default Look & English-Only Site:** Default state switched to Pop Classic light mode with yellow primary (`System` stays selectable), removed Indonesian public site pages (keeping 9 `/id/` redirect stubs; kit `STRINGS.id` intact), and reworked the landing hero CTAs.

### `v0.5.0` (2026-12-15)

- **Modular Size Budgets (`budgets.json`):** Added `dist/wakuframe-core.{js,min.js}`, enforced per-component and theme gzip limits in `scripts/build.mjs` & `scripts/qa.mjs`, and added standalone CSS/JS isolation checks while keeping full `dist/wakuframe.*` bundles compatible.
- **CI Real-Stack Smoke Tests (`tests/stacks/`):** Verified real **Laravel**, **Vite**, **Django**, and **Static** (`v0.4.0` release zip over HTTP & `file://`) apps in GitHub Actions Chromium checks (`375px` & `1280px`, persisted theme switch, dynamic fragment `Wakuframe.init()`).
- **Validated Roadmap & Real-Phone Checklist:** Published [docs/ROADMAP.md]({{root}}docs/ROADMAP.md) and [docs/REAL-DEVICE-CHECKLIST.md]({{root}}docs/REAL-DEVICE-CHECKLIST.md).

### `v0.4.0` (2026-12-15)

> Release tag history note: `v0.3.1` and `v0.3.2` were never tagged; `v0.4.0` was the next release tag after `v0.2.0`.

- **Cross-Browser CI Matrix (Chromium, Firefox, WebKit):** Added `.github/workflows/ci.yml` (`fast` + 3-engine `browsers` jobs across `320px`–`1440px` + `375px` touch emulation) and `--engines` / `--trace` flags in `scripts/qa-render.mjs` and `scripts/qa-site.mjs`, plus [docs/TESTING.md]({{root}}docs/TESTING.md) and [docs/REAL-DEVICE-CHECKLIST.md]({{root}}docs/REAL-DEVICE-CHECKLIST.md).
- **Cross-Browser Fixes:** Wrapped `.wk-btn-group` below `480px`, added WebKit `touchstart` outside-tap closure on dropdowns and tooltips, scaled small-phone `h1` headings at `320px`, and avoided async `navigator.clipboard` hangs over `file://`.

### `v0.3.2` (2026-12-15)

- **Version & Install Link Alignment:** Updated `package.json`, `wakuframe.config.json`, `dist/`, footers, `README.md`, and docs to `0.3.2`, while keeping public CDN and Release links pinned to the latest existing tag (`v0.2.0`) until `v0.3.2` is tagged.
- **Per-Language Feeds & Friendly Blog Tags:** Split RSS feeds into `/blog/feed.xml` (EN) and `/id/blog/feed.xml` (ID) with build-time `lastBuildDate`, renamed tags to `story`, `looks`, `mobile`, `devlog`, `release` with redirect stubs on old tag URLs, and shortened Indonesian post titles.
- **Plain Landing Copy:** Reordered Get Started (`1`, `2`, `3`), updated hero/stat tiles/Section 04/Roadmap wording in EN and ID, enforced first-person voice (`I`/`aku`), and expanded the non-technical avoided-terms check.

### `v0.3.1` (2026-12-15)

- **Site Copy, Compact Gallery & Blog Voice:** Rewrote public copy for plain readability, replaced tall mobile screenshots with `1024x768` `4:3` crops in a single-row swipeable gallery, and rewrote the 4 seed devlogs in first-person voice.

### `v0.2.0` (2026-12-14)

- **Playwright Visual & Touch QA (`scripts/qa-render.mjs`):** Automated Chromium rendering across `320`, `375`, `414`, `768`, `1024`, and `1440` px viewports plus `375x812` touch-emulation tests.
- **Mobile-First Hardening:** Enforced `--wk-touch-target: 2.75rem` (`44px`), `16px` mobile inputs, `viewport-fit=cover` + `env(safe-area-inset-*)`, `prefers-reduced-motion`, tap-accessible tooltips (`Wakuframe.initTooltips()`), `.wk-table--stack`, `.wk-bottom-nav`, and strict gzip budgets (`<= 12 KB` CSS, `<= 8 KB` JS).
- **CSS `@layer` & Two-Tier Tokens:** Added `@layer tokens, base, layout, components, utilities, overrides;` and split `tokens.css` into `tokens-core.css` (`--wk-raw-*`) and `tokens-semantic.css` (`--wk-*`).
- **Themes & Modular Bundles:** Added `default`, `dark`, and `mint` themes (`dist/themes/`), `dist/wakuframe-core.*`, per-component `dist/components/*`, `dist/wakuframe.esm.js`, and `dist/wakuframe.d.ts`.
- **JS Lifecycle & Custom Events:** Added `Wakuframe.register()`, subtree-scoped `Wakuframe.init(root)` and `Wakuframe.destroy(root)`, and bubbling `wk:*` custom events.
- **Extension Gate & Starters:** Added `docs/EXTENDING.md`, `extensions/callout/`, `docs/INSTALLATION.md`, `docs/RELEASE-CHECKLIST.md`, `LICENSE` (MIT), and Tier 1 & Tier 2 starters under `integrations/`.

### `v0.1.0` (2026-12-13)

- Initial MVP of Wakuframe neo-brutalist admin UI kit.
- Core tokens, base reset, responsive `.wk-shell` layout, form/data-display/feedback components, and utilities.
- Zero-dependency `file://`-compatible IIFE modules (`config.js`, `icons.js` with 34 SVG symbols, `sidebar.js`, `dropdown.js`, `modal.js`, `tabs.js`, `toast.js`, `index.js`).
- Six standalone demo pages (`pages/dashboard.html`, `list.html`, `form.html`, `showcase.html`, `login.html`, `404.html`).
- Zero-dependency Node.js build (`scripts/build.mjs`) and static/mocked-DOM QA audit (`scripts/qa.mjs`).
