# Wakuframe — CodeIgniter 4 Integration

Use Wakuframe in **CodeIgniter 4** by installing via Composer (`wakuteka/wakuframe`) and copying `dist/` into `public/vendor/wakuframe/`.

## 1. Install with Composer

```bash
composer require wakuteka/wakuframe
```

## 2. Copy Assets to `public/vendor/wakuframe/`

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

## 3. Include in Your Layout View

```php
<link rel="stylesheet" href="<?= base_url('vendor/wakuframe/wakuframe.min.css') ?>">
<link rel="stylesheet" href="<?= base_url('vendor/wakuframe/themes/palettes.min.css') ?>">
<script src="<?= base_url('vendor/wakuframe/wakuframe.min.js') ?>" defer></script>
```
