---
title: Installation
description: Installation guides for CDN, release download, Plain HTML, Laravel, Vite, and Django.
group: Getting Started
order: 3
slug: installation
---

## Featured Setup Paths

Wakuframe ships as prebuilt CSS and JavaScript bundles (`dist/`) with zero runtime dependencies. Use the full bundle (`wakuframe.min.{css,js}`) to get started quickly, and switch to `wakuframe-core.min.{css,js}` + needed `dist/components/*` files for leaner production builds.

| Setup Path | Install Method Today | Guide / Files |
| --- | --- | --- |
| **CDN (jsDelivr via GitHub)** | `cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.4/dist/...` (latest published tag) | [integrations/cdn/README.md]({{root}}integrations/cdn/README.md) |
| **Release Download** | Download the archive from [GitHub Releases](https://github.com/anggafartiteur/wakuframe/releases/tag/v0.6.4) and copy `dist/` | [Quick Start]({{root}}docs/quick-start/index.html) |
| **Plain HTML** | Copy `dist/wakuframe.min.css` and `dist/wakuframe.min.js` into your project folder | [integrations/plain-html/README.md]({{root}}integrations/plain-html/README.md) |
| **Laravel (PHP)** | Copy `dist/` into `public/vendor/wakuframe/` or use `wakuframe-publish` (`Packagist` coming soon) | [integrations/php/laravel/README.md]({{root}}integrations/php/laravel/README.md) |
| **Vite (JavaScript)** | Install `github:anggafartiteur/wakuframe#v0.6.4` or copy `dist/` (`npm` coming soon) | [integrations/node-frameworks/vite/README.md]({{root}}integrations/node-frameworks/vite/README.md) |
| **Django (Python)** | Point `STATICFILES_DIRS` to `dist/` and run `collectstatic` (`PyPI` coming soon) | [integrations/python/README.md]({{root}}integrations/python/README.md) |

## What Is Inside `dist/`

Running `node scripts/build.mjs` compiles all source stylesheets and scripts into `dist/` and checks every output against [budgets.json]({{root}}budgets.json):

- **Full bundles (informational ceiling):** `dist/wakuframe.css`, `dist/wakuframe.min.css`, `dist/wakuframe.js`, `dist/wakuframe.min.js`.
- **ESM & TypeScript:** `dist/wakuframe.esm.js` and `dist/wakuframe.d.ts` for bundler workflows.
- **Core-only production base:** `dist/wakuframe-core.css`, `dist/wakuframe-core.min.css`, `dist/wakuframe-core.js`, `dist/wakuframe-core.min.js`.
- **Standalone component CSS/JS:** `dist/components/forms.min.css`, `dist/components/data-display.min.css`, `dist/components/feedback.min.css`, `dist/components/bottom-nav.min.css`, `dist/components/theme-panel.min.css`, and individual JS modules (`config.js`, `icons.js`, `sidebar.js`, `dropdown.js`, `modal.js`, `tabs.js`, `toast.js`, `theme-init.js`, `theme.js`, `theme-panel.js`, `index.js`).
- **Compiled palettes & themes:** `dist/themes/palettes.min.css`, `dist/themes/pop.min.css`, `dist/themes/candy.min.css`, `dist/themes/acid.min.css`, and legacy `default.min.css`, `dark.min.css`, `mint.min.css`.

## Vite & Local Tarball Setup

Until `wakuframe` is published to npm, install directly from the GitHub tag (`github:anggafartiteur/wakuframe#v0.6.4`) or generate a local tarball from a cloned repository:

```sh
git clone https://github.com/anggafartiteur/wakuframe.git
cd wakuframe
npm pack
```

In a Vite or TypeScript project:

```ts
import "wakuframe/css/min";
// Optional theme override:
// import "wakuframe/themes/palettes.min.css";

import Wakuframe, { init, destroy, register, toast } from "wakuframe";
```

## Laravel (PHP) Notes

The PHP adapter under [integrations/php/README.md]({{root}}integrations/php/README.md) provides `Wakuframe\Assets`, a `vendor/bin/wakuframe-publish` asset copier, and Blade layout views.

If you prefer zero Composer setup, copy `dist/*` into `public/assets/wakuframe/` and reference them with relative or base-path helper URLs:

```php
<link rel="stylesheet" href="assets/wakuframe/wakuframe.min.css">
<script src="assets/wakuframe/wakuframe.min.js" defer></script>
```

## Django (Python) Notes

Point `STATICFILES_DIRS` at your copied `dist/` folder, run `collectstatic`, and load the stylesheet and script with `{% static %}` in your base template. See [integrations/python/README.md]({{root}}integrations/python/README.md) for the template setup.

## Dynamic Fragment Lifecycle

When your app replaces HTML fragments without a full page reload, call:

```js
// Before removing old DOM subtree
window.Wakuframe.destroy(container);

// After inserting new HTML fragments
window.Wakuframe.init(container);
```

See the [JavaScript API]({{root}}docs/javascript-api/index.html) page for exact hooks for htmx, Turbo, Livewire, and client-side routers.
