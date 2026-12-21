---
title: Layout Shell
description: Responsive app shell, collapsible sidebar, sticky topbar, page header, footer, mobile bottom nav, and auth shell.
group: Foundations
order: 4
slug: layout
---

## App Shell Architecture

Wakuframe provides a two-column admin layout via `.wk-shell` (`display: flex; min-height: 100vh`) wrapping:

1. `.wk-sidebar` — sticky `260px` navigation rail on `>= 960px` viewports; off-canvas drawer on `< 960px` viewports.
2. `.wk-sidebar-backdrop` — mobile drawer scrim (`data-wk-sidebar-backdrop`).
3. `.wk-main` — flexible content column containing `.wk-topbar`, `<main class="wk-content">`, and `.wk-footer`.

### Minimal `.wk-shell` Structure

```html
<div class="wk-shell">
  <aside class="wk-sidebar" id="wk-sidebar" aria-label="Primary navigation">
    <div class="wk-sidebar-brand">
      <a href="dashboard.html" class="wk-brand-link">
        <span class="wk-brand-mark" data-wk-brand-short>WK</span>
        <span class="wk-brand-text">
          <strong class="wk-brand-name" data-wk-brand>Wakuframe</strong>
          <span class="wk-brand-version">v<span data-wk-version>0.4.0</span></span>
        </span>
      </a>
      <button type="button" class="wk-sidebar-close" data-wk-sidebar-close aria-label="Close navigation">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
      </button>
    </div>

    <nav class="wk-sidebar-nav" aria-label="Sidebar navigation">
      <div class="wk-nav-group">
        <span class="wk-nav-label">Workspace</span>
        <ul class="wk-nav-list">
          <li>
            <a href="dashboard.html" class="wk-nav-link wk-nav-link--active" aria-current="page">
              <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-dashboard"></use></svg>
              <span class="wk-nav-text">Dashboard</span>
            </a>
          </li>
        </ul>
      </div>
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
        <div class="wk-topbar-search" role="search">
          <label for="wk-topbar-search-input" class="wk-sr-only">Search</label>
          <svg class="wk-icon wk-topbar-search-icon" aria-hidden="true"><use href="#wk-icon-search"></use></svg>
          <input id="wk-topbar-search-input" type="search" class="wk-topbar-search-input" placeholder="Search...">
        </div>
      </div>

      <div class="wk-topbar-actions">
        <button type="button" class="wk-topbar-icon-btn" aria-label="Notifications">
          <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-bell"></use></svg>
        </button>
      </div>
    </header>

    <main class="wk-content">
      <!-- Page header and cards -->
    </main>

    <footer class="wk-footer">
      <div class="wk-footer-inner">
        <span>&copy; <span data-wk-year>2026</span> <strong data-wk-brand>Wakuframe</strong></span>
        <span class="wk-font-mono wk-text-xs">v<span data-wk-version>0.4.0</span></span>
      </div>
    </footer>
  </div>
</div>
```

## Sidebar Behavior (`960px` Breakpoint)

`Wakuframe.initSidebar()` manages both desktop and mobile modes automatically:

- **Desktop (`>= 960px`):** `.wk-sidebar` is sticky (`--wk-sidebar-width: 260px`). Clicking `[data-wk-sidebar-collapse]` toggles `.wk-shell--collapsed` (`--wk-sidebar-collapsed-width: 72px`) and persists preference under `'wk-sidebar-collapsed'` in `localStorage` inside a `try/catch` block so restricted `file://` contexts never throw.
- **Mobile (`< 960px`):** `.wk-sidebar` slides in as a fixed off-canvas drawer (`--wk-z-drawer`). Clicking `[data-wk-sidebar-toggle]` adds `.wk-sidebar--open`, `.wk-sidebar-backdrop--open`, and `.wk-body-locked`. Pressing `Escape`, tapping the backdrop, tapping `.wk-sidebar-close`, or tapping any `.wk-nav-link` closes the drawer and restores focus to the toggle button.

## Page Header & Content Container

Inside `<main class="wk-content">` (`max-width: var(--wk-container-max)`), place `.wk-page-header` at the top of the view:

```html preview
<div class="wk-page-header">
  <div class="wk-page-header-main">
    <nav aria-label="Breadcrumb">
      <ol class="wk-breadcrumb-list">
        <li><a href="#app-shell-architecture">Console</a></li>
        <li aria-current="page">Deployments</li>
      </ol>
    </nav>
    <h3 class="wk-page-title">Deployments</h3>
    <p class="wk-page-subtitle">Manage regional rollouts and service health.</p>
  </div>
  <div class="wk-page-actions">
    <a href="#app-shell-architecture" class="wk-page-action-link">
      <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-plus"></use></svg>
      <span>New Release</span>
    </a>
  </div>
</div>
```

## Mobile Bottom Navigation (`.wk-bottom-nav`)

For dashboards that benefit from persistent thumb-reach navigation on `< 960px` screens, add `.wk-bottom-nav` and apply `.wk-has-bottom-nav` to `.wk-content` (or `.wk-main`) so bottom padding clears the fixed bar with `env(safe-area-inset-bottom)`. Use `.wk-bottom-nav--preview` to render it inline:

```html preview
<nav class="wk-bottom-nav wk-bottom-nav--preview" aria-label="Mobile bottom navigation preview">
  <ul class="wk-bottom-nav-list">
    <li>
      <a href="#app-shell-architecture" class="wk-bottom-nav-item wk-bottom-nav-item--active" aria-current="page">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-dashboard"></use></svg>
        <span>Home</span>
      </a>
    </li>
    <li>
      <a href="#sidebar-behavior-960px-breakpoint" class="wk-bottom-nav-item">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-list"></use></svg>
        <span>Orders</span>
      </a>
    </li>
    <li>
      <a href="#page-header-content-container" class="wk-bottom-nav-item">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-form"></use></svg>
        <span>Forms</span>
      </a>
    </li>
    <li>
      <a href="#standalone-auth-error-shell-wk-auth-shell" class="wk-bottom-nav-item">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-settings"></use></svg>
        <span>Settings</span>
      </a>
    </li>
  </ul>
</nav>
```

## Standalone Auth & Error Shell (`.wk-auth-shell`)

Login, password reset, and standalone error screens omit the sidebar and topbar by centering a `.wk-auth-card` inside `.wk-auth-shell`:

```html
<main class="wk-auth-shell">
  <div class="wk-auth-card">
    <div class="wk-flex wk-items-center wk-gap-3 wk-mb-5">
      <span class="wk-brand-mark" data-wk-brand-short>WK</span>
      <div>
        <strong class="wk-brand-name" data-wk-brand>Wakuframe</strong>
        <p class="wk-text-xs wk-font-mono wk-text-muted wk-mb-0" data-wk-tagline>Neo-Brutalist Admin UI Kit</p>
      </div>
    </div>
    <h1>Sign in</h1>
    <!-- .wk-form fields -->
  </div>
</main>
```

See live full-page examples in [pages/dashboard.html]({{root}}pages/dashboard.html), [pages/login.html]({{root}}pages/login.html), and [pages/404.html]({{root}}pages/404.html).

## Right-to-Left (RTL) Support

All core Wakuframe stylesheets (`src/css/`, `src/css/components/`, `extensions/`, and `site/css/`) use CSS logical properties (`margin-inline-start/end`, `padding-inline`, `inset-inline`, `border-inline`, `text-align: start/end`) instead of physical `left`/`right` declarations.

- **Enable RTL layout:** Add `dir="rtl"` to `<html>`:
  ```html
  <html lang="ar" dir="rtl">
  ```
  The sidebar rail, mobile off-canvas drawer, floating theme panel button, stacked mobile tables, dropdown alignment, switches, tabs keyboard arrows, and scroll-snap strips automatically mirror.
- **Mirror directional icons:** Add the `.wk-rtl-flip` utility class to horizontal navigation arrows or chevrons (`<svg class="wk-icon wk-rtl-flip">...</svg>`) so they flip cleanly when `[dir="rtl"]` is set.
- **Known limits:** Right-to-left readiness covers layout geometry and navigation mirroring; the public website is English-only, kit component labels stay English until translated kit strings arrive in `0.19.0`, and any third-party plugin library must be configured with its own RTL option if used.
