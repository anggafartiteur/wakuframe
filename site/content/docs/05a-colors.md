---
title: Colors
description: Complete 12-hue, 3-neutral, and 9-role color matrix across Pop Classic, Candy Pastel, and Acid Mono in Light and Dark modes, plus theme customization APIs.
group: Foundations
order: 5.5
slug: colors
---

## Color Architecture & Rules

Wakuframe separates color choices into three layers inside `src/css/tokens-core.css`, `src/css/tokens-semantic.css`, and `themes/*.css`:

1. **Neutrals (`3`):** `--wk-neutral-black` (`#111111`), `--wk-neutral-white` (`#FFFFFF`), and `--wk-neutral-paper` (default `#FFFBF0` in light mode, near-black `#121216`–`#17131D` in dark mode).
2. **Hue families (`12`):** `blue`, `azure`, `indigo`, `purple`, `pink`, `red`, `orange`, `yellow`, `lime`, `green`, `teal`, and `cyan`. Every hue exposes three custom properties:
   - `--wk-hue-<name>-fill`: saturated or pastel background fill
   - `--wk-hue-<name>-on-fill`: foreground text color placed on top of the fill (always `--wk-neutral-black` `#111111`)
   - `--wk-hue-<name>-ink`: high-contrast ink for text links and colored icons on paper or card surfaces
3. **Theme roles (`9`):** `primary`, `secondary`, `success`, `warning`, `danger`, `info` (each exposing `-fill`, `-on-fill`, `-ink`), plus `black`, `white`, and `paper`. Components read roles only — never hue tokens directly — so switching palettes or assigning `[data-wk-primary]` / `[data-wk-secondary]` recolors the entire UI consistently.

### Non-Negotiable Contrast Rules

- **A `fill` never carries text except its `on-fill` color:** Every shipped fill pairs with `#111111` (`on-fill`) at `>= 4.5:1`. Do not place white text or other muted inks onto colored fills.
- **A `fill` on paper always needs a thick border:** Fills and paper share bright luminance by design (`Pop` and `Candy` especially), so filled controls rely on `--wk-color-border` (`2px` / `3px`) for crisp visual boundaries.
- **Never use `fill` as text color on paper — use `ink`:** Text links, error stars, and danger menu labels always read `--wk-role-*-ink` (or `--wk-color-ink` / `--wk-color-ink-muted`), never raw `fill`.

## Build-Time Verified Color & Contrast Matrix

All tables below are generated directly from the CSS token and theme files during the build via `scripts/lib/color-matrix.mjs` (`>= 4.5:1` required for `on-fill` vs `fill` and `ink` vs `paper` / `surface`; `>= 3.0:1` required for dark-mode borders and hard shadows).

<!-- GENERATED:COLOR_MATRIX_TABLES -->

## 11-Step OKLCH Hue Scales

Every hue family exposes an 11-step ramp (`50`, `100`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `900`, `950`) generated at build time in OKLCH from the palette JSON files (`palettes/{pop,candy,acid}.json`) and shipped in both the full CSS bundle and the optional `dist/colors/scales.min.css` file:

- **Anchors stay exact:** Step `400` equals the shipped `fill`, step `700` equals the shipped light `ink`, and step `300` equals the shipped dark `ink`.
- **Component rule:** Library components still read only semantic roles (`--wk-role-*`) and neutrals, never numbered scale steps. Use `--wk-hue-<name>-<step>` when authoring your own custom components or overrides.

<!-- GENERATED:COLOR_SCALE_TABLES -->

> **Browser support note for `color-mix()`:** Semantic hover and soft tint tokens (`--wk-color-*-hover`, `--wk-color-*-soft`) use CSS `color-mix(in srgb, ...)` cleanly without duplicate static fallbacks, requiring **Chrome 111+**, **Firefox 113+**, or **Safari 16.2+**.

## Theme and Customization

You can control the active palette, light/dark preference, and main/secondary hue either declaratively via `<html>` attributes or programmatically with `Wakuframe.theme`.

### Data Attributes on `<html>`

| Attribute | Values | Default | Effect |
| --- | --- | --- | --- |
| `data-wk-palette` | `pop`, `candy`, `acid` | `pop` | Selects one of the three dual-mode color palettes from `dist/themes/palettes.min.css` |
| `data-wk-mode` | `light`, `dark`, `system` | `light` | Locks light/dark mode or explicitly follows OS `prefers-color-scheme` when set to `system` |
| `data-wk-primary` | Any of the 12 hue names | Palette default (`yellow` for Pop Classic; Candy Pastel and Acid Mono keep their own defaults) | Overrides `--wk-role-primary-{fill,on-fill,ink}` with the chosen hue |
| `data-wk-secondary` | Any of the 12 hue names | Palette default | Overrides `--wk-role-secondary-{fill,on-fill,ink}` with the chosen hue |

### Zero-Flash Early Boot Script (`<head>`)

Load `dist/components/theme-init.min.js` (`508 B` gzip) synchronously inside `<head>` before your stylesheets so saved preferences in `localStorage` apply before first paint (wrapped in `try/catch`, falling back to `pop` + `light` when storage is blocked or private; `mode: 'system'` remains selectable for OS-following behavior):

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

Load `dist/components/theme.min.js` (`1496 B` gzip) to read, update, and persist theme preferences and react to `wk:theme-change` events:

```js
// Read current preference & resolved OS mode ('light' or 'dark')
const state = window.Wakuframe.theme.get();

// Update any subset of options (persists safely to localStorage when available)
window.Wakuframe.theme.set({
  palette: 'candy',
  mode: 'dark',
  primary: 'orange',
  secondary: 'teal'
});

// Listen for changes (including OS prefers-color-scheme updates in 'system' mode)
document.addEventListener('wk:theme-change', function (event) {
  console.log('Active theme:', event.detail);
});

// Clear saved preference and return to { palette: 'pop', mode: 'system', primary: null, secondary: null }
window.Wakuframe.theme.reset();
```
