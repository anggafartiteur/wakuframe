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

- Font stacks (`--wk-font-sans` and `--wk-font-mono` in `src/css/tokens.css`) reference local operating system fonts (`system-ui`, `-apple-system`, `"Segoe UI"`, `Roboto`, `ui-monospace`, etc.). No external font files or third-party font CDNs are bundled or requested.
