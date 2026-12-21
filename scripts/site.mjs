import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marked, Marked } from 'marked';
import { buildColorMatrix, HUES as COLOR_HUES } from './lib/color-matrix.mjs';
import { SCALE_STEPS, evaluatePaletteContrast, loadShippedPalettes } from './lib/palette-gen.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SITE_BASE_URL = 'https://anggafartiteur.github.io/wakuframe';
const REPO_URL = 'https://github.com/anggafartiteur/wakuframe';
const TRAKTEER_URL = 'https://trakteer.id/anggafartiteur';
const PUBLISHED_TAG = 'v0.6.1';

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8'));
}

function ensureDir(dirAbs) {
  fs.mkdirSync(dirAbs, { recursive: true });
}

function toLf(text) {
  return String(text).replace(/\r\n/g, '\n');
}

function writeOutput(relPath, content) {
  const abs = path.join(ROOT_DIR, relPath);
  ensureDir(path.dirname(abs));
  fs.writeFileSync(abs, toLf(content), 'utf8');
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
  const rtlCls = name === 'chevron-left' || name === 'chevron-right' ? ' wk-rtl-flip' : '';
  return `<svg class="wk-icon${rtlCls}" aria-hidden="true"><use href="#wk-icon-${escapeHtml(name)}"></use></svg>`;
}

function copySiteAssets() {
  ensureDir(path.join(ROOT_DIR, 'assets/site/screenshots'));
  writeOutput('assets/site/site.css', fs.readFileSync(path.join(ROOT_DIR, 'site/css/site.css'), 'utf8'));
  writeOutput('assets/site/site.js', fs.readFileSync(path.join(ROOT_DIR, 'site/js/site.js'), 'utf8'));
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
          <span class="wk-badge wk-badge--outline">Open Source</span>
        </div>
      </div>
      <div class="wk-card-body">
        <div class="wk-hero-grid">
          <div class="wk-flex wk-flex-col wk-gap-4">
            <span class="wk-site-kicker">Neo-Brutalist Admin UI Kit</span>
            <h1 class="wk-hero-title">Bold, high-contrast admin UI.</h1>
            <p class="wk-hero-desc">Drop-in admin layouts, forms, tables, and 3 themes for any backend or static page.</p>
            <div class="wk-flex wk-flex-wrap wk-gap-2">
              <span class="wk-badge wk-badge--success">Ready to Drop In</span>
              <span class="wk-badge wk-badge--info">Works Offline &amp; Online</span>
              <span class="wk-badge wk-badge--accent">3 Palettes</span>
            </div>
          </div>
          <div class="wk-flex wk-flex-col wk-gap-4">
            <div class="wk-stat-card">
              <div class="wk-stat-header">
                <span class="wk-stat-label">Ready-Made Kit</span>
                <span class="wk-badge wk-badge--primary">6 Starter Pages</span>
              </div>
              <div class="wk-stat-value">18 Components</div>
              <div class="wk-stat-footer">
                <span class="wk-stat-delta wk-stat-delta--up">Light, dark &amp; RTL ready</span>
              </div>
            </div>
            <div class="wk-alert wk-alert--info">
              <div class="wk-alert-body">
                <p class="wk-alert-title">Checked in Chrome, Firefox &amp; WebKit</p>
                <p class="wk-alert-desc">Works directly from local files or behind any server-rendered backend.</p>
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

const DEMO_CROP_PAGES = ['dashboard', 'showcase', 'list', 'form'];

async function generateDemoCrops() {
  const screenshotsDir = path.join(ROOT_DIR, 'assets/site/screenshots');
  ensureDir(screenshotsDir);

  const crops = DEMO_CROP_PAGES.map((name) => ({
    name,
    srcPath: path.join(ROOT_DIR, `pages/${name}.html`),
    outRel: `assets/site/screenshots/${name}-crop.jpg`,
    outPath: path.join(screenshotsDir, `${name}-crop.jpg`)
  }));

  const shouldBuildCrops = process.argv.includes('--crops') || crops.some((c) => !fs.existsSync(c.outPath));
  if (!shouldBuildCrops) {
    return crops.map((c) => c.outRel);
  }

  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1024, height: 768 },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    for (const item of crops) {
      await page.goto(pathToFileURL(item.srcPath).href, { waitUntil: 'load' });
      await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
      await page.screenshot({
        path: item.outPath,
        fullPage: false,
        type: 'jpeg',
        quality: 88,
        animations: 'disabled'
      });
    }
    await context.close();
  } finally {
    await browser.close();
  }

  return crops.map((c) => c.outRel);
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
        demo: 'Demo',
        components: 'Komponen',
        docs: 'Panduan',
        blog: 'Blog',
        supportNav: 'Dukungan',
        roadmap: 'Peta Jalan',
        about: 'Tentang',
        rssFeed: 'Umpan RSS',
        support: 'Dukung di Trakteer',
        langSwitchLabel: 'Pilihan bahasa',
        footerColProduct: 'Kit & Panduan',
        footerColCommunity: 'Komunitas',
        footerColProject: 'Proyek',
        footerShowcase: 'Pameran Komponen',
        footerDemoHub: 'Pusat Demo',
        footerDocs: 'Dokumentasi',
        footerInstallDoc: 'Panduan Instalasi',
        footerKnownIssues: 'Isu Diketahui',
        footerChangelog: 'Catatan Perubahan',
        footerLicense: 'Lisensi MIT',
        footerNotices: 'Pemberitahuan Pihak Ketiga',
        footerRepo: 'Repositori GitHub',
        footerSummary: 'Kit UI admin neo-brutalist bergaris tegas yang tinggal pasang di proyek web apa pun. Gratis dan open source di bawah Lisensi MIT.',
        footerMoreLabel: 'Halaman Proyek',
        footerBy: 'oleh Wakuteka'
      }
    : {
        skip: 'Skip to main content',
        navLabel: 'Primary navigation',
        menuOpen: 'Open navigation menu',
        menuClose: 'Close navigation menu',
        menuTitle: 'Menu',
        home: 'Home',
        demo: 'Demo',
        components: 'Components',
        docs: 'Docs',
        blog: 'Blog',
        supportNav: 'Support',
        roadmap: 'Roadmap',
        about: 'About',
        rssFeed: 'RSS Feed',
        support: 'Support on Trakteer',
        langSwitchLabel: 'Language selector',
        footerColProduct: 'Kit & Docs',
        footerColCommunity: 'Community',
        footerColProject: 'Project',
        footerShowcase: 'Component Showcase',
        footerDemoHub: 'Demo Hub',
        footerDocs: 'Documentation',
        footerInstallDoc: 'Installation Guide',
        footerKnownIssues: 'Known Issues',
        footerChangelog: 'Changelog',
        footerLicense: 'MIT License',
        footerNotices: 'Third-Party Notices',
        footerRepo: 'GitHub Repository',
        footerSummary: 'A bold neo-brutalist admin UI kit you can drop into any web project. Free and open source under the MIT License.',
        footerMoreLabel: 'Project Pages',
        footerBy: 'by Wakuteka'
      };

  const homeHref = isId ? `${relRoot}id/index.html` : `${relRoot}index.html`;
  const demoHref = isId ? `${relRoot}id/demo/index.html` : `${relRoot}demo/index.html`;
  const componentsHref = `${relRoot}demo/start/overview/index.html`;
  const docsHref = isId ? `${relRoot}id/docs/index.html` : `${relRoot}docs/index.html`;
  const blogHref = isId ? `${relRoot}id/blog/index.html` : `${relRoot}blog/index.html`;
  const supportHref = isId ? `${relRoot}id/support/index.html` : `${relRoot}support/index.html`;
  const roadmapHref = isId ? `${relRoot}id/roadmap/index.html` : `${relRoot}roadmap/index.html`;
  const aboutHref = isId ? `${relRoot}id/about/index.html` : `${relRoot}about/index.html`;

  const navItems = [
    { key: 'home', label: labels.home, href: homeHref },
    { key: 'demo', label: labels.demo, href: demoHref },
    { key: 'components', label: labels.components, href: componentsHref },
    { key: 'docs', label: labels.docs, href: docsHref },
    { key: 'blog', label: labels.blog, href: blogHref },
    { key: 'support', label: labels.supportNav, href: supportHref }
  ];

  const mobileExtraLinks = [
    { key: 'roadmap', label: labels.roadmap, href: roadmapHref },
    { key: 'about', label: labels.about, href: aboutHref },
    { key: 'changelog', label: labels.footerChangelog, href: `${relRoot}CHANGELOG.md` },
    { key: 'license', label: labels.footerLicense, href: `${relRoot}LICENSE` }
  ];

  const mobileExtraHtml = mobileExtraLinks
    .map((item) => {
      const activeCls = activeNav === item.key ? ' wk-site-nav-link--active' : '';
      const currentAttr = activeNav === item.key ? ' aria-current="page"' : '';
      return `<a class="wk-site-nav-link${activeCls}" href="${escapeHtml(item.href)}"${currentAttr}>${escapeHtml(item.label)}</a>`;
    })
    .join('\n          ');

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
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <script src="${relRoot}dist/components/theme-init.min.js"></script>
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
  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(isId ? `Blog ${cfg.brandName} (ID)` : `${cfg.brandName} Blog (EN)`)}" href="${relRoot}${isId ? 'id/' : ''}blog/feed.xml">
  <link rel="icon" type="image/svg+xml" href="${relRoot}assets/site/favicon.svg">
  <link rel="stylesheet" href="${relRoot}dist/wakuframe.min.css">
  <link rel="stylesheet" href="${relRoot}dist/themes/palettes.min.css">
  <link rel="stylesheet" href="${relRoot}dist/components/theme-panel.min.css">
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
          <span class="wk-site-brand-ver">v<span data-wk-site-version>${escapeHtml(cfg.version)}</span></span>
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
        <div class="wk-site-nav-mobile-links">
          <span class="wk-site-nav-mobile-links-label">${escapeHtml(labels.footerMoreLabel)}</span>
          ${mobileExtraHtml}
        </div>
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
              <div class="wk-text-xs wk-font-mono wk-text-muted">v<span data-wk-site-version>${escapeHtml(cfg.version)}</span></div>
            </div>
          </div>
          <p class="wk-text-sm wk-text-muted">${escapeHtml(labels.footerSummary)}</p>
        </div>

        <div>
          <h2 class="wk-text-sm wk-font-mono wk-uppercase wk-mb-3">${escapeHtml(labels.footerColProduct)}</h2>
          <ul class="wk-site-footer-list">
            <li><a class="wk-site-footer-link" href="${escapeHtml(demoHref)}">${escapeHtml(labels.footerDemoHub)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}pages/showcase.html">${escapeHtml(labels.footerShowcase)}</a></li>
            <li><a class="wk-site-footer-link" href="${escapeHtml(docsHref)}">${escapeHtml(labels.footerDocs)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}docs/installation/index.html">${escapeHtml(labels.footerInstallDoc)}</a></li>
            <li><a class="wk-site-footer-link" href="${escapeHtml(roadmapHref)}">${escapeHtml(labels.roadmap)}</a></li>
          </ul>
        </div>

        <div>
          <h2 class="wk-text-sm wk-font-mono wk-uppercase wk-mb-3">${escapeHtml(labels.footerColCommunity)}</h2>
          <ul class="wk-site-footer-list">
            <li><a class="wk-site-footer-link" href="${escapeHtml(blogHref)}">${escapeHtml(labels.blog)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}${isId ? 'id/' : ''}blog/feed.xml">${escapeHtml(labels.rssFeed)}</a></li>
            <li><a class="wk-site-footer-link" href="${escapeHtml(aboutHref)}">${escapeHtml(labels.about)}</a></li>
            <li><a class="wk-site-footer-link" href="${escapeHtml(supportHref)}">${escapeHtml(labels.supportNav)}</a></li>
            <li><a class="wk-site-footer-link" href="${TRAKTEER_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(labels.support)}</a></li>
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
          </ul>
        </div>
      </div>

      <div class="wk-site-footer-bottom">
        <p class="wk-mb-0">&copy; <span data-wk-year>${escapeHtml(cfg.copyrightYear)}</span> <strong data-wk-brand>${escapeHtml(cfg.brandName)}</strong> &middot; ${escapeHtml(labels.footerBy)} &middot; MIT License</p>
        <p class="wk-mb-0 wk-font-mono wk-text-xs">v<span data-wk-site-version>${escapeHtml(cfg.version)}</span> (pre-1.0)</p>
      </div>
    </div>
  </footer>

  <script src="${relRoot}dist/wakuframe.min.js" defer></script>
  <script src="${relRoot}dist/components/theme.min.js" defer></script>
  <script src="${relRoot}dist/components/theme-panel.min.js" defer></script>
  <script src="${relRoot}assets/site/site.js" defer></script>
</body>
</html>
`;
}

function renderLandingPage(cfg, lang, relRoot) {
  const isId = lang === 'id';
  const idPrefix = isId ? 'id-' : '';
  const demoUrl = isId ? 'demo/index.html' : 'demo/index.html';
  const releaseUrl = `${REPO_URL}/releases/tag/${PUBLISHED_TAG}`;
  const cdnCssUrl = `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@${PUBLISHED_TAG}/dist/wakuframe.min.css`;
  const cdnJsUrl = `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@${PUBLISHED_TAG}/dist/wakuframe.min.js`;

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
        heroKicker: `Pra-1.0 (v${cfg.version}) · Gratis & Open Source`,
        heroTitle: 'Bikin dashboard admin bergaya neo-brutalist yang tegas dan kontras tinggi.',
        heroDesc: 'Dibangun dengan HTML, CSS, dan sedikit JavaScript polos — tinggal pakai tata letak, formulir, tabel, dan tema siap jalan di backend apa pun.',
        heroCtaDemo: 'Lihat demo langsung',
        heroCtaStart: 'Mulai sekarang',
        heroCtaSupport: 'Dukung di Trakteer',
        heroBadges: ['Tinggal Pasang', 'Jalan Lokal & Online', '3 Palet (Terang & Gelap)'],
        shotLabel: 'pages/dashboard.html · 1024×768',
        shotAlt: 'Pratinjau halaman dashboard Wakuframe menampilkan navigasi sidebar, kartu statistik, dan tata letak.',
        shotCaption: 'Pratinjau langsung pages/dashboard.html (tangkapan layar 1024×768).',

        sec2Kicker: '01 · Isi paket',
        sec2Title: 'Komponen admin siap pakai yang langsung jalan di halamanmu',
        sec2Lead: 'Tata letak aplikasi, formulir, tabel responsif, notifikasi, modal, 6 halaman contoh, serta 3 palet warna mode terang & gelap. Semua contoh di bawah ini memakai komponen Wakuframe asli.',
        stat1Label: 'Halaman Contoh',
        stat1Val: '6',
        stat1Delta: 'Dashboard, daftar, formulir, login, 404, showcase',
        stat2Label: 'Komponen UI',
        stat2Val: '18',
        stat2Delta: 'Tombol, formulir, tabel, modal, tab & lainnya',
        stat3Label: 'Palet Warna',
        stat3Val: '3 × 2',
        stat3Delta: 'Pop, Candy, dan Acid di mode terang & gelap',
        tab1Label: 'Shell & Umpan Balik',
        tab2Label: 'Formulir & Progres',
        tab3Label: 'Tema & Halaman Demo',
        tab1AlertTitle: 'Komponen interaktif langsung aktif otomatis',
        tab1AlertDesc: 'Tab, modal, dropdown, toast, dan menu drawer mobile langsung jalan otomatis, termasuk saat kamu memperbarui isi halaman.',
        tab1BtnsLabel: 'Tombol:',
        tab1Btn1: 'Aksi Utama',
        tab1Btn2: 'Sekunder',
        tab1Btn3: 'Aksen',
        tab1BadgesLabel: 'Label status:',
        tab1Badge1: 'Aktif',
        tab1Badge2: 'Peringatan',
        tab1Badge3: 'Berhasil',
        tab2FieldLabel: 'Contoh Input Teks',
        tab2FieldPlaceholder: 'mis. admin-proyek-internal',
        tab2FieldHelp: 'Ukuran huruf otomatis menjadi 16px di layar ponsel agar nyaman diketik.',
        tab2ProgressLabel: 'Contoh Progres Implementasi (75%)',
        tab3Desc: 'Warna, jarak, garis tepi, dan bayangan mengikuti tema aktif secara serentak. Enam halaman demo mencakup dashboard, daftar data, formulir, login, 404, dan pameran komponen.',
        tab3Btn: 'Buka Pameran Komponen',
        sec2TechSummary: 'Detail teknis',
        sec2TechItems: [
          'Ukuran bundel inti gzipped (budgets.json): dist/wakuframe-core.min.css (5.30 KB <= 6.50 KB) dan dist/wakuframe-core.min.js (2.78 KB <= 3.50 KB); bundel lengkap bersifat informasional (CSS 9.93 KB / batas 12 KB, JS 7.79 KB / batas 8 KB).',
          'Urutan kaskade CSS eksplisit: @layer tokens, base, layout, components, utilities, overrides; dengan 79 CSS custom properties semantik (--wk-*) di atas palet --wk-raw-*.',
          'Mendukung skrip IIFE (window.Wakuframe untuk file://) maupun modul ESM (dist/wakuframe.esm.js) serta komponen terpisah yang terisolasi di dist/components/.'
        ],
        sec2TechDocLinkLabel: 'Baca panduan ukuran & token',

        sec3Kicker: '02 · Mengapa Wakuframe',
        sec3Title: 'Cocok untuk aplikasi backend dan alat internal',
        sec3Lead: 'Kebanyakan panel admin internal lebih cepat dibuat dengan HTML yang sudah dirender dari server, tanpa aplikasi front-end berat atau konfigurasi rumit. Wakuframe tinggal dipasang ke halaman yang sudah ada.',
        whoCards: [
          {
            title: 'Aplikasi Backend (SSR)',
            desc: 'Cukup tautkan dua berkas statis di templat PHP (Laravel, CodeIgniter), Python (Django, Flask, FastAPI), Go, Rails, Java, atau .NET milikmu.',
            badge: 'Ramah Backend'
          },
          {
            title: 'HTML Statis & Alat Offline',
            desc: 'Buka halaman langsung dari folder lokal tanpa server atau kompilasi. Praktis untuk prototipe cepat, alat offline, dan panduan internal.',
            badge: 'Tanpa Kompilasi'
          },
          {
            title: 'Mudah Disesuaikan',
            desc: 'Ubah warna, garis tepi, atau jarak tampilan lewat satu berkas CSS tambahan tanpa perlu mengotak-atik berkas inti kit.',
            badge: 'Kustomisasi Rapi'
          }
        ],

        sec4Kicker: '03 · Mulai memakai',
        sec4Title: 'Cara memasang Wakuframe hari ini',
        sec4Lead: 'Pakai satu berkas lengkap untuk langsung mencoba, atau pasang bagian inti plus komponen yang dipakai saja saat produksi. Gunakan salah satu jalur aktif di bawah ini (rilis ' + PUBLISHED_TAG + ').',
        installGhTitle: '1. Unduh Rilis GitHub',
        installGhDesc: 'Ambil arsip rilis terbit terakhir (' + PUBLISHED_TAG + ') langsung dari GitHub Releases dan salin folder dist/ ke proyekmu.',
        installGhBtn: 'Unduh Rilis ' + PUBLISHED_TAG,
        installCdnTitle: '2. CDN jsDelivr (Jalur GitHub)',
        installCdnCodeTitle: 'HTML · CDN jsDelivr ' + PUBLISHED_TAG,
        installHtmlTitle: '3. Salin HTML Polos (dist/)',
        installHtmlCodeTitle: 'HTML · Templat Awal Minimal',
        copyBtn: 'Salin',
        copiedBtn: 'Tersalin',
        registryTitle: 'Status Paket Registri (Belum Dipublikasikan)',
        registryNote: 'Jangan jalankan perintah instalasi registri dulu — paket berikut masih belum dipublikasikan:',
        registryItems: [
          'npm (wakuframe) — Segera hadir (belum dipublikasikan ke npmjs.com)',
          'Packagist (wakuframe/wakuframe-php) — Segera hadir (belum dipublikasikan ke Packagist)',
          'PyPI (wakuframe-static) — Segera hadir (belum dipublikasikan ke PyPI)'
        ],
        installLinksTitle: 'Lihat panduan lengkap:',
        installLinkGuide: 'Panduan Instalasi',
        installLinkPlain: 'Starter HTML Polos',
        installLinkCdn: 'Catatan CDN & SRI',

        sec5Kicker: '04 · Mobile & aksesibilitas',
        sec5Title: 'Sudah dicek di Chrome, Firefox, dan mesin Safari — jujur soal batasannya',
        sec5Lead: 'Tombol nyaman disentuh di ponsel, tabel merapikan diri di layar sempit, dan teks tetap kontras di ketiga tema.',
        a11yVerifiedTitle: 'Dicek otomatis di 3 mesin browser',
        a11yBadge: 'Chrome · Firefox · WebKit',
        a11yVerifiedItems: [
          'Sudah aku cek otomatis di Chrome, Firefox, dan mesin Safari (WebKit) tanpa geser samping dari 320px sampai 1440px.',
          'Tombol nyaman disentuh, input ponsel 16px, menu drawer, dropdown, dan tooltip sudah dicek di ketiganya.',
          'Fokus keyboard terlihat jelas dan pasangan warna kontras tinggi di ketiga tema.'
        ],
        a11yLimitTitle: 'Dicek di 2 ponsel nyata; perangkat lain belum diuji',
        a11yLimitDesc: 'Sudah dicek di Samsung Galaxy Flip 5 dan iPhone 17 Pro dan berjalan lancar; ponsel dan versi sistem lain belum dites.',
        a11yLinkIssues: 'Baca Isu Diketahui',
        a11yLinkShowcase: 'Cek Daftar Ponsel Nyata',
        sec5TechSummary: 'Detail teknis',
        sec5TechItems: [
          'Diperiksa otomatis lewat GitHub Actions CI (scripts/qa.mjs, scripts/qa-render.mjs, scripts/qa-site.mjs) pada Chromium, Firefox, dan WebKit headless (320px, 375px, 414px, 768px, 1024px, dan 1440px).',
          'Uji nyata di Laravel, Vite, Django, dan berkas statis (HTTP & file://) lewat matriks stacks di CI.',
          'Kontras WCAG AA terprogram >= 4.5:1 di seluruh pasangan warna tema default, dark, dan mint; catatan perbedaan kosmetik antar mesin serta pemeriksaan Samsung Galaxy Flip 5 dan iPhone 17 Pro tercatat di KNOWN-ISSUES.md.'
        ],
        sec5TechDocLinkLabel: 'Baca catatan aksesibilitas & browser',

        sec6Kicker: '05 · Sesuaikan tampilan',
        sec6Title: 'Sesuaikan warna dengan proyekmu',
        sec6Lead: 'Pilih dari 3 palet warna dalam mode terang atau gelap, atur warna utama dan kedua, lalu lihat hasilnya langsung di setiap halaman situs ini.',
        themePreviewTitle: 'Pratinjau Warna Langsung',
        themePreviewDesc: 'Kartu, badge, kotak peringatan, dan tombol ini langsung ikut berubah begitu kamu mengganti palet atau warna di panel warna.',
        themePreviewAlertTitle: 'Tetap jelas dibaca di setiap palet',
        themePreviewAlertDesc: 'Teks, garis tepi, dan permukaan kartu tetap tajam pada palet Pop, Candy, maupun Acid di mode terang dan gelap.',

        sec7Kicker: '06 · Status & peta jalan',
        sec7Title: 'Status pra-1.0 dan langkah berikutnya',
        sec7Lead: 'Wakuframe saat ini berada di versi v' + cfg.version + ' (pra-1.0). Nama kelas, variabel tema, dan fungsi JavaScript masih bisa disesuaikan sebelum rilis 1.0.',
        roadmapItems: [
          { tag: 'Selesai · v0.6.0', title: 'Palet Pop/Candy/Acid, mode terang/gelap & panel warna', desc: 'Tiga palet lengkap dengan pilihan warna utama/kedua dan mode terang, gelap, atau sistem.' },
          { tag: 'Selesai · v0.6.1', title: 'Skala warna, pembuat palet, RTL & panel di semua halaman', desc: 'Skala 11 langkah dari JSON, panel warna di seluruh halaman, serta tata letak kanan-ke-kiri.' },
          { tag: 'Berikutnya · v0.6.2–0.7.0', title: 'Demo komponen terkelompok, huruf & sudut kartu', desc: 'Halaman demo komponen yang rapi serta pengaturan huruf dan bentuk sudut di seluruh kit.' }
        ],
        changelogBtn: 'Baca CHANGELOG.md',

        sec8Kicker: '07 · Dukung proyek ini',
        sec8Title: 'Bantu menjaga Wakuframe tetap gratis dan open source',
        sec8Desc: 'Wakuframe gratis dan open source. Jika kit ini membantumu membangun panel admin lebih cepat, dukungan sukarela di Trakteer membantu mendanai waktu pengembangan, pengujian di perangkat nyata, dan panduan yang lebih jelas.',
        sec8Note: 'Tanpa skrip pelacak atau widget pihak ketiga — hanya tautan langsung ke Trakteer. Gratis dan open source di bawah Lisensi MIT.',
        sec8Btn: 'Dukung di Trakteer',

        customizerTrigger: 'Coba warnanya'
      }
    : {
        heroKicker: `Pre-1.0 (v${cfg.version}) · Free & Open Source`,
        heroTitle: 'Bold, high-contrast neo-brutalist admin UI ready to drop in.',
        heroDesc: 'Built with plain HTML, CSS, and JavaScript — thick ink borders, flat color blocks, and ready-made layouts, forms, and tables for any backend or static page.',
        heroCtaDemo: 'View live demo',
        heroCtaStart: 'Get started',
        heroCtaSupport: 'Support on Trakteer',
        heroBadges: ['Ready to Drop In', 'Works Offline & Online', '3 Palettes (Light & Dark)'],
        shotLabel: 'pages/dashboard.html · 1024×768',
        shotAlt: 'Above-the-fold preview of the Wakuframe dashboard demo page showing sidebar navigation, stat cards, and layout.',
        shotCaption: 'Live preview of pages/dashboard.html (1024×768 capture).',

        sec2Kicker: '01 · What you get',
        sec2Title: 'Ready-to-use admin blocks you can drop straight into your pages',
        sec2Lead: 'Responsive app shell, forms, mobile-friendly tables, alerts, modals, 6 starter pages, and 3 color palettes in light & dark mode. Everything below is live Wakuframe HTML.',
        stat1Label: 'Starter Pages',
        stat1Val: '6',
        stat1Delta: 'Dashboard, list, form, login, 404, showcase',
        stat2Label: 'UI Components',
        stat2Val: '18',
        stat2Delta: 'Buttons, forms, tables, modals, tabs & more',
        stat3Label: 'Color Palettes',
        stat3Val: '3 × 2',
        stat3Delta: 'Pop, Candy, and Acid in light & dark',
        tab1Label: 'Shell & Feedback',
        tab2Label: 'Forms & Progress',
        tab3Label: 'Themes & Demo Pages',
        tab1AlertTitle: 'Interactive components ready out of the box',
        tab1AlertDesc: 'Tabs, modals, dropdowns, toast alerts, and the mobile navigation drawer start working automatically, even after you swap fresh sections into a page.',
        tab1BtnsLabel: 'Buttons:',
        tab1Btn1: 'Primary Action',
        tab1Btn2: 'Secondary',
        tab1Btn3: 'Accent',
        tab1BadgesLabel: 'Status badges:',
        tab1Badge1: 'Active',
        tab1Badge2: 'Warning',
        tab1Badge3: 'Verified',
        tab2FieldLabel: 'Sample Text Input',
        tab2FieldPlaceholder: 'e.g. internal-admin-portal',
        tab2FieldHelp: 'Switches to a comfortable 16px text size on phones and tablets.',
        tab2ProgressLabel: 'Sample Rollout Progress (75%)',
        tab3Desc: 'Colors, spacing, borders, and shadows update together across every component. Six complete demo pages cover dashboard, data list, form, login, 404, and component showcase.',
        tab3Btn: 'Open Component Showcase',
        sec2TechSummary: 'Technical details',
        sec2TechItems: [
          'Core gzipped sizes (budgets.json): dist/wakuframe-core.min.css (5.30 KB <= 6.50 KB) and dist/wakuframe-core.min.js (2.78 KB <= 3.50 KB); monolithic full bundles track informational ceilings (12 KB CSS / 8 KB JS).',
          'Explicit CSS cascade order: @layer tokens, base, layout, components, utilities, overrides; powered by 79 semantic --wk-* CSS custom properties over --wk-raw-* palette tokens.',
          'Ships as file://-ready IIFE modules on window.Wakuframe plus an ESM wrapper (dist/wakuframe.esm.js) and dependency-isolated modules in dist/components/.'
        ],
        sec2TechDocLinkLabel: 'Read bundle sizes & tokens docs',

        sec3Kicker: '02 · Why Wakuframe',
        sec3Title: 'Made for server-rendered apps and internal tools',
        sec3Lead: 'Most internal dashboards do not need a heavy front-end stack or complicated tooling. Wakuframe drops straight into the HTML your app already renders.',
        whoCards: [
          {
            title: 'Server-Rendered Backends',
            desc: 'Link two static files in your PHP (Laravel, CodeIgniter), Python (Django, Flask, FastAPI), Go, Rails, Java, or .NET templates and start building.',
            badge: 'Backend Friendly'
          },
          {
            title: 'Static HTML & Offline Tools',
            desc: 'Open pages straight from a local folder without running a local compiler or bundler. Handy for quick prototypes, offline tools, and internal guides.',
            badge: 'Zero Setup'
          },
          {
            title: 'Easy to Customize',
            desc: 'Change brand colors, borders, or spacing in one override stylesheet without editing any core kit files.',
            badge: 'Clean Overrides'
          }
        ],

        sec4Kicker: '03 · Get started',
        sec4Title: 'Ways to add Wakuframe today',
        sec4Lead: 'Use the full download to get started quickly, or load core plus only the pieces you need in production. Pick a working option below (' + PUBLISHED_TAG + ' release).',
        installGhTitle: '1. GitHub Release Download',
        installGhDesc: 'Download the latest published ' + PUBLISHED_TAG + ' release archive from GitHub Releases and copy dist/ into your project.',
        installGhBtn: 'Download ' + PUBLISHED_TAG + ' Release',
        installCdnTitle: '2. jsDelivr CDN (GitHub Path)',
        installCdnCodeTitle: 'HTML · jsDelivr GitHub CDN ' + PUBLISHED_TAG,
        installHtmlTitle: '3. Plain HTML Copy (dist/)',
        installHtmlCodeTitle: 'HTML · Minimal Starter Template',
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

        sec5Kicker: '04 · Mobile & accessibility',
        sec5Title: 'Checked in Chrome, Firefox, and Safari engine — honest about limits',
        sec5Lead: 'Controls stay easy to tap on phones, tables collapse neatly on narrow screens, and text contrast stays readable across all three themes.',
        a11yVerifiedTitle: 'Checked in 3 browser engines',
        a11yBadge: 'Chrome · Firefox · WebKit',
        a11yVerifiedItems: [
          'Checked automatically in Chrome, Firefox, and Safari’s engine (WebKit) with zero sideways scrolling from 320px phones to wide desktops.',
          'Comfortable tap targets, 16px mobile inputs, drawer navigation, dropdowns, and tooltips verified in all three engines.',
          'Clear keyboard focus rings and high-contrast colors checked across all three themes.'
        ],
        a11yLimitTitle: 'Checked on 2 real phones; broader coverage unverified',
        a11yLimitDesc: 'Checked on real phones (Samsung Galaxy Flip 5 and iPhone 17 Pro) and worked; other phone models and OS versions remain untested.',
        a11yLinkIssues: 'Read Known Issues',
        a11yLinkShowcase: 'Real-Device Checklist',
        sec5TechSummary: 'Technical details',
        sec5TechItems: [
          'Automated CI checks run scripts/qa.mjs, scripts/qa-render.mjs, and scripts/qa-site.mjs across Chromium, Firefox, and WebKit at 320px, 375px, 414px, 768px, 1024px, and 1440px.',
          'Live CI stack smoke suite verifies Laravel, Vite, Django, and Static (HTTP & file://) including dynamic fragment re-initialization.',
          'Programmatic WCAG AA contrast >= 4.5:1 verified across default, dark, and mint themes; hardware check notes (Samsung Galaxy Flip 5 and iPhone 17 Pro) and engine details live in KNOWN-ISSUES.md.'
        ],
        sec5TechDocLinkLabel: 'Read accessibility & browser docs',

        sec6Kicker: '05 · Make it yours',
        sec6Title: 'Match the colors to your project',
        sec6Lead: 'Pick from 3 palettes in light or dark mode, choose main and secondary colors, and see every change right across the site and demo pages.',
        themePreviewTitle: 'Live Color Preview',
        themePreviewDesc: 'This card, its badges, alert box, and buttons update immediately whenever you switch colors in the color panel.',
        themePreviewAlertTitle: 'Readable contrast in every palette',
        themePreviewAlertDesc: 'Text, borders, and surfaces stay crisp across Pop Classic, Candy Pastel, and Acid Mono in both light and dark modes.',

        sec7Kicker: '06 · Status & roadmap',
        sec7Title: 'Pre-1.0 status and upcoming milestones',
        sec7Lead: 'Wakuframe is currently at v' + cfg.version + ' (pre-1.0). Class names, theme variables, and JavaScript helpers may still change before v1.0.0.',
        roadmapItems: [
          { tag: 'Done · v0.6.0', title: '3 color palettes, light/dark modes & live customizer', desc: 'Pop Classic, Candy Pastel, and Acid Mono palettes with light, dark, and system switching.' },
          { tag: 'Done · v0.6.1', title: '11-step scales, custom palettes, RTL & site-wide picker', desc: 'Single-source palette JSON, custom palette tool, right-to-left support, and a floating picker on every page.' },
          { tag: 'Next · v0.6.2–0.7.0', title: 'Grouped component demos, custom fonts & corner rounding', desc: 'Clean group-by-group component pages plus font family and corner radius choices across the kit.' }
        ],
        changelogBtn: 'Read CHANGELOG.md',

        sec8Kicker: '07 · Support the project',
        sec8Title: 'Help keep Wakuframe free and open source',
        sec8Desc: 'Wakuframe is free and open source. If it saves you time building internal tools or admin panels, a voluntary tip on Trakteer helps fund development time, real-device testing, and clearer guides.',
        sec8Note: 'No tracking widgets or third-party scripts — just a plain link to Trakteer. Free and open source under the MIT License.',
        sec8Btn: 'Support on Trakteer',

        customizerTrigger: 'Try the colors'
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
              <button type="button" class="wk-btn wk-btn--lg wk-btn--outline" data-wk-theme-panel-open aria-haspopup="dialog" aria-controls="wk-theme-panel" aria-expanded="false">
                ${icon('settings')}
                <span>${escapeHtml(copyText.customizerTrigger)}</span>
              </button>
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
            <img class="wk-site-shot-img" src="${relRoot}assets/site/screenshots/dashboard-crop.jpg" alt="${escapeHtml(copyText.shotAlt)}" width="1024" height="768" loading="eager">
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
              <div class="wk-flex wk-flex-col wk-gap-3">
                <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-3">
                  <span class="wk-font-mono wk-text-xs wk-font-bold">${escapeHtml(copyText.tab1BtnsLabel)}</span>
                  <button type="button" class="wk-btn wk-btn--primary">${escapeHtml(copyText.tab1Btn1)}</button>
                  <button type="button" class="wk-btn wk-btn--secondary">${escapeHtml(copyText.tab1Btn2)}</button>
                  <button type="button" class="wk-btn wk-btn--accent">${escapeHtml(copyText.tab1Btn3)}</button>
                </div>
                <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-2">
                  <span class="wk-font-mono wk-text-xs wk-font-bold">${escapeHtml(copyText.tab1BadgesLabel)}</span>
                  <span class="wk-badge wk-badge--primary">${escapeHtml(copyText.tab1Badge1)}</span>
                  <span class="wk-badge wk-badge--warning">${escapeHtml(copyText.tab1Badge2)}</span>
                  <span class="wk-badge wk-badge--success">${escapeHtml(copyText.tab1Badge3)}</span>
                </div>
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

        <details class="wk-tech-details">
          <summary>${escapeHtml(copyText.sec2TechSummary)}</summary>
          <div class="wk-tech-details-body">
            <ul class="wk-site-list">
              ${copyText.sec2TechItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n              ')}
            </ul>
            <div>
              <a class="wk-btn wk-btn--sm wk-btn--secondary" href="${relRoot}docs/tokens-theming/index.html">${escapeHtml(copyText.sec2TechDocLinkLabel)}</a>
            </div>
          </div>
        </details>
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
          <article class="wk-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(copyText.installGhTitle)}</h3>
              <span class="wk-badge wk-badge--primary">${escapeHtml(PUBLISHED_TAG)}</span>
            </header>
            <div class="wk-card-body">
              <p class="wk-mb-4">${escapeHtml(copyText.installGhDesc)}</p>
              <div class="wk-flex wk-flex-wrap wk-gap-3">
                <a class="wk-btn wk-btn--primary" href="${escapeHtml(releaseUrl)}" target="_blank" rel="noopener noreferrer">
                  ${icon('download')}
                  <span>${escapeHtml(copyText.installGhBtn)}</span>
                </a>
                <a class="wk-btn wk-btn--secondary" href="${relRoot}docs/installation/index.html">${escapeHtml(copyText.installLinkGuide)}</a>
                <a class="wk-btn wk-btn--secondary" href="${relRoot}integrations/plain-html/index.html">${escapeHtml(copyText.installLinkPlain)}</a>
                <a class="wk-btn wk-btn--secondary" href="${relRoot}integrations/cdn/README.md">${escapeHtml(copyText.installLinkCdn)}</a>
              </div>
            </div>
          </article>

          <div class="wk-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(copyText.installCdnTitle)}</h3>
              <span class="wk-badge wk-badge--primary">${escapeHtml(PUBLISHED_TAG)}</span>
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
        </div>

        <div class="wk-grid wk-grid-cols-2 wk-gap-6">
          <div class="wk-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(copyText.installHtmlTitle)}</h3>
              <span class="wk-badge wk-badge--success">dist/</span>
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
              <span class="wk-badge wk-badge--success">${escapeHtml(copyText.a11yBadge)}</span>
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
                <a class="wk-btn wk-btn--secondary" href="${relRoot}docs/REAL-DEVICE-CHECKLIST.md">${escapeHtml(copyText.a11yLinkShowcase)}</a>
              </div>
            </div>
          </article>
        </div>

        <details class="wk-tech-details">
          <summary>${escapeHtml(copyText.sec5TechSummary)}</summary>
          <div class="wk-tech-details-body">
            <ul class="wk-site-list">
              ${copyText.sec5TechItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n              ')}
            </ul>
            <div>
              <a class="wk-btn wk-btn--sm wk-btn--secondary" href="${relRoot}docs/accessibility-browsers/index.html">${escapeHtml(copyText.sec5TechDocLinkLabel)}</a>
            </div>
          </div>
        </details>
      </div>
    </section>

    <section class="wk-site-section wk-site-section--subtle" id="themes">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.sec6Kicker)}</span>
          <h2>${escapeHtml(copyText.sec6Title)}</h2>
          <p class="wk-site-lead">${escapeHtml(copyText.sec6Lead)}</p>
        </div>

        <div class="wk-mb-6">
          <button type="button" class="wk-btn wk-btn--lg wk-btn--primary" data-wk-theme-panel-open aria-haspopup="dialog" aria-controls="wk-theme-panel" aria-expanded="false">
            ${icon('settings')}
            <span>${escapeHtml(copyText.customizerTrigger)}</span>
          </button>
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

        <div class="wk-flex wk-flex-wrap wk-gap-3">
          <a class="wk-btn wk-btn--primary" href="${relRoot}${isId ? 'id/' : ''}roadmap/index.html">${escapeHtml(isId ? 'Lihat Peta Jalan Lengkap' : 'View Full Roadmap')}</a>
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
              <a class="wk-btn wk-btn--sm wk-btn--secondary" href="${relRoot}${isId ? 'id/' : ''}support/index.html">${escapeHtml(isId ? 'Detail Dukungan & FAQ' : 'Support Details & FAQ')}</a>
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
        title: 'Halaman demo & templat awal siap buka',
        lead: 'Semua demo di bawah ini adalah halaman HTML statis langsung dari folder pages/ — bisa dicoba langsung di browser tanpa server tambahan.',
        backBtn: 'Kembali ke Beranda',
        items: [
          {
            title: 'Dashboard',
            file: 'pages/dashboard.html',
            shot: 'dashboard-crop.jpg',
            alt: 'Pratinjau halaman dashboard Wakuframe (1024×768).',
            desc: 'Sidebar, kartu statistik, grafik batang, dan tabel.'
          },
          {
            title: 'Showcase',
            file: 'pages/showcase.html',
            shot: 'showcase-crop.jpg',
            alt: 'Pratinjau halaman pameran komponen Wakuframe (1024×768).',
            desc: 'Palet warna, 34 ikon, tombol, modal, dan tab.'
          },
          {
            title: 'Daftar Data',
            file: 'pages/list.html',
            shot: 'list-crop.jpg',
            alt: 'Pratinjau halaman daftar data Wakuframe (1024×768).',
            desc: 'Bilah filter, urut kolom, badge, dan baris ponsel.'
          },
          {
            title: 'Formulir',
            file: 'pages/form.html',
            shot: 'form-crop.jpg',
            alt: 'Pratinjau halaman formulir Wakuframe (1024×768).',
            desc: 'Input teks, pilihan, switch, dan status validasi.'
          }
        ],
        extras: [
          {
            title: 'Halaman Login',
            file: 'pages/login.html',
            desc: 'Tata letak masuk terpusat dan pemulihan akun.'
          },
          {
            title: 'Halaman Error 404',
            file: 'pages/404.html',
            desc: 'Halaman error siap pakai dengan tombol kembali.'
          }
        ],
        plainTitle: 'Starter HTML Polos (integrations/plain-html/index.html)',
        plainBadge: 'Starter',
        plainDesc: 'Templat awal paling ringkas untuk langsung disalin ke server statis atau dibuka dari folder lokal.',
        plainBtn: 'Buka Starter HTML Polos'
      }
    : {
        kicker: `Demo Hub · v${cfg.version}`,
        title: 'Live demo pages & starter templates',
        lead: 'Every demo below is a standalone static HTML page from pages/ that you can open directly in your browser.',
        backBtn: 'Back to Home',
        items: [
          {
            title: 'Dashboard',
            file: 'pages/dashboard.html',
            shot: 'dashboard-crop.jpg',
            alt: 'Preview of the Wakuframe dashboard page (1024×768).',
            desc: 'Sidebar, stat cards, bar chart, and recent table.'
          },
          {
            title: 'Showcase',
            file: 'pages/showcase.html',
            shot: 'showcase-crop.jpg',
            alt: 'Preview of the Wakuframe component showcase page (1024×768).',
            desc: 'Colors, 34 icons, buttons, modals, and tabs.'
          },
          {
            title: 'List',
            file: 'pages/list.html',
            shot: 'list-crop.jpg',
            alt: 'Preview of the Wakuframe data list page (1024×768).',
            desc: 'Filter bar, sortable columns, and stacked rows.'
          },
          {
            title: 'Form',
            file: 'pages/form.html',
            shot: 'form-crop.jpg',
            alt: 'Preview of the Wakuframe form and validation page (1024×768).',
            desc: 'Inputs, selects, switches, and field validation.'
          }
        ],
        extras: [
          {
            title: 'Login',
            file: 'pages/login.html',
            desc: 'Centered sign-in card and recovery layout.'
          },
          {
            title: '404',
            file: 'pages/404.html',
            desc: 'Standalone error page with home link.'
          }
        ],
        plainTitle: 'Plain HTML Starter (integrations/plain-html/index.html)',
        plainBadge: 'Starter',
        plainDesc: 'Minimal copy-paste starter layout you can upload to a static host or open from a local folder.',
        plainBtn: 'Open Plain HTML Starter'
      };

  const cardsHtml = copyText.items
    .map(
      (item) => `<a class="wk-demo-card" href="${relRoot}${escapeHtml(item.file)}">
          <img class="wk-demo-card-img" src="${relRoot}assets/site/screenshots/${escapeHtml(item.shot)}" alt="${escapeHtml(item.alt)}" width="1024" height="768" loading="lazy">
          <div class="wk-demo-card-body">
            <h2 class="wk-demo-card-title">${escapeHtml(item.title)}</h2>
            <p class="wk-demo-card-desc">${escapeHtml(item.desc)}</p>
          </div>
        </a>`
    )
    .join('\n        ');

  const extrasHtml = copyText.extras
    .map(
      (extra) => `<a class="wk-demo-extra-link" href="${relRoot}${escapeHtml(extra.file)}">
          <span class="wk-demo-extra-meta">
            <span class="wk-demo-extra-title">${escapeHtml(extra.title)}</span>
            <span class="wk-demo-extra-desc">${escapeHtml(extra.desc)}</span>
          </span>
          <span class="wk-badge wk-badge--outline">${escapeHtml(extra.file)}</span>
        </a>`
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

        <div class="wk-demo-gallery">
          ${cardsHtml}
        </div>

        <div class="wk-demo-extras">
          ${extrasHtml}
        </div>

        <section class="wk-mb-8" aria-labelledby="browse-components-heading">
          <div class="wk-site-section-head wk-mb-5">
            <h2 id="browse-components-heading">${isId ? 'Jelajahi komponen' : 'Browse components'}</h2>
            <p class="wk-site-lead">${isId
              ? 'Lihat tiap bagian satu per satu dengan pratinjau langsung dan contoh yang siap disalin.'
              : 'Open each group to inspect live previews and copy-ready HTML one piece at a time.'}</p>
          </div>
          <div class="wk-grid wk-grid-cols-3 wk-gap-4">
            ${(isId
              ? [
                  { title: 'Mulai', count: '3', href: 'demo/start/overview/index.html', desc: 'Pilihan warna langsung, ringkasan, dan gaya teks yang enak dibaca.' },
                  { title: 'Tata letak', count: '7', href: 'demo/layout/shell/index.html', desc: 'Kerangka halaman, menu samping, bilah atas, judul, dan bilah bawah.' },
                  { title: 'Formulir', count: '5', href: 'demo/forms/button/index.html', desc: 'Tombol, kotak isian, pilihan, kotak centang, dan sakelar.' },
                  { title: 'Tampilan data', count: '7', href: 'demo/data-display/card/index.html', desc: 'Kartu, angka ringkas, tabel, lencana, avatar, dan layar kosong.' },
                  { title: 'Umpan balik', count: '7', href: 'demo/feedback/alert/index.html', desc: 'Pesan peringatan, dialog, menu aksi, notifikasi, petunjuk, dan bilah progres.' },
                  { title: 'Navigasi', count: '3', href: 'demo/navigation/tabs/index.html', desc: 'Tab, nomor halaman, dan jejak posisi.' },
                  { title: 'Halaman', count: '6', href: 'demo/pages/dashboard/index.html', desc: 'Enam halaman contoh lengkap yang langsung bisa kamu buka.' }
                ]
              : [
                  { title: 'Start', count: '3', href: 'demo/start/overview/index.html', desc: 'Live color choices, quick overview, and readable text styles.' },
                  { title: 'Layout', count: '7', href: 'demo/layout/shell/index.html', desc: 'Page frame, side menu, top bar, headers, and bottom bar.' },
                  { title: 'Forms', count: '5', href: 'demo/forms/button/index.html', desc: 'Buttons, text boxes, dropdown selects, checkboxes, and switches.' },
                  { title: 'Data display', count: '7', href: 'demo/data-display/card/index.html', desc: 'Cards, summary numbers, tables, badges, avatars, and empty states.' },
                  { title: 'Feedback & overlays', count: '7', href: 'demo/feedback/alert/index.html', desc: 'Alerts, pop-up dialogs, action menus, notices, tips, and progress bars.' },
                  { title: 'Navigation', count: '3', href: 'demo/navigation/tabs/index.html', desc: 'Tabs, page numbers, and location trails.' },
                  { title: 'Pages', count: '6', href: 'demo/pages/dashboard/index.html', desc: 'Six ready-made starter screens you can open right away.' }
                ]
            ).map((grp) => `<a class="wk-card wk-card--flat" href="${relRoot}${grp.href}">
              <header class="wk-card-header">
                <h3 class="wk-card-title">${escapeHtml(grp.title)}</h3>
                <span class="wk-badge wk-badge--outline">${grp.count}</span>
              </header>
              <div class="wk-card-body">
                <p class="wk-text-sm wk-m-0">${escapeHtml(grp.desc)}</p>
              </div>
            </a>`).join('\n            ')}
          </div>
        </section>

        <article class="wk-card wk-card--accent">
          <header class="wk-card-header">
            <h2 class="wk-card-title">${escapeHtml(copyText.plainTitle)}</h2>
            <span class="wk-badge wk-badge--primary">${escapeHtml(copyText.plainBadge)}</span>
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
            <p>Sorry, the page you are looking for does not exist or has moved. Try one of the links below.</p>
            <div class="wk-flex wk-flex-wrap wk-gap-3">
              <a class="wk-btn wk-btn--primary" href="${relRoot}index.html">
                ${icon('home')}
                <span>Wakuframe Home (EN)</span>
              </a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}id/index.html">Beranda (ID)</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}docs/index.html">Documentation</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}demo/index.html">Demo Hub</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}pages/showcase.html">Component Showcase</a>
            </div>
          </div>
          <footer class="wk-card-footer">
            <span class="wk-font-mono wk-text-xs wk-text-muted">${escapeHtml(cfg.brandName)} v<span data-wk-site-version>${escapeHtml(cfg.version)}</span></span>
          </footer>
        </article>
      </div>
    </section>
  `;
}

const DOC_GROUP_ICONS = {
  'Getting Started': 'home',
  Foundations: 'dashboard',
  Components: 'components',
  'JavaScript & Extending': 'settings',
  Reference: 'info'
};

function parseFrontMatter(rawContent, fileName) {
  const normalized = rawContent.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    throw new Error(`Missing YAML front matter in site/content/docs/${fileName}`);
  }
  const meta = {};
  for (const line of match[1].split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) {
      continue;
    }
    const key = trimmed.slice(0, colonIdx).trim();
    let val = trimmed.slice(colonIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key === 'order') {
      meta[key] = Number(val);
    } else {
      meta[key] = val;
    }
  }
  for (const reqKey of ['title', 'description', 'group', 'order']) {
    if (meta[reqKey] === undefined || meta[reqKey] === '') {
      throw new Error(`Missing front matter "${reqKey}" in site/content/docs/${fileName}`);
    }
  }
  if (meta.slug === undefined) {
    throw new Error(`Missing front matter "slug" in site/content/docs/${fileName}`);
  }
  return { meta, body: match[2].trim() };
}

function slugifyHeading(text) {
  return String(text)
    .replace(/`([^`]*)`/g, '$1')
    .replace(/<[^>]+>/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section';
}

function renderGeneratedColorMatrixMarkdown() {
  const matrix = buildColorMatrix();
  const lines = [];

  lines.push('### Surface, Border & Shadow Visibility (`3 Palettes x 2 Modes`)', '');
  lines.push('| Palette | Mode | Paper | Surface | Ink | Border | Shadow | Ink vs Paper | Shadow vs Paper |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const s of matrix.surfaceChecks) {
    lines.push(`| ${s.paletteName} | ${s.mode} | \`${s.paper}\` | \`${s.surface}\` | \`${s.textInk}\` | \`${s.border}\` | \`${s.shadow}\` | ${s.textOnPaper.toFixed(2)}:1 | ${s.shadowOnPaper.toFixed(2)}:1 |`);
  }
  lines.push('');

  lines.push('### Default Theme Roles (`6 Color Roles x 3 Palettes x Light / Dark`)', '');
  lines.push('| Palette | Mode | Role | Fill | On-Fill | Ink | On-Fill vs Fill | Ink vs Paper | Ink vs Surface |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of matrix.roleRows) {
    lines.push(`| ${r.paletteName} | ${r.mode} | \`${r.role}\` | \`${r.fill}\` | \`${r.onFill}\` | \`${r.ink}\` | ${r.onFillContrast.toFixed(2)}:1 | ${r.inkOnPaperContrast.toFixed(2)}:1 | ${r.inkOnSurfaceContrast.toFixed(2)}:1 |`);
  }
  lines.push('');

  lines.push('### All 12 Hues (`3 Palettes x Light / Dark x 12 Hues = 72 States`)', '');
  lines.push('| Palette | Mode | Hue | Fill | On-Fill | Ink | On-Fill vs Fill | Ink vs Paper | Ink vs Surface |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const row of matrix.rows) {
    lines.push(`| ${row.paletteName} | ${row.mode} | \`${row.hue}\` | \`${row.fill}\` | \`${row.onFill}\` | \`${row.ink}\` | ${row.onFillContrast.toFixed(2)}:1 | ${row.inkOnPaperContrast.toFixed(2)}:1 | ${row.inkOnSurfaceContrast.toFixed(2)}:1 |`);
  }
  lines.push('');

  return lines.join('\n');
}

function renderGeneratedColorScaleMarkdown() {
  const palettes = loadShippedPalettes();
  const lines = [];
  for (const pal of palettes) {
    const { scales } = evaluatePaletteContrast(pal);
    lines.push(`### ${pal.name} (\`data-wk-palette="${pal.id}"\`) — 11-Step Hue Scales`, '');
    lines.push('| Hue | 50 | 100 | 200 | 300 (Dark Ink) | 400 (Fill) | 500 | 600 | 700 (Light Ink) | 800 | 900 | 950 |');
    lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const hue of COLOR_HUES) {
      const ramp = scales[hue];
      const cells = SCALE_STEPS.map((s) => `\`${ramp[s]}\``);
      lines.push(`| \`${hue}\` | ${cells.join(' | ')} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

function preprocessPreviewComments(markdown) {
  const withColors = markdown
    .replace('<!-- GENERATED:COLOR_MATRIX_TABLES -->', renderGeneratedColorMatrixMarkdown())
    .replace('<!-- GENERATED:COLOR_SCALE_TABLES -->', renderGeneratedColorScaleMarkdown());
  return withColors.replace(
    /<!--\s*preview:start\s*-->\n([\s\S]*?)\n<!--\s*preview:end\s*-->/g,
    (_, html) => `\`\`\`html preview\n${html}\n\`\`\``
  );
}

function renderDocMarkdown(rawBody, relRoot, fileName) {
  const headings = [];
  const usedIds = new Set([
    'main-content',
    'wk-sidebar',
    'wk-doc-search-input',
    'wk-doc-search-results',
    'wk-site-theme-css'
  ]);
  let prevDepth = 1;

  const md = new Marked({ gfm: true, breaks: false });
  md.use({
    renderer: {
      heading({ tokens, depth, text }) {
        if (depth < 2) {
          throw new Error(`site/content/docs/${fileName}: Markdown headings must start at ## (h2), found h${depth}`);
        }
        if (depth - prevDepth > 1) {
          throw new Error(`site/content/docs/${fileName}: Skipped heading level h${prevDepth} -> h${depth} ("${text}")`);
        }
        prevDepth = depth;

        const baseSlug = slugifyHeading(text);
        let id = baseSlug;
        let suffix = 2;
        while (usedIds.has(id)) {
          id = `${baseSlug}-${suffix++}`;
        }
        usedIds.add(id);

        const cleanText = String(text).replace(/`([^`]*)`/g, '$1').trim();
        if (depth === 2 || depth === 3) {
          headings.push({ depth, id, text: cleanText });
        }

        const inlineHtml = this.parser.parseInline(tokens);
        return `<h${depth} id="${escapeHtml(id)}">${inlineHtml} <a class="wk-doc-anchor" href="#${escapeHtml(id)}" aria-label="Link to section: ${escapeHtml(cleanText)}">#</a></h${depth}>\n`;
      },

      code({ text, lang }) {
        const cleanLang = (lang || '').trim();
        const isPreview = /^html(?:\s+|:)preview$/i.test(cleanLang);
        const langLabel = isPreview ? 'HTML' : (cleanLang || 'TEXT').toUpperCase();
        const codeBlockHtml = `<div class="wk-code-block">
  <div class="wk-code-header">
    <span class="wk-code-title">${escapeHtml(langLabel)}</span>
    <button type="button" class="wk-copy-btn" data-wk-copied-label="Copied">
      <span data-wk-copy-label>Copy</span>
    </button>
  </div>
  <pre class="wk-code-pre"><code>${escapeHtml(text)}</code></pre>
</div>`;

        if (!isPreview) {
          return `${codeBlockHtml}\n`;
        }

        return `<div class="wk-doc-example">
  <div class="wk-preview-frame">
    <div class="wk-preview-bar">
      <span class="wk-preview-label">Preview</span>
      <span class="wk-badge wk-badge--outline">Live Wakuframe HTML</span>
    </div>
    <div class="wk-preview-canvas">
${text}
    </div>
  </div>
  ${codeBlockHtml}
</div>\n`;
      },

      table(token) {
        const ths = token.header
          .map((cell) => {
            const alignCls = cell.align === 'right' ? ' class="wk-table-cell-numeric"' : '';
            return `<th scope="col"${alignCls}>${this.parser.parseInline(cell.tokens)}</th>`;
          })
          .join('');
        const rowsHtml = token.rows
          .map((row) => {
            const tds = row
              .map((cell) => {
                const alignCls = cell.align === 'right' ? ' class="wk-table-cell-numeric"' : '';
                return `<td${alignCls}>${this.parser.parseInline(cell.tokens)}</td>`;
              })
              .join('');
            return `<tr>${tds}</tr>`;
          })
          .join('\n');

        return `<div class="wk-table-wrap">
  <table class="wk-table wk-table--striped">
    <thead><tr>${ths}</tr></thead>
    <tbody>
${rowsHtml}
    </tbody>
  </table>
</div>\n`;
      },

      link(token) {
        const rawHref = String(token.href || '');
        const resolvedHref = rawHref.replace(/\{\{root\}\}/g, relRoot);
        const titleAttr = token.title ? ` title="${escapeHtml(token.title)}"` : '';
        const isExternal = /^https?:\/\//i.test(resolvedHref);
        const externalAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(resolvedHref)}"${titleAttr}${externalAttrs}>${this.parser.parseInline(token.tokens)}</a>`;
      }
    }
  });

  const preprocessed = preprocessPreviewComments(rawBody);
  const html = md.parse(preprocessed);
  return { html, headings };
}

function loadDocs() {
  const docsDir = path.join(ROOT_DIR, 'site/content/docs');
  if (!fs.existsSync(docsDir)) {
    throw new Error('Missing site/content/docs directory');
  }
  const files = fs.readdirSync(docsDir)
    .filter((f) => f.endsWith('.md'))
    .sort();

  const docs = files.map((fileName) => {
    const raw = fs.readFileSync(path.join(docsDir, fileName), 'utf8');
    const { meta, body } = parseFrontMatter(raw, fileName);
    const slug = String(meta.slug).replace(/^\/+|\/+$/g, '');
    const out = slug === '' ? 'docs/index.html' : `docs/${slug}/index.html`;
    return {
      fileName,
      title: String(meta.title),
      description: String(meta.description),
      group: String(meta.group),
      order: Number(meta.order),
      slug,
      out,
      canonicalPath: out,
      url: out,
      rawBody: body
    };
  });

  docs.sort((a, b) => a.order - b.order || a.fileName.localeCompare(b.fileName));
  return docs;
}

function groupDocsForSidebar(docs) {
  const groups = [];
  const map = new Map();
  for (const doc of docs) {
    if (!map.has(doc.group)) {
      const entry = { name: doc.group, items: [] };
      map.set(doc.group, entry);
      groups.push(entry);
    }
    map.get(doc.group).items.push(doc);
  }
  return groups;
}

function renderDocsShellPage(opts) {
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
    groups,
    activeOut,
    mainHtml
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
        brandHref: `${relRoot}id/index.html`,
        home: 'Beranda',
        demo: 'Demo Langsung',
        components: 'Komponen',
        blog: 'Blog',
        roadmap: 'Peta Jalan',
        about: 'Tentang',
        supportPage: 'Dukungan',
        support: 'Dukung di Trakteer',
        sidebarLabel: 'Navigasi dokumentasi',
        sidebarClose: 'Tutup navigasi',
        drawerOpen: 'Buka navigasi',
        collapseLabel: 'Ciutkan bilah samping',
        searchLabel: 'Cari dokumentasi',
        searchPlaceholder: 'Cari dokumentasi (EN)...',
        searchResultsLabel: 'Hasil pencarian dokumentasi',
        siteGroup: 'Situs',
        langSwitchLabel: 'Pilihan bahasa',
        footerKnownIssues: 'Isu Diketahui',
        footerChangelog: 'Catatan Perubahan',
        footerLicense: 'Lisensi MIT',
        footerNotices: 'Pihak Ketiga'
      }
    : {
        skip: 'Skip to main content',
        brandHref: `${relRoot}index.html`,
        home: 'Home',
        demo: 'Demo Hub',
        components: 'Components',
        blog: 'Blog',
        roadmap: 'Roadmap',
        about: 'About',
        supportPage: 'Support',
        support: 'Support on Trakteer',
        sidebarLabel: 'Documentation navigation',
        sidebarClose: 'Close navigation',
        drawerOpen: 'Open navigation',
        collapseLabel: 'Toggle sidebar',
        searchLabel: 'Search documentation',
        searchPlaceholder: 'Search docs...',
        searchResultsLabel: 'Documentation search results',
        siteGroup: 'Site',
        langSwitchLabel: 'Language selector',
        footerKnownIssues: 'Known Issues',
        footerChangelog: 'Changelog',
        footerLicense: 'MIT License',
        footerNotices: 'Third-Party Notices'
      };

  const homeHref = isId ? `${relRoot}id/index.html` : `${relRoot}index.html`;
  const demoHref = isId ? `${relRoot}id/demo/index.html` : `${relRoot}demo/index.html`;
  const blogHref = isId ? `${relRoot}id/blog/index.html` : `${relRoot}blog/index.html`;
  const roadmapHref = isId ? `${relRoot}id/roadmap/index.html` : `${relRoot}roadmap/index.html`;
  const aboutHref = isId ? `${relRoot}id/about/index.html` : `${relRoot}about/index.html`;
  const supportHref = isId ? `${relRoot}id/support/index.html` : `${relRoot}support/index.html`;

  const sidebarGroupsHtml = groups
    .map((group) => {
      const iconName = DOC_GROUP_ICONS[group.name] || 'components';
      const itemsHtml = group.items
        .map((item) => {
          const isActive = item.out === activeOut;
          const activeCls = isActive ? ' wk-nav-link--active' : '';
          const currentAttr = isActive ? ' aria-current="page"' : '';
          return `            <li>
              <a href="${relRoot}${escapeHtml(item.url)}" class="wk-nav-link${activeCls}"${currentAttr}>
                ${icon(iconName)}
                <span class="wk-nav-text">${escapeHtml(item.title)}</span>
              </a>
            </li>`;
        })
        .join('\n');

      return `        <div class="wk-nav-group">
          <span class="wk-nav-label">${escapeHtml(group.name)}</span>
          <ul class="wk-nav-list">
${itemsHtml}
          </ul>
        </div>`;
    })
    .join('\n\n');

  const enActiveCls = !isId ? ' wk-lang-link--active' : '';
  const idActiveCls = isId ? ' wk-lang-link--active' : '';

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <script src="${relRoot}dist/components/theme-init.min.js"></script>
  <meta name="wk-page-title" content="${escapeHtml(pageTitle)}">
  <title>${escapeHtml(pageTitle)} — ${escapeHtml(cfg.brandName)} Docs</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(pageTitle)} — ${escapeHtml(cfg.brandName)} Docs">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)} — ${escapeHtml(cfg.brandName)} Docs">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(enFullUrl)}">
  <link rel="alternate" hreflang="id" href="${escapeHtml(idFullUrl)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(enFullUrl)}">
  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(isId ? `Blog ${cfg.brandName} (ID)` : `${cfg.brandName} Blog (EN)`)}" href="${relRoot}${isId ? 'id/' : ''}blog/feed.xml">
  <link rel="icon" type="image/svg+xml" href="${relRoot}assets/site/favicon.svg">
  <link rel="stylesheet" href="${relRoot}dist/wakuframe.min.css">
  <link rel="stylesheet" href="${relRoot}dist/themes/palettes.min.css">
  <link rel="stylesheet" href="${relRoot}dist/components/theme-panel.min.css">
  <link rel="stylesheet" href="${relRoot}assets/site/site.css">
</head>
<body data-wk-site-root="${relRoot}">
  <a class="wk-site-skip" href="#main-content">${escapeHtml(labels.skip)}</a>

  <div class="wk-shell">
    <aside class="wk-sidebar" id="wk-sidebar" aria-label="${escapeHtml(labels.sidebarLabel)}">
      <div class="wk-sidebar-brand">
        <a href="${escapeHtml(labels.brandHref)}" class="wk-brand-link">
          <span class="wk-brand-mark" data-wk-brand-short>${escapeHtml(cfg.brandShort)}</span>
          <span class="wk-brand-text">
            <strong class="wk-brand-name" data-wk-brand>${escapeHtml(cfg.brandName)}</strong>
            <span class="wk-brand-version">v<span data-wk-site-version>${escapeHtml(cfg.version)}</span> Docs</span>
          </span>
        </a>
        <button type="button" class="wk-sidebar-close" data-wk-sidebar-close aria-label="${escapeHtml(labels.sidebarClose)}">
          ${icon('x')}
        </button>
      </div>

      <nav class="wk-sidebar-nav" aria-label="${escapeHtml(labels.sidebarLabel)}">
${sidebarGroupsHtml}

        <div class="wk-nav-group">
          <span class="wk-nav-label">${escapeHtml(labels.siteGroup)}</span>
          <ul class="wk-nav-list">
            <li>
              <a href="${escapeHtml(homeHref)}" class="wk-nav-link">
                ${icon('home')}
                <span class="wk-nav-text">${escapeHtml(labels.home)}</span>
              </a>
            </li>
            <li>
              <a href="${escapeHtml(demoHref)}" class="wk-nav-link">
                ${icon('dashboard')}
                <span class="wk-nav-text">${escapeHtml(labels.demo)}</span>
              </a>
            </li>
            <li>
              <a href="${relRoot}demo/start/overview/index.html" class="wk-nav-link">
                ${icon('components')}
                <span class="wk-nav-text">${escapeHtml(labels.components)}</span>
              </a>
            </li>
            <li>
              <a href="${escapeHtml(blogHref)}" class="wk-nav-link">
                ${icon('list')}
                <span class="wk-nav-text">${escapeHtml(labels.blog)}</span>
              </a>
            </li>
            <li>
              <a href="${escapeHtml(roadmapHref)}" class="wk-nav-link">
                ${icon('clock')}
                <span class="wk-nav-text">${escapeHtml(labels.roadmap)}</span>
              </a>
            </li>
            <li>
              <a href="${escapeHtml(aboutHref)}" class="wk-nav-link">
                ${icon('info')}
                <span class="wk-nav-text">${escapeHtml(labels.about)}</span>
              </a>
            </li>
            <li>
              <a href="${escapeHtml(supportHref)}" class="wk-nav-link">
                ${icon('check-circle')}
                <span class="wk-nav-text">${escapeHtml(labels.supportPage)}</span>
              </a>
            </li>
            <li>
              <a href="${TRAKTEER_URL}" class="wk-nav-link" target="_blank" rel="noopener noreferrer">
                ${icon('bell')}
                <span class="wk-nav-text">${escapeHtml(labels.support)}</span>
              </a>
            </li>
          </ul>
        </div>
      </nav>
    </aside>

    <div class="wk-sidebar-backdrop" data-wk-sidebar-backdrop aria-hidden="true"></div>

    <div class="wk-main">
      <header class="wk-topbar">
        <div class="wk-topbar-left">
          <button type="button" class="wk-topbar-menu-btn" data-wk-sidebar-toggle aria-controls="wk-sidebar" aria-expanded="false" aria-label="${escapeHtml(labels.drawerOpen)}">
            ${icon('menu')}
          </button>
          <button type="button" class="wk-topbar-collapse-btn" data-wk-sidebar-collapse aria-controls="wk-sidebar" aria-expanded="true" aria-label="${escapeHtml(labels.collapseLabel)}">
            ${icon('chevron-left')}
          </button>
          <div class="wk-topbar-search wk-doc-search" role="search" data-wk-doc-search>
            <label for="wk-doc-search-input" class="wk-sr-only">${escapeHtml(labels.searchLabel)}</label>
            <svg class="wk-icon wk-topbar-search-icon" aria-hidden="true"><use href="#wk-icon-search"></use></svg>
            <input
              id="wk-doc-search-input"
              type="search"
              class="wk-topbar-search-input"
              placeholder="${escapeHtml(labels.searchPlaceholder)}"
              autocomplete="off"
              aria-controls="wk-doc-search-results"
              aria-expanded="false"
            >
            <div id="wk-doc-search-results" class="wk-doc-search-results" role="region" aria-label="${escapeHtml(labels.searchResultsLabel)}" hidden></div>
          </div>
        </div>

        <div class="wk-topbar-actions">
          <div class="wk-doc-top-links">
            <a class="wk-doc-top-link" href="${escapeHtml(homeHref)}">${escapeHtml(labels.home)}</a>
            <a class="wk-doc-top-link" href="${escapeHtml(demoHref)}">${escapeHtml(labels.demo)}</a>
            <a class="wk-doc-top-link" href="${escapeHtml(blogHref)}">${escapeHtml(labels.blog)}</a>
            <a class="wk-doc-top-link" href="${escapeHtml(supportHref)}">${escapeHtml(labels.supportPage)}</a>
          </div>
          <div class="wk-lang-switch" role="group" aria-label="${escapeHtml(labels.langSwitchLabel)}">
            <a class="wk-lang-link${enActiveCls}" href="${escapeHtml(enHref)}" hreflang="en" lang="en"${!isId ? ' aria-current="true"' : ''}>EN</a>
            <a class="wk-lang-link${idActiveCls}" href="${escapeHtml(idHref)}" hreflang="id" lang="id"${isId ? ' aria-current="true"' : ''}>ID</a>
          </div>
        </div>
      </header>

      <main id="main-content" class="wk-content">
${mainHtml}
      </main>

      <footer class="wk-footer">
        <div class="wk-footer-inner">
          <p class="wk-mb-0">&copy; <span data-wk-year>${escapeHtml(cfg.copyrightYear)}</span> <strong data-wk-brand>${escapeHtml(cfg.brandName)}</strong> &middot; MIT License</p>
          <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-4">
            <a class="wk-site-footer-link" href="${relRoot}KNOWN-ISSUES.md">${escapeHtml(labels.footerKnownIssues)}</a>
            <a class="wk-site-footer-link" href="${relRoot}CHANGELOG.md">${escapeHtml(labels.footerChangelog)}</a>
            <a class="wk-site-footer-link" href="${relRoot}LICENSE">${escapeHtml(labels.footerLicense)}</a>
            <a class="wk-site-footer-link" href="${relRoot}THIRD-PARTY-NOTICES.md">${escapeHtml(labels.footerNotices)}</a>
            <span class="wk-font-mono wk-text-xs">v<span data-wk-site-version>${escapeHtml(cfg.version)}</span> (pre-1.0)</span>
          </div>
        </div>
      </footer>
    </div>
  </div>

  <script src="${relRoot}dist/wakuframe.min.js" defer></script>
  <script src="${relRoot}dist/components/theme.min.js" defer></script>
  <script src="${relRoot}dist/components/theme-panel.min.js" defer></script>
  <script src="${relRoot}assets/site/search-index.js" defer></script>
  <script src="${relRoot}assets/site/site.js" defer></script>
</body>
</html>
`;
}

function renderDocPageMain(cfg, doc, prevDoc, nextDoc, relRoot, bodyHtml) {
  const editUrl = `${REPO_URL}/blob/main/site/content/docs/${doc.fileName}`;
  const isRootDoc = doc.slug === '';
  const breadcrumbLast = isRootDoc
    ? `<li aria-current="page">${escapeHtml(doc.title)}</li>`
    : `<li><a href="${relRoot}docs/index.html">Docs</a></li>
                <li aria-current="page">${escapeHtml(doc.title)}</li>`;

  const prevHtml = prevDoc
    ? `<a class="wk-doc-pager-card" href="${relRoot}${escapeHtml(prevDoc.url)}">
        <span class="wk-doc-pager-dir">${icon('chevron-left')} Previous</span>
        <span class="wk-doc-pager-title">${escapeHtml(prevDoc.title)}</span>
      </a>`
    : '<span class="wk-doc-pager-spacer" aria-hidden="true"></span>';

  const nextHtml = nextDoc
    ? `<a class="wk-doc-pager-card wk-doc-pager-card--next" href="${relRoot}${escapeHtml(nextDoc.url)}">
        <span class="wk-doc-pager-dir">Next ${icon('chevron-right')}</span>
        <span class="wk-doc-pager-title">${escapeHtml(nextDoc.title)}</span>
      </a>`
    : '<span class="wk-doc-pager-spacer" aria-hidden="true"></span>';

  return `        <div class="wk-page-header">
          <div class="wk-page-header-main">
            <nav aria-label="Breadcrumb">
              <ol class="wk-breadcrumb-list">
                <li><a href="${relRoot}index.html">Home</a></li>
                ${breadcrumbLast}
              </ol>
            </nav>
            <h1 class="wk-page-title">${escapeHtml(doc.title)}</h1>
            <p class="wk-page-subtitle">${escapeHtml(doc.description)}</p>
          </div>
          <div class="wk-page-actions">
            <span class="wk-badge wk-badge--primary">${escapeHtml(doc.group)}</span>
            <span class="wk-badge wk-badge--outline">v${escapeHtml(cfg.version)}</span>
          </div>
        </div>

        <article class="wk-doc-prose">
${bodyHtml}
        </article>

        <div class="wk-doc-meta-bar">
          <a class="wk-btn wk-btn--secondary wk-btn--sm" href="${escapeHtml(editUrl)}" target="_blank" rel="noopener noreferrer">
            ${icon('edit')}
            <span>Edit this page on GitHub</span>
          </a>
          <span class="wk-font-mono wk-text-xs wk-text-muted">Pre-1.0 (v${escapeHtml(cfg.version)}) &middot; MIT License</span>
        </div>

        <nav class="wk-doc-pager" aria-label="Documentation pagination">
          ${prevHtml}
          ${nextHtml}
        </nav>`;
}

function renderIdDocsBridgeMain(cfg, groups, relRoot) {
  const groupCardsHtml = groups
    .map((group) => {
      const linksHtml = group.items
        .map(
          (item) => `<li>
                <a class="wk-site-footer-link" href="${relRoot}${escapeHtml(item.url)}">${escapeHtml(item.title)}</a>
                <p class="wk-text-xs wk-text-muted wk-mb-0">${escapeHtml(item.description)}</p>
              </li>`
        )
        .join('\n              ');

      return `<article class="wk-card">
            <header class="wk-card-header">
              <h2 class="wk-card-title">${escapeHtml(group.name)}</h2>
              <span class="wk-badge wk-badge--outline">English</span>
            </header>
            <div class="wk-card-body">
              <ul class="wk-site-footer-list">
              ${linksHtml}
              </ul>
            </div>
          </article>`;
    })
    .join('\n          ');

  return `        <div class="wk-page-header">
          <div class="wk-page-header-main">
            <nav aria-label="Breadcrumb">
              <ol class="wk-breadcrumb-list">
                <li><a href="${relRoot}id/index.html">Beranda</a></li>
                <li aria-current="page">Dokumentasi</li>
              </ol>
            </nav>
            <h1 class="wk-page-title">Dokumentasi Wakuframe (Jembatan Bahasa)</h1>
            <p class="wk-page-subtitle">Panduan teknis lengkap saat ini tersedia dalam bahasa Inggris sambil mempertahankan beranda dan pusat demo berbahasa Indonesia.</p>
          </div>
          <div class="wk-page-actions">
            <a class="wk-btn wk-btn--primary" href="${relRoot}docs/index.html">
              ${icon('chevron-right')}
              <span>Buka Dokumentasi (EN)</span>
            </a>
          </div>
        </div>

        <div class="wk-alert wk-alert--info wk-mb-6" role="status">
          <span class="wk-alert-icon" aria-hidden="true">${icon('info')}</span>
          <div class="wk-alert-body">
            <p class="wk-alert-title">Dokumentasi Teknis Saat Ini Berbahasa Inggris</p>
            <p class="wk-alert-desc">
              Untuk menjaga keakuratan referensi kelas <code>.wk-*</code>, token <code>--wk-*</code>, dan API JavaScript selama masa pra-1.0 (<code>v${escapeHtml(cfg.version)}</code>), halaman dokumentasi mendalam ditulis dalam bahasa Inggris. Beranda (<a href="${relRoot}id/index.html">Beranda ID</a>) dan <a href="${relRoot}id/demo/index.html">Pusat Demo ID</a> tetap tersedia dalam bahasa Indonesia.
            </p>
          </div>
        </div>

        <div class="wk-grid wk-grid-cols-2 wk-gap-6 wk-mb-6">
          ${groupCardsHtml}
        </div>

        <article class="wk-card wk-card--accent">
          <header class="wk-card-header">
            <h2 class="wk-card-title">Tautan Cepat Repositori</h2>
            <span class="wk-badge wk-badge--primary">v${escapeHtml(cfg.version)}</span>
          </header>
          <div class="wk-card-body">
            <div class="wk-flex wk-flex-wrap wk-gap-3">
              <a class="wk-btn wk-btn--primary" href="${relRoot}docs/quick-start/index.html">Quick Start (EN)</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}docs/installation/index.html">Installation Matrix (EN)</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}id/demo/index.html">Pusat Demo (ID)</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}KNOWN-ISSUES.md">KNOWN-ISSUES.md</a>
            </div>
          </div>
        </article>`;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function parseBlogFrontMatter(rawContent, fileRel) {
  const normalized = rawContent.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    throw new Error(`Missing YAML front matter in ${fileRel}`);
  }
  const meta = {};
  let currentListKey = null;
  for (const line of match[1].split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    if (trimmed.startsWith('- ') && currentListKey) {
      let item = trimmed.slice(2).trim();
      if ((item.startsWith('"') && item.endsWith('"')) || (item.startsWith("'") && item.endsWith("'"))) {
        item = item.slice(1, -1);
      }
      meta[currentListKey].push(item);
      continue;
    }
    currentListKey = null;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) {
      continue;
    }
    const key = trimmed.slice(0, colonIdx).trim();
    let val = trimmed.slice(colonIdx + 1).trim();
    if (val === '') {
      meta[key] = [];
      currentListKey = key;
      continue;
    }
    if (val.startsWith('[') && val.endsWith(']')) {
      meta[key] = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
      continue;
    }
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    meta[key] = val;
  }

  for (const reqKey of ['title', 'date', 'summary', 'lang', 'slug']) {
    if (!meta[reqKey] || typeof meta[reqKey] !== 'string') {
      throw new Error(`Missing front matter "${reqKey}" in ${fileRel}`);
    }
  }
  if (!Array.isArray(meta.tags) || meta.tags.length === 0) {
    throw new Error(`Missing front matter "tags" array in ${fileRel}`);
  }
  if (meta.lang !== 'en' && meta.lang !== 'id') {
    throw new Error(`Invalid front matter lang "${meta.lang}" in ${fileRel}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) {
    throw new Error(`Invalid front matter date "${meta.date}" in ${fileRel} (expected YYYY-MM-DD)`);
  }
  return { meta, body: match[2].trim() };
}

function loadBlogPosts() {
  const blogBaseDir = path.join(ROOT_DIR, 'site/content/blog');
  if (!fs.existsSync(blogBaseDir)) {
    throw new Error('Missing site/content/blog directory');
  }

  const posts = [];
  for (const lang of ['en', 'id']) {
    const langDir = path.join(blogBaseDir, lang);
    if (!fs.existsSync(langDir)) {
      continue;
    }
    const files = fs.readdirSync(langDir).filter((f) => f.endsWith('.md')).sort();
    for (const fileName of files) {
      const fileRel = `site/content/blog/${lang}/${fileName}`;
      const raw = fs.readFileSync(path.join(langDir, fileName), 'utf8');
      const { meta, body } = parseBlogFrontMatter(raw, fileRel);
      const slug = String(meta.slug).replace(/^\/+|\/+$/g, '');
      const out = lang === 'id' ? `id/blog/${slug}/index.html` : `blog/${slug}/index.html`;
      posts.push({
        fileRel,
        fileName,
        title: meta.title,
        date: meta.date,
        summary: meta.summary,
        tags: meta.tags.map((t) => t.toLowerCase()),
        lang: meta.lang,
        slug,
        out,
        canonicalPath: out,
        rawBody: body
      });
    }
  }

  posts.sort((a, b) => b.date.localeCompare(a.date) || a.lang.localeCompare(b.lang) || a.slug.localeCompare(b.slug));
  return posts;
}

function renderBlogMarkdown(rawBody, relRoot, fileRel) {
  let prevDepth = 1;
  const usedIds = new Set(['main-content', 'wk-site-nav', 'wk-site-theme-css']);
  const md = new Marked({ gfm: true, breaks: false });
  md.use({
    renderer: {
      heading({ tokens, depth, text }) {
        if (depth < 2) {
          throw new Error(`${fileRel}: Blog headings must start at ## (h2), found h${depth}`);
        }
        if (depth - prevDepth > 1) {
          throw new Error(`${fileRel}: Skipped heading level h${prevDepth} -> h${depth} ("${text}")`);
        }
        prevDepth = depth;

        const baseSlug = slugifyHeading(text);
        let id = baseSlug;
        let suffix = 2;
        while (usedIds.has(id)) {
          id = `${baseSlug}-${suffix++}`;
        }
        usedIds.add(id);

        const cleanText = String(text).replace(/`([^`]*)`/g, '$1').trim();
        const inlineHtml = this.parser.parseInline(tokens);
        return `<h${depth} id="${escapeHtml(id)}">${inlineHtml} <a class="wk-doc-anchor" href="#${escapeHtml(id)}" aria-label="Link to section: ${escapeHtml(cleanText)}">#</a></h${depth}>\n`;
      },

      code({ text, lang }) {
        const cleanLang = (lang || '').trim();
        const langLabel = (cleanLang || 'TEXT').toUpperCase();
        return `<div class="wk-code-block">
  <div class="wk-code-header">
    <span class="wk-code-title">${escapeHtml(langLabel)}</span>
    <button type="button" class="wk-copy-btn" data-wk-copied-label="Copied">
      <span data-wk-copy-label>Copy</span>
    </button>
  </div>
  <pre class="wk-code-pre"><code>${escapeHtml(text)}</code></pre>
</div>\n`;
      },

      table(token) {
        const ths = token.header
          .map((cell) => {
            const alignCls = cell.align === 'right' ? ' class="wk-table-cell-numeric"' : '';
            return `<th scope="col"${alignCls}>${this.parser.parseInline(cell.tokens)}</th>`;
          })
          .join('');
        const rowsHtml = token.rows
          .map((row) => {
            const tds = row
              .map((cell) => {
                const alignCls = cell.align === 'right' ? ' class="wk-table-cell-numeric"' : '';
                return `<td${alignCls}>${this.parser.parseInline(cell.tokens)}</td>`;
              })
              .join('');
            return `<tr>${tds}</tr>`;
          })
          .join('\n');

        return `<div class="wk-table-wrap">
  <table class="wk-table wk-table--striped">
    <thead><tr>${ths}</tr></thead>
    <tbody>
${rowsHtml}
    </tbody>
  </table>
</div>\n`;
      },

      link(token) {
        const rawHref = String(token.href || '');
        const resolvedHref = rawHref.replace(/\{\{root\}\}/g, relRoot);
        const titleAttr = token.title ? ` title="${escapeHtml(token.title)}"` : '';
        const isExternal = /^https?:\/\//i.test(resolvedHref);
        const externalAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(resolvedHref)}"${titleAttr}${externalAttrs}>${this.parser.parseInline(token.tokens)}</a>`;
      }
    }
  });

  return md.parse(rawBody);
}

function renderBlogIndexPage(cfg, lang, posts, allTags, relRoot) {
  const isId = lang === 'id';
  const homeHref = isId ? `${relRoot}id/index.html` : `${relRoot}index.html`;
  const copyText = isId
    ? {
        kicker: `Blog · v${cfg.version} (Pra-1.0)`,
        title: 'Blog & Catatan Pengembangan Wakuframe',
        lead: 'Catatan tentang alasan di balik desain Wakuframe, progres pengembangan yang jujur, dan hal-hal yang masih terus diuji.',
        rssBtn: 'Umpan RSS (XML)',
        backBtn: 'Kembali ke Beranda',
        allTags: 'Semua Topik',
        readBtn: 'Baca artikel'
      }
    : {
        kicker: `Blog · v${cfg.version} (Pre-1.0)`,
        title: 'Wakuframe Blog & Devlogs',
        lead: 'Notes on how Wakuframe is designed, what works today, and honest progress updates on the road to 1.0.',
        rssBtn: 'RSS Feed (XML)',
        backBtn: 'Back to Home',
        allTags: 'All Topics',
        readBtn: 'Read article'
      };

  const tagFiltersHtml = allTags
    .map(
      (tag) => `<a class="wk-blog-tag" href="${relRoot}blog/tags/${escapeHtml(tag)}/index.html">#${escapeHtml(tag)}</a>`
    )
    .join('\n          ');

  const cardsHtml = posts
    .map((post) => {
      const tagsHtml = post.tags
        .map(
          (tag) => `<a class="wk-blog-tag" href="${relRoot}blog/tags/${escapeHtml(tag)}/index.html">#${escapeHtml(tag)}</a>`
        )
        .join('\n              ');

      return `<article class="wk-card">
          <header class="wk-card-header">
            <h2 class="wk-card-title">${escapeHtml(post.title)}</h2>
            <span class="wk-badge wk-badge--outline">${escapeHtml(post.lang.toUpperCase())}</span>
          </header>
          <div class="wk-card-body wk-flex wk-flex-col wk-gap-4">
            <div class="wk-blog-meta">
              <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>
            </div>
            <p class="wk-mb-0">${escapeHtml(post.summary)}</p>
            <div class="wk-blog-tags">
              ${tagsHtml}
            </div>
          </div>
          <footer class="wk-card-footer">
            <a class="wk-btn wk-btn--primary" href="${relRoot}${escapeHtml(post.out)}">
              ${icon('chevron-right')}
              <span>${escapeHtml(copyText.readBtn)}</span>
            </a>
          </footer>
        </article>`;
    })
    .join('\n        ');

  return `
    <section class="wk-site-section">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.kicker)}</span>
          <h1>${escapeHtml(copyText.title)}</h1>
          <p class="wk-site-lead">${escapeHtml(copyText.lead)}</p>
          <div class="wk-flex wk-flex-wrap wk-gap-3">
            <a class="wk-btn wk-btn--primary" href="${relRoot}${isId ? 'id/' : ''}blog/feed.xml">
              ${icon('bell')}
              <span>${escapeHtml(copyText.rssBtn)}</span>
            </a>
            <a class="wk-btn wk-btn--secondary" href="${escapeHtml(homeHref)}">
              ${icon('chevron-left')}
              <span>${escapeHtml(copyText.backBtn)}</span>
            </a>
          </div>
        </div>

        <div class="wk-blog-tags wk-mb-8" aria-label="${escapeHtml(copyText.allTags)}">
          <span class="wk-blog-tag wk-blog-tag--active">${escapeHtml(copyText.allTags)}</span>
          ${tagFiltersHtml}
        </div>

        <div class="wk-grid wk-grid-cols-2 wk-gap-6">
          ${cardsHtml}
        </div>
      </div>
    </section>
  `;
}

function renderBlogPostPage(cfg, post, prevPost, nextPost, siblingPost, relRoot, bodyHtml) {
  const isId = post.lang === 'id';
  const homeHref = isId ? `${relRoot}id/index.html` : `${relRoot}index.html`;
  const blogHref = isId ? `${relRoot}id/blog/index.html` : `${relRoot}blog/index.html`;
  const editUrl = `${REPO_URL}/blob/main/${post.fileRel}`;

  const labels = isId
    ? {
        home: 'Beranda',
        blog: 'Blog',
        published: 'Diterbitkan',
        langAlt: 'Read in English',
        backToBlog: 'Semua Artikel',
        prev: 'Sebelumnya',
        next: 'Berikutnya',
        edit: 'Sunting di GitHub',
        rss: 'Umpan RSS'
      }
    : {
        home: 'Home',
        blog: 'Blog',
        published: 'Published',
        langAlt: 'Baca dalam Bahasa Indonesia',
        backToBlog: 'All Posts',
        prev: 'Previous',
        next: 'Next',
        edit: 'Edit on GitHub',
        rss: 'RSS Feed'
      };

  const tagsHtml = post.tags
    .map(
      (tag) => `<a class="wk-blog-tag" href="${relRoot}blog/tags/${escapeHtml(tag)}/index.html">#${escapeHtml(tag)}</a>`
    )
    .join('\n          ');

  const siblingHtml = siblingPost
    ? `<a class="wk-btn wk-btn--secondary wk-btn--sm" href="${relRoot}${escapeHtml(siblingPost.out)}">${escapeHtml(labels.langAlt)}</a>`
    : '';

  const prevHtml = prevPost
    ? `<a class="wk-doc-pager-card" href="${relRoot}${escapeHtml(prevPost.out)}">
        <span class="wk-doc-pager-dir">${icon('chevron-left')} ${escapeHtml(labels.prev)}</span>
        <span class="wk-doc-pager-title">${escapeHtml(prevPost.title)}</span>
      </a>`
    : '<span class="wk-doc-pager-spacer" aria-hidden="true"></span>';

  const nextHtml = nextPost
    ? `<a class="wk-doc-pager-card wk-doc-pager-card--next" href="${relRoot}${escapeHtml(nextPost.out)}">
        <span class="wk-doc-pager-dir">${escapeHtml(labels.next)} ${icon('chevron-right')}</span>
        <span class="wk-doc-pager-title">${escapeHtml(nextPost.title)}</span>
      </a>`
    : '<span class="wk-doc-pager-spacer" aria-hidden="true"></span>';

  return `
    <section class="wk-site-section">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <nav aria-label="Breadcrumb">
            <ol class="wk-breadcrumb-list">
              <li><a href="${escapeHtml(homeHref)}">${escapeHtml(labels.home)}</a></li>
              <li><a href="${escapeHtml(blogHref)}">${escapeHtml(labels.blog)}</a></li>
              <li aria-current="page">${escapeHtml(post.title)}</li>
            </ol>
          </nav>
          <div class="wk-blog-meta">
            <span class="wk-badge wk-badge--primary">${escapeHtml(post.lang.toUpperCase())}</span>
            <span>${escapeHtml(labels.published)}: <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time></span>
            <span class="wk-badge wk-badge--outline">v${escapeHtml(cfg.version)}</span>
          </div>
          <h1>${escapeHtml(post.title)}</h1>
          <p class="wk-site-lead">${escapeHtml(post.summary)}</p>
          <div class="wk-blog-tags">
            ${tagsHtml}
          </div>
          <div class="wk-flex wk-flex-wrap wk-gap-3">
            ${siblingHtml}
            <a class="wk-btn wk-btn--secondary wk-btn--sm" href="${escapeHtml(blogHref)}">
              ${icon('chevron-left')}
              <span>${escapeHtml(labels.backToBlog)}</span>
            </a>
            <a class="wk-btn wk-btn--secondary wk-btn--sm" href="${relRoot}${isId ? 'id/' : ''}blog/feed.xml">${escapeHtml(labels.rss)}</a>
          </div>
        </div>

        <article class="wk-doc-prose">
${bodyHtml}
        </article>

        <div class="wk-doc-meta-bar">
          <a class="wk-btn wk-btn--secondary wk-btn--sm" href="${escapeHtml(editUrl)}" target="_blank" rel="noopener noreferrer">
            ${icon('edit')}
            <span>${escapeHtml(labels.edit)}</span>
          </a>
          <span class="wk-font-mono wk-text-xs wk-text-muted">Pre-1.0 (v${escapeHtml(cfg.version)}) &middot; MIT License</span>
        </div>

        <nav class="wk-doc-pager" aria-label="Blog post pagination">
          ${prevHtml}
          ${nextHtml}
        </nav>
      </div>
    </section>
  `;
}

function renderBlogTagPage(cfg, tag, matchingPosts, allTags, relRoot) {
  const tagChipsHtml = allTags
    .map((t) => {
      const activeCls = t === tag ? ' wk-blog-tag--active' : '';
      const currentAttr = t === tag ? ' aria-current="page"' : '';
      return `<a class="wk-blog-tag${activeCls}" href="${relRoot}blog/tags/${escapeHtml(t)}/index.html"${currentAttr}>#${escapeHtml(t)}</a>`;
    })
    .join('\n          ');

  const cardsHtml = matchingPosts
    .map((post) => {
      const readLabel = post.lang === 'id' ? 'Baca artikel (ID)' : 'Read article (EN)';
      return `<article class="wk-card">
          <header class="wk-card-header">
            <h2 class="wk-card-title">${escapeHtml(post.title)}</h2>
            <span class="wk-badge wk-badge--primary">${escapeHtml(post.lang.toUpperCase())}</span>
          </header>
          <div class="wk-card-body wk-flex wk-flex-col wk-gap-3">
            <div class="wk-blog-meta">
              <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>
            </div>
            <p class="wk-mb-0">${escapeHtml(post.summary)}</p>
          </div>
          <footer class="wk-card-footer">
            <a class="wk-btn wk-btn--primary" href="${relRoot}${escapeHtml(post.out)}">
              ${icon('chevron-right')}
              <span>${escapeHtml(readLabel)}</span>
            </a>
          </footer>
        </article>`;
    })
    .join('\n        ');

  return `
    <section class="wk-site-section">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <nav aria-label="Breadcrumb">
            <ol class="wk-breadcrumb-list">
              <li><a href="${relRoot}index.html">Home</a></li>
              <li><a href="${relRoot}blog/index.html">Blog</a></li>
              <li aria-current="page">#${escapeHtml(tag)}</li>
            </ol>
          </nav>
          <span class="wk-site-kicker">Tag Archive · v${escapeHtml(cfg.version)}</span>
          <h1>Posts tagged #${escapeHtml(tag)}</h1>
          <p class="wk-site-lead">Showing ${matchingPosts.length} bilingual post entries tagged with "${escapeHtml(tag)}".</p>
          <div class="wk-flex wk-flex-wrap wk-gap-3">
            <a class="wk-btn wk-btn--secondary" href="${relRoot}blog/index.html">
              ${icon('chevron-left')}
              <span>Blog Index (EN)</span>
            </a>
            <a class="wk-btn wk-btn--secondary" href="${relRoot}id/blog/index.html">Blog Index (ID)</a>
            <a class="wk-btn wk-btn--secondary" href="${relRoot}blog/feed.xml">RSS Feed (EN)</a>
            <a class="wk-btn wk-btn--secondary" href="${relRoot}id/blog/feed.xml">Umpan RSS (ID)</a>
          </div>
        </div>

        <div class="wk-blog-tags wk-mb-8" aria-label="Blog tags">
          ${tagChipsHtml}
        </div>

        <div class="wk-grid wk-grid-cols-2 wk-gap-6">
          ${cardsHtml}
        </div>
      </div>
    </section>
  `;
}

const RETIRED_TAG_REDIRECTS = {
  architecture: 'story',
  accessibility: 'mobile',
  qa: 'devlog',
  'neo-brutalism': 'looks'
};

function generateBlogTagRedirects(cfg) {
  const written = [];
  for (const [oldTag, newTag] of Object.entries(RETIRED_TAG_REDIRECTS)) {
    const out = `blog/tags/${oldTag}/index.html`;
    const targetRel = `../${newTag}/index.html`;
    const targetCanonical = `${SITE_BASE_URL}/blog/tags/${newTag}/`;
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex">
  <title>Redirecting to #${escapeHtml(newTag)} — ${escapeHtml(cfg.brandName)}</title>
  <link rel="canonical" href="${escapeHtml(targetCanonical)}">
  <meta http-equiv="refresh" content="0; url=${escapeHtml(targetRel)}">
</head>
<body>
  <p>This tag moved to <a href="${escapeHtml(targetRel)}">#${escapeHtml(newTag)}</a>.</p>
</body>
</html>
`;
    written.push(writeOutput(out, html));
  }
  return written;
}

function generateBlogRssFeed(cfg, lang, posts, buildDateUtc) {
  const isId = lang === 'id';
  const out = isId ? 'id/blog/feed.xml' : 'blog/feed.xml';
  const blogLink = isId ? `${SITE_BASE_URL}/id/blog/` : `${SITE_BASE_URL}/blog/`;
  const selfLink = `${SITE_BASE_URL}/${out}`;
  const title = isId ? `Blog ${cfg.brandName}` : `${cfg.brandName} Blog`;
  const description = isId
    ? `Catatan dan devlog yang aku tulis sambil bikin ${cfg.brandName} — kit UI admin gratis dan open source (masih pra-1.0, v${cfg.version}).`
    : `Notes and devlogs I write while building ${cfg.brandName} — a free, open-source admin UI kit (still pre-1.0, v${cfg.version}).`;

  const itemsXml = posts
    .map((post) => {
      const canonicalUrl = `${SITE_BASE_URL}/${post.canonicalPath}`.replace(/\/index\.html$/, '/');
      const pubDate = new Date(`${post.date}T00:00:00Z`).toUTCString();
      const categoriesXml = post.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join('\n');
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(canonicalUrl)}</link>
      <guid isPermaLink="true">${escapeXml(canonicalUrl)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <description>${escapeXml(post.summary)}</description>
${categoriesXml}
    </item>`;
    })
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(blogLink)}</link>
    <description>${escapeXml(description)}</description>
    <language>${escapeXml(lang)}</language>
    <lastBuildDate>${escapeXml(buildDateUtc)}</lastBuildDate>
    <atom:link href="${escapeXml(selfLink)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
  return writeOutput(out, rssXml);
}

function renderSupportPage(cfg, lang, relRoot) {
  const isId = lang === 'id';
  const homeHref = isId ? `${relRoot}id/index.html` : `${relRoot}index.html`;
  const aboutHref = isId ? `${relRoot}id/about/index.html` : `${relRoot}about/index.html`;

  const copyText = isId
    ? {
        kicker: `Dukungan Sukarela · v${cfg.version}`,
        title: 'Dukung Pengembangan Wakuframe',
        lead: 'Wakuframe gratis dan open source. Kalau kit ini membantu kerjamu lebih cepat, dukungan sukarela lewat Trakteer sangat berarti untuk menjaga proyek ini terus jalan — tanpa paksaan sama sekali.',
        boxKicker: 'Trakteer',
        boxTitle: 'Dukung lewat Trakteer',
        boxDesc: 'Tombol di bawah ini adalah tautan biasa ke halaman Trakteer. Situs Wakuframe tidak memasang widget pihak ketiga, skrip pelacak, atau cookie.',
        boxBtn: 'Dukung di Trakteer',
        fundsTitle: 'Untuk apa dukungan ini digunakan',
        fundsCards: [
          {
            badge: '01 · Pengembangan',
            title: 'Waktu untuk Terus Membangun',
            desc: 'Menyempurnakan komponen yang ada, membereskan bug kecil, dan memoles kit menuju rilis 1.0 yang stabil.'
          },
          {
            badge: '02 · Perangkat',
            title: 'Uji di Lebih Banyak Perangkat Nyata',
            desc: 'Menguji tampilan langsung di ponsel, tablet, dan browser selain Chromium seperti Firefox dan Safari.'
          },
          {
            badge: '03 · Panduan',
            title: 'Menulis Panduan yang Lebih Jelas',
            desc: 'Membuat panduan pemasangan yang mudah diikuti, contoh HTML polos, dan dokumentasi bahasa Indonesia & Inggris.'
          }
        ],
        faqTitle: 'Pertanyaan yang Sering Ditanyakan',
        faqs: [
          {
            q: 'Apakah Wakuframe akan tetap gratis?',
            a: 'Ya. Wakuframe dirilis di bawah Lisensi MIT dan akan selalu gratis serta terbuka.'
          },
          {
            q: 'Apakah ada fitur berbayar atau paket khusus?',
            a: 'Tidak ada. Semua komponen, tema, ikon, dan templat awal tersedia di repositori yang sama untuk semua orang.'
          },
          {
            q: 'Kenapa tidak ada penghitung donatur atau widget Trakteer?',
            a: 'Supaya halaman tetap cepat, bisa dibuka langsung dari folder lokal, dan bebas dari pelacak atau skrip pihak ketiga.'
          },
          {
            q: 'Bagaimana cara membantu selain berdonasi?',
            a: 'Melaporkan bug, memberi masukan soal kenyamanan pakai, atau mengirim pull request di GitHub sudah sangat membantu.'
          }
        ],
        backBtn: 'Kembali ke Beranda',
        aboutBtn: 'Tentang Wakuteka',
        licenseBtn: 'Baca Lisensi MIT'
      }
    : {
        kicker: `Voluntary Support · v${cfg.version}`,
        title: 'Support Wakuframe Development',
        lead: 'Wakuframe is free and open source. If it helps you ship an admin UI faster, voluntary support on Trakteer helps keep the project moving — with zero pressure.',
        boxKicker: 'Trakteer',
        boxTitle: 'Support via Trakteer',
        boxDesc: 'This is a plain link to Trakteer. No tracking widgets, pop-ups, or third-party cookies are loaded here.',
        boxBtn: 'Support on Trakteer',
        fundsTitle: 'What donations help fund',
        fundsCards: [
          {
            badge: '01 · Building',
            title: 'Time to Keep Building',
            desc: 'Improving existing components, fixing edge cases, and polishing the kit toward a stable 1.0 release.'
          },
          {
            badge: '02 · Devices',
            title: 'Testing on More Real Devices',
            desc: 'Testing on physical phones, tablets, and browsers beyond Chromium such as Firefox and Safari.'
          },
          {
            badge: '03 · Guides',
            title: 'Writing Clearer Guides',
            desc: 'Creating step-by-step setup guides, plain HTML starters, and clearer English/Indonesian docs.'
          }
        ],
        faqTitle: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Does Wakuframe stay free?',
            a: 'Yes. Wakuframe is free and open source under the MIT License forever.'
          },
          {
            q: 'Are there paid plans or locked components?',
            a: 'No. Every component, theme, icon, and starter template lives in the same public open-source repository.'
          },
          {
            q: 'Why is there no embedded Trakteer widget or supporter counter?',
            a: 'To keep every page fast, working straight from a local folder, and free of third-party cookies or tracking scripts.'
          },
          {
            q: 'How else can I help without donating?',
            a: 'Bug reports, usability feedback, documentation fixes, and pull requests on GitHub help just as much.'
          }
        ],
        backBtn: 'Back to Home',
        aboutBtn: 'About Wakuteka',
        licenseBtn: 'Read MIT License'
      };

  const fundsHtml = copyText.fundsCards
    .map(
      (c) => `<article class="wk-card">
          <header class="wk-card-header">
            <h3 class="wk-card-title">${escapeHtml(c.title)}</h3>
            <span class="wk-badge wk-badge--outline">${escapeHtml(c.badge)}</span>
          </header>
          <div class="wk-card-body">
            <p class="wk-mb-0">${escapeHtml(c.desc)}</p>
          </div>
        </article>`
    )
    .join('\n        ');

  const faqsHtml = copyText.faqs
    .map(
      (f) => `<article class="wk-card">
          <header class="wk-card-header">
            <h3 class="wk-card-title">${escapeHtml(f.q)}</h3>
          </header>
          <div class="wk-card-body">
            <p class="wk-mb-0">${escapeHtml(f.a)}</p>
          </div>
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
        </div>

        <div class="wk-support-box wk-mb-10">
          <div class="wk-support-grid">
            <div class="wk-flex wk-flex-col wk-gap-3">
              <span class="wk-site-kicker">${escapeHtml(copyText.boxKicker)}</span>
              <h2>${escapeHtml(copyText.boxTitle)}</h2>
              <p class="wk-mb-0">${escapeHtml(copyText.boxDesc)}</p>
            </div>
            <div class="wk-flex wk-flex-col wk-items-start wk-gap-3">
              <a class="wk-btn wk-btn--lg wk-btn--primary" href="${TRAKTEER_URL}" target="_blank" rel="noopener noreferrer">
                ${icon('bell')}
                <span>${escapeHtml(copyText.boxBtn)}</span>
              </a>
              <span class="wk-font-mono wk-text-xs wk-text-muted">https://trakteer.id/anggafartiteur</span>
            </div>
          </div>
        </div>

        <h2 class="wk-mb-5">${escapeHtml(copyText.fundsTitle)}</h2>
        <div class="wk-grid wk-grid-cols-3 wk-gap-5 wk-mb-10">
          ${fundsHtml}
        </div>

        <h2 class="wk-mb-5">${escapeHtml(copyText.faqTitle)}</h2>
        <div class="wk-grid wk-grid-cols-2 wk-gap-5 wk-mb-8">
          ${faqsHtml}
        </div>

        <div class="wk-flex wk-flex-wrap wk-gap-3">
          <a class="wk-btn wk-btn--secondary" href="${escapeHtml(homeHref)}">
            ${icon('chevron-left')}
            <span>${escapeHtml(copyText.backBtn)}</span>
          </a>
          <a class="wk-btn wk-btn--secondary" href="${escapeHtml(aboutHref)}">${escapeHtml(copyText.aboutBtn)}</a>
          <a class="wk-btn wk-btn--secondary" href="${relRoot}LICENSE">${escapeHtml(copyText.licenseBtn)}</a>
        </div>
      </div>
    </section>
  `;
}

function renderRoadmapPage(cfg, lang, relRoot) {
  const isId = lang === 'id';
  const homeHref = isId ? `${relRoot}id/index.html` : `${relRoot}index.html`;

  const copyText = isId
    ? {
        kicker: `Peta Jalan Produk · v${cfg.version} (Pra-1.0)`,
        title: 'Peta Jalan Produk Wakuframe',
        lead: 'Peta jalan ini merangkum fitur produk yang sudah rilis dan rencana ke depan. Wakuframe tetap gratis dan open source di bawah Lisensi MIT.',
        noticeTitle: 'Status Pra-1.0',
        noticeDesc: `Wakuframe saat ini berada di versi v${cfg.version}. Nama kelas dan beberapa detail masih bisa disempurnakan sebelum rilis v1.0.0.`,
        backBtn: 'Kembali ke Beranda',
        changelogBtn: 'Baca CHANGELOG.md',
        issuesBtn: 'Baca KNOWN-ISSUES.md',
        techSummary: 'Detail teknis rilis & target',
        techItems: [
          'v0.1.0: Token --wk-* inti, skrip JS IIFE yang aman untuk file://, serta build.mjs dan qa.mjs tanpa dependensi.',
          'v0.2.0: Kaskade CSS @layer, 3 tema terverifikasi WCAG AA, modul ESM, dan pencarian dokumentasi offline.',
          'v0.4.0: Matriks CI otomatis lintas browser (Chromium, Firefox, WebKit) dari 320px hingga 1440px + emulasi sentuh 375px.',
          'v0.5.0: Anggaran ukuran per modul lewat budgets.json + dist/wakuframe-core.min.js dan uji proyek nyata di CI (Laravel, Vite, Django, Statis).',
          'v0.6.0: Sistem 12 hue x 9 role warna, 3 palet dual-mode (Pop Classic, Candy Pastel, Acid Mono), mode terang/gelap/sistem tanpa kedip, dan panel kustomisasi interaktif.',
          'Berikutnya: Skala 11 langkah & audit properti logis CSS (v0.6.1), pengaturan huruf & sudut (v0.7.0), dan rilis paket registri (v0.8.0).'
        ],
        techDocLabel: 'Baca dokumentasi changelog & versi',
        milestones: [
          {
            version: 'v0.1.0',
            status: 'Selesai',
            badgeCls: 'wk-badge--success',
            title: 'Kit Inti, Tata Letak Shell & 6 Halaman Demo',
            items: [
              'Gaya dasar, tata letak sidebar responsif, formulir, tabel, dan komponen notifikasi serta modal.',
              'Komponen interaktif (sidebar, dropdown, modal, tab, toast) dan 34 ikon bawaan yang bisa dibuka langsung dari folder lokal.',
              'Enam halaman demo siap pakai (dashboard, daftar data, formulir, showcase komponen, login, dan 404).'
            ]
          },
          {
            version: 'v0.2.0',
            status: 'Selesai',
            badgeCls: 'wk-badge--success',
            title: '3 Tema, Poles Layar Sentuh & Starter Framework',
            items: [
              'Tiga tema kontras tinggi siap pakai (Default, Dark, dan Mint) yang bisa diganti seketika.',
              'Polesan layar sentuh di ponsel (tombol nyaman disentuh, input 16px, tabel bertumpuk, dan navigasi bawah).',
              'Pembaruan komponen untuk konten dinamis, paket terpisah per komponen, dan starter PHP serta Node.'
            ]
          },
          {
            version: 'v0.4.0',
            status: 'Selesai',
            badgeCls: 'wk-badge--success',
            title: 'Uji Otomatis Chrome, Firefox & WebKit + Daftar Cek Ponsel',
            items: [
              'Lolos pengujian otomatis penuh di Chrome (Chromium), Firefox, dan mesin Safari (WebKit) dari lebar 320px sampai 1440px.',
              'Perbaikan pembungkus grup tombol di 320px, penutupan dropdown/tooltip saat sentuh luar di WebKit, dan ukuran judul di layar sangat sempit.',
              'Panduan uji 10 menit untuk perangkat ponsel nyata (dicek di Samsung Galaxy Flip 5 dan iPhone 17 Pro).'
            ]
          },
          {
            version: 'v0.5.0',
            status: 'Selesai',
            badgeCls: 'wk-badge--success',
            title: 'Batas Ukuran Modular & Uji Proyek Nyata (Laravel, Vite, Django, Statis)',
            items: [
              'Memisahkan paket inti berukuran ramping sehingga pengguna produksi cukup memuat bagian yang dipakai saja.',
              'Membuktikan Wakuframe di proyek nyata Laravel, Vite, Django, dan halaman statis langsung dalam uji otomatis.',
              'Menetapkan urutan peta jalan produk hingga v1.0.0 bersama prioritas grafik, tabel data, dan editor teks.'
            ]
          },
          {
            version: 'v0.6.0',
            status: 'Selesai',
            badgeCls: 'wk-badge--success',
            title: '3 Palet Warna, Mode Terang/Gelap & Panel Kustomisasi Beranda',
            items: [
              'Sistem warna baru dengan 12 keluarga warna, 3 warna netral, dan 9 peran semantik dengan aturan teks di atas isi.',
              'Tiga palet mode ganda (Pop Classic, Candy Pastel, Acid Mono) yang otomatis menjaga keterbacaan teks, garis tepi, dan bayangan.',
              'Panel Coba Warnanya di beranda untuk mencoba palet, mode terang/gelap/sistem, serta warna utama dan kedua langsung di browser.'
            ]
          },
          {
            version: 'v0.6.1–0.8.0',
            status: 'Berikutnya',
            badgeCls: 'wk-badge--primary',
            title: 'Skala 11 Langkah, Huruf/Sudut & Rilis Paket Registri',
            items: [
              'Skala warna 11 tingkat, peringatan kontras untuk palet buatan sendiri, dan perapihan tata letak kanan-ke-kiri (v0.6.1).',
              'Pengaturan jenis huruf dan sudut kartu yang diterapkan ke seluruh kit (v0.7.0).',
              'Merilis paket resmi ke npm, Composer/Packagist, dan PyPI untuk instalasi satu perintah (v0.8.0).'
            ]
          }
        ]
      }
    : {
        kicker: `Product Roadmap · v${cfg.version} (Pre-1.0)`,
        title: 'Public Product Roadmap',
        lead: 'What has shipped in the kit so far and what comes next. Wakuframe stays free and open source under the MIT License.',
        noticeTitle: 'Pre-1.0 Notice',
        noticeDesc: `Wakuframe is currently at v${cfg.version}. Class names and helper APIs may still evolve before v1.0.0.`,
        backBtn: 'Back to Home',
        changelogBtn: 'Read CHANGELOG.md',
        issuesBtn: 'Read KNOWN-ISSUES.md',
        techSummary: 'Technical details',
        techItems: [
          'v0.1.0: Core --wk-* custom properties, zero-dependency file:// IIFE JavaScript modules, and scripts/build.mjs + scripts/qa.mjs.',
          'v0.2.0: Explicit CSS @layer cascade, 3 WCAG AA verified themes, ESM bundle wrapper, and client-side docs search.',
          'v0.4.0: Automated cross-browser CI matrix across Chromium, Firefox, and WebKit (320px–1440px + 375px touch emulation).',
          'v0.5.0: Per-component gzip budgets via budgets.json + wakuframe-core.min.js and automated CI smoke proofs for Laravel, Vite, Django, and Static.',
          'v0.6.0: 12-hue x 9-role color architecture, Pop/Candy/Acid dual-mode palettes, zero-flash theme boot script, Wakuframe.theme JS API, and landing customizer.',
          'Up next: 11-step scales & CSS logical-property audit (v0.6.1), font family & corner radius controls (v0.7.0), and registry package releases (v0.8.0).'
        ],
        techDocLabel: 'Read changelog & versioning docs',
        milestones: [
          {
            version: 'v0.1.0',
            status: 'Done',
            badgeCls: 'wk-badge--success',
            title: 'Core Kit, App Shell & 6 Demo Pages',
            items: [
              'Core styles, responsive sidebar shell, forms, data tables, feedback banners, and utility classes.',
              'Interactive modules (sidebar, dropdown, modal, tabs, toast) and 34 inline SVG icons that open straight from local files.',
              'Six standalone demo pages (dashboard, list, form, showcase, login, 404).'
            ]
          },
          {
            version: 'v0.2.0',
            status: 'Done',
            badgeCls: 'wk-badge--success',
            title: '3 Themes, Mobile Touch Polish & Starter Templates',
            items: [
              'Three high-contrast themes (Default, Dark, and Mint) with instant stylesheet switching.',
              'Mobile touch polish (comfortable touch targets, 16px mobile inputs, stacked card tables, and bottom nav).',
              'Modular component files plus starter templates for PHP, Node, Python, Rails, Go, Java, and .NET.'
            ]
          },
          {
            version: 'v0.4.0',
            status: 'Done',
            badgeCls: 'wk-badge--success',
            title: 'Automated Chrome, Firefox & WebKit Checks + Phone Checklist',
            items: [
              'Passing automated checks across Chrome (Chromium), Firefox, and Safari’s engine (WebKit) from 320px to 1440px plus 375px touch tests.',
              'Fixes for button-group wrapping at 320px, outside-tap dismissal for dropdowns/tooltips on WebKit, and small-phone headings.',
              'Short 10-minute physical device checklist (verified on Samsung Galaxy Flip 5 and iPhone 17 Pro).'
            ]
          },
          {
            version: 'v0.5.0',
            status: 'Done',
            badgeCls: 'wk-badge--success',
            title: 'Modular Size Limits & Real-Stack CI Proofs (Laravel, Vite, Django, Static)',
            items: [
              'Added a compact core script and per-part size limits so production pages only load what they use.',
              'Booted and tested real Laravel, Vite, Django, and Static apps in automated checks including live content swaps.',
              'Published the validated roadmap toward v1.0.0 with prioritized charts, datatables, and editor support.'
            ]
          },
          {
            version: 'v0.6.0',
            status: 'Done',
            badgeCls: 'wk-badge--success',
            title: '3 Color Palettes, Light/Dark Modes & Landing Customizer',
            items: [
              'Twelve named hues, three neutrals, and nine semantic roles keeping text on color fills readable across modes.',
              'Three dual-mode palettes (Pop Classic, Candy Pastel, Acid Mono) with automatic contrast enforcement for fills, text, borders, and shadows.',
              'Interactive Try the Colors panel on the landing page with instant light, dark, and system switching saved locally in the browser.'
            ]
          },
          {
            version: 'v0.6.1–0.8.0',
            status: 'Up Next',
            badgeCls: 'wk-badge--primary',
            title: '11-Step Scales, Fonts/Radius & Public Package Releases',
            items: [
              'Full 11-step hue scales, custom-palette contrast warnings, hand-tuned ink refinements, and full right-to-left cleanup (v0.6.1).',
              'Font family selection and corner radius options applied across the whole kit (v0.7.0).',
              'Publishing verified packages on npm, Packagist (PHP), and PyPI for one-command installs (v0.8.0).'
            ]
          }
        ]
      };

  const milestonesHtml = copyText.milestones
    .map(
      (m) => `<article class="wk-roadmap-item">
          <div class="wk-roadmap-head">
            <h2 class="wk-card-title">${escapeHtml(m.title)}</h2>
            <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-2">
              <span class="wk-badge wk-badge--outline">${escapeHtml(m.version)}</span>
              <span class="wk-badge ${escapeHtml(m.badgeCls)}">${escapeHtml(m.status)}</span>
            </div>
          </div>
          <ul class="wk-site-list">
            ${m.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n            ')}
          </ul>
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
        </div>

        <div class="wk-alert wk-alert--info wk-mb-8" role="status">
          <span class="wk-alert-icon" aria-hidden="true">${icon('info')}</span>
          <div class="wk-alert-body">
            <p class="wk-alert-title">${escapeHtml(copyText.noticeTitle)}</p>
            <p class="wk-alert-desc">${escapeHtml(copyText.noticeDesc)}</p>
          </div>
        </div>

        <div class="wk-roadmap-list wk-mb-6">
          ${milestonesHtml}
        </div>

        <details class="wk-tech-details wk-mb-8">
          <summary>${escapeHtml(copyText.techSummary)}</summary>
          <div class="wk-tech-details-body">
            <ul class="wk-site-list">
              ${copyText.techItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n              ')}
            </ul>
            <div>
              <a class="wk-btn wk-btn--sm wk-btn--secondary" href="${relRoot}docs/changelog-versioning/index.html">${escapeHtml(copyText.techDocLabel)}</a>
            </div>
          </div>
        </details>

        <div class="wk-flex wk-flex-wrap wk-gap-3">
          <a class="wk-btn wk-btn--secondary" href="${escapeHtml(homeHref)}">
            ${icon('chevron-left')}
            <span>${escapeHtml(copyText.backBtn)}</span>
          </a>
          <a class="wk-btn wk-btn--secondary" href="${relRoot}CHANGELOG.md">${escapeHtml(copyText.changelogBtn)}</a>
          <a class="wk-btn wk-btn--secondary" href="${relRoot}KNOWN-ISSUES.md">${escapeHtml(copyText.issuesBtn)}</a>
        </div>
      </div>
    </section>
  `;
}

function renderAboutPage(cfg, lang, relRoot) {
  const isId = lang === 'id';
  const homeHref = isId ? `${relRoot}id/index.html` : `${relRoot}index.html`;
  const supportHref = isId ? `${relRoot}id/support/index.html` : `${relRoot}support/index.html`;

  const copyText = isId
    ? {
        kicker: `Tentang Proyek · v${cfg.version}`,
        title: 'Tentang Wakuframe & Wakuteka',
        lead: 'Wakuteka adalah studio perangkat lunak independen di balik Wakuframe, membangun alat pengembang yang ringkas, jujur, dan bebas ketergantungan berlebih.',
        whoTitle: 'Siapa yang membangun Wakuframe',
        whoDesc: 'Wakuframe dibuat dan dipelihara oleh anggafartiteur di Wakuteka sebagai kit UI admin neo-brutalist untuk aplikasi backend, alat internal, dan halaman HTML statis.',
        philTitle: 'Dibuat dari Nol & Tanpa Beban Runtime',
        philBadge: 'Original',
        philItems: [
          'Seluruh kelas CSS (wk-*), variabel warna, dan 34 ikon bawaan ditulis sendiri dari nol tanpa menyalin kode dari kit UI lain.',
          'Tanpa dependensi tambahan — cukup pasang dist/wakuframe.min.css dan dist/wakuframe.min.js, langsung jalan dari folder lokal maupun di belakang backend apa pun.',
          'Warna kontras tinggi dan navigasi keyboard yang jelas diperiksa secara otomatis sebelum setiap rilis.'
        ],
        techSummary: 'Detail teknis',
        techItems: [
          'Disiplin CSS token-only: 79 semantic CSS custom properties (--wk-*) dengan 0 warna literal di luar tokens-core.css.',
          'Kontras WCAG AA (>= 4.5:1) terverifikasi terprogram di tema default, dark, dan mint.',
          'Build pipeline Node.js tanpa dependensi eksternal (scripts/build.mjs) serta audit QA otomatis dan render Playwright Chromium (scripts/qa.mjs, scripts/qa-render.mjs).'
        ],
        techDocLabel: 'Baca dokumen pengenalan',
        legalTitle: 'Lisensi & Keterbukaan',
        legalDesc: 'Wakuframe gratis dan open source di bawah Lisensi MIT. Alat bantu build dan pengujian dicatat secara terbuka beserta batasan pengujian yang berlaku saat ini.',
        contribTitle: 'Cara Berkontribusi',
        contribDesc: 'Laporkan bug, temuan aksesibilitas, atau kirim pull request melalui GitHub. Pastikan perubahan mengikuti gaya kode dari nol dan lolos pemeriksaan otomatis.',
        repoBtn: 'Buka Repositori GitHub',
        supportBtn: 'Dukungan Proyek',
        backBtn: 'Kembali ke Beranda',
        licenseLink: 'Lisensi MIT (LICENSE)',
        noticesLink: 'Pemberitahuan Pihak Ketiga',
        decisionsLink: 'Keputusan Arsitektur (DECISIONS.md)',
        issuesLink: 'Isu Diketahui (KNOWN-ISSUES.md)'
      }
    : {
        kicker: `About · v${cfg.version}`,
        title: 'About Wakuframe & Wakuteka',
        lead: 'Wakuteka is the independent software studio behind Wakuframe, focused on straightforward, dependency-light developer tools and admin interfaces.',
        whoTitle: 'Who builds Wakuframe',
        whoDesc: 'Wakuframe is built and maintained by anggafartiteur at Wakuteka as a neo-brutalist admin UI kit for server-rendered backends, internal tools, and static HTML projects.',
        philTitle: 'Built from Scratch & Zero Runtime Deps',
        philBadge: 'Original',
        philItems: [
          'Authored from scratch with wk-* class names, theme variables, and 34 geometric SVG icons — zero code or markup copied from external UI kits.',
          'Zero extra dependencies — dist/wakuframe.min.css and dist/wakuframe.min.js run straight from local HTML files or behind any backend.',
          'High-contrast color pairs and keyboard focus indicators are checked automatically before every release.'
        ],
        techSummary: 'Technical details',
        techItems: [
          'Token-only CSS discipline: 79 semantic CSS custom properties (--wk-*) with zero hard-coded colors outside tokens-core.css.',
          'Programmatic WCAG AA (>= 4.5:1) contrast verification across default, dark, and mint themes.',
          'Zero-dependency Node.js build pipeline (scripts/build.mjs) plus automated QA harness and Playwright Chromium rendering checks.'
        ],
        techDocLabel: 'Read introduction docs',
        legalTitle: 'Licensing & Open Documentation',
        legalDesc: 'Wakuframe is free and open source under the MIT License. Build-time and testing tools are documented openly alongside current testing boundaries.',
        contribTitle: 'How to Contribute',
        contribDesc: 'Open an issue for bugs or usability findings, or submit an original pull request on GitHub that passes automated checks.',
        repoBtn: 'GitHub Repository',
        supportBtn: 'Support Page',
        backBtn: 'Back to Home',
        licenseLink: 'MIT License (LICENSE)',
        noticesLink: 'Third-Party Notices',
        decisionsLink: 'Architectural Decisions (DECISIONS.md)',
        issuesLink: 'Known Issues (KNOWN-ISSUES.md)'
      };

  return `
    <section class="wk-site-section">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.kicker)}</span>
          <h1>${escapeHtml(copyText.title)}</h1>
          <p class="wk-site-lead">${escapeHtml(copyText.lead)}</p>
        </div>

        <div class="wk-grid wk-grid-cols-2 wk-gap-6 wk-mb-8">
          <article class="wk-card">
            <header class="wk-card-header">
              <h2 class="wk-card-title">${escapeHtml(copyText.whoTitle)}</h2>
              <span class="wk-badge wk-badge--primary">Wakuteka</span>
            </header>
            <div class="wk-card-body">
              <p class="wk-mb-0">${escapeHtml(copyText.whoDesc)}</p>
            </div>
          </article>

          <article class="wk-card wk-card--accent">
            <header class="wk-card-header">
              <h2 class="wk-card-title">${escapeHtml(copyText.contribTitle)}</h2>
              <span class="wk-badge wk-badge--outline">GitHub</span>
            </header>
            <div class="wk-card-body wk-flex wk-flex-col wk-gap-4">
              <p class="wk-mb-0">${escapeHtml(copyText.contribDesc)}</p>
              <div class="wk-flex wk-flex-wrap wk-gap-3">
                <a class="wk-btn wk-btn--primary" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(copyText.repoBtn)}</a>
                <a class="wk-btn wk-btn--secondary" href="${escapeHtml(supportHref)}">${escapeHtml(copyText.supportBtn)}</a>
              </div>
            </div>
          </article>
        </div>

        <article class="wk-card wk-mb-6">
          <header class="wk-card-header">
            <h2 class="wk-card-title">${escapeHtml(copyText.philTitle)}</h2>
            <span class="wk-badge wk-badge--success">${escapeHtml(copyText.philBadge)}</span>
          </header>
          <div class="wk-card-body">
            <ul class="wk-site-list">
              ${copyText.philItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n              ')}
            </ul>
            <details class="wk-tech-details">
              <summary>${escapeHtml(copyText.techSummary)}</summary>
              <div class="wk-tech-details-body">
                <ul class="wk-site-list">
                  ${copyText.techItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n                  ')}
                </ul>
                <div>
                  <a class="wk-btn wk-btn--sm wk-btn--secondary" href="${relRoot}docs/index.html">${escapeHtml(copyText.techDocLabel)}</a>
                </div>
              </div>
            </details>
          </div>
        </article>

        <article class="wk-card wk-mb-8">
          <header class="wk-card-header">
            <h2 class="wk-card-title">${escapeHtml(copyText.legalTitle)}</h2>
            <span class="wk-badge wk-badge--outline">MIT</span>
          </header>
          <div class="wk-card-body wk-flex wk-flex-col wk-gap-4">
            <p class="wk-mb-0">${escapeHtml(copyText.legalDesc)}</p>
            <div class="wk-flex wk-flex-wrap wk-gap-3">
              <a class="wk-btn wk-btn--secondary" href="${relRoot}LICENSE">${escapeHtml(copyText.licenseLink)}</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}THIRD-PARTY-NOTICES.md">${escapeHtml(copyText.noticesLink)}</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}DECISIONS.md">${escapeHtml(copyText.decisionsLink)}</a>
              <a class="wk-btn wk-btn--secondary" href="${relRoot}KNOWN-ISSUES.md">${escapeHtml(copyText.issuesLink)}</a>
            </div>
          </div>
        </article>

        <div>
          <a class="wk-btn wk-btn--secondary" href="${escapeHtml(homeHref)}">
            ${icon('chevron-left')}
            <span>${escapeHtml(copyText.backBtn)}</span>
          </a>
        </div>
      </div>
    </section>
  `;
}

function loadComponentsManifest() {
  const manifest = readJson('components.json');
  const groups = Array.isArray(manifest.groups) ? manifest.groups : [];
  const entries = Array.isArray(manifest.entries) ? manifest.entries : [];
  const groupOrder = new Map(groups.map((g, i) => [g.id, i]));
  const orderedEntries = [];
  for (const grp of groups) {
    for (const entry of entries) {
      if (entry.group === grp.id) {
        orderedEntries.push({
          ...entry,
          groupName: grp.name,
          out: `demo/${entry.group}/${entry.slug}/index.html`,
          canonicalPath: `demo/${entry.group}/${entry.slug}/index.html`,
          url: `demo/${entry.group}/${entry.slug}/index.html`,
          groupIndex: groupOrder.get(entry.group) ?? 99
        });
      }
    }
  }
  return { manifest, groups, orderedEntries };
}

function renderDemoSidebarGroups(groups, orderedEntries, activeOut, relRoot) {
  const activeEntry = orderedEntries.find((e) => e.out === activeOut) || null;
  const activeGroupId = activeEntry ? activeEntry.group : 'start';
  return groups.map((grp) => {
    const grpEntries = orderedEntries.filter((e) => e.group === grp.id);
    const isOpen = grp.id === activeGroupId || grp.id === 'start';
    const itemsHtml = grpEntries.map((entry) => {
      const isCurrent = entry.out === activeOut;
      const cls = isCurrent ? 'wk-nav-link wk-nav-link--active' : 'wk-nav-link';
      const currentAttr = isCurrent ? ' aria-current="page"' : '';
      const searchText = `${entry.name} ${grp.name} ${entry.description} ${(entry.classes || []).join(' ')}`.toLowerCase();
      return `<li data-wk-demo-menu-item data-wk-demo-search="${escapeHtml(searchText)}">
                <a href="${relRoot}${entry.out}" class="${cls}"${currentAttr}>
                  <span class="wk-nav-text">${escapeHtml(entry.name)}</span>
                </a>
              </li>`;
    }).join('\n              ');
    return `<details class="wk-demo-group-details" data-wk-demo-group${isOpen ? ' open' : ''}>
              <summary class="wk-demo-group-summary">${escapeHtml(grp.name)}</summary>
              <ul class="wk-nav-list">
                ${itemsHtml}
              </ul>
            </details>`;
  }).join('\n            ');
}

function renderDemoComponentPage(opts) {
  const { cfg, entry, prevEntry, nextEntry, groups, orderedEntries, relRoot } = opts;
  const canonicalUrl = `${SITE_BASE_URL}/${entry.canonicalPath}`.replace(/\/index\.html$/, '/');
  const ogImageUrl = `${SITE_BASE_URL}/assets/site/og-wakuframe.png`;
  const sidebarGroupsHtml = renderDemoSidebarGroups(groups, orderedEntries, entry.out, relRoot);

  const variantBlocks = (entry.variants || []).map((v, idx) => {
    const rawHtml = String(v.html || '');
    const previewHtml = rawHtml.replace(/\.\.\/\.\.\/\.\.\//g, relRoot);
    const escapedCode = escapeHtml(rawHtml);
    return `<article class="wk-card wk-mb-6">
          <header class="wk-card-header">
            <h2 class="wk-card-title">${escapeHtml(v.label || `Variant ${idx + 1}`)}</h2>
            <span class="wk-badge wk-badge--outline">Live Preview</span>
          </header>
          <div class="wk-card-body wk-demo-variant-card">
            <div class="wk-demo-preview-stage" data-wk-preview-stage dir="ltr">
              ${previewHtml}
            </div>
            <div class="wk-code-block">
              <div class="wk-code-header">
                <span class="wk-code-title">HTML Snippet</span>
                <button type="button" class="wk-copy-btn" data-wk-copied-label="Copied">
                  <span data-wk-copy-label>Copy</span>
                </button>
              </div>
              <pre class="wk-code-pre wk-demo-code-pre"><code>${escapedCode}</code></pre>
            </div>
          </div>
        </article>`;
  }).join('\n        ');

  const statesHtml = (entry.states || []).map((s) => `<span class="wk-badge wk-badge--neutral">${escapeHtml(s)}</span>`).join(' ');
  const classesHtml = (entry.classes || []).slice(0, 32).map((c) => `<code class="wk-font-mono wk-text-xs wk-badge wk-badge--outline">.${escapeHtml(c)}</code>`).join(' ');
  const moreClassesCount = Math.max(0, (entry.classes || []).length - 32);
  const needsJsRequired = Boolean(entry.needsJs && entry.needsJs.required);
  const editUrl = `${REPO_URL}/blob/main/components.json`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>${escapeHtml(entry.name)} — Components — ${escapeHtml(cfg.brandName)}</title>
  <meta name="description" content="${escapeHtml(entry.description)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(canonicalUrl)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(entry.name)} — ${escapeHtml(cfg.brandName)} Components">
  <meta property="og:description" content="${escapeHtml(entry.description)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(entry.name)} — ${escapeHtml(cfg.brandName)} Components">
  <meta name="twitter:description" content="${escapeHtml(entry.description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">
  <link rel="icon" type="image/svg+xml" href="${relRoot}assets/site/favicon.svg">
  <script src="${relRoot}dist/components/theme-init.min.js"></script>
  <link rel="stylesheet" href="${relRoot}dist/wakuframe.min.css">
  <link rel="stylesheet" href="${relRoot}dist/themes/palettes.min.css">
  <link rel="stylesheet" href="${relRoot}dist/components/theme-panel.min.css">
  <link rel="stylesheet" href="${relRoot}assets/site/site.css">
</head>
<body data-wk-site-root="${relRoot}">
  <a href="#wk-demo-main" class="wk-skip-link">Skip to main content</a>
  <div class="wk-shell">
    <aside class="wk-sidebar" id="wk-sidebar" aria-label="Component navigation">
      <div class="wk-sidebar-brand">
        <a href="${relRoot}index.html" class="wk-brand-link">
          <span class="wk-brand-mark">${escapeHtml(cfg.brandShort)}</span>
          <span class="wk-brand-text">
            <strong class="wk-brand-name">${escapeHtml(cfg.brandName)}</strong>
            <span class="wk-brand-version">v<span data-wk-site-version>${escapeHtml(cfg.version)}</span></span>
          </span>
        </a>
        <button type="button" class="wk-sidebar-close" data-wk-sidebar-close aria-label="Close navigation">
          ${icon('x')}
        </button>
      </div>
      <div class="wk-demo-filter-wrap">
        <label class="wk-sr-only" for="wk-demo-menu-filter">Filter components</label>
        <input id="wk-demo-menu-filter" type="search" class="wk-input wk-demo-filter" placeholder="Filter components..." data-wk-demo-filter autocomplete="off">
      </div>
      <nav class="wk-sidebar-nav" aria-label="Component groups" data-wk-demo-menu>
        ${sidebarGroupsHtml}
        <p class="wk-demo-filter-empty" data-wk-demo-filter-empty hidden>No matching components.</p>
      </nav>
    </aside>

    <div class="wk-sidebar-backdrop" data-wk-sidebar-backdrop aria-hidden="true"></div>

    <div class="wk-main">
      <header class="wk-topbar">
        <div class="wk-topbar-left">
          <button type="button" class="wk-topbar-menu-btn" data-wk-sidebar-toggle aria-controls="wk-sidebar" aria-expanded="false" aria-label="Open navigation">
            ${icon('menu')}
          </button>
          <button type="button" class="wk-topbar-collapse-btn" data-wk-sidebar-collapse aria-controls="wk-sidebar" aria-expanded="true" aria-label="Toggle sidebar">
            ${icon('chevron-left')}
          </button>
          <span class="wk-font-mono wk-text-xs wk-font-bold wk-uppercase">${escapeHtml(entry.groupName)}</span>
        </div>
        <div class="wk-topbar-actions">
          <a href="${relRoot}demo/index.html" class="wk-btn wk-btn--sm wk-btn--ghost">Demo Hub</a>
          <a href="${relRoot}docs/index.html" class="wk-btn wk-btn--sm wk-btn--secondary">Docs</a>
        </div>
      </header>

      <main class="wk-content wk-demo-main-content" id="wk-demo-main">
        <div class="wk-page-header wk-mb-6">
          <div class="wk-page-header-main">
            <nav aria-label="Breadcrumb">
              <ol class="wk-breadcrumb wk-breadcrumb--chevron wk-mb-2">
                <li class="wk-breadcrumb-item"><a href="${relRoot}demo/index.html">Demo</a></li>
                <li class="wk-breadcrumb-item"><a href="${relRoot}demo/start/overview/index.html">${escapeHtml(entry.groupName)}</a></li>
                <li class="wk-breadcrumb-item wk-breadcrumb-current" aria-current="page">${escapeHtml(entry.name)}</li>
              </ol>
            </nav>
            <h1 class="wk-page-title">${escapeHtml(entry.name)}</h1>
            <p class="wk-page-subtitle">${escapeHtml(entry.description)}</p>
          </div>
          <div class="wk-page-actions">
            ${entry.fullPageHref ? `<a href="${relRoot}${escapeHtml(entry.fullPageHref)}" class="wk-btn wk-btn--primary wk-btn--sm">Open full page</a>` : ''}
            ${entry.docsHref ? `<a href="${relRoot}${escapeHtml(entry.docsHref)}" class="wk-btn wk-btn--secondary wk-btn--sm">Full color tables</a>` : ''}
            <a href="${escapeHtml(editUrl)}" class="wk-btn wk-btn--outline wk-btn--sm" target="_blank" rel="noopener noreferrer">Edit this page on GitHub</a>
          </div>
        </div>

        <div class="wk-demo-toolbar wk-mb-5">
          <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-2">
            <span class="wk-badge wk-badge--outline">${escapeHtml(entry.status || 'pre-1.0')}</span>
            ${needsJsRequired
              ? '<span class="wk-badge wk-badge--warning">Needs JavaScript</span>'
              : '<span class="wk-badge wk-badge--success">CSS only</span>'}
          </div>
          <div class="wk-demo-dir-toggle" role="group" aria-label="Preview text direction">
            <span class="wk-text-xs wk-font-mono wk-font-bold">Preview:</span>
            <button type="button" class="wk-btn wk-btn--sm wk-btn--primary" data-wk-preview-dir="ltr" aria-pressed="true">LTR</button>
            <button type="button" class="wk-btn wk-btn--sm wk-btn--secondary" data-wk-preview-dir="rtl" aria-pressed="false">RTL</button>
          </div>
        </div>

        ${variantBlocks}

        <section class="wk-demo-meta-grid wk-mb-6" aria-label="Component notes">
          <article class="wk-card wk-card--flat">
            <header class="wk-card-header"><h2 class="wk-card-title">States &amp; JavaScript</h2></header>
            <div class="wk-card-body wk-flex wk-flex-col wk-gap-3">
              <div class="wk-flex wk-flex-wrap wk-gap-2">${statesHtml}</div>
              <p class="wk-text-sm wk-m-0">${escapeHtml(entry.needsJs?.initNote || '')}</p>
            </div>
          </article>
          <article class="wk-card wk-card--flat">
            <header class="wk-card-header"><h2 class="wk-card-title">Accessibility &amp; Mobile</h2></header>
            <div class="wk-card-body wk-flex wk-flex-col wk-gap-2">
              <p class="wk-text-sm wk-m-0"><strong>Accessibility:</strong> ${escapeHtml(entry.a11yNote || '')}</p>
              <p class="wk-text-sm wk-m-0"><strong>Mobile:</strong> ${escapeHtml(entry.mobileNote || '')}</p>
            </div>
          </article>
        </section>

        ${(entry.classes || []).length > 0 ? `<section class="wk-card wk-card--flat wk-mb-6" aria-label="CSS classes">
          <header class="wk-card-header"><h2 class="wk-card-title">Owned CSS Classes</h2></header>
          <div class="wk-card-body wk-demo-class-list">
            ${classesHtml}${moreClassesCount > 0 ? `<span class="wk-badge wk-badge--neutral">+${moreClassesCount} more</span>` : ''}
          </div>
        </section>` : ''}

        <nav class="wk-demo-pager" aria-label="Previous and next component">
          <div>
            ${prevEntry ? `<a href="${relRoot}${prevEntry.out}" class="wk-btn wk-btn--secondary" rel="prev">${icon('chevron-left')}<span>${escapeHtml(prevEntry.name)}</span></a>` : ''}
          </div>
          <div>
            ${nextEntry ? `<a href="${relRoot}${nextEntry.out}" class="wk-btn wk-btn--secondary" rel="next"><span>${escapeHtml(nextEntry.name)}</span>${icon('chevron-right')}</a>` : ''}
          </div>
        </nav>
      </main>

      <footer class="wk-footer">
        <div class="wk-footer-inner">
          <span>${escapeHtml(cfg.brandName)} v<span data-wk-site-version>${escapeHtml(cfg.version)}</span> · MIT License · by Wakuteka</span>
          <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </footer>
    </div>
  </div>

  <script src="${relRoot}dist/wakuframe.min.js" defer></script>
  <script src="${relRoot}dist/components/theme.min.js" defer></script>
  <script src="${relRoot}dist/components/theme-panel.min.js" defer></script>
  <script src="${relRoot}assets/site/site.js" defer></script>
</body>
</html>
`;
}

function generateShowcaseIndexPage(cfg, groups, orderedEntries) {
  const relRoot = '../';
  const groupCards = groups.map((grp) => {
    const items = orderedEntries.filter((e) => e.group === grp.id);
    const links = items.map((e) => `<li><a href="${relRoot}${e.out}" class="wk-nav-link"><span class="wk-nav-text">${escapeHtml(e.name)}</span></a></li>`).join('\n                  ');
    return `<article class="wk-card">
            <header class="wk-card-header">
              <h2 class="wk-card-title">${escapeHtml(grp.name)}</h2>
              <span class="wk-badge wk-badge--outline">${items.length} pages</span>
            </header>
            <div class="wk-card-body">
              <p class="wk-text-sm wk-text-muted wk-mb-3">${escapeHtml(grp.description)}</p>
              <ul class="wk-nav-list">
                ${links}
              </ul>
            </div>
          </article>`;
  }).join('\n          ');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="wk-page-title" content="Component Showcase">
  <title>Component Showcase — ${escapeHtml(cfg.brandName)}</title>
  <script src="../dist/components/theme-init.min.js"></script>
  <script src="../assets/site/showcase-redirect.js"></script>
  <link rel="stylesheet" href="../dist/wakuframe.css">
  <link rel="stylesheet" href="../dist/themes/palettes.min.css">
  <link rel="stylesheet" href="../dist/components/theme-panel.min.css">
  <link rel="stylesheet" href="../extensions/callout/callout.css">
</head>
<body>
  <div class="wk-shell">
    <aside class="wk-sidebar" id="wk-sidebar" aria-label="Primary navigation">
      <div class="wk-sidebar-brand">
        <a href="dashboard.html" class="wk-brand-link">
          <span class="wk-brand-mark" data-wk-brand-short>${escapeHtml(cfg.brandShort)}</span>
          <span class="wk-brand-text">
            <strong class="wk-brand-name" data-wk-brand>${escapeHtml(cfg.brandName)}</strong>
            <span class="wk-brand-version">v<span data-wk-version>${escapeHtml(cfg.version)}</span></span>
          </span>
        </a>
        <button type="button" class="wk-sidebar-close" data-wk-sidebar-close aria-label="Close navigation">
          ${icon('x')}
        </button>
      </div>
      <nav class="wk-sidebar-nav" aria-label="Sidebar navigation">
        <div class="wk-nav-group">
          <span class="wk-nav-label">Workspace</span>
          <ul class="wk-nav-list">
            <li><a href="dashboard.html" class="wk-nav-link">${icon('dashboard')}<span class="wk-nav-text">Dashboard</span></a></li>
            <li><a href="list.html" class="wk-nav-link">${icon('list')}<span class="wk-nav-text">Data List</span></a></li>
            <li><a href="form.html" class="wk-nav-link">${icon('form')}<span class="wk-nav-text">Forms</span></a></li>
            <li><a href="showcase.html" class="wk-nav-link wk-nav-link--active" aria-current="page">${icon('components')}<span class="wk-nav-text">Showcase</span></a></li>
          </ul>
        </div>
        <div class="wk-nav-group">
          <span class="wk-nav-label">Standalone</span>
          <ul class="wk-nav-list">
            <li><a href="login.html" class="wk-nav-link">${icon('login')}<span class="wk-nav-text">Login</span></a></li>
            <li><a href="404.html" class="wk-nav-link">${icon('alert-triangle')}<span class="wk-nav-text">404 Error</span></a></li>
          </ul>
        </div>
      </nav>
    </aside>

    <div class="wk-sidebar-backdrop" data-wk-sidebar-backdrop aria-hidden="true"></div>

    <div class="wk-main">
      <header class="wk-topbar">
        <div class="wk-topbar-left">
          <button type="button" class="wk-topbar-menu-btn" data-wk-sidebar-toggle aria-controls="wk-sidebar" aria-expanded="false" aria-label="Open navigation">
            ${icon('menu')}
          </button>
          <button type="button" class="wk-topbar-collapse-btn" data-wk-sidebar-collapse aria-controls="wk-sidebar" aria-expanded="true" aria-label="Toggle sidebar">
            ${icon('chevron-left')}
          </button>
        </div>
        <div class="wk-topbar-actions">
          <a href="../demo/start/overview/index.html" class="wk-btn wk-btn--sm wk-btn--primary">Open Structured Demo</a>
        </div>
      </header>

      <main class="wk-content">
        <div class="wk-page-header wk-mb-6">
          <div class="wk-page-header-main">
            <h1 class="wk-page-title">Component Showcase Index</h1>
            <p class="wk-page-subtitle">Each component now has its own dedicated page under /demo/&lt;group&gt;/&lt;slug&gt;/. Old hash links redirect automatically.</p>
          </div>
          <div class="wk-page-actions">
            <a href="../demo/start/colors/index.html" class="wk-btn wk-btn--secondary">Live Colors</a>
            <a href="../demo/start/overview/index.html" class="wk-btn wk-btn--primary">Start Browsing</a>
          </div>
        </div>

        <section class="wk-grid wk-grid-cols-3 wk-gap-5 wk-mb-8" aria-label="Component groups">
          ${groupCards}
        </section>

        <section id="extension-callout" class="wk-mb-6" aria-labelledby="extension-callout-heading">
          <h2 id="extension-callout-heading" class="wk-text-xl wk-font-black wk-mb-3">Extension Example: Callout</h2>
          <aside class="wk-callout wk-callout--accent" role="note">
            <div class="wk-callout-header">
              <strong class="wk-callout-title">Built without editing core files</strong>
              <button type="button" class="wk-callout-close" data-wk-callout-dismiss aria-label="Dismiss callout">
                ${icon('x')}
              </button>
            </div>
            <p class="wk-callout-body">This dismissible callout lives under extensions/callout/ and registers via Wakuframe.register().</p>
          </aside>
        </section>
      </main>

      <footer class="wk-footer">
        <div class="wk-footer-inner">
          <span><strong data-wk-brand>${escapeHtml(cfg.brandName)}</strong> v<span data-wk-version>${escapeHtml(cfg.version)}</span></span>
          <span data-wk-year>${escapeHtml(cfg.copyrightYear)}</span>
        </div>
      </footer>
    </div>
  </div>

  <script src="../dist/wakuframe.js" defer></script>
  <script src="../dist/components/theme.min.js" defer></script>
  <script src="../dist/components/theme-panel.min.js" defer></script>
  <script src="../extensions/callout/callout.js" defer></script>
</body>
</html>
`;
  return writeOutput('pages/showcase.html', html);
}

function generateRobotsAndSitemap(docs, blogPosts, blogTags, demoEntries = []) {
  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_BASE_URL}/sitemap.xml
`;
  writeOutput('robots.txt', robots);

  const urlPairs = [
    { en: `${SITE_BASE_URL}/`, id: `${SITE_BASE_URL}/id/` },
    { en: `${SITE_BASE_URL}/demo/`, id: `${SITE_BASE_URL}/id/demo/` },
    { en: `${SITE_BASE_URL}/blog/`, id: `${SITE_BASE_URL}/id/blog/` },
    { en: `${SITE_BASE_URL}/support/`, id: `${SITE_BASE_URL}/id/support/` },
    { en: `${SITE_BASE_URL}/roadmap/`, id: `${SITE_BASE_URL}/id/roadmap/` },
    { en: `${SITE_BASE_URL}/about/`, id: `${SITE_BASE_URL}/id/about/` }
  ];

  const blogSlugs = [...new Set(blogPosts.map((p) => p.slug))].sort();
  for (const slug of blogSlugs) {
    urlPairs.push({
      en: `${SITE_BASE_URL}/blog/${slug}/`,
      id: `${SITE_BASE_URL}/id/blog/${slug}/`
    });
  }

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

  for (const tag of blogTags) {
    const tagUrl = `${SITE_BASE_URL}/blog/tags/${tag}/`;
    entries.push(`  <url>
    <loc>${tagUrl}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${tagUrl}" />
    <xhtml:link rel="alternate" hreflang="id" href="${SITE_BASE_URL}/id/blog/" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${tagUrl}" />
  </url>`);
  }

  const idDocsUrl = `${SITE_BASE_URL}/id/docs/`;
  for (const doc of docs) {
    const enDocUrl = `${SITE_BASE_URL}/${doc.canonicalPath}`.replace(/\/index\.html$/, '/');
    entries.push(`  <url>
    <loc>${enDocUrl}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${enDocUrl}" />
    <xhtml:link rel="alternate" hreflang="id" href="${idDocsUrl}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${enDocUrl}" />
  </url>`);
  }

  entries.push(`  <url>
    <loc>${idDocsUrl}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_BASE_URL}/docs/" />
    <xhtml:link rel="alternate" hreflang="id" href="${idDocsUrl}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_BASE_URL}/docs/" />
  </url>`);

  for (const demoEntry of demoEntries) {
    const demoUrl = `${SITE_BASE_URL}/${demoEntry.canonicalPath}`.replace(/\/index\.html$/, '/');
    entries.push(`  <url>
    <loc>${demoUrl}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${demoUrl}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${demoUrl}" />
  </url>`);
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
  const generatedCrops = await generateDemoCrops();

  const docs = loadDocs();
  const docGroups = groupDocsForSidebar(docs);
  const blogPosts = loadBlogPosts();
  const enPosts = blogPosts.filter((p) => p.lang === 'en');
  const idPosts = blogPosts.filter((p) => p.lang === 'id');
  const allBlogTags = [...new Set(blogPosts.flatMap((p) => p.tags))].sort();

  const pages = [
    {
      out: 'index.html',
      lang: 'en',
      pageTitle: 'Neo-Brutalist Admin UI Kit',
      description: 'Bold, high-contrast neo-brutalist admin dashboards, forms, tables, and themes — drop-in UI ready for any backend or static page.',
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
      description: 'Dashboard admin neo-brutalist bergaris tegas dan kontras tinggi, lengkap dengan formulir, tabel, dan 3 tema bawaan.',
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
      description: 'Try live Wakuframe demo pages: dashboard, data list, forms, login, 404, and component showcase.',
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
      description: 'Coba langsung halaman demo Wakuframe: dashboard, daftar data, formulir, login, 404, dan pameran komponen.',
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
      out: 'blog/index.html',
      lang: 'en',
      pageTitle: 'Blog & Devlogs',
      description: 'Notes, devlogs, and honest progress updates from building Wakuframe (free, open-source, pre-1.0).',
      canonicalPath: 'blog/index.html',
      enHref: 'index.html',
      idHref: '../id/blog/index.html',
      enCanonicalPath: 'blog/index.html',
      idCanonicalPath: 'id/blog/index.html',
      activeNav: 'blog',
      navBase: 'blog',
      render: (relRoot) => renderBlogIndexPage(cfg, 'en', enPosts, allBlogTags, relRoot)
    },
    {
      out: 'id/blog/index.html',
      lang: 'id',
      pageTitle: 'Blog & Catatan Pengembangan',
      description: 'Catatan pengembangan dan cerita progres membangun Wakuframe (gratis, open source, pra-1.0).',
      canonicalPath: 'id/blog/index.html',
      enHref: '../../blog/index.html',
      idHref: 'index.html',
      enCanonicalPath: 'blog/index.html',
      idCanonicalPath: 'id/blog/index.html',
      activeNav: 'blog',
      navBase: 'blog',
      render: (relRoot) => renderBlogIndexPage(cfg, 'id', idPosts, allBlogTags, relRoot)
    },
    {
      out: 'support/index.html',
      lang: 'en',
      pageTitle: 'Support Wakuframe',
      description: 'Support Wakuframe via Trakteer — keeping the admin UI kit free and open source.',
      canonicalPath: 'support/index.html',
      enHref: 'index.html',
      idHref: '../id/support/index.html',
      enCanonicalPath: 'support/index.html',
      idCanonicalPath: 'id/support/index.html',
      activeNav: 'support',
      navBase: 'support',
      render: (relRoot) => renderSupportPage(cfg, 'en', relRoot)
    },
    {
      out: 'id/support/index.html',
      lang: 'id',
      pageTitle: 'Dukung Wakuframe',
      description: 'Dukung Wakuframe lewat Trakteer — agar kit UI admin ini tetap gratis dan open source.',
      canonicalPath: 'id/support/index.html',
      enHref: '../../support/index.html',
      idHref: 'index.html',
      enCanonicalPath: 'support/index.html',
      idCanonicalPath: 'id/support/index.html',
      activeNav: 'support',
      navBase: 'support',
      render: (relRoot) => renderSupportPage(cfg, 'id', relRoot)
    },
    {
      out: 'roadmap/index.html',
      lang: 'en',
      pageTitle: 'Product Roadmap',
      description: 'Public product roadmap for Wakuframe across past releases and upcoming pre-1.0 milestones.',
      canonicalPath: 'roadmap/index.html',
      enHref: 'index.html',
      idHref: '../id/roadmap/index.html',
      enCanonicalPath: 'roadmap/index.html',
      idCanonicalPath: 'id/roadmap/index.html',
      activeNav: 'roadmap',
      navBase: 'roadmap',
      render: (relRoot) => renderRoadmapPage(cfg, 'en', relRoot)
    },
    {
      out: 'id/roadmap/index.html',
      lang: 'id',
      pageTitle: 'Peta Jalan Produk',
      description: 'Peta jalan produk Wakuframe untuk rilis yang sudah berjalan hingga target menuju v1.0.',
      canonicalPath: 'id/roadmap/index.html',
      enHref: '../../roadmap/index.html',
      idHref: 'index.html',
      enCanonicalPath: 'roadmap/index.html',
      idCanonicalPath: 'id/roadmap/index.html',
      activeNav: 'roadmap',
      navBase: 'roadmap',
      render: (relRoot) => renderRoadmapPage(cfg, 'id', relRoot)
    },
    {
      out: 'about/index.html',
      lang: 'en',
      pageTitle: 'About Wakuframe & Wakuteka',
      description: 'Learn about Wakuteka, how Wakuframe is built from scratch, MIT licensing, and how to contribute.',
      canonicalPath: 'about/index.html',
      enHref: 'index.html',
      idHref: '../id/about/index.html',
      enCanonicalPath: 'about/index.html',
      idCanonicalPath: 'id/about/index.html',
      activeNav: 'about',
      navBase: 'about',
      render: (relRoot) => renderAboutPage(cfg, 'en', relRoot)
    },
    {
      out: 'id/about/index.html',
      lang: 'id',
      pageTitle: 'Tentang Wakuframe & Wakuteka',
      description: 'Kenali Wakuteka, cara Wakuframe dibangun dari nol, lisensi MIT, dan cara ikut berkontribusi.',
      canonicalPath: 'id/about/index.html',
      enHref: '../../about/index.html',
      idHref: 'index.html',
      enCanonicalPath: 'about/index.html',
      idCanonicalPath: 'id/about/index.html',
      activeNav: 'about',
      navBase: 'about',
      render: (relRoot) => renderAboutPage(cfg, 'id', relRoot)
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

  const searchIndex = [];
  for (let i = 0; i < docs.length; i++) {
    const doc = docs[i];
    const relRoot = getRelRoot(doc.out);
    const prevDoc = i > 0 ? docs[i - 1] : null;
    const nextDoc = i < docs.length - 1 ? docs[i + 1] : null;
    const { html: bodyHtml, headings } = renderDocMarkdown(doc.rawBody, relRoot, doc.fileName);

    searchIndex.push({
      title: doc.title,
      description: doc.description,
      group: doc.group,
      url: doc.url,
      headings: headings.map((h) => ({ id: h.id, text: h.text }))
    });

    const pageHtml = renderDocsShellPage({
      cfg,
      lang: 'en',
      relRoot,
      pageTitle: doc.title,
      description: doc.description,
      canonicalPath: doc.canonicalPath,
      enHref: 'index.html',
      idHref: `${relRoot}id/docs/index.html`,
      enCanonicalPath: doc.canonicalPath,
      idCanonicalPath: 'id/docs/index.html',
      groups: docGroups,
      activeOut: doc.out,
      mainHtml: renderDocPageMain(cfg, doc, prevDoc, nextDoc, relRoot, bodyHtml)
    });
    written.push(writeOutput(doc.out, pageHtml));
  }

  // Indonesian docs bridge page (/id/docs/index.html)
  const idDocsRelRoot = getRelRoot('id/docs/index.html');
  const idDocsHtml = renderDocsShellPage({
    cfg,
    lang: 'id',
    relRoot: idDocsRelRoot,
    pageTitle: 'Dokumentasi (Jembatan Bahasa)',
    description: 'Dokumentasi teknis Wakuframe saat ini tersedia dalam bahasa Inggris, dengan indeks tautan lengkap dalam bahasa Indonesia.',
    canonicalPath: 'id/docs/index.html',
    enHref: `${idDocsRelRoot}docs/index.html`,
    idHref: 'index.html',
    enCanonicalPath: 'docs/index.html',
    idCanonicalPath: 'id/docs/index.html',
    groups: docGroups,
    activeOut: '',
    mainHtml: renderIdDocsBridgeMain(cfg, docGroups, idDocsRelRoot)
  });
  written.push(writeOutput('id/docs/index.html', idDocsHtml));

  // Manifest-driven component demo pages (/demo/<group>/<slug>/index.html) + legacy pages/showcase.html index
  const { groups: demoGroups, orderedEntries: demoEntries } = loadComponentsManifest();
  for (let i = 0; i < demoEntries.length; i++) {
    const entry = demoEntries[i];
    const prevEntry = i > 0 ? demoEntries[i - 1] : null;
    const nextEntry = i < demoEntries.length - 1 ? demoEntries[i + 1] : null;
    const relRoot = getRelRoot(entry.out);
    searchIndex.push({
      title: `${entry.name} (Component)`,
      description: entry.description,
      group: `Demo · ${entry.groupName}`,
      url: entry.url,
      headings: (entry.variants || []).map((v, idx) => ({ id: `variant-${idx + 1}`, text: v.label || `Variant ${idx + 1}` }))
    });
    const html = renderDemoComponentPage({
      cfg,
      entry,
      prevEntry,
      nextEntry,
      groups: demoGroups,
      orderedEntries: demoEntries,
      relRoot
    });
    written.push(writeOutput(entry.out, html));
  }
  written.push(generateShowcaseIndexPage(cfg, demoGroups, demoEntries));

  const searchIndexJs = `window.WAKUFRAME_SEARCH_INDEX = ${JSON.stringify(searchIndex, null, 2)};\n`;
  written.push(writeOutput('assets/site/search-index.js', searchIndexJs));

  // Blog posts (EN & ID)
  for (const langList of [enPosts, idPosts]) {
    for (let i = 0; i < langList.length; i++) {
      const post = langList[i];
      const relRoot = getRelRoot(post.out);
      const prevPost = i > 0 ? langList[i - 1] : null;
      const nextPost = i < langList.length - 1 ? langList[i + 1] : null;
      const siblingPost = blogPosts.find((p) => p.slug === post.slug && p.lang !== post.lang) || null;
      const bodyHtml = renderBlogMarkdown(post.rawBody, relRoot, post.fileRel);

      const enCanonicalPath = `blog/${post.slug}/index.html`;
      const idCanonicalPath = `id/blog/${post.slug}/index.html`;
      const enHref = post.lang === 'en' ? 'index.html' : `${relRoot}${enCanonicalPath}`;
      const idHref = post.lang === 'id' ? 'index.html' : `${relRoot}${idCanonicalPath}`;

      const html = renderLayout({
        cfg,
        lang: post.lang,
        relRoot,
        pageTitle: post.title,
        description: post.summary,
        canonicalPath: post.canonicalPath,
        enHref,
        idHref,
        enCanonicalPath,
        idCanonicalPath,
        activeNav: 'blog',
        navBase: 'blog-post',
        bodyHtml: renderBlogPostPage(cfg, post, prevPost, nextPost, siblingPost, relRoot, bodyHtml)
      });
      written.push(writeOutput(post.out, html));
    }
  }

  // Blog tag archive pages (/blog/tags/<tag>/index.html) + legacy tag redirects
  for (const tag of allBlogTags) {
    const out = `blog/tags/${tag}/index.html`;
    const relRoot = getRelRoot(out);
    const matching = blogPosts.filter((p) => p.tags.includes(tag));
    const html = renderLayout({
      cfg,
      lang: 'en',
      relRoot,
      pageTitle: `Blog Tag: #${tag}`,
      description: `Wakuframe blog posts tagged with #${tag}.`,
      canonicalPath: out,
      enHref: 'index.html',
      idHref: `${relRoot}id/blog/index.html`,
      enCanonicalPath: out,
      idCanonicalPath: 'id/blog/index.html',
      activeNav: 'blog',
      navBase: 'blog-tag',
      bodyHtml: renderBlogTagPage(cfg, tag, matching, allBlogTags, relRoot)
    });
    written.push(writeOutput(out, html));
  }
  written.push(...generateBlogTagRedirects(cfg));

  // RSS 2.0 Feeds per language (/blog/feed.xml and /id/blog/feed.xml)
  const buildDateUtc = new Date().toUTCString();
  written.push(generateBlogRssFeed(cfg, 'en', enPosts, buildDateUtc));
  written.push(generateBlogRssFeed(cfg, 'id', idPosts, buildDateUtc));

  generateRobotsAndSitemap(docs, blogPosts, allBlogTags, demoEntries);
  written.push('robots.txt', 'sitemap.xml', 'assets/site/site.css', 'assets/site/site.js', 'assets/site/og-wakuframe.png', ...generatedCrops);

  console.log(`Site build complete (${written.length} outputs):`);
  for (const file of written) {
    console.log(`  - ${file}`);
  }
}

main().catch((err) => {
  console.error(`Site build failed: ${err.message || err}`);
  process.exit(1);
});
