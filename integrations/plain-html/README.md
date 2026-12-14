# Wakuframe — Plain HTML & `file://` Starter

Use Wakuframe with zero Node tooling, zero bundlers, and zero external network requests.

## Quick Start

1. Copy `dist/wakuframe.min.css` and `dist/wakuframe.min.js` (and optionally `dist/themes/*.min.css`) into your static site directory.
2. Link them with relative paths so your pages work both over static HTTP and directly from `file://`:

```html
<link rel="stylesheet" href="./assets/wakuframe.min.css">
<!-- Optional theme: set <html data-wk-theme="mint"> -->
<link rel="stylesheet" href="./assets/themes/mint.min.css">
...
<script src="./assets/wakuframe.min.js" defer></script>
```

## Opening This Starter Directly

Open `integrations/plain-html/index.html` directly in any browser (`file:///.../integrations/plain-html/index.html`) or serve the repository root over static HTTP. It references `../../dist/wakuframe.min.css` and `../../dist/wakuframe.min.js` directly.

## Why `file://` Works Out of the Box

- `wakuframe.min.js` uses an IIFE attaching to `window.Wakuframe` (no ES `import`/`export` or `<script type="module">` CORS issues on `file://`).
- `Wakuframe.initIcons()` injects the clean-room `#wk-icon-sprite` SVG `<symbol>` definitions directly into the document DOM, so `<svg class="wk-icon"><use href="#wk-icon-dashboard"></use></svg>` renders without external SVG requests.
