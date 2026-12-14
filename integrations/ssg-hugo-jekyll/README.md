# Wakuframe for Static Site Generators (Hugo & Jekyll)

Static asset and base layout templates for **Wakuframe v0.2.0** in **Hugo** and **Jekyll** documentation consoles, internal portals, and static admin dashboards.

> **Environment Note:** Hugo and Jekyll CLI builds were **not** executed in this build environment. Verify `hugo server` and `bundle exec jekyll serve` in your target SSG toolchain.

---

## 1. Hugo Setup

1. Copy `dist/` into your Hugo site's `static/wakuframe/` directory:
   ```sh
   mkdir -p static/wakuframe
   cp -r dist/* static/wakuframe/
   ```
2. Copy [`hugo/layouts/_default/baseof.html`](hugo/layouts/_default/baseof.html) into `layouts/_default/baseof.html`.
3. Optionally configure `hugo.toml` / `config.toml`:
   ```toml
   [params]
     wkTheme = "default" # "default", "dark", or "mint"

   [[menu.main]]
     name = "Overview"
     url = "/"
     weight = 10
   ```
4. Build or preview with `hugo server`.

---

## 2. Jekyll Setup

1. Copy `dist/` into your Jekyll site's `assets/wakuframe/` directory:
   ```sh
   mkdir -p assets/wakuframe
   cp -r dist/* assets/wakuframe/
   ```
2. Copy [`jekyll/_layouts/default.html`](jekyll/_layouts/default.html) into `_layouts/default.html`.
3. Optionally configure `_config.yml`:
   ```yaml
   title: Wakuframe Docs
   wk_theme: default # "default", "dark", or "mint"
   wk_nav:
     - title: Overview
       url: /
     - title: Guides
       url: /guides/
   ```
4. Build or preview with `bundle exec jekyll serve`.
