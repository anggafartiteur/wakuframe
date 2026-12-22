# Wakuframe — CDN Usage

Load Wakuframe directly from **jsDelivr** via the GitHub release tag without a build step. Always pin an exact version tag (`@v0.6.6`) and verify Subresource Integrity (SRI) hashes in production.

## Pinned CDN URLs (`@v0.6.6` via GitHub)

### jsDelivr (Live for GitHub Releases)

- Full CSS: `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/wakuframe.min.css`
- Core CSS: `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/wakuframe-core.min.css`
- Browser JS (IIFE): `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/wakuframe.min.js`
- ES Module JS: `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/wakuframe.esm.js`
- All Dual-Mode Palettes: `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/themes/palettes.min.css`
- Theme Early Boot / Runtime JS: `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/components/theme-init.min.js`, `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/components/theme.min.js`
- Mint Theme: `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/themes/mint.min.css`
- Dark Theme: `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/themes/dark.min.css`

> **npm / unpkg CDN (`cdn.jsdelivr.net/npm/...`, `unpkg.com/...`):** Coming soon — available once `wakuframe` is published to npm.

## Generating SRI `sha384` Hashes

Compute exact `sha384` integrity hashes from the published CDN artifact (or local `dist/` build) before deploying:

```bash
curl -fsSL https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/wakuframe.min.css | openssl dgst -sha384 -binary | openssl base64 -A
curl -fsSL https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/wakuframe.min.js  | openssl dgst -sha384 -binary | openssl base64 -A
```

Or on Windows PowerShell:

```powershell
$bytes = [System.IO.File]::ReadAllBytes("dist/wakuframe.min.css")
"sha384-" + [Convert]::ToBase64String([System.Security.Cryptography.SHA384]::Create().ComputeHash($bytes))
```

Then attach `integrity="sha384-..."` and `crossorigin="anonymous"`:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/wakuframe.min.css"
  integrity="sha384-REPLACE_WITH_COMPUTED_SHA384"
  crossorigin="anonymous"
>
<script
  src="https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/wakuframe.min.js"
  integrity="sha384-REPLACE_WITH_COMPUTED_SHA384"
  crossorigin="anonymous"
  defer
></script>
```

## Theme Loading

Load the theme stylesheet **after** `wakuframe.min.css` and set `data-wk-theme` on `<html>`:

```html
<html lang="en" data-wk-theme="dark">
<head>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/wakuframe.min.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.6/dist/themes/dark.min.css">
</head>
```

## Dynamic DOM & Re-Initialization Notes

`wakuframe.min.js` attaches `window.Wakuframe` and auto-initializes on `DOMContentLoaded`. If you inject HTML dynamically (HTMX, Turbo, Alpine, Livewire, or `fetch()`), call:

```js
window.Wakuframe.init(containerElement);
```

Before tearing down an injected subtree, call `window.Wakuframe.destroy(containerElement)` to avoid stale overlay or keyboard handlers.
