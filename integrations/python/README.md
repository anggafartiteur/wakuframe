# Wakuframe for Python (Django, Flask & FastAPI)

Zero-dependency static asset integration for Python web applications using **Wakuframe v0.2.0**.

> **Environment Note:** A Python runtime smoke test was **not** executed in this build environment. Verify template rendering and static asset collection (`collectstatic`, Flask `url_for`, or FastAPI `StaticFiles`) in your target Python environment before deploying.

---

## 1. Package Layout & Asset Setup

Wakuframe's compiled CSS and JS live in `dist/` at the repository root. Before building or installing the Python package locally, copy the `dist/` bundle into `wakuframe_static/static/wakuframe/`:

```sh
# From repository root (bash/zsh)
mkdir -p integrations/python/wakuframe_static/static/wakuframe
cp -r dist/* integrations/python/wakuframe_static/static/wakuframe/
```

```powershell
# From repository root (PowerShell)
New-Item -ItemType Directory -Force -Path integrations\python\wakuframe_static\static\wakuframe | Out-Null
Copy-Item -Recurse -Force dist\* integrations\python\wakuframe_static\static\wakuframe\
```

Then install locally (editable or wheel):

```sh
pip install -e integrations/python
```

Once published to PyPI:

```sh
pip install wakuframe==0.2.0
```

You can resolve the bundled static directory from Python at any time:

```python
from wakuframe_static import get_static_dir

static_root = get_static_dir()  # .../wakuframe_static/static
```

---

## 2. Django Integration

### Settings (`settings.py`)

Add `wakuframe_static` to `STATICFILES_DIRS` (or register the `integrations/python/django` template/tag app) so `django.contrib.staticfiles` and `collectstatic` serve `wakuframe/wakuframe.min.css`, `wakuframe/themes/*.min.css`, and `wakuframe/wakuframe.min.js`:

```python
from wakuframe_static import get_static_dir

INSTALLED_APPS = [
    # ...
    "django.contrib.staticfiles",
    # Add the app/package containing templatetags/wakuframe_tags.py
]

STATICFILES_DIRS = [
    get_static_dir(),
]
```

Copy `integrations/python/django/templatetags/wakuframe_tags.py` into one of your installed Django apps' `templatetags/` directory, and copy `integrations/python/django/layout.html` into your `templates/` directory.

### Template Tags (`wakuframe_tags.py`)

| Tag | Arguments | Output |
| :--- | :--- | :--- |
| `{% wakuframe_css %}` | `minified=True`, `theme=None` | `<link rel="stylesheet" href="...">` for core CSS and optional theme (`default`, `dark`, `mint`) |
| `{% wakuframe_js %}` | `minified=True`, `defer=False` | `<script src="..."></script>` for Wakuframe IIFE bundle |
| `{% wakuframe_theme %}` | `theme="default"` | `data-wk-theme="..."` attribute for `<html>` |

Example child template:

```django
{% extends "layout.html" %}
{% block page_title %}Operations{% endblock %}

{% block content %}
  <div class="wk-page-header">
    <div class="wk-page-header-main">
      <h1 class="wk-page-title">Operations</h1>
      <p class="wk-page-subtitle">Django view rendered inside the Wakuframe shell.</p>
    </div>
  </div>
{% endblock %}
```

---

## 3. Flask & FastAPI (Jinja2) Integration

See [`flask_fastapi/app.py`](flask_fastapi/app.py) and [`flask_fastapi/templates/base.html`](flask_fastapi/templates/base.html) for complete factories (`create_flask_app()` and `create_fastapi_app()`) that mount `get_static_dir()` at `/static` and pass `wk_asset_base="/static/wakuframe"` into Jinja2.

### Running Flask

```sh
pip install flask
python integrations/python/flask_fastapi/app.py
```

### Running FastAPI

```sh
pip install fastapi uvicorn jinja2
uvicorn integrations.python.flask_fastapi.app:fastapi_app --reload
```

---

## 4. `htmx` & Hotwire Turbo Re-Initialization

Wakuframe `0.2.0` provides idempotent, subtree-scoped `Wakuframe.init(root)` and `Wakuframe.destroy(root)` methods for partial DOM swaps:

```html
<script>
  // htmx: clean up listeners before swap, re-initialize swapped subtree
  document.addEventListener('htmx:beforeCleanupElement', function (event) {
    if (window.Wakuframe && typeof window.Wakuframe.destroy === 'function') {
      window.Wakuframe.destroy(event.detail.elt);
    }
  });

  document.addEventListener('htmx:afterSwap', function (event) {
    if (window.Wakuframe && typeof window.Wakuframe.init === 'function') {
      window.Wakuframe.init(event.detail.target);
    }
  });

  // Turbo Drive / Turbo Frames
  document.addEventListener('turbo:before-render', function () {
    if (window.Wakuframe && typeof window.Wakuframe.destroy === 'function') {
      window.Wakuframe.destroy(document.body);
    }
  });

  document.addEventListener('turbo:load', function () {
    if (window.Wakuframe && typeof window.Wakuframe.init === 'function') {
      window.Wakuframe.init(document);
    }
  });
</script>
```
