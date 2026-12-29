---
title: Colors
description: Themed color roles, fixed color swatches, optional color utility classes, and theme APIs.
group: Foundations
order: 5.5
slug: colors
---

## Using Colors

Wakuframe splits colors into two parts:

1. **Themed roles** (`primary`, `secondary`, `success`, `warning`, `danger`, `info`, `black`, `white`) update live when you switch the active theme or light/dark mode.
2. **Fixed colors** stay the same in every theme. Each family entry has both a numbered variable (for example `--wk-blue-100`) and a nickname alias (`--wk-sky`).

Click or press Enter on any swatch below to copy its CSS variable.

### Optional Color Utility Classes

To use `.wk-bg-<name>`, `.wk-text-<name>`, and `.wk-border-<name>` utility classes for fixed colors, include the optional stylesheet alongside Wakuframe:

```html
<link rel="stylesheet" href="dist/colors/utilities.min.css">
```

## Swatches

<!-- GENERATED:COLOR_SWATCHES -->

> **Browser support note for `color-mix()`:** Semantic hover and soft tint tokens (`--wk-color-*-hover`, `--wk-color-*-soft`) use CSS `color-mix(in srgb, ...)`, requiring **Chrome 111+**, **Firefox 113+**, or **Safari 16.2+**.

## Theme and Customization

Select the active theme and light/dark mode declaratively on `<html>` or programmatically with `Wakuframe.theme`.

### Data Attributes on `<html>`

| Attribute | Values | Default | Effect |
| --- | --- | --- | --- |
| `data-wk-palette` | `pop`, `candy`, `acid`, `retro`, `forest`, `ocean` | `pop` | Selects a dual-mode theme from `dist/themes/palettes.min.css` |
| `data-wk-mode` | `light`, `dark`, `system` | `light` | Locks light/dark mode or follows OS `prefers-color-scheme` when set to `system` |
| `data-wk-font` | `system`, `space-grotesk`, `plus-jakarta`, `outfit`, `bricolage`, `ibm-plex`, `jetbrains-mono` | `system` | Selects the font preset (loads from Google Fonts only when a webfont is selected) |
| `data-wk-radius` | `0`, `4`, `8`, `12` | `0` | Sets `--wk-radius` and derived `--wk-radius-inner` |

### Early Boot Script (`<head>`)

Load `dist/components/theme-init.min.js` synchronously inside `<head>` before your stylesheets so saved preferences in `localStorage` apply before first paint:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <script src="dist/components/theme-init.min.js"></script>
  <link rel="stylesheet" href="dist/wakuframe.min.css">
  <link rel="stylesheet" href="dist/themes/palettes.min.css">
</head>
<body>
  <!-- Your admin UI -->
  <script src="dist/wakuframe.min.js" defer></script>
  <script src="dist/components/theme.min.js" defer></script>
</body>
</html>
```

### JavaScript API (`Wakuframe.theme`)

Load `dist/components/theme.min.js` to read, update, and persist theme preferences and react to `wk:theme-change` events:

```js
// Read current preference & resolved OS mode ('light' or 'dark')
const state = window.Wakuframe.theme.get();

// Update any subset of options (persists safely to localStorage when available)
window.Wakuframe.theme.set({
  palette: 'retro',
  mode: 'dark',
  font: 'space-grotesk',
  radius: '8'
});

// Listen for changes (including OS prefers-color-scheme updates in 'system' mode)
document.addEventListener('wk:theme-change', function (event) {
  console.log('Active theme:', event.detail);
});

// Clear saved preference and return to { palette: 'pop', mode: 'light', font: 'system', radius: '0' }
window.Wakuframe.theme.reset();
```
