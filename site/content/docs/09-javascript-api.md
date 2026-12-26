---
title: JavaScript API
description: window.Wakuframe lifecycle methods, data-wk-* hooks, wk:* custom events, and subtree re-initialization for htmx, Turbo, Livewire, and SPAs.
group: JavaScript & Extending
order: 9
slug: javascript-api
---

## Module Architecture (`file://` & ESM)

Wakuframe's JavaScript layer is written as zero-dependency IIFE modules attaching to `window.Wakuframe`:

- **Browser global (`dist/wakuframe.min.js`):** Works over `file://` and HTTP without a bundler. Automatically invokes `Wakuframe.init(document)` on `DOMContentLoaded` (or immediately if the document is already parsed).
- **ES Module (`dist/wakuframe.esm.js` + `dist/wakuframe.d.ts`):** Exports default `Wakuframe` plus named helpers `init`, `destroy`, `register`, `openModal`, `closeModal`, and `toast`.

## Core Lifecycle Methods

### `Wakuframe.init(root = document)`

Idempotently initializes all built-in modules (`applyConfig`, `initIcons`, `initSidebar`, `initDropdowns`, `initModals`, `initTabs`, `initToasts`, `initTooltips`) and all registered plugins scoped to `root`. Safe to call multiple times because elements are guarded by `data-wk-*-bound="true"` markers.

### `Wakuframe.destroy(root = document)`

Tears down registered plugins (in reverse registration order) and built-in component listeners (`destroyTooltips`, `destroyToasts`, `destroyTabs`, `destroyModals`, `destroyDropdowns`, `destroySidebar`) inside `root` and removes `data-wk-*-bound` attributes before DOM removal.

### `Wakuframe.register(name, { init, destroy })`

Registers a custom plugin (replacing any existing entry with the same `name`). If `document.readyState !== 'loading'`, `plugin.init(document)` runs immediately.

### Imperative Helpers

- `Wakuframe.openModal(idOrElement)` / `Wakuframe.closeModal(optionalEl)` — opens a `.wk-modal` by ID or DOM node, or closes the top modal on the stack.
- `Wakuframe.toast({ title, message, variant, duration })` — mounts a toast (`variant`: `'info' | 'success' | 'warning' | 'danger'`, default `duration: 4000`, pass `0` for persistent toast) and returns the `.wk-toast` element.

### `Wakuframe.theme` (`dist/components/theme.min.js`)

Optional runtime helper for managing dual-mode palettes, hue overrides, fonts, and corner radii:

- `Wakuframe.theme.get()` — returns `{ palette, mode, resolvedMode, primary, secondary, font, radius }`.
- `Wakuframe.theme.set({ palette, mode, primary, secondary, font, radius })` — updates `<html>` attributes, saves preferences inside `try/catch` to `localStorage` (`wk-theme-prefs`), injects or removes the allowlisted Google Fonts stylesheet when `font` changes, and dispatches `wk:theme-change`.
- `Wakuframe.theme.reset()` — clears saved preference, removes any injected font stylesheet, and restores `palette: 'pop'`, `mode: 'light'`, `primary: null`, `secondary: null`, `font: 'system'`, `radius: '0'` (defaulting Pop Classic to `yellow` primary and `pink` secondary; Candy Pastel and Acid Mono keep their own role defaults when selected without an explicit hue override).
- `Wakuframe.theme.FONTS`, `Wakuframe.theme.RADII`, `Wakuframe.theme.FONT_URLS` — allowlisted preset arrays and exact Google Fonts CSS URLs.
- Pair with synchronous `dist/components/theme-init.min.js` (`577 B` gzip) in `<head>` to apply saved choices before first paint. Old stored prefs without `font`/`radius` fall back safely to `'system'` and `'0'`, and invalid values are ignored.

**Self-hosting fonts (`data-wk-font-load="off"`):** When a non-`system` font is selected, `theme.js` injects `<link id="wk-font-stylesheet" rel="stylesheet">` from Google Fonts using its internal allowlist (`display=swap`). If you self-host the font files, add `data-wk-font-load="off"` to `<html>`: `Wakuframe.theme.set({ font })` will still update `data-wk-font` and persist the choice, while skipping the external stylesheet injection.

## `data-wk-*` Attribute Reference

| Attribute | Purpose |
| --- | --- |
| `data-wk-palette`, `data-wk-mode` | Placed on `<html>` (`pop \| candy \| acid` and `light \| dark \| system`) |
| `data-wk-primary`, `data-wk-secondary` | Optional hue name (`blue`..`cyan`) overriding primary/secondary roles |
| `data-wk-font`, `data-wk-radius` | Optional font preset (`space-grotesk`..`jetbrains-mono`) and radius (`0 \| 4 \| 8 \| 12`) |
| `data-wk-font-load="off"` | Placed on `<html>` to skip automatic Google Fonts `<link>` injection |
| `data-wk-palette-set`, `data-wk-mode-set`, `data-wk-theme-reset` | Declarative button triggers handled by `dist/components/theme.min.js` |
| `data-wk-theme` | Legacy theme selector (`default`, `dark`, `mint`) |
| `data-wk-brand`, `data-wk-brand-short`, `data-wk-tagline`, `data-wk-version`, `data-wk-year` | Hydrated from `Wakuframe.config` |
| `data-wk-sidebar-toggle`, `data-wk-sidebar-close`, `data-wk-sidebar-collapse`, `data-wk-sidebar-backdrop` | Mobile drawer open/close and desktop rail collapse hooks |
| `data-wk-dropdown`, `data-wk-dropdown-toggle`, `data-wk-dropdown-menu`, `data-wk-dropdown-keep-open` | Dropdown container, trigger, menu, and keep-open item flag |
| `data-wk-modal-open`, `data-wk-modal-close` | Modal opener (`id` value) and closer buttons |
| `data-wk-tabs` | Tabbed container scoping `[role="tab"]` elements |
| `data-wk-toast-trigger`, `data-wk-toast-title`, `data-wk-toast-message`, `data-wk-toast-variant`, `data-wk-toast-duration` | Declarative toast button trigger and options |
| `data-wk-alert-close` | Dismiss button inside `.wk-alert` |
| `data-wk-tooltip` | Tooltip label text on `.wk-tooltip` |

## Custom DOM Events (`wk:*`)

All interactive components dispatch bubbling `CustomEvent` objects (`{ bubbles: true, detail }`):

| Event | Target Element | `event.detail` Payload |
| --- | --- | --- |
| `wk:sidebar:open` | `.wk-sidebar` | `{ sidebar, trigger }` |
| `wk:sidebar:close` | `.wk-sidebar` | `{ sidebar }` |
| `wk:dropdown:open` | `[data-wk-dropdown]` | `{ dropdown }` |
| `wk:dropdown:close` | `[data-wk-dropdown]` | `{ dropdown }` |
| `wk:modal:open` | `.wk-modal` | `{ modal }` |
| `wk:modal:close` | `.wk-modal` | `{ modal }` |
| `wk:tab:change` | `[role="tab"]` | `{ tab, panel, container }` |
| `wk:toast:show` | `.wk-toast` | `{ toast, title, message, variant, duration }` |
| `wk:theme-change` | `document` | `{ palette, mode, resolvedMode, primary, secondary }` |

## Subtree Re-Initialization (htmx, Turbo, Livewire, Inertia, SPAs)

When your application swaps HTML fragments without a full page reload, call `Wakuframe.destroy(el)` before removing nodes and `Wakuframe.init(el)` after inserting new markup:

### htmx

```js
document.addEventListener('htmx:beforeSwap', function (event) {
  if (event.detail && event.detail.target) {
    window.Wakuframe.destroy(event.detail.target);
  }
});

document.addEventListener('htmx:afterSwap', function (event) {
  if (event.detail && event.detail.target) {
    window.Wakuframe.init(event.detail.target);
  }
});
```

### Hotwire Turbo

```js
document.addEventListener('turbo:before-cache', function () {
  window.Wakuframe.destroy(document.body);
});

document.addEventListener('turbo:load', function () {
  window.Wakuframe.init(document.body);
});

document.addEventListener('turbo:frame-load', function (event) {
  window.Wakuframe.init(event.target);
});
```

### Livewire / Inertia / React / Vue / Svelte

```js
// Inside mount / navigation effect:
window.Wakuframe.init(containerElement);

// Inside cleanup / beforeNavigate:
window.Wakuframe.destroy(containerElement);
```
