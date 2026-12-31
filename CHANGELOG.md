# Changelog

All notable changes to Wakuframe are documented in this file following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) conventions.

## [0.8.1] - 2026-12-31

### Added
- **Packagist Packaging (`wakuteka/wakuframe`):** Added root `composer.json` (`type: "library"`, MIT, no hard-coded version) and `.gitattributes` `export-ignore` rules so Composer installs include only `dist/`, `src/`, `palettes/`, `themes/`, `composer.json`, `LICENSE`, `README.md`, `THIRD-PARTY-NOTICES.md`, `CHANGELOG.md`, and `wakuframe.config.json`.
- **PyPI Packaging (`wakuframe`):** Added `python/pyproject.toml`, `python/wakuframe/__init__.py` (`get_static_dir()`, `get_assets_dir()`), `scripts/build-pypi.mjs` (builds sdist and wheel directly from `dist/` with version synced from `wakuframe.config.json`, no committed duplicate), and `.github/workflows/publish-pypi.yml` (trusted publishing via OIDC, `environment: pypi`).

## [0.8.0] - 2026-12-30

### Changed
- **npm Package Preparation:** Updated `package.json` metadata (`version: 0.8.0`, `description`, `keywords`, `homepage`, `repository`, `bugs`, and `sideEffects` covering `./dist/**/*.js`) and removed `budgets.json` from `files` in preparation for first manual publish to npm.
- **Public Registry Copy Cleanup:** Removed Packagist and PyPI `"coming soon"` wording from public site pages (`scripts/site.mjs`, `site/content/docs/01-introduction.md`, `site/content/docs/02-quick-start.md`, `site/content/docs/03-installation.md`, `docs/INSTALLATION.md`).

## [0.7.3] - 2026-12-29

### Changed
- **Sentence-Case Defaults (Manual Uppercase):** Removed baked-in `text-transform: uppercase` and wide `letter-spacing` from labels, table headers, badges, stat labels, pills, chart labels, submenu headings, theme-panel labels, and site section kickers/footer headings (kept `uppercase` on `.wk-avatar` initials and kept `.wk-uppercase` utility for manual opt-in).
- **Quieter Landing Hero & Site Cards:** Simplified hero actions to two buttons (`Get started` and `Demo hub`), keeping Ko-fi in header, Support section, and footer only; removed trailing periods from the hero headline and preview caption; removed redundant badges from the landing mini-admin stat cards and `Why Wakuframe` cards; and added explicit comparison labels to mini-admin deltas.
- **Restrained Chart & Dashboard Telemetry:** Default `.wk-chart-bar` fill now uses `var(--wk-color-surface-muted)` so only the highlighted peak bar carries the accent color (`Fri`); updated dashboard chart axis labels to sentence case (`Mon`–`Sun`); calmed dashboard progress bars to `--primary` (with `--warning` for database pool utilization at `65%`); standardized stat card delta comparisons (`vs 30d`, `vs 24h`); shortened search placeholders; and refreshed static fallback versions to `v0.7.3`.
- **Refreshed Preview Screenshots:** Re-captured `assets/site/screenshots/{dashboard,list,form,showcase}-crop.jpg` at `v0.7.3` (`1024×768`) without the floating theme button overlapping content.

## [0.7.2] - 2026-12-29

### Fixed
- **Dropdown Focus Ring Token:** Switched `.wk-dropdown-item:focus-visible` and `.wk-dropdown-item--danger:focus-visible` in `src/css/components/feedback.css` to explicitly reference `var(--wk-role-primary-on-fill)` and `var(--wk-role-danger-on-fill)`, and added the primary/danger dropdown focus ring check to the build-time `6×2` contrast matrix (`scripts/lib/color-matrix.mjs`).

### Changed
- **Interactive Color Swatch Pages (`docs/colors/`, `demo/start/colors/`):** Rebuilt both pages from `palettes/colors.json` with live themed role swatches, all 12 fixed color families (`100`–`500`), extras, and gray (`100`–`900`). Each swatch is keyboard accessible and copies its CSS variable on click or Enter (with clipboard fallback), loading optional `dist/colors/utilities.min.css` only on those two pages.

## [0.7.1] - 2026-12-29

### Added
- **Fixed Color Set (`palettes/colors.json` → `src/css/tokens-core.css`):** Replaced old palette-relative hues with a single fixed color set that never changes with the theme: 12 families × 5 steps (`100`–`500`) with nickname aliases, 8 extras (`mist`, `denim`, `wisteria`, `violet`, `iris`, `watermelon`, `apricot`, `pistachio`), and 9 grays (`gray-100`–`gray-900`).
- **6 Dual-Mode Themes (`pop`, `candy`, `acid`, `retro`, `forest`, `ocean`):** Added `Retro Diner`, `Forest Market`, and `Ocean Club` alongside updated `Pop Classic`, `Candy Pastel`, and `Acid Mono`. Each theme maps only `primary`, `secondary`, `success`, `warning`, `danger`, `info`, `black` (`gray-900`), `white` (`Milk`), and page neutrals.
- **Opt-In Color Utilities (`dist/colors/utilities.{css,min.css}`):** Generated `.wk-bg-*`, `.wk-text-*`, and `.wk-border-*` for all fixed colors and nickname aliases without bloating core or full bundles.

### Changed
- **Theme Panel (`Try the colors`):** Renamed `"Palette"` to `"Theme"` (`"Palet"` → `"Tema"` in ID), updated the 6-theme grid, and kept `Theme`, `Mode`, `Font`, `Corners`, `Reset`, and `Copy settings`.
- **Contrast Fixes & Expanded Matrix:** Dropdown item focus rings now use `var(--wk-color-primary-ink)` (and `var(--wk-color-danger-ink)` for danger items) for high contrast in dark mode; valid/invalid field and feedback borders now use `var(--wk-role-success-ink)` / `var(--wk-role-danger-ink)`; `palette-gen.mjs` now honors each role's actual `onFill` (white text on `retro` `danger` and `forest` `primary`); and the build-time `6×2` matrix now enforces `border` on `surface`, `ink-muted`, `ink-inverse`, `hover`, and `soft`.
- **Size Budgets (`budgets.json`):** Replaced `hues.min.css` and `scales.min.css` with opt-in `utilities.min.css` (`3264 B`), added `retro`/`forest`/`ocean` (`768 B`), tightened `pop`/`candy`/`acid` to `768 B` and `palettes.min.css` to `1536 B`.

### Removed (Breaking Changes)
- **Removed `azure`, `indigo`, all old `--wk-hue-*` tokens, and 11-step OKLCH scales (`dist/colors/{hues,scales}.*`):** Old color names (`blue`, `purple`, `pink`, `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `cyan`) now resolve to the color with that nickname in `palettes/colors.json`.
- **Removed `primary` / `secondary` pickers, `data-wk-primary` / `data-wk-secondary` options, `ThemeHue`, and `HUES` from `Wakuframe.theme` and `Copy settings`:** Old stored `primary`/`secondary` keys in `wk-theme-prefs` are ignored silently without errors.

## [0.7.0] - 2026-12-26

### Added
- **Font Family Presets (`data-wk-font`):** Added `System` default plus 6 optional curated fonts (`Space Grotesk`, `Plus Jakarta Sans`, `Outfit`, `Bricolage Grotesque`, `IBM Plex Sans`, `JetBrains Mono`) wired through `--wk-font-sans` / `--wk-font-mono` tokens and loaded on demand from Google Fonts strictly via an internal allowlist (`<html data-wk-font-load="off">` opts out for self-hosting).
- **Corner Radius Presets (`data-wk-radius`) & Nested Radii:** Added `0px` (default), `4px`, `8px`, and `12px` presets plus derived `--wk-radius-inner` for nested card/modal headers & footers, progress bars, dropdown items, button/input groups, and site containers, while keeping radios, switches, avatars, and shot dots at their fixed shapes.
- **Unified Preferences & Updated Copy Settings:** Extended `theme-init.js`, `Wakuframe.theme`, `theme-panel` (floating & inline), and `Copy settings` with `font` and `radius` persistence (backward compatible with older `wk-theme-prefs` values; invalid values fall back to `system` / `0`). Updated `dist/wakuframe.d.ts` and `THIRD-PARTY-NOTICES.md`.

### Changed
- **Budget Update (`dist/components/theme.min.js`):** Adjusted enforced budget from `2048 B` to `2432 B` gzip (`+121 B` headroom over `2311 B`) to accommodate the allowlisted Google Fonts loader and font/radius preferences (recorded in `DECISIONS.md`).

## [0.6.6] - 2026-12-21

### Changed
- **Pop Classic Warning Moves to Orange:** Mapped the Pop Classic `warning` role (light and dark) and semantic default (`--wk-role-warning-*`) to the existing `orange` hue tokens (`#FF9F43` fill, `#111111` on-fill, `#A14F00` light ink, `#FFAA57` dark ink) so `warning` is clearly distinct from the yellow `primary` role. Added `orange` to `CORE_ROLE_HUES` so core-only bundles define `--wk-hue-orange-*`.
- **Warmer Light Yellow & Orange Inks:** Tuned Pop Classic light yellow ink from `#7A681D` to `#855C00` (`5.76:1` on paper, `5.95:1` on card) and orange ink from `#995F28` to `#A14F00` (`5.59:1` on paper, `5.78:1` on card), regenerating 11-step OKLCH scales and updating the color snapshot to `tests/snapshots/v0.6.6-colors.json`.
- **Ko-fi Primary Support & Footer-Only Trakteer:** Switched primary support placements (top-right header, mobile drawer, hero, landing `#support` box, docs sidebar, support page, and footers) to a plain Ko-fi ("Buy Me a Coffee") button image, kept Trakteer strictly as an optional second-choice link in the shared site footer, removed tracking/cookie wording from public pages and `theme-panel` notes, and enforced those checks in `qa-site`.

## [0.6.5] - 2026-12-21

### Added
- **Optional Nested Sidebar Submenu (`dist/components/nav-submenu.min.css`):** Added a standalone CSS component (logical properties, tokens only, `703 B` gzip) supporting collapsible `Components` → group → component menus in the sidebar, included in the full bundle and registered in `components.json`.

### Changed
- **Simplified Demo Navigation Flow:** Removed `Components` from the landing page header nav, renamed the hero CTA to **Demo hub** (`demo/index.html`), added **View live demo** (`pages/dashboard.html`) next to **Back to Home** on the demo hub, and unified the sidebar across `pages/{dashboard,list,form,showcase}.html` and `/demo/<group>/<slug>/index.html` with a generated `Components` submenu (marked with a demo-deletion comment in starter pages).
- **Stronger Landing Page Examples & Cleaner Copy:** Upgraded **What you get** to 4 larger `landingPreview` blocks (`stat-card`, `table`, `input`, `alert`), removed the package registry status card from `index.html`, and removed remaining testing/count claims from both blog posts.

### Fixed
- **Skip-Link Focus Visibility:** Replaced the undefined `.wk-skip-link` class on component demo pages with `.wk-site-skip` and fixed `.wk-site-skip` (`position: fixed; transition: none; :focus, :focus-visible`) so `"Skip to main content"` stays hidden until focused even under `prefers-reduced-motion: reduce`.

## [0.6.4] - 2026-12-21

### Changed
- **Focused Landing Page & Inline Theme Studio:** Moved **Make it yours** directly beneath the hero with inline palette, light/dark/system, and main/secondary color controls beside a live admin preview (synced in both directions with the floating panel), a **Copy settings** button that outputs only non-default `<html>` attributes, and a **Make your own palette** link. Replaced the group cards in **What you get** with 4 curated manifest examples (`input`, `checkbox-radio`, `tabs`, `progress`).
- **Public Claims & Navigation Cleanup:** Replaced the landing hero badge with a link to the changelog showing `v<version> · Updated <Mon D, YYYY>` from `wakuframe.config.json`, removed public testing/verification claims, clean-room phrasing, numeric asset counts, and `MIT` copy from non-technical pages, removed the landing **Mobile & accessibility** and **Status & roadmap** sections, removed `Roadmap` from nav/footer and `Known Issues` from footers, and turned `/roadmap/` into a `noindex` redirect stub to `/blog/`.
- **Plain Browser Support Docs:** Replaced the browser verification matrix in `docs/accessibility-browsers/` with a plain **Browser support** section and limited featured site install guides to CDN, release download, Plain HTML, Laravel, Vite, and Django.

### Added
- **`Wakuframe.themePanel.mount(container)`:** Added inline mounting support in `src/js/theme-panel.js` (auto-mounting `[data-wk-theme-panel-inline]` containers) with matching TypeScript definitions in `dist/wakuframe.d.ts` and logical-property `.wk-theme-panel-inline` styles.

## [0.6.3] - 2026-12-21

### Changed
- **Default Look Is Now Light Mode With a Yellow Main Color:** Changed the default state when no choice is saved from system-follow/blue to **Pop Classic, light mode, yellow main color (`#FFD93D`)**, and pink secondary. Visitors whose OS is set to dark mode now see light mode by default, while `System` stays selectable in the panel and saved preferences keep working. (*Breaking default change* for anyone who relied on automatic dark-mode following without `data-wk-mode="system"`. Candy Pastel and Acid Mono keep their own default main colors when selected without overriding primary.)
- **English-Only Public Website:** Removed Indonesian site pages, blog posts, `id/blog/feed.xml`, the EN/ID switcher, and `hreflang` tags; kept 9 minimal `noindex` redirect stubs under `/id/` pointing to their English equivalents (removable before `1.0.0`). Kit-level language strings inside `src/js/theme-panel.js` remain unchanged.
- **Reworked Landing Hero & Open-Ended Section 01:** Removed the hero chips, swapped hero buttons so **Get started** comes first as the primary (yellow) button and **View live demo** second, removed fixed stat counts from section 01, and rendered one live group card per `components.json` group (with build-time validation of group descriptions and `featured` entries) plus a **Browse everything** link.

## [0.6.2] - 2026-12-21

### Added
- **Manifest-Driven Live Component Demo (`components.json`):** Replaced the single long showcase with 38 dedicated pages under `/demo/<group>/<slug>/` inside Wakuframe's own admin shell, complete with a collapsible grouped sidebar, offline menu filter, mobile drawer, preview-only LTR/RTL toggle, copyable single-source code snippets, prev/next links, and `Colors` at the top of the menu.
- **Component Coverage Gate:** Added an automatic build and QA check (`scripts/lib/manifest-coverage.mjs`) that fails the build if any component-root CSS class is missing from `components.json` (`45/45` roots, `223/223` classes covered).
- **Demo Hub Group Directory & `Components` Nav:** Added a `"Components"` / `"Komponen"` top navigation link and a plain-language 7-group directory on the English and Indonesian demo hubs.

### Changed
- **Legacy Showcase & Docs Deduplication:** Converted `pages/showcase.html` into a compatibility index linking to all 38 pages with hash-anchor redirects, and trimmed duplicated previews from the three component docs pages into group index links.
- **LF Line Endings & Sharded Firefox CI:** Enforced LF line endings via `.gitattributes` and build scripts (keeping `dist/` byte-identical and `git status` clean after builds) and sharded Firefox browser CI into parallel `firefox-site` and `firefox-demo` jobs behind a `browsers (firefox)` gate.

### Fixed
- **1024px Indonesian Header Overflow:** Tightened navigation link inline padding below `1140px` so the added `"Komponen"` nav item fits cleanly at `1024px` without horizontal overflow.

## [0.6.1] - 2026-12-16

### Added
- **11-Step Color Scales & Custom Palette Tool:** Stored shipped palettes in single-source JSON files (`palettes/{pop,candy,acid}.json`), generated full `50`–`950` color ramps (`dist/colors/scales.min.css`), and added `scripts/palette.mjs` (`check` / `build`) plus a "Make your own palette" guide.
- **Site-Wide Color Panel:** Promoted the `"Try the colors"` / `"Coba warnanya"` picker into an optional reusable kit component (`dist/components/theme-panel.min.{css,js}`) included on every site page and all six kit demo pages, replacing the separate landing switcher.
- **Right-to-Left (`dir="rtl"`) Support:** Audited and converted physical left/right styles across kit, site, and extension stylesheets to logical CSS properties, mirrored directional icons with `.wk-rtl-flip`, adapted mobile drawer/dropdown/tab interactions for RTL, and added Playwright RTL checks.

### Changed
- **Smaller Core CSS & Refreshed Modular Budgets:** Moved the 6 non-default hues and `data-wk-primary`/`data-wk-secondary` overrides into optional `dist/colors/hues.min.css` (`986 B` gzip), shrinking `dist/wakuframe-core.min.css` to `5.76 KB` (`5897 B` gzip), resetting per-file budgets with ~20% headroom, and printing Typical Page Weight totals during builds.

## [0.6.0] - 2026-12-15

### Added
- **12-Hue Color Architecture & 9 Semantic Roles:** Added three neutral tokens (`black`, `white`, `paper`), 12 color hues (`blue` through `cyan`) exposing `fill`, `on-fill`, and `ink`, and nine semantic theme roles so every component updates cleanly from roles without hard-coded colors.
- **Pop Classic, Candy Pastel & Acid Mono Dual-Mode Palettes:** Added three dual-mode (Light, Dark, and System `prefers-color-scheme`) palette stylesheets with automated WCAG AA contrast enforcement across all 72 hue states, default roles, and dark-mode borders and hard shadows, while keeping legacy `default`, `dark`, and `mint` themes working.
- **Zero-Flash Theme Engine & Landing Customizer:** Added optional `dist/components/theme-init.min.js` (`508 B` gzip for `<head>`) and `dist/components/theme.min.js` (`Wakuframe.theme.{get,set,reset}` + `wk:theme-change` event), an interactive `"Try the colors"` / `"Coba warnanya"` customizer on the EN/ID landing pages with cross-page browser storage, `pages/showcase.html` role cards + switcher, and a build-time generated Colors documentation page.

## [0.5.0] - 2026-12-15

### Added
- **Modular Core JS & Enforced Size Budgets (`budgets.json`):** Added `dist/wakuframe-core.{js,min.js}` (`2.78 KB` gzipped), enforced per-component and theme gzip limits in `scripts/build.mjs` and `scripts/qa.mjs` with a full per-file size report, and added automatic CSS/JS component isolation checks while keeping full `dist/wakuframe.*` bundles compatible.
- **Real-Project CI Smoke Tests (`tests/stacks/`):** Added automated Chromium checks in CI verifying real **Laravel**, **Vite**, **Django**, and **Static** (`v0.4.0` release zip over HTTP and `file://`) apps across `375px` and `1280px` including theme persistence and dynamic fragment re-initialization.
- **Validated Product Roadmap & Device Records:** Recorded owner roadmap decisions (`docs/ROADMAP.md`, `docs/roadmap/*`) including the logical-CSS rule for RTL readiness and real-phone verification notes (`Samsung Galaxy Flip 5` and `iPhone 17 Pro`).

## [0.4.0] - 2026-12-15

> Release tag history note: `v0.3.1` and `v0.3.2` were never tagged; the next GitHub Release tag after `v0.2.0` was `v0.4.0`.

### Added
- **Automated Cross-Browser Testing:** Verified all kit demo pages and public website pages in automated Chromium, Firefox, and WebKit (Safari engine) checks from `320px` to `1440px`, plus `375px` touch interaction checks.
- **Testing & Real-Device Guides:** Added [docs/TESTING.md](docs/TESTING.md) and a 10-minute [docs/REAL-DEVICE-CHECKLIST.md](docs/REAL-DEVICE-CHECKLIST.md) for hands-on checks on physical iPhone and Android devices.

### Fixed
- **Small-Phone & Safari Engine (WebKit) Fixes:** Wrapped `.wk-btn-group` buttons below `480px` to eliminate 1px overflow at `320px`, scaled small-screen page titles cleanly so longer headings fit `320px`, closed dropdowns and tooltips cleanly when tapping outside on WebKit/touch screens, and made code-snippet copying instantaneous offline.

## [0.3.2] - 2026-12-15

### Changed
- **Version & Install Link Alignment:** Updated the kit and all built `dist/` files to `0.3.2`, while pointing live GitHub Release and CDN install snippets at the latest published tag (`v0.2.0`) so every download link resolves cleanly.
- **Language-Specific Blog Feeds & Friendlier Tags:** Split RSS feeds into English (`/blog/feed.xml`) and Indonesian (`/id/blog/feed.xml`) with friendlier channel notes, renamed technical blog tags (`story`, `mobile`, `devlog`, `looks`, `release`) with redirect stubs at old tag URLs, and shortened Indonesian post titles.
- **Clearer Landing Page Copy:** Simplified hero, stat tiles, get-started ordering (`1`, `2`, `3`), mobile check notes, and product roadmap wording in English and Indonesian.

## [0.3.1] - 2026-12-15

### Changed
- **Plain, Benefit-First Public Copy:** Rewrote non-technical public pages (`index.html`, `id/index.html`, Demo Hub, Support, Roadmap, About, `404.html`, and blog/RSS summaries) into clearer English and Indonesian, moving technical details into expandable `<details>` sections and `docs/`.
- **Compact `4:3` Demo Gallery Crops:** Added automated `1024x768` `4:3` above-the-fold crops (`assets/site/screenshots/*-crop.jpg`) and redesigned the Demo Hub into a single-row 4-column grid on desktop and swipeable card strip on mobile.
- **Conversational Blog Devlogs:** Rewrote all 4 English and Indonesian seed blog posts in a relaxed first-person devlog voice (`I` / `aku`) grounded in `DECISIONS.md` and `KNOWN-ISSUES.md`.
- **Site Version Alignment & QA Speed Modes:** Bumped public site metadata to `v0.3.1` (keeping `data-wk-site-version` separate from `dist/`), and added `--tier0`, `--tier1`, `--widths`, and `--pages` modes plus `0.3.1` version assertions in `scripts/qa-site.mjs`.

## [0.3.0] - 2026-12-14

### Added
- **Public Website & Static Site Generator (`scripts/site.mjs`):**
  - Bilingual English (`/`) and Indonesian (`/id/`) landing pages dogfooding Wakuframe components, live theme switcher (`default`, `dark`, `mint`), honest install options (`v0.2.0` GitHub Release, jsDelivr GitHub path, Plain HTML copy), and voluntary Trakteer support link.
  - Bilingual Demo Hub (`/demo/`, `/id/demo/`), Support (`/support/`, `/id/support/`), product-feature Roadmap (`/roadmap/`, `/id/roadmap/`), About Wakuteka (`/about/`, `/id/about/`), and site-wide `404.html`.
  - 13 Markdown-driven documentation pages (`site/content/docs/*.md` -> `/docs/`) inside `.wk-shell` with live `.wk-preview-frame` previews, copy buttons, offline client-side search (`assets/site/search-index.js`), prev/next pagers, Edit-on-GitHub links, and Indonesian bridge `/id/docs/index.html`.
  - Bilingual Blog (`/blog/`, `/id/blog/`) with 2 seed posts (`what-is-wakuframe-and-why`, `devlog-building-the-mvp`), 6 tag archive pages (`/blog/tags/*/`), and valid RSS 2.0 feed (`/blog/feed.xml`).
  - Original clean-room site assets (`assets/site/favicon.svg`, `og-wakuframe.png`, real Chromium demo screenshots), `robots.txt`, and bilingual `sitemap.xml` using relative URLs safe for `/wakuframe/` subpath and `file://`.
- **Site QA Suite (`scripts/qa-site.mjs`):** Validates zero hard-coded colors in `site/css/site.css`, zero root-absolute URLs, zero inline styles, valid relative links, heading hierarchy, landmarks, SEO/OG/`hreflang` meta tags, RSS XML, and Playwright Chromium renders across `320`, `375`, `768`, `1024`, and `1440` px.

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
