# Wakuframe Release Details

Every release below follows Wakuframe's [Standard Definition of Done](../ROADMAP.md#standard-definition-of-done-every-release) in addition to the release-specific gates listed here. Status labels use **Planned** and version ordering instead of calendar dates.

---

## Proving Phase

### 0.3.2 — Site Consistency Baseline *(Tag Skipped)*
- **Goal:** Align public site copy, bilingual RSS feeds, and version strings across static pages.
- **Scope:** Public website updates already merged on `main`.
- **Dependencies:** `v0.2.0` tag.
- **Done when:** All work is already on `main` and rolled forward into `0.4.0`; **no standalone `v0.3.2` tag is needed** if you approve tagging `v0.4.0` directly.
- **Risks:** Tagging `v0.3.2` after `0.4.0` would confuse release history; keep live install links pointing to `v0.2.0` until `v0.4.0` is tagged.

### 0.4.0 — Cross-Browser CI Verification *(Merged to `main`, Tag Pending)*
- **Goal:** Prove every kit demo page and public site page across Chromium, Firefox, and WebKit automatically in CI.
- **Scope:** `.github/workflows/ci.yml` (`fast` + `browsers` matrix), engine-aware `qa-render.mjs` & `qa-site.mjs`, minimal cross-browser fixes, `docs/TESTING.md`, `docs/REAL-DEVICE-CHECKLIST.md`.
- **Dependencies:** `main` baseline.
- **Done when:** Three-browser CI passes (`39/0` kit and `278/0` site per engine verified on PR #15), live Pages verified, owner approves `git tag v0.4.0` and flips `@v0.2.0` install URLs.
- **Risks:** Physical iPhone/Android Safari/Chrome still unverified until manual check via [REAL-DEVICE-CHECKLIST.md](../REAL-DEVICE-CHECKLIST.md).

### 0.5.0 — Proved Stack Starters (One Real App per Group)
- **Goal:** Boot and test one complete starter app per major ecosystem group instead of relying on unverified templates.
- **Scope:** Verified end-to-end smoke tests and CI or reproducible run scripts for:
  - PHP: Laravel app (Blade layout + Vite/public assets + re-init check)
  - Node/JS: Vite or Next.js app (ESM imports + client re-init + route change)
  - Python: Django app (`collectstatic` + template tags + form submit)
  - Static: Plain HTML + CDN URLs (`v0.4.0` verified over HTTP + `file://`)
- **Dependencies:** `0.4.0` tagged on GitHub so real CDN URLs resolve.
- **Done when:** Each of the 4 starters boots, renders `.wk-shell`, runs JS drawer/modal/dropdown without console errors, passes Playwright smoke test, and moves from "starter, not verified" to "Verified" in `docs/INSTALLATION.md`.
- **Risks:** CI job duration if Composer/PHP/Python toolchains are added; mitigate with minimal fixture apps and cached setups.

---

## Foundation & Distribution Phase

### 0.6.0 — Color System & Contrast Automation *(Blocked on Owner Spec)*
- **Goal:** Establish scalable palette scales, semantic color roles, automated contrast verification, and full color documentation before adding new components.
- **Scope:** Multi-step palette scales in `src/css/tokens-core.css`, updated semantic roles in `src/css/tokens-semantic.css`, chart/accent palettes, automated WCAG AA/AAA checks in `scripts/qa.mjs`, and dedicated Color documentation page.
- **Dependencies:** `0.4.0` + owner's detailed color specification (Open Question 2).
- **Done when:** All themes pass automated foreground/surface contrast matrices, zero unused/duplicate tokens exist, and `showcase.html` + `docs/` render full swatch scales.
- **Risks:** Breaking `--wk-color-*` renames if deferred until after `0.8.0` package publish; lock token names here.

### 0.7.0 — Theme Engine & Persisted Customization
- **Goal:** Give users first-class light/dark switching, preset color schemes, accent color selection, font family, corner radius, and saved browser preferences.
- **Scope:** Built-in light/dark tokens (expanding existing `themes/dark.css` seed), 3+ preset themes, live theme/accent/font/radius customizer panel, `localStorage` persistence with no flash of wrong theme (`<head>` inline-free class/attribute boot note).
- **Dependencies:** `0.6.0` color tokens.
- **Done when:** All components and demo pages pass contrast and `320–1440px` layout checks across light, dark, sharp/rounded radius, and font presets; preference persists across reloads and respects `prefers-color-scheme` fallback.
- **Risks:** Neo-brutalist hard shadows must stay readable in dark mode; verify dark shadow/border tokens carefully.

### 0.8.0 — First Public Package Release (npm, Packagist, PyPI)
- **Goal:** Publish signed, clean, reproducible `wakuframe` packages to npm, Packagist, and PyPI using the proven starters from `0.5.0`.
- **Scope:** Final package metadata & entrypoints audit, `0.5.0` integration smoke checks against published test/staging artifacts, registry publishes, live `cdn.jsdelivr.net/npm/wakuframe@...` SRI snippets, and `docs/RELEASE-CHECKLIST.md` updates.
- **Dependencies:** `0.5.0` (verified starters), `0.6.0`, `0.7.0`.
- **Done when:** `npm install wakuframe`, `composer require wakuframe/wakuframe-php`, and `pip install wakuframe` install cleanly in clean sandboxes and pass smoke checks; 2FA and tag-based provenance verified.
- **Risks:** Naming collisions or broken package paths; run dry-runs and name-availability checks first (never publish unverified CSS/JS contracts).

---

## Components Phase

> **Size-budget rule starting `0.9.0`:** Core shell stays within `12 KB CSS / 8 KB JS` gzip. New heavy or specialized widgets ship as modular `dist/components/*` files with per-component budgets in `scripts/qa.mjs` in addition to a tracked full-bundle cap.

### 0.9.0 — Overlays & Interactive Disclosures
- **Goal:** Deliver accessible overlay, drawer, tab, and disclosure widgets with subtree re-init support.
- **Scope:** `accordion`, `offcanvas`, `toggler` (general show/hide/class toggle helper), plus verified refinements to existing `dropdowns`, `modals`, and `tabs`.
- **Dependencies:** `0.7.0` theme tokens.
- **Done when:** Focus trapping, `Escape` dismissal, `Arrow` keys, `aria-expanded`/`aria-controls`, and `Wakuframe.init()`/`destroy()` pass in all 3 CI engines.
- **Risks:** Scroll-lock conflicts between nested `offcanvas`, `modal`, and mobile `.wk-sidebar`; share one lock reference counter.

### 0.9.1 — Core Surfaces, Banners & Status Primitives
- **Goal:** Complete foundational surface cards, inline/floating alerts, banners, and compact status tags.
- **Scope:** `cards` (extended with `sample cards`, `card actions`, `card masonry`), `banner`, `cookie banner` (moved from `0.13`), `alerts` (extend), `toast` (extend), `avatars` (extend with stacks/sizes), `badges` (extend), `tags` (removable/filter chips), `buttons` (extend), `switch` (extend).
- **Dependencies:** `0.9.0` (`toggler` / `dropdowns` for card actions).
- **Done when:** Masonry cards reflow cleanly without fixed JS heights (`320–1440px`), removable tags work by keyboard, cookie banner dismisses without layout shift, size budget respected.
- **Risks:** CSS multi-column masonry keyboard tab-order quirks; use CSS grid/column patterns that keep DOM reading order predictable.

### 0.10.0 — Navigation, Progress & Loading States
- **Goal:** Provide step-by-step progress, segmented toggles, section tracking, and loading skeletons/loaders.
- **Scope:** `navigation` (extend), `pagination` (extend), `steps`, `segmented control`, `scroll spy`, `progress` (extend), `placeholder` (skeleton blocks), `text shimmer` (moved from `0.12`), `page loader` (moved from `0.13`).
- **Dependencies:** `0.7.0` theme tokens, `0.9.0` nav helpers.
- **Done when:** `scroll spy` updates active links smoothly without jank, `text shimmer` and `page loader` honor `prefers-reduced-motion`, and `segmented control` passes `44px` tap targets.
- **Risks:** Animated shimmers and spinners failing reduced-motion checks; provide static high-contrast fallbacks automatically.

### 0.10.1 — Lists, Typography & Copyable Code Blocks
- **Goal:** Standardize vertical lists, rich typography helpers, and copy-ready code blocks across the kit.
- **Scope:** `list`, `icon list`, `typography`, `inline code`, `code block`, `clipboard` (reusable kit component extracted from site copy pattern).
- **Dependencies:** `0.7.0` font/theme tokens, `0.9.1` badges/buttons.
- **Done when:** `clipboard` announces `"Copied"` cleanly via `aria-live`, works over `http://` and `file://`, and `code block` scrolls horizontally inside `320px` cards without page overflow.
- **Risks:** Clipboard async races on older/local contexts; keep the `file://`-safe synchronous fallback verified in `0.4.0`.

### 0.11.0 — Form Foundations & Numeric/Rating Inputs
- **Goal:** Expand core inputs and form layouts with numeric steppers, password feedback, and accessible star ratings.
- **Scope:** `form elements` (extend), `form layout` (horizontal/grid/sectioned), `number input` (`+/-` steppers `>= 44px`), `password strength` meter (`aria-live`), `star rating`.
- **Dependencies:** `0.9.1` buttons/badges, `0.10.0` progress bars.
- **Done when:** All mobile inputs maintain `>= 16px` font size, `star rating` uses semantic radio inputs keyboard-operable with Arrow keys, and `password strength` does not rely on color alone.
- **Risks:** Stepper buttons cramping `320px` fields; enforce stacked/compact sizing cleanly.

### 0.11.1 — Advanced & Formatted Form Controls
- **Goal:** Deliver masked inputs, searchable comboboxes, and international phone inputs as standalone opt-in JS modules.
- **Scope:** `input mask`, `combobox` (searchable select + multi-select with tags), `phone input` (country prefix + validation).
- **Dependencies:** `0.9.0` dropdowns, `0.9.1` tags, `0.11.0` form elements.
- **Done when:** `combobox` implements ARIA listbox/combobox keyboard rules cleanly across all 3 engines, `input mask` handles paste and mobile virtual keyboards cleanly, modules ship separately under `dist/components/`.
- **Risks:** Android IME / composition events breaking cursor position in `input mask`; test input events defensively and keep minimal scope.

### 0.12.0 — Data Display & Operational Status
- **Goal:** Upgrade tables into rich structured data grids plus live signal/uptime status widgets.
- **Scope:** `tables` (extend), `data grid` (sticky header, density, sort/selection state CSS/JS), `signal` (strength bars), `tracking` (segment status strip).
- **Dependencies:** `0.9.1` badges/buttons, `0.10.0` pagination, `0.11.0` form elements.
- **Done when:** `data grid` preserves both `.wk-table-wrap` horizontal scroll and `.wk-table--stack` mobile cards; `signal` and `tracking` convey state via text/ARIA, not color alone.
- **Risks:** Sticky table headers colliding with sticky topbar z-index; lock z-index hierarchy against layout tokens.

### 0.12.1 — Media, Carousels & Browser Mockups
- **Goal:** Add clean-room media galleries, accessible image overlays, responsive carousels, and presentation frames.
- **Scope:** `carousel`, `gallery`, `photogrid`, `hover gallery` (with tap/focus support so it is never hover-only), `image labels`, `mockup browser`.
- **Dependencies:** `0.9.1` cards/badges, `0.10.0` steps/indicators.
- **Done when:** `carousel` supports swipe, Prev/Next buttons, `prefers-reduced-motion`, and keyboard navigation; `hover gallery` reveals captions on tap/focus; all images use explicit aspect ratios to avoid layout shift.
- **Risks:** Original placeholder photography/illustrations must satisfy clean-room rules (`THIRD-PARTY-NOTICES.md` or SVG generated assets only).

---

## Pages Phase

> All pages below are built strictly from Wakuframe components and tokens with zero one-off inline styles, using our own clean-room copy and original SVG/CSS graphics.

### 0.13.0 — Authentication & Account Security Pages
- **Goal:** Ship complete sign-in, sign-up, recovery, 2-step verification, and lock screen page templates.
- **Scope:** `sign in` (extend), `sign in link` (magic link), `sign in with illustration`, `sign in with cover`, `sign up`, `forgot password`, `2-step verification`, `2-step verification code`, `lock screen`.
- **Dependencies:** `0.11.0` form layout + password strength, `0.11.1` input mask (for 2-step code formatting).
- **Done when:** All 9 pages pass keyboard tab order, validation states, `320px` auth-card fit, and zero console errors across all 3 engines.
- **Risks:** Duplicate markup across 4 sign-in variants; share one clean template pattern with documented layout modifiers.

### 0.13.1 — Onboarding, Legal & System Error Pages
- **Goal:** Complete onboarding, terms of service, HTTP error, maintenance, and empty-shell starter templates.
- **Scope:** `onboarding`, `terms of service`, `404` (extend), `500`, `maintenance`, `blank page`, `empty page`.
- **Dependencies:** `0.9.1` cards/buttons, `0.10.0` steps/typography.
- **Done when:** `500` and `maintenance` reuse the minimal error layout cleanly without loading extra scripts; `onboarding` steps work by keyboard and mobile touch.
- **Risks:** Scope creep in `onboarding` (should stay template markup, not wizard engine).

### 0.14.0 — Billing, Checkout & Invoice Pages
- **Goal:** Provide payment, cart, invoice, and billing profile admin templates.
- **Scope:** `billing`, `pay`, `shopping cart`, `invoice`.
- **Dependencies:** `0.11.0` number input/form layout, `0.11.1` input mask (card/expiry formatting), `0.12.0` tables.
- **Done when:** All 4 templates render line-item tables cleanly at `320px`, `invoice` remains legible when printed/exported, and no real payment keys/scripts are included.
- **Risks:** Complex line-item tables overflowing `320px`; enforce `.wk-table--stack` or responsive summary blocks.

### 0.14.1 — Plan, Pricing Display, Trial & License Pages
- **Goal:** Provide SaaS/product admin UI templates for pricing displays, subscription plan switches, trial expiry, and software licenses.
- **Scope:** `pricing cards`, `pricing table`, `settings plan`, `trial ended`, `license`. *(Note: UI template layouts for user apps; Wakuframe itself remains free and open source.)*
- **Dependencies:** `0.9.1` cards/badges/switch, `0.10.0` segmented control (monthly/yearly toggle), `0.12.0` tables, `0.14.0` billing patterns.
- **Done when:** Monthly/annual switch updates accessible prices/states cleanly; comparison table stacks cleanly on small screens; license key block integrates `clipboard`.
- **Risks:** `pricing cards` and `pricing table` overlap heavily; build them as two variants on one shared pricing data pattern.

### 0.15.0 — Operations & Monitoring Pages
- **Goal:** Build core admin operational pages for users, logs, tasks, monitoring, and metric widgets.
- **Scope:** `users`, `activity`, `logs`, `tasks`, `uptime monitor`, `widgets`.
- **Dependencies:** `0.9.1` avatars/badges/tags, `0.12.0` tables/data grid/signal/tracking.
- **Done when:** `logs` wraps long lines inside `320px` viewports, `tasks` filters and `uptime monitor` bars work without hover-only tooltips, and all pages reuse library components only.
- **Risks:** High component density hurting mobile readability; require mobile stacked views for dense rows.

### 0.15.1 — Workspace Settings, Search, FAQ, Wizard & Jobs
- **Goal:** Deliver multi-section settings, search results, FAQ, multi-step wizard, and job board templates.
- **Scope:** `settings`, `search results`, `FAQ`, `wizard`, `job listing`.
- **Dependencies:** `0.9.0` accordion (FAQ)/tabs, `0.10.0` steps (wizard)/pagination, `0.11.0` forms.
- **Done when:** `wizard` step transitions move focus to step headings cleanly; `FAQ` accordion passes keyboard controls; `settings` sidebar stacks cleanly on mobile.
- **Risks:** `wizard` state logic bloating JS; keep wizard helper minimal and event-driven.

### 0.15.2 — Communication Pages (Email Inbox & Chat)
- **Goal:** Build responsive multi-pane inbox and chat templates suitable for desktop split views and narrow mobile screens.
- **Scope:** `email inbox`, `chat`.
- **Dependencies:** `0.9.0` offcanvas (mobile folder/thread drawer), `0.9.1` avatars/badges/buttons, `0.10.1` list, `0.11.0` forms.
- **Done when:** Folder/conversation lists collapse into usable mobile panels at `320px–767px` without trapping focus or overflowing horizontally.
- **Risks:** Two-pane and three-pane layouts often break on `320px`–`768px`; design mobile-first single-pane switching first.

---

## Plugins Phase (External Libraries: Theme CSS + Docs + Examples Only)

### 0.16.0 — Data & Picker Plugin Themes
- **Goal:** Ship neo-brutalist theme stylesheets, clean documentation, and live examples for charts, data tables, date pickers, and color pickers.
- **Scope:** `charts` (Chart.js / Apache ECharts), `datatables` (Tabulator / Grid.js), `date picker` (Flatpickr / Vanilla Calendar Pro), `color picker` (Coloris / Pickr).
- **Dependencies:** `0.6.0` chart/color tokens, `0.7.0` theme switching, `0.12.0` tables.
- **Done when:** Zero plugin vendor code is bundled in `dist/`, plugin themes respond dynamically to `light`/`dark`/accent token overrides, and `375px` touch interaction tests pass for pickers.
- **Risks:** Picker popups clipping on `320px`; enforce responsive mobile modes in plugin init recipes.

### 0.17.0 — Interaction Plugin Themes
- **Goal:** Theme and document dropzone uploaders, drag-and-drop sorting, media lightboxes, and product tours.
- **Scope:** `dropzone` (FilePond / Uppy / Dropzone), `sortable` (SortableJS / Dragula), `lightbox` (GLightbox / PhotoSwipe), `tour` (Driver.js / TourGuide JS).
- **Dependencies:** `0.7.0` theme tokens, `0.12.1` media galleries.
- **Done when:** Theme CSS matches neo-brutalist borders/shadows, keyboard alternatives are documented for `sortable` drag handles, and `lightbox`/`tour` dialogs restore focus on close.
- **Risks:** Avoiding `AGPLv3` / paid tour libraries (`Intro.js`, `Shepherd.js`); stick strictly to verified permissive defaults in [plugins.md](plugins.md).

### 0.18.0 — Large Plugin Themes
- **Goal:** Theme and document full calendars, interactive maps, and a permissive rich text editor alternative to TinyMCE.
- **Scope:** `fullcalendar` (FullCalendar Standard / EventCalendar), `map` (Leaflet / MapLibre GL JS), `rich text editor` (Quill / Tiptap / Lexical).
- **Dependencies:** `0.7.0` theme tokens, `0.16.0` plugin theme architecture.
- **Done when:** Standard/open-source views theme cleanly in light & dark modes, tile attribution and non-commercial tile server warnings are documented for `map`, and TinyMCE `GPLv2+` caveats are avoided via Quill/Tiptap defaults.
- **Risks:** Premium calendar/editor add-ons and OpenStreetMap tile rate limits confusing users; highlight license boundaries prominently in docs.

---

## Localization, Polish & 1.0 Stability Phase

### 0.19.0 — Multi-Language & Localization Support
- **Goal:** Standardize built-in UI string overrides, date/number/plugin locale hooks, and document translation architecture (scoped by Open Question 1).
- **Scope:** Configurable string dictionary (`Wakuframe.setStrings()` / HTML `data-wk-i18n-*`), documented plugin locale wiring for `date picker` and `fullcalendar`, validation & clipboard translation keys, and optional extra docs languages if approved.
- **Dependencies:** `0.11.x` forms, `0.16.0`–`0.18.0` plugins, owner decision on Open Question 1.
- **Done when:** Demo pages render cleanly with swapped locales without clipping buttons/tabs (`320px`), and zero untranslatable hardcoded JS alert/copy labels remain.
- **Risks:** Longer translated strings (e.g., German/Indonesian headings) overflowing fixed `320px` components; add long-word stress check to CI.

### 0.20.0 — Final Polish, Performance & User Feedback Pass
- **Goal:** Audit accessibility, optimize CSS/JS bundle weights and rendering performance, and resolve issues reported by early `0.8.0–0.19.0` users.
- **Scope:** Comprehensive ARIA/keyboard/screen-reader audit, physical iPhone/Android checklist pass across core pages, dead-token cleanup, per-component size audit, and API ergonomics cleanup.
- **Dependencies:** `0.19.0` + real-device checks + early community feedback.
- **Done when:** Zero open P0/P1 issues in `KNOWN-ISSUES.md`, every component passes 3-engine CI + real-device spot checks, and deprecation warnings (if any) are finalized before `1.0.0`.
- **Risks:** Discovering breaking API changes late; batch all deprecation cleanups strictly inside `0.20.0` before locking `1.0.0`.

### 1.0.0 — Stable Release
- **Goal:** Lock Wakuframe's CSS class contract, `--wk-*` design token architecture, and JS public API under strict SemVer stability.
- **Scope:** Final stable packages on npm, Packagist, and PyPI; `1.0` migration notes; long-term compatibility commitment for `.wk-*` classes and tokens.
- **Dependencies:** `0.20.0`.
- **Done when:** Every `0.x` deprecation note is resolved, all Tier 1 verified starters install `1.0.0` cleanly, CI is 100% green across all 3 engines, and release tag + SRI hashes are published.
- **Risks:** Prematurely tagging `1.0.0` with unverified packages or unstable plugin CSS contracts; do not rush until `0.20.0` passes.
