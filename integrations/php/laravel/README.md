# Wakuframe — Laravel Integration

Integrate Wakuframe into Laravel using **Composer (`wakuteka/wakuframe`)** or **Laravel Vite (`wakuframe`)**.

## Option A: Composer (`wakuteka/wakuframe`)

1. Install with Composer:

```bash
composer require wakuteka/wakuframe
```

2. Copy built assets from `vendor/wakuteka/wakuframe/dist/` into `public/vendor/wakuframe/`:

```bash
mkdir -p public/vendor/wakuframe
cp -r vendor/wakuteka/wakuframe/dist/. public/vendor/wakuframe/
```

*(On Windows PowerShell: `New-Item -ItemType Directory -Path public\vendor\wakuframe -Force | Out-Null; Copy-Item -Path vendor\wakuteka\wakuframe\dist\* -Destination public\vendor\wakuframe -Recurse -Force`)*

3. Reference the files in your Blade layout:

```blade
<link rel="stylesheet" href="{{ asset('vendor/wakuframe/wakuframe.min.css') }}">
<link rel="stylesheet" href="{{ asset('vendor/wakuframe/themes/palettes.min.css') }}">
<script src="{{ asset('vendor/wakuframe/wakuframe.min.js') }}" defer></script>
```

## Option B: Laravel Vite (`npm install wakuframe`)

Install the npm package and import Wakuframe in `resources/js/app.js`:

```js
import 'wakuframe/css';
import 'wakuframe/themes/palettes.min.css';
import { init } from 'wakuframe';
init();
```

In your Blade layout `<head>`, load `@vite(['resources/js/app.js'])`.
