# Wakuframe for Python (Django & Flask)

Install the static asset package from PyPI:

```sh
pip install wakuframe
```

## 1. Django

Add `"wakuframe"` to `INSTALLED_APPS` in `settings.py`:

```python
INSTALLED_APPS = [
    # ...
    "django.contrib.staticfiles",
    "wakuframe",
]
```

Run `collectstatic`:

```sh
python manage.py collectstatic
```

Reference assets in templates:

```html
{% load static %}
<link rel="stylesheet" href="{% static 'wakuframe/wakuframe.min.css' %}">
<link rel="stylesheet" href="{% static 'wakuframe/themes/palettes.min.css' %}">
<script src="{% static 'wakuframe/wakuframe.min.js' %}" defer></script>
```

## 2. Flask & Plain Python

Locate the bundled `dist/` files using `wakuframe.get_assets_dir()`:

```python
from flask import Flask, send_from_directory
import wakuframe

app = Flask(__name__)

@app.route("/wakuframe/<path:filename>")
def wakuframe_static(filename):
    return send_from_directory(wakuframe.get_assets_dir(), filename)
```

`wakuframe.get_static_dir()` returns the parent `static/` directory containing the `wakuframe/` folder (for `STATICFILES_DIRS` or custom static mounts).
