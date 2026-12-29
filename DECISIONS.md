# Wakuframe Architectural Decisions

## Phase 1: Foundation, Design Tokens & Build Pipeline

### 1. Clean-Room Implementation & `wk-` Namespace
- All CSS classes, custom properties (`--wk-*`), JavaScript APIs (`window.Wakuframe`), and SVG symbol IDs (`#wk-icon-*`) are authored from scratch in a clean-room environment with zero code, class names, or markup copied or adapted from external UI kits.
- Every class uses the `wk-` prefix to prevent collisions and establish clear ownership across layout, component, and utility layers.

### 2. Zero-Dependency Build Pipeline (`scripts/build.mjs`)
- Built using only Node.js built-in ESM modules (`node:fs`, `node:path`, `node:url`) so contributors and CI environments require no `npm install` step.
- `wakuframe.config.json` serves as the single source of truth for brand metadata (`brandName`, `brandShort`, `tagline`, `version`, `copyrightYear`), compiled into `src/js/config.js` on every build.
- CSS and JS files are concatenated in deterministic dependency order, gracefully skipping modules scheduled for later phases while emitting both unminified (`dist/wakuframe.css`, `dist/wakuframe.js`) and minified (`dist/wakuframe.min.css`, `dist/wakuframe.min.js`) bundles.

### 3. `file://` Compatibility via IIFE Modules
- Browsers enforce strict CORS restrictions on `<script type="module">` when opening HTML pages directly over the `file://` protocol.
- To guarantee every page works out-of-the-box via `file://` as well as HTTP servers, all browser scripts are written as IIFE modules attaching to `window.Wakuframe` and loaded via standard `<script src="...">` tags with relative paths.

### 4. Injected Inline SVG Icon Sprite (`src/js/icons.js`)
- External `<svg><use href="icons.svg#..."></use></svg>` references fail over `file://` due to browser same-origin SVG restrictions.
- `Wakuframe.initIcons()` idempotently injects a hidden `<svg id="wk-icon-sprite" class="wk-icon-sprite" aria-hidden="true">` containing 34 original 24×24 geometric `<symbol>` icons at runtime, allowing lightweight `<svg class="wk-icon"><use href="#wk-icon-..."></use></svg>` usage everywhere without network requests or CORS errors.

### 5. Token Discipline & Neo-Brutalist Visual System
- All color, spacing, border, hard-offset shadow, typography, z-index, and layout dimension values live exclusively in `src/css/tokens.css` under `:root` (with a documented hook for future `[data-wk-theme="dark"]` overrides).
- Downstream stylesheets (`base.css`, `utilities.css`, and future layout/component layers) reference `--wk-*` tokens exclusively with zero hard-coded color literals.
- HTML pages contain zero `style="..."` attributes and zero `<style>` tags.

### 6. System Font Stack
- Uses `--wk-font-sans` (`system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`) and `--wk-font-mono` (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, ...`) to avoid external font CDN requests, preserve offline/`file://` reliability, and render crisp geometric typography immediately with zero layout shift.

### 7. WCAG AA Contrast & Semantic Palette
- Base canvas (`#F4F1EA`) and card surfaces (`#FFFFFF`) pair with deep ink (`#111111`, ~18:1 contrast) and muted ink (`#4A4A4A`, >7:1 contrast).
- High-visibility neo-brutalist primary yellow (`#FFE500`), warning amber (`#FF9F1C`), success green (`#22C55E`), and info cyan (`#38BDF8`) pair with dark ink (`#111111`), while saturated accent purple (`#5B3DF5`) and danger red (`#D62828`) pair with inverse white ink (`#FFFFFF`) to satisfy WCAG AA contrast across interactive states and soft tint surfaces.

## Phase 2: Layout Shell & Responsive Sidebar

### 8. `960px` Responsive Sidebar Breakpoint
- Viewports `<960px` (`@media (max-width: 959px)`) render `.wk-sidebar` as an off-canvas fixed drawer (`--wk-z-drawer`) paired with `.wk-sidebar-backdrop`, `.wk-sidebar-close`, and `.wk-body-locked`, leaving full horizontal width for operational tables and forms on tablets and phones.
- Viewports `>=960px` (`@media (min-width: 960px)`) render `.wk-sidebar` as a sticky left rail (`--wk-sidebar-width: 260px`) that collapses to icon-only (`--wk-sidebar-collapsed-width: 72px`) via `.wk-shell--collapsed`.
- Crossing from mobile to desktop automatically closes any open mobile drawer and unlocks body scroll so no stale backdrop or scroll lock persists.

### 9. Safe `localStorage` Persistence Over `file://`
- Desktop sidebar collapse state is persisted under `'wk-sidebar-collapsed'` in `localStorage`, wrapped in `try { ... } catch (e) {}` blocks so browsers or strict privacy modes that throw `SecurityError` on `file://` origins degrade gracefully without breaking layout initialization.

### 10. Verification Strategy (Automated Node.js Checks)
- Because Chrome DevTools MCP is not connected in this environment, Phase 2 layout, token discipline, SVG icon references, accessibility attributes, contrast pairs, and `sidebar.js` DOM/keyboard/storage behaviors are verified via automated Node.js DOM/CSS/contrast checks alongside `node scripts/build.mjs`.

## Phase 3: Forms, Data Display & Feedback Components

### 11. Component Layer Separation (`src/css/components/*.css`)
- Component styles are grouped into three focused stylesheets (`forms.css`, `data-display.css`, `feedback.css`) compiled between `layout.css` and `utilities.css` so utility classes can override spacing/alignment cleanly without `!important` battles.
- All interactive controls (`buttons`, `inputs`, `selects`, `checkboxes`, `radios`, `switches`) share a single `:focus-visible` ring (`--wk-color-focus`) and crisp zero-radius neo-brutalist borders.

### 12. Accessible, Stack-Aware Interactive Modules (`src/js/*.js`)
- **Dropdown (`dropdown.js`):** Supports click toggle, `ArrowDown`/`ArrowUp`/`Home`/`End` menu navigation, `Escape` close with focus restoration to the toggle, and outside-click dismissal.
- **Modal (`modal.js`):** Maintains an `openStack` of active `.wk-modal--open` dialogs, restores focus to each opener on close, traps `Tab`/`Shift+Tab` inside visible focusable elements, closes on `Escape` or backdrop click, and coordinates `.wk-body-locked` with the mobile sidebar drawer.
- **Tabs (`tabs.js`):** Scopes tab lookup via `closest('[data-wk-tabs]')` to support nested structures, updates `aria-selected`, `tabindex` (`0`/`-1`), and `[hidden]` panels, and implements `ArrowRight`/`ArrowLeft`/`Home`/`End` keyboard navigation skipping disabled tabs.
- **Toast & Alert (`toast.js`):** Exposes `Wakuframe.toast({ title, message, variant, duration })`, auto-binds `[data-wk-toast-trigger]` buttons and `[data-wk-alert-close]` dismiss buttons, and clears any active `setTimeout` handle immediately when a toast is closed manually.

## Phase 4: Demo & Starter Pages

### 13. Complete Static `file://` Showcase & Operational Templates
- Six standalone pages (`dashboard.html`, `list.html`, `form.html`, `showcase.html`, `login.html`, `404.html`) demonstrate the full shell, auth layout (`.wk-auth-shell`), pure-CSS bar chart, filterable table pattern, validation states, and all 34 SVG icons.
- Every page embeds static fallback text matching `wakuframe.config.json` alongside `[data-wk-brand]`, `[data-wk-brand-short]`, `[data-wk-year]`, `[data-wk-tagline]`, and (on shell pages) `[data-wk-version]` hydration hooks, with zero inline `style="..."` attributes or `<style>` blocks.

## Phase 5: Automated QA Audit & Documentation

### 14. Zero-Dependency QA Suite (`scripts/qa.mjs`)
- Added `scripts/qa.mjs` using only Node.js built-in modules (`node:fs`, `node:path`, `node:url`, `node:vm`) to enforce:
  - Zero hard-coded hex/`rgb()`/`rgba()`/`hsl()`/`hsla()` color literals outside `src/css/tokens.css`.
  - 100% usage of all 78 `--wk-*` tokens defined in `src/css/tokens.css`.
  - Zero inline `style=` attributes, `<style>` blocks, or stray `.css` files outside `src/css/` and `dist/`.
  - Programmatic WCAG AA (`>= 4.5:1`) contrast verification across all 26 core foreground/surface token pairs (observed minimum `5.01:1` for `danger-ink` `#FFFFFF` on `danger` `#D62828`).
  - Full HTML integrity across all 6 `pages/*.html` (34 `#wk-icon-*` references, relative `.html`/`.css`/`.js` targets, unique IDs, `for`/`aria-*`/`data-wk-modal-open`/fragment ID resolution, `wk-*` class existence against `dist/wakuframe.css`, and hydration hook consistency).
  - `vm.Script` syntax validation for every file in `src/js/` and `dist/`, plus mocked-DOM behavioral/keyboard tests on both `dist/wakuframe.js` and `dist/wakuframe.min.js` with strict zero-dangling-timer verification.
  - Single-source verification that `wakuframe.config.json` drives `src/js/config.js` and `dist/wakuframe.js`, and `--wk-color-primary` is declared solely in `src/css/tokens.css`.

## Phase A: Real Rendering QA (`scripts/qa-render.mjs`)

### 15. Playwright Chromium Dev-Only QA Harness
- Added `playwright` (`^1.66.0`, Apache-2.0) strictly as a devDependency in `package.json` (`node_modules/` excluded from `dist/` and `.gitignore`, documented in `THIRD-PARTY-NOTICES.md`).
- Created `scripts/qa-render.mjs` (wired optionally into `scripts/qa.mjs --render`) to render every page in `pages/` over `file://` across `320`, `375`, `414`, `768`, `1024`, and `1440` px widths, saving full-page screenshots to `qa/screenshots/` and asserting 0 console/page errors, 0 horizontal document overflow, 0 unintended element clipping, and 0 topbar control overlaps.
- Real rendering caught and resolved five mobile layout defects missed by static checks: inactive `.wk-tooltip::after` off-screen horizontal overflow (changed to `display: none` when inactive), `code` URL wrapping (`overflow-wrap: anywhere`), `.wk-grid > * { min-width: 0; }`, `<320/480px` button/input-group/chart-axis wrapping (`forms.css`, `data-display.css`, `pages/404.html`), and `pre { max-width: 100%; }`.

## Phase B: Mobile-First Hardening & Touch QA

### 16. Touch Targets (`--wk-touch-target: 2.75rem`) & Zero iOS Auto-Zoom
- Added `--wk-touch-target: 2.75rem` (`44px`) in `src/css/tokens.css`, bringing the total token count to 79 (all 100% referenced).
- Enforced `min-height: var(--wk-touch-target)` (and `min-width: var(--wk-touch-target)` for square icon triggers) across `.wk-nav-link`, `.wk-dropdown-item`, `.wk-page-link`, `.wk-topbar-menu-btn`, `.wk-topbar-collapse-btn`, `.wk-topbar-icon-btn`, `.wk-sidebar-close`, `.wk-modal-close`, `.wk-alert-close`, `.wk-toast-close`, `.wk-tab`, `.wk-check`, `.wk-switch`, `.wk-btn`, `.wk-btn--md`, `.wk-btn--icon`, and `.wk-page-action-link`. Compact `.wk-btn--sm` and `.wk-table-action-btn` expand to `>= 44x44px` under `@media (max-width: 767px), (pointer: coarse)`.
- Set `font-size: var(--wk-text-base)` (`16px`) on `.wk-input`, `.wk-textarea`, `.wk-select`, and `.wk-topbar-search-input` under `@media (max-width: 767px), (pointer: coarse)` to prevent iOS Safari focus auto-zoom while preserving compact `14px` desktop typography.

### 17. Viewport Cover, Safe-Area Insets & Reduced Motion
- Updated `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">` across `index.html` and all 6 `pages/*.html`.
- Applied `env(safe-area-inset-*)` padding/offsets in `src/css/layout.css` (`.wk-topbar`, `.wk-sidebar`, `.wk-footer`), `src/css/components/bottom-nav.css` (`.wk-bottom-nav`, `.wk-has-bottom-nav`), and `src/css/components/feedback.css` (`.wk-toast-stack`).
- Added `@media (prefers-reduced-motion: reduce)` in `src/css/base.css` to collapse animation/transition durations and neutralize button translation transforms.

### 18. Touch-Accessible Tooltips, Drawer Hardening, Stacked Tables & Bottom Navigation
- Extended `.wk-tooltip[data-wk-tooltip]` to display on `:hover`, `:focus-visible`, `:focus-within`, and `.wk-tooltip--open`, backed by `Wakuframe.initTooltips()` in `src/js/index.js` for tap toggling and outside-click/`Escape` dismissal, plus mobile repositioning for `--left`/`--right` tooltips `<640px`.
- Hardened `src/js/sidebar.js` so tapping any `.wk-nav-link` inside `.wk-sidebar` closes the open mobile drawer, clears `.wk-body-locked`, and restores focus to `[data-wk-sidebar-toggle]`.
- Added Responsive Table Pattern 2 (`.wk-table--stack` in `src/css/components/data-display.css` using visually-clipped `thead`, card-styled `tr`, `display: block` on `td`, and `td[data-label]::before`), live on `pages/list.html` and demonstrated alongside Pattern 1 (`.wk-table-wrap`) in `pages/showcase.html`.
- Created `src/css/components/bottom-nav.css` (`.wk-bottom-nav`, `.wk-bottom-nav-list`, `.wk-bottom-nav-item`, `.wk-bottom-nav-item--active`, `.wk-has-bottom-nav`, `.wk-bottom-nav--preview`), live on `pages/dashboard.html` (`<960px`) and previewed in `pages/showcase.html`.

### 19. Mobile Performance Budgets & 375px Touch-Emulation QA
- Extended `scripts/build.mjs` to report raw, minified, and `min+gzip` sizes via `node:zlib`.
- Defined and enforced strict mobile gzip budgets in `scripts/qa.mjs`:
  - `dist/wakuframe.min.css` gzip `<= 12 KB` (`12288` bytes; observed `9608` B / `9.38 KB`)
  - `dist/wakuframe.min.js` gzip `<= 8 KB` (`8192` bytes; observed `6984` B / `6.82 KB`)
- Extended `scripts/qa-render.mjs` with `runTouchTests(browser)` at `375x812` (`hasTouch: true, isMobile: true`) verifying drawer tap/backdrop/`Escape`/`.wk-nav-link` flows, dropdown tap/outside-tap, tab switching, modal tap/close focus restoration, tooltip tap toggle, `>= 16px` input fonts, `>= 44px` touch target bounding boxes, `.wk-table--stack` `display: block` cells, `form.html` validation feedback, and `.wk-bottom-nav` responsive visibility (`375px` visible / `1024px` hidden).

## Phase C: Expandability Architecture

### 20. CSS `@layer` Cascade & Two-Tier Token Split
- Added explicit `@layer tokens, base, layout, components, utilities, overrides;` ordering at the top of `src/css/tokens-core.css`, `dist/wakuframe.css`, `dist/wakuframe-core.css`, and standalone `dist/components/*.css` bundles.
- Wrapped all rules across `tokens-core.css` & `tokens-semantic.css` (`@layer tokens`), `base.css` (`@layer base`), `layout.css` (`@layer layout`), `components/*.css` (`@layer components`), `utilities.css` (`@layer utilities`), and `themes/*.css` (`@layer overrides`), allowing predictable overrides without `!important`.
- Split `src/css/tokens.css` into two tiers: `src/css/tokens-core.css` (raw `--wk-raw-*` palette and scale literals) and `src/css/tokens-semantic.css` (semantic `--wk-*` roles referencing `--wk-raw-*` with zero hard-coded colors), keeping `src/css/tokens.css` as an `@import` entry file.
- Normalized `.wk-card-title` (`color: inherit`), `.wk-feedback--valid`, and `.wk-swatch--*-soft` (`color: var(--wk-color-ink)`) so `-soft` tint backgrounds pair consistently with `--wk-color-ink` across both light and dark themes.

### 21. Theme Packs (`themes/`) & Modular Distribution (`dist/`)
- Created `themes/default.css`, `themes/dark.css` (`[data-wk-theme="dark"]`, min `5.73:1` contrast), and `themes/mint.css` (`[data-wk-theme="mint"]`, min `5.01:1` contrast), all verified programmatically against WCAG AA (`>= 4.5:1`) in `scripts/qa.mjs`.
- Extended `scripts/build.mjs` to emit `dist/wakuframe-core.{css,min.css}`, per-component `dist/components/*.{css,min.css,js,min.js}`, compiled `dist/themes/*.{css,min.css}`, an ESM wrapper (`dist/wakuframe.esm.js`) for Vite/ESM bundlers, and TypeScript declarations (`dist/wakuframe.d.ts`), while preserving `file://` IIFE compatibility and staying under gzip budgets (`wakuframe.min.css` `10154 B` <= `12288 B`, `wakuframe.min.js` `7921 B` <= `8192 B`).

### 22. JS Plugin Registry, Subtree Lifecycle & Custom Events
- Upgraded `src/js/index.js` with `Wakuframe.register(name, { init, destroy })`, subtree-scoped `Wakuframe.init(root = document)`, and `Wakuframe.destroy(root = document)` for htmx, Turbo, Livewire, Inertia, and SPA mounts without duplicate listeners.
- Upgraded `config.js`, `sidebar.js`, `dropdown.js`, `modal.js`, `tabs.js`, and `toast.js` to accept an optional `root` scope, unbind listeners cleanly on `destroy(root)`, and emit bubbling `CustomEvent` notifications (`wk:sidebar:open`, `wk:sidebar:close`, `wk:dropdown:open`, `wk:dropdown:close`, `wk:modal:open`, `wk:modal:close`, `wk:tab:change`, `wk:toast:show`).

### 23. Zero-Core-Edit Extension Gate & Governance
- Authored `docs/EXTENDING.md` (layers, two-tier tokens, themes, plugin lifecycle, custom events, SemVer stability policy, acceptance checklist) and `CHANGELOG.md`.
- Added gate example `extensions/callout/` (`callout.css` in `@layer components` with zero hard-coded colors; `callout.js` registering `callout` via `Wakuframe.register` and emitting `wk:callout:dismiss`) wired into `pages/showcase.html` (`#extension-callout`) without modifying core `src/css/` or `src/js/`, verified by both mocked-DOM tests in `scripts/qa.mjs` and 375px tap emulation in `scripts/qa-render.mjs`.

## Phase D & E: Universal Distribution, Smoke Testing & Documentation

### 24. Thin-Adapter Universal Packaging (Zero Core Fork)
- All ecosystems consume the exact same compiled `dist/` core (`dist/wakuframe.{css,min.css,js,min.js,esm.js,d.ts}`, `dist/wakuframe-core.*`, `dist/components/*`, `dist/themes/*`) with zero duplicated CSS/JS forks.
- Root `package.json` defines clean `exports` (`./css`, `./css/min`, `./core.css`, `./components/*`, `./themes/*`, `./js`, `./esm`, `./types`) and a strict `files` whitelist excluding `qa/`, `integrations/`, and `node_modules/`.
- Tier 1 adapters ship thin framework glue only where helpful (e.g., `integrations/php/src/Assets.php` + Laravel Blade components + CodeIgniter helper; SPA lifecycle `Wakuframe.init()`/`destroy()` wrappers in `integrations/node-frameworks/`).
- Tier 2 starters (`python`, `rails`, `go`, `java-spring`, `dotnet`, `elixir-phoenix`, `ssg-hugo-jekyll`) ship minimal idiomatic layouts and re-init hooks, explicitly marked **Not verified (runtime unavailable in build environment)** in `docs/INSTALLATION.md`.

### 25. Verified vs. Unverified Smoke Test Boundaries
- Verified directly in this environment: `npm pack` tarball installed into an isolated Vite 8 build (`vite build` succeeded), Playwright Chromium render of `integrations/plain-html/index.html`, `composer validate --strict`, `php -l` across PHP files, `wakuframe-publish`, and `Wakuframe\Assets` + CodeIgniter layout PHP CLI render.
- Unverified in live framework servers: Next.js, Nuxt, SvelteKit, Astro, Express, full Laravel/CodeIgniter apps, and all Tier 2 ecosystems (`python`, `rails`, `go`, `java-spring`, `dotnet`, `elixir-phoenix`, `hugo`/`jekyll`), plus live CDN fetches prior to registry publish.
- Updated `wakuframe.config.json` version to `0.2.0` so package, config, and static fallback metadata stay aligned.

## Branch 2: Public Documentation & Search

### 26. English-Only Deep Technical Documentation (`docs/`) with Indonesian Bridge (`id/docs/index.html`)
- For `v0.2.0` (pre-1.0), the 13 deep technical documentation pages (`site/content/docs/*.md` compiled to `docs/index.html` and `docs/<slug>/index.html`) are authored in English only, while the landing page (`id/index.html`) and demo hub (`id/demo/index.html`) remain bilingual.
- Maintaining a single English source of truth for `.wk-*` class references, `--wk-*` token tables, `data-wk-*` hooks, and live HTML component previews avoids drift and stale translations while pre-1.0 APIs are still evolving.
- Added `/id/docs/index.html` as a dedicated Indonesian bridge page inside the same `.wk-shell` explaining the English-only technical docs scope, linking directly to every English documentation section (`../../docs/...`), and preserving consistent `hreflang="en"` / `hreflang="id"` / `hreflang="x-default"` metadata across `sitemap.xml` and all generated HTML pages.

### 27. Zero-Network Client-Side Search & Live Markdown Component Previews
- `scripts/site.mjs` compiles fenced ```` ```html preview ```` blocks (and `<!-- preview:start --> ... <!-- preview:end -->`) into both an interactive `.wk-preview-frame` and a copyable `.wk-code-block`, wraps Markdown tables in `.wk-table-wrap > .wk-table`, validates heading hierarchy (`h1` page title + `## h2` / `### h3` without skipped levels), and generates `assets/site/search-index.js` (`window.WAKUFRAME_SEARCH_INDEX`).
- Client-side docs search in `site/js/site.js` uses `data-wk-site-root` relative paths and `window.WAKUFRAME_SEARCH_INDEX` so filtering works identically over `file://` and `/wakuframe/` subpaths with zero network requests.

## Branch 3 & 4: Public Website (`v0.3.0`), Blog, Support & Pages Deployment

### 28. Static Site Generator (`scripts/site.mjs`) & `marked` Dev Dependency
- Selected `marked` (`^18.4.1`, MIT License, recorded in `THIRD-PARTY-NOTICES.md`) as a build-time-only devDependency for Markdown compilation (`docs/` and `blog/`), leaving `dist/` with zero runtime dependencies.
- All site HTML uses computed relative prefixes (`data-wk-site-root` / `relRoot`) with zero root-absolute `/...` links so every page works identically from `file://` and from `https://anggafartiteur.github.io/wakuframe/`.

### 29. Root-Committed Static Pages Output & `.nojekyll` (No Pages Settings Change)
- Committed generated static site HTML, `assets/site/`, and an empty `.nojekyll` file at the repository root on `main` so the existing GitHub Pages configuration (`main` branch, `/` root) skips Jekyll/Liquid processing on `integrations/` Markdown templates and serves the prebuilt static site directly without changing repository visibility or Pages workflow settings. (Switching later to a GitHub Actions Pages build remains an open owner decision.)

### 30. Zero Tracking, Zero Widgets & Strict Scope Honesty
- The public website sets zero cookies, loads zero external analytics or third-party scripts, and uses plain links to `https://trakteer.id/anggafartiteur` without embedding Trakteer widgets.
- Public roadmap and blog content describe product features and verified vs. unverified engineering status only, with zero pricing, paid tiers, or fabricated metrics.

### 31. Benefit-First Public Copy, `<details class="wk-tech-details">` & Tiered Site QA (`scripts/qa-site.mjs`)
- Rewrote all non-technical public pages (`index.html`, `id/index.html`, `demo/`, `id/demo/`, `support/`, `id/support/`, `roadmap/`, `id/roadmap/`, `about/`, `id/about/`, `404.html`, `blog/index.html`, `id/blog/index.html`, `blog/feed.xml` summaries, and `assets/site/og-wakuframe.png`) into plain, benefit-first English and natural Indonesian, keeping technical specifications (CSS `@layer`, gzipped byte budgets, `--wk-*` custom properties, programmatic WCAG AA `4.5:1` contrast, ARIA checks, Playwright Chromium scope, IIFE/ESM packaging) inside closed `<details class="wk-tech-details">` disclosures or `docs/`.
- Refactored `scripts/qa-site.mjs` with `--tier0` (fast static + avoided-terms copy audit with 0 browser launches; observed `Tier 0 duration: 1893ms`, 529 passed, 0 failed) and `--tier1` (single reused Playwright Chromium browser instance, `concurrency = 4`, `reducedMotion: 'reduce'`, `animations: 'disabled'`, `[375, 768, 1280]` default widths, `--widths=...`, and `--pages=...`; observed `Tier 1 duration: 35366ms` across the 13 public pages + landing interactive checks, 60 passed, 0 failed).

### 32. Above-the-Fold `4:3` Demo Crops & 1-Row Swipeable Demo Gallery (`site-fix-demo-gallery`)
- Added `--crops` (and auto-generation when missing) in `scripts/site.mjs` using a single reused headless Chromium instance (`1024x768`, `deviceScaleFactor: 1`, `reducedMotion: 'reduce'`, `fullPage: false`, JPEG quality `88`) to emit `assets/site/screenshots/{dashboard,showcase,list,form}-crop.jpg` (`101–127 KB` each), replacing the seven unused tall full-page PNGs while keeping `assets/site/og-wakuframe.png`.
- Redesigned `demo/index.html` and `id/demo/index.html` around a single-row `.wk-demo-gallery` of 4 clickable `.wk-demo-card` links (`Dashboard`, `Showcase`, `List`, `Form` -> `pages/<page>.html`) that displays as a 4-column grid at `>= 960px` and a horizontal `scroll-snap-type: x mandatory` strip (`70%` card width so the next card peeks in) below `960px`, followed by compact `.wk-demo-extras` links for `Login` and `404` plus the Plain HTML Starter card.
- Enforced `aspect-ratio: 4 / 3; max-height: 55vh; object-fit: cover; object-position: top;` on `.wk-demo-card-img` and `.wk-site-shot img`, and updated the EN/ID landing hero preview to `dashboard-crop.jpg` (`1024x768`, `loading="eager"`).
- Extended `scripts/qa-site.mjs` Tier 0 (explicit numeric `width`/`height` on every `<img>` across all `SITE_PAGES`) and Tier 1 (`375x812` `.wk-demo-gallery` height `< 406px`, swipeable strip `scrollWidth > clientWidth` with zero page overflow at `320px`/`375px`, and visible `<img>` `naturalWidth > 0` & `height <= 60vh`). Observed:
  - Measured `.wk-demo-gallery` height at `375x812`: `275.3px` (`demo/index.html` and `id/demo/index.html`)
  - `node scripts/qa-site.mjs --tier0`: `Tier 0 duration: 3230ms` (`563 passed, 0 failed`)
  - `node scripts/qa-site.mjs --tier1 --widths=320,375,768,1280 --pages=demo/index.html,id/demo/index.html,index.html,id/index.html`: `Tier 1 duration: 22178ms` (`38 passed, 0 failed`)

### 33. Conversational Blog Voice (`"aku"` / `I`) & `v0.3.1` Site Version Alignment (`site-fix-blog-voice`)
- Rewrote all 4 seed blog posts (`site/content/blog/{en,id}/{what-is-wakuframe-and-why,devlog-building-the-mvp}.md`) in a relaxed, honest first-person devlog voice (`I` in English; consistent `"aku"` in Indonesian — never mixing `saya`, `kami`, or `Anda`), with zero emoji, zero fabricated metrics/users, and light technical prose linking to `docs/`.
- Bumped site metadata to `0.3.1` across `wakuframe.config.json`, `package.json`, and `CHANGELOG.md` without modifying `src/` or `dist/` (and without tagging `v0.3.1`).
- Replaced `data-wk-version` with `data-wk-site-version` across `scripts/site.mjs` templates so `dist/wakuframe.min.js` (`0.3.0`) does not overwrite `0.3.1` in live DOM footers/headers on page load, and added `0.3.1` assertions across all `SITE_PAGES`, `blog/feed.xml`, and Tier 1 hydrated DOM checks in `scripts/qa-site.mjs`. Observed:
  - `node scripts/qa-site.mjs --tier0`: `Tier 0 duration: 1588ms` (`603 passed, 0 failed`)
  - `node scripts/qa-site.mjs --tier1 --pages=index.html,404.html,blog/index.html,id/blog/index.html,blog/what-is-wakuframe-and-why/index.html,id/blog/what-is-wakuframe-and-why/index.html,blog/devlog-building-the-mvp/index.html,id/blog/devlog-building-the-mvp/index.html`: `Tier 1 duration: 15338ms` (`48 passed, 0 failed`)

## Version 0.5.0: Modular Size Budgets & Component Isolation (`size-budget`)

### 34. Machine-Readable `budgets.json`, Core JS Bundle & Enforced Per-Component Caps
- Monolithic `dist/wakuframe.min.js` reached `7,974 B` (`~218 B` under `8,192 B`), leaving no safe room for upcoming `0.9+` components in a single monolithic JS budget.
- Rather than silently raising the single-file budget, Wakuframe splits budget governance in `budgets.json`:
  - **Strictly enforced modular budgets (~20–25% headroom over current measured gzip bytes):** `dist/wakuframe-core.min.css` (`<= 6656 B`), `dist/wakuframe-core.min.js` (`<= 3584 B`, newly built from `config.js` + `icons.js` + `index.js`), every `dist/components/*.min.{css,js}`, and every `dist/themes/*.min.css` (`<= 512 B`). Exceeding any enforced budget fails `node scripts/build.mjs` and `node scripts/qa.mjs` in CI (`fast` job).
  - **Informational full-bundle ceiling:** `dist/wakuframe.min.css` (`12288 B`) and `dist/wakuframe.min.js` (`8192 B`) remain documented informational ceilings for backward-compatible monolithic installs. Raising an informational ceiling requires a new `DECISIONS.md` entry explaining why.
- **Component Dependency Rule:** Each component file in `src/css/components/` and `dist/components/` may depend only on `wakuframe-core` (tokens/layers/`config`/`icons`/`index`) and declared entries in `budgets.json`, verified automatically via token scanning and isolated `vm.Script` sandbox checks in `scripts/qa.mjs`.
- **Production vs. Quick-Start Guidance:** Existing `dist/wakuframe.min.{css,js}`, `wk-*` classes, `--wk-*` tokens, and `window.Wakuframe` APIs remain completely unchanged; quick starts still use the full bundle while production docs recommend `wakuframe-core` + needed `dist/components/*` + `dist/themes/*`.

## Version 0.6.0: Color System, Multi-Palette Themes & Zero-Flash Switcher (`colors-core`, `theme-modes`)

### 35. Layered Color Tokens, Dual-Mode Palettes & Modular Theme Budgets
- Split color architecture into `3` neutrals (`black #111111`, `white #FFFFFF`, `paper #FFFBF0`), `12` hue families (`blue`, `azure`, `indigo`, `purple`, `pink`, `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `cyan`) exposing `-fill`, `-on-fill`, and `-ink` tokens, and `9` semantic roles (`primary`, `secondary`, `success`, `warning`, `danger`, `info`, `black`, `white`, `paper`). Legacy `--wk-color-*` semantic tokens map onto roles and `color-mix()`-derived hover/soft tints so all existing components adapt automatically without class renames.
- Shipped three dual-mode (Light / Dark / System `prefers-color-scheme`) palettes (`themes/pop.css`, `themes/candy.css`, `themes/acid.css`) plus combined `dist/themes/palettes.min.css`, preserving backward compatibility for legacy `themes/default.css`, `themes/dark.css`, and `themes/mint.css`. Every shipped combination (`3 palettes x 2 modes x 12 hues` + default roles + dark-mode border/shadow pairs) is enforced by `scripts/lib/color-matrix.mjs` inside `scripts/qa.mjs`.
- Kept `dist/wakuframe-core.min.js` (`2843 B`) and `dist/wakuframe.min.js` (`7974 B`) unchanged in size by placing early flash-prevention boot logic in optional `dist/components/theme-init.min.js` (`508 B` gzip, budget `640 B`) and the `Wakuframe.theme` runtime API in optional `dist/components/theme.min.js` (`1496 B` gzip, budget `1856 B`). Added enforced per-theme budgets in `budgets.json` for `pop.min.css` (`1216 B`), `candy.min.css` (`1024 B`), `acid.min.css` (`1024 B`), and `palettes.min.css` (`2368 B`).

## Version 0.6.1: Core Hue Split, Modular Budgets & Typical Page Weight (`budgets`)

### 36. Separating Full 12-Hue Overrides from Core CSS & Resetting Size Budgets
- **Why core shrank (`6604 B -> 5897 B` gzip):** Moved the 6 non-default hues (`blue`, `azure`, `purple`, `orange`, `lime`, `teal`) and the 24 `[data-wk-primary/secondary="<hue>"]` override selectors out of `src/css/tokens-core.css` and `src/css/tokens-semantic.css` into optional `src/css/colors/hues.css` (`dist/colors/hues.min.css`, `986 B` gzip). `dist/wakuframe-core.min.css` now carries only neutrals plus the 6 hues referenced by default roles (`indigo`, `pink`, `green`, `yellow`, `red`, `cyan`), so adding more palettes, scales, or components in `0.7+` does not bloat every page loading `core`.
- **Self-contained optional features:** `dist/colors/hues.min.css` (`1216 B` cap) and `dist/colors/scales.min.css` (`3264 B` cap, 11-step OKLCH scales) are now enforced modules under `colorsCss`, while `dist/components/theme-panel.min.css` (`2473 B` gzip, `3008 B` cap) includes `hues.css` automatically so `core + theme-panel` supports all 12 accent swatches without extra CSS links. Both `hues.css` and `scales.css` remain included in `dist/wakuframe.min.css`.
- **Per-file enforced budget reset (~20% headroom over measured gzip sizes):**
  - Core: `wakuframe-core.min.css` `6656 B -> 7168 B` (`5897 B` actual), `wakuframe-core.min.js` `3584 B` (`2843 B` actual).
  - Components JS adjusted for RTL awareness & opt-in theme-panel (`theme-panel.min.js` `4096 B -> 4800 B` for `3986 B` actual; `theme.min.js` `1856 B -> 2048 B` for `1687 B` actual; `dropdown.min.js` `2112 B -> 2176 B` for `1795 B` actual; `tabs.min.js` `1984 B -> 2048 B` for `1696 B` actual), and slightly tightened where modules already had >25% headroom (`config`, `icons`, `sidebar`, `modal`, `toast`, `index`, `forms`, `data-display`, `bottom-nav`, `theme-panel.min.css`).
  - Palettes CSS reset for 11-step anchor references & transitions: `pop.min.css` `1216 B -> 1408 B` (`1159 B` actual), `candy.min.css` `1024 B -> 1216 B` (`981 B` actual), `acid.min.css` `1024 B -> 1216 B` (`976 B` actual), `palettes.min.css` `2368 B -> 2432 B` (`2005 B` actual).
- **Informational full-bundle & typical page-weight ceilings:**
  - Raised `dist/wakuframe.min.css` informational ceiling from `12288 B` to `17408 B` (`14283 B` actual, which now bundles RTL logical rules + 11-step OKLCH scales for 3 palettes) and `dist/wakuframe.min.js` from `8192 B` to `10240 B` (`8177 B` actual, which includes RTL tabs/dropdown updates).
  - Added a `Typical Page Weight` informational report to `scripts/build.mjs` measuring linked local CSS+JS gzip bytes for `index.html`, `docs/colors/index.html`, and `pages/dashboard.html` against a `49152 B` (`48 KiB`) soft ceiling (`pageWeight.softCeilingBytes`).

## Version 0.6.2: Manifest-Driven Component Demo (`demo-manifest`, `demo-pages`)

### 37. Single-Source `components.json`, English-Only Demo Pages & Docs Deduplication
- **Single-source manifest & coverage rule:** `components.json` owns all 38 demo entries across 7 groups (`start`, `layout`, `forms`, `data-display`, `feedback`, `navigation`, `pages`), rendering live previews and copy-paste snippets from the exact same `variant.html` string so they cannot drift. `scripts/lib/manifest-coverage.mjs` defines a **component-root class** as any `.wk-<name>` in `src/css/components/*.css` without `--`, not in `ignoredClasses`, not defined in `utilities.css`/`layout.css`, and not starting with `<ownedRoot>-` for any owned root; missing roots **fail** `build.mjs` and `qa.mjs`, while missing non-root modifiers/sub-elements warn only.
- **English-only generated component pages:** Like `/docs/`, generated pages under `/demo/<group>/<slug>/index.html` are English-only while the public Demo Hub (`/demo/` and `/id/demo/`) stays bilingual (EN/ID).
- **Docs deduplication & legacy URLs:** `/docs/components-forms/`, `/docs/components-data/`, and `/docs/components-feedback/` are converted into concise group index pages pointing to `/demo/<group>/<slug>/index.html` (avoiding duplicated previews while preserving old URLs). `pages/showcase.html` becomes a compatibility index with `assets/site/showcase-redirect.js` redirecting legacy hash anchors (`#colors`, `#buttons`, `#tables`, etc.) to their matching demo pages.
- **Kit core untouched:** All demo-page UI behavior (collapsible menu filter, copy button fallback, preview-only LTR/RTL toggle) lives in `site/js/site.js` and `site/css/site.css` so `dist/wakuframe.min.js` stays at `8177 B` gzip.

## Version 0.6.3: English-Only Public Site (`remove-indonesian`)

### 38. Public Site Becomes English-Only; Kit Localization Unchanged
- **Supersedes bilingual-site part of Decision #33:** All Indonesian public website pages, `site/content/blog/id/`, `id/blog/feed.xml`, the EN/ID header language switch, `hreflang` tags, and `/id/` entries in `sitemap.xml` are removed. The public site is now English-only to keep copy, docs, and maintenance focused while pre-1.0.
- **Compatibility redirect stubs:** Nine minimal HTML redirect stubs (`meta refresh`, canonical to the English equivalent, `noindex, follow`, plain link, excluded from `sitemap.xml` and `search-index.js`) remain under `/id/` for removed URLs with English equivalents (`id/index.html`, `id/demo/`, `id/support/`, `id/roadmap/`, `id/about/`, `id/docs/`, `id/blog/`, and the two blog posts). `id/blog/feed.xml` was deleted without a stub. These stubs are removable before `1.0.0`.
- **Kit-level language support unchanged:** The `STRINGS` dictionary inside `src/js/theme-panel.js` (`en` and `id`) and all `src/`/`dist/` localization groundwork remain intact and tracked separately on the roadmap.

---

## v0.7.0 — Typography, Corner Radius & `theme.min.js` Budget

- **Defaults unchanged:** `font = 'system'` and `radius = '0'` remain the zero-request defaults. Default page load makes zero Google Fonts requests.
- **Strict allowlists:** Both `theme-init.js` and `theme.js` enforce fixed allowlists for `font` (`system` + 6 curated fonts) and `radius` (`0`, `4`, `8`, `12`). Google Fonts URLs are built strictly from a hardcoded map (`FONT_URLS`) inside `theme.js`; storage strings are never interpolated into URLs.
- **Enforced budget adjustment:** After compacting `theme-init.js` (`577 B / 640 B`, OK) and `theme-panel.js` (`4729 B / 4800 B`, OK), `dist/components/theme.min.js` measured `2311 B` gzip vs the old `2048 B` limit (`+263 B` delta from the 6 allowlisted Google Fonts URLs, `FONTS`/`RADII` validation, backward-compatible storage handling, `syncFont`, and `<html data-wk-font-load="off">` opt-out). Raised `dist/components/theme.min.js` in `budgets.json` to the smallest 128 B step above `2311 B`: **`2432 B`** (`+121 B` headroom). Left `theme-init.min.js`, `theme-panel.min.js`, and `pageWeight.softCeilingBytes` (`49152 B`) unchanged.
- **Roadmap:** `0.7.1` is reserved for the owner's custom color palette overhaul.

---

## v0.7.1 — Fixed Color Set, 6 Dual-Mode Themes & Size Budgets

- **Fixed color set (`palettes/colors.json` → `src/css/tokens-core.css`):** Replaced palette-relative `--wk-hue-*` tokens and 11-step OKLCH scales with a fixed color set (12 families × 5 steps + nickname aliases, 8 extras, 9 grays) that never changes with the theme. Old hue names (`blue`, `purple`, `pink`, `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `cyan`) alias to their nickname colors; `azure` and `indigo` are removed.
- **6 dual-mode themes (`pop`, `candy`, `acid`, `retro`, `forest`, `ocean`):** Each theme maps only `primary`, `secondary`, `success`, `warning`, `danger`, `info`, `black` (`gray-900`), `white` (`Milk`), and page neutrals. `onFill` is `Milk` only on `retro` `danger` (`Red`) and `forest` `primary` (`Forest`); `gray-900` on all other role fills.
- **Opt-in color utilities (`dist/colors/utilities.min.css`):** Generated `.wk-bg-*`, `.wk-text-*`, and `.wk-border-*` for all fixed colors and nickname aliases as a separate opt-in file, excluded from `wakuframe-core.min.css` and `wakuframe.min.css`.
- **Removed `primary`/`secondary` pickers & API options:** Removing `[data-wk-primary]`/`[data-wk-secondary]` avoids mismatches between Pop Classic hue tokens and theme-specific dark/light mappings. Old stored `primary`/`secondary` keys in `wk-theme-prefs` are ignored silently without errors.
- **Budget adjustments (gzip, before → after):**
  - `dist/colors/hues.min.css` (`988 B / 1216 B`) & `dist/colors/scales.min.css` (`2679 B / 3264 B`) → removed; replaced by opt-in `dist/colors/utilities.min.css` (`2795 B / 3264 B`, `+469 B`).
  - `dist/themes/pop.min.css`: `1152 B` → `613 B` (budget tightened `1408 B` → `768 B`).
  - `dist/themes/candy.min.css`: `973 B` → `511 B` (budget tightened `1216 B` → `768 B`).
  - `dist/themes/acid.min.css`: `969 B` → `505 B` (budget tightened `1216 B` → `768 B`).
  - Added `dist/themes/retro.min.css` (`540 B / 768 B`), `dist/themes/forest.min.css` (`540 B / 768 B`), `dist/themes/ocean.min.css` (`510 B / 768 B`).
  - `dist/themes/palettes.min.css` (now 6 themes): `1995 B` → `1208 B` (budget tightened `2432 B` → `1536 B`).
  - `dist/wakuframe-core.min.css`: `6150 B` → `7017 B / 7168 B` (`+151 B`).
  - `dist/wakuframe.min.css` (informational): `15011 B` → `12449 B / 17408 B` (`+4959 B`).
  - `dist/components/theme-init.min.js`: `577 B` → `494 B / 640 B` (`+146 B`).
  - `dist/components/theme.min.js`: `2407 B` → `2261 B / 2432 B` (`+171 B`).
  - `dist/components/theme-panel.min.js`: `4729 B` → `4231 B / 4800 B` (`+569 B`).
  - `dist/components/theme-panel.min.css`: `2545 B` → `1403 B / 3008 B` (`+1605 B`).
  - `docs/colors/index.html` (informational soft ceiling): `50492 B` (WARN) → `45305 B / 49152 B` (INFO, `+3847 B`).
