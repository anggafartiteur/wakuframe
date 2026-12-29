---
title: Colors
description: Fixed v0.7.1 color set (12 families x 5 steps + nicknames, 8 extras, 9 grays), 6 dual-mode themes, verified contrast matrix, and theme APIs.
group: Foundations
order: 5.5
slug: colors
---

## Color Architecture & Rules

Wakuframe separates its fixed color set from theme role mappings across `src/css/tokens-core.css`, `src/css/tokens-semantic.css`, and `themes/*.css`:

1. **Fixed Color Set (`palettes/colors.json` → `src/css/tokens-core.css`):** These colors **never change with the theme**:
   - **12 families × 5 steps (`100`–`500`)** with nickname aliases (for example `--wk-blue-100` and `--wk-sky` point to the same `#8FD3FF`).
   - **8 extras** (nickname only): `mist`, `denim`, `wisteria`, `violet`, `iris`, `watermelon`, `apricot`, `pistachio`.
   - **9 grays** (`--wk-gray-100` through `--wk-gray-900`).
2. **Opt-in Color Utilities (`dist/colors/utilities.min.css`):** Load separately when you want `.wk-bg-<name>`, `.wk-text-<name>`, and `.wk-border-<name>` utility classes for every fixed color and nickname. Excluded from `wakuframe-core.min.css` and `wakuframe.min.css`.
3. **Themes (`6` themes × `light`/`dark`):** `pop` (`Pop Classic`, default), `candy` (`Candy Pastel`), `acid` (`Acid Mono`), `retro` (`Retro Diner`), `forest` (`Forest Market`), and `ocean` (`Ocean Club`). Each theme sets only `primary`, `secondary`, `success`, `warning`, `danger`, `info`, `black` (`gray-900`), `white` (`Milk`), and page neutrals.

### Contrast Rules

- **A `fill` carries only its `on-fill` color:** Every shipped theme uses `gray-900` (`#171A1D`) on light/bright fills and `Milk` (`#FFFDF7`) only on `retro` `danger` (`Red` `#B61E35`) and `forest` `primary` (`Forest` `#00703A`).
- **A `fill` on paper carries a thick border:** Filled elements rely on `--wk-color-border` (`2px` / `3px`) for clear separation.
- **Never use `fill` as text on paper — use `ink`:** Links, validation borders, and colored labels always read `--wk-role-*-ink` (or `--wk-color-ink` / `--wk-color-ink-muted`).

## Build-Time Verified Color & Contrast Matrix

All tables below are generated directly from the CSS token and theme files during the build via `scripts/lib/color-matrix.mjs` (`>= 4.5:1` required for `ink`, `ink-muted`, `ink-inverse`, `on-fill` vs `fill`, `on-fill` vs `hover`, `role.ink` vs `paper`/`surface`, and `ink` vs `soft`; `>= 3.0:1` required for `border` and `shadow` vs `paper`/`surface`).

<!-- GENERATED:COLOR_MATRIX_TABLES -->

## Fixed Color Set (`palettes/colors.json`)

Every family entry defines `--wk-<family>-<step>` and a nickname alias `--wk-<nickname>` pointing to it. Old hue names (`blue`, `purple`, `pink`, `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `cyan`) resolve to the color with that nickname.

<!-- GENERATED:COLOR_SCALE_TABLES -->

> **Browser support note for `color-mix()`:** Semantic hover and soft tint tokens (`--wk-color-*-hover`, `--wk-color-*-soft`) use CSS `color-mix(in srgb, ...)`, requiring **Chrome 111+**, **Firefox 113+**, or **Safari 16.2+**.

## Theme and Customization

Select the active theme and light/dark mode declaratively on `<html>` or programmatically with `Wakuframe.theme`.

### Data Attributes on `<html>`

| Attribute | Values | Default | Effect |
| --- | --- | --- | --- |
| `data-wk-palette` | `pop`, `candy`, `acid`, `retro`, `forest`, `ocean` | `pop` | Selects one of the six dual-mode themes from `dist/themes/palettes.min.css` |
| `data-wk-mode` | `light`, `dark`, `system` | `light` | Locks light/dark mode or follows OS `prefers-color-scheme` when set to `system` |
| `data-wk-font` | `system`, `space-grotesk`, `plus-jakarta`, `outfit`, `bricolage`, `ibm-plex`, `jetbrains-mono` | `system` | Selects the font preset (loads from Google Fonts only when a webfont is selected) |
| `data-wk-radius` | `0`, `4`, `8`, `12` | `0` | Sets `--wk-radius` and derived `--wk-radius-inner` |

### Zero-Flash Early Boot Script (`<head>`)

Load `dist/components/theme-init.min.js` (`494 B` gzip) synchronously inside `<head>` before your stylesheets so saved preferences in `localStorage` apply before first paint:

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

Load `dist/components/theme.min.js` (`2261 B` gzip) to read, update, and persist theme preferences and react to `wk:theme-change` events:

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
