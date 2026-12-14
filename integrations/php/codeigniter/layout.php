<?php

$wkTitle = $title ?? 'Dashboard';
$wkTheme = $theme ?? 'default';
$wkBrand = $brand ?? 'Wakuframe';
$wkBrandShort = $brand_short ?? 'WK';
$wkBasePath = $assets_path ?? 'vendor/wakuframe';
$wkContent = $content ?? '';

$esc = static function (string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};
?>
<!DOCTYPE html>
<html lang="en" data-wk-theme="<?= $esc($wkTheme) ?>">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="wk-page-title" content="<?= $esc($wkTitle) ?>">
  <title><?= $esc($wkTitle) ?> — <?= $esc($wkBrand) ?></title>
  <?= wk_css_tags($wkTheme, true, $wkBasePath) ?>
</head>
<body>
  <div class="wk-shell">
    <aside class="wk-sidebar" id="wk-sidebar" aria-label="Primary navigation">
      <div class="wk-sidebar-brand">
        <a href="<?= function_exists('site_url') ? $esc((string) site_url('/')) : '/' ?>" class="wk-brand-link">
          <span class="wk-brand-mark" data-wk-brand-short><?= $esc($wkBrandShort) ?></span>
          <span class="wk-brand-text">
            <strong class="wk-brand-name" data-wk-brand><?= $esc($wkBrand) ?></strong>
            <span class="wk-brand-version">v<span data-wk-version>0.2.0</span></span>
          </span>
        </a>
        <button type="button" class="wk-sidebar-close" data-wk-sidebar-close aria-label="Close navigation">
          <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
        </button>
      </div>

      <nav class="wk-sidebar-nav" aria-label="Sidebar navigation">
        <?= $sidebar ?? '' ?>
      </nav>
    </aside>

    <div class="wk-sidebar-backdrop" data-wk-sidebar-backdrop aria-hidden="true"></div>

    <div class="wk-main">
      <header class="wk-topbar">
        <div class="wk-topbar-left">
          <button type="button" class="wk-topbar-menu-btn" data-wk-sidebar-toggle aria-controls="wk-sidebar" aria-expanded="false" aria-label="Open navigation">
            <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-menu"></use></svg>
          </button>
          <button type="button" class="wk-topbar-collapse-btn" data-wk-sidebar-collapse aria-controls="wk-sidebar" aria-expanded="true" aria-label="Toggle sidebar">
            <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-chevron-left"></use></svg>
          </button>
        </div>

        <div class="wk-topbar-actions">
          <?= $topbar_actions ?? '' ?>
        </div>
      </header>

      <main class="wk-content">
        <div class="wk-page-header">
          <div class="wk-page-header-main">
            <h1 class="wk-page-title"><?= $esc($wkTitle) ?></h1>
            <?php if (!empty($subtitle)): ?>
              <p class="wk-page-subtitle"><?= $esc((string) $subtitle) ?></p>
            <?php endif; ?>
          </div>
        </div>

        <?= $wkContent ?>
      </main>

      <footer class="wk-footer">
        <div class="wk-footer-inner">
          <p class="wk-mb-0">&copy; <span data-wk-year><?= date('Y') ?></span> <strong data-wk-brand><?= $esc($wkBrand) ?></strong></p>
          <p class="wk-font-mono wk-text-xs wk-mb-0">v<span data-wk-version>0.2.0</span></p>
        </div>
      </footer>
    </div>
  </div>

  <?= wk_js_tag(true, true, $wkBasePath) ?>
</body>
</html>
