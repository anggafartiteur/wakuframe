# Wakuframe — PHP, Composer, Laravel & CodeIgniter

Server-rendered PHP applications pair naturally with Wakuframe's zero-build CSS/JS distribution.

## 1. Composer Installation (Local Path Repo — Packagist Coming Soon)

> **Coming soon:** `wakuframe/wakuframe-php` is not yet published on Packagist. Today, either copy `dist/` directly from the [GitHub Release](https://github.com/anggafartiteur/wakuframe/releases/tag/v0.5.0), or point Composer to `integrations/php/` as a local path repository in your `composer.json`.

## 2. Publish Static Assets

Copy Wakuframe's `dist/` files into your application's public web root using the included CLI:

```bash
vendor/bin/wakuframe-publish public/vendor/wakuframe
```

If `dist/` lives in `node_modules/wakuframe/dist` or a custom directory:

```bash
vendor/bin/wakuframe-publish public/vendor/wakuframe --source=node_modules/wakuframe/dist
```

## 3. Plain PHP Usage

```php
<?php
require __DIR__ . '/vendor/autoload.php';

use Wakuframe\Assets;

$wk = new Assets('/vendor/wakuframe', minified: true);
?>
<!DOCTYPE html>
<html lang="en" data-wk-theme="mint">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>Admin — Wakuframe</title>
  <?= $wk->cssTag('mint') ?>
</head>
<body>
  <div class="wk-shell">
    <main class="wk-main">
      <div class="wk-content">
        <article class="wk-card">
          <header class="wk-card-header">
            <h1 class="wk-card-title">PHP Dashboard</h1>
          </header>
          <div class="wk-card-body">
            <p class="wk-mb-0">Rendered cleanly with Wakuframe\Assets.</p>
          </div>
        </article>
      </div>
    </main>
  </div>
  <?= $wk->jsTag() ?>
</body>
</html>
```

## 4. Framework Guides

- Laravel (Blade layout + components, Vite or `public/vendor/wakuframe/`, Livewire/Inertia re-init): [laravel/README.md](laravel/README.md)
- CodeIgniter 3 & 4 (helper + layout template): [codeigniter/README.md](codeigniter/README.md)
