# Wakuframe — PHP, Composer, Laravel & CodeIgniter

Server-rendered PHP applications pair naturally with Wakuframe's CSS and JS distribution.

## 1. Install with Composer

```bash
composer require wakuteka/wakuframe
```

Composer installs the package into `vendor/wakuteka/wakuframe/`.

## 2. Copy Assets to `public/`

Because Composer installs into `vendor/`, copy `vendor/wakuteka/wakuframe/dist/` into your application's public web root:

**Linux / macOS:**

```bash
mkdir -p public/vendor/wakuframe
cp -r vendor/wakuteka/wakuframe/dist/. public/vendor/wakuframe/
```

**Windows (PowerShell):**

```powershell
New-Item -ItemType Directory -Path public\vendor\wakuframe -Force | Out-Null
Copy-Item -Path vendor\wakuteka\wakuframe\dist\* -Destination public\vendor\wakuframe -Recurse -Force
```

## 3. Include in Your Layout

```html
<link rel="stylesheet" href="/vendor/wakuframe/wakuframe.min.css">
<link rel="stylesheet" href="/vendor/wakuframe/themes/palettes.min.css">
<script src="/vendor/wakuframe/wakuframe.min.js" defer></script>
```

## 4. Framework Guides

- Laravel (Blade layout + copy steps): [laravel/README.md](laravel/README.md)
- CodeIgniter 4 (helper + copy steps): [codeigniter/README.md](codeigniter/README.md)
