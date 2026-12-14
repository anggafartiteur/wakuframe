---
title: "What Is Wakuframe and Why Build Another Admin UI Kit?"
date: "2026-12-13"
summary: "Why a clean-room, zero-runtime-dependency neo-brutalist admin UI kit in plain HTML, CSS, and a little JavaScript exists — and what pre-1.0 means today."
tags: [architecture, neo-brutalism, release]
lang: en
slug: what-is-wakuframe-and-why
---

Wakuframe is a clean-room neo-brutalist admin UI kit built with plain HTML, CSS, and a small amount of progressive JavaScript. It ships with zero runtime dependencies, works directly over the `file://` protocol as well as behind any server-rendered backend, and is licensed under the MIT License.

## Why a plain HTML, CSS, and JS kit?

Many internal admin panels, CRUD dashboards, and back-office tools do not need a client-side router, virtual DOM runtime, or complex bundler pipeline. Teams building with PHP (Laravel, CodeIgniter), Python (Django, Flask, FastAPI), Go, Ruby on Rails, Java, .NET, or plain static HTML often want drop-in styles and accessible interactive primitives without locking their templates to a JavaScript framework.

Wakuframe is designed for that workflow:

- **One CSS file and one JS file (`dist/`):** Include `dist/wakuframe.min.css` and `dist/wakuframe.min.js` using standard `<link>` and `<script defer>` tags, or import the ESM entry (`dist/wakuframe.esm.js`) when using a bundler like Vite.
- **Works directly over `file://`:** All interactive browser modules (`sidebar`, `dropdown`, `modal`, `tabs`, `toast`, `tooltip`) are compiled as IIFE modules on `window.Wakuframe`, and all 34 geometric icons are injected into an inline `<svg>` sprite at runtime so `<use href="#wk-icon-...">` never breaks on local disk files.
- **No external runtime dependencies:** Even the build (`scripts/build.mjs`) and core QA suite (`scripts/qa.mjs`) run on standard Node.js built-in modules.

## Why neo-brutalism for admin interfaces?

Neo-brutalism is not just a visual style here — high-contrast borders, clear surface separation, and hard-offset shadows make dense admin interfaces easier to scan:

- **Clear visual hierarchy:** Thick borders (`--wk-border-width-thick`) and crisp surfaces separate navigation rails, filter toolbars, data tables, and alert banners without relying on subtle low-contrast gradients.
- **High-contrast accessibility:** Every foreground and surface token pair across the `default`, `dark`, and `mint` themes is checked programmatically for WCAG AA contrast (`>= 4.5:1`), paired with visible `:focus-visible` outlines and `prefers-reduced-motion` support.
- **Clean-room `wk-` namespace:** Every class (`wk-*`), custom property (`--wk-*`), and icon symbol (`#wk-icon-*`) is authored from scratch so it does not collide with existing stylesheets.

## Pre-1.0 status and honest boundaries

Wakuframe is currently at **`v0.2.0` (pre-1.0)**. That means two things in practice:

1. **APIs may still evolve before `v1.0.0`:** Class names, CSS custom properties, and JavaScript lifecycle hooks are documented and tested, but breaking refinements can still happen before `1.0.0`.
2. **Real-world scope is documented openly:** Headless Chromium rendering (`320px` to `1440px`) and `375px` touch checks pass, while Firefox, WebKit/Safari, and Tier 2 server runtimes are not yet verified in the current build environment. You can inspect the exact boundaries in [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md).

If you want to explore the components right away, open the [Live Demo Hub]({{root}}demo/index.html) or read the [Quick Start documentation]({{root}}docs/quick-start/index.html).
