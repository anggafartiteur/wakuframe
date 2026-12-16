---
title: Make Your Own Palette
description: Author a custom JSON palette, run contrast warning checks with scripts/palette.mjs, generate a theme CSS file, and activate it with data-wk-palette.
group: Foundations
order: 5.75
slug: make-your-own-palette
---

## Overview

Every shipped Wakuframe palette lives in a single JSON file (`palettes/pop.json`, `palettes/candy.json`, `palettes/acid.json`). Changing a `fill` or hand-tuning an `ink` takes editing one hex value in JSON and rebuilding.

You can use the same CLI (`scripts/palette.mjs`) to create your own palette, preview WCAG AA contrast warnings without blocking your workflow, and compile a standalone `@layer overrides` stylesheet containing all `11`-step OKLCH hue scales, roles, light/dark modes, and OS `prefers-color-scheme: dark` fallbacks.

## Palette JSON Format

Start by copying `palettes/example-custom.json` (`sunset`) and adjusting the neutral surfaces, `12` hues, and `6` default semantic roles:

```json
{
  "id": "sunset",
  "name": "Warm Sunset (Example)",
  "description": "Custom palette with warm sand surfaces.",
  "neutrals": {
    "black": "#111111",
    "white": "#FFFFFF"
  },
  "modes": {
    "light": {
      "paper": "#FFF6EC",
      "surface": "#FFFFFF",
      "ink": "#111111",
      "inkInverse": "#FFFFFF",
      "border": "#111111",
      "shadow": "#111111",
      "hues": {
        "blue": { "fill": "#6CA6FF", "onFill": "#111111", "ink": "#2E5BA3" },
        "orange": { "fill": "#FF9E44", "onFill": "#111111", "ink": "#944F11" }
      },
      "roles": {
        "primary": { "fill": "#FF9E44", "onFill": "#111111", "ink": "#944F11" },
        "secondary": { "fill": "#FF8AB8", "onFill": "#111111", "ink": "#A13662" },
        "success": { "fill": "#5AE08E", "onFill": "#111111", "ink": "#1D7341" },
        "warning": { "fill": "#FFDD4A", "onFill": "#111111", "ink": "#755F0C" },
        "danger": { "fill": "#D92626", "onFill": "#111111", "ink": "#A61B1B" },
        "info": { "fill": "#5EDBFF", "onFill": "#111111", "ink": "#1E6980" }
      }
    },
    "dark": {
      "paper": "#181312",
      "surface": "#241D1B",
      "ink": "#FAF4EE",
      "inkInverse": "#111111",
      "border": "#F2EAE2",
      "shadow": "#8A766E"
    }
  }
}
```

Include all `12` hue names (`blue`, `azure`, `indigo`, `purple`, `pink`, `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `cyan`) under `modes.light.hues` and `modes.dark.hues` so user-selected `data-wk-primary` / `data-wk-secondary` overrides and all `11` OKLCH steps generate completely.

## 1. Check Contrast Warnings (`check`)

Run `check` to inspect contrast ratios across every surface, role, and hue in both modes:

```bash
node scripts/palette.mjs check palettes/example-custom.json
```

Unlike strict shipped-palette QA during library builds, **custom palette checks print warnings only and always exit `0`**, so you can iterate freely while adjusting your colors:

```text
Palette Check: Warm Sunset (Example) (sunset)
  Checked 2 mode(s), 36 role/hue states.
  WARNINGS (1):
    - WARNING danger / light: black on fill (#111111 on #D92626) is 3.83:1, below AA
```

How to fix common warnings:

- **`black on fill ... below AA`:** Raise lightness slightly on `fill` so `#111111` text maintains `>= 4.5:1`.
- **`ink ... on paper / surface below AA`:** Darken light-mode `ink` (step `700`) or lighten dark-mode `ink` (step `300`) until both `paper` and card `surface` hit `>= 4.5:1`.
- **`border / shadow ... below 3.0:1`:** Brighten dark-mode borders and hard offset shadows against your dark paper background.

## 2. Generate Your Theme CSS (`build`)

Compile the JSON file to a standalone CSS theme file with `--out`:

```bash
node scripts/palette.mjs build palettes/example-custom.json --out assets/sunset.css
```

The generated file includes:

1. All `11`-step OKLCH hue variables (`--wk-hue-<name>-50` through `--wk-hue-<name>-950`) scoped to `[data-wk-palette="<id>"]` (`300` anchored to your dark ink, `400` to your fill, and `700` to your light ink).
2. Role mappings (`primary`, `secondary`, `success`, `warning`, `danger`, `info`) plus dark mode (`[data-wk-mode="dark"]`) and OS `prefers-color-scheme: dark` blocks.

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

Because semantic tokens (`--wk-color-primary-hover`, `--wk-color-primary-soft`) derive hover and tint shades cleanly with CSS `color-mix()`, this setup requires **Chrome 111+**, **Firefox 113+**, or **Safari 16.2+**.
