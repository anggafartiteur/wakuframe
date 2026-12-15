import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  renderDynamicFragment,
  renderFormMain,
  renderPageDocument,
  renderShellMain,
  renderTableMain
} from '../fixtures.mjs';
import { cleanupDir, runCmd, runCmdCapture, runVerifier } from '../utils.mjs';

const RELEASE_ZIP_URL = 'https://github.com/anggafartiteur/wakuframe/releases/download/v0.4.0/wakuframe-v0.4.0-dist.zip';

function inspectZipEntries(zipPath) {
  if (process.platform === 'win32') {
    const out = runCmdCapture('tar', ['-tf', zipPath]);
    return out.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  }
  const out = runCmdCapture('unzip', ['-Z1', zipPath]);
  return out.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}

function extractZip(zipPath, destDir) {
  if (process.platform === 'win32') {
    runCmd('tar', ['-xf', zipPath, '-C', destDir]);
    return;
  }
  runCmd('unzip', ['-q', '-o', zipPath, '-d', destDir]);
}

function startStaticServer(rootDir) {
  const mimeMap = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.json': 'application/json'
  };

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const cleanPath = (req.url || '/').split('?')[0];
      const rel = cleanPath === '/' ? 'shell.html' : cleanPath.replace(/^\/+/, '');
      const abs = path.resolve(rootDir, rel);
      if (!abs.startsWith(path.resolve(rootDir)) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }
      const ext = path.extname(abs).toLowerCase();
      res.statusCode = 200;
      res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
      fs.createReadStream(abs).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function main() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wk-stack-static-'));
  let server = null;

  try {
    const zipPath = path.join(tmpRoot, 'wakuframe-v0.4.0-dist.zip');
    console.log(`Downloading ${RELEASE_ZIP_URL}...`);
    const resp = await fetch(RELEASE_ZIP_URL, { redirect: 'follow' });
    assert.equal(resp.status, 200, `Expected HTTP 200 for ${RELEASE_ZIP_URL}, got ${resp.status}`);
    const zipBuf = Buffer.from(await resp.arrayBuffer());
    fs.writeFileSync(zipPath, zipBuf);

    const entries = inspectZipEntries(zipPath);
    assert.ok(entries.length > 0, 'Release zip archive is empty');
    assert.ok(entries[0].startsWith('dist/'), `Expected zip listing to start with "dist/", got "${entries[0]}"`);
    assert.ok(entries.includes('dist/wakuframe.min.css'), 'Release zip missing dist/wakuframe.min.css');
    assert.ok(entries.includes('dist/wakuframe.min.js'), 'Release zip missing dist/wakuframe.min.js');
    assert.ok(entries.includes('dist/themes/dark.min.css'), 'Release zip missing dist/themes/dark.min.css');
    console.log(`  [PASS] Release zip verified (${entries.length} entries, starts with "${entries[0]}")`);

    const siteDir = path.join(tmpRoot, 'site');
    fs.mkdirSync(siteDir, { recursive: true });
    extractZip(zipPath, siteDir);

    const headLinks = [
      '<link rel="stylesheet" href="./dist/wakuframe.min.css">',
      '<link rel="stylesheet" href="./dist/themes/dark.min.css">'
    ].join('\n  ');
    const bodyScripts = '<script src="./dist/wakuframe.min.js"></script>';
    const navLinks = [
      { key: 'shell', href: './shell.html', label: 'Dashboard', icon: 'dashboard' },
      { key: 'form', href: './form.html', label: 'Form', icon: 'edit' },
      { key: 'table', href: './table.html', label: 'Table', icon: 'table' }
    ];

    const fragmentHtml = renderDynamicFragment();
    fs.writeFileSync(path.join(siteDir, 'fragment.html'), fragmentHtml, 'utf8');

    const extraAfterShell = `<template id="dynamic-fragment-tpl">${fragmentHtml}</template>`;

    fs.writeFileSync(
      path.join(siteDir, 'shell.html'),
      renderPageDocument({
        title: 'Shell',
        headLinks,
        bodyScripts,
        pageHeading: 'Static Release Shell',
        activeNav: 'shell',
        navLinks,
        mainHtml: renderShellMain('./fragment.html'),
        extraAfterShell
      }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(siteDir, 'form.html'),
      renderPageDocument({
        title: 'Form',
        headLinks,
        bodyScripts,
        pageHeading: 'Static Release Form',
        activeNav: 'form',
        navLinks,
        mainHtml: renderFormMain()
      }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(siteDir, 'table.html'),
      renderPageDocument({
        title: 'Table',
        headLinks,
        bodyScripts,
        pageHeading: 'Static Release Table',
        activeNav: 'table',
        navLinks,
        mainHtml: renderTableMain()
      }),
      'utf8'
    );

    const started = await startStaticServer(siteDir);
    server = started.server;
    const baseHttp = `http://127.0.0.1:${started.port}`;

    await runVerifier({
      stack: 'static-http',
      shell: `${baseHttp}/shell.html`,
      form: `${baseHttp}/form.html`,
      table: `${baseHttp}/table.html`,
      mode: 'http'
    });

    await runVerifier({
      stack: 'static-file',
      shell: pathToFileURL(path.join(siteDir, 'shell.html')).href,
      form: pathToFileURL(path.join(siteDir, 'form.html')).href,
      table: pathToFileURL(path.join(siteDir, 'table.html')).href,
      mode: 'file'
    });
  } finally {
    if (server) {
      await new Promise((r) => server.close(r));
    }
    cleanupDir(tmpRoot);
  }
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
