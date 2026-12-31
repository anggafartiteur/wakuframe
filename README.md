# Wakuframe

Neo-brutalist admin UI kit in plain HTML, CSS and JavaScript. Built with `@layer`-ordered CSS custom properties and vanilla JS, with no runtime dependencies. Works directly from local files, inside server-rendered backends, or with bundlers like Vite.

- **Neo-Brutalist Visual System:** `2px`/`3px` ink borders, flat color blocks, hard-offset shadows, fixed color set (`palettes/colors.json`), and 6 dual-mode themes (`pop`, `candy`, `acid`, `retro`, `forest`, `ocean`).
- **Layout & Components:** Responsive sidebar shell, touch targets, `16px` mobile inputs, right-to-left (`dir="rtl"`) logical CSS properties, and standalone starter layouts.
- **Modular Structure:** Use `dist/wakuframe.min.{css,js}` to get started quickly, or load `dist/wakuframe-core.min.{css,js}` alongside only the needed files from `dist/components/*`, `dist/colors/*`, and `dist/themes/*`.
- **Extensible Architecture:** CSS `@layer` cascade, `--wk-*` tokens, `Wakuframe.register()` plugin hook, subtree `init(root)`/`destroy(root)` for htmx/Turbo/Livewire/SPAs, and `wk:*` custom events.

## Quick Start

### npm

```sh
npm install wakuframe
```

```js
import 'wakuframe/css';
import 'wakuframe/themes/palettes.min.css';
import { init } from 'wakuframe';
init();
```

### Plain HTML (`file://` or Static Host)

Download the latest archive from [GitHub Releases](https://github.com/anggafartiteur/wakuframe/releases/latest) and copy `dist/wakuframe.min.css` and `dist/wakuframe.min.js`:

```html
<!DOCTYPE html>
<html lang="en" data-wk-palette="pop">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>Dashboard — Wakuframe</title>
  <link rel="stylesheet" href="dist/wakuframe.min.css">
  <link rel="stylesheet" href="dist/themes/palettes.min.css">
</head>
<body>
  <div class="wk-shell">
    <!-- .wk-sidebar + .wk-sidebar-backdrop + .wk-main (.wk-topbar, .wk-content, .wk-footer) -->
  </div>
  <script src="dist/wakuframe.min.js" defer></script>
</body>
</html>
```

Browse the [live demo](https://anggafartiteur.github.io/wakuframe/demo/) or see the [Plain HTML starter](https://github.com/anggafartiteur/wakuframe/blob/main/integrations/plain-html/index.html).

### jsDelivr CDN (GitHub Release Tag)

Load pinned CSS and JS assets from jsDelivr using the latest tag listed in the [Installation Guide](https://anggafartiteur.github.io/wakuframe/docs/installation/).

## Themes, Fonts & Corners

- **Themes & Modes:** Load `dist/themes/palettes.min.css` (or a single file such as `dist/themes/ocean.min.css`), optional early boot script `dist/components/theme-init.min.js` in `<head>`, and runtime `dist/components/theme.min.js`. Set `data-wk-palette="pop|candy|acid|retro|forest|ocean"` and `data-wk-mode="light|dark|system"` on `<html>`, or use `Wakuframe.theme.set({ palette, mode, font, radius })`.
- **Legacy Themes:** Single-mode `dist/themes/{default,dark,mint}.min.css` (`data-wk-theme`).
- **Opt-In Color Utilities:** Load `dist/colors/utilities.min.css` for `.wk-bg-*`, `.wk-text-*`, and `.wk-border-*` helpers generated from `palettes/colors.json`.
- **Typography & Corners:** Set `data-wk-font` (with `data-wk-font-load="off"` to opt out of automatic Google Fonts loading) and `data-wk-radius="0|4|8|12"` on `<html>`.

## Documentation

- [Live Site & Documentation](https://anggafartiteur.github.io/wakuframe/docs/)
- [Colors & Themes](https://anggafartiteur.github.io/wakuframe/docs/colors/)
- [Installation Guide](https://anggafartiteur.github.io/wakuframe/docs/installation/)
- [Repository Docs (`docs/`)](https://github.com/anggafartiteur/wakuframe/tree/main/docs)
- [Changelog](https://github.com/anggafartiteur/wakuframe/blob/main/CHANGELOG.md)
- [License (MIT)](https://github.com/anggafartiteur/wakuframe/blob/main/LICENSE)
