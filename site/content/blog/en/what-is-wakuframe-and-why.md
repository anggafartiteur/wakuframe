---
title: "What Is Wakuframe and Why Build Another Admin UI Kit?"
date: "2026-12-13"
summary: "Why I built a lightweight neo-brutalist admin UI kit with plain HTML, CSS, and a little JavaScript — and what pre-1.0 means right now."
tags: [architecture, neo-brutalism, release]
lang: en
slug: what-is-wakuframe-and-why
---

If you have ever spun up a quick internal admin panel for a PHP, Python, Go, or Rails app, you know how fast things get weird. You just want a sidebar, a table, and a clean form, and somehow twenty minutes later you are debugging a bundler config.

That is basically why I started building Wakuframe. It is an MIT-licensed neo-brutalist admin UI kit made with plain HTML, CSS, and a small amount of JavaScript, with zero external runtime dependencies.

## Why plain HTML, CSS, and a little JS?

Most back-office tools and CRUD dashboards do not need a client-side router or a virtual DOM. They are already rendered by a backend template — Blade, Twig, Jinja2, ERB, Razor, or just static `.html` files.

I wanted something you can drop straight into those templates without adopting a whole JavaScript framework:

- **Two files to start:** Link one stylesheet and one script from `dist/` and you are up and running. If you prefer a bundler, there is also a standard module entry.
- **Opens straight from disk (`file://`):** Double-clicking an `.html` file locally breaks a surprising number of modern tools. Here, all interactive widgets (`sidebar`, `dropdown`, `modal`, `tabs`, `toast`, `tooltip`) attach to `window.Wakuframe`, and all 34 geometric icons are injected inline so local files never run into external SVG loading blocks.
- **No extra runtime baggage:** Even the build and automated check scripts only use built-in Node.js modules.

If you want the exact file layout and integration steps, check out the [Quick Start]({{root}}docs/quick-start/index.html) and [Installation Guide]({{root}}docs/installation/index.html).

## Why the neo-brutalist look?

Honestly, I also just like chunky borders. Beyond taste, though, neo-brutalist styling actually works great for dense admin screens.

Thick borders, flat high-contrast surfaces, and hard offset shadows make it obvious where the navigation ends, where the filter bar sits, and which alert needs attention. You do not have to squint at faint grey lines on a slightly different grey background.

Every color pair across the built-in `default`, `dark`, and `mint` themes is checked for high contrast, keyboard focus outlines stay loud and visible, and every class uses the `wk-` prefix so it does not clash with your existing CSS. The exact theme variables and layer setup live in the [Tokens & Theming docs]({{root}}docs/tokens-theming/index.html).

## Pre-1.0 status and honest limits

Wakuframe is still pre-1.0, so I want to be upfront about where things stand:

1. **Things can still shift before `v1.0.0`:** Class names, CSS variables, and JavaScript helpers are documented, but I am still polishing rough edges before locking `1.0.0`.
2. **Testing has real boundaries:** Headless Chromium renders (`320px` to `1440px`) and `375px` touch checks pass, along with `plain-html`, Vite tarball smoke builds, and PHP CLI checks. Firefox, Safari/WebKit, and server runtimes beyond Node and PHP have not been verified in this environment yet. You can read the full list in [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md).

If you want to poke around right now, open the [Live Demo Hub]({{root}}demo/index.html) or head to the [Documentation]({{root}}docs/index.html).
