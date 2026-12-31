# Wakuframe

Neo-brutalist admin UI kit in plain HTML, CSS and JavaScript. This package bundles the built static files for Python web applications.

## Installation

```sh
pip install wakuframe
```

## Django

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

Load the static assets in your template:

```html
{% load static %}
<link rel="stylesheet" href="{% static 'wakuframe/wakuframe.min.css' %}">
<link rel="stylesheet" href="{% static 'wakuframe/themes/palettes.min.css' %}">
<script src="{% static 'wakuframe/wakuframe.min.js' %}" defer></script>
```

## Plain Python & Flask

Locate the bundled static files using `wakuframe.get_assets_dir()` or `wakuframe.get_static_dir()`:

```python
from flask import Flask, send_from_directory
import wakuframe

app = Flask(__name__)

@app.route("/wakuframe/<path:filename>")
def wakuframe_static(filename):
    return send_from_directory(wakuframe.get_assets_dir(), filename)
```

`wakuframe.get_static_dir()` returns the parent `static/` directory containing the `wakuframe/` folder.

## Links

- [Documentation](https://anggafartiteur.github.io/wakuframe/docs/)
- [Live Demo](https://anggafartiteur.github.io/wakuframe/demo/)
- [Colors & Themes](https://anggafartiteur.github.io/wakuframe/docs/colors/)
- [Source Repository](https://github.com/anggafartiteur/wakuframe)
- [License (MIT)](https://github.com/anggafartiteur/wakuframe/blob/main/LICENSE)
