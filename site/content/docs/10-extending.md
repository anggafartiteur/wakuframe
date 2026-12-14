---
title: Extending Wakuframe
description: Extend Wakuframe with custom themes, components, and JavaScript plugins without editing core src/ files.
group: JavaScript & Extending
order: 10
slug: extending
---

## Zero-Core-Edit Architecture

Wakuframe is engineered so you can add themes, custom UI components, and interactive behaviors without modifying any file inside `src/css/` or `src/js/`. For the canonical repository guide, see [docs/EXTENDING.md]({{root}}docs/EXTENDING.md).

## 1. Override Cascade via `@layer`

Because Wakuframe declares:

```css
@layer tokens, base, layout, components, utilities, overrides;
```

your stylesheets always slot cleanly into the right specificity tier:

- Place custom components inside `@layer components { ... }` so utility classes (`.wk-mb-4`, `.wk-hidden`, `.wk-flex`) still override component spacing/display without `!important`.
- Place theme overrides or project-wide adjustments inside `@layer overrides { ... }`.

## 2. Token-Only Component CSS

Every custom component stylesheet must reference semantic `--wk-*` tokens instead of hard-coded hex, `rgb()`, or `hsl()` color literals. That ensures automatic support across `default`, `dark`, and `mint` themes.

## 3. Reference Extension: `extensions/callout/`

The repository includes a working gate extension in `extensions/callout/` (wired into [pages/showcase.html]({{root}}pages/showcase.html) without touching core CSS or JS).

### `extensions/callout/callout.css`

```css
@layer components {
  .wk-callout {
    display: flex;
    flex-direction: column;
    gap: var(--wk-space-2);
    padding: var(--wk-space-4);
    background-color: var(--wk-color-surface);
    color: var(--wk-color-ink);
    border: var(--wk-border-width-thick) solid var(--wk-color-border);
    border-left-width: calc(var(--wk-border-width-thick) * 2);
    border-radius: var(--wk-radius);
    box-shadow: var(--wk-shadow-md);
  }

  .wk-callout--info {
    background-color: var(--wk-color-info-soft);
  }
}
```

### `extensions/callout/callout.js`

```js
(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var boundEntries = [];

  function initCallouts(container) {
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    var triggers = scope.querySelectorAll('[data-wk-callout-dismiss]');
    for (var i = 0; i < triggers.length; i++) {
      (function (btn) {
        if (btn.getAttribute('data-wk-callout-bound') === 'true') {
          return;
        }
        btn.setAttribute('data-wk-callout-bound', 'true');
        function onClick() {
          var el = btn.closest('.wk-callout');
          if (!el) return;
          el.dispatchEvent(new CustomEvent('wk:callout:dismiss', { bubbles: true, detail: { callout: el, trigger: btn } }));
          if (el.parentNode) el.parentNode.removeChild(el);
        }
        btn.addEventListener('click', onClick);
        boundEntries.push([btn, onClick]);
      })(triggers[i]);
    }
  }

  function destroyCallouts(container) {
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    for (var i = boundEntries.length - 1; i >= 0; i--) {
      var btn = boundEntries[i][0];
      if (scope === document || btn === scope || (scope.contains && scope.contains(btn))) {
        btn.removeEventListener('click', boundEntries[i][1]);
        btn.removeAttribute('data-wk-callout-bound');
        boundEntries.splice(i, 1);
      }
    }
  }

  if (typeof Wakuframe.register === 'function') {
    Wakuframe.register('callout', {
      init: initCallouts,
      destroy: destroyCallouts
    });
  }
})(window);
```

### Loading Order in HTML

```html
<link rel="stylesheet" href="dist/wakuframe.min.css">
<link rel="stylesheet" href="extensions/callout/callout.css">
...
<script src="dist/wakuframe.min.js" defer></script>
<script src="extensions/callout/callout.js" defer></script>
```

## 4. Extension Acceptance Checklist

Before shipping a theme or extension component:

- Uses only `wk-`, `data-wk-`, and `wk:*` identifiers authored clean-room.
- CSS lives inside `@layer components` or `@layer overrides` with zero hard-coded colors in component rules.
- WCAG AA contrast (`>= 4.5:1`) verified across `default`, `dark`, and `mint` themes.
- Interactive targets meet `>= 44x44px` (`var(--wk-touch-target)`) and cause zero horizontal overflow from `320px` to `1440px`.
- JS module is an IIFE compatible with `file://`, idempotent under `Wakuframe.init(subtree)`, and cleans up listeners under `Wakuframe.destroy(subtree)`.
