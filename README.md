# Wakuframe

**Wakuframe** (`v0.6.2`) is a clean-room, zero-dependency **neo-brutalist admin UI kit** built with plain semantic HTML, `@layer`-ordered CSS custom properties, and progressive IIFE/ESM JavaScript. It works directly over `file://`, behind PHP/Python/Ruby/Go/Java/.NET backends, or inside modern bundlers like Vite.

- **Crisp Neo-Brutalist Visuals & Dual-Mode Palettes:** `2px`/`3px` ink borders, `0px` corners, hard-offset shadows, JSON-driven 11-step OKLCH color scales + `scripts/palette.mjs` custom palette builder, and three Light/Dark/System palettes (`Pop Classic`, `Candy Pastel`, `Acid Mono`) plus legacy `default`, `dark`, and `mint` themes verified for `>= 4.5:1` WCAG AA contrast.
- **Cross-Browser, RTL & Real-Stack Verified:** Automated CI verifies Chromium, Firefox, and WebKit (`320px`–`1440px`, `375px` touch, and `dir="rtl"` logical layout) plus real **Laravel**, **Vite**, **Django**, and **Static** stacks (`tests/stacks/`). Checked on real phones (`Samsung Galaxy Flip 5` and `iPhone 17 Pro`) and worked; broader device coverage remains unverified ([docs/REAL-DEVICE-CHECKLIST.md](docs/REAL-DEVICE-CHECKLIST.md)).
- **Tiny Payload & Modular Production Path:** Full bundle `dist/wakuframe.min.css` (`13.95 KB` gzip) and `dist/wakuframe.min.js` (`7.99 KB` gzip) work immediately to get started, while production apps can load `wakuframe-core.min.{css,js}` (`5.76 KB` CSS / `2.78 KB` JS gzip) plus only needed files from `dist/components/*`, `dist/colors/*`, and `dist/themes/*` (enforced per file in [budgets.json](budgets.json)).
- **Expandable Without Core Edits:** `@layer` cascade, two-tier `--wk-raw-*` / `--wk-*` tokens, `Wakuframe.register()` plugin API, subtree `init(root)`/`destroy(root)` for htmx/Turbo/Livewire/SPAs, and `wk:*` custom events.

---

## Quick Start (Top 3 Ecosystems)

### 1. Plain HTML (`file://` or Any Static Host)

Copy `dist/wakuframe.min.css` and `dist/wakuframe.min.js`:

```html
<!DOCTYPE html>
<html lang="en" data-wk-theme="default">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="wk-page-title" content="Dashboard">
  <title>Dashboard — Wakuframe</title>
  <link rel="stylesheet" href="dist/wakuframe.min.css">
</head>
<body>
  <div class="wk-shell">
    <!-- .wk-sidebar + .wk-sidebar-backdrop + .wk-main (.wk-topbar, .wk-content, .wk-footer) -->
  </div>
  <script src="dist/wakuframe.min.js"></script>
</body>
</html>
```

See [integrations/plain-html/index.html](integrations/plain-html/index.html) or open [pages/showcase.html](pages/showcase.html) directly in a browser.

### 2. jsDelivr CDN (GitHub Release Tag)

Load the latest published release bundle (`v0.6.2`) directly from GitHub via jsDelivr:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.2/dist/wakuframe.min.css">
<script src="https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v0.6.2/dist/wakuframe.min.js" defer></script>
```

See [integrations/cdn/README.md](integrations/cdn/README.md) for theme overrides and Subresource Integrity (`sha384`) instructions. *(Note: `v0.6.2` is the latest published GitHub Release tag; npm and Packagist registry packages are coming soon and not yet published. You can download the `v0.6.2` release archive from [GitHub Releases](https://github.com/anggafartiteur/wakuframe/releases/tag/v0.6.2).)*

### 3. PHP / Laravel / CodeIgniter

Download `dist/` from [GitHub Releases](https://github.com/anggafartiteur/wakuframe/releases/tag/v0.6.2) (latest published tag `v0.6.2`) and copy it to `public/vendor/wakuframe/` (a local Composer path starter is also in [integrations/php/](integrations/php/README.md); Packagist release coming soon):

```php
<?php
// layout.php
$pageTitle = htmlspecialchars($pageTitle ?? 'Dashboard', ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html>
<html lang="en" data-wk-theme="default">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="wk-page-title" content="<?= $pageTitle ?>">
  <title><?= $pageTitle ?> — Wakuframe</title>
  <link rel="stylesheet" href="/vendor/wakuframe/wakuframe.min.css">
</head>
<body>
  <div class="wk-shell">
    <?= $content ?? '' ?>
  </div>
  <script src="/vendor/wakuframe/wakuframe.min.js" defer></script>
</body>
</html>
```

Includes ready-to-use Blade components (`wk-card`, `wk-alert`, `wk-modal`) and CodeIgniter 3/4 helpers in [integrations/php/](integrations/php/README.md).

---

## Customization & Renaming

- **Change Palette, Mode & Primary/Secondary Hues:** Load `dist/themes/palettes.min.css`, optional `<head>` early boot script `dist/components/theme-init.min.js`, and runtime `dist/components/theme.min.js` (`data-wk-palette="pop|candy|acid"`, `data-wk-mode="light|dark|system"`, `data-wk-primary`, `data-wk-secondary`, or `Wakuframe.theme.set({...})`), or keep legacy `themes/dark.min.css` / `themes/mint.min.css` (`data-wk-theme`). See [site/content/docs/05a-colors.md](site/content/docs/05a-colors.md) and [docs/EXTENDING.md](docs/EXTENDING.md).
- **Rename Product in One Place:** Edit `wakuframe.config.json` (`brandName`, `brandShort`, `tagline`, `version`, `copyrightYear`) and run `node scripts/build.mjs`.
- **Add Components Without Editing Core:** Follow [docs/EXTENDING.md](docs/EXTENDING.md) and inspect the working example in [extensions/callout/](extensions/callout/callout.js).

## Build & QA Commands

```sh
node scripts/build.mjs        # Rebuild dist/ bundles, ESM, .d.ts, themes, and print gzip sizes
node scripts/qa.mjs           # Static token, contrast, HTML, JS, and budget checks
node scripts/qa.mjs --render  # Full QA including Playwright Chromium (320–1440px + 375px touch)
```

## Documentation Index

- **[Installation Matrix (All Tiers & Stacks)](docs/INSTALLATION.md)** — Decision table for Plain HTML, CDN, npm, Node frameworks, PHP, Python, Rails, Go, Java, .NET, Elixir, Hugo/Jekyll, and verification status.
- **[Extending Wakuframe](docs/EXTENDING.md)** — CSS `@layer` cascade, two-tier tokens, creating themes, registering JS plugins, and SemVer stability policy.
- **[Release Checklist](docs/RELEASE-CHECKLIST.md)** — Pre-publish registry checks, dry-run commands, SRI hashing, and 2FA hygiene.
- **[Changelog](CHANGELOG.md)** · **[Architectural Decisions](DECISIONS.md)** · **[Known Issues](KNOWN-ISSUES.md)** · **[Third-Party Notices](THIRD-PARTY-NOTICES.md)** · **[License (MIT)](LICENSE)**
