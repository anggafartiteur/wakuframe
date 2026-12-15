# Laravel Stack Smoke Test

Creates a fresh Laravel project in an OS temporary directory via `composer create-project`, publishes `dist/` to `public/vendor/wakuframe` using `integrations/php/bin/wakuframe-publish`, installs a Blade layout plus shell, form, table, and dynamic fragment views/routes, serves via `php artisan serve`, and verifies in Chromium.
