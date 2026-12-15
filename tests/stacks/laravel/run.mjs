import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  renderDynamicFragment,
  renderFormMain,
  renderPageDocument,
  renderShellMain,
  renderTableMain
} from '../fixtures.mjs';
import { REPO_ROOT, cleanupDir, runCmd, runVerifier, spawnBackground, stopChild, waitForHttpReady } from '../utils.mjs';

async function main() {
  const tmpParent = fs.mkdtempSync(path.join(os.tmpdir(), 'wk-stack-laravel-'));
  const appDir = path.join(tmpParent, 'app');
  let serveProc = null;

  try {
    runCmd('composer', ['create-project', '--prefer-dist', '--no-interaction', '--no-progress', 'laravel/laravel', appDir]);

    const publishScript = path.join(REPO_ROOT, 'integrations/php/bin/wakuframe-publish');
    const distSource = path.join(REPO_ROOT, 'dist');
    runCmd('php', [publishScript, path.join(appDir, 'public/vendor/wakuframe'), `--source=${distSource}`], {
      cwd: appDir
    });

    const envPath = path.join(appDir, '.env');
    if (fs.existsSync(envPath)) {
      let envText = fs.readFileSync(envPath, 'utf8');
      envText = envText.replace(/^SESSION_DRIVER=.*/m, 'SESSION_DRIVER=array');
      envText = envText.replace(/^CACHE_STORE=.*/m, 'CACHE_STORE=array');
      fs.writeFileSync(envPath, envText, 'utf8');
    }

    const headLinks = [
      '<link rel="stylesheet" href="/vendor/wakuframe/wakuframe.min.css">',
      '<link rel="stylesheet" href="/vendor/wakuframe/themes/dark.min.css">'
    ].join('\n  ');
    const bodyScripts = '<script src="/vendor/wakuframe/wakuframe.min.js"></script>';
    const navLinks = [
      { key: 'shell', href: '/shell', label: 'Dashboard', icon: 'dashboard' },
      { key: 'form', href: '/form', label: 'Form', icon: 'edit' },
      { key: 'table', href: '/table', label: 'Table', icon: 'table' }
    ];

    const viewsDir = path.join(appDir, 'resources/views');
    fs.writeFileSync(
      path.join(viewsDir, 'shell.blade.php'),
      renderPageDocument({
        title: 'Laravel Shell',
        headLinks,
        bodyScripts,
        pageHeading: 'Laravel Blade Shell',
        activeNav: 'shell',
        navLinks,
        mainHtml: renderShellMain('/fragment')
      }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(viewsDir, 'form.blade.php'),
      renderPageDocument({
        title: 'Laravel Form',
        headLinks,
        bodyScripts,
        pageHeading: 'Laravel Blade Form',
        activeNav: 'form',
        navLinks,
        mainHtml: renderFormMain()
      }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(viewsDir, 'table.blade.php'),
      renderPageDocument({
        title: 'Laravel Table',
        headLinks,
        bodyScripts,
        pageHeading: 'Laravel Blade Table',
        activeNav: 'table',
        navLinks,
        mainHtml: renderTableMain()
      }),
      'utf8'
    );
    fs.writeFileSync(path.join(viewsDir, 'fragment.blade.php'), renderDynamicFragment(), 'utf8');

    fs.writeFileSync(
      path.join(appDir, 'routes/web.php'),
      `<?php

use Illuminate\\Support\\Facades\\Route;

Route::get('/', fn () => view('shell'));
Route::get('/shell', fn () => view('shell'));
Route::get('/form', fn () => view('form'));
Route::get('/table', fn () => view('table'));
Route::get('/fragment', fn () => view('fragment'));
`,
      'utf8'
    );

    serveProc = spawnBackground('php', ['artisan', 'serve', '--host=127.0.0.1', '--port=8181'], { cwd: appDir });
    serveProc.stdout.on('data', (d) => process.stdout.write(d));
    serveProc.stderr.on('data', (d) => process.stderr.write(d));

    const base = 'http://127.0.0.1:8181';
    await waitForHttpReady(`${base}/shell`);

    await runVerifier({
      stack: 'laravel',
      shell: `${base}/shell`,
      form: `${base}/form`,
      table: `${base}/table`,
      mode: 'http'
    });
  } finally {
    stopChild(serveProc);
    cleanupDir(tmpParent);
  }
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
