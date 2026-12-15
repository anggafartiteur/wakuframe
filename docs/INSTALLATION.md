# Installing Wakuframe (`v0.5.0`)

Wakuframe ships as prebuilt CSS and JavaScript bundles (`dist/`) with zero runtime dependencies. Choose the tier that matches your stack. (All `v0.4.0` download/CDN links below stay active until `v0.5.0` is tagged.)

---

## Ecosystem Decision Matrix

| Ecosystem | Tier | Recommended Install Method | Starter / Guide Link | Verification Status |
| :--- | :--- | :--- | :--- | :--- |
| **Plain HTML / Static (`file://`)** | Tier 1 | Download from [GitHub Releases](https://github.com/anggafartiteur/wakuframe/releases/tag/v0.4.0) (latest published tag `v0.4.0`) and copy `dist/wakuframe.min.css` + `dist/wakuframe.min.js` | [`integrations/plain-html/README.md`](../integrations/plain-html/README.md) · [`tests/stacks/static/`](../tests/stacks/static/README.md) | **Verified in CI** (`2026-12-15`, [run 49512719171](https://github.com/anggafartiteur/wakuframe/actions/runs/49512719171)) — Verified `v0.4.0` release zip layout and rendered shell, form, table, drawer, modal, tabs, persisted dark theme switch, and dynamic fragment re-init over HTTP and `file://`. |
| **CDN (jsDelivr via GitHub)** | Tier 1 | `cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.4.0/dist/...` (latest published tag) with `sha384` SRI integrity | [`integrations/cdn/README.md`](../integrations/cdn/README.md) | **Verified starter & live HTTP 200** (`v0.4.0` CDN assets live; `cdn.jsdelivr.net/npm` coming soon) |
| **npm (Package Manager)** | Tier 1 | **Coming soon** (not yet published to npm; local tarball and `github:anggafartiteur/wakuframe#v0.4.0` tested) | [`integrations/npm/README.md`](../integrations/npm/README.md) | **Verified via Vite CI smoke test** (`2026-12-15`, [run 49512719171](https://github.com/anggafartiteur/wakuframe/actions/runs/49512719171)) & local `npm pack`; registry publish coming soon |
| **Vite (Node / JS)** | Tier 1 | Install `github:anggafartiteur/wakuframe#v0.4.0` (npm coming soon), import `wakuframe/core.css` + components + theme | [`integrations/node-frameworks/vite/README.md`](../integrations/node-frameworks/vite/README.md) · [`tests/stacks/vite/`](../tests/stacks/vite/README.md) | **Verified in CI** (`2026-12-15`, [run 49512719171](https://github.com/anggafartiteur/wakuframe/actions/runs/49512719171)) — Installed `v0.4.0` from GitHub, built production assets with `vite build`, and passed all interactive & dynamic fragment checks on `vite preview`. |
| **Next.js, Nuxt, SvelteKit, Astro, Express** | Tier 1 | Copy `dist/` or install local tarball (`npm` coming soon) | [`integrations/node-frameworks/README.md`](../integrations/node-frameworks/README.md) | **Starter, not verified** (`Next.js` optional CI stretch skipped; starters not booted in CI) |
| **PHP / Laravel** | Tier 1 | Copy `dist/` or use `wakuframe-publish` / Composer path repo (Packagist coming soon) | [`integrations/php/laravel/README.md`](../integrations/php/laravel/README.md) · [`tests/stacks/laravel/`](../tests/stacks/laravel/README.md) | **Verified in CI** (`2026-12-15`, [run 49512719171](https://github.com/anggafartiteur/wakuframe/actions/runs/49512719171)) — Created a fresh Laravel app, published assets with `wakuframe-publish`, served Blade shell/form/table routes, and passed all interactive & re-init checks. |
| **PHP / CodeIgniter 3 & 4** | Tier 1 | Copy `dist/` or use Composer path repo + CI view helper | [`integrations/php/codeigniter/README.md`](../integrations/php/codeigniter/README.md) | **Starter, not verified** (`CodeIgniter 4` optional CI stretch skipped; PHP CLI render verified only) |
| **Python / Django** | Tier 2 | Point `STATICFILES_DIRS` to `dist/`, run `collectstatic`, or local `pip install` (`PyPI` coming soon) | [`integrations/python/README.md`](../integrations/python/README.md) · [`tests/stacks/django/`](../tests/stacks/django/README.md) | **Verified in CI** (`2026-12-15`, [run 49512719171](https://github.com/anggafartiteur/wakuframe/actions/runs/49512719171)) — Ran `collectstatic`, served Django shell/form/table templates, and passed all interactive & dynamic fragment checks. |
| **Python (Flask / FastAPI)** | Tier 2 | Copy `dist/` into `static/wakuframe/` | [`integrations/python/README.md`](../integrations/python/README.md) | **Starter, not verified** (not run in CI) |
| **Ruby on Rails** | Tier 2 | Propshaft / Sprockets / Importmap + `wakuframe_turbo.js` | [`integrations/rails/`](../integrations/rails/README.md) | **Starter, not verified** (not run in CI) |
| **Go (`embed.FS` + `html/template`)** | Tier 2 | Copy `dist/` to `static/wakuframe/` + `//go:embed` | [`integrations/go/`](../integrations/go/README.md) | **Starter, not verified** (not run in CI) |
| **Java / Spring Boot (Thymeleaf)** | Tier 2 | `static/wakuframe/` or WebJar `META-INF/resources` | [`integrations/java-spring/`](../integrations/java-spring/README.md) | **Starter, not verified** (not run in CI) |
| **.NET (ASP.NET Core Razor / Blazor)** | Tier 2 | Razor Class Library (`wwwroot/wakuframe/`) + `_WakuframeLayout.cshtml` | [`integrations/dotnet/`](../integrations/dotnet/README.md) | **Starter, not verified** (not run in CI) |
| **Elixir / Phoenix (LiveView)** | Tier 2 | `priv/static/assets/wakuframe/` + `WakuframeHook` | [`integrations/elixir-phoenix/`](../integrations/elixir-phoenix/README.md) | **Starter, not verified** (not run in CI) |
| **SSG (Hugo / Jekyll)** | Tier 2 | Copy `dist/` to `static/wakuframe/` or `assets/wakuframe/` | [`integrations/ssg-hugo-jekyll/`](../integrations/ssg-hugo-jekyll/README.md) | **Starter, not verified** (not run in CI) |
| **Any Other Stack** (Rust, Perl, ColdFusion, etc.) | Tier 3 | Copy `dist/` into public webroot or load via CDN | [Tier 3 Universal Fallback](#tier-3-any-other-stack) + [`docs/EXTENDING.md`](EXTENDING.md) | Stack-agnostic HTML/CSS/JS |

---

## Tier 1 Installation Guides

> **Full Bundle vs. Production Imports:** Use the full bundle (`wakuframe.min.css` + `wakuframe.min.js`) to get started quickly; use `wakuframe-core.min.{css,js}` plus only the `dist/components/*` and `dist/themes/*` files you need for production (strictly budgeted in [`budgets.json`](../budgets.json)).

### Plain HTML / `file://`

Wakuframe works directly over `file://` or any static web server with zero build tools:

```html
<!DOCTYPE html>
<html lang="en" data-wk-theme="default">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>Admin — Wakuframe</title>
  <link rel="stylesheet" href="dist/wakuframe.min.css">
</head>
<body>
  <!-- App shell (.wk-shell > .wk-sidebar + .wk-main) -->
  <script src="dist/wakuframe.min.js"></script>
</body>
</html>
```

Available theme overrides (`dist/themes/`):
- `default` (built into `wakuframe.min.css`)
- `dark` (`dist/themes/dark.min.css`, `<html data-wk-theme="dark">`)
- `mint` (`dist/themes/mint.min.css`, `<html data-wk-theme="mint">`)

### npm Setup (Coming Soon)

> The `wakuframe` package is **coming soon** to the public npm registry (not yet published). Today, you can test or consume it from a local tarball built with `npm pack`:

```sh
# Inside a local clone of https://github.com/anggafartiteur/wakuframe
npm pack
# Then install the generated wakuframe-0.4.0.tgz in your project
```

Import the compiled CSS and either the IIFE global bundle or the typed ESM module (`dist/wakuframe.esm.js` + `dist/wakuframe.d.ts`):

```ts
import "wakuframe/css";
// Optional theme:
// import "wakuframe/themes/dark.css";

import Wakuframe, { init, destroy, register, toast } from "wakuframe";
```

### CDN Setup (jsDelivr via GitHub)

Load pinned `v0.4.0` assets directly from the GitHub repository via jsDelivr with Subresource Integrity (`integrity="sha384-..."`):

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.4.0/dist/wakuframe.min.css"
  integrity="sha384-REPLACE_WITH_RELEASE_SHA384"
  crossorigin="anonymous"
>
<script
  src="https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.4.0/dist/wakuframe.min.js"
  integrity="sha384-REPLACE_WITH_RELEASE_SHA384"
  crossorigin="anonymous"
></script>
```

Generate the exact `sha384` hashes during release using the commands in [`docs/RELEASE-CHECKLIST.md`](RELEASE-CHECKLIST.md).

### PHP / Laravel / CodeIgniter

See [`integrations/php/README.md`](../integrations/php/README.md) for the Composer package (`wakuframe/wakuframe-php`), `vendor/bin/wakuframe-publish` asset publisher, Laravel Blade layout, and CodeIgniter 4 view helpers.

1. Or manually copy `dist/*` to your webroot (e.g., `public/assets/wakuframe/`).
2. Load `/assets/wakuframe/wakuframe.min.css` in `<head>` and `/assets/wakuframe/wakuframe.min.js` before `</body>`.
3. Escape dynamic text with `{{ ... }}` / `esc()` and render the `.wk-shell` layout shown in [`README.md`](../README.md#php-backend-integration-layoutphp).

### Node Frameworks (Vite, Next.js, Nuxt, SvelteKit, Astro, Express)

See [`integrations/node-frameworks/README.md`](../integrations/node-frameworks/README.md) for ready-to-use templates across Vite, Next.js, Nuxt, SvelteKit, Astro, and Express (EJS).

- **Vite / Astro:** Import `wakuframe/dist/wakuframe.min.css` in your root stylesheet/layout and call `Wakuframe.init(document)` in a client script (Astro view transitions: run `Wakuframe.init(document)` on `astro:page-load` and `Wakuframe.destroy(document.body)` on `astro:before-swap`).
- **Next.js (App Router / Pages):** Import CSS in `app/layout.tsx`, then initialize inside a `'use client'` effect (`useEffect(() => { Wakuframe.init(document); return () => Wakuframe.destroy(document.body); }, [pathname])`).
- **Nuxt 3 / Vue:** Register CSS in `nuxt.config.ts` (`css: ['wakuframe/dist/wakuframe.min.css']`) and run `Wakuframe.init(document)` on `onMounted` / `page:finish`.
- **SvelteKit:** Import CSS in `+layout.svelte`, call `Wakuframe.init(document)` inside `onMount` / `afterNavigate`, and `Wakuframe.destroy(document.body)` on `beforeNavigate`.
- **Express:** Serve `dist/` via `express.static(..., { maxAge: '1y', immutable: true })` and reference it in EJS/Pug/Handlebars layouts.

---

## Tier 2 Integration Starters

> All Tier 2 starters are **Not verified (runtime unavailable in build environment)** — run each ecosystem's build/test command in its native runtime before shipping to production.

- **Python (Django / Flask / FastAPI):** [`integrations/python/README.md`](../integrations/python/README.md) — PEP 621 `pyproject.toml`, `get_static_dir()`, Django `wakuframe_tags`, Flask/FastAPI Jinja2 factories, `htmx`/`Turbo` hooks.
- **Ruby on Rails:** [`integrations/rails/README.md`](../integrations/rails/README.md) — Propshaft/Sprockets/Importmap setup, `wakuframe.html.erb`, `wakuframe_turbo.js` (`turbo:load`, `turbo:frame-load`, `turbo:before-cache`).
- **Go:** [`integrations/go/README.md`](../integrations/go/README.md) — Single-binary `//go:embed static templates` server with `html/template`.
- **Java / Spring Boot:** [`integrations/java-spring/README.md`](../integrations/java-spring/README.md) — Maven `pom.xml`, Spring static / WebJar-style `META-INF/resources`, Thymeleaf fragment `layout.html`.
- **.NET (ASP.NET Core):** [`integrations/dotnet/README.md`](../integrations/dotnet/README.md) — Razor Class Library (`Wakuframe.Starter.csproj`) with `_content/Wakuframe.Starter` static web assets and `_WakuframeLayout.cshtml`.
- **Elixir / Phoenix:** [`integrations/elixir-phoenix/README.md`](../integrations/elixir-phoenix/README.md) — Phoenix HEEx layout and LiveView `WakuframeHook` (`mounted`, `beforeUpdate`, `updated`, `destroyed`).
- **Hugo & Jekyll:** [`integrations/ssg-hugo-jekyll/README.md`](../integrations/ssg-hugo-jekyll/README.md) — Hugo `baseof.html` and Jekyll `_layouts/default.html`.

---

## Tier 3: Any Other Stack

Any server or static pipeline that can output HTML can use Wakuframe without an official starter:

1. **Serve static files:** Copy `dist/wakuframe.min.css`, `dist/themes/*.min.css`, and `dist/wakuframe.min.js` to your server's public static folder (or reference the pinned CDN URLs with SRI hashes).
2. **Render the semantic shell:** Wrap your page body in `.wk-shell` (`.wk-sidebar` + `.wk-sidebar-backdrop` + `.wk-main` containing `.wk-topbar`, `<main class="wk-content">`, and `.wk-footer`), or use `.wk-auth-shell` for standalone auth/error screens.
3. **Handle dynamic DOM swaps (optional):** If your stack replaces HTML fragments without a full page reload, call:
   - `window.Wakuframe.destroy(container)` before removing old DOM nodes.
   - `window.Wakuframe.init(container)` after inserting new DOM nodes.
4. **Customize safely:** Follow [`docs/EXTENDING.md`](EXTENDING.md) to override `--wk-*` semantic tokens under `@layer overrides` or register custom JS plugins via `Wakuframe.register(name, { init, destroy })` without modifying core `src/` files.
