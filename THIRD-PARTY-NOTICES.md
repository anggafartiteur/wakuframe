# Third-Party Notices

This file lists dependencies and assets used by Wakuframe.

## Dependencies

- **Runtime Dependencies:** None (`0`). Nothing in `dist/` depends on any third-party package.
- **Build Dependencies:** None (`0`). `scripts/build.mjs` uses only Node.js built-in standard library modules (`node:fs`, `node:path`, `node:url`, `node:zlib`).
- **QA / Site Build Dev Dependencies (Not Shipped in `dist/`):**
  - **Playwright** (`playwright`, `^1.66.0`) — Apache License 2.0 (`https://github.com/microsoft/playwright/blob/main/LICENSE`). Used exclusively as a dev dependency by `scripts/qa-render.mjs`, `scripts/qa-site.mjs`, and `scripts/site.mjs` (OG image generation) for headless Chromium QA. Not included in `dist/` or any production bundle.
  - **marked** (`marked`, `^18.4.1`) — MIT License (`https://github.com/markedjs/marked/blob/master/LICENSE.md`). Used exclusively as a build-time static site generator dependency by `scripts/site.mjs` to render Markdown documentation and blog posts to HTML. Not included in `dist/` or shipped at runtime.

## Code & Asset Provenance

- Stylesheets (`src/css/`), JavaScript modules (`src/js/`), and demo pages (`pages/`) use `wk-` prefixed identifiers maintained by the Wakuframe project.

## Icon Sprite (`src/js/icons.js`)

- The 34 geometric 24×24 SVG `<symbol>` icons injected by `Wakuframe.initIcons()` (`#wk-icon-*`) are project-owned geometric artwork authored for Wakuframe.

## Typography

- Default font stacks (`--wk-font-sans` and `--wk-font-mono` in `src/css/tokens-core.css`) reference local operating system fonts (`system-ui`, `-apple-system`, `"Segoe UI"`, `Roboto`, `ui-monospace`, etc.). No font files are bundled in `dist/`.
- **Optional On-Demand Webfont Presets (`data-wk-font`, loaded from Google Fonts only when explicitly selected unless `<html data-wk-font-load="off">` is set):**
  - **Space Grotesk** — SIL Open Font License 1.1 (`https://github.com/floriankarsten/space-grotesk/blob/master/OFL.txt`)
  - **Plus Jakarta Sans** — SIL Open Font License 1.1 (`https://github.com/tokotype/PlusJakartaSans/blob/master/OFL.txt`)
  - **Outfit** — SIL Open Font License 1.1 (`https://github.com/Outfitio/Outfit-Fonts/blob/main/OFL.txt`)
  - **Bricolage Grotesque** — SIL Open Font License 1.1 (`https://github.com/ateliertriay/bricolage/blob/main/OFL.txt`)
  - **IBM Plex Sans** — SIL Open Font License 1.1 (`https://github.com/IBM/plex/blob/master/LICENSE.txt`)
  - **JetBrains Mono** — SIL Open Font License 1.1 (`https://github.com/JetBrains/JetBrainsMono/blob/master/OFL.txt`)
