---
title: Accessibility & Browsers
description: Honest browser verification status, WCAG AA contrast verification, keyboard interaction matrix, touch targets, and gzip performance budgets.
group: Reference
order: 11
slug: accessibility-browsers
---

## Browser Verification Matrix

Wakuframe documents only what has actually been executed and observed in automated QA:

| Engine / Browser | Status | Scope & Notes |
| --- | --- | --- |
| Chromium (Chrome / Edge engine) | **Verified (CI)** | Automated kit render & touch checks (`pages/*.html`) plus site renders, interactive widgets, and theme persistence/customizer checks across `320px`–`1440px` (`0` overflow, `0` failed requests). |
| Firefox (Gecko engine) | **Verified (CI)** | Automated kit & site checks across `320px`–`1440px` including theme persistence, OS `prefers-color-scheme`, and customizer controls (`isMobile` option omitted on Firefox touch contexts; `hasTouch: true` active). |
| WebKit (Safari engine) | **Verified (CI)** | Automated kit & site checks across `320px`–`1440px` including theme persistence, OS `prefers-color-scheme`, and outside-tap dismissal. |
| Real phones (`Samsung Galaxy Flip 5`, `iPhone 17 Pro`) | **Checked (2 devices)** | Checked on `Samsung Galaxy Flip 5` and `iPhone 17 Pro` and worked; broader coverage across other phones, tablets, and OS versions remains unverified. See [docs/REAL-DEVICE-CHECKLIST.md]({{root}}docs/REAL-DEVICE-CHECKLIST.md). |

For current scope limits, see [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md).

## WCAG AA Contrast Verification (`>= 4.5:1`)

`scripts/qa.mjs` and `scripts/lib/color-matrix.mjs` programmatically verify WCAG AA contrast (`>= 4.5:1` for text/ink and `>= 3.0:1` for dark-mode borders and hard shadows) across legacy themes (`default`, `dark`, `mint`) and all `3` dual-mode palettes (`pop`, `candy`, `acid` x `light` / `dark` x `12` hues = `72` hue states + `36` default role states):

| Suite / Palette | States Checked | Minimum Observed Text / Fill Ratio | Threshold |
| --- | --- | --- | --- |
| Core (`tokens-semantic.css`) | 26 semantic pairs | `5.11:1` | `>= 4.5:1` |
| `pop`, `candy`, `acid` Matrix (`light` & `dark`) | 72 hue states + 36 role states + 6 border/shadow sets | `5.11:1` on-fill, `5.01:1` ink, `3.85:1` dark shadow | `>= 4.5:1` (`>= 3.0:1` borders/shadows) |
| Legacy `default`, `dark`, `mint` | 26 pairs each | `5.01:1` (`dark`: `5.73:1`) | `>= 4.5:1` |

See [Colors]({{root}}docs/colors/index.html) for the complete generated hex and contrast matrix.

## Focus, Motion & Touch Accessibility

- **Focus rings:** `:focus-visible` renders a high-contrast `3px solid var(--wk-color-focus)` outline with `2px` offset (`src/css/base.css`).
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` collapses transition and animation durations to `0.01ms` and disables hover/active translation transforms on `.wk-btn`.
- **Touch targets:** `--wk-touch-target: 2.75rem` (`44px`) is enforced across navigation links, topbar icon buttons, sidebar close buttons, dropdown items, pagination links, tabs, checkboxes, switches, and mobile buttons/table actions.
- **Mobile input zoom prevention:** Form inputs, selects, textareas, and topbar search inputs switch to `16px` (`var(--wk-text-base)`) under `@media (max-width: 767px), (pointer: coarse)`.
- **Notched screens:** Pages include `viewport-fit=cover`, and layout components apply `env(safe-area-inset-*)` padding.

## Keyboard Interaction Matrix

| Widget | Keys & Behavior |
| --- | --- |
| Skip Link | First focusable link (`.wk-site-skip`), jumps to `#main-content` |
| Mobile Sidebar Drawer | `Escape` closes `.wk-sidebar--open` and restores focus to `[data-wk-sidebar-toggle]` |
| Dropdown Menu | `ArrowDown` / `ArrowUp` open & cycle items, `Home` / `End` jump, `Escape` closes & restores focus to toggle, `Tab` closes |
| Modal Dialog | `Tab` / `Shift+Tab` trap focus inside dialog, `Escape` closes top modal & restores focus to opener |
| Tabs | `ArrowRight` / `ArrowLeft` / `Home` / `End` activate and focus enabled tabs with roving `tabindex` |
| Tooltip | `:focus-visible` reveals tooltip; `Escape` or outside click closes `.wk-tooltip--open` |

## Mobile Performance Budgets (`min+gzip`)

`scripts/build.mjs` and `scripts/qa.mjs` enforce strict per-file compressed payload budgets from [budgets.json]({{root}}budgets.json), while tracking the full bundles against informational ceilings:

| Bundle / Group | Policy | Budget / Ceiling (`min+gzip`) | Observed (`v0.6.0`) |
| --- | --- | --- | --- |
| `dist/wakuframe-core.min.css` | **Enforced** | `<= 6656 B` (`6.50 KB`) | `6317 B` (`6.17 KB`) |
| `dist/wakuframe-core.min.js` | **Enforced** | `<= 3584 B` (`3.50 KB`) | `2843 B` (`2.78 KB`) |
| `dist/components/*.min.css` | **Enforced** | `896 B`–`3200 B` per component | `669 B`–`2600 B` |
| `dist/components/*.min.js` | **Enforced** | `640 B`–`2368 B` per module (`theme-init` `508 B`, `theme` `~1.5 KB`) | `508 B`–`1887 B` |
| `dist/themes/*.min.css` | **Enforced** | `512 B` legacy / `1024 B`–`2368 B` dual-mode palettes | `371 B`–`1877 B` |
| `dist/wakuframe.min.css` | **Informational ceiling** | `12288 B` (`12.00 KB`) | `11069 B` (`10.81 KB`) |
| `dist/wakuframe.min.js` | **Informational ceiling** | `8192 B` (`8.00 KB`) | `7974 B` (`7.79 KB`) |
