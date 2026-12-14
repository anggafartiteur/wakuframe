"""Static asset path helpers for Wakuframe Python integrations."""

from pathlib import Path

__version__ = "0.2.0"
__all__ = ["__version__", "get_static_dir", "get_wakuframe_assets_dir"]


def get_static_dir() -> Path:
    """Return the root static directory containing the ``wakuframe/`` asset folder.

    Suitable for passing directly to Django's ``STATICFILES_DIRS`` or mounting
    with Flask/FastAPI ``StaticFiles`` at ``/static``.
    """
    return Path(__file__).resolve().parent / "static"


def get_wakuframe_assets_dir() -> Path:
    """Return the directory containing compiled ``wakuframe*.css`` and ``wakuframe*.js`` files."""
    return get_static_dir() / "wakuframe"
