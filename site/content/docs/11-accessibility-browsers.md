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
| Chromium (Playwright headless) | **Verified** | Demo pages (`pages/*.html`), `integrations/plain-html/index.html`, and all public site & docs pages rendered across `320px`, `375px`, `414px`, `768px`, `1024px`, and `1440px` with `0` horizontal overflow and `0` console/page errors, plus `375x812` touch-emulation tests. |
| Firefox (Gecko) | **Unverified** | Firefox binaries are not installed in the current build environment. |
| WebKit / Safari (macOS / iOS) | **Unverified** | WebKit binaries and real iOS/macOS devices are not tested in the current build environment. |

For current scope limits, see [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md).

## WCAG AA Contrast Verification (`>= 4.5:1`)

`scripts/qa.mjs` programmatically parses `src/css/tokens-core.css`, `src/css/tokens-semantic.css`, and `themes/*.css` to verify relative luminance contrast across all `26` semantic foreground/surface pairs:

| Theme | Pairs Checked | Minimum Observed Ratio | Threshold |
| --- | --- | --- | --- |
| Core (`tokens-semantic.css`) | 26 | `5.01:1` (`--wk-color-danger-ink` on `--wk-color-danger`) | `>= 4.5:1` |
| `default` (`themes/default.css`) | 26 | `5.01:1` | `>= 4.5:1` |
| `dark` (`themes/dark.css`) | 26 | `5.73:1` | `>= 4.5:1` |
| `mint` (`themes/mint.css`) | 26 | `5.01:1` | `>= 4.5:1` |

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

`scripts/qa.mjs` enforces strict compressed payload budgets on every build (`node scripts/build.mjs`):

| Bundle | QA Budget | Observed (`v0.3.2`) |
| --- | --- | --- |
| `dist/wakuframe.min.css` (gzip) | `<= 12.00 KB` (`12288 B`) | `10154 B` (`9.92 KB`) |
| `dist/wakuframe.min.js` (gzip) | `<= 8.00 KB` (`8192 B`) | `7921 B` (`7.74 KB`) |
