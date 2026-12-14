# Wakuframe — npm & Bundler Starter

Install `wakuframe` from npm and import the CSS, optional theme overrides, and ES module API in Vite, Rollup, webpack, esbuild, or Parcel.

## Installation

> **Coming soon:** Public npm publishing (`npm install wakuframe`) is not live yet. In the meantime, build a local tarball with `npm pack` from a clone of `https://github.com/anggafartiteur/wakuframe` and install the `.tgz` file:

```bash
# In your cloned Wakuframe directory:
npm pack
# In your app project:
npm install /path/to/wakuframe-0.2.0.tgz
```

## Full CSS + JS Import

```js
import 'wakuframe/css';
import 'wakuframe/themes/mint.css'; // Optional: set <html data-wk-theme="mint">
import Wakuframe from 'wakuframe';

Wakuframe.init();
```

You can also import the minified CSS (`import 'wakuframe/css/min';`) or named exports:

```js
import { init, destroy, toast, openModal, closeModal } from 'wakuframe';
```

## Theme Imports

Load a theme stylesheet **after** `wakuframe/css` and set the `data-wk-theme` attribute on `<html>`:

| Theme | Import | HTML Attribute |
| --- | --- | --- |
| Default | `wakuframe/themes/default.css` | `<html data-wk-theme="default">` |
| Mint | `wakuframe/themes/mint.css` | `<html data-wk-theme="mint">` |
| Dark | `wakuframe/themes/dark.css` | `<html data-wk-theme="dark">` |

Minified variants (`*.min.css`) are also available under `wakuframe/themes/*`.

## Per-Component Imports

For smaller bundles, start with `wakuframe/core.css` (tokens, base styles, layout shell, utilities) and import only the CSS/JS modules you need:

```js
import 'wakuframe/core.css';
import 'wakuframe/components/data-display.css';
import 'wakuframe/components/feedback.css';
import 'wakuframe/components/forms.css';
import 'wakuframe/components/bottom-nav.css';

import 'wakuframe/components/icons.js';
import 'wakuframe/components/sidebar.js';
import 'wakuframe/components/modal.js';
import 'wakuframe/components/toast.js';
import 'wakuframe/components/index.js';
```

Note: Component JS modules under `wakuframe/components/*.js` attach to `window.Wakuframe` in order; `wakuframe/components/index.js` auto-runs `Wakuframe.init()` when loaded after the widgets it orchestrates.

## TypeScript

Type definitions are exported automatically via `package.json` (`types` / `exports["."].types` / `wakuframe/types`):

```ts
import Wakuframe, { toast, type ToastOptions, type WakuframeRoot } from 'wakuframe';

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
3. During Vite HMR, ensure `Wakuframe.init()` runs inside your entry module or component lifecycle hook.

## Running This Starter

```bash
npm install
npm run dev
```
