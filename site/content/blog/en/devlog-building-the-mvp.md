---
title: "Devlog: Building the MVP Through v0.2.0"
date: "2026-12-14"
summary: "Notes from building Wakuframe v0.1.0 and v0.2.0 — responsive layout, 34 icons, mobile touch fixes, 3 themes, and what still needs testing."
tags: [devlog, accessibility, qa]
lang: en
slug: devlog-building-the-mvp
---

This is the less polished behind-the-scenes story of getting Wakuframe through `v0.1.0` and `v0.2.0` — what worked, what broke in funny ways, and what I still have not tested yet. Everything here tracks back to [DECISIONS.md]({{root}}DECISIONS.md) and [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md).

## Putting the core pieces together

In `v0.1.0`, the goal was simple: get a real, usable admin shell working without external dependencies or a build step for users.

I started with a shared token system (79 CSS variables total across raw palette values and semantic roles) so downstream stylesheets never hard-code random hex colors. From there I built the responsive sidebar layout — a sticky rail on desktop (`>= 960px`) that collapses down to icons, and an off-canvas drawer with scroll lock on smaller screens.

Because `localStorage` can throw a `SecurityError` in strict privacy modes or over `file://`, even saving the sidebar collapse state is wrapped in `try/catch` so it fails quietly instead of crashing the rest of the page. On the icon side, injecting all 34 geometric icons once into an inline `<svg>` sprite solved local `file://` SVG restrictions without extra requests.

By `v0.2.0`, I added `default`, `dark`, and `mint` themes, explicit CSS cascade layers, modular per-component outputs, and subtree `Wakuframe.init(root)` / `destroy(root)` helpers so tools like htmx or Turbo can swap fragments and re-bind cleanly. If you want the exact API surface and extension rules, they are all in the [JavaScript API]({{root}}docs/javascript-api/index.html) and [Extending Wakuframe]({{root}}docs/extending/index.html) docs.

## Two things that genuinely surprised me

### 1. The invisible tooltip that stretched mobile pages

Static checks can give you a false sense of security. My static HTML and CSS checks said everything was fine, and then I ran headless Chromium across `320px` to `1440px` viewports.

Turns out inactive `.wk-tooltip::after` elements were sitting off-screen and silently causing horizontal overflow on mobile (`320px` and `375px`), alongside long inline `code` URLs, missing `min-width: 0` on grid children, and narrow controls that refused to wrap below `480px`. Switching inactive tooltips to `display: none` and tightening mobile wrapping fixed it, and led directly to `v0.2.0` touch hardening: `44px` minimum tap targets, `16px` mobile inputs to avoid iOS focus auto-zoom, stacked mobile tables, and a mobile bottom bar.

### 2. GitHub Pages breaking on Python template tags in a README

Another fun surprise happened when publishing the static site from the `main` branch root. GitHub Pages runs Jekyll by default, and Jekyll choked on Liquid-style `{{ ... }}` template tags sitting inside the Python integration examples in `integrations/`.

Adding an empty `.nojekyll` file at the repository root told GitHub Pages to serve the prebuilt static HTML as-is instead of trying to parse template snippets inside documentation files. Simple fix once you spot it, mildly confusing for five minutes before that.

## What is verified today

- **Automated static & mocked-DOM checks:** Color token discipline, high-contrast checks across all 3 themes, HTML ID and link integrity across the 6 demo pages, and strict compressed size budgets (`<= 12 KB` CSS and `<= 8 KB` JS).
- **Headless Chromium rendering:** All 6 demo pages (`pages/*.html`) and `integrations/plain-html/index.html` pass from `320px` to `1440px` with zero console errors and zero horizontal overflow, plus `375x812` touch checks.
- **Packaging smoke checks:** Installing a packed tarball into a clean Vite project builds fine, and PHP CLI/`composer validate`/`php -l` checks pass.

More detail on browser and accessibility numbers lives in [Accessibility & Browsers]({{root}}docs/accessibility-browsers/index.html).

## What is still rough or untested

I would rather be blunt about the gaps than pretend everything is production-tested:

- **Firefox and Safari/WebKit:** Those browser engines are not installed in the current build environment, so only Chromium has actually rendered these pages so far.
- **Other backend runtimes:** Python, Rails, Go, Java, .NET, Elixir/Phoenix, and Hugo/Jekyll starters in `integrations/` have not been executed live here, and full Next.js, Nuxt, SvelteKit, Astro, Express, or Laravel/CodeIgniter servers were not booted end-to-end. Public npm, Packagist, and PyPI packages are also not published yet.
- **Known UI edges:** Pure-CSS tooltips do not auto-flip at viewport edges, `.wk-table-sort` gives you accessible sort buttons while leaving actual row sorting to your app or backend, and demo forms only simulate UI feedback without saving data.

All of those boundaries stay tracked in [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md) as work continues toward `1.0`.
