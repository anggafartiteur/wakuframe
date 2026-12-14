import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marked } from 'marked';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SITE_BASE_URL = 'https://anggafartiteur.github.io/wakuframe';
const REPO_URL = 'https://github.com/anggafartiteur/wakuframe';
const TRAKTEER_URL = 'https://trakteer.id/anggafartiteur';

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8'));
}

function ensureDir(dirAbs) {
  fs.mkdirSync(dirAbs, { recursive: true });
}

function writeOutput(relPath, content) {
  const abs = path.join(ROOT_DIR, relPath);
  ensureDir(path.dirname(abs));
  fs.writeFileSync(abs, content, 'utf8');
  return relPath;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getRelRoot(relPath) {
  const dir = path.posix.dirname(relPath.replace(/\\/g, '/'));
  if (!dir || dir === '.') {
    return '';
  }
  const depth = dir.split('/').filter(Boolean).length;
  return '../'.repeat(depth);
}

function icon(name) {
  return `<svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-${escapeHtml(name)}"></use></svg>`;
}

function copySiteAssets() {
  ensureDir(path.join(ROOT_DIR, 'assets/site/screenshots'));
  fs.copyFileSync(
    path.join(ROOT_DIR, 'site/css/site.css'),
    path.join(ROOT_DIR, 'assets/site/site.css')
  );
  fs.copyFileSync(
    path.join(ROOT_DIR, 'site/js/site.js'),
    path.join(ROOT_DIR, 'assets/site/site.js')
  );
}

async function generateOgBanner(cfg) {
  const ogOutPath = path.join(ROOT_DIR, 'assets/site/og-wakuframe.png');
  const shouldBuildOg = process.argv.includes('--og') || !fs.existsSync(ogOutPath);
  if (!shouldBuildOg) {
    return;
  }

  const { chromium } = await import('playwright');
  const tmpHtmlPath = path.join(ROOT_DIR, 'assets/site/_og-template.tmp.html');
  const cssHref = pathToFileURL(path.join(ROOT_DIR, 'dist/wakuframe.min.css')).href;
  const siteCssHref = pathToFileURL(path.join(ROOT_DIR, 'assets/site/site.css')).href;

  const ogHtml = `<!DOCTYPE html>
<html lang="en" data-wk-theme="default">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="${escapeHtml(cssHref)}">
  <link rel="stylesheet" href="${escapeHtml(siteCssHref)}">
</head>
<body class="wk-p-10">
  <main class="wk-container">
    <div class="wk-card">
      <div class="wk-card-header">
        <div class="wk-flex wk-items-center wk-gap-3">
          <span class="wk-brand-mark">${escapeHtml(cfg.brandShort)}</span>
          <strong class="wk-text-2xl">${escapeHtml(cfg.brandName)}</strong>
        </div>
        <div class="wk-flex wk-items-center wk-gap-2">
          <span class="wk-badge wk-badge--primary">v${escapeHtml(cfg.version)}</span>
          <span class="wk-badge wk-badge--outline">MIT License</span>
        </div>
      </div>
      <div class="wk-card-body">
        <div class="wk-hero-grid">
          <div class="wk-flex wk-flex-col wk-gap-4">
            <span class="wk-site-kicker">Neo-Brutalist Admin UI Kit</span>
            <h1 class="wk-hero-title">Plain HTML, CSS &amp; a little JS.</h1>
            <p class="wk-hero-desc">No framework required. Works over file:// and behind any backend.</p>
            <div class="wk-flex wk-flex-wrap wk-gap-2">
              <span class="wk-badge wk-badge--success">Zero Runtime Deps</span>
              <span class="wk-badge wk-badge--info">WCAG AA Contrast</span>
              <span class="wk-badge wk-badge--accent">3 Themes</span>
            </div>
          </div>
          <div class="wk-flex wk-flex-col wk-gap-4">
            <div class="wk-stat-card">
              <div class="wk-stat-header">
                <span class="wk-stat-label">Payload</span>
                <span class="wk-badge wk-badge--primary">Gzipped</span>
              </div>
              <div class="wk-stat-value">~10 KB CSS</div>
              <div class="wk-stat-footer">
                <span class="wk-stat-delta wk-stat-delta--up">0 runtime dependencies</span>
              </div>
            </div>
            <div class="wk-alert wk-alert--info">
              <div class="wk-alert-body">
                <p class="wk-alert-title">Chromium Verified 320px – 1440px</p>
                <p class="wk-alert-desc">Static HTML, @layer CSS tokens, and progressive IIFE/ESM JavaScript.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="wk-card-footer">
        <span class="wk-font-mono wk-text-sm">anggafartiteur.github.io/wakuframe</span>
        <span class="wk-font-mono wk-text-sm">by Wakuteka</span>
      </div>
    </div>
  </main>
</body>
</html>`;

  fs.writeFileSync(tmpHtmlPath, ogHtml, 'utf8');
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1200, height: 630 } });
    const page = await context.newPage();
    await page.goto(pathToFileURL(tmpHtmlPath).href, { waitUntil: 'load' });
    await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
    await page.screenshot({ path: ogOutPath });
    await context.close();
  } finally {
    await browser.close();
    if (fs.existsSync(tmpHtmlPath)) {
      fs.unlinkSync(tmpHtmlPath);
    }
  }
}

function renderLayout(opts) {
  const {
    cfg,
    lang,
    relRoot,
    pageTitle,
    description,
    canonicalPath,
    enHref,
    idHref,
    enCanonicalPath,
    idCanonicalPath,
    activeNav,
    navBase,
    bodyHtml
  } = opts;

  const isId = lang === 'id';
  const toCanonicalUrl = (p) => `${SITE_BASE_URL}/${p}`.replace(/\/index\.html$/, '/');
  const canonicalUrl = toCanonicalUrl(canonicalPath);
  const enFullUrl = toCanonicalUrl(enCanonicalPath);
  const idFullUrl = toCanonicalUrl(idCanonicalPath);
  const ogImageUrl = `${SITE_BASE_URL}/assets/site/og-wakuframe.png`;

  const labels = isId
    ? {
        skip: 'Langsung ke konten utama',
        navLabel: 'Navigasi utama',
        menuOpen: 'Buka menu navigasi',
        menuClose: 'Tutup menu navigasi',
        menuTitle: 'Menu',
        home: 'Beranda',
        demo: 'Demo Langsung',
        install: 'Instalasi',
        docs: 'Panduan',
        support: 'Dukung di Trakteer',
        langSwitchLabel: 'Pilihan bahasa',
        footerColProduct: 'Kit & Demo',
        footerColResources: 'Sumber Daya',
        footerColProject: 'Proyek',
        footerShowcase: 'Pameran Komponen',
        footerDemoHub: 'Pusat Demo',
        footerInstallDoc: 'Panduan Instalasi',
        footerKnownIssues: 'Isu Diketahui',
        footerChangelog: 'Catatan Perubahan',
        footerLicense: 'Lisensi MIT',
        footerNotices: 'Pemberitahuan Pihak Ketiga',
        footerRepo: 'Repositori GitHub',
        footerSummary: 'Kit UI admin neo-brutalist dalam HTML, CSS, dan sedikit JS. Tetap gratis dan berlisensi MIT.',
        footerBy: 'oleh Wakuteka'
      }
    : {
        skip: 'Skip to main content',
        navLabel: 'Primary navigation',
        menuOpen: 'Open navigation menu',
        menuClose: 'Close navigation menu',
        menuTitle: 'Menu',
        home: 'Home',
        demo: 'Live Demo',
        install: 'Install',
        docs: 'Docs',
        support: 'Support on Trakteer',
        langSwitchLabel: 'Language selector',
        footerColProduct: 'Kit & Demos',
        footerColResources: 'Resources',
        footerColProject: 'Project',
        footerShowcase: 'Component Showcase',
        footerDemoHub: 'Demo Hub',
        footerInstallDoc: 'Installation Guide',
        footerKnownIssues: 'Known Issues',
        footerChangelog: 'Changelog',
        footerLicense: 'MIT License',
        footerNotices: 'Third-Party Notices',
        footerRepo: 'GitHub Repository',
        footerSummary: 'A neo-brutalist admin UI kit in plain HTML, CSS, and a little JavaScript. Free and MIT-licensed.',
        footerBy: 'by Wakuteka'
      };

  const homeHref = isId ? `${relRoot}id/index.html` : `${relRoot}index.html`;
  const demoHref = isId ? `${relRoot}id/demo/index.html` : `${relRoot}demo/index.html`;
  const installHref = navBase === 'landing' ? '#install' : `${homeHref}#install`;
  const docsHref = `${relRoot}docs/INSTALLATION.md`;

  const navItems = [
    { key: 'home', label: labels.home, href: homeHref },
    { key: 'demo', label: labels.demo, href: demoHref },
    { key: 'install', label: labels.install, href: installHref },
    { key: 'docs', label: labels.docs, href: docsHref }
  ];

  const navLinksHtml = navItems
    .map((item) => {
      const activeCls = activeNav === item.key ? ' wk-site-nav-link--active' : '';
      const currentAttr = activeNav === item.key ? ' aria-current="page"' : '';
      return `<li><a class="wk-site-nav-link${activeCls}" href="${escapeHtml(item.href)}"${currentAttr}>${escapeHtml(item.label)}</a></li>`;
    })
    .join('\n            ');

  const enActiveCls = !isId ? ' wk-lang-link--active' : '';
  const idActiveCls = isId ? ' wk-lang-link--active' : '';

  return `<!DOCTYPE html>
<html lang="${lang}" data-wk-theme="default">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="wk-page-title" content="${escapeHtml(pageTitle)}">
  <title>${escapeHtml(pageTitle)} — ${escapeHtml(cfg.brandName)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(pageTitle)} — ${escapeHtml(cfg.brandName)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)} — ${escapeHtml(cfg.brandName)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(enFullUrl)}">
  <link rel="alternate" hreflang="id" href="${escapeHtml(idFullUrl)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(enFullUrl)}">
  <link rel="icon" type="image/svg+xml" href="${relRoot}assets/site/favicon.svg">
  <link rel="stylesheet" href="${relRoot}dist/wakuframe.min.css">
  <link id="wk-site-theme-css" rel="stylesheet" href="${relRoot}dist/themes/default.min.css">
  <link rel="stylesheet" href="${relRoot}assets/site/site.css">
</head>
<body data-wk-site-root="${relRoot}">
  <a class="wk-site-skip" href="#main-content">${escapeHtml(labels.skip)}</a>

  <header class="wk-site-header">
    <div class="wk-site-nav-backdrop" data-wk-site-nav-backdrop aria-hidden="true"></div>
    <div class="wk-site-header-inner">
      <a class="wk-site-brand" href="${escapeHtml(homeHref)}">
        <span class="wk-brand-mark" data-wk-brand-short>${escapeHtml(cfg.brandShort)}</span>
        <span class="wk-site-brand-meta">
          <span class="wk-site-brand-name" data-wk-brand>${escapeHtml(cfg.brandName)}</span>
          <span class="wk-site-brand-ver">v<span data-wk-version>${escapeHtml(cfg.version)}</span></span>
        </span>
      </a>

      <nav id="wk-site-nav" class="wk-site-nav" aria-label="${escapeHtml(labels.navLabel)}">
        <div class="wk-site-nav-head">
          <span class="wk-font-mono wk-font-black wk-text-sm wk-uppercase">${escapeHtml(labels.menuTitle)}</span>
          <button type="button" class="wk-site-nav-close" data-wk-site-menu-close aria-label="${escapeHtml(labels.menuClose)}">
            ${icon('x')}
          </button>
        </div>
        <ul class="wk-site-nav-links">
            ${navLinksHtml}
        </ul>
        <div class="wk-site-nav-mobile-support">
          <a class="wk-btn wk-btn--primary wk-w-full" href="${TRAKTEER_URL}" target="_blank" rel="noopener noreferrer">
            ${icon('bell')}
            <span>${escapeHtml(labels.support)}</span>
          </a>
        </div>
      </nav>

      <div class="wk-site-header-actions">
        <div class="wk-lang-switch" role="group" aria-label="${escapeHtml(labels.langSwitchLabel)}">
          <a class="wk-lang-link${enActiveCls}" href="${escapeHtml(enHref)}" hreflang="en" lang="en"${!isId ? ' aria-current="true"' : ''}>EN</a>
          <a class="wk-lang-link${idActiveCls}" href="${escapeHtml(idHref)}" hreflang="id" lang="id"${isId ? ' aria-current="true"' : ''}>ID</a>
        </div>
        <a class="wk-btn wk-btn--sm wk-btn--secondary wk-site-header-support" href="${TRAKTEER_URL}" target="_blank" rel="noopener noreferrer">
          <span>${escapeHtml(labels.support)}</span>
        </a>
        <button type="button" class="wk-site-menu-btn" data-wk-site-menu-toggle aria-expanded="false" aria-controls="wk-site-nav" aria-label="${escapeHtml(labels.menuOpen)}">
          ${icon('menu')}
        </button>
      </div>
    </div>
  </header>

  <main id="main-content">
    ${bodyHtml}
  </main>

  <footer class="wk-site-footer">
    <div class="wk-container">
      <div class="wk-site-footer-grid">
        <div>
          <div class="wk-flex wk-items-center wk-gap-3 wk-mb-3">
            <span class="wk-brand-mark" data-wk-brand-short>${escapeHtml(cfg.brandShort)}</span>
            <div>
              <strong class="wk-text-lg" data-wk-brand>${escapeHtml(cfg.brandName)}</strong>
              <div class="wk-text-xs wk-font-mono wk-text-muted">v<span data-wk-version>${escapeHtml(cfg.version)}</span></div>
            </div>
          </div>
          <p class="wk-text-sm wk-text-muted">${escapeHtml(labels.footerSummary)}</p>
        </div>

        <div>
          <h2 class="wk-text-sm wk-font-mono wk-uppercase wk-mb-3">${escapeHtml(labels.footerColProduct)}</h2>
          <ul class="wk-site-footer-list">
            <li><a class="wk-site-footer-link" href="${escapeHtml(demoHref)}">${escapeHtml(labels.footerDemoHub)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}pages/showcase.html">${escapeHtml(labels.footerShowcase)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}docs/INSTALLATION.md">${escapeHtml(labels.footerInstallDoc)}</a></li>
          </ul>
        </div>

        <div>
          <h2 class="wk-text-sm wk-font-mono wk-uppercase wk-mb-3">${escapeHtml(labels.footerColProject)}</h2>
          <ul class="wk-site-footer-list">
            <li><a class="wk-site-footer-link" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(labels.footerRepo)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}KNOWN-ISSUES.md">${escapeHtml(labels.footerKnownIssues)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}CHANGELOG.md">${escapeHtml(labels.footerChangelog)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}LICENSE">${escapeHtml(labels.footerLicense)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}THIRD-PARTY-NOTICES.md">${escapeHtml(labels.footerNotices)}</a></li>
            <li><a class="wk-site-footer-link" href="${TRAKTEER_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(labels.support)}</a></li>
          </ul>
        </div>
      </div>

      <div class="wk-site-footer-bottom">
        <p class="wk-mb-0">&copy; <span data-wk-year>${escapeHtml(cfg.copyrightYear)}</span> <strong data-wk-brand>${escapeHtml(cfg.brandName)}</strong> &middot; ${escapeHtml(labels.footerBy)} &middot; MIT License</p>
        <p class="wk-mb-0 wk-font-mono wk-text-xs">v<span data-wk-version>${escapeHtml(cfg.version)}</span> (pre-1.0)</p>
      </div>
    </div>
  </footer>

  <script src="${relRoot}dist/wakuframe.min.js" defer></script>
  <script src="${relRoot}assets/site/site.js" defer></script>
</body>
</html>
`;
}

function renderLandingPage(cfg, lang, relRoot) {
  const isId = lang === 'id';
  const idPrefix = isId ? 'id-' : '';
  const demoUrl = isId ? 'demo/index.html' : 'demo/index.html';
  const releaseUrl = `${REPO_URL}/releases/tag/v${cfg.version}`;
  const cdnCssUrl = `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v${cfg.version}/dist/wakuframe.min.css`;
  const cdnJsUrl = `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@v${cfg.version}/dist/wakuframe.min.js`;

  const cdnSnippet = `&lt;link rel="stylesheet" href="${escapeHtml(cdnCssUrl)}"&gt;
&lt;script src="${escapeHtml(cdnJsUrl)}" defer&gt;&lt;/script&gt;`;

  const plainHtmlSnippet = `&lt;!DOCTYPE html&gt;
&lt;html lang="${lang}" data-wk-theme="default"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"&gt;
  &lt;title&gt;Admin — Wakuframe&lt;/title&gt;
  &lt;link rel="stylesheet" href="dist/wakuframe.min.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="wk-shell"&gt;...&lt;/div&gt;
  &lt;script src="dist/wakuframe.min.js" defer&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;`;

  const copyText = isId
    ? {
        heroKicker: `Pra-1.0 (v${cfg.version}) · Lisensi MIT`,
        heroTitle: 'Kit UI admin neo-brutalist dalam HTML polos, CSS, dan sedikit JavaScript. Tanpa perlu framework.',
        heroDesc: 'Dibuat dari nol dengan kelas berawalan wk- dan token CSS @layer. Jalan langsung lewat file://, server statis, atau di belakang backend apa pun.',
        heroCtaDemo: 'Lihat demo langsung',
        heroCtaStart: 'Mulai sekarang',
        heroCtaSupport: 'Dukung di Trakteer',
        heroBadges: ['0 Dependensi Runtime', 'Siap file://', '3 Tema Bawaan'],
        shotLabel: 'pages/dashboard.html · 1440px',
        shotAlt: 'Tangkapan layar halaman dashboard Wakuframe pada lebar desktop 1440px menampilkan sidebar, kartu statistik, tabel, dan badge status.',
        shotCaption: 'Tangkapan layar asli dari pages/dashboard.html (Playwright Chromium, 1440px).',

        sec2Kicker: '01 · Apa yang Anda dapatkan',
        sec2Title: 'Komponen admin siap pakai yang dirender langsung dengan Wakuframe',
        sec2Lead: 'Shell tata letak, kontrol formulir, tabel responsif, komponen umpan balik, 6 halaman demo, dan token desain. Bagian di bawah ini memakai komponen Wakuframe asli.',
        stat1Label: 'Dependensi Runtime',
        stat1Val: '0',
        stat1Delta: 'HTML + CSS + JS murni',
        stat2Label: 'Ukuran CSS (gzip)',
        stat2Val: '~10 KB',
        stat2Delta: 'Batas QA <= 12 KB',
        stat3Label: 'Ikon SVG Bawaan',
        stat3Val: '34',
        stat3Delta: 'Simbol geometris wk-icon-*',
        tab1Label: 'Shell & Umpan Balik',
        tab2Label: 'Formulir & Progres',
        tab3Label: 'Token & Halaman Demo',
        tab1AlertTitle: 'Komponen interaktif berjalan tanpa framework',
        tab1AlertDesc: 'Tab, modal, dropdown, toast, dan drawer sidebar diinisialisasi otomatis lewat Wakuframe.init() serta mendukung subtree dinamis.',
        tab1BtnsLabel: 'Aksi cepat:',
        tab1Btn1: 'Aksi Utama',
        tab1Btn2: 'Sekunder',
        tab1Btn3: 'Aksen',
        tab1Badge1: 'Aktif',
        tab1Badge2: 'Peringatan',
        tab1Badge3: 'Berhasil',
        tab2FieldLabel: 'Contoh Input Teks',
        tab2FieldPlaceholder: 'mis. admin-proyek-internal',
        tab2FieldHelp: 'Ukuran teks otomatis 16px pada viewport mobile untuk kenyamanan input.',
        tab2ProgressLabel: 'Contoh Progres Implementasi (75%)',
        tab3Desc: 'Semua warna, jarak, batas, dan bayangan berasal dari token --wk-raw-* dan --wk-*. Halaman demo mencakup dashboard, daftar data, formulir, login, 404, dan showcase.',
        tab3Btn: 'Buka Pameran Komponen',

        sec3Kicker: '02 · Mengapa ada & untuk siapa',
        sec3Title: 'Dibuat untuk backend server-rendered dan alat internal',
        sec3Lead: 'Banyak panel admin tidak membutuhkan SPA berat atau pipeline bundler yang rumit. Wakuframe dirancang agar mudah dipasang di proyek baru maupun lama.',
        whoCards: [
          {
            title: 'Aplikasi Server-Rendered',
            desc: 'Tempelkan dist/wakuframe.min.css dan dist/wakuframe.min.js ke template PHP (Laravel, CodeIgniter), Python (Django, Flask, FastAPI), Go, Rails, Java, atau .NET.',
            badge: 'SSR Ramah Backend'
          },
          {
            title: 'HTML Statis & file://',
            desc: 'Buka langsung dari sistem berkas tanpa server lokal atau langkah kompilasi. Cocok untuk prototipe cepat, dokumentasi internal, dan alat offline.',
            badge: 'Tanpa Build Step'
          },
          {
            title: 'Kustomisasi Tanpa Edit Inti',
            desc: 'Arsitektur @layer tokens, base, layout, components, utilities, overrides memungkinkan Anda menimpa variabel --wk-* atau menambah ekstensi secara bersih.',
            badge: 'Arsitektur @layer'
          }
        ],

        sec4Kicker: '03 · Pasang di mana saja',
        sec4Title: 'Gunakan metode distribusi yang sudah tersedia hari ini',
        sec4Lead: 'Di bawah ini hanya jalur instalasi yang sudah aktif sekarang. Paket registri publik sedang disiapkan dan belum dipublikasikan.',
        installGhTitle: '1. Unduh Rilis GitHub',
        installGhDesc: 'Ambil arsip rilis v' + cfg.version + ' langsung dari GitHub Releases dan salin folder dist/ ke proyek Anda.',
        installGhBtn: 'Unduh Rilis v' + cfg.version,
        installCdnTitle: '2. CDN jsDelivr (Jalur GitHub)',
        installCdnCodeTitle: 'HTML · CDN jsDelivr v' + cfg.version,
        installHtmlTitle: '3. Salin HTML Polos (dist/)',
        installHtmlCodeTitle: 'HTML · Templat Minimal file://',
        copyBtn: 'Salin',
        copiedBtn: 'Tersalin',
        registryTitle: 'Status Paket Registri (Belum Dipublikasikan)',
        registryNote: 'Jangan jalankan perintah instalasi registri dulu — paket berikut masih berstatus Segera hadir (belum dipublikasikan):',
        registryItems: [
          'npm (wakuframe) — Segera hadir (belum dipublikasikan ke npmjs.com)',
          'Packagist (wakuframe/wakuframe-php) — Segera hadir (belum dipublikasikan ke Packagist)',
          'PyPI (wakuframe-static) — Segera hadir (belum dipublikasikan ke PyPI)'
        ],
        installLinksTitle: 'Lihat panduan lengkap:',
        installLinkGuide: 'Panduan Instalasi',
        installLinkPlain: 'Starter HTML Polos',
        installLinkCdn: 'Catatan CDN & SRI',

        sec5Kicker: '04 · Ramah mobile & aksesibel',
        sec5Title: 'Terverifikasi di Chromium, jujur tentang batasannya',
        sec5Lead: 'Setiap klaim di sini merujuk langsung pada hasil pemeriksaan qa.mjs dan qa-render.mjs pada Chromium headless.',
        a11yVerifiedTitle: 'Yang sudah diverifikasi (Chromium)',
        a11yVerifiedItems: [
          '0 luapan horizontal di Playwright Chromium headless pada lebar 320px, 375px, 414px, 768px, 1024px, dan 1440px.',
          'Emulasi sentuh 375px: target sentuh interaktif >= 44x44px, input mobile 16px, tabel bertumpuk .wk-table--stack, dan .wk-bottom-nav.',
          'Kontras WCAG AA terprogram >= 4.5:1 di seluruh pasangan warna pada tema default, dark, dan mint.',
          'Outline :focus-visible, struktur landmark semantik, dan dukungan prefers-reduced-motion.'
        ],
        a11yLimitTitle: 'Batasan verifikasi saat ini',
        a11yLimitDesc: 'Firefox dan WebKit/Safari belum diverifikasi di lingkungan QA saat ini karena biner peramban tersebut belum terpasang. Kami tidak mengklaim pengujian perangkat iOS/Safari sampai pengujian nyata dilakukan.',
        a11yLinkIssues: 'Baca Isu Diketahui',
        a11yLinkShowcase: 'Lihat Pameran Komponen',

        sec6Kicker: '05 · Mudah diganti tema',
        sec6Title: 'Coba penggantian tema langsung di halaman ini',
        sec6Lead: 'Wakuframe menyertakan 3 tema kontras tinggi: Default, Dark, dan Mint. Klik tombol di bawah untuk mengganti stylesheet tema secara langsung tanpa memuat ulang halaman.',
        themeLabel: 'Tema aktif:',
        themeBtns: { default: 'Default', dark: 'Dark', mint: 'Mint' },
        themePreviewTitle: 'Pratinjau Komponen Langsung',
        themePreviewDesc: 'Kartu, badge, alert, dan tombol ini otomatis menyesuaikan token warna dari tema yang Anda pilih.',
        themePreviewAlertTitle: 'Kontras terjaga di semua tema',
        themePreviewAlertDesc: 'Semua pasangan teks dan latar pada Default, Dark, dan Mint memenuhi rasio kontras >= 4.5:1.',

        sec7Kicker: '06 · Status & peta jalan',
        sec7Title: 'Status pra-1.0 dan langkah berikutnya',
        sec7Lead: 'Wakuframe saat ini berada pada versi v' + cfg.version + ' (pra-1.0). Nama kelas, token, dan API JavaScript masih dapat berubah sebelum rilis 1.0.',
        roadmapItems: [
          { tag: 'Aktif', title: 'Situs publik & dokumentasi dwibahasa', desc: 'Melengkapi halaman arahan EN/ID, pusat demo, serta dokumentasi komponen dan integrasi.' },
          { tag: 'Berikutnya', title: 'Publikasi registri paket', desc: 'Menerbitkan paket resmi ke npm, Packagist, dan PyPI setelah uji integrasi selesai.' },
          { tag: 'Terencana', title: 'Verifikasi CI Firefox & WebKit', desc: 'Menjalankan audit render visual lintas mesin Gecko dan WebKit di pipeline CI.' }
        ],
        changelogBtn: 'Baca CHANGELOG.md',

        sec8Kicker: '07 · Dukung proyek ini',
        sec8Title: 'Bantu menjaga Wakuframe tetap gratis dan berlisensi MIT',
        sec8Desc: 'Wakuframe dikembangkan secara terbuka dan gratis. Jika kit UI ini membantu pekerjaan Anda, dukungan sukarela melalui Trakteer membantu mendanai waktu pengembangan, pengujian perangkat nyata (termasuk perangkat non-Chromium), dan penulisan dokumentasi.',
        sec8Note: 'Tanpa skrip pelacak atau widget pihak ketiga — hanya tautan langsung ke Trakteer. Wakuframe akan selalu gratis dan open-source di bawah lisensi MIT.',
        sec8Btn: 'Dukung di Trakteer'
      }
    : {
        heroKicker: `Pre-1.0 (v${cfg.version}) · MIT License`,
        heroTitle: 'A neo-brutalist admin UI kit in plain HTML, CSS, and a little JavaScript. No framework required.',
        heroDesc: 'Built clean-room with wk- prefixed classes and @layer CSS custom properties. Works directly over file://, on any static host, or behind any server-rendered backend.',
        heroCtaDemo: 'View live demo',
        heroCtaStart: 'Get started',
        heroCtaSupport: 'Support on Trakteer',
        heroBadges: ['0 Runtime Deps', 'file:// Ready', '3 Built-in Themes'],
        shotLabel: 'pages/dashboard.html · 1440px',
        shotAlt: 'Screenshot of the Wakuframe dashboard demo page at 1440px desktop width showing sidebar navigation, stat cards, table, and status badges.',
        shotCaption: 'Real screenshot from pages/dashboard.html (Playwright headless Chromium, 1440px).',

        sec2Kicker: '01 · What you get',
        sec2Title: 'Admin UI building blocks rendered with real Wakuframe components',
        sec2Lead: 'Responsive layout shell, form controls, stacked mobile tables, feedback overlays, 6 demo pages, and semantic design tokens. Everything below is live Wakuframe markup.',
        stat1Label: 'Runtime Dependencies',
        stat1Val: '0',
        stat1Delta: 'Plain HTML + CSS + JS',
        stat2Label: 'CSS Payload (gzip)',
        stat2Val: '~10 KB',
        stat2Delta: 'QA budget <= 12 KB',
        stat3Label: 'Built-in SVG Icons',
        stat3Val: '34',
        stat3Delta: 'Geometric wk-icon-* symbols',
        tab1Label: 'Shell & Feedback',
        tab2Label: 'Forms & Progress',
        tab3Label: 'Tokens & Demo Pages',
        tab1AlertTitle: 'Interactive UI with zero framework runtime',
        tab1AlertDesc: 'Tabs, modals, dropdowns, toasts, and the mobile sidebar drawer initialize via Wakuframe.init() and support dynamic subtrees.',
        tab1BtnsLabel: 'Quick actions:',
        tab1Btn1: 'Primary Action',
        tab1Btn2: 'Secondary',
        tab1Btn3: 'Accent',
        tab1Badge1: 'Active',
        tab1Badge2: 'Warning',
        tab1Badge3: 'Verified',
        tab2FieldLabel: 'Sample Text Input',
        tab2FieldPlaceholder: 'e.g. internal-admin-portal',
        tab2FieldHelp: 'Automatically switches to 16px font size on mobile viewports for comfortable input.',
        tab2ProgressLabel: 'Sample Rollout Progress (75%)',
        tab3Desc: 'Every color, spacing step, border, and hard-offset shadow comes from --wk-raw-* and --wk-* tokens. Six demo pages cover dashboard, list, form, login, 404, and showcase.',
        tab3Btn: 'Open Component Showcase',

        sec3Kicker: '02 · Why it exists & who it is for',
        sec3Title: 'Built for server-rendered backends and internal tools',
        sec3Lead: 'Most internal dashboards do not need a heavy single-page app or complex bundler setup. Wakuframe drops straight into plain HTML or server templates.',
        whoCards: [
          {
            title: 'Server-Rendered Apps',
            desc: 'Drop dist/wakuframe.min.css and dist/wakuframe.min.js into PHP (Laravel, CodeIgniter), Python (Django, Flask, FastAPI), Go, Rails, Java, or .NET templates.',
            badge: 'Backend Friendly'
          },
          {
            title: 'Plain HTML & file://',
            desc: 'Open pages directly from disk without a local dev server or build step. Useful for fast prototypes, internal tools, and offline admin views.',
            badge: 'No Build Step'
          },
          {
            title: 'Extend Without Editing Core',
            desc: 'An explicit @layer tokens, base, layout, components, utilities, overrides cascade lets you retheme --wk-* tokens or add plugins cleanly.',
            badge: '@layer Cascade'
          }
        ],

        sec4Kicker: '03 · Install anywhere',
        sec4Title: 'Use distribution channels that work today',
        sec4Lead: 'Only currently active install paths are listed below. Public package registry releases are not published yet.',
        installGhTitle: '1. GitHub Release Download',
        installGhDesc: 'Download the v' + cfg.version + ' release archive from GitHub Releases and copy dist/ into your project.',
        installGhBtn: 'Download v' + cfg.version + ' Release',
        installCdnTitle: '2. jsDelivr CDN (GitHub Path)',
        installCdnCodeTitle: 'HTML · jsDelivr GitHub CDN v' + cfg.version,
        installHtmlTitle: '3. Plain HTML Copy (dist/)',
        installHtmlCodeTitle: 'HTML · Minimal file:// Template',
        copyBtn: 'Copy',
        copiedBtn: 'Copied',
        registryTitle: 'Package Registry Status (Not Yet Published)',
        registryNote: 'Do not run registry install commands yet — the following packages are coming soon and not yet published:',
        registryItems: [
          'npm (wakuframe) — Coming soon (not yet published to npmjs.com)',
          'Packagist (wakuframe/wakuframe-php) — Coming soon (not yet published to Packagist)',
          'PyPI (wakuframe-static) — Coming soon (not yet published to PyPI)'
        ],
        installLinksTitle: 'Explore installation files:',
        installLinkGuide: 'Installation Guide',
        installLinkPlain: 'Plain HTML Starter',
        installLinkCdn: 'CDN & SRI Notes',

        sec5Kicker: '04 · Mobile friendly & accessible',
        sec5Title: 'Chromium verified, transparent about what is not checked yet',
        sec5Lead: 'All compatibility claims below reflect automated checks executed by qa.mjs and qa-render.mjs in headless Chromium.',
        a11yVerifiedTitle: 'Verified today (Chromium)',
        a11yVerifiedItems: [
          '0 horizontal overflow in headless Playwright Chromium across 320px, 375px, 414px, 768px, 1024px, and 1440px viewports.',
          '375px touch emulation checks pass: >= 44x44px interactive touch targets, 16px mobile inputs, .wk-table--stack, and .wk-bottom-nav.',
          'Programmatic WCAG AA contrast >= 4.5:1 verified across default, dark, and mint semantic color pairs.',
          'Keyboard :focus-visible outlines, semantic landmarks, and prefers-reduced-motion support.'
        ],
        a11yLimitTitle: 'Current verification boundaries',
        a11yLimitDesc: 'Firefox and WebKit/Safari are not yet verified because those browser binaries are not installed in the current QA environment. No real-device iOS/Safari testing is claimed.',
        a11yLinkIssues: 'Read Known Issues',
        a11yLinkShowcase: 'View Component Showcase',

        sec6Kicker: '05 · Themeable',
        sec6Title: 'Test the live theme switcher on this page',
        sec6Lead: 'Wakuframe ships with 3 high-contrast themes: Default, Dark, and Mint. Click a theme below to swap the active theme stylesheet live.',
        themeLabel: 'Active theme:',
        themeBtns: { default: 'Default', dark: 'Dark', mint: 'Mint' },
        themePreviewTitle: 'Live Theme Preview',
        themePreviewDesc: 'This card, its badges, alert box, and buttons immediately reflect the active theme tokens.',
        themePreviewAlertTitle: 'Consistent contrast across themes',
        themePreviewAlertDesc: 'All Default, Dark, and Mint foreground/surface pairs are verified >= 4.5:1 WCAG AA contrast.',

        sec7Kicker: '06 · Status & roadmap',
        sec7Title: 'Pre-1.0 status and upcoming milestones',
        sec7Lead: 'Wakuframe is currently at v' + cfg.version + ' (pre-1.0). CSS classes, token names, and JavaScript APIs may still change before v1.0.0.',
        roadmapItems: [
          { tag: 'In Progress', title: 'Public site & bilingual documentation', desc: 'Expanding EN/ID guides, demo hub, component references, and framework integration pages.' },
          { tag: 'Next', title: 'Public registry publishing', desc: 'Publishing verified packages to npm, Packagist, and PyPI.' },
          { tag: 'Planned', title: 'Firefox & WebKit CI checks', desc: 'Adding Gecko and WebKit visual render verification to automated QA.' }
        ],
        changelogBtn: 'Read CHANGELOG.md',

        sec8Kicker: '07 · Support the project',
        sec8Title: 'Help keep Wakuframe free and MIT-licensed',
        sec8Desc: 'Wakuframe is built in the open with zero runtime dependencies. If it saves you time, voluntary support on Trakteer helps fund development time, real-device testing across browsers, and documentation.',
        sec8Note: 'No tracking widgets or third-party scripts — just a plain link to Trakteer. Wakuframe stays free and MIT-licensed.',
        sec8Btn: 'Support on Trakteer'
      };

  return `
    <section class="wk-hero">
      <div class="wk-container">
        <div class="wk-hero-grid">
          <div class="wk-hero-copy">
            <span class="wk-site-kicker">${escapeHtml(copyText.heroKicker)}</span>
            <h1 class="wk-hero-title">${escapeHtml(copyText.heroTitle)}</h1>
            <p class="wk-hero-desc">${escapeHtml(copyText.heroDesc)}</p>
            <div class="wk-hero-actions">
              <a class="wk-btn wk-btn--lg wk-btn--primary" href="${demoUrl}">
                ${icon('dashboard')}
                <span>${escapeHtml(copyText.heroCtaDemo)}</span>
              </a>
              <a class="wk-btn wk-btn--lg wk-btn--secondary" href="#install">
                ${icon('download')}
                <span>${escapeHtml(copyText.heroCtaStart)}</span>
              </a>
              <a class="wk-btn wk-btn--md wk-btn--ghost" href="${TRAKTEER_URL}" target="_blank" rel="noopener noreferrer">
                <span>${escapeHtml(copyText.heroCtaSupport)}</span>
              </a>
            </div>
            <div class="wk-hero-meta">
              ${copyText.heroBadges.map((b) => `<span class="wk-badge wk-badge--outline">${escapeHtml(b)}</span>`).join('\n              ')}
            </div>
          </div>

          <figure class="wk-site-shot">
            <div class="wk-site-shot-bar" aria-hidden="true">
              <span class="wk-site-shot-dots">
                <span class="wk-site-shot-dot"></span>
                <span class="wk-site-shot-dot wk-site-shot-dot--accent"></span>
                <span class="wk-site-shot-dot wk-site-shot-dot--success"></span>
              </span>
              <span class="wk-site-shot-label">${escapeHtml(copyText.shotLabel)}</span>
            </div>
            <img class="wk-site-shot-img" src="${relRoot}assets/site/screenshots/dashboard-1440px.png" alt="${escapeHtml(copyText.shotAlt)}" width="1440" height="900">
            <figcaption class="wk-site-shot-caption">${escapeHtml(copyText.shotCaption)}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="wk-site-section wk-site-section--subtle" id="components">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.sec2Kicker)}</span>
          <h2>${escapeHtml(copyText.sec2Title)}</h2>
          <p class="wk-site-lead">${escapeHtml(copyText.sec2Lead)}</p>
        </div>

        <div class="wk-grid wk-grid-cols-3 wk-gap-5 wk-mb-6">
          <div class="wk-stat-card">
            <div class="wk-stat-header">
              <span class="wk-stat-label">${escapeHtml(copyText.stat1Label)}</span>
              <span class="wk-stat-icon">${icon('check-circle')}</span>
            </div>
            <div class="wk-stat-value">${escapeHtml(copyText.stat1Val)}</div>
            <div class="wk-stat-footer">
              <span class="wk-stat-delta wk-stat-delta--up">${escapeHtml(copyText.stat1Delta)}</span>
            </div>
          </div>

          <div class="wk-stat-card">
            <div class="wk-stat-header">
              <span class="wk-stat-label">${escapeHtml(copyText.stat2Label)}</span>
              <span class="wk-stat-icon">${icon('download')}</span>
            </div>
            <div class="wk-stat-value">${escapeHtml(copyText.stat2Val)}</div>
            <div class="wk-stat-footer">
              <span class="wk-stat-delta">${escapeHtml(copyText.stat2Delta)}</span>
            </div>
          </div>

          <div class="wk-stat-card">
            <div class="wk-stat-header">
              <span class="wk-stat-label">${escapeHtml(copyText.stat3Label)}</span>
              <span class="wk-stat-icon">${icon('components')}</span>
            </div>
            <div class="wk-stat-value">${escapeHtml(copyText.stat3Val)}</div>
            <div class="wk-stat-footer">
              <span class="wk-stat-delta">${escapeHtml(copyText.stat3Delta)}</span>
            </div>
          </div>
        </div>

        <div class="wk-tabs" data-wk-tabs>
          <div class="wk-tab-list" role="tablist" aria-label="${escapeHtml(copyText.sec2Title)}">
            <button type="button" class="wk-tab wk-tab--active" role="tab" id="${idPrefix}tab-btn-1" aria-selected="true" aria-controls="${idPrefix}tab-panel-1">${escapeHtml(copyText.tab1Label)}</button>
            <button type="button" class="wk-tab" role="tab" id="${idPrefix}tab-btn-2" aria-selected="false" aria-controls="${idPrefix}tab-panel-2" tabindex="-1">${escapeHtml(copyText.tab2Label)}</button>
            <button type="button" class="wk-tab" role="tab" id="${idPrefix}tab-btn-3" aria-selected="false" aria-controls="${idPrefix}tab-panel-3" tabindex="-1">${escapeHtml(copyText.tab3Label)}</button>
          </div>

          <div class="wk-tab-panel" role="tabpanel" id="${idPrefix}tab-panel-1" aria-labelledby="${idPrefix}tab-btn-1">
            <div class="wk-flex wk-flex-col wk-gap-5">
              <div class="wk-alert wk-alert--info">
                <span class="wk-alert-icon">${icon('info')}</span>
                <div class="wk-alert-body">
                  <h3 class="wk-alert-title">${escapeHtml(copyText.tab1AlertTitle)}</h3>
                  <p class="wk-alert-desc">${escapeHtml(copyText.tab1AlertDesc)}</p>
                </div>
              </div>
              <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-3">
                <span class="wk-font-mono wk-text-xs wk-font-bold">${escapeHtml(copyText.tab1BtnsLabel)}</span>
                <button type="button" class="wk-btn wk-btn--primary">${escapeHtml(copyText.tab1Btn1)}</button>
                <button type="button" class="wk-btn wk-btn--secondary">${escapeHtml(copyText.tab1Btn2)}</button>
                <button type="button" class="wk-btn wk-btn--accent">${escapeHtml(copyText.tab1Btn3)}</button>
                <span class="wk-badge wk-badge--primary">${escapeHtml(copyText.tab1Badge1)}</span>
                <span class="wk-badge wk-badge--warning">${escapeHtml(copyText.tab1Badge2)}</span>
                <span class="wk-badge wk-badge--success">${escapeHtml(copyText.tab1Badge3)}</span>
              </div>
            </div>
          </div>

          <div class="wk-tab-panel" role="tabpanel" id="${idPrefix}tab-panel-2" aria-labelledby="${idPrefix}tab-btn-2" hidden>
            <div class="wk-grid wk-grid-cols-2 wk-gap-5">
              <div class="wk-field">
                <label class="wk-label" for="${idPrefix}demo-input">${escapeHtml(copyText.tab2FieldLabel)}</label>
                <input id="${idPrefix}demo-input" class="wk-input" type="text" placeholder="${escapeHtml(copyText.tab2FieldPlaceholder)}">
                <span class="wk-help">${escapeHtml(copyText.tab2FieldHelp)}</span>
              </div>
              <div class="wk-field">
                <span class="wk-label">${escapeHtml(copyText.tab2ProgressLabel)}</span>
                <div class="wk-progress wk-progress--lg" role="progressbar" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(copyText.tab2ProgressLabel)}">
                  <div class="wk-progress-bar wk-progress-bar--primary wk-progress-bar--75">75%</div>
                </div>
              </div>
            </div>
          </div>

          <div class="wk-tab-panel" role="tabpanel" id="${idPrefix}tab-panel-3" aria-labelledby="${idPrefix}tab-btn-3" hidden>
            <div class="wk-flex wk-flex-col wk-gap-4">
              <p>${escapeHtml(copyText.tab3Desc)}</p>
              <div>
                <a class="wk-btn wk-btn--primary" href="${relRoot}pages/showcase.html">
                  ${icon('components')}
                  <span>${escapeHtml(copyText.tab3Btn)}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="wk-site-section" id="why">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.sec3Kicker)}</span>
          <h2>${escapeHtml(copyText.sec3Title)}</h2>
          <p class="wk-site-lead">${escapeHtml(copyText.sec3Lead)}</p>
        </div>

        <div class="wk-grid wk-grid-cols-3 wk-gap-5">
          ${copyText.whoCards
            .map(
              (c) => `<article class="wk-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(c.title)}</h3>
              <span class="wk-badge wk-badge--outline">${escapeHtml(c.badge)}</span>
            </header>
            <div class="wk-card-body">
              <p>${escapeHtml(c.desc)}</p>
            </div>
          </article>`
            )
            .join('\n          ')}
        </div>
      </div>
    </section>

    <section class="wk-site-section wk-site-section--subtle" id="install">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.sec4Kicker)}</span>
          <h2>${escapeHtml(copyText.sec4Title)}</h2>
          <p class="wk-site-lead">${escapeHtml(copyText.sec4Lead)}</p>
        </div>

        <div class="wk-grid wk-grid-cols-2 wk-gap-6 wk-mb-6">
          <div class="wk-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(copyText.installCdnTitle)}</h3>
              <span class="wk-badge wk-badge--primary">v${escapeHtml(cfg.version)}</span>
            </header>
            <div class="wk-card-body">
              <div class="wk-code-block">
                <div class="wk-code-header">
                  <span class="wk-code-title">${escapeHtml(copyText.installCdnCodeTitle)}</span>
                  <button type="button" class="wk-copy-btn" data-wk-copied-label="${escapeHtml(copyText.copiedBtn)}">
                    <span data-wk-copy-label>${escapeHtml(copyText.copyBtn)}</span>
                  </button>
                </div>
                <pre class="wk-code-pre"><code>${cdnSnippet}</code></pre>
              </div>
            </div>
          </div>

          <div class="wk-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(copyText.installHtmlTitle)}</h3>
              <span class="wk-badge wk-badge--success">file://</span>
            </header>
            <div class="wk-card-body">
              <div class="wk-code-block">
                <div class="wk-code-header">
                  <span class="wk-code-title">${escapeHtml(copyText.installHtmlCodeTitle)}</span>
                  <button type="button" class="wk-copy-btn" data-wk-copied-label="${escapeHtml(copyText.copiedBtn)}">
                    <span data-wk-copy-label>${escapeHtml(copyText.copyBtn)}</span>
                  </button>
                </div>
                <pre class="wk-code-pre"><code>${plainHtmlSnippet}</code></pre>
              </div>
            </div>
          </div>
        </div>

        <div class="wk-grid wk-grid-cols-2 wk-gap-6">
          <article class="wk-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(copyText.installGhTitle)}</h3>
            </header>
            <div class="wk-card-body">
              <p class="wk-mb-4">${escapeHtml(copyText.installGhDesc)}</p>
              <div class="wk-flex wk-flex-wrap wk-gap-3">
                <a class="wk-btn wk-btn--primary" href="${escapeHtml(releaseUrl)}" target="_blank" rel="noopener noreferrer">
                  ${icon('download')}
                  <span>${escapeHtml(copyText.installGhBtn)}</span>
                </a>
                <a class="wk-btn wk-btn--secondary" href="${relRoot}docs/INSTALLATION.md">${escapeHtml(copyText.installLinkGuide)}</a>
                <a class="wk-btn wk-btn--secondary" href="${relRoot}integrations/plain-html/index.html">${escapeHtml(copyText.installLinkPlain)}</a>
                <a class="wk-btn wk-btn--secondary" href="${relRoot}integrations/cdn/README.md">${escapeHtml(copyText.installLinkCdn)}</a>
              </div>
            </div>
          </article>

          <article class="wk-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(copyText.registryTitle)}</h3>
              <span class="wk-badge wk-badge--warning">Pre-1.0</span>
            </header>
            <div class="wk-card-body">
              <p class="wk-mb-3">${escapeHtml(copyText.registryNote)}</p>
              <ul class="wk-site-list">
                ${copyText.registryItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n                ')}
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="wk-site-section" id="accessibility">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.sec5Kicker)}</span>
          <h2>${escapeHtml(copyText.sec5Title)}</h2>
          <p class="wk-site-lead">${escapeHtml(copyText.sec5Lead)}</p>
        </div>

        <div class="wk-grid wk-grid-cols-2 wk-gap-6">
          <article class="wk-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(copyText.a11yVerifiedTitle)}</h3>
              <span class="wk-badge wk-badge--success">Chromium</span>
            </header>
            <div class="wk-card-body">
              <ul class="wk-site-list">
                ${copyText.a11yVerifiedItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n                ')}
              </ul>
            </div>
          </article>

          <article class="wk-card wk-card--accent">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(copyText.a11yLimitTitle)}</h3>
              <span class="wk-badge wk-badge--warning">Scope</span>
            </header>
            <div class="wk-card-body">
              <p class="wk-mb-4">${escapeHtml(copyText.a11yLimitDesc)}</p>
              <div class="wk-flex wk-flex-wrap wk-gap-3">
                <a class="wk-btn wk-btn--secondary" href="${relRoot}KNOWN-ISSUES.md">${escapeHtml(copyText.a11yLinkIssues)}</a>
                <a class="wk-btn wk-btn--secondary" href="${relRoot}pages/showcase.html">${escapeHtml(copyText.a11yLinkShowcase)}</a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="wk-site-section wk-site-section--subtle" id="themes">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.sec6Kicker)}</span>
          <h2>${escapeHtml(copyText.sec6Title)}</h2>
          <p class="wk-site-lead">${escapeHtml(copyText.sec6Lead)}</p>
        </div>

        <div class="wk-theme-bar wk-mb-6">
          <div class="wk-flex wk-items-center wk-gap-2">
            <span class="wk-font-mono wk-text-sm wk-font-bold">${escapeHtml(copyText.themeLabel)}</span>
            <span class="wk-badge wk-badge--primary" data-wk-theme-status>default</span>
          </div>
          <div class="wk-theme-bar-actions" role="group" aria-label="${escapeHtml(copyText.sec6Title)}">
            <button type="button" class="wk-btn wk-theme-btn" data-wk-theme-pick="default" aria-pressed="true">${escapeHtml(copyText.themeBtns.default)}</button>
            <button type="button" class="wk-btn wk-theme-btn" data-wk-theme-pick="dark" aria-pressed="false">${escapeHtml(copyText.themeBtns.dark)}</button>
            <button type="button" class="wk-btn wk-theme-btn" data-wk-theme-pick="mint" aria-pressed="false">${escapeHtml(copyText.themeBtns.mint)}</button>
          </div>
        </div>

        <article class="wk-card">
          <header class="wk-card-header">
            <h3 class="wk-card-title">${escapeHtml(copyText.themePreviewTitle)}</h3>
            <div class="wk-flex wk-flex-wrap wk-gap-2">
              <span class="wk-badge wk-badge--primary">Primary</span>
              <span class="wk-badge wk-badge--accent">Accent</span>
              <span class="wk-badge wk-badge--success">Success</span>
            </div>
          </header>
          <div class="wk-card-body">
            <p class="wk-mb-4">${escapeHtml(copyText.themePreviewDesc)}</p>
            <div class="wk-alert wk-alert--success">
              <span class="wk-alert-icon">${icon('check-circle')}</span>
              <div class="wk-alert-body">
                <h3 class="wk-alert-title">${escapeHtml(copyText.themePreviewAlertTitle)}</h3>
                <p class="wk-alert-desc">${escapeHtml(copyText.themePreviewAlertDesc)}</p>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="wk-site-section" id="roadmap">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.sec7Kicker)}</span>
          <h2>${escapeHtml(copyText.sec7Title)}</h2>
          <p class="wk-site-lead">${escapeHtml(copyText.sec7Lead)}</p>
        </div>

        <div class="wk-grid wk-grid-cols-3 wk-gap-5 wk-mb-6">
          ${copyText.roadmapItems
            .map(
              (item) => `<article class="wk-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(item.title)}</h3>
              <span class="wk-badge wk-badge--primary">${escapeHtml(item.tag)}</span>
            </header>
            <div class="wk-card-body">
              <p>${escapeHtml(item.desc)}</p>
            </div>
          </article>`
            )
            .join('\n          ')}
        </div>

        <div>
          <a class="wk-btn wk-btn--secondary" href="${relRoot}CHANGELOG.md">${escapeHtml(copyText.changelogBtn)}</a>
        </div>
      </div>
    </section>

    <section class="wk-site-section wk-site-section--subtle" id="support">
      <div class="wk-container">
        <div class="wk-support-box">
          <div class="wk-support-grid">
            <div class="wk-flex wk-flex-col wk-gap-3">
              <span class="wk-site-kicker">${escapeHtml(copyText.sec8Kicker)}</span>
              <h2>${escapeHtml(copyText.sec8Title)}</h2>
              <p>${escapeHtml(copyText.sec8Desc)}</p>
              <p class="wk-text-sm wk-text-muted">${escapeHtml(copyText.sec8Note)}</p>
            </div>
            <div class="wk-flex wk-flex-col wk-items-start wk-gap-3">
              <a class="wk-btn wk-btn--lg wk-btn--primary" href="${TRAKTEER_URL}" target="_blank" rel="noopener noreferrer">
                ${icon('bell')}
                <span>${escapeHtml(copyText.sec8Btn)}</span>
              </a>
              <span class="wk-font-mono wk-text-xs wk-text-muted">trakteer.id/anggafartiteur</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderDemoHubPage(cfg, lang, relRoot) {
  const isId = lang === 'id';
  const landingHref = isId ? `${relRoot}id/index.html` : `${relRoot}index.html`;

  const copyText = isId
    ? {
        kicker: `Pusat Demo · v${cfg.version}`,
        title: 'Halaman demo & starter langsung',
        lead: 'Semua halaman demo di bawah ini adalah HTML statis asli dari folder pages/ yang dibangun memakai dist/wakuframe.min.css dan dist/wakuframe.min.js.',
        backBtn: 'Kembali ke Beranda',
        openBtn: 'Buka Halaman Demo',
        items: [
          {
            title: 'Dashboard Admin',
            file: 'pages/dashboard.html',
            shot: 'dashboard-1440px.png',
            alt: 'Pratinjau halaman dashboard Wakuframe pada 1440px.',
            desc: 'Shell lengkap dengan sidebar responsif, kartu statistik, grafik batang CSS, tabel aktivitas, dan navigasi bawah mobile.'
          },
          {
            title: 'Dashboard Mobile (375px)',
            file: 'pages/dashboard.html',
            shot: 'dashboard-375px.png',
            alt: 'Pratinjau halaman dashboard Wakuframe pada viewport mobile 375px.',
            desc: 'Tampilan 375px dengan tombol menu drawer >= 44px, tata letak satu kolom tanpa luapan, dan .wk-bottom-nav.'
          },
          {
            title: 'Daftar Data & Filter',
            file: 'pages/list.html',
            shot: 'list-1440px.png',
            alt: 'Pratinjau halaman daftar data dan tabel Wakuframe pada 1440px.',
            desc: 'Pola daftar dengan bilah filter, tombol urut kolom, badge status, paginasi, serta mode kartu bertumpuk .wk-table--stack.'
          },
          {
            title: 'Formulir & Validasi',
            file: 'pages/form.html',
            shot: 'form-1440px.png',
            alt: 'Pratinjau halaman formulir Wakuframe pada 1440px.',
            desc: 'Input teks, select, input group, checkbox, radio, switch, serta status valid/invalid yang ramah layar sentuh.'
          },
          {
            title: 'Pameran Komponen',
            file: 'pages/showcase.html',
            shot: 'showcase-1440px.png',
            alt: 'Pratinjau halaman showcase komponen dan token warna Wakuframe.',
            desc: 'Referensi visual lengkap untuk token warna, bayangan, 34 ikon SVG, tombol, modal, tab, dropdown, dan toast.'
          },
          {
            title: 'Halaman Login',
            file: 'pages/login.html',
            shot: 'login-1440px.png',
            alt: 'Pratinjau halaman login terpusat Wakuframe pada 1440px.',
            desc: 'Tata letak .wk-auth-shell terpusat untuk formulir masuk dan pemulihan akses.'
          },
          {
            title: 'Halaman Error 404',
            file: 'pages/404.html',
            shot: '404-1440px.png',
            alt: 'Pratinjau halaman error 404 Wakuframe pada 1440px.',
            desc: 'Templat halaman error mandiri bergaya neo-brutalist dengan tautan kembali yang jelas.'
          }
        ],
        plainTitle: 'Starter HTML Polos (integrations/plain-html/index.html)',
        plainDesc: 'Contoh starter paling ringkas untuk disalin langsung ke server statis atau file://.',
        plainBtn: 'Buka Starter HTML Polos'
      }
    : {
        kicker: `Demo Hub · v${cfg.version}`,
        title: 'Live demo pages & starter templates',
        lead: 'Every demo below is a standalone static HTML page from pages/ powered directly by dist/wakuframe.min.css and dist/wakuframe.min.js.',
        backBtn: 'Back to Home',
        openBtn: 'Open Demo Page',
        items: [
          {
            title: 'Admin Dashboard',
            file: 'pages/dashboard.html',
            shot: 'dashboard-1440px.png',
            alt: 'Preview of the Wakuframe dashboard page at 1440px desktop width.',
            desc: 'Full app shell with collapsible sidebar, stat cards, CSS bar chart, activity table, and mobile bottom navigation.'
          },
          {
            title: 'Mobile Dashboard (375px)',
            file: 'pages/dashboard.html',
            shot: 'dashboard-375px.png',
            alt: 'Preview of the Wakuframe dashboard page on a 375px mobile viewport.',
            desc: '375px viewport with off-canvas drawer toggle, single-column stacking with zero overflow, and fixed .wk-bottom-nav.'
          },
          {
            title: 'Data List & Filters',
            file: 'pages/list.html',
            shot: 'list-1440px.png',
            alt: 'Preview of the Wakuframe data list and table page at 1440px.',
            desc: 'Filter bar, sortable column headers, status badges, pagination, and responsive .wk-table--stack mobile card rows.'
          },
          {
            title: 'Forms & Validation',
            file: 'pages/form.html',
            shot: 'form-1440px.png',
            alt: 'Preview of the Wakuframe forms and validation page at 1440px.',
            desc: 'Inputs, selects, input groups, checkboxes, radios, switches, and accessible valid/invalid feedback banners.'
          },
          {
            title: 'Component Showcase',
            file: 'pages/showcase.html',
            shot: 'showcase-1440px.png',
            alt: 'Preview of the Wakuframe component showcase and token palette at 1440px.',
            desc: 'Visual reference for color tokens, hard-offset shadows, 34 SVG icons, buttons, modals, tabs, dropdowns, and toasts.'
          },
          {
            title: 'Login Page',
            file: 'pages/login.html',
            shot: 'login-1440px.png',
            alt: 'Preview of the Wakuframe centered login page at 1440px.',
            desc: 'Centered .wk-auth-shell layout for authentication and account entry flows.'
          },
          {
            title: '404 Error Page',
            file: 'pages/404.html',
            shot: '404-1440px.png',
            alt: 'Preview of the Wakuframe 404 error page at 1440px.',
            desc: 'Standalone neo-brutalist error state template with clear recovery navigation.'
          }
        ],
        plainTitle: 'Plain HTML Starter (integrations/plain-html/index.html)',
        plainDesc: 'Minimal copy-paste starter layout verified over file://.',
        plainBtn: 'Open Plain HTML Starter'
      };

  const cardsHtml = copyText.items
    .map(
      (item) => `<article class="wk-card">
          <header class="wk-card-header">
            <h2 class="wk-card-title">${escapeHtml(item.title)}</h2>
            <span class="wk-badge wk-badge--outline">${escapeHtml(item.file)}</span>
          </header>
          <div class="wk-card-body wk-flex wk-flex-col wk-gap-4">
            <figure class="wk-site-shot">
              <img class="wk-site-shot-img" src="${relRoot}assets/site/screenshots/${escapeHtml(item.shot)}" alt="${escapeHtml(item.alt)}" loading="lazy">
            </figure>
            <p>${escapeHtml(item.desc)}</p>
          </div>
          <footer class="wk-card-footer">
            <a class="wk-btn wk-btn--primary" href="${relRoot}${escapeHtml(item.file)}">
              ${icon('eye')}
              <span>${escapeHtml(copyText.openBtn)}</span>
            </a>
          </footer>
        </article>`
    )
    .join('\n        ');

  return `
    <section class="wk-site-section">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.kicker)}</span>
          <h1>${escapeHtml(copyText.title)}</h1>
          <p class="wk-site-lead">${escapeHtml(copyText.lead)}</p>
          <div>
            <a class="wk-btn wk-btn--secondary" href="${escapeHtml(landingHref)}">
              ${icon('chevron-left')}
              <span>${escapeHtml(copyText.backBtn)}</span>
            </a>
          </div>
        </div>

        <div class="wk-grid wk-grid-cols-2 wk-gap-6 wk-mb-8">
          ${cardsHtml}
        </div>

        <article class="wk-card wk-card--accent">
          <header class="wk-card-header">
            <h2 class="wk-card-title">${escapeHtml(copyText.plainTitle)}</h2>
            <span class="wk-badge wk-badge--primary">Tier 1</span>
          </header>
          <div class="wk-card-body">
            <p class="wk-mb-4">${escapeHtml(copyText.plainDesc)}</p>
            <a class="wk-btn wk-btn--primary" href="${relRoot}integrations/plain-html/index.html">
              ${icon('home')}
              <span>${escapeHtml(copyText.plainBtn)}</span>
            </a>
          </div>
        </article>
      </div>
    </section>
  `;
}

function render404Page(cfg, relRoot) {
  return `
    <section class="wk-site-error-wrap">
      <div class="wk-container">
        <article class="wk-card wk-site-error-card">
          <header class="wk-card-header">
            <div class="wk-flex wk-items-center wk-gap-2">
              ${icon('alert-triangle')}
              <span class="wk-font-mono wk-font-black wk-text-sm">HTTP 404</span>
            </div>
            <span class="wk-badge wk-badge--warning">Not Found</span>
          </header>
          <div class="wk-card-body wk-flex wk-flex-col wk-gap-4">
            <h1>Page not found</h1>
            <p>The page you requested does not exist or has moved. Choose one of the verified entry points below.</p>
            <div class="wk-flex wk-flex-wrap wk-gap-3">
              <a class="wk-btn wk-btn--primary" href="${relRoot}index.html">
                ${icon('home')}
                <span>Wakuframe Home (EN)</span>
              </a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}id/index.html">Beranda (ID)</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}demo/index.html">Demo Hub</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}pages/showcase.html">Component Showcase</a>
            </div>
          </div>
          <footer class="wk-card-footer">
            <span class="wk-font-mono wk-text-xs wk-text-muted">${escapeHtml(cfg.brandName)} v<span data-wk-version>${escapeHtml(cfg.version)}</span></span>
          </footer>
        </article>
      </div>
    </section>
  `;
}

function generateRobotsAndSitemap() {
  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_BASE_URL}/sitemap.xml
`;
  writeOutput('robots.txt', robots);

  const urlPairs = [
    { en: `${SITE_BASE_URL}/`, id: `${SITE_BASE_URL}/id/` },
    { en: `${SITE_BASE_URL}/demo/`, id: `${SITE_BASE_URL}/id/demo/` }
  ];

  const entries = [];
  for (const pair of urlPairs) {
    for (const loc of [pair.en, pair.id]) {
      entries.push(`  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${pair.en}" />
    <xhtml:link rel="alternate" hreflang="id" href="${pair.id}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${pair.en}" />
  </url>`);
    }
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
  writeOutput('sitemap.xml', sitemap);
}

async function main() {
  // Ensure marked is wired cleanly for Branches 2-3 Markdown docs/blog.
  if (typeof marked.parse !== 'function') {
    throw new Error('marked.parse is unavailable');
  }

  const cfg = readJson('wakuframe.config.json');
  copySiteAssets();
  await generateOgBanner(cfg);

  const pages = [
    {
      out: 'index.html',
      lang: 'en',
      pageTitle: 'Neo-Brutalist Admin UI Kit',
      description: 'A neo-brutalist admin UI kit in plain HTML, CSS, and a little JavaScript. No framework required.',
      canonicalPath: 'index.html',
      enHref: 'index.html',
      idHref: 'id/index.html',
      enCanonicalPath: 'index.html',
      idCanonicalPath: 'id/index.html',
      activeNav: 'home',
      navBase: 'landing',
      render: (relRoot) => renderLandingPage(cfg, 'en', relRoot)
    },
    {
      out: 'id/index.html',
      lang: 'id',
      pageTitle: 'Kit UI Admin Neo-Brutalist',
      description: 'Kit UI admin neo-brutalist dalam HTML polos, CSS, dan sedikit JavaScript. Tanpa perlu framework.',
      canonicalPath: 'id/index.html',
      enHref: '../index.html',
      idHref: 'index.html',
      enCanonicalPath: 'index.html',
      idCanonicalPath: 'id/index.html',
      activeNav: 'home',
      navBase: 'landing',
      render: (relRoot) => renderLandingPage(cfg, 'id', relRoot)
    },
    {
      out: 'demo/index.html',
      lang: 'en',
      pageTitle: 'Live Demo Hub',
      description: 'Explore live Wakuframe demo pages: dashboard, data list, forms, login, 404, and component showcase.',
      canonicalPath: 'demo/index.html',
      enHref: 'index.html',
      idHref: '../id/demo/index.html',
      enCanonicalPath: 'demo/index.html',
      idCanonicalPath: 'id/demo/index.html',
      activeNav: 'demo',
      navBase: 'demo',
      render: (relRoot) => renderDemoHubPage(cfg, 'en', relRoot)
    },
    {
      out: 'id/demo/index.html',
      lang: 'id',
      pageTitle: 'Pusat Demo Langsung',
      description: 'Jelajahi halaman demo langsung Wakuframe: dashboard, daftar data, formulir, login, 404, dan showcase komponen.',
      canonicalPath: 'id/demo/index.html',
      enHref: '../../demo/index.html',
      idHref: 'index.html',
      enCanonicalPath: 'demo/index.html',
      idCanonicalPath: 'id/demo/index.html',
      activeNav: 'demo',
      navBase: 'demo',
      render: (relRoot) => renderDemoHubPage(cfg, 'id', relRoot)
    },
    {
      out: '404.html',
      lang: 'en',
      pageTitle: '404 Not Found',
      description: 'The requested page could not be found on the Wakuframe site.',
      canonicalPath: '404.html',
      enHref: 'index.html',
      idHref: 'id/index.html',
      enCanonicalPath: 'index.html',
      idCanonicalPath: 'id/index.html',
      activeNav: '',
      navBase: '404',
      render: (relRoot) => render404Page(cfg, relRoot)
    }
  ];

  const written = [];
  for (const page of pages) {
    const relRoot = getRelRoot(page.out);
    const html = renderLayout({
      cfg,
      lang: page.lang,
      relRoot,
      pageTitle: page.pageTitle,
      description: page.description,
      canonicalPath: page.canonicalPath,
      enHref: page.enHref,
      idHref: page.idHref,
      enCanonicalPath: page.enCanonicalPath,
      idCanonicalPath: page.idCanonicalPath,
      activeNav: page.activeNav,
      navBase: page.navBase,
      bodyHtml: page.render(relRoot)
    });
    written.push(writeOutput(page.out, html));
  }

  generateRobotsAndSitemap();
  written.push('robots.txt', 'sitemap.xml', 'assets/site/site.css', 'assets/site/site.js', 'assets/site/og-wakuframe.png');

  console.log(`Site build complete (${written.length} outputs):`);
  for (const file of written) {
    console.log(`  - ${file}`);
  }
}

main().catch((err) => {
  console.error(`Site build failed: ${err.message || err}`);
  process.exit(1);
});
