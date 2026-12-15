# Wakuframe Stack Smoke Tests

Real-project end-to-end smoke checks proving Wakuframe renders and initializes cleanly inside four distinct ecosystems without committing `vendor/`, `node_modules/`, or Python `venv/` artifacts.

## Covered Stacks (One per Ecosystem)

| Stack | Folder | Install Source | What Is Proven in Chromium (`375x812` & `1280x800`) |
| :--- | :--- | :--- | :--- |
| **Static (`v0.4.0` release zip)** | `tests/stacks/static/` | Downloads GitHub Release `v0.4.0` zip (verifies `dist/` layout) | Served over static HTTP and `file://`, shell/form/table pages, drawer, modal focus trap, dropdown, tabs, persisted theme switch, dynamic fragment re-init (`Wakuframe.init`) |
| **JavaScript (`Vite`)** | `tests/stacks/vite/` | `npm install github:anggafartiteur/wakuframe#v0.4.0` (`core.css` + components + `dark` theme + ESM) | `vite build` production bundle + `vite preview`, shell/form/table, drawer, modal, dropdown, tabs, persisted theme switch, dynamic `fetch` + `innerHTML` re-init |
| **PHP (`Laravel`)** | `tests/stacks/laravel/` | `composer create-project laravel/laravel` + `integrations/php/bin/wakuframe-publish` (`dist/` -> `public/vendor/wakuframe`) | Blade layout + shell/form/table routes on `artisan serve`, HTTP `200` assets, interactive components, persisted theme, dynamic fragment re-init |
| **Python (`Django`)** | `tests/stacks/django/` | `django` venv + `STATICFILES_DIRS` + `collectstatic` | `collectstatic` + Django template layout (`shell`, `form`, `table`), `--insecure` static serve, interactive components, persisted theme, dynamic `fetch` + `Wakuframe.init(slot)` |

> **Optional stretches skipped (`CodeIgniter 4`, `Next.js`):** Skipped in CI to keep each stack matrix job fast (target under `6` minutes); see [docs/INSTALLATION.md](../../docs/INSTALLATION.md) for current verification status.

## Running Locally

```sh
# From repository root
node tests/stacks/static/run.mjs
node tests/stacks/vite/run.mjs
node tests/stacks/django/run.mjs
node tests/stacks/laravel/run.mjs
```

Pass `--local-zip` to `static/run.mjs` only during offline testing before a release zip exists; CI tests against the real `v0.4.0` GitHub Release archive.
