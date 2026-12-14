---
title: Contributing & License
description: Clean-room contribution rules, automated QA commands, MIT license terms, and third-party notices.
group: Reference
order: 13
slug: contributing-license
---

## Clean-Room Contribution Rule

All contributions to Wakuframe must follow the project's clean-room engineering policy:

1. **Original authorship only:** Never copy, paste, or adapt CSS, JavaScript, HTML markup, class names, or SVG path data from Tabler, Brutopia, Bootstrap, Tailwind, Heroicons, Lucide, or any external UI kit.
2. **Namespace discipline:** Use only `wk-`, `--wk-`, `data-wk-`, `#wk-icon-*`, and `wk:*` identifiers.
3. **Token discipline:** Never hard-code hex, `rgb()`, `rgba()`, or `hsl()` colors outside `src/css/tokens-core.css` and `themes/*.css`. Every token in `tokens-core.css` and `tokens-semantic.css` must be referenced.
4. **Zero inline styles:** Demo pages, site templates, and documentation previews must contain zero `style="..."` attributes and zero `<style>` tags.
5. **Honest documentation:** Never claim untested browsers, unpublished registries, or unverified framework runtimes as verified.

## Build & QA Commands

Run the full build and verification pipeline locally before opening a pull request:

```sh
# 1. Compile CSS, JS, themes, component splits, ESM wrapper, and TypeScript types
node scripts/build.mjs

# 2. Run static CSS/token/HTML/WCAG AA/mocked-DOM/gzip budget QA
node scripts/qa.mjs

# 3. Run core QA plus Playwright Chromium multi-viewport & touch-emulation render QA
node scripts/qa.mjs --render

# 4. Build the public website & documentation pages
node scripts/site.mjs

# 5. Run public website static, accessibility, multi-viewport, search, and preview QA
node scripts/qa-site.mjs
```

## MIT License

Wakuframe is free and open-source software released under the [MIT License]({{root}}LICENSE):

- Free to use in personal, internal, and commercial projects.
- No runtime dependencies, no telemetry, and no paid tiers.

## Third-Party Notices

See [THIRD-PARTY-NOTICES.md]({{root}}THIRD-PARTY-NOTICES.md) for the full dependency audit:

- **Runtime dependencies:** `0` — nothing in `dist/` depends on any third-party package.
- **Build dependencies (`scripts/build.mjs`):** `0` — uses only Node.js built-in modules (`node:fs`, `node:path`, `node:url`, `node:zlib`).
- **Dev-only QA & site generator dependencies (not shipped in `dist/`):**
  - `playwright` (`^1.66.0`, Apache-2.0) — used by `scripts/qa-render.mjs`, `scripts/qa-site.mjs`, and OG image generation in `scripts/site.mjs`.
  - `marked` (`^18.4.1`, MIT) — used at build time by `scripts/site.mjs` to compile Markdown documentation to static HTML.
