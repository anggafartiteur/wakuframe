import assert from 'node:assert/strict';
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
import {
  REPO_ROOT,
  cleanupDir,
  runCmd,
  runCmdCapture,
  runVerifier,
  spawnBackground,
  stopChild,
  waitForHttpReady
} from '../utils.mjs';

function detectPython() {
  for (const bin of process.platform === 'win32' ? ['python', 'python3'] : ['python3', 'python']) {
    try {
      runCmdCapture(bin, ['--version']);
      return bin;
    } catch {
      // try next candidate
    }
  }
  throw new Error('Python 3 binary not found in PATH');
}

async function main() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wk-stack-django-'));
  let serveProc = null;

  try {
    const py = detectPython();
    const venvDir = path.join(tmpRoot, 'venv');
    const appDir = path.join(tmpRoot, 'proj');
    fs.mkdirSync(appDir, { recursive: true });

    runCmd(py, ['-m', 'venv', venvDir]);

    const venvBin = process.platform === 'win32' ? path.join(venvDir, 'Scripts') : path.join(venvDir, 'bin');
    const venvPy = path.join(venvBin, process.platform === 'win32' ? 'python.exe' : 'python');

    runCmd(venvPy, ['-m', 'pip', 'install', '--upgrade', 'pip', 'django']);
    runCmd(venvPy, ['-m', 'django', 'startproject', 'siteproj', '.'], { cwd: appDir });
    runCmd(venvPy, ['manage.py', 'startapp', 'demo'], { cwd: appDir });

    const distPathStr = path.join(REPO_ROOT, 'dist').replace(/\\/g, '/');
    const settingsPath = path.join(appDir, 'siteproj/settings.py');
    let settings = fs.readFileSync(settingsPath, 'utf8');
    settings = settings.replace(
      'ALLOWED_HOSTS = []',
      "ALLOWED_HOSTS = ['127.0.0.1', 'localhost']"
    );
    settings = settings.replace(
      "'django.contrib.staticfiles',",
      "'django.contrib.staticfiles',\n    'demo',"
    );
    settings = settings.replace(
      "'DIRS': [],",
      "'DIRS': [BASE_DIR / 'templates'],"
    );
    settings += `\nSTATIC_ROOT = BASE_DIR / 'staticfiles'\nSTATICFILES_DIRS = [('wakuframe', r'${distPathStr}')]\n`;
    fs.writeFileSync(settingsPath, settings, 'utf8');

    fs.writeFileSync(
      path.join(appDir, 'demo/views.py'),
      `from django.shortcuts import render

def shell_view(request):
    return render(request, 'shell.html')

def form_view(request):
    return render(request, 'form.html')

def table_view(request):
    return render(request, 'table.html')

def fragment_view(request):
    return render(request, 'fragment.html')
`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(appDir, 'siteproj/urls.py'),
      `from django.urls import path
from demo import views

urlpatterns = [
    path('', views.shell_view),
    path('shell/', views.shell_view),
    path('form/', views.form_view),
    path('table/', views.table_view),
    path('fragment/', views.fragment_view),
]
`,
      'utf8'
    );

    const tplDir = path.join(appDir, 'templates');
    fs.mkdirSync(tplDir, { recursive: true });

    const headLinks = [
      '<link rel="stylesheet" href="{% static \'wakuframe/wakuframe.min.css\' %}">',
      '<link rel="stylesheet" href="{% static \'wakuframe/themes/dark.min.css\' %}">'
    ].join('\n  ');
    const bodyScripts = '<script src="{% static \'wakuframe/wakuframe.min.js\' %}"></script>';
    const navLinks = [
      { key: 'shell', href: '/shell/', label: 'Dashboard', icon: 'dashboard' },
      { key: 'form', href: '/form/', label: 'Form', icon: 'edit' },
      { key: 'table', href: '/table/', label: 'Table', icon: 'table' }
    ];

    fs.writeFileSync(
      path.join(tplDir, 'shell.html'),
      '{% load static %}\n' +
        renderPageDocument({
          title: 'Django Shell',
          headLinks,
          bodyScripts,
          pageHeading: 'Django Template Shell',
          activeNav: 'shell',
          navLinks,
          mainHtml: renderShellMain('/fragment/')
        }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(tplDir, 'form.html'),
      '{% load static %}\n' +
        renderPageDocument({
          title: 'Django Form',
          headLinks,
          bodyScripts,
          pageHeading: 'Django Template Form',
          activeNav: 'form',
          navLinks,
          mainHtml: renderFormMain()
        }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(tplDir, 'table.html'),
      '{% load static %}\n' +
        renderPageDocument({
          title: 'Django Table',
          headLinks,
          bodyScripts,
          pageHeading: 'Django Template Table',
          activeNav: 'table',
          navLinks,
          mainHtml: renderTableMain()
        }),
      'utf8'
    );
    fs.writeFileSync(path.join(tplDir, 'fragment.html'), renderDynamicFragment(), 'utf8');

    runCmd(venvPy, ['manage.py', 'collectstatic', '--noinput'], { cwd: appDir });
    assert.ok(
      fs.existsSync(path.join(appDir, 'staticfiles/wakuframe/wakuframe.min.css')),
      'collectstatic failed to copy wakuframe.min.css into staticfiles/'
    );

    serveProc = spawnBackground(venvPy, ['manage.py', 'runserver', '127.0.0.1:8282', '--noreload', '--insecure'], {
      cwd: appDir
    });
    serveProc.stdout.on('data', (d) => process.stdout.write(d));
    serveProc.stderr.on('data', (d) => process.stderr.write(d));

    const base = 'http://127.0.0.1:8282';
    await waitForHttpReady(`${base}/shell/`);

    await runVerifier({
      stack: 'django',
      shell: `${base}/shell/`,
      form: `${base}/form/`,
      table: `${base}/table/`,
      mode: 'http'
    });
  } finally {
    stopChild(serveProc);
    cleanupDir(tmpRoot);
  }
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
