# Wakuframe — CodeIgniter 3 & 4 Integration

Use Wakuframe in both **CodeIgniter 4** and **CodeIgniter 3** with published static assets in `public/vendor/wakuframe/` (CI4) or `assets/vendor/wakuframe/` (CI3).

## 1. Publish Assets

### CodeIgniter 4

```bash
vendor/bin/wakuframe-publish public/vendor/wakuframe
```

### CodeIgniter 3

```bash
vendor/bin/wakuframe-publish assets/vendor/wakuframe
```

## 2. Install the Helper & Layout

- Copy `wk_assets_helper.php` to:
  - **CI4**: `app/Helpers/wk_assets_helper.php`
  - **CI3**: `application/helpers/wk_assets_helper.php`
- Copy `layout.php` to:
  - **CI4**: `app/Views/layouts/wakuframe.php`
  - **CI3**: `application/views/layouts/wakuframe.php`

## 3. Usage in CodeIgniter 4

Load the helper in your controller (`helper('wk_assets');`) and render a view using `extend()` or pass `$content` to `layouts/wakuframe`:

```php
// app/Controllers/Dashboard.php
helper('wk_assets');

return view('layouts/wakuframe', [
    'title'   => 'Operations',
    'theme'   => 'mint',
    'content' => view('dashboard/index'),
]);
```

## 4. Usage in CodeIgniter 3

Ensure the URL helper and `wk_assets` helper are loaded (`$this->load->helper(['url', 'wk_assets']);`), and configure the base path if you placed files under `assets/vendor/wakuframe`:

```php
// application/controllers/Dashboard.php
$this->load->helper(['url', 'wk_assets']);

$this->load->view('layouts/wakuframe', [
    'title'       => 'Operations',
    'theme'       => 'default',
    'assets_path' => 'assets/vendor/wakuframe',
    'content'     => $this->load->view('dashboard/index', [], true),
]);
```
