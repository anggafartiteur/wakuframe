# Wakuframe — npm & Bundler Guide

Install `wakuframe` from npm and use the CSS, optional themes, color utilities, and JavaScript API in plain HTML, Vite, Rollup, webpack, esbuild, or Parcel.

> **Draft docs (do not merge until `wakuframe` is published to npm).**

## Installation

```bash
npm install wakuframe
```

## Plain HTML (`node_modules/wakuframe/dist/`)

```html
<!DOCTYPE html>
<html lang="en" data-wk-palette="pop">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>Admin — Wakuframe</title>
  <link rel="stylesheet" href="node_modules/wakuframe/dist/wakuframe.min.css">
  <link rel="stylesheet" href="node_modules/wakuframe/dist/themes/palettes.min.css">
</head>
<body>
  <div class="wk-shell">...</div>
  <script src="node_modules/wakuframe/dist/wakuframe.min.js" defer></script>
</body>
</html>
```

## Vite / Bundler Full Import

```js
import 'wakuframe/css/min';
import 'wakuframe/themes/palettes.min.css'; // Optional: 6 dual-mode themes
import Wakuframe from 'wakuframe';

Wakuframe.init();
```

You can also import unminified CSS (`import 'wakuframe/css';`) or named exports:

```js
import { init, destroy, toast, openModal, closeModal } from 'wakuframe';
```

## Theme Imports

Load a theme stylesheet **after** `wakuframe/css` (or `wakuframe/core.css`) and set `data-wk-palette` (and optional `data-wk-mode="light"` / `"dark"`) on `<html>`:

| Theme | Import | HTML Attribute |
| --- | --- | --- |
| All 6 themes | `wakuframe/themes/palettes.min.css` | `data-wk-palette="pop"` \| `"candy"` \| `"acid"` \| `"retro"` \| `"forest"` \| `"ocean"` |
| Pop Classic | `wakuframe/themes/pop.min.css` | `<html data-wk-palette="pop">` |
| Candy Pastel | `wakuframe/themes/candy.min.css` | `<html data-wk-palette="candy">` |
| Acid Mono | `wakuframe/themes/acid.min.css` | `<html data-wk-palette="acid">` |
| Retro Diner | `wakuframe/themes/retro.min.css` | `<html data-wk-palette="retro">` |
| Forest Market | `wakuframe/themes/forest.min.css` | `<html data-wk-palette="forest">` |
| Ocean Club | `wakuframe/themes/ocean.min.css` | `<html data-wk-palette="ocean">` |

Legacy single-mode themes remain available under `wakuframe/themes/{default,dark,mint}.min.css` (`data-wk-theme`).

## Opt-In Color Utilities

For direct `.wk-bg-*`, `.wk-text-*`, and `.wk-border-*` helpers matching the fixed color set:

```js
import 'wakuframe/colors/utilities.min.css';
```

## Per-Component Imports

For smaller bundles, start with `wakuframe/core.css/min` (tokens, base styles, layout shell, utilities) and import only the modules you need:

```js
import 'wakuframe/core.css/min';
import 'wakuframe/components/forms.min.css';
import 'wakuframe/components/data-display.min.css';
import 'wakuframe/components/feedback.min.css';
import 'wakuframe/components/bottom-nav.min.css';
import 'wakuframe/components/nav-submenu.min.css';
import 'wakuframe/components/theme-panel.min.css';
import 'wakuframe/themes/palettes.min.css';

import Wakuframe from 'wakuframe';
```

## TypeScript

Type definitions are exported automatically via `package.json` (`types` / `exports["."].types` / `wakuframe/types`):

```ts
import Wakuframe, { toast, type ToastOptions } from 'wakuframe';

const options: ToastOptions = {
  title: 'Saved',
  message: 'Workspace preferences updated.',
  variant: 'success',
  duration: 4000
};

toast(options);
```

## Vite & SPA Re-Initialization

`Wakuframe` auto-initializes on `DOMContentLoaded`, and calling `Wakuframe.init(root)` is idempotent. In client-side routers or dynamically mounted views:

1. Call `Wakuframe.init()` (or `Wakuframe.init(containerEl)`) after route navigation or DOM updates.
2. Call `Wakuframe.destroy(containerEl)` before unmounting a subtree to clean up bound listeners and overlays.
