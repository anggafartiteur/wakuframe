---
title: Tokens & Theming
description: CSS @layer cascade order, two-tier --wk-raw-* and --wk-* tokens, and built-in default, dark, and mint themes.
group: Foundations
order: 5
slug: tokens-theming
---

## Explicit `@layer` Cascade Order

Every compiled Wakuframe stylesheet begins with the deterministic `@layer` declaration:

```css
@layer tokens, base, layout, components, utilities, overrides;
```

1. `tokens` (`src/css/tokens-core.css`, `src/css/tokens-semantic.css`) — raw `--wk-raw-*` values and semantic `--wk-*` roles.
2. `base` (`src/css/base.css`) — `box-sizing`, typography defaults, `:focus-visible` ring, `.wk-icon`, `.wk-sr-only`, `prefers-reduced-motion`.
3. `layout` (`src/css/layout.css`) — `.wk-shell`, `.wk-sidebar`, `.wk-topbar`, `.wk-content`, `.wk-footer`, `.wk-auth-shell`.
4. `components` (`src/css/components/*.css`, `extensions/*/*.css`) — buttons, forms, cards, tables, modals, dropdowns, tabs, toasts, tooltips, bottom navigation.
5. `utilities` (`src/css/utilities.css`) — spacing, flex, grid, typography, border, shadow, and surface helpers. Because `utilities` comes after `components`, `.wk-mb-4` or `.wk-hidden` wins cleanly without `!important`.
6. `overrides` (`themes/*.css`) — theme packs (`[data-wk-theme="dark"]`, `[data-wk-theme="mint"]`) and consumer overrides.

## Two-Tier Design Tokens

Wakuframe defines `145` CSS custom properties across two tiers (`src/css/tokens-core.css` and `src/css/tokens-semantic.css`), and automated QA verifies that `100%` of defined tokens are referenced.

### Tier 1: Core Raw Tokens (`--wk-raw-*`)

Raw tokens hold literal colors, spacing steps, font families, z-index tiers, and dimensions:

- **Palette literals:** `--wk-raw-cream` (`#F4F1EA`), `--wk-raw-white` (`#FFFFFF`), `--wk-raw-ink` (`#111111`), `--wk-raw-yellow` (`#FFE500`), `--wk-raw-indigo` (`#5B3DF5`), `--wk-raw-green` (`#22C55E`), `--wk-raw-amber` (`#FF9F1C`), `--wk-raw-red` (`#D62828`), `--wk-raw-sky` (`#38BDF8`), `--wk-raw-backdrop` (`rgba(17, 17, 17, 0.55)`).
- **Geometry & layout:** `--wk-raw-border-width: 2px`, `--wk-raw-border-width-thick: 3px`, `--wk-raw-radius: 0px`, `--wk-raw-touch-target: 2.75rem` (`44px`), `--wk-raw-sidebar-width: 260px`, `--wk-raw-sidebar-collapsed-width: 72px`, `--wk-raw-topbar-height: 64px`, `--wk-raw-container-max: 1280px`.

### Tier 2: Semantic Tokens (`--wk-*`)

All layout, component, and utility stylesheets consume semantic tokens exclusively (zero hard-coded colors outside `tokens-core.css` and `themes/*.css`):

| Semantic Token | Role |
| --- | --- |
| `--wk-color-bg`, `--wk-color-surface`, `--wk-color-surface-subtle`, `--wk-color-surface-muted` | Canvas and tiered surface backgrounds |
| `--wk-color-ink`, `--wk-color-ink-muted`, `--wk-color-ink-inverse`, `--wk-color-border` | Primary ink, muted text, inverse text, crisp borders |
| `--wk-color-primary`, `--wk-color-primary-hover`, `--wk-color-primary-soft`, `--wk-color-primary-ink` | Primary interactive brand role and soft tint |
| `--wk-color-accent`, `--wk-color-accent-hover`, `--wk-color-accent-soft`, `--wk-color-accent-ink` | Secondary high-contrast accent role |
| `--wk-color-success*`, `--wk-color-warning*`, `--wk-color-danger*`, `--wk-color-info*` | Semantic status pairs (`base`, `-hover`, `-soft`, `-ink`) |
| `--wk-color-focus`, `--wk-color-backdrop` | `:focus-visible` outline and overlay backdrop |
| `--wk-shadow-none`, `--wk-shadow-sm`, `--wk-shadow-md`, `--wk-shadow-lg` | Hard-offset shadows (`0px`, `2px`, `4px`, `6px`) |
| `--wk-space-0` .. `--wk-space-12` | Spacing scale (`0` to `3rem`) |
| `--wk-touch-target` | Minimum `44px` (`2.75rem`) interactive target size |

### Font Family & Corner Radius Presets (`v0.7.0`)

Set `data-wk-font` and `data-wk-radius` on `<html>` (or pick them inside the **Try the colors** panel). Default values are `system` (zero font requests) and `0` (`0px` sharp corners).

| Attribute Value | CSS Variable Effect | Google Fonts Weights Loaded On Demand |
| --- | --- | --- |
| `data-wk-font="system"` *(default)* | Uses local OS stack (`--wk-raw-font-sans`) | None |
| `data-wk-font="space-grotesk"` | `"Space Grotesk", system-ui, -apple-system, sans-serif` | `400;500;700` |
| `data-wk-font="plus-jakarta"` | `"Plus Jakarta Sans", system-ui, -apple-system, sans-serif` | `400;500;700;800` |
| `data-wk-font="outfit"` | `"Outfit", system-ui, -apple-system, sans-serif` | `400;500;700;800` |
| `data-wk-font="bricolage"` | `"Bricolage Grotesque", system-ui, -apple-system, sans-serif` | `400;500;700;800` |
| `data-wk-font="ibm-plex"` | `"IBM Plex Sans", system-ui, sans-serif` | `400;500;700` |
| `data-wk-font="jetbrains-mono"` | `"JetBrains Mono", ui-monospace, monospace` (sets both sans & mono) | `400;500;700;800` |

`IBM Plex Sans` loads the Latin family only. Projects targeting Arabic, Japanese, Korean, Thai, or Devanagari can add the matching sibling Google Fonts family (`IBM Plex Sans Arabic`, `IBM Plex Sans JP`, `IBM Plex Sans KR`, `IBM Plex Sans Thai`, or `IBM Plex Sans Devanagari`) alongside it and extend `--wk-font-sans` in `@layer overrides`.

Corner radius presets set `--wk-radius` and automatically derive `--wk-radius-inner: max(0px, calc(var(--wk-radius) - var(--wk-border-width)))` for nested headers, footers, progress bars, and menu items inside bordered parents:

- `data-wk-radius="0"` *(default)*: `0px`
- `data-wk-radius="4"`: `4px`
- `data-wk-radius="8"`: `8px`
- `data-wk-radius="12"`: `12px`

Radio buttons (`50%`), switch tracks/thumbs (`0px`), avatars (`0px`), and decorative shot dots keep their own fixed shapes regardless of `data-wk-radius`.

### Color Usage Rules (`fill`, `on-fill`, `ink`)

Every hue (`blue`, `azure`, `indigo`, `purple`, `pink`, `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `cyan`) and every semantic color role (`primary`, `secondary`, `success`, `warning`, `danger`, `info`) exposes three companion tokens: `--wk-role-<name>-fill`, `--wk-role-<name>-on-fill`, and `--wk-role-<name>-ink`, alongside the three neutrals (`--wk-role-black`, `--wk-role-white`, `--wk-role-paper`):

1. **A `fill` never carries text except its `on-fill` color:** Solid fills use `--wk-neutral-black` (`on-fill`) for AA contrast across bright and pastel hues.
2. **A `fill` on paper always needs the thick black border:** Solid colored elements sitting on `--wk-role-paper` rely on the thick border (`var(--wk-border-width-thick)`) for crisp visual separation rather than background luminance contrast alone.
3. **Never use `fill` as text color on paper — use `ink`:** Links, colored labels, and inline icons over paper/surface backgrounds always read `--wk-role-<name>-ink`.

## Classic Themes (Legacy): `default`, `dark`, `mint`

For backward compatibility, Wakuframe still ships the original three static theme stylesheets in `dist/themes/`. For new projects, prefer the dual-mode palette system (`dist/themes/palettes.min.css` + `data-wk-palette="pop|candy|acid"`) covered on the [Colors]({{root}}docs/colors/index.html) page — removal of the legacy `default`, `dark`, and `mint` files will be decided before `v1.0.0`.

Approximate mappings to the current palette system:

| Classic Theme (Legacy) | Closest New Palette Equivalent |
| --- | --- |
| `default` (`dist/themes/default.min.css`) | `data-wk-palette="pop" data-wk-mode="light"` (default `yellow` primary, `pink` secondary) |
| `dark` (`dist/themes/dark.min.css`) | `data-wk-palette="pop" data-wk-mode="dark"` with `data-wk-primary="yellow"` |
| `mint` (`dist/themes/mint.min.css`) | `data-wk-palette="candy" data-wk-mode="light"` with `data-wk-primary="green"` (`azure` accent) |

All three legacy stylesheets continue to pass WCAG AA (`>= 4.5:1`) contrast checks (`5.01:1` minimum on `default` and `mint`, `5.73:1` minimum on `dark`) and remain safe to use across existing setups.

### Switching Themes in HTML

Load the theme stylesheet **after** `dist/wakuframe.min.css` and set `data-wk-theme` on `<html>`:

```html
<!DOCTYPE html>
<html lang="en" data-wk-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>Dark Admin — Wakuframe</title>
  <link rel="stylesheet" href="dist/wakuframe.min.css">
  <link rel="stylesheet" href="dist/themes/dark.min.css">
</head>
```

### Live Theme Switcher Preview

Test all three themes live on this documentation page right now:

```html preview
<div class="wk-theme-bar">
  <div class="wk-flex wk-items-center wk-gap-2">
    <span class="wk-font-mono wk-text-sm wk-font-bold">Active theme:</span>
    <span class="wk-badge wk-badge--primary" data-wk-theme-status>default</span>
  </div>
  <div class="wk-theme-bar-actions" role="group" aria-label="Switch documentation theme">
    <button type="button" class="wk-btn wk-theme-btn" data-wk-theme-pick="default" aria-pressed="true">Default</button>
    <button type="button" class="wk-btn wk-theme-btn" data-wk-theme-pick="dark" aria-pressed="false">Dark</button>
    <button type="button" class="wk-btn wk-theme-btn" data-wk-theme-pick="mint" aria-pressed="false">Mint</button>
  </div>
</div>
```

## Creating a Custom Theme

Override semantic `--wk-color-*` properties inside `@layer overrides` under a `[data-wk-theme="..."]` selector:

```css
@layer overrides {
  [data-wk-theme="amber"] {
    --wk-color-bg: #FFF9EB;
    --wk-color-surface: #FFFFFF;
    --wk-color-surface-subtle: #F7ECD1;
    --wk-color-surface-muted: #EBDCB7;

    --wk-color-ink: #111111;
    --wk-color-ink-muted: #4A4435;
    --wk-color-ink-inverse: #FFFFFF;
    --wk-color-border: #111111;

    --wk-color-primary: #FFB703;
    --wk-color-primary-hover: #EAA600;
    --wk-color-primary-soft: #FFEAB8;
    --wk-color-primary-ink: #111111;
  }
}
```
