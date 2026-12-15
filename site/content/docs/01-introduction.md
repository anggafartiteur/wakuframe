---
title: Introduction
description: What Wakuframe is, why it exists, its pre-1.0 status, and its clean-room engineering guarantee.
group: Getting Started
order: 1
slug: ""
---

## Overview

Wakuframe (`v0.3.2`) is a neo-brutalist admin UI kit built with plain HTML, layered CSS custom properties, and lightweight vanilla JavaScript. It is designed for internal dashboards, admin consoles, and server-rendered web applications that want crisp geometric framing without adopting a JavaScript framework or runtime bundler.

Key characteristics:

- **Zero runtime dependencies:** Only compiled CSS and JavaScript bundles in `dist/`.
- **Works over `file://` and HTTP:** Browser scripts ship as IIFE modules attaching to `window.Wakuframe`, and all 34 geometric icons are injected inline as an SVG `<symbol>` sprite with zero external network requests.
- **Explicit CSS `@layer` cascade:** Predictable override order (`tokens, base, layout, components, utilities, overrides`) without `!important` specificity fights.
- **Two-tier design tokens:** Raw `--wk-raw-*` palette/scale values and semantic `--wk-*` roles power built-in `default`, `dark`, and `mint` themes.
- **Mobile-first touch hardening:** `>= 44x44px` interactive touch targets (`--wk-touch-target`), `16px` mobile form inputs, safe-area inset support, and zero horizontal overflow verified in headless Chromium from `320px` to `1440px`.

## Philosophy

Most operational admin interfaces are built behind server-rendered backends (PHP, Python, Go, Ruby, Java, .NET) or as lightweight static tools. Wakuframe focuses on:

1. **Copy-paste clarity:** Semantic `wk-` HTML classes that read clearly in server templates (`Blade`, `Twig`, `Jinja2`, `ERB`, `Razor`, `HEEx`, `html/template`) or plain `.html` files.
2. **Neo-brutalist contrast:** Zero-radius borders (`--wk-radius: 0px`), solid `2px`/`3px` borders, hard-offset shadows (`--wk-shadow-sm` / `md` / `lg` without blur), and programmatically checked WCAG AA (`>= 4.5:1`) color pairs.
3. **Extend without editing core:** Themes override semantic tokens under `@layer overrides`, custom components live in `@layer components`, and JavaScript extensions register through `Wakuframe.register()`.

## Pre-1.0 Status

> **Pre-1.0 Notice (`v0.3.2`):** Wakuframe is currently in active pre-1.0 development. Within the `0.3.x` series, class names, semantic tokens, and JavaScript hooks remain consistent, while breaking refinements may still occur before `v1.0.0`.

Before deploying to production, review the verified testing scope and known boundaries:

- **Verified browser engine:** Headless Playwright Chromium across `320px`, `375px`, `414px`, `768px`, `1024px`, and `1440px` viewports, plus `375x812` touch emulation.
- **Unverified browser engines:** Firefox and WebKit/Safari binaries are not installed in the build environment, so Gecko and WebKit rendering remain unverified.
- **Package registries:** Public `npm`, `Packagist`, and `PyPI` registry releases are **coming soon (not yet published)**. Today, install via GitHub Releases, the pinned jsDelivr GitHub path, or copying `dist/`.

## Clean-Room Promise

Every stylesheet (`src/css/`), JavaScript module (`src/js/`), HTML template (`pages/`), and SVG icon (`src/js/icons.js`) is authored from scratch in a clean-room environment:

- Zero CSS, JavaScript, HTML markup, or class names are copied, pasted, or adapted from Tabler, Brutopia, Bootstrap, Tailwind, or external UI kits.
- All public identifiers use the `wk-`, `--wk-`, `data-wk-`, and `wk:*` namespaces.
- All 34 geometric `24x24` SVG icons are original project-owned symbols.
- Wakuframe is free and open-source under the MIT License.

## Next Steps

- Follow the [Quick Start]({{root}}docs/quick-start/index.html) guide to run Wakuframe in a plain HTML file or via jsDelivr.
- Check the [Installation Matrix]({{root}}docs/installation/index.html) for framework-specific starters and verification status.
- Browse live interactive previews in [Forms & Buttons]({{root}}docs/components-forms/index.html), [Data Display]({{root}}docs/components-data/index.html), and [Feedback & Overlays]({{root}}docs/components-feedback/index.html).
