# Third-Party Notices

Wakuframe is an original, clean-room UI kit authored from scratch.

## Dependencies

- **Runtime Dependencies:** None (`0`).
- **Build & QA Dependencies:** None (`0`). `scripts/build.mjs` and `scripts/qa.mjs` use only Node.js built-in standard library modules (`node:fs`, `node:path`, `node:url`, `node:vm`).

## Clean-Room Code & Design Origin

- No CSS, JavaScript, HTML markup, class names, or SVG paths were copied, pasted, or adapted from Tabler, Brutopia, Bootstrap, Tailwind, Heroicons, Lucide, or any other external UI kit or icon pack.
- All stylesheets (`src/css/`), JavaScript modules (`src/js/`), and demo pages (`pages/`) use original `wk-` prefixed identifiers and are owned by the Wakuframe project.

## Icon Sprite (`src/js/icons.js`)

- The 34 geometric 24×24 SVG `<symbol>` icons injected by `Wakuframe.initIcons()` (`#wk-icon-*`) are original, project-owned geometric artwork authored specifically for Wakuframe.

## Typography

- Font stacks (`--wk-font-sans` and `--wk-font-mono` in `src/css/tokens.css`) reference local operating system fonts (`system-ui`, `-apple-system`, `"Segoe UI"`, `Roboto`, `ui-monospace`, etc.). No external font files or third-party font CDNs are bundled or requested.
