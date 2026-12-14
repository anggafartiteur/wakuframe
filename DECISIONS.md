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
