# Testing Wakuframe

Wakuframe uses fast local Tier 0/Tier 1 checks for everyday work and a full three-engine browser matrix in GitHub Actions CI.

## Testing Tiers

| Tier | Scope | Command | Where it runs |
| :--- | :--- | :--- | :--- |
| **Tier 0** | Build `dist/`, token & contrast audit, HTML/ARIA/lifecycle checks, static site & avoided-terms audit (no browser) | `node scripts/build.mjs && node scripts/qa.mjs && node scripts/qa-site.mjs --tier0` | Locally before every commit + CI `fast` job |
| **Tier 1 (Local)** | Chromium only, widths `375, 768, 1280`, touched pages only (`--pages=...`) | `node scripts/qa-site.mjs --tier1 --engines=chromium --pages=index.html,demo/index.html` | Locally before opening a PR |
| **Full Matrix (CI)** | `chromium`, `firefox`, and `webkit` across `320, 375, 414, 768, 1024, 1440` px for all kit pages (`pages/*.html`), touch suites (`375px`), and all site pages | `node scripts/qa-render.mjs --engines=<engine> --trace` and `node scripts/qa-site.mjs --tier1 --engines=<engine> --widths=320,375,414,768,1024,1440 --trace` | GitHub Actions `browsers` matrix on PRs to `main` and tags |

## Running Locally

### 1. Tier 0 (Every Commit, No Browser)

```sh
node scripts/build.mjs
node scripts/qa.mjs
node scripts/qa-site.mjs --tier0
```

### 2. Local Tier 1 (Chromium Fast Check)

Render specific kit pages (`pages/*.html`):

```sh
node scripts/qa-render.mjs --engines=chromium --widths=375,768,1280 --pages=dashboard.html,showcase.html
```

Render specific public site pages (`--tier1` defaults to `375, 768, 1280` and `chromium`):

```sh
node scripts/qa-site.mjs --tier1 --pages=index.html,id/index.html,demo/index.html
```

### 3. Single Engine or Subset on Demand

Pass `--engines` with any comma-separated combination of `chromium`, `firefox`, and `webkit`:

```sh
# Run Firefox only for kit demo pages
npx playwright install firefox
node scripts/qa-render.mjs --engines=firefox --trace

# Run WebKit only for site pages
npx playwright install webkit
node scripts/qa-site.mjs --tier1 --engines=webkit --pages=index.html,demo/index.html --trace

# Run all three engines locally
node scripts/qa-render.mjs --engines=chromium,firefox,webkit
```

Supported CLI flags:
- `scripts/qa-render.mjs`: `--engines=chromium,firefox,webkit`, `--all-browsers`, `--widths=320,375,...`, `--pages=dashboard.html,...`, `--trace`
- `scripts/qa-site.mjs`: `--tier0`, `--tier1`, `--engines=chromium,firefox,webkit`, `--widths=...`, `--pages=...`, `--trace`

## What CI Runs (`.github/workflows/ci.yml`)

- **`fast` job (every push and PR):** Installs pinned dependencies (`npm ci`), rebuilds `dist/`, runs `scripts/qa.mjs`, and runs `scripts/qa-site.mjs --tier0`.
- **`browsers` job (PRs to `main` and `refs/tags/*`):** Matrix over `chromium`, `firefox`, and `webkit` (`fail-fast: false`). Installs the engine via `npx playwright install --with-deps <engine>` (cached by OS + pinned Playwright version), runs both `scripts/qa-render.mjs` and `scripts/qa-site.mjs` across `320, 375, 414, 768, 1024, 1440` px plus `375px` touch emulation, and checks for zero console/page errors, zero failed asset requests, zero horizontal overflow, working controls, and valid mobile tap/input sizing.

## Reading a CI Failure

1. Open the failed `browsers (<engine>)` job in GitHub Actions and read the per-engine summary table at the end of stdout (`[FAIL] <engine> ...`).
2. Scroll up to **Upload failure screenshots, traces, and HTML reports** or open the workflow summary artifacts section to download `qa-failure-<engine>` (retained for 7 days).
3. Inside the artifact archive:
   - `qa/reports/render-<engine>.html` and `qa/reports/site-<engine>.html` list every check, pass/fail status, duration, and screenshot/trace path.
   - `qa/screenshots/` and `qa/site-screenshots/<engine>/` show the exact rendered viewport PNG where the failure happened.
   - `qa/traces/*.zip` can be inspected locally with Playwright Trace Viewer:
     ```sh
     npx playwright show-trace qa/traces/render-webkit-showcase-375px.zip
     ```
