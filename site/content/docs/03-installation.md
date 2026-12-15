---
title: Installation
description: Ecosystem installation matrix, bundle contents, and honest verification boundaries synced with docs/INSTALLATION.md.
group: Getting Started
order: 3
slug: installation
---

## Ecosystem Decision Matrix

Wakuframe ships as prebuilt CSS and JavaScript bundles (`dist/`) with zero runtime dependencies. Every starter under `integrations/` consumes the exact same compiled `dist/` assets with zero CSS or JS forks. Use the full bundle (`wakuframe.min.{css,js}`) to get started quickly, and switch to `wakuframe-core.min.{css,js}` + needed `dist/components/*` files for leaner production builds.

| Ecosystem | Tier | Install Method Today | Verification Status |
| --- | --- | --- | --- |
| Plain HTML / Static (`file://`) | Tier 1 | Copy `dist/` from latest published GitHub Release (`v0.4.0`) | Verified (`qa.mjs`, `qa-render.mjs`, `integrations/plain-html/index.html` in Chromium) |
| CDN (jsDelivr via GitHub) | Tier 1 | `cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.4.0/dist/...` (latest published tag) | Verified starter HTML & docs (`cdn.jsdelivr.net/npm` coming soon) |
| npm (Package Manager) | Tier 1 | Coming soon — not yet published (local `npm pack` tarball tested) | Verified via local `npm pack` + Vite 8 build; registry publish coming soon |
| Node Frameworks (Vite, Next.js, Nuxt, SvelteKit, Astro, Express) | Tier 1 | Local tarball or copied `dist/` (npm package coming soon) | Vite build verified via local tarball; Next.js, Nuxt, SvelteKit, Astro, Express starters not verified |
| PHP / Laravel / CodeIgniter | Tier 1 | Copy `dist/` or Composer path repo (Packagist coming soon) | Verified (`composer validate --strict`, `php -l`, `wakuframe-publish`, PHP CLI render); full Laravel/CI apps not verified |
| Python (Django / Flask / FastAPI) | Tier 2 | Copy `dist/` into `static/wakuframe/` (`pip install` coming soon) | Starter, not verified (runtime unavailable in build environment) |
| Ruby on Rails | Tier 2 | Copy `dist/` + `wakuframe_turbo.js` | Starter, not verified (runtime unavailable in build environment) |
| Go (`embed.FS` + `html/template`) | Tier 2 | Copy `dist/` to `static/wakuframe/` + `//go:embed` | Starter, not verified (runtime unavailable in build environment) |
| Java / Spring Boot (Thymeleaf) | Tier 2 | `static/wakuframe/` or WebJar `META-INF/resources` | Starter, not verified (runtime unavailable in build environment) |
| .NET (ASP.NET Core Razor / Blazor) | Tier 2 | Razor Class Library (`wwwroot/wakuframe/`) | Starter, not verified (runtime unavailable in build environment) |
| Elixir / Phoenix (LiveView) | Tier 2 | `priv/static/assets/wakuframe/` + `WakuframeHook` | Starter, not verified (runtime unavailable in build environment) |
| SSG (Hugo / Jekyll) | Tier 2 | Copy `dist/` to `static/wakuframe/` or `assets/wakuframe/` | Starter, not verified (runtime unavailable in build environment) |
| Any Other Stack | Tier 3 | Copy `dist/` into public webroot or load via GitHub jsDelivr | Stack-agnostic HTML/CSS/JS |

For raw Markdown reference files in the repository, see [docs/INSTALLATION.md]({{root}}docs/INSTALLATION.md).

## What Is Inside `dist/`

Running `node scripts/build.mjs` compiles all source stylesheets and scripts into `dist/`:

- **Full bundles:** `dist/wakuframe.css`, `dist/wakuframe.min.css`, `dist/wakuframe.js`, `dist/wakuframe.min.js`.
- **ESM & TypeScript:** `dist/wakuframe.esm.js` and `dist/wakuframe.d.ts` for bundler workflows.
- **Core-only CSS (without optional components):** `dist/wakuframe-core.css`, `dist/wakuframe-core.min.css`.
- **Standalone component CSS/JS:** `dist/components/forms.min.css`, `dist/components/data-display.min.css`, `dist/components/feedback.min.css`, `dist/components/bottom-nav.min.css`, and individual JS modules (`config.js`, `icons.js`, `sidebar.js`, `dropdown.js`, `modal.js`, `tabs.js`, `toast.js`, `index.js`).
- **Compiled theme overrides:** `dist/themes/default.min.css`, `dist/themes/dark.min.css`, `dist/themes/mint.min.css`.

## Local Tarball & Bundler Setup (Pre-Publish)

Until `wakuframe` is published to npm, generate a local tarball from a cloned repository:

```sh
git clone https://github.com/anggafartiteur/wakuframe.git
cd wakuframe
npm pack
# Produces wakuframe-0.4.0.tgz
```

In a Vite or TypeScript project consuming that tarball:

```ts
import "wakuframe/css/min";
// Optional theme override:
// import "wakuframe/themes/dark.min.css";

import Wakuframe, { init, destroy, register, toast } from "wakuframe";
```

## PHP / Laravel / CodeIgniter Notes

The PHP adapter under [integrations/php/README.md]({{root}}integrations/php/README.md) provides `Wakuframe\Assets`, a `vendor/bin/wakuframe-publish` asset copier, Blade layout views, and CodeIgniter 4 helpers.

If you prefer zero Composer setup, copy `dist/*` into `public/assets/wakuframe/` and reference them with relative or base-path helper URLs:

```php
<link rel="stylesheet" href="assets/wakuframe/wakuframe.min.css">
<script src="assets/wakuframe/wakuframe.min.js" defer></script>
```

## Tier 2 & SPA Lifecycle Starters

All Tier 2 starters (`integrations/python/`, `integrations/rails/`, `integrations/go/`, `integrations/java-spring/`, `integrations/dotnet/`, `integrations/elixir-phoenix/`, `integrations/ssg-hugo-jekyll/`) and Node SPA wrappers (`integrations/node-frameworks/`) follow the same DOM lifecycle pattern when fragments swap without a full page reload:

```js
// Before removing old DOM subtree
window.Wakuframe.destroy(container);

// After inserting new HTML fragments
window.Wakuframe.init(container);
```

See the [JavaScript API]({{root}}docs/javascript-api/index.html) page for exact hooks for htmx, Turbo, Livewire, and client-side routers.
