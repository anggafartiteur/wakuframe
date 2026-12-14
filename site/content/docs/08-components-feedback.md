---
title: Feedback & Overlays
description: Live interactive previews, keyboard matrices, and accessibility notes for alerts, modals, dropdowns, tabs, toasts, and tooltips.
group: Components
order: 8
slug: components-feedback
---

## Alert

`.wk-alert` supports four semantic variants (`--info`, `--success`, `--warning`, `--danger`) and optional `[data-wk-alert-close]` dismiss buttons initialized by `Wakuframe.initToasts()`. Use `role="status"` for informational/success notices and `role="alert"` for urgent warning/danger messages.

```html preview
<div class="wk-flex wk-flex-col wk-gap-3">
  <div class="wk-alert wk-alert--info" role="status">
    <span class="wk-alert-icon" aria-hidden="true">
      <svg class="wk-icon"><use href="#wk-icon-info"></use></svg>
    </span>
    <div class="wk-alert-body">
      <p class="wk-alert-title">Scheduled Maintenance</p>
      <p class="wk-alert-desc">Read replicas cycle at 02:00 UTC without dropping active sessions.</p>
    </div>
  </div>

  <div class="wk-alert wk-alert--success" role="status">
    <span class="wk-alert-icon" aria-hidden="true">
      <svg class="wk-icon"><use href="#wk-icon-check-circle"></use></svg>
    </span>
    <div class="wk-alert-body">
      <p class="wk-alert-title">Deployment Verified</p>
      <p class="wk-alert-desc">Bundle passed all health checks and was promoted.</p>
    </div>
    <button type="button" class="wk-alert-close" data-wk-alert-close aria-label="Dismiss alert">
      <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
    </button>
  </div>

  <div class="wk-alert wk-alert--warning" role="alert">
    <span class="wk-alert-icon" aria-hidden="true">
      <svg class="wk-icon"><use href="#wk-icon-alert-triangle"></use></svg>
    </span>
    <div class="wk-alert-body">
      <p class="wk-alert-title">Quota Approaching 85%</p>
      <p class="wk-alert-desc">Consider enabling request batching before peak traffic.</p>
    </div>
  </div>

  <div class="wk-alert wk-alert--danger" role="alert">
    <span class="wk-alert-icon" aria-hidden="true">
      <svg class="wk-icon"><use href="#wk-icon-x-circle"></use></svg>
    </span>
    <div class="wk-alert-body">
      <p class="wk-alert-title">Webhook Delivery Failed</p>
      <p class="wk-alert-desc">Endpoint returned HTTP 503 after 3 retry attempts.</p>
    </div>
  </div>
</div>
```

## Modal

`.wk-modal` dialogs lock background scroll (`.wk-body-locked`), trap `Tab` and `Shift+Tab` inside visible focusable elements, close on `Escape` or backdrop click, dispatch `wk:modal:open` / `wk:modal:close`, and restore focus to the opener button on close. Dialog sizing modifiers: `.wk-modal-dialog--sm` (380px), default (520px), `.wk-modal-dialog--lg` (720px).

```html preview
<div class="wk-flex wk-flex-wrap wk-gap-3">
  <button type="button" class="wk-btn wk-btn--primary" data-wk-modal-open="doc-modal-sample">
    <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-plus"></use></svg>
    <span>Open Modal</span>
  </button>
</div>

<div id="doc-modal-sample" class="wk-modal" role="dialog" aria-modal="true" aria-labelledby="doc-modal-sample-title" aria-hidden="true">
  <div class="wk-modal-dialog">
    <div class="wk-modal-header">
      <h3 id="doc-modal-sample-title" class="wk-modal-title">Create API Credential</h3>
      <button type="button" class="wk-modal-close" data-wk-modal-close aria-label="Close modal">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
      </button>
    </div>
    <div class="wk-modal-body">
      <p>Press <code>Escape</code>, click outside this dialog, or choose Cancel to close and restore focus to the trigger button.</p>
    </div>
    <div class="wk-modal-footer">
      <button type="button" class="wk-btn wk-btn--secondary" data-wk-modal-close>Cancel</button>
      <button type="button" class="wk-btn wk-btn--primary" data-wk-modal-close>Generate Token</button>
    </div>
  </div>
</div>
```

## Dropdown

Wrap `.wk-dropdown` with `[data-wk-dropdown]`, `[data-wk-dropdown-toggle]`, and `[data-wk-dropdown-menu]`. Supports `ArrowDown`, `ArrowUp`, `Home`, `End`, `Escape`, `Tab`, and outside-click dismissal. Add `.wk-dropdown-menu--right` to align right-edge menus.

```html preview
<div class="wk-flex wk-flex-wrap wk-items-center wk-gap-4">
  <div class="wk-dropdown" data-wk-dropdown>
    <button type="button" class="wk-btn wk-btn--primary" data-wk-dropdown-toggle aria-haspopup="menu" aria-expanded="false">
      <span>Row Actions</span>
      <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-chevron-down"></use></svg>
    </button>
    <div class="wk-dropdown-menu" data-wk-dropdown-menu role="menu" aria-label="Row actions">
      <button type="button" class="wk-dropdown-item" role="menuitem">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-eye"></use></svg>
        <span>Inspect Record</span>
      </button>
      <button type="button" class="wk-dropdown-item" role="menuitem">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-edit"></use></svg>
        <span>Edit Metadata</span>
      </button>
      <hr class="wk-dropdown-divider">
      <button type="button" class="wk-dropdown-item wk-dropdown-item--danger" role="menuitem">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-trash"></use></svg>
        <span>Delete Entry</span>
      </button>
    </div>
  </div>
</div>
```

## Tabs

`.wk-tabs[data-wk-tabs]` uses roving `tabindex` (`0` on active tab, `-1` on inactive tabs), `ArrowLeft` / `ArrowRight` / `Home` / `End` keyboard switching, `aria-selected`, `aria-controls`, and `[hidden]` panels.

```html preview
<div class="wk-tabs" data-wk-tabs>
  <div class="wk-tab-list" role="tablist" aria-label="Cluster inspection tabs">
    <button type="button" class="wk-tab wk-tab--active" id="doc-tab-btn-1" role="tab" aria-selected="true" aria-controls="doc-tab-panel-1" tabindex="0">Overview</button>
    <button type="button" class="wk-tab" id="doc-tab-btn-2" role="tab" aria-selected="false" aria-controls="doc-tab-panel-2" tabindex="-1">Audit Log</button>
    <button type="button" class="wk-tab" id="doc-tab-btn-3" role="tab" aria-selected="false" aria-controls="doc-tab-panel-3" tabindex="-1">Webhooks</button>
  </div>

  <div id="doc-tab-panel-1" class="wk-tab-panel" role="tabpanel" aria-labelledby="doc-tab-btn-1">
    <p class="wk-mb-0">Use <code>ArrowLeft</code>, <code>ArrowRight</code>, <code>Home</code>, and <code>End</code> to navigate tabs.</p>
  </div>
  <div id="doc-tab-panel-2" class="wk-tab-panel" role="tabpanel" aria-labelledby="doc-tab-btn-2" hidden>
    <p class="wk-mb-0">09:14 UTC — Operator rotated signing key <code>wk_live_04</code>.</p>
  </div>
  <div id="doc-tab-panel-3" class="wk-tab-panel" role="tabpanel" aria-labelledby="doc-tab-btn-3" hidden>
    <p class="wk-mb-0">3 active endpoints subscribed to deployment events.</p>
  </div>
</div>
```

## Toast

Trigger live notifications declaratively with `[data-wk-toast-trigger]` attributes or imperatively via `Wakuframe.toast({ title, message, variant, duration })`. Toasts mount into an `aria-live="polite"` `.wk-toast-stack` and clear any pending `setTimeout` when closed manually.

```html preview
<div class="wk-flex wk-flex-col wk-gap-4">
  <div class="wk-flex wk-flex-wrap wk-gap-2">
    <button type="button" class="wk-btn wk-btn--secondary" data-wk-toast-trigger data-wk-toast-variant="info" data-wk-toast-title="Sync Queued" data-wk-toast-message="Background refresh scheduled.">Trigger Info</button>
    <button type="button" class="wk-btn wk-btn--success" data-wk-toast-trigger data-wk-toast-variant="success" data-wk-toast-title="Saved" data-wk-toast-message="Snapshot written.">Trigger Success</button>
    <button type="button" class="wk-btn wk-btn--warning" data-wk-toast-trigger data-wk-toast-variant="warning" data-wk-toast-title="Cache Stale" data-wk-toast-message="Edge TTL expired.">Trigger Warning</button>
    <button type="button" class="wk-btn wk-btn--danger" data-wk-toast-trigger data-wk-toast-variant="danger" data-wk-toast-title="Connection Lost" data-wk-toast-message="Broker unreachable.">Trigger Danger</button>
  </div>

  <div class="wk-toast-preview">
    <div class="wk-toast wk-toast--info" role="status">
      <div class="wk-toast-header">
        <span class="wk-toast-title">
          <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-info"></use></svg>
          <span>Static Toast Preview</span>
        </span>
      </div>
      <div class="wk-toast-body">Use <code>.wk-toast--info|success|warning|danger</code> for live or inline status cards.</div>
    </div>
  </div>
</div>
```

## Tooltip

Attach `.wk-tooltip` + `data-wk-tooltip="..."` and directional modifiers (`--top`, `--bottom`, `--left`, `--right`). Tooltips display on `:hover`, `:focus-visible`, `:focus-within`, and tap/click toggle (`.wk-tooltip--open`). Below `640px`, `--left` and `--right` tooltips reposition above the trigger.

> **Known Boundary:** Tooltips use CSS `::after` pseudo-elements without runtime collision detection; avoid placing triggers directly flush against viewport edges.

```html preview
<div class="wk-flex wk-flex-wrap wk-items-center wk-gap-4">
  <button type="button" class="wk-btn wk-btn--primary wk-tooltip wk-tooltip--top" data-wk-tooltip="Tooltip on top">Top</button>
  <button type="button" class="wk-btn wk-btn--secondary wk-tooltip wk-tooltip--bottom" data-wk-tooltip="Tooltip on bottom">Bottom</button>
  <button type="button" class="wk-btn wk-btn--secondary wk-tooltip wk-tooltip--left" data-wk-tooltip="Tooltip on left">Left</button>
  <button type="button" class="wk-btn wk-btn--accent wk-tooltip wk-tooltip--right" data-wk-tooltip="Tooltip on right">Right</button>
</div>
```

## Keyboard Interaction Summary

| Component | Supported Keys |
| --- | --- |
| Dropdown | `ArrowDown`, `ArrowUp`, `Home`, `End`, `Escape` (restores focus to toggle), `Tab` |
| Modal | `Tab` / `Shift+Tab` focus trap, `Escape` close (restores focus to opener) |
| Tabs | `ArrowRight`, `ArrowLeft`, `Home`, `End` (skips disabled tabs) |
| Sidebar Drawer | `Escape` closes mobile drawer and restores focus to toggle |
| Tooltip | `:focus-visible` shows tooltip; `Escape` or outside click closes `.wk-tooltip--open` |
