# Wakuframe Release Details

Every release below follows Wakuframe's [Standard Definition of Done](../ROADMAP.md#standard-definition-of-done-every-release) in addition to the release-specific gates listed here. Status labels use **Planned** and version ordering instead of calendar dates.

---

## Proving Phase

### 0.4.0 — Cross-Browser CI Verification *(Released; First Tag After `v0.2.0`)*
- **Goal:** Prove every kit demo page and public site page across Chromium, Firefox, and WebKit automatically in CI.
- **Scope:** `.github/workflows/ci.yml` (`fast` + `browsers` matrix), engine-aware `qa-render.mjs` & `qa-site.mjs`, minimal cross-browser fixes, `docs/TESTING.md`, `docs/REAL-DEVICE-CHECKLIST.md`. (`v0.3.1` and `v0.3.2` were never tagged; `v0.4.0` rolled everything forward.)
- **Dependencies:** `v0.2.0` baseline.
- **Done when:** Tagged `v0.4.0`, GitHub Release published with `dist/`, three-browser CI green (`39/0` kit, `278/0` site), and live install links updated to `@v0.4.0`.
- **Risks:** Real-phone coverage beyond `Samsung Galaxy Flip 5` and `iPhone 17 Pro` remains unverified.

### 0.5.0 — Size Budgets & Real Stack Smoke Tests *(Released)*
- **Goal:** Fix JS/CSS size headroom structurally via `wakuframe-core` + `budgets.json` and boot real Laravel, Vite, Django, and Static apps in CI.
- **Scope:**
  - Owner roadmap decisions recorded (`docs/ROADMAP.md`, `docs/roadmap/*`, `CHANGELOG.md`, `KNOWN-ISSUES.md`)
  - Modular size budgets (`budgets.json`), `wakuframe-core.min.js`, automatic component dependency sandbox checks in `scripts/qa.mjs`, per-file size table in `scripts/build.mjs`
  - Live CI `stacks` smoke tests (`Laravel`, `Vite`, `Django`, `Static` from release zip + `file://`) verifying HTTP `200`, `375px`/`1280px` layout, drawer/modal/dropdown/tabs, theme persistence, and dynamic fragment re-initialization (`Wakuframe.init(slot)`)
- **Dependencies:** `v0.4.0` tag and release zip on GitHub.
- **Done when:** Budget checks and dependency rules pass in `fast`, all 4 stacks + 3 browser engines pass in CI, `docs/INSTALLATION.md` reflects verified CI statuses honestly, and `0.5.0` PR merges cleanly.
- **Risks:** Stack CI runtimes downloading dependencies (`composer create-project`, `pip`); mitigate with CI caches and under-6m timeouts.

---

## Foundation & Distribution Phase

### 0.6.0 — Colors, Palettes, Light/Dark & Landing Customizer *(Released)*
- **Goal:** Ship Wakuframe's 12-hue semantic role architecture, three dual-mode palettes, zero-flash theme engine, and interactive landing-page color customizer.
- **Scope:**
  - `12` hue families (`blue`, `azure`, `indigo`, `purple`, `pink`, `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `cyan`) exposing `fill`, `on-fill`, and `ink` tokens, `3` neutrals (`black`, `white`, `paper`), and `9` semantic roles (`primary`, `secondary`, `success`, `warning`, `danger`, `info`, `black`, `white`, `paper`)
  - Three palettes (`Pop Classic`, `Candy Pastel`, `Acid Mono`) with Light, Dark, and System modes, maintaining AA contrast across every palette x mode x hue combination
  - External synchronous `<head>` boot script (no flash), optional `Wakuframe.theme` JS module (`get`, `set`, `reset`, `wk:theme-change`), interactive landing-page customizer (`Try the colors` / `Coba warnanya`), auto-generated Colors docs page, and updated `showcase.html`
- **Dependencies:** `0.5.0` modular budgets.
- **Done when:** Tagged `v0.6.0`, automated contrast matrix (`3` palettes x `2` modes x `12` hues + dark border/shadow visibility) passes, customizer persists safely with blocked-storage fallback, all three browser engines pass, and pinned live install URLs return HTTP `200`.
- **Risks:** Neo-brutalist hard shadows disappearing against dark paper; enforce non-black border/shadow tokens in dark variants and check automatically in CI.

### 0.6.1 — Color Scales, Custom Palettes, Universal Theme Panel, RTL Audit & Budget Reset *(Released)*
- **Goal:** Generate palettes and 11-step OKLCH hue scales from a single JSON source, expose the customizer as an opt-in kit component on every page, complete the RTL logical-property audit, and split optional color bundles cleanly.
- **Scope:**
  - Palette JSON source files (`palettes/pop.json`, `candy.json`, `acid.json`) preserving exact `0.6.0` shipped fill/ink values + OKLCH 11-step scales (`50..950`, anchors `300`/`400`/`700`), strict AA enforcement for shipped palettes, and `scripts/palette.mjs` (`check` contrast warnings, `build` CSS output) + `palettes/example-custom.json` + "Make your own palette" docs
  - `theme-panel` optional kit component (`dist/components/theme-panel.{css,js}`) loaded on every site page and kit demo page, folding legacy `default`/`dark`/`mint` out of the customizer (kept working in `dist/themes/`, marked legacy; removal decided before `1.0`)
  - Full RTL audit converting existing CSS and JS positioning (`src/css`, `site/css`, `extensions`, `theme-panel`) to logical properties, `.wk-rtl-flip` icon mirroring, physical-property QA check, and 3-engine `dir="rtl"` Playwright tests
  - Modular optional color bundles (`dist/colors/hues.min.css`, `dist/colors/scales.min.css`), keeping `wakuframe-core` limited to default role hues, resetting per-file budgets (`budgets.json`), and printing typical page weights in `scripts/build.mjs`
- **Dependencies:** `0.6.0` color roles and palettes.
- **Done when:** Color snapshot matches `0.6.0`, custom-palette warnings never exit non-zero, `theme-panel` works across pages and `375px` touch without overlap, physical CSS scan + RTL Playwright pass across all 3 engines, and size budgets pass CI.
- **Risks:** Breaking `--wk-color-*` names before `0.8.0` publish or breaking existing users of `default`/`dark`/`mint`; preserve token aliases and legacy theme files cleanly.

### 0.6.2 — Structured Manifest-Driven Live Component Demo *(Released)*
- **Goal:** Replace the single long showcase with one page per component and entry driven from a single `components.json` manifest with an enforced build-time coverage gate.
- **Scope:**
  - Single `components.json` manifest owning every component's id, name, group, one-line description, CSS classes, single-source preview/code HTML variants, states, `needsJs` flag & init note, accessibility note, mobile note, and status
  - Build-time coverage check: fails build when a component-root CSS class lacks a manifest entry; warns on missing modifier/sub-element classes; prints coverage report
  - Generated pages (`/demo/<group>/<slug>/index.html`) using the kit's own admin shell with collapsible left menu (mobile off-canvas drawer), offline menu filter, Colors at the top of the menu, preview-only LTR/RTL toggle, copy buttons with `file://` fallback, prev/next links, and GitHub edit links to `components.json`
  - Backward compatibility: `pages/showcase.html` kept as an index page with hash-anchor redirect script; docs `components-forms`/`data`/`feedback` turned into short group index pages linking to the new demo groups; EN/ID demo hub gains a plain-language "Browse components" section and main nav adds "Components"
- **Dependencies:** `0.6.1` modular colors, universal `theme-panel`, and logical RTL shell.
- **Done when:** All manifest pages pass Tier 0 & 3-engine CI checks (full `375`/`1280` + sampled `320`–`1440` & RTL), fake component-root test fails the build, old URLs resolve cleanly, and `git status` stays clean after fresh LF builds.
- **Risks:** CI runtime growth in Firefox with ~38 new demo pages; monitor Firefox duration and shard `site` vs `demo` if it exceeds ~4 minutes.

### 0.6.3 — English-Only Site, Light Yellow Default & Landing Rework *(Released)*
- **Goal:** Focus the public site on English, switch the default look to Pop Classic light mode with yellow primary, and drive landing section 01 directly from `components.json`.
- **Scope:** Remove Indonesian public pages and `id/blog/feed.xml` (keeping 9 `noindex` redirect stubs; kit `STRINGS.id` unchanged), set default mode to `light` and default primary to `yellow` (scoping OS dark-mode media queries to `[data-wk-mode="system"]`), regenerate crops/OG, remove hero chips, swap hero CTAs (`Get started` primary first, `View live demo` secondary second), and render 1 manifest group card per group in section 01 with build-time `featured` validation.
- **Dependencies:** `0.6.2` manifest-driven demo structure.
- **Done when:** All 3 browser engines and 4 stacks pass CI, dark OS + no saved choice renders light yellow, avoided-terms scan passes, and live verification matches.
- **Risks:** `primary` (`#FFD93D`) and `warning` (`#FFD23F`) fills look close side by side in Pop Classic light mode, and `#7A681D` yellow ink reads slightly olive *(resolved in `0.6.6`: `warning` moved to orange `#FF9F43`, light yellow ink tuned to `#855C00`, light orange ink tuned to `#A14F00`)*.

### 0.6.4 — Public Claims Cleanup & Landing Page Focused on Customization *(Released)*
- **Goal:** Remove public testing/count/MIT/clean-room claims and turn the landing page into a live customization studio right beneath the hero.
- **Scope:** Dynamic changelog version/date badge (`releaseDate` in `wakuframe.config.json`), remove `Mobile & accessibility` and `Status & roadmap` landing sections, `/roadmap/` redirect stub to `/blog/`, remove `Roadmap` from nav/footer and `Known Issues` from footers, plain `Browser support` docs, inline `theme-panel` mount (`Wakuframe.themePanel.mount()`) synced with the floating dialog, large live admin preview + `Copy settings` + `Make your own palette`, and 4 curated manifest examples.
- **Dependencies:** `0.6.3` light yellow default and English-only site.
- **Done when:** Tier 0 avoided-terms scan passes with zero hits on non-technical pages, all 3 browser engines and 4 stacks pass CI, and live verification matches at `375x812` and `1280x800`.

### 0.6.5 — Simplified Demo Navigation, `nav-submenu` Component & Landing/Blog Polish *(Released)*
- **Goal:** Shorten the navigation flow to `Landing` → `Demo hub` → `View live demo`, bring the grouped `Components` menu into the live demo sidebar as an optional CSS component, fix skip-link visibility under reduced motion, and sharpen landing previews.
- **Scope:** Optional `src/css/components/nav-submenu.css` (`703B` gzip, logical CSS, tokens only), unified `Components` → group → component sidebar in `pages/{dashboard,list,form,showcase}.html` (with demo-deletion comment) and `/demo/<group>/<slug>/`, `.wk-site-skip` focus fix across all demo/site pages, removed `Components` from landing header, renamed hero CTA to `Demo hub`, added `View live demo` on Demo Hub, upgraded `What you get` to 4 large `landingPreview` blocks (`stat-card`, `table`, `input`, `alert`), removed registry status card from `index.html`, and cleaned remaining claims in both blog posts.
- **Dependencies:** `0.6.4` focused landing page and claims cleanup.
- **Done when:** Tier 0 + 3-engine CI + 4-stack smoke tests pass, skip links stay hidden before focus and reveal on focus, and live verification matches at `375x812` and `1280x800`.

### 0.6.6 — Color Polish & Ko-fi Support *(Released)*
- **Goal:** Separate Pop Classic `warning` from yellow `primary`, warm up light yellow and orange inks, and switch primary support placements to Ko-fi ("Buy Me a Coffee") with Trakteer kept in the shared site footer only.
- **Scope:** Remap Pop Classic light/dark `warning` to `orange` (`#FF9F43` / `#111111` / `#A14F00` light, `#FFAA57` dark), add `orange` to `CORE_ROLE_HUES`, tune Pop Classic light `yellow` ink to `#855C00` and `orange` ink to `#A14F00`, regenerate scales and snapshot (`v0.6.6-colors.json`), switch primary support placements to plain Ko-fi button images with Trakteer in the shared site footer only, remove tracking/cookie wording, and enforce those checks in `qa-site`.
- **Dependencies:** `0.6.5` demo navigation and landing polish.
- **Done when:** Contrast matrix, `v0.6.6` snapshot, Tier 0/1 checks, and 3-engine + 4-stack CI checks pass.

### 0.7.0 — Typography, Corner Radius & Kit-Wide Preferences *(Released)*
- **Goal:** Add selectable font family and corner radius presets on top of the `0.6.x` color system with zero requests on default load and unified persistence across the kit.
- **Scope:** `System` default + 6 curated fonts (`Space Grotesk`, `Plus Jakarta Sans`, `Outfit`, `Bricolage Grotesque`, `IBM Plex Sans`, `JetBrains Mono`) via an allowlisted on-demand Google Fonts loader (`<html data-wk-font-load="off">` opt-out), 4 corner radius presets (`0px`, `4px`, `8px`, `12px`) + `--wk-radius-inner` nested-corner token, unified `wk-theme-prefs` persistence (backward compatible with old prefs), expanded floating & inline customizer panels, and updated `Copy settings`.
- **Dependencies:** `0.6.0` theme engine, `0.6.1` color scales & `theme-panel`, and `0.6.2` manifest demo structure.
- **Done when:** All components and demo pages pass `320–1440px` LTR/RTL layout checks across presets, stubbed font-load tests pass, and enforced budgets + 3-engine CI pass.
- **Risks:** Radius or font metric shifts causing wrapping/overflow at `320px`; verified across presets and engines in CI.

### 0.7.1 — Custom Color Overhaul & 6 Dual-Mode Themes *(Released)*
- **Goal:** Replace palette-relative hues with a fixed color set, ship 6 dual-mode themes, tighten contrast enforcement, and simplify the theme panel.
- **Scope:** Fixed color set (`palettes/colors.json`), 6 themes (`pop`, `candy`, `acid`, `retro`, `forest`, `ocean`), opt-in `dist/colors/utilities.min.css`, dropdown focus & validation border contrast fixes, `onFill` emission fix, expanded `6×2` contrast matrix, and removal of `primary`/`secondary` pickers.
- **Dependencies:** `0.7.0` typography, radius, and preference persistence.
- **Done when:** Theme build, expanded `6×2` contrast matrix, `v0.7.1` snapshot test, Tier 0/1 checks, and 3-engine + 4-stack CI pass.

### 0.7.2 — Dropdown Focus-Ring Clarity & Interactive Color Swatch Pages *(Ready to tag)*
- **Goal:** Make dropdown focus-ring tokens explicit in CSS and matrix checks, and rebuild both color pages with interactive copyable swatches generated from `palettes/colors.json`.
- **Scope:** `.wk-dropdown-item:focus-visible` / `--danger:focus-visible` using `var(--wk-role-*-on-fill)` directly, `dropdownFocusChecks` in `scripts/lib/color-matrix.mjs`, and rebuilt `docs/colors/` and `demo/start/colors/` with live themed roles, fixed families, extras, and grays.
- **Dependencies:** `0.7.1` fixed color set and 6 dual-mode themes.
- **Done when:** Build, Tier 0/1 checks (including swatch copy and live theme switch), and 3-engine + 4-stack CI pass.

### 0.8.0 — First Public Package Release (npm, Packagist, PyPI)
- **Goal:** Publish signed, clean `wakuframe` packages to npm, Packagist, and PyPI verified against `0.5.0` runtime smoke setups.
- **Scope:** Final package metadata audit, registry publishes (`npm`, `Packagist`, `PyPI`), live `cdn.jsdelivr.net/npm/wakuframe@...` SRI snippets, and `docs/RELEASE-CHECKLIST.md` updates.
- **Dependencies:** `0.5.0` (verified starters), `0.6.0`, `0.7.0`.
- **Done when:** `npm install wakuframe`, `composer require wakuframe/wakuframe-php`, and `pip install wakuframe` install cleanly in fresh sandboxes and pass smoke checks; 2FA and provenance verified.
- **Risks:** Naming collisions or broken package export paths; run dry-runs and name checks before publishing.

---

## Components Phase

> **Standing Rules (`0.9.0+`):** New CSS must use logical properties (`inline`/`block`, `start`/`end`) instead of physical `left`/`right`. Modular `dist/components/*` files obey single-component budgets and `budgets.json` dependency checks.

### 0.9.0 — Overlays, Confirmations & Popovers
- **Goal:** Deliver accessible overlay, drawer, tab, confirm dialog, popover, and disclosure widgets with subtree re-init support.
- **Scope:** `accordion`, `offcanvas`, `confirm dialog`, `popover`, `toggler`, plus verified refinements to existing `dropdowns`, `modals`, and `tabs`.
- **Dependencies:** `0.7.0` theme tokens.
- **Done when:** Focus trapping, `Escape` dismissal, `Arrow` keys, `aria-expanded`/`aria-controls`, confirm promise/event flow, and `Wakuframe.init()`/`destroy()` pass in all 3 CI engines.
- **Risks:** Scroll-lock conflicts between nested `offcanvas`, `modal`, and mobile `.wk-sidebar`; share one lock reference counter.

### 0.9.1 — Core Surfaces, Banners & Status Primitives
- **Goal:** Complete foundational surface cards, inline/floating alerts, banners, and compact status tags.
- **Scope:** `cards` (extended with `sample cards`, `card actions`, `card masonry`), `banner`, `cookie banner`, `alerts` (extend), `toast` (extend), `avatars` (extend with stacks/sizes), `badges` (extend), `tags` (removable/filter chips), `buttons` (extend), `switch` (extend).
- **Dependencies:** `0.9.0` (`toggler` / `dropdowns` for card actions).
- **Done when:** Masonry cards reflow cleanly (`320–1440px`), removable tags work by keyboard, cookie banner dismisses without layout shift, size budget respected.
- **Risks:** Multi-column masonry tab-order quirks; use CSS layout preserving DOM reading order.

### 0.10.0 — Navigation, Progress & Loading States
- **Goal:** Provide step-by-step progress, segmented toggles, section tracking, and loading skeletons/loaders.
- **Scope:** `navigation` (extend), `pagination` (extend), `steps`, `segmented control`, `scroll spy`, `progress` (extend), `placeholder` (skeleton blocks), `text shimmer`, `page loader`.
- **Dependencies:** `0.7.0` theme tokens, `0.9.0` nav helpers.
- **Done when:** `scroll spy` updates active links smoothly, `text shimmer` and `page loader` honor `prefers-reduced-motion`, and `segmented control` meets `44px` tap targets.
- **Risks:** Animated shimmers/spinners failing reduced-motion checks; provide static high-contrast fallbacks.

### 0.10.1 — Lists, Typography, Keycaps, Dividers & Copyable Code
- **Goal:** Standardize vertical lists, dividers, keycaps (`kbd`), readable typography helpers, and copy-ready code blocks.
- **Scope:** `list`, `icon list`, `typography`, `divider`, `kbd`, `inline code`, `code block`, `clipboard` (plus lightweight `setStrings` hook prep for copy feedback).
- **Dependencies:** `0.7.0` font/theme tokens, `0.9.1` badges/buttons.
- **Done when:** `clipboard` announces copy state via `aria-live`, works over `http://` and `file://`, and `code block` scrolls inside `320px` cards without page overflow.
- **Risks:** Clipboard async races in offline contexts; preserve the `file://`-safe synchronous fallback.

### 0.11.0 — Form Foundations & Numeric/Rating Inputs
- **Goal:** Expand core inputs and form layouts with numeric steppers, password feedback, and accessible star ratings.
- **Scope:** `form elements` (extend), `form layout`, `number input` (`+/-` steppers `>= 44px`), `password strength` meter (`aria-live`), `star rating`.
- **Dependencies:** `0.9.1` buttons/badges, `0.10.0` progress bars.
- **Done when:** Mobile inputs stay `>= 16px`, `star rating` uses keyboard-operable radio semantics, and `password strength` does not rely on color alone.
- **Risks:** Stepper buttons cramping `320px` fields; enforce clean wrapping.

### 0.11.1 — Advanced, Masked & OTP Form Controls
- **Goal:** Deliver masked inputs, reusable OTP inputs, searchable comboboxes, and international phone inputs as standalone opt-in JS modules.
- **Scope:** `input mask`, `OTP input`, `combobox` (searchable select + multi-select with tags), `phone input` (country prefix + validation).
- **Dependencies:** `0.9.0` dropdowns, `0.9.1` tags, `0.11.0` form elements.
- **Done when:** `combobox` implements ARIA listbox keyboard navigation cleanly across all 3 engines; `OTP input` supports paste and SMS `one-time-code`; all ship cleanly under `dist/components/`.
- **Risks:** Android IME / composition events breaking cursor position in `input mask`; test input events defensively.

---

## Priority Plugins, Data & Media Components

### 0.12.0 — Priority Plugin Themes (`charts`, `datatables`, `rich text editor`)
- **Goal:** Ship neo-brutalist theme CSS, docs, and live examples for the owner's top 3 prioritized external plugins immediately after form components.
- **Scope:** `charts` (`Chart.js` / `Apache ECharts`), `datatables` (`Tabulator` / `Grid.js`), `rich text editor` (`Quill` / `Tiptap` / `Lexical` — permissive TinyMCE alternatives).
- **Dependencies:** `0.6.0` chart/color tokens, `0.7.0` theme switching, `0.11.x` form components.
- **Done when:** Zero plugin vendor code is bundled in `dist/`, plugin themes respond automatically to `light`/`dark`/accent/RTL token changes, and `375px` touch + keyboard examples pass CI.
- **Risks:** Licensing pitfalls (`TinyMCE` `GPLv2+`, `ApexCharts` `<$2M` limit, `DataTables Editor` commercial); enforce permissive defaults documented in [plugins.md](plugins.md).

### 0.13.0 — Structured Data Display, Status & Timeline
- **Goal:** Upgrade tables into structured data grids alongside signal, tracking, and vertical audit timelines.
- **Scope:** `tables` (extend), `data grid`, `signal`, `tracking`, `timeline`.
- **Dependencies:** `0.9.1` badges/buttons, `0.10.0` pagination, `0.11.0` form elements, `0.12.0` plugin alignment.
- **Done when:** `data grid` supports `.wk-table-wrap` and `.wk-table--stack`; `timeline`, `signal`, and `tracking` convey state via text/ARIA, not color alone.
- **Risks:** Sticky table headers colliding with sticky topbar z-index; lock z-index hierarchy against layout tokens.

### 0.13.1 — Media, Carousels & Browser Mockups
- **Goal:** Add clean-room media galleries, accessible image overlays, responsive carousels, and presentation frames.
- **Scope:** `carousel`, `gallery`, `photogrid`, `hover gallery` (with tap/focus support), `image labels`, `mockup browser`.
- **Dependencies:** `0.9.1` cards/badges, `0.10.0` steps/indicators.
- **Done when:** `carousel` supports swipe, Prev/Next buttons, `prefers-reduced-motion`, and keyboard navigation; `hover gallery` works via tap and `:focus-within`; explicit aspect ratios avoid layout shift.
- **Risks:** Clean-room media discipline; use generated/SVG assets or properly noticed sources only.

---

## Application & Domain Pages Phase

### 0.14.0 — Authentication & Account Security Pages
- **Goal:** Ship complete sign-in, sign-up, recovery, 2-step verification (reusing `OTP input`), and lock screen page templates.
- **Scope:** `sign in` (extend), `sign in link`, `sign in with illustration`, `sign in with cover`, `sign up`, `forgot password`, `2-step verification`, `2-step verification code`, `lock screen`.
- **Dependencies:** `0.11.0` form layout + password strength, `0.11.1` `OTP input` + `input mask`.
- **Done when:** All 9 pages pass keyboard tab order, validation states, `320px` auth-card fit, and zero console errors across all 3 engines.
- **Risks:** Duplicate markup across 4 sign-in variants; share one clean layout modifier pattern.

### 0.14.1 — Onboarding, Legal & System Error Pages
- **Goal:** Complete onboarding, terms of service, HTTP error, maintenance, and empty-shell starter templates.
- **Scope:** `onboarding`, `terms of service`, `404` (extend), `500`, `maintenance`, `blank page`, `empty page`.
- **Dependencies:** `0.9.1` cards/buttons, `0.10.0` steps/typography.
- **Done when:** `500` and `maintenance` reuse the minimal error layout cleanly without extra scripts; `onboarding` steps work by keyboard and mobile touch.
- **Risks:** Scope creep in `onboarding` (keep as template markup).

### 0.15.0 — Billing, Checkout, Invoice & Print Stylesheet
- **Goal:** Provide payment, cart, invoice, billing profile templates, and a clean `@media print` stylesheet.
- **Scope:** `billing`, `pay`, `shopping cart`, `invoice`, `print stylesheet` (`@media print` rules for clean invoice/logs printing).
- **Dependencies:** `0.11.0` number input/form layout, `0.11.1` input mask, `0.13.0` tables.
- **Done when:** All 4 templates render cleanly at `320px`, `invoice` prints cleanly without sidebar/topbar clutter via `@media print`, and no real payment keys/scripts are included.
- **Risks:** Complex line-item tables overflowing `320px`; enforce `.wk-table--stack` or responsive summary blocks.

### 0.15.1 — Plan, Pricing Display, Trial & License Pages
- **Goal:** Provide user-app admin UI templates for pricing displays, subscription plan switches, trial expiry, and software licenses.
- **Scope:** `pricing cards`, `pricing table`, `settings plan`, `trial ended`, `license`. *(UI template layouts for user applications; Wakuframe itself remains free and open source.)*
- **Dependencies:** `0.9.1` cards/badges/switch, `0.10.0` segmented control, `0.10.1` clipboard, `0.15.0` billing patterns.
- **Done when:** Monthly/annual switch updates accessible prices/states cleanly; comparison table stacks cleanly on mobile; license key block integrates `clipboard`.
- **Risks:** `pricing cards` and `pricing table` duplicating feature lists; share one template data structure.

### 0.16.0 — Operations & Monitoring Pages
- **Goal:** Build core admin operational pages for users, activity, logs, tasks, monitoring, and widgets.
- **Scope:** `users`, `activity`, `logs`, `tasks`, `uptime monitor`, `widgets`.
- **Dependencies:** `0.9.1` avatars/badges/tags, `0.12.0` charts/datatables, `0.13.0` data grid/signal/tracking/timeline, `0.15.0` print stylesheet (helpful for `logs`).
- **Done when:** `logs` wraps cleanly at `320px`, `tasks` filters and `uptime monitor` bars work without hover-only tooltips, and all pages reuse library components only.
- **Risks:** High component density hurting mobile readability; require stacked mobile cards for dense rows.

### 0.16.1 — Workspace Settings, Search, FAQ, Wizard, Jobs & Command Palette
- **Goal:** Deliver settings, search results, FAQ, wizard, job listing templates, plus the global `Ctrl+K` command palette.
- **Scope:** `settings`, `search results`, `FAQ`, `wizard`, `job listing`, `command palette`.
- **Dependencies:** `0.9.0` accordion/modals, `0.10.0` steps/pagination, `0.10.1` `kbd`, `0.11.1` combobox filtering.
- **Done when:** `command palette` opens with keyboard shortcut & topbar trigger button (mobile touch), traps focus, and filters cleanly; `wizard` shifts focus on step changes.
- **Risks:** Bloated JS bundle; ship `command palette` as an opt-in `dist/components/` module.

### 0.16.2 — Communication Pages (Email Inbox & Chat)
- **Goal:** Build responsive multi-pane inbox and chat templates suitable for desktop split views and narrow mobile screens.
- **Scope:** `email inbox`, `chat`.
- **Dependencies:** `0.9.0` offcanvas, `0.9.1` avatars/badges/buttons, `0.10.1` list, `0.11.0` forms.
- **Done when:** Folder/conversation lists collapse into usable mobile panels at `320px–767px` without trapping focus or overflowing horizontally.
- **Risks:** Split panes failing at `320px–767px`; build single-pane mobile drill-down first.

---

## Remaining Plugins Phase (External Libraries: Theme CSS + Docs + Examples Only)

### 0.17.0 — Date & Color Picker Plugin Themes
- **Goal:** Ship token-driven theme CSS and examples for date pickers and color pickers.
- **Scope:** `date picker` (`Flatpickr` / `Vanilla Calendar Pro`), `color picker` (`Coloris` / `Pickr`).
- **Dependencies:** `0.7.0` theme switching, `0.11.x` forms.
- **Done when:** Popups adapt to `light`/`dark`/RTL modes, support keyboard & `375px` touch without viewport clipping, and respect `16px` mobile font sizes.
- **Risks:** Fixed popup positioning overflowing `320px`; enforce responsive positioning helpers.

### 0.17.1 — Interaction Plugin Themes
- **Goal:** Theme and document dropzone uploaders, drag-and-drop sorting, media lightboxes, and product tours.
- **Scope:** `dropzone` (`FilePond` / `Uppy` / `Dropzone`), `sortable` (`SortableJS` / `Dragula`), `lightbox` (`GLightbox` / `PhotoSwipe`), `tour` (`Driver.js` / `TourGuide JS`).
- **Dependencies:** `0.7.0` theme tokens, `0.13.1` media galleries.
- **Done when:** Docs show Move Up/Down keyboard controls for `sortable`; `lightbox`/`tour` restore focus on close; `AGPLv3`/commercial tour libraries remain excluded.
- **Risks:** Keyboard a11y gaps in drag-and-drop; always pair drag handles with button controls.

### 0.18.0 — Remaining Large Plugin Themes (`fullcalendar`, `map`)
- **Goal:** Theme and document full calendars and interactive maps with permissive tile/license guidance.
- **Scope:** `fullcalendar` (`FullCalendar Standard` / `EventCalendar`), `map` (`Leaflet` / `MapLibre GL JS`).
- **Dependencies:** `0.7.0` theme tokens, `0.17.0` date picker patterns.
- **Done when:** Standard/open-source calendar views theme cleanly in light/dark/RTL modes; map demos display `"© OpenStreetMap contributors"` and point to **OpenFreeMap** / self-hosted **Protomaps** instead of commercial `tile.openstreetmap.org`.
- **Risks:** Premium scheduler add-ons and OSM tile rate limits confusing users; document boundaries clearly.

---

## Localization, Polish & 1.0 Stability Phase

### 0.19.0 — Kit Localization (`EN` + `ID` First) & Full RTL Verification
- **Goal:** Ship built-in kit UI string dictionaries (`English` + `Indonesian` first, extensible to more locales), plugin locale wiring, and complete `RTL` layout verification across all components (while keeping technical documentation English-only until after `1.0.0`).
- **Scope:** `Wakuframe.setStrings(...)` / `data-wk-i18n-*` for built-in labels (`Close`, `Menu`, `Copy`/`Copied`, validation/password strings, pagination/dialog prompts), documented locale integration for `charts`/`datatables`/`date picker`/`fullcalendar`, and full `dir="rtl"` multi-viewport Playwright matrix in CI.
- **Dependencies:** `0.6.0` logical CSS audit + all component & plugin releases through `0.18.0`.
- **Done when:** Built-in EN and ID kit dictionaries swap cleanly at runtime, date/calendar/table plugins format locales cleanly, and `dir="rtl"` passes zero overflow across all 3 engines.
- **Risks:** Long localized strings clipping narrow `320px` controls; include EN + ID + RTL stress checks in CI.

### 0.20.0 — Final Polish, Performance & User Feedback Pass
- **Goal:** Audit accessibility, optimize CSS/JS bundle weights and rendering performance, and resolve issues reported by early `0.8.0–0.19.0` users.
- **Scope:** Full ARIA/keyboard/screen-reader audit, physical phone spot checks (`Samsung Galaxy Flip 5`, `iPhone 17 Pro`, plus additional hardware where available), dead-token cleanup, per-component size audit, and API ergonomics cleanup.
- **Dependencies:** `0.19.0`.
- **Done when:** Zero open P0/P1 issues in `KNOWN-ISSUES.md`, every component passes 3-engine CI, and deprecations are finalized before `1.0.0`.
- **Risks:** Breaking API refinements discovered late; finalize all renames before tagging `1.0.0`.

### 1.0.0 — Stable Release
- **Goal:** Lock Wakuframe's CSS class contract, `--wk-*` design token architecture, and JS public API under strict SemVer stability.
- **Scope:** Stable packages on npm, Packagist, and PyPI; `1.0` migration notes; long-term compatibility contract.
- **Dependencies:** `0.20.0`.
- **Done when:** Every `0.x` deprecation note is resolved, verified stacks install `1.0.0` cleanly, CI is 100% green across browsers and stacks, and release tag + SRI hashes are published.
- **Risks:** Prematurely tagging `1.0.0` with unverified package entries; gate strictly on `0.20.0`.
