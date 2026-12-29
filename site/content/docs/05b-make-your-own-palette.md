---
title: Make Your Own Theme
description: Author a custom theme JSON, check contrast warnings with scripts/palette.mjs, generate a theme CSS file, and activate it with data-wk-palette.
group: Foundations
order: 5.75
slug: make-your-own-palette
---

## Overview

Every shipped Wakuframe theme lives in a single JSON file (`palettes/{pop,candy,acid,retro,forest,ocean}.json`). The fixed color set lives in `palettes/colors.json` and never changes with the theme.

You can use `scripts/palette.mjs` to author your own theme JSON, inspect WCAG AA contrast warnings without blocking your workflow, and compile a standalone `@layer overrides` stylesheet containing light/dark role mappings (`onFill` is honored per role) and OS `prefers-color-scheme: dark` fallbacks.

## Theme JSON Format

Start by copying `palettes/example-custom.json` (`sunset`) and setting the neutral surfaces and `6` semantic roles (`primary`, `secondary`, `success`, `warning`, `danger`, `info`):

```json
{
  "id": "sunset",
  "name": "Warm Sunset (Example)",
  "description": "Example custom theme using the v0.7.1 format.",
  "neutrals": {
    "black": "#171A1D",
    "white": "#FFFDF7"
  },
  "modes": {
    "light": {
      "paper": "#FFF4E0",
      "surface": "#FFFDF7",
      "ink": "#171A1D",
      "inkMuted": "#444B51",
      "inkInverse": "#FFFDF7",
      "border": "#171A1D",
      "shadow": "#171A1D",
      "roles": {
        "primary": { "fill": "#FF9F43", "onFill": "#171A1D", "ink": "#B94700" },
        "secondary": { "fill": "#FF7EB6", "onFill": "#171A1D", "ink": "#171A1D" },
        "success": { "fill": "#3DDC84", "onFill": "#171A1D", "ink": "#00703A" },
        "warning": { "fill": "#FFD93D", "onFill": "#171A1D", "ink": "#171A1D" },
        "danger": { "fill": "#B61E35", "onFill": "#171A1D", "ink": "#B61E35" },
        "info": { "fill": "#55B8FF", "onFill": "#171A1D", "ink": "#004E97" }
      }
    },
    "dark": {
      "paper": "#171A1D",
      "surface": "#2D3136",
      "surfaceSubtle": "#444B51",
      "surfaceMuted": "#5D666E",
      "ink": "#F0F2F3",
      "inkMuted": "#C6CBCF",
      "inkInverse": "#171A1D",
      "border": "#F0F2F3",
      "shadow": "#909AA2",
      "backdrop": "rgba(23, 26, 29, 0.72)",
      "roles": {
        "primary": { "fill": "#FF9F43", "onFill": "#171A1D", "ink": "#FF6800" },
        "secondary": { "fill": "#FF7EB6", "onFill": "#171A1D", "ink": "#FF7E9D" },
        "success": { "fill": "#3DDC84", "onFill": "#171A1D", "ink": "#00B15A" },
        "warning": { "fill": "#FFD93D", "onFill": "#171A1D", "ink": "#E0A800" },
        "danger": { "fill": "#B61E35", "onFill": "#FFFDF7", "ink": "#FF6B6B" },
        "info": { "fill": "#55B8FF", "onFill": "#171A1D", "ink": "#65A6D0" }
      }
    }
  }
}
```

## 1. Check Contrast Warnings (`check`)

Run `check` to inspect contrast ratios across surfaces, muted ink, borders, shadows, role fills, hover mixes, and soft tints in both modes:

```bash
node scripts/palette.mjs check palettes/example-custom.json
```

Custom theme checks print warnings only and always exit `0`:

```text
Theme Check: Warm Sunset (Example) (sunset)
  Checked 2 mode(s), 12 role states.
  WARNINGS (2):
    - WARNING danger / light: onFill (#171A1D) on fill (#B61E35) is 2.66:1, below AA
    - WARNING danger / light: onFill (#171A1D) on hover (#C03D50) is 3.22:1, below AA
```

## 2. Generate Your Theme CSS (`build`)

Compile the JSON file to a standalone CSS theme file with `--out`:

```bash
node scripts/palette.mjs build palettes/example-custom.json --out assets/sunset.css
```

The generated file honors each role's `onFill` (`var(--wk-neutral-black)`, `var(--wk-neutral-white)`, or custom hex), emits dark-fill hover mixes automatically, and scopes everything to `[data-wk-palette="<id>"]`.

## 3. Register and Load in HTML

Load your generated CSS **after** `dist/wakuframe.min.css` (or `dist/wakuframe-core.min.css`) and set `data-wk-palette="<id>"` on `<html>`:

```html
<!DOCTYPE html>
<html lang="en" data-wk-palette="sunset" data-wk-mode="system">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>Sunset Admin — Wakuframe</title>
  <link rel="stylesheet" href="dist/wakuframe.min.css">
  <link rel="stylesheet" href="assets/sunset.css">
</head>
```
