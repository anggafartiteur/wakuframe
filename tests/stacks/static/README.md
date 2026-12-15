# Static Release Zip Smoke Test

Downloads the `v0.4.0` GitHub Release archive (`wakuframe-v0.4.0-dist.zip`), verifies the zip layout starts with `dist/`, extracts it to a temporary directory, and verifies `shell.html`, `form.html`, and `table.html` over both a local HTTP server and `file://`.
