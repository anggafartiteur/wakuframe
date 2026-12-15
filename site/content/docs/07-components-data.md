---
title: Data Display
description: Live previews, copyable HTML, variants, and accessibility notes for cards, stat cards, tables, badges, avatars, pagination, breadcrumbs, progress bars, empty states, and charts.
group: Components
order: 7
slug: components-data
---

## Card

Cards (`.wk-card`) support `.wk-card--flat` (no offset shadow) and `.wk-card--accent` (primary-soft body with double-thick left border), composed from `.wk-card-header`, `.wk-card-body`, and `.wk-card-footer`.

```html preview
<div class="wk-grid wk-grid-cols-3 wk-gap-4">
  <article class="wk-card">
    <header class="wk-card-header">
      <h3 class="wk-card-title">Standard Card</h3>
      <span class="wk-badge wk-badge--neutral">Default</span>
    </header>
    <div class="wk-card-body">
      <p>Neo-brutalist surface with 3px border and hard offset shadow.</p>
    </div>
    <footer class="wk-card-footer">
      <span class="wk-text-xs wk-font-mono wk-text-muted">Updated 4m ago</span>
      <button type="button" class="wk-table-action-btn wk-table-action-btn--primary">Open</button>
    </footer>
  </article>

  <article class="wk-card wk-card--flat">
    <header class="wk-card-header">
      <h3 class="wk-card-title">Flat Card</h3>
      <span class="wk-badge wk-badge--outline">.wk-card--flat</span>
    </header>
    <div class="wk-card-body">
      <p>Omits the drop shadow for nested panels and dense layouts.</p>
    </div>
  </article>

  <article class="wk-card wk-card--accent">
    <header class="wk-card-header">
      <h3 class="wk-card-title">Accent Card</h3>
      <span class="wk-badge wk-badge--outline">.wk-card--accent</span>
    </header>
    <div class="wk-card-body">
      <p>Highlights priority notices with primary-soft background framing.</p>
    </div>
  </article>
</div>
```

## Stat Card

`.wk-stat-card` displays KPI metrics with tabular numerals (`.wk-stat-value`), an optional icon badge (`.wk-stat-icon`), and directional trend badges (`.wk-stat-delta--up`, `.wk-stat-delta--down`).

```html preview
<div class="wk-grid wk-grid-cols-2 wk-gap-4">
  <article class="wk-stat-card">
    <div class="wk-stat-header">
      <span class="wk-stat-label">Active Operators</span>
      <span class="wk-stat-icon" aria-hidden="true">
        <svg class="wk-icon"><use href="#wk-icon-user"></use></svg>
      </span>
    </div>
    <div class="wk-stat-value">1,482</div>
    <div class="wk-stat-footer">
      <span class="wk-stat-delta wk-stat-delta--up">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-arrow-up"></use></svg>
        +6.8%
      </span>
      <span class="wk-text-xs wk-font-mono wk-text-muted">vs last 30d</span>
    </div>
  </article>

  <article class="wk-stat-card">
    <div class="wk-stat-header">
      <span class="wk-stat-label">Error Rate</span>
      <span class="wk-stat-icon" aria-hidden="true">
        <svg class="wk-icon"><use href="#wk-icon-alert-triangle"></use></svg>
      </span>
    </div>
    <div class="wk-stat-value">0.12%</div>
    <div class="wk-stat-footer">
      <span class="wk-stat-delta wk-stat-delta--down">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-arrow-down"></use></svg>
        -0.04%
      </span>
      <span class="wk-text-xs wk-font-mono wk-text-muted">p99 window</span>
    </div>
  </article>
</div>
```

## Table

Wakuframe supports two responsive table patterns:

1. **Horizontal Scroll Wrapper (`.wk-table-wrap`):** Wraps `.wk-table` so wide multi-column tables scroll horizontally inside `.wk-table-wrap` without overflowing the page.
2. **Mobile Stacked Cards (`.wk-table--stack`):** Below `768px`, visually hides `<thead>` and renders each `<tr>` as a stacked card using `td[data-label]::before` for column headings.

### Scrollable Table (`.wk-table-wrap`)

```html preview
<div class="wk-table-wrap">
  <table class="wk-table wk-table--striped wk-table--hover">
    <thead>
      <tr>
        <th scope="col">
          <button type="button" class="wk-table-sort wk-table-sort--active">
            <span>Cluster</span>
            <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-arrow-up-down"></use></svg>
          </button>
        </th>
        <th scope="col">Status</th>
        <th scope="col" class="wk-table-cell-numeric">Requests/m</th>
        <th scope="col">Actions</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="wk-font-mono wk-text-xs">prod-tokyo-01</td>
        <td><span class="wk-badge wk-badge--success">Healthy</span></td>
        <td class="wk-table-cell-numeric">12,480</td>
        <td>
          <div class="wk-table-actions">
            <button type="button" class="wk-table-action-btn" aria-label="View prod-tokyo-01">
              <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-eye"></use></svg>
            </button>
            <button type="button" class="wk-table-action-btn wk-table-action-btn--danger" aria-label="Delete prod-tokyo-01">
              <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-trash"></use></svg>
            </button>
          </div>
        </td>
      </tr>
      <tr>
        <td class="wk-font-mono wk-text-xs">staging-eu-02</td>
        <td><span class="wk-badge wk-badge--warning">Degraded</span></td>
        <td class="wk-table-cell-numeric">4,195</td>
        <td>
          <div class="wk-table-actions">
            <button type="button" class="wk-table-action-btn" aria-label="View staging-eu-02">
              <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-eye"></use></svg>
            </button>
            <button type="button" class="wk-table-action-btn wk-table-action-btn--danger" aria-label="Delete staging-eu-02">
              <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-trash"></use></svg>
            </button>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

### Stacked Mobile Table (`.wk-table--stack`)

Resize below `768px` to see each row transform into a labeled card:

```html preview
<div class="wk-table-wrap">
  <table class="wk-table wk-table--striped wk-table--stack">
    <thead>
      <tr>
        <th scope="col">Operator</th>
        <th scope="col">Role</th>
        <th scope="col">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td data-label="Operator">Aiko Kobayashi</td>
        <td data-label="Role" class="wk-font-mono wk-text-xs">Maintainer</td>
        <td data-label="Status"><span class="wk-badge wk-badge--success">Verified</span></td>
      </tr>
      <tr>
        <td data-label="Operator">Mateo Rojas</td>
        <td data-label="Role" class="wk-font-mono wk-text-xs">Reviewer</td>
        <td data-label="Status"><span class="wk-badge wk-badge--info">Active</span></td>
      </tr>
    </tbody>
  </table>
</div>
```

## Badge

`.wk-badge` provides eight semantic variants (`.wk-badge--primary`, `--accent`, `--success`, `--warning`, `--danger`, `--info`, `--neutral`, `--outline`) and accepts inline `.wk-icon` glyphs.

```html preview
<div class="wk-flex wk-flex-wrap wk-items-center wk-gap-3">
  <span class="wk-badge wk-badge--primary">Primary</span>
  <span class="wk-badge wk-badge--accent">Accent</span>
  <span class="wk-badge wk-badge--success">Success</span>
  <span class="wk-badge wk-badge--warning">Warning</span>
  <span class="wk-badge wk-badge--danger">Danger</span>
  <span class="wk-badge wk-badge--info">Info</span>
  <span class="wk-badge wk-badge--neutral">Neutral</span>
  <span class="wk-badge wk-badge--outline">Outline</span>
  <span class="wk-badge wk-badge--success">
    <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-check-circle"></use></svg>
    <span>Verified</span>
  </span>
</div>
```

## Avatar

`.wk-avatar` supports sizes (`--sm` 32px, `--md` 40px, `--lg` 56px), tones (`--primary`, `--accent`, `--subtle`), `<img>` portraits, and overlapping `.wk-avatar-group` stacks.

```html preview
<div class="wk-flex wk-flex-wrap wk-items-center wk-gap-5">
  <span class="wk-avatar wk-avatar--sm wk-avatar--primary">SM</span>
  <span class="wk-avatar wk-avatar--md wk-avatar--accent">MD</span>
  <span class="wk-avatar wk-avatar--lg wk-avatar--subtle">LG</span>
  <span class="wk-avatar wk-avatar--md">
    <img src="../../assets/site/favicon.svg" alt="Wakuframe mark avatar" width="40" height="40">
  </span>
  <div class="wk-avatar-group" aria-label="Assigned operators">
    <span class="wk-avatar wk-avatar--md wk-avatar--primary">AK</span>
    <span class="wk-avatar wk-avatar--md wk-avatar--accent">MR</span>
    <span class="wk-avatar wk-avatar--md wk-avatar--subtle">+3</span>
  </div>
</div>
```

## Pagination

Wrap `.wk-pagination` in `<nav aria-label="...">` and mark the active page with `aria-current="page"` and `.wk-page-link--active`. Every `.wk-page-link` enforces `>= 44x44px` touch sizing.

```html preview
<nav aria-label="Pagination preview">
  <ul class="wk-pagination">
    <li class="wk-page-item">
      <span class="wk-page-link wk-page-link--disabled" aria-disabled="true" aria-label="Previous page">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-chevron-left"></use></svg>
      </span>
    </li>
    <li class="wk-page-item">
      <a href="#pagination" class="wk-page-link wk-page-link--active" aria-current="page">1</a>
    </li>
    <li class="wk-page-item">
      <a href="#pagination" class="wk-page-link">2</a>
    </li>
    <li class="wk-page-item">
      <a href="#pagination" class="wk-page-link">3</a>
    </li>
    <li class="wk-page-item">
      <a href="#pagination" class="wk-page-link" aria-label="Next page">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-chevron-right"></use></svg>
      </a>
    </li>
  </ul>
</nav>
```

## Breadcrumb

Use `.wk-breadcrumb` (slash separator) or `.wk-breadcrumb--chevron` (`>` separator) with `.wk-breadcrumb-current` and `aria-current="page"` on the current item.

```html preview
<div class="wk-flex wk-flex-col wk-gap-3">
  <nav class="wk-breadcrumb" aria-label="Slash breadcrumb">
    <ol>
      <li class="wk-breadcrumb-item">
        <a href="#card">
          <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-home"></use></svg>
          <span>Console</span>
        </a>
      </li>
      <li class="wk-breadcrumb-item"><a href="#table">Clusters</a></li>
      <li class="wk-breadcrumb-item"><span class="wk-breadcrumb-current" aria-current="page">Tokyo-01</span></li>
    </ol>
  </nav>

  <nav class="wk-breadcrumb wk-breadcrumb--chevron" aria-label="Chevron breadcrumb">
    <ol>
      <li class="wk-breadcrumb-item"><a href="#card">Workspace</a></li>
      <li class="wk-breadcrumb-item"><a href="#avatar">Operators</a></li>
      <li class="wk-breadcrumb-item"><span class="wk-breadcrumb-current" aria-current="page">Permissions</span></li>
    </ol>
  </nav>
</div>
```

## Progress Bar

`.wk-progress` supports `--sm` (12px), default (20px), and `--lg` (28px) tracks, plus semantic bar colors (`--primary`, `--accent`, `--success`, `--warning`, `--danger`, `--info`) and width classes (`--25`, `--40`, `--50`, `--65`, `--75`, `--90`, `--100`) requiring zero inline `style="width: ..."`. Always set `role="progressbar"` with `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`, and `aria-label`.

```html preview
<div class="wk-flex wk-flex-col wk-gap-3">
  <div class="wk-progress wk-progress--sm" role="progressbar" aria-label="Small progress 25%" aria-valuenow="25" aria-valuemin="0" aria-valuemax="100">
    <div class="wk-progress-bar wk-progress-bar--primary wk-progress-bar--25"></div>
  </div>
  <div class="wk-progress" role="progressbar" aria-label="Accent progress 50%" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100">
    <div class="wk-progress-bar wk-progress-bar--accent wk-progress-bar--50">50%</div>
  </div>
  <div class="wk-progress wk-progress--lg" role="progressbar" aria-label="Success progress 90%" aria-valuenow="90" aria-valuemin="0" aria-valuemax="100">
    <div class="wk-progress-bar wk-progress-bar--success wk-progress-bar--90">90%</div>
  </div>
</div>
```

## Empty State

`.wk-empty` pairs a dashed thick border with `.wk-empty-icon`, `.wk-empty-title`, `.wk-empty-desc`, and `.wk-empty-actions`.

```html preview
<div class="wk-empty">
  <div class="wk-empty-icon" aria-hidden="true">
    <svg class="wk-icon"><use href="#wk-icon-folder"></use></svg>
  </div>
  <h3 class="wk-empty-title">No Snapshots Archived</h3>
  <p class="wk-empty-desc">Create an automated backup schedule or upload an initial snapshot bundle.</p>
  <div class="wk-empty-actions">
    <button type="button" class="wk-btn wk-btn--primary">
      <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-plus"></use></svg>
      <span>Create Snapshot</span>
    </button>
    <button type="button" class="wk-btn wk-btn--secondary">Import JSON</button>
  </div>
</div>
```

## Chart Placeholder

`.wk-chart-placeholder` renders a pure-CSS gridlined bar chart with `.wk-chart-bar--h-{30,45,55,60,75,80,90}` height utilities and `.wk-chart-axis` labels. Wrap inside `<figure aria-label="...">` with a `.wk-sr-only` `<figcaption>` describing the chart data for screen readers.

```html preview
<figure class="wk-chart-placeholder" aria-label="Weekly build volume bar chart">
  <div class="wk-chart-header">
    <span class="wk-chart-label">Weekly Build Volume</span>
    <span class="wk-badge wk-badge--primary">7-Day Window</span>
  </div>
  <div class="wk-chart-bars" aria-hidden="true">
    <div class="wk-chart-bar wk-chart-bar--h-30"></div>
    <div class="wk-chart-bar wk-chart-bar--h-45"></div>
    <div class="wk-chart-bar wk-chart-bar--h-60 wk-chart-bar--info"></div>
    <div class="wk-chart-bar wk-chart-bar--h-75"></div>
    <div class="wk-chart-bar wk-chart-bar--h-90 wk-chart-bar--accent"></div>
    <div class="wk-chart-bar wk-chart-bar--h-55"></div>
    <div class="wk-chart-bar wk-chart-bar--h-80 wk-chart-bar--info"></div>
  </div>
  <div class="wk-chart-axis" aria-hidden="true">
    <span>MON</span>
    <span>TUE</span>
    <span>WED</span>
    <span>THU</span>
    <span>FRI</span>
    <span>SAT</span>
    <span>SUN</span>
  </div>
  <figcaption class="wk-sr-only">Daily build volume from Monday to Sunday.</figcaption>
</figure>
```
