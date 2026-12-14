---
title: "Devlog: Building the MVP Through v0.2.0"
date: "2026-12-14"
summary: "An engineering log of what went into Wakuframe v0.1.0 and v0.2.0 — tokens, the 960px shell, 34 icons, mobile touch hardening, @layer themes, and what remains unverified."
tags: [devlog, accessibility, qa]
lang: en
slug: devlog-building-the-mvp
---

This devlog summarizes the concrete engineering work completed across `v0.1.0` and `v0.2.0`, grounded directly in [DECISIONS.md]({{root}}DECISIONS.md) and [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md).

## What was built

### 1. Two-tier tokens, CSS `@layer` cascade, and 3 themes

All styling values are centralized in two token tiers:

- `src/css/tokens-core.css` defines raw palette and scale literals (`--wk-raw-*`).
- `src/css/tokens-semantic.css` maps semantic roles (`--wk-*`, 79 tokens total including `--wk-touch-target: 2.75rem`) with zero hard-coded color literals in downstream CSS.

Every stylesheet wraps its rules in an explicit cascade order: `@layer tokens, base, layout, components, utilities, overrides;`. Three themes (`themes/default.css`, `themes/dark.css`, and `themes/mint.css`) live in `@layer overrides` and are programmatically checked in `scripts/qa.mjs` against WCAG AA (`>= 4.5:1`), with observed minimums of `5.01:1` (`default` and `mint`) and `5.73:1` (`dark`).

### 2. Responsive shell, 34 geometric icons, and subtree JS lifecycle

- **960px shell breakpoint:** Viewports `< 960px` render `.wk-sidebar` as an off-canvas drawer with backdrop and scroll lock; viewports `>= 960px` render a sticky rail (`260px` expanded, `72px` collapsed) with `try/catch` `localStorage` persistence for `file://` safety.
- **34 geometric SVG icons:** `Wakuframe.initIcons()` injects `#wk-icon-sprite` once into the DOM with 34 24×24 geometric `<symbol>` icons so pages never hit external SVG CORS errors over `file://`.
- **Lifecycle & custom events:** `Wakuframe.register(name, { init, destroy })`, subtree-scoped `Wakuframe.init(root)` / `destroy(root)`, and bubbling `wk:*` custom events (`wk:sidebar:*`, `wk:dropdown:*`, `wk:modal:*`, `wk:tab:change`, `wk:toast:show`) allow dynamic fragments such as htmx, Turbo, or SPA mounts to re-bind cleanly.
- **Zero-core-edit extension gate:** `extensions/callout/` demonstrates extending CSS (`@layer components`) and JS (`Wakuframe.register`) on `pages/showcase.html` without touching core `src/` files.

### 3. Mobile-first hardening and Playwright Chromium QA

Running headless Chromium via `scripts/qa-render.mjs` across `320`, `375`, `414`, `768`, `1024`, and `1440` px widths surfaced five mobile layout issues that static checks missed: inactive `.wk-tooltip::after` off-screen overflow, long `code` URL wrapping, `.wk-grid > *` missing `min-width: 0`, narrow `< 480px` wrapping in buttons/input groups/chart axes, and `pre` `max-width: 100%`.

Mobile hardening in `v0.2.0` added:

- `--wk-touch-target: 2.75rem` (`44px`) on interactive controls, plus `16px` input font sizes under `@media (max-width: 767px), (pointer: coarse)` to avoid iOS focus auto-zoom.
- `viewport-fit=cover`, `env(safe-area-inset-*)` offsets, and `@media (prefers-reduced-motion: reduce)`.
- Tap-toggled tooltips (`Wakuframe.initTooltips()`), stacked mobile tables (`.wk-table--stack`), and `.wk-bottom-nav`.
- Strict gzip payload budgets in `scripts/qa.mjs` (`dist/wakuframe.min.css <= 12 KB` and `dist/wakuframe.min.js <= 8 KB`).

## What is verified today

- **Static & mocked-DOM QA (`scripts/qa.mjs`):** Token discipline, 100% token usage across all 79 tokens, WCAG AA contrast across all 3 themes, HTML ID/link/icon integrity across `pages/*.html`, `vm.Script` syntax checks, mocked-DOM behavior with zero dangling timers, and gzip payload budgets.
- **Playwright Chromium rendering (`scripts/qa-render.mjs`):** All 6 `pages/*.html` demo pages and `integrations/plain-html/index.html` pass at `320`, `375`, `414`, `768`, `1024`, and `1440` px with `0` console/page errors and `0` horizontal overflow, plus `375x812` touch-emulation tests.
- **Packaging & Tier 1 smoke checks:** `npm pack` tarball installed into an isolated Vite 8 build (`vite build` succeeded), alongside `composer validate --strict`, `php -l`, `wakuframe-publish`, and `Wakuframe\Assets` + CodeIgniter layout PHP CLI smoke renders.

## What is NOT yet verified

To stay transparent about current testing limits (`KNOWN-ISSUES.md`):

- **Firefox and WebKit/Safari:** Browser binaries for Gecko and WebKit are not installed in the current build environment, so visual rendering in Firefox and Safari/iOS has not been executed yet.
- **Tier 2 & full-stack server runtimes:** Python, Ruby on Rails, Go, Java, .NET, Elixir/Phoenix, and Hugo/Jekyll starters in `integrations/` were not executed (runtimes unavailable in this environment), and Next.js, Nuxt, SvelteKit, Astro, Express, full Laravel/CodeIgniter apps, and live CDN fetches prior to registry publishing were not booted end-to-end.
- **Known UI scope boundaries:** CSS-only tooltips do not run viewport edge collision detection, `.wk-table-sort` leaves actual row sorting to the backend/app, and demo forms show UI states without backend persistence.
