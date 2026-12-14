"""Starter Flask and FastAPI applications wired with Wakuframe static assets."""

from pathlib import Path
import sys

# Allow running directly from the repository without installing the package first.
_INTEGRATION_ROOT = Path(__file__).resolve().parent.parent
if str(_INTEGRATION_ROOT) not in sys.path:
    sys.path.insert(0, str(_INTEGRATION_ROOT))

from wakuframe_static import get_static_dir  # noqa: E402

TEMPLATES_DIR = Path(__file__).resolve().parent / "templates"


def _resolve_static_root() -> Path:
    """Return packaged static dir if populated, otherwise fall back to repo ``dist/``."""
    packaged = get_static_dir()
    if (packaged / "wakuframe" / "wakuframe.min.css").exists():
        return packaged
    repo_dist = _INTEGRATION_ROOT.parent.parent / "dist"
    return repo_dist


def create_flask_app():
    """Create a Flask application serving Wakuframe templates and static assets."""
    from flask import Flask, render_template, send_from_directory

    app = Flask(__name__, template_folder=str(TEMPLATES_DIR))
    static_root = _resolve_static_root()

    @app.route("/static/wakuframe/<path:filename>")
    def wakuframe_asset(filename: str):
        asset_dir = static_root / "wakuframe" if (static_root / "wakuframe").is_dir() else static_root
        return send_from_directory(asset_dir, filename)

    @app.route("/")
    def dashboard():
        return render_template(
            "base.html",
            page_title="Dashboard",
            active_nav="dashboard",
            wk_theme="default",
            wk_asset_base="/static/wakuframe",
        )

    return app


def create_fastapi_app():
    """Create a FastAPI application serving Wakuframe templates and static assets."""
    from fastapi import FastAPI, Request
    from fastapi.responses import HTMLResponse
    from fastapi.staticfiles import StaticFiles
    from fastapi.templating import Jinja2Templates

    app = FastAPI(title="Wakuframe FastAPI Starter", version="0.2.0")
    static_root = _resolve_static_root()
    mount_dir = static_root / "wakuframe" if (static_root / "wakuframe").is_dir() else static_root
    app.mount("/static/wakuframe", StaticFiles(directory=str(mount_dir)), name="wakuframe_static")

    templates = Jinja2Templates(directory=str(TEMPLATES_DIR))

    @app.get("/", response_class=HTMLResponse)
    async def dashboard(request: Request):
        return templates.TemplateResponse(
            request=request,
            name="base.html",
            context={
                "page_title": "Dashboard",
                "active_nav": "dashboard",
                "wk_theme": "default",
                "wk_asset_base": "/static/wakuframe",
            },
        )

    return app


if __name__ == "__main__":
    flask_app = create_flask_app()
    flask_app.run(debug=True, port=5000)
