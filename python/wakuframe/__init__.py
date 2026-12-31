"""Static asset helpers for the Wakuframe neo-brutalist admin UI kit."""

from pathlib import Path

__version__ = "__WAKUFRAME_VERSION__"
__all__ = ["__version__", "get_static_dir", "get_assets_dir"]


def get_static_dir() -> Path:
    """Return the package static root containing the ``wakuframe/`` folder.

    Suitable for Django's ``STATICFILES_DIRS`` or locating static assets in
    Flask and other Python web frameworks. Adding ``"wakuframe"`` to
    ``INSTALLED_APPS`` in Django also registers this directory automatically.
    """
    return Path(__file__).resolve().parent / "static"


def get_assets_dir() -> Path:
    """Return the directory containing compiled Wakuframe CSS and JS files."""
    return get_static_dir() / "wakuframe"
