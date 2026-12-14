# Extending Wakuframe

Wakuframe is structured so themes, custom components, and interactive plugins can be added without modifying any file inside `src/css/` or `src/js/`.

---

## 1. CSS `@layer` Cascade Order

Every compiled Wakuframe stylesheet begins with the explicit layer declaration:

```css
@layer tokens, base, layout, components, utilities, overrides;
```

1. **`tokens`** (`src/css/tokens-core.css`, `src/css/tokens-semantic.css`): Raw `--wk-raw-*` values and semantic `--wk-*` roles.
2. **`base`** (`src/css/base.css`): Box-sizing reset, typography defaults, `:focus-visible` ring, `.wk-icon`, `.wk-sr-only`, `prefers-reduced-motion`.
3. **`layout`** (`src/css/layout.css`): `.wk-shell`, `.wk-sidebar`, `.wk-topbar`, `.wk-content`, `.wk-footer`, `.wk-auth-shell`.
4. **`components`** (`src/css/components/*.css`, `extensions/*/*.css`): Component styles (`forms`, `data-display`, `feedback`, `bottom-nav`, and third-party/extension components).
5. **`utilities`** (`src/css/utilities.css`): Spacing, flex/grid, typography, border, shadow, and surface helpers. Because `utilities` follows `components`, `.wk-mb-4` or `.wk-hidden` wins predictably without `!important`.
6. **`overrides`** (`themes/*.css`): Theme token overrides (`[data-wk-theme="dark"]`, `[data-wk-theme="mint"]`) and final consumer overrides.

Standalone component bundles in `dist/components/*.css` also include the `@layer tokens, base, layout, components, utilities, overrides;` header so import order stays deterministic when loading `dist/wakuframe-core.min.css` plus individual components.

---

## 2. Two-Tier Design Tokens

Design tokens are split into two layers:

- **Core raw tokens (`src/css/tokens-core.css`)**: Raw palette hex/rgba literals and primitive scale values (`--wk-raw-cream`, `--wk-raw-ink`, `--wk-raw-yellow`, `--wk-raw-space-4`, etc.).
- **Semantic tokens (`src/css/tokens-semantic.css`)**: Intent-based roles consumed by layout, components, and utilities (`--wk-color-bg`, `--wk-color-surface`, `--wk-color-ink`, `--wk-color-primary`, `--wk-color-primary-ink`, `--wk-color-border`, `--wk-space-4`, `--wk-touch-target`, etc.).

**Rule:** Component and extension CSS must **never** hard-code hex `#...`, `rgb()`, `rgba()`, or `hsl()` color literals. Always reference semantic `--wk-*` variables so components adapt automatically across themes.

---

## 3. Creating a Theme (`themes/`)

Create a CSS file in `themes/` (for example `themes/amber.css`) overriding semantic `--wk-color-*` properties under a `[data-wk-theme="..."]` selector inside `@layer overrides`:

```css
@layer overrides {
  [data-wk-theme="amber"] {
    --wk-color-bg: #FFF9EB;
    --wk-color-surface: #FFFFFF;
    --wk-color-surface-subtle: #F7ECD1;
    --wk-color-surface-muted: #EBDCB7;

    --wk-color-ink: #111111;
    --wk-color-ink-muted: #4A4435;
    --wk-color-ink-inverse: #FFFFFF;
    --wk-color-border: #111111;

    --wk-color-primary: #FFB703;
    --wk-color-primary-hover: #EAA600;
    --wk-color-primary-soft: #FFEAB8;
    --wk-color-primary-ink: #111111;
    /* Override remaining --wk-color-* roles and verify >= 4.5:1 contrast */
  }
}
```

Load the theme after `dist/wakuframe.css` (or `dist/themes/dark.min.css` after `dist/wakuframe.min.css`) and set `<html data-wk-theme="dark">`. Built-in themes are shipped in `themes/` (`default.css`, `dark.css`, `mint.css`) and compiled to `dist/themes/`.

---

## 4. Adding a Component Without Editing Core

Place extension assets in their own directory (for example `extensions/callout/`):

1. Wrap CSS in `@layer components { ... }` and consume only `--wk-*` tokens:
   ```css
   @layer components {
     .wk-callout {
       background-color: var(--wk-color-surface);
       color: var(--wk-color-ink);
       border: var(--wk-border-width-thick) solid var(--wk-color-border);
       box-shadow: var(--wk-shadow-md);
     }
   }
   ```
2. Include `<link rel="stylesheet" href="../extensions/callout/callout.css">` after `dist/wakuframe.css`.
3. Include `<script src="../extensions/callout/callout.js"></script>` after `dist/wakuframe.js`.

---

## 5. JavaScript Plugin Lifecycle, Subtree Re-Init & Custom Events

### Registering a Plugin

```js
(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  function initMyWidget(container) {
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    // Query inside `scope`, check `data-wk-mywidget-bound` for idempotency, bind listeners
  }

  function destroyMyWidget(container) {
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    // Remove listeners and `data-wk-mywidget-bound` inside `scope`
  }

  if (typeof Wakuframe.register === 'function') {
    Wakuframe.register('my-widget', {
      init: initMyWidget,
      destroy: destroyMyWidget
    });
  }
})(window);
```

- `Wakuframe.register(name, { init, destroy })` registers the plugin (replacing any prior entry with the same `name`) and initializes it immediately if the DOM is already ready.
- `Wakuframe.init(root = document)` idempotently initializes all built-in modules (`applyConfig`, `initIcons`, `initSidebar`, `initDropdowns`, `initModals`, `initTabs`, `initToasts`, `initTooltips`) and all registered plugins scoped to `root`. Safe for `htmx:afterSwap`, `turbo:load`, Livewire, or SPA subtree mounts.
- `Wakuframe.destroy(root = document)` tears down registered plugins and built-in bindings inside `root` before DOM removal.

### Custom DOM Events

All interactive components dispatch bubbling `CustomEvent` notifications (`{ bubbles: true, detail }`):

| Event | Dispatched On | Detail Payload |
| --- | --- | --- |
| `wk:sidebar:open` | `.wk-sidebar` | `{ sidebar, trigger }` |
| `wk:sidebar:close` | `.wk-sidebar` | `{ sidebar }` |
| `wk:dropdown:open` | `[data-wk-dropdown]` | `{ dropdown }` |
| `wk:dropdown:close` | `[data-wk-dropdown]` | `{ dropdown }` |
| `wk:modal:open` | `.wk-modal` | `{ modal }` |
| `wk:modal:close` | `.wk-modal` | `{ modal }` |
| `wk:tab:change` | `[role="tab"]` | `{ tab, panel, container }` |
| `wk:toast:show` | `.wk-toast` | `{ toast, title, message, variant, duration }` |

Extension components follow the same naming pattern (e.g. `wk:callout:dismiss`).

### Using ESM or TypeScript

Bundlers (Vite, Rollup, esbuild) can import `dist/wakuframe.esm.js` with full TypeScript types from `dist/wakuframe.d.ts`:

```ts
import Wakuframe, { init, destroy, register, toast } from './dist/wakuframe.esm.js';
```

---

## 6. Naming Conventions & Stability Policy

- **CSS classes:** `.wk-<component>`, `.wk-<component>-<part>`, `.wk-<component>--<modifier>`.
- **Data attributes:** `data-wk-<feature>` for behavior hooks, `data-wk-<feature>-bound` for internal idempotency markers.
- **Custom properties:** `--wk-raw-*` (core raw values) and `--wk-*` (semantic roles).
- **Custom events:** `wk:<component>:<action>`.
- **SemVer policy:** Within a `0.x` minor series (and across `1.x+` major releases), public `.wk-*` class names, `--wk-*` semantic tokens, `data-wk-*` hooks, `window.Wakuframe` methods, and `wk:*` event names are treated as stable public API and will not be broken without a deprecation notice in `CHANGELOG.md`.

---

## 7. Component Acceptance Checklist

Before shipping a new core component or extension:

- [ ] Clean-room implementation using only `wk-` / `data-wk-` / `wk:*` identifiers.
- [ ] Wrapped in `@layer components { ... }` with zero hard-coded hex/`rgb()`/`hsl()` colors.
- [ ] Zero inline `style="..."` attributes or `<style>` blocks in demo HTML.
- [ ] WCAG AA contrast (`>= 4.5:1`) verified across default, `dark`, and `mint` themes.
- [ ] Touch targets `>= 44x44px` (`var(--wk-touch-target)`) and zero horizontal overflow from `320px` to `1440px`.
- [ ] Accessible keyboard interaction, ARIA attributes, and `:focus-visible` outline.
- [ ] JS module is `file://`-safe (IIFE), idempotent under `Wakuframe.init(subtree)`, cleans up under `Wakuframe.destroy(subtree)`, and emits `wk:*` custom events.
- [ ] Verified with `node scripts/build.mjs` and `node scripts/qa.mjs --render`.
