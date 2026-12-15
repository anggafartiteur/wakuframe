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
import { cleanupDir, runCmd, runVerifier, spawnBackground, stopChild, waitForHttpReady } from '../utils.mjs';

async function main() {
  const appDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wk-stack-vite-'));
  let previewProc = null;

  try {
    fs.mkdirSync(path.join(appDir, 'src'), { recursive: true });
    fs.mkdirSync(path.join(appDir, 'public'), { recursive: true });

    fs.writeFileSync(
      path.join(appDir, 'package.json'),
      JSON.stringify(
        {
          name: 'wakuframe-vite-smoke',
          private: true,
          version: '0.0.0',
          type: 'module',
          scripts: {
            build: 'vite build',
            preview: 'vite preview --host 127.0.0.1 --port 4173 --strictPort'
          },
          dependencies: {
            wakuframe: 'github:anggafartiteur/wakuframe#v0.4.0'
          },
          devDependencies: {
            vite: '^5.4.14'
          }
        },
        null,
        2
      ),
      'utf8'
    );

    fs.writeFileSync(
      path.join(appDir, 'vite.config.js'),
      `import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        form: resolve(__dirname, 'form.html'),
        table: resolve(__dirname, 'table.html')
      }
    }
  }
});
`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(appDir, 'src/main.js'),
      `import 'wakuframe/core.css/min';
import 'wakuframe/components/forms.min.css';
import 'wakuframe/components/data-display.min.css';
import 'wakuframe/components/feedback.min.css';
import 'wakuframe/themes/dark.min.css';
import Wakuframe from 'wakuframe';

window.Wakuframe = Wakuframe;
`,
      'utf8'
    );

    fs.writeFileSync(path.join(appDir, 'public/fragment.html'), renderDynamicFragment(), 'utf8');

    const navLinks = [
      { key: 'shell', href: '/index.html', label: 'Dashboard', icon: 'dashboard' },
      { key: 'form', href: '/form.html', label: 'Form', icon: 'edit' },
      { key: 'table', href: '/table.html', label: 'Table', icon: 'table' }
    ];
    const bodyScripts = '<script type="module" src="/src/main.js"></script>';

    fs.writeFileSync(
      path.join(appDir, 'index.html'),
      renderPageDocument({
        title: 'Vite Shell',
        headLinks: '',
        bodyScripts,
        pageHeading: 'Vite Production Shell',
        activeNav: 'shell',
        navLinks,
        mainHtml: renderShellMain('/fragment.html')
      }),
      'utf8'
    );

    fs.writeFileSync(
      path.join(appDir, 'form.html'),
      renderPageDocument({
        title: 'Vite Form',
        headLinks: '',
        bodyScripts,
        pageHeading: 'Vite Production Form',
        activeNav: 'form',
        navLinks,
        mainHtml: renderFormMain()
      }),
      'utf8'
    );

    fs.writeFileSync(
      path.join(appDir, 'table.html'),
      renderPageDocument({
        title: 'Vite Table',
        headLinks: '',
        bodyScripts,
        pageHeading: 'Vite Production Table',
        activeNav: 'table',
        navLinks,
        mainHtml: renderTableMain()
      }),
      'utf8'
    );

    runCmd('npm', ['install', '--no-audit', '--no-fund'], { cwd: appDir });
    const viteBin = path.join(appDir, 'node_modules/vite/bin/vite.js');
    runCmd(process.execPath, [viteBin, 'build'], { cwd: appDir });

    previewProc = spawnBackground(process.execPath, [viteBin, 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], {
      cwd: appDir
    });
    previewProc.stdout.on('data', (d) => process.stdout.write(d));
    previewProc.stderr.on('data', (d) => process.stderr.write(d));

    const base = 'http://127.0.0.1:4173';
    await waitForHttpReady(`${base}/index.html`);

    await runVerifier({
      stack: 'vite',
      shell: `${base}/index.html`,
      form: `${base}/form.html`,
      table: `${base}/table.html`,
      mode: 'http'
    });
  } finally {
    stopChild(previewProc);
    cleanupDir(appDir);
  }
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
