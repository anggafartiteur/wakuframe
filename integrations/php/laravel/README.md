# Wakuframe — Laravel Integration

Integrate Wakuframe into Laravel using either **public vendor assets** (`public/vendor/wakuframe/`) or **Laravel Vite**, along with the included Blade layout and components.

## Option A: Published Public Assets (`public/vendor/wakuframe/`)

1. Publish assets via the PHP CLI (or copy `dist/` manually):

```bash
vendor/bin/wakuframe-publish public/vendor/wakuframe
```

2. Copy `resources/views/layouts/wakuframe.blade.php` and `resources/views/components/wk-*.blade.php` into your Laravel app's `resources/views/`.
3. Extend or render `@include` / `<x-wk-card>` / `<x-wk-alert>` / `<x-wk-modal>` in your Blade views:

```blade
@extends('layouts.wakuframe', ['title' => 'Operations', 'theme' => 'mint'])

@section('content')
  <x-wk-alert variant="info" title="Deployment Active" dismissible>
    Queue workers are running normally.
  </x-wk-alert>

  <x-wk-card title="Recent Orders">
    <p class="wk-mb-0">Blade component content goes here.</p>
    <x-slot:footer>
      <span class="wk-text-xs wk-font-mono">Updated just now</span>
      <div class="wk-card-actions">
        <button type="button" class="wk-btn wk-btn--primary wk-btn--sm" data-wk-modal-open="wk-order-modal">
          Inspect
        </button>
      </div>
    </x-slot:footer>
  </x-wk-card>

  <x-wk-modal id="wk-order-modal" title="Order Manifest">
    <p class="wk-mb-0">Modal body content.</p>
  </x-wk-modal>
@endsection
```

## Option B: Laravel Vite (`npm install wakuframe`)

Install the npm package and import Wakuframe in `resources/js/app.js`:

```js
import 'wakuframe/css';
import 'wakuframe/themes/mint.css'; // Optional: set <html data-wk-theme="mint">
import Wakuframe from 'wakuframe';

Wakuframe.init();
```

In your Blade layout `<head>`, replace the `<link>`/`<script>` tags with `@vite(['resources/js/app.js'])`.

## Livewire & Inertia Re-Initialization

### Livewire v3 (`wire:navigate` & morph updates)

```js
document.addEventListener('livewire:navigated', () => {
  window.Wakuframe?.init();
});

document.addEventListener('livewire:initialized', () => {
  window.Livewire?.hook('morphed', ({ el }) => {
    window.Wakuframe?.init(el);
  });
});
```

### Inertia.js

```js
import { router } from '@inertiajs/vue3'; // or @inertiajs/react
import Wakuframe from 'wakuframe';

router.on('navigate', () => {
  requestAnimationFrame(() => Wakuframe.init());
});
```
