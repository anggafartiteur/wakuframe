---
title: Forms & Buttons
description: Live previews, copyable HTML, variants, states, and accessibility notes for Wakuframe buttons and form controls.
group: Components
order: 6
slug: components-forms
---

## Buttons

Buttons use `.wk-btn` combined with a variant modifier (`.wk-btn--primary`, `.wk-btn--accent`, `.wk-btn--secondary`, `.wk-btn--success`, `.wk-btn--warning`, `.wk-btn--danger`, `.wk-btn--ghost`). Every button meets `--wk-touch-target` (`44px`) on mobile/coarse pointers.

### Button Variants

```html preview
<div class="wk-flex wk-flex-wrap wk-items-center wk-gap-3">
  <button type="button" class="wk-btn wk-btn--primary">Primary</button>
  <button type="button" class="wk-btn wk-btn--accent">Accent</button>
  <button type="button" class="wk-btn wk-btn--secondary">Secondary</button>
  <button type="button" class="wk-btn wk-btn--success">Success</button>
  <button type="button" class="wk-btn wk-btn--warning">Warning</button>
  <button type="button" class="wk-btn wk-btn--danger">Danger</button>
  <button type="button" class="wk-btn wk-btn--ghost">Ghost</button>
</div>
```

### Sizes, Icons & Disabled States

Use `.wk-btn--sm`, `.wk-btn--md`, `.wk-btn--lg`, and `.wk-btn--icon` for square icon-only actions. Always provide `aria-label` on icon-only buttons and `aria-hidden="true"` on decorative `<svg class="wk-icon">` icons.

```html preview
<div class="wk-flex wk-flex-col wk-gap-4">
  <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-3">
    <button type="button" class="wk-btn wk-btn--primary wk-btn--sm">Small</button>
    <button type="button" class="wk-btn wk-btn--primary wk-btn--md">Medium</button>
    <button type="button" class="wk-btn wk-btn--primary wk-btn--lg">Large</button>
    <button type="button" class="wk-btn wk-btn--primary">
      <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-plus"></use></svg>
      <span>Create Item</span>
    </button>
    <button type="button" class="wk-btn wk-btn--secondary wk-btn--icon" aria-label="Edit item">
      <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-edit"></use></svg>
    </button>
    <button type="button" class="wk-btn wk-btn--danger wk-btn--icon wk-btn--lg" aria-label="Delete item">
      <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-trash"></use></svg>
    </button>
  </div>

  <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-3">
    <button type="button" class="wk-btn wk-btn--primary" disabled>Disabled Primary</button>
    <button type="button" class="wk-btn wk-btn--secondary" disabled>Disabled Secondary</button>
    <button type="button" class="wk-btn wk-btn--ghost wk-btn--disabled" disabled>Disabled Ghost</button>
  </div>
</div>
```

### Button Group

Group related view controls inside `.wk-btn-group` with `role="group"` and an accessible `aria-label`.

```html preview
<div class="wk-btn-group" role="group" aria-label="View mode">
  <button type="button" class="wk-btn wk-btn--primary">
    <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-list"></use></svg>
    <span>List</span>
  </button>
  <button type="button" class="wk-btn wk-btn--secondary">
    <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-dashboard"></use></svg>
    <span>Grid</span>
  </button>
  <button type="button" class="wk-btn wk-btn--secondary">
    <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-filter"></use></svg>
    <span>Filter</span>
  </button>
</div>
```

## Text Inputs, Textareas & Selects

Wrap each label, control, and help message in `.wk-field`. Under `@media (max-width: 767px), (pointer: coarse)`, `.wk-input`, `.wk-textarea`, and `.wk-select` automatically render at `16px` (`var(--wk-text-base)`) and `>= 44px` height to prevent iOS Safari focus zoom.

```html preview
<form class="wk-form" action="#text-inputs-textareas-selects">
  <div class="wk-field">
    <label for="doc-input-name" class="wk-label wk-label--required">Workspace Name</label>
    <input id="doc-input-name" type="text" class="wk-input" placeholder="e.g. Wakuframe Ops" aria-describedby="doc-input-name-help">
    <span id="doc-input-name-help" class="wk-help">Shown in the top navigation bar for all operators.</span>
  </div>

  <div class="wk-field">
    <label for="doc-select-region" class="wk-label">Primary Region</label>
    <select id="doc-select-region" class="wk-select">
      <option value="ap-southeast-1">ap-southeast-1 (Singapore)</option>
      <option value="ap-northeast-1">ap-northeast-1 (Tokyo)</option>
      <option value="eu-central-1">eu-central-1 (Frankfurt)</option>
    </select>
  </div>

  <div class="wk-field">
    <label for="doc-textarea-notes" class="wk-label">Deployment Notes</label>
    <textarea id="doc-textarea-notes" class="wk-textarea" placeholder="Summarize configuration updates..."></textarea>
  </div>
</form>
```

## Input Groups

Combine prefixes, suffixes, or attached buttons using `.wk-input-group` and `.wk-input-addon`. Below `480px`, `.wk-input-group` wraps gracefully to avoid horizontal overflow.

```html preview
<div class="wk-form">
  <div class="wk-field">
    <label for="doc-group-handle" class="wk-label">Organization Slug</label>
    <div class="wk-input-group">
      <span class="wk-input-addon">@</span>
      <input id="doc-group-handle" type="text" class="wk-input" placeholder="wakuteka">
    </div>
  </div>

  <div class="wk-field">
    <label for="doc-group-search" class="wk-label">Filter Logs</label>
    <div class="wk-input-group">
      <input id="doc-group-search" type="search" class="wk-input" placeholder="Search deployment ID...">
      <button type="button" class="wk-btn wk-btn--primary">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-search"></use></svg>
        <span>Find</span>
      </button>
    </div>
  </div>
</div>
```

## Checkboxes, Radios & Switches

Every `.wk-check` and `.wk-switch` label enforces `min-height: var(--wk-touch-target)` (`44px`) so tapping anywhere on the label row meets touch guidelines.

```html preview
<div class="wk-grid wk-grid-cols-2 wk-gap-6">
  <div class="wk-form">
    <div class="wk-field">
      <span class="wk-label">Checkboxes</span>
      <div class="wk-check-group">
        <label class="wk-check" for="doc-chk-audit">
          <input id="doc-chk-audit" type="checkbox" class="wk-checkbox" checked>
          <span>Enable audit trail</span>
        </label>
        <label class="wk-check wk-check--disabled" for="doc-chk-locked">
          <input id="doc-chk-locked" type="checkbox" class="wk-checkbox" checked disabled>
          <span>Enforce TLS 1.3 (locked)</span>
        </label>
      </div>
    </div>

    <div class="wk-field">
      <span id="doc-radio-label" class="wk-label">Access Tier</span>
      <div class="wk-check-group" role="radiogroup" aria-labelledby="doc-radio-label">
        <label class="wk-check" for="doc-rad-read">
          <input id="doc-rad-read" type="radio" name="doc-tier" value="read" class="wk-radio">
          <span>Read-only observer</span>
        </label>
        <label class="wk-check" for="doc-rad-admin">
          <input id="doc-rad-admin" type="radio" name="doc-tier" value="admin" class="wk-radio" checked>
          <span>Workspace admin</span>
        </label>
      </div>
    </div>
  </div>

  <div class="wk-form">
    <div class="wk-field">
      <span class="wk-label">Switch Toggles</span>
      <div class="wk-check-group">
        <label class="wk-switch" for="doc-sw-auto">
          <input id="doc-sw-auto" type="checkbox" class="wk-switch-input" checked>
          <span class="wk-switch-track"></span>
          <span class="wk-switch-label">Automatic failover</span>
        </label>
        <label class="wk-switch" for="doc-sw-maint">
          <input id="doc-sw-maint" type="checkbox" class="wk-switch-input">
          <span class="wk-switch-track"></span>
          <span class="wk-switch-label">Maintenance mode</span>
        </label>
        <label class="wk-switch" for="doc-sw-disabled">
          <input id="doc-sw-disabled" type="checkbox" class="wk-switch-input" disabled>
          <span class="wk-switch-track"></span>
          <span class="wk-switch-label">Legacy API v1 (disabled)</span>
        </label>
      </div>
    </div>
  </div>
</div>
```

## Validation, Readonly & Disabled States

Apply `.wk-field--valid` or `.wk-field--invalid` to `.wk-field` and pair it with `.wk-feedback--valid` or `.wk-feedback--invalid`. Always link feedback messages with `aria-describedby` and mark invalid controls with `aria-invalid="true"`.

```html preview
<div class="wk-form">
  <div class="wk-field wk-field--valid">
    <label for="doc-val-slug" class="wk-label">Service Slug</label>
    <input id="doc-val-slug" type="text" class="wk-input" value="waku-prod-01" aria-describedby="doc-val-slug-msg">
    <span id="doc-val-slug-msg" class="wk-feedback wk-feedback--valid">
      <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-check-circle"></use></svg>
      <span>Slug is valid and available.</span>
    </span>
  </div>

  <div class="wk-field wk-field--invalid">
    <label for="doc-val-url" class="wk-label wk-label--required">Webhook URL</label>
    <input id="doc-val-url" type="url" class="wk-input" value="http://localhost" aria-invalid="true" aria-describedby="doc-val-url-msg">
    <span id="doc-val-url-msg" class="wk-feedback wk-feedback--invalid">
      <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x-circle"></use></svg>
      <span>Production webhooks must use HTTPS.</span>
    </span>
  </div>

  <div class="wk-grid wk-grid-cols-2 wk-gap-4">
    <div class="wk-field">
      <label for="doc-val-readonly" class="wk-label">Readonly Key</label>
      <input id="doc-val-readonly" type="text" class="wk-input" value="wk_live_9842_readonly" readonly>
    </div>
    <div class="wk-field">
      <label for="doc-val-disabled" class="wk-label">Disabled Field</label>
      <input id="doc-val-disabled" type="text" class="wk-input" value="Locked by policy" disabled>
    </div>
  </div>
</div>
```

## Accessibility Checklist for Forms

- Associate every `<label for="...">` with a unique `id` on its input, select, or textarea.
- Use `.wk-label--required` as a visual cue alongside native `required` or `aria-required="true"` attributes.
- Group radio buttons inside `role="radiogroup"` with `aria-labelledby`.
- Link helper text and validation feedback via `aria-describedby`, and set `aria-invalid="true"` when `.wk-field--invalid` is active.
