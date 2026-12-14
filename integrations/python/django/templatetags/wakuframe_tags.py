"""Django template tags for loading Wakuframe v0.2.0 CSS, themes, and JS."""

from django import template
from django.templatetags.static import static
from django.utils.html import format_html
from django.utils.safestring import mark_safe

register = template.Library()

ALLOWED_THEMES = frozenset({"default", "dark", "mint"})


@register.simple_tag
def wakuframe_css(minified: bool = True, theme: str = "") -> str:
    """Render Wakuframe core stylesheet link and optional theme override link."""
    bundle = "wakuframe/wakuframe.min.css" if minified else "wakuframe/wakuframe.css"
    tags = [format_html('<link rel="stylesheet" href="{}">', static(bundle))]

    theme_name = (theme or "").strip().lower()
    if theme_name and theme_name != "default" and theme_name in ALLOWED_THEMES:
        suffix = ".min.css" if minified else ".css"
        theme_path = f"wakuframe/themes/{theme_name}{suffix}"
        tags.append(format_html('<link rel="stylesheet" href="{}">', static(theme_path)))

    return mark_safe("\n  ".join(tags))


@register.simple_tag
def wakuframe_js(minified: bool = True, defer: bool = False) -> str:
    """Render the Wakuframe IIFE JavaScript bundle script tag."""
    bundle = "wakuframe/wakuframe.min.js" if minified else "wakuframe/wakuframe.js"
    if defer:
        return format_html('<script src="{}" defer></script>', static(bundle))
    return format_html('<script src="{}"></script>', static(bundle))


@register.simple_tag
def wakuframe_theme(theme: str = "default") -> str:
    """Render a safe ``data-wk-theme`` attribute for the root ``<html>`` element."""
    theme_name = (theme or "default").strip().lower()
    if theme_name not in ALLOWED_THEMES:
        theme_name = "default"
    return format_html('data-wk-theme="{}"', theme_name)
