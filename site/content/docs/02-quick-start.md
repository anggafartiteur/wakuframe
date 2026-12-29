---
title: Quick Start
description: Get Wakuframe running in plain HTML, via the pinned jsDelivr GitHub CDN, or from a GitHub Release archive.
group: Getting Started
order: 2
slug: quick-start
---

## Active Distribution Channels Today

Wakuframe distributes prebuilt CSS and JavaScript bundles in `dist/` with zero runtime dependencies. **Rule of thumb:** use the full download (`wakuframe.min.css` + `wakuframe.min.js`) to get started quickly; for production pages, load `wakuframe-core` plus only the pieces you actually use (`dist/components/*`, `dist/colors/*`, and `dist/themes/*`) so extra palettes or unused widgets do not weigh down every screen.

```html
<!-- Production modular load example (core + forms CSS + dropdown & modal JS + dark theme) -->
<link rel="stylesheet" href="dist/wakuframe-core.min.css">
<link rel="stylesheet" href="dist/components/forms.min.css">
<!-- Optional: add hues.min.css for all 12 accent colors, scales.min.css for 11-step ramps -->
<!-- <link rel="stylesheet" href="dist/colors/hues.min.css"> -->
<!-- <link rel="stylesheet" href="dist/colors/scales.min.css"> -->
<link rel="stylesheet" href="dist/themes/dark.min.css">
<script src="dist/wakuframe-core.min.js" defer></script>
<script src="dist/components/dropdown.min.js" defer></script>
<script src="dist/components/modal.min.js" defer></script>
```

## Option 1: Plain HTML (`file://` or Static Server)

Download the latest published `v0.7.2` release archive from [GitHub Releases](https://github.com/anggafartiteur/wakuframe/releases/tag/v0.7.2), copy `dist/` into your project, and include `wakuframe.min.css` and `wakuframe.min.js` with relative paths:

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
  <div class="wk-shell">
    <aside class="wk-sidebar" id="wk-sidebar" aria-label="Primary navigation">
      <div class="wk-sidebar-brand">
        <a href="index.html" class="wk-brand-link">
          <span class="wk-brand-mark">WK</span>
          <span class="wk-brand-text">
            <strong class="wk-brand-name">Wakuframe</strong>
            <span class="wk-brand-version">v0.7.2</span>
          </span>
        </a>
        <button type="button" class="wk-sidebar-close" data-wk-sidebar-close aria-label="Close navigation">
          <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
        </button>
      </div>
      <nav class="wk-sidebar-nav" aria-label="Sidebar navigation">
        <div class="wk-nav-group">
          <span class="wk-nav-label">Workspace</span>
          <ul class="wk-nav-list">
            <li>
              <a href="index.html" class="wk-nav-link wk-nav-link--active" aria-current="page">
                <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-dashboard"></use></svg>
                <span class="wk-nav-text">Dashboard</span>
              </a>
            </li>
          </ul>
        </div>
      </nav>
    </aside>

    <div class="wk-sidebar-backdrop" data-wk-sidebar-backdrop aria-hidden="true"></div>

    <div class="wk-main">
      <header class="wk-topbar">
        <div class="wk-topbar-left">
          <button type="button" class="wk-topbar-menu-btn" data-wk-sidebar-toggle aria-controls="wk-sidebar" aria-expanded="false" aria-label="Open navigation">
            <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-menu"></use></svg>
          </button>
          <button type="button" class="wk-topbar-collapse-btn" data-wk-sidebar-collapse aria-controls="wk-sidebar" aria-expanded="true" aria-label="Toggle sidebar">
            <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-chevron-left"></use></svg>
          </button>
        </div>
      </header>

      <main class="wk-content">
        <div class="wk-page-header">
          <div class="wk-page-header-main">
            <h1 class="wk-page-title">Dashboard</h1>
            <p class="wk-page-subtitle">Running over file:// or any static web server.</p>
          </div>
        </div>

        <article class="wk-card">
          <header class="wk-card-header">
            <h2 class="wk-card-title">Ready</h2>
            <span class="wk-badge wk-badge--success">v0.7.2</span>
          </header>
          <div class="wk-card-body">
            <p>Wakuframe CSS and JS are active with zero build step.</p>
          </div>
        </article>
      </main>
    </div>
  </div>

  <script src="dist/wakuframe.min.js" defer></script>
</body>
</html>
```

Open the HTML file directly from disk (`file://`) or serve it with any static HTTP server. See the working starter in [integrations/plain-html/index.html]({{root}}integrations/plain-html/index.html).

## Option 2: jsDelivr CDN (Latest Published Tag `@v0.7.2`)

For online prototypes or backends where you prefer CDN delivery, load the latest published GitHub tag `@v0.7.2` from jsDelivr:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/wakuframe.min.css"
  crossorigin="anonymous"
>
<script
  src="https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/wakuframe.min.js"
  crossorigin="anonymous"
  defer
></script>
```

Available theme overrides on the same `@v0.7.2` GitHub CDN path:

- `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/themes/palettes.min.css`
- `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/themes/pop.min.css`
- `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/themes/candy.min.css`
- `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/themes/acid.min.css`
- `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/themes/retro.min.css`
- `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/themes/forest.min.css`
- `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/themes/ocean.min.css`
- `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/themes/default.min.css`
- `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/themes/dark.min.css`
- `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.7.2/dist/themes/mint.min.css`

For production deployments, generate `sha384` Subresource Integrity (SRI) hashes as documented in [integrations/cdn/README.md]({{root}}integrations/cdn/README.md).

## Option 3: GitHub Release Download

1. Download the `v0.7.2` release archive from [github.com/anggafartiteur/wakuframe/releases/tag/v0.7.2](https://github.com/anggafartiteur/wakuframe/releases/tag/v0.7.2).
2. Extract `dist/` into your public assets directory (for example `public/assets/wakuframe/` or `static/wakuframe/`).
3. Include `wakuframe.min.css` in `<head>` (plus an optional `themes/*.min.css` file) and `wakuframe.min.js` before `</body>`.

### Optional Configuration Hydration

If your page uses `[data-wk-brand]`, `[data-wk-brand-short]`, `[data-wk-tagline]`, `[data-wk-version]`, or `[data-wk-year]`, Wakuframe automatically populates them from `Wakuframe.config` on `DOMContentLoaded`.

## Registry Package Status (Coming Soon)

> **Coming soon — not yet published:** Do not run public package registry install commands yet. `npm`, `Packagist`, and `PyPI` artifacts are prepared in the repository (`package.json`, `integrations/php/`, `integrations/python/`), but are not yet published to public registries:
>
> - `npm install wakuframe` — **Coming soon (not yet published to npmjs.com)**
> - `composer require wakuframe/wakuframe-php` — **Coming soon (not yet published to Packagist)**
> - `pip install wakuframe-static` — **Coming soon (not yet published to PyPI)**

If you clone the repository locally, you can test the npm package tarball via `npm pack` (`wakuframe-0.4.0.tgz`) or inspect all ecosystem starters in the [Installation Guide]({{root}}docs/installation/index.html).
