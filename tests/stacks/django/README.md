# Django Stack Smoke Test

Creates an isolated Python virtual environment in an OS temporary directory, installs current stable Django, scaffolds a project configured with `STATICFILES_DIRS` + `collectstatic`, serves static files via `--insecure` `runserver`, renders shell, form, table, and dynamic fragment views, and verifies in Chromium.
