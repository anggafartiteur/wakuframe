import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marked, Marked } from 'marked';
import { buildColorMatrix, contrastRatio } from './lib/color-matrix.mjs';
import { loadColorSet } from './lib/palette-gen.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SITE_BASE_URL = 'https://anggafartiteur.github.io/wakuframe';
const REPO_URL = 'https://github.com/anggafartiteur/wakuframe';
const KOFI_URL = 'https://ko-fi.com/W8M52CTRUB';
const TRAKTEER_URL = 'https://trakteer.id/anggafartiteur';
const KOFI_FOOTER_HTML = '<span class="wk-site-kofi"><a href="https://ko-fi.com/W8M52CTRUB" target="_blank" rel="noopener noreferrer"><img src="https://storage.ko-fi.com/cdn/kofi5.png?v=6" alt="Buy Me a Coffee at ko-fi.com" height="36" width="143"></a></span>';
const KOFI_HEADER_HTML = '<span class="wk-site-kofi wk-site-header-support"><a href="https://ko-fi.com/W8M52CTRUB" target="_blank" rel="noopener noreferrer"><img src="https://storage.ko-fi.com/cdn/kofi5.png?v=6" alt="Buy Me a Coffee at ko-fi.com" height="36" width="143"></a></span>';
const PUBLISHED_TAG = 'v0.7.2';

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

function formatReleaseDate(iso) {
  const safeIso = String(iso || '').trim();
  const match = safeIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    throw new Error(`Invalid releaseDate in wakuframe.config.json: "${safeIso}" (expected YYYY-MM-DD)`);
  }
  const date = new Date(`${safeIso}T00:00:00Z`);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  });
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
            <p class="wk-hero-desc">Drop-in admin layouts, forms, tables, and live palettes for any backend or static page.</p>
            <div class="wk-flex wk-flex-wrap wk-gap-2">
              <span class="wk-badge wk-badge--success">Light &amp; Dark</span>
              <span class="wk-badge wk-badge--info">Live Palettes</span>
              <span class="wk-badge wk-badge--accent">Free &amp; Open Source</span>
            </div>
          </div>
          <div class="wk-flex wk-flex-col wk-gap-4">
            <div class="wk-stat-card">
              <div class="wk-stat-header">
                <span class="wk-stat-label">Admin UI Kit</span>
                <span class="wk-badge wk-badge--primary">v${escapeHtml(cfg.version)}</span>
              </div>
              <div class="wk-stat-value">Make it yours</div>
              <div class="wk-stat-footer">
                <span class="wk-stat-delta wk-stat-delta--up">Palettes, light/dark &amp; RTL ready</span>
              </div>
            </div>
            <div class="wk-alert wk-alert--info">
              <div class="wk-alert-body">
                <p class="wk-alert-title">Free and open source</p>
                <p class="wk-alert-desc">Drop straight into any backend or static HTML page.</p>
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
    bodyHtml,
    extraStylesheets = []
  } = opts;

  const toCanonicalUrl = (p) => `${SITE_BASE_URL}/${p}`.replace(/\/index\.html$/, '/');
  const canonicalUrl = toCanonicalUrl(canonicalPath);
  const ogImageUrl = `${SITE_BASE_URL}/assets/site/og-wakuframe.png`;

  const labels = {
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
    about: 'About',
    rssFeed: 'RSS Feed',
    footerColProduct: 'Kit & Docs',
    footerColCommunity: 'Community',
    footerColProject: 'Project',
    footerShowcase: 'Component Showcase',
    footerDemoHub: 'Demo Hub',
    footerDocs: 'Documentation',
    footerInstallDoc: 'Installation Guide',
    footerChangelog: 'Changelog',
    footerLicense: 'License',
    footerNotices: 'Third-Party Notices',
    footerRepo: 'GitHub Repository',
    footerSummary: 'A bold neo-brutalist admin UI kit you can drop into any web project. Free and open source.',
    footerMoreLabel: 'Project Pages',
    footerBy: 'by Wakuteka'
  };

  const homeHref = `${relRoot}index.html`;
  const demoHref = `${relRoot}demo/index.html`;
  const docsHref = `${relRoot}docs/index.html`;
  const blogHref = `${relRoot}blog/index.html`;
  const supportHref = `${relRoot}support/index.html`;
  const aboutHref = `${relRoot}about/index.html`;

  const navItems = [
    { key: 'home', label: labels.home, href: homeHref },
    { key: 'demo', label: labels.demo, href: demoHref },
    { key: 'docs', label: labels.docs, href: docsHref },
    { key: 'blog', label: labels.blog, href: blogHref },
    { key: 'support', label: labels.supportNav, href: supportHref }
  ];

  const mobileExtraLinks = [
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

  return `<!DOCTYPE html>
<html lang="en">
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
  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(`${cfg.brandName} Blog`)}" href="${relRoot}blog/feed.xml">
  <link rel="icon" type="image/svg+xml" href="${relRoot}assets/site/favicon.svg">
  <link rel="stylesheet" href="${relRoot}dist/wakuframe.min.css">
  <link rel="stylesheet" href="${relRoot}dist/themes/palettes.min.css">
  <link rel="stylesheet" href="${relRoot}dist/components/theme-panel.min.css">${extraStylesheets.map((href) => `\n  <link rel="stylesheet" href="${relRoot}${href}">`).join('')}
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
          ${KOFI_FOOTER_HTML}
        </div>
      </nav>

      <div class="wk-site-header-actions">
        ${KOFI_HEADER_HTML}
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
          </ul>
        </div>

        <div>
          <h2 class="wk-text-sm wk-font-mono wk-uppercase wk-mb-3">${escapeHtml(labels.footerColCommunity)}</h2>
          <ul class="wk-site-footer-list">
            <li><a class="wk-site-footer-link" href="${escapeHtml(blogHref)}">${escapeHtml(labels.blog)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}blog/feed.xml">${escapeHtml(labels.rssFeed)}</a></li>
            <li><a class="wk-site-footer-link" href="${escapeHtml(aboutHref)}">${escapeHtml(labels.about)}</a></li>
            <li><a class="wk-site-footer-link" href="${escapeHtml(supportHref)}">${escapeHtml(labels.supportNav)}</a></li>
            <li><a class="wk-site-footer-link" href="${TRAKTEER_URL}" target="_blank" rel="noopener noreferrer">Support on Trakteer</a></li>
          </ul>
        </div>

        <div>
          <h2 class="wk-text-sm wk-font-mono wk-uppercase wk-mb-3">${escapeHtml(labels.footerColProject)}</h2>
          <ul class="wk-site-footer-list">
            <li><a class="wk-site-footer-link" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(labels.footerRepo)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}CHANGELOG.md">${escapeHtml(labels.footerChangelog)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}LICENSE">${escapeHtml(labels.footerLicense)}</a></li>
            <li><a class="wk-site-footer-link" href="${relRoot}THIRD-PARTY-NOTICES.md">${escapeHtml(labels.footerNotices)}</a></li>
          </ul>
        </div>
      </div>

      <div class="wk-site-footer-bottom">
        <p class="wk-mb-0">&copy; <span data-wk-year>${escapeHtml(cfg.copyrightYear)}</span> <strong data-wk-brand>${escapeHtml(cfg.brandName)}</strong> &middot; ${escapeHtml(labels.footerBy)} &middot; Free and open source</p>
        <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-3">
          ${KOFI_FOOTER_HTML}
          <p class="wk-mb-0 wk-font-mono wk-text-xs">v<span data-wk-site-version>${escapeHtml(cfg.version)}</span></p>
        </div>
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

function renderLandingPage(cfg, _lang, relRoot, demoGroups = [], demoEntries = []) {
  const demoUrl = 'demo/index.html';
  const releaseUrl = `${REPO_URL}/releases/tag/${PUBLISHED_TAG}`;
  const cdnCssUrl = `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@${PUBLISHED_TAG}/dist/wakuframe.min.css`;
  const cdnJsUrl = `https://cdn.jsdelivr.net/gh/anggafartiteur/wakuframe@${PUBLISHED_TAG}/dist/wakuframe.min.js`;

  const cdnSnippet = `&lt;link rel="stylesheet" href="${escapeHtml(cdnCssUrl)}"&gt;
&lt;script src="${escapeHtml(cdnJsUrl)}" defer&gt;&lt;/script&gt;`;

  const plainHtmlSnippet = `&lt;!DOCTYPE html&gt;
&lt;html lang="en" data-wk-theme="default"&gt;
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

  const releaseDateLabel = formatReleaseDate(cfg.releaseDate);
  const copyText = {
        heroKicker: `v${cfg.version} · Updated ${releaseDateLabel}`,
        heroTitle: 'Bold, high-contrast neo-brutalist admin UI ready to drop in.',
        heroDesc: 'Built with plain HTML, CSS, and JavaScript — thick ink borders, flat color blocks, and ready-made layouts, forms, and tables for any backend or static page.',
        heroCtaDemo: 'Demo hub',
        heroCtaStart: 'Get started',
        shotLabel: 'pages/dashboard.html · 1024×768',
        shotAlt: 'Above-the-fold preview of the Wakuframe dashboard demo page showing sidebar navigation, stat cards, and layout.',
        shotCaption: 'Live preview of pages/dashboard.html (1024×768 capture).',

        sec1Kicker: '01 · Make it yours',
        sec1Title: 'Make it look like yours',
        sec1Lead: 'Pick a theme and a mode. The whole page changes at once.',
        copySettingsBtn: 'Copy settings',
        makePaletteLink: 'Make your own palette',
        miniBrand: 'Workspace',
        miniTitle: 'Overview',

        sec2Kicker: '02 · What you get',
        sec2Title: 'Ready-made pieces you can mix freely',
        sec2Lead: 'Drop in forms, choices, tabs, and progress bars — every piece updates with the colors you choose above.',
        sec2BrowseAll: 'Browse everything',

        sec3Kicker: '03 · Why Wakuframe',
        sec3Title: 'Made for server-rendered apps and internal tools',
        sec3Lead: 'Most internal dashboards do not need a heavy front-end stack or complicated tooling. Wakuframe drops straight into the HTML your app already renders.',
        whoCards: [
          {
            title: 'Server-Rendered Backends',
            desc: 'Link two static files in any backend template or plain HTML page and start building.',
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

        sec4Kicker: '04 · Get started',
        sec4Title: 'Ways to add Wakuframe today',
        sec4Lead: 'Use the full download to get started quickly, or load core plus only the pieces you need in production. Pick an option below (' + PUBLISHED_TAG + ' release).',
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

        sec8Kicker: '05 · Support the project',
        sec8Title: 'Help keep Wakuframe free and open source',
        sec8Desc: 'Wakuframe is free and open source. If it saves you time building internal tools or admin panels, voluntary support on Ko-fi helps fund development time, device polish, and clearer guides.',

        customizerTrigger: 'Try the colors'
      };

  return `
    <section class="wk-hero">
      <div class="wk-container">
        <div class="wk-hero-grid">
          <div class="wk-hero-copy">
            <a class="wk-site-kicker" href="${relRoot}docs/changelog-versioning/index.html">${escapeHtml(copyText.heroKicker)}</a>
            <h1 class="wk-hero-title">${escapeHtml(copyText.heroTitle)}</h1>
            <p class="wk-hero-desc">${escapeHtml(copyText.heroDesc)}</p>
            <div class="wk-hero-actions">
              <a class="wk-btn wk-btn--lg wk-btn--primary" href="#install">
                ${icon('download')}
                <span>${escapeHtml(copyText.heroCtaStart)}</span>
              </a>
              <a class="wk-btn wk-btn--lg wk-btn--secondary" href="${demoUrl}">
                ${icon('dashboard')}
                <span>${escapeHtml(copyText.heroCtaDemo)}</span>
              </a>
              <button type="button" class="wk-btn wk-btn--lg wk-btn--outline" data-wk-theme-panel-open aria-haspopup="dialog" aria-controls="wk-theme-panel" aria-expanded="false">
                ${icon('settings')}
                <span>${escapeHtml(copyText.customizerTrigger)}</span>
              </button>
              ${KOFI_FOOTER_HTML}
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

    <section class="wk-site-section wk-site-section--subtle" id="make-it-yours">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.sec1Kicker)}</span>
          <h2>${escapeHtml(copyText.sec1Title)}</h2>
          <p class="wk-site-lead">${escapeHtml(copyText.sec1Lead)}</p>
        </div>

        <div class="wk-landing-studio">
          <div class="wk-landing-studio-controls">
            <div data-wk-theme-panel-inline></div>
            <div class="wk-landing-studio-actions">
              <button type="button" class="wk-btn wk-btn--sm wk-btn--primary" data-wk-copy-theme-settings data-wk-copied-label="${escapeHtml(copyText.copiedBtn)}">
                <span data-wk-copy-label>${escapeHtml(copyText.copySettingsBtn)}</span>
              </button>
              <a class="wk-btn wk-btn--sm wk-btn--secondary" href="${relRoot}docs/make-your-own-palette/index.html">
                <span>${escapeHtml(copyText.makePaletteLink)}</span>
                ${icon('chevron-right')}
              </a>
            </div>
          </div>

          <div class="wk-landing-mini-admin" role="region" aria-label="Live admin layout preview">
            <div class="wk-landing-mini-nav">
              <div class="wk-flex wk-items-center wk-gap-2">
                <span class="wk-brand-mark" aria-hidden="true">${escapeHtml(cfg.brandShort)}</span>
                <strong class="wk-text-sm">${escapeHtml(copyText.miniBrand)}</strong>
              </div>
              <ul class="wk-landing-mini-links" aria-hidden="true">
                <li class="wk-landing-mini-link wk-landing-mini-link--active">${icon('dashboard')}<span>Dashboard</span></li>
                <li class="wk-landing-mini-link">${icon('list')}<span>Orders</span></li>
                <li class="wk-landing-mini-link">${icon('form')}<span>Forms</span></li>
                <li class="wk-landing-mini-link">${icon('settings')}<span>Settings</span></li>
              </ul>
            </div>

            <div class="wk-landing-mini-body">
              <div class="wk-landing-mini-topbar">
                <strong class="wk-text-base">${escapeHtml(copyText.miniTitle)}</strong>
                <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-2">
                  <span class="wk-badge wk-badge--outline">Live</span>
                  <button type="button" class="wk-btn wk-btn--sm wk-btn--primary">New item</button>
                  <button type="button" class="wk-btn wk-btn--sm wk-btn--secondary">Export</button>
                </div>
              </div>

              <div class="wk-landing-mini-content">
                <div class="wk-landing-mini-stats">
                  <div class="wk-stat-card">
                    <div class="wk-stat-header">
                      <span class="wk-stat-label">Orders</span>
                      <span class="wk-badge wk-badge--primary">Today</span>
                    </div>
                    <div class="wk-stat-value">128</div>
                    <div class="wk-stat-footer">
                      <span class="wk-stat-delta wk-stat-delta--up">+12%</span>
                    </div>
                  </div>
                  <div class="wk-stat-card">
                    <div class="wk-stat-header">
                      <span class="wk-stat-label">Invoices</span>
                      <span class="wk-badge wk-badge--success">Paid</span>
                    </div>
                    <div class="wk-stat-value">42</div>
                    <div class="wk-stat-footer">
                      <span class="wk-stat-delta wk-stat-delta--up">On track</span>
                    </div>
                  </div>
                  <div class="wk-stat-card">
                    <div class="wk-stat-header">
                      <span class="wk-stat-label">Pending</span>
                      <span class="wk-badge wk-badge--warning">Queue</span>
                    </div>
                    <div class="wk-stat-value">7</div>
                    <div class="wk-stat-footer">
                      <span class="wk-stat-delta">Review</span>
                    </div>
                  </div>
                </div>

                <div class="wk-table-wrap">
                  <table class="wk-table wk-table--striped wk-table--hover">
                    <thead>
                      <tr>
                        <th scope="col">Order</th>
                        <th scope="col">Customer</th>
                        <th scope="col">Status</th>
                        <th scope="col">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td class="wk-font-mono wk-text-xs">#1042</td>
                        <td>Nadia Park</td>
                        <td><span class="wk-badge wk-badge--success">Shipped</span></td>
                        <td><a class="wk-btn wk-btn--sm wk-btn--outline" href="${relRoot}pages/list.html">View</a></td>
                      </tr>
                      <tr>
                        <td class="wk-font-mono wk-text-xs">#1043</td>
                        <td>Bima Pratama</td>
                        <td><span class="wk-badge wk-badge--warning">Pending</span></td>
                        <td><a class="wk-btn wk-btn--sm wk-btn--outline" href="${relRoot}pages/list.html">View</a></td>
                      </tr>
                      <tr>
                        <td class="wk-font-mono wk-text-xs">#1044</td>
                        <td>Hana Sato</td>
                        <td><span class="wk-badge wk-badge--info">Review</span></td>
                        <td><a class="wk-btn wk-btn--sm wk-btn--outline" href="${relRoot}pages/list.html">View</a></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div class="wk-alert wk-alert--info" role="status">
                  <span class="wk-alert-icon" aria-hidden="true">${icon('info')}</span>
                  <div class="wk-alert-body">
                    <p class="wk-alert-title">Every piece updates together</p>
                    <p class="wk-alert-desc wk-mb-0">Switch theme or mode to restyle the sidebar, buttons, badges, table, and alert at once.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="wk-site-section" id="components">
      <div class="wk-container">
        <div class="wk-site-section-head">
          <span class="wk-site-kicker">${escapeHtml(copyText.sec2Kicker)}</span>
          <h2>${escapeHtml(copyText.sec2Title)}</h2>
          <p class="wk-site-lead">${escapeHtml(copyText.sec2Lead)}</p>
        </div>

        <div class="wk-landing-curated wk-mb-6">
          ${demoEntries
            .filter((entry) => entry.landing === true)
            .map((entry) => {
              const rawHtml = String(entry.landingPreview || entry.variants?.[0]?.html || '');
              const previewHtml = rawHtml
                .replace(/\.\.\/\.\.\/\.\.\//g, relRoot)
                .replace(/#wk-demo-main/g, '#components');
              const targetHref = `${relRoot}${entry.url}`;
              const cardTitle = entry.landingTitle || entry.name;
              const cardDesc = entry.landingDescription || entry.description;
              return `<article class="wk-card wk-landing-group-card">
            <header class="wk-card-header">
              <h3 class="wk-card-title">${escapeHtml(cardTitle)}</h3>
              <a class="wk-btn wk-btn--sm wk-btn--secondary" href="${escapeHtml(targetHref)}">
                <span>Open</span>
                ${icon('chevron-right')}
              </a>
            </header>
            <div class="wk-card-body wk-flex wk-flex-col wk-gap-4">
              <p class="wk-text-sm wk-text-muted wk-mb-0">${escapeHtml(cardDesc)}</p>
              <div class="wk-landing-preview">
                ${previewHtml}
              </div>
            </div>
          </article>`;
            })
            .join('\n          ')}
        </div>

        <div class="wk-flex wk-flex-wrap wk-gap-3">
          <a class="wk-btn wk-btn--lg wk-btn--primary" href="${relRoot}demo/start/overview/index.html">
            ${icon('components')}
            <span>${escapeHtml(copyText.sec2BrowseAll)}</span>
          </a>
        </div>
      </div>
    </section>

    <section class="wk-site-section wk-site-section--subtle" id="why">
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

    <section class="wk-site-section" id="install">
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
      </div>
    </section>

    <section class="wk-site-section wk-site-section--subtle" id="support">
      <div class="wk-container">
        <div class="wk-support-box">
          <div class="wk-support-grid">
            <div class="wk-flex wk-flex-col wk-gap-3">
              <span class="wk-site-kicker">${escapeHtml(copyText.sec8Kicker)}</span>
              <h2>${escapeHtml(copyText.sec8Title)}</h2>
              <p class="wk-mb-0">${escapeHtml(copyText.sec8Desc)}</p>
            </div>
            <div class="wk-flex wk-flex-col wk-items-start wk-gap-3">
              ${KOFI_FOOTER_HTML}
              <a class="wk-btn wk-btn--sm wk-btn--secondary" href="${relRoot}support/index.html">Support Details &amp; FAQ</a>
              <span class="wk-font-mono wk-text-xs wk-text-muted">ko-fi.com/W8M52CTRUB</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderDemoHubPage(cfg, _lang, relRoot) {
  const landingHref = `${relRoot}index.html`;

  const copyText = {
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
            desc: 'Colors, icons, buttons, modals, and tabs.'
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
          <div class="wk-flex wk-flex-wrap wk-gap-3">
            <a class="wk-btn wk-btn--secondary" href="${escapeHtml(landingHref)}">
              ${icon('chevron-left')}
              <span>${escapeHtml(copyText.backBtn)}</span>
            </a>
            <a class="wk-btn wk-btn--primary" href="${relRoot}pages/dashboard.html">
              ${icon('dashboard')}
              <span>View live demo</span>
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
            <h2 id="browse-components-heading">Browse components</h2>
            <p class="wk-site-lead">Open each group to inspect live previews and copy-ready HTML one piece at a time.</p>
          </div>
          <div class="wk-grid wk-grid-cols-3 wk-gap-4">
            ${[
              { title: 'Start', href: 'demo/start/overview/index.html', desc: 'Live color choices, quick overview, and readable text styles.' },
              { title: 'Layout', href: 'demo/layout/shell/index.html', desc: 'Page frame, side menu, top bar, headers, and bottom bar.' },
              { title: 'Forms', href: 'demo/forms/button/index.html', desc: 'Buttons, text boxes, dropdown selects, checkboxes, and switches.' },
              { title: 'Data display', href: 'demo/data-display/card/index.html', desc: 'Cards, summary numbers, tables, badges, avatars, and empty states.' },
              { title: 'Feedback & overlays', href: 'demo/feedback/alert/index.html', desc: 'Alerts, pop-up dialogs, action menus, notices, tips, and progress bars.' },
              { title: 'Navigation', href: 'demo/navigation/tabs/index.html', desc: 'Tabs, page numbers, and location trails.' },
              { title: 'Pages', href: 'demo/pages/dashboard/index.html', desc: 'Ready-made starter screens you can open right away.' }
            ].map((grp) => `<a class="wk-card wk-card--flat" href="${relRoot}${grp.href}">
              <header class="wk-card-header">
                <h3 class="wk-card-title">${escapeHtml(grp.title)}</h3>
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
                <span>Wakuframe Home</span>
              </a>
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

  lines.push('### Surface, Ink-Muted, Border & Shadow (`6 Themes x 2 Modes`)', '');
  lines.push('| Theme | Mode | Paper | Surface | Ink | Muted Ink | Border | Shadow | Ink/Paper | Muted/Subtle | Border/Surface | Shadow/Paper |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const s of matrix.surfaceChecks) {
    lines.push(`| ${s.paletteName} | ${s.mode} | \`${s.paper}\` | \`${s.surface}\` | \`${s.textInk}\` | \`${s.inkMuted}\` | \`${s.border}\` | \`${s.shadow}\` | ${s.textOnPaper.toFixed(2)}:1 | ${s.mutedOnSubtle.toFixed(2)}:1 | ${s.borderOnSurface.toFixed(2)}:1 | ${s.shadowOnPaper.toFixed(2)}:1 |`);
  }
  lines.push('');

  lines.push('### Theme Roles (`6 Roles x 6 Themes x Light / Dark = 72 States`)', '');
  lines.push('| Theme | Mode | Role | Fill | On-Fill | Ink | On-Fill/Fill | On-Fill/Hover | Ink/Paper | Ink/Surface | Text/Soft |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of matrix.roleRows) {
    lines.push(`| ${r.paletteName} | ${r.mode} | \`${r.role}\` | \`${r.fill}\` | \`${r.onFill}\` | \`${r.ink}\` | ${r.onFillContrast.toFixed(2)}:1 | ${r.onFillHoverContrast.toFixed(2)}:1 | ${r.inkOnPaperContrast.toFixed(2)}:1 | ${r.inkOnSurfaceContrast.toFixed(2)}:1 | ${r.textOnSoftContrast.toFixed(2)}:1 |`);
  }
  lines.push('');

  return lines.join('\n');
}

function renderGeneratedColorScaleMarkdown() {
  const colorSet = loadColorSet();
  const lines = [];

  lines.push('### Fixed Color Families (`12 Families x 5 Steps`, Nickname Aliases)', '');
  lines.push('| Family | 100 | 200 | 300 | 400 | 500 |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  for (const [family, steps] of Object.entries(colorSet.families)) {
    const cells = ['100', '200', '300', '400', '500'].map((s) => `\`${steps[s].name}\` \`${steps[s].hex}\``);
    lines.push(`| \`${family}\` | ${cells.join(' | ')} |`);
  }
  lines.push('');

  lines.push('### Extras (Nickname Only)', '');
  lines.push('| Name | Token | Hex |');
  lines.push('| --- | --- | --- |');
  for (const [name, hex] of Object.entries(colorSet.extras)) {
    lines.push(`| \`${name}\` | \`--wk-${name}\` | \`${hex}\` |`);
  }
  lines.push('');

  lines.push('### Gray Scale (`gray-100` to `gray-900`)', '');
  lines.push('| Step | Token | Hex |');
  lines.push('| --- | --- | --- |');
  for (const [step, hex] of Object.entries(colorSet.gray)) {
    lines.push(`| \`${step}\` | \`--wk-gray-${step}\` | \`${hex}\` |`);
  }
  lines.push('');

  return lines.join('\n');
}

function capitalizeWord(str) {
  const s = String(str || '');
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

function renderColorSwatchesHtml(options = {}) {
  const colorSet = loadColorSet();
  const darkHex = colorSet.gray['900'];
  const lightHex = colorSet.families.paper['100'].hex;
  const pickTextClass = (hex) => (
    contrastRatio(darkHex, hex) >= contrastRatio(lightHex, hex)
      ? 'wk-text-gray-900'
      : 'wk-text-milk'
  );

  const roles = [
    { role: 'primary', label: 'Primary', cssVar: '--wk-color-primary' },
    { role: 'secondary', label: 'Secondary', cssVar: '--wk-color-accent' },
    { role: 'success', label: 'Success', cssVar: '--wk-color-success' },
    { role: 'warning', label: 'Warning', cssVar: '--wk-color-warning' },
    { role: 'danger', label: 'Danger', cssVar: '--wk-color-danger' },
    { role: 'info', label: 'Info', cssVar: '--wk-color-info' },
    { role: 'black', label: 'Black', cssVar: '--wk-role-black' },
    { role: 'white', label: 'White', cssVar: '--wk-role-white' }
  ];

  const roleCards = roles.map((r) => `      <button type="button" class="wk-color-swatch wk-color-swatch--role-${r.role}" data-wk-copy-color="var(${r.cssVar})" aria-label="Copy ${escapeHtml(r.label)} CSS variable var(${r.cssVar})">
        <span class="wk-color-swatch__name">${escapeHtml(r.label)}</span>
        <span class="wk-color-swatch__token">${escapeHtml(r.cssVar)}</span>
        <span class="wk-color-swatch__status" data-wk-copy-status>Click to copy</span>
      </button>`).join('\n');

  const familyBlocks = Object.entries(colorSet.families).map(([family, steps]) => {
    const cards = ['100', '200', '300', '400', '500'].map((step) => {
      const entry = steps[step];
      const textCls = pickTextClass(entry.hex);
      const token = `--wk-${entry.name}`;
      return `        <button type="button" class="wk-color-swatch wk-bg-${entry.name} ${textCls}" data-wk-copy-color="var(${token})" aria-label="Copy ${escapeHtml(capitalizeWord(entry.name))} (${family}-${step}, ${entry.hex}) CSS variable var(${token})">
          <span class="wk-color-swatch__name">${escapeHtml(capitalizeWord(entry.name))}</span>
          <span class="wk-color-swatch__token">${escapeHtml(`${family}-${step}`)}</span>
          <span class="wk-color-swatch__hex">${escapeHtml(entry.hex)}</span>
          <span class="wk-color-swatch__status" data-wk-copy-status></span>
        </button>`;
    }).join('\n');
    return `    <div class="wk-color-family">
      <h3 class="wk-color-family__title">${escapeHtml(capitalizeWord(family))}</h3>
      <div class="wk-color-grid wk-color-grid--family">
${cards}
      </div>
    </div>`;
  }).join('\n');

  const extraCards = Object.entries(colorSet.extras).map(([name, hex]) => {
    const textCls = pickTextClass(hex);
    const token = `--wk-${name}`;
    return `      <button type="button" class="wk-color-swatch wk-bg-${name} ${textCls}" data-wk-copy-color="var(${token})" aria-label="Copy ${escapeHtml(capitalizeWord(name))} (${hex}) CSS variable var(${token})">
        <span class="wk-color-swatch__name">${escapeHtml(capitalizeWord(name))}</span>
        <span class="wk-color-swatch__token">${escapeHtml(token)}</span>
        <span class="wk-color-swatch__hex">${escapeHtml(hex)}</span>
        <span class="wk-color-swatch__status" data-wk-copy-status></span>
      </button>`;
  }).join('\n');

  const grayCards = Object.entries(colorSet.gray).map(([step, hex]) => {
    const textCls = pickTextClass(hex);
    const token = `--wk-gray-${step}`;
    return `      <button type="button" class="wk-color-swatch wk-bg-gray-${step} ${textCls}" data-wk-copy-color="var(${token})" aria-label="Copy Gray ${step} (${hex}) CSS variable var(${token})">
        <span class="wk-color-swatch__name">Gray ${escapeHtml(step)}</span>
        <span class="wk-color-swatch__token">${escapeHtml(`gray-${step}`)}</span>
        <span class="wk-color-swatch__hex">${escapeHtml(hex)}</span>
        <span class="wk-color-swatch__status" data-wk-copy-status></span>
      </button>`;
  }).join('\n');

  const headingTag = options.mode === 'demo' ? 'h2' : 'h3';
  return `<div class="wk-color-swatches">
  <div class="wk-sr-only" aria-live="polite" data-wk-color-live></div>
  <section class="wk-color-section" aria-label="Themed colors">
    <${headingTag} class="wk-color-section__title">Themed Colors</${headingTag}>
    <p class="wk-color-section__lead">Switch the theme or light/dark mode to see these update live. Click any swatch to copy its CSS variable.</p>
    <div class="wk-color-grid wk-color-grid--roles">
${roleCards}
    </div>
  </section>
  <section class="wk-color-section" aria-label="Color families">
    <${headingTag} class="wk-color-section__title">Color Families</${headingTag}>
    <p class="wk-color-section__lead">Fixed colors that stay the same across themes. Click any swatch to copy its CSS variable.</p>
${familyBlocks}
  </section>
  <section class="wk-color-section" aria-label="Extra colors">
    <${headingTag} class="wk-color-section__title">Extras</${headingTag}>
    <div class="wk-color-grid">
${extraCards}
    </div>
  </section>
  <section class="wk-color-section" aria-label="Gray scale">
    <${headingTag} class="wk-color-section__title">Gray Scale</${headingTag}>
    <div class="wk-color-grid">
${grayCards}
    </div>
  </section>
</div>`;
}

function preprocessPreviewComments(markdown) {
  const withColors = markdown
    .replace('<!-- GENERATED:COLOR_SWATCHES -->', renderColorSwatchesHtml({ mode: 'docs' }))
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
    mainHtml,
    extraStylesheets = []
  } = opts;

  const toCanonicalUrl = (p) => `${SITE_BASE_URL}/${p}`.replace(/\/index\.html$/, '/');
  const canonicalUrl = toCanonicalUrl(canonicalPath);
  const ogImageUrl = `${SITE_BASE_URL}/assets/site/og-wakuframe.png`;

  const labels = {
    skip: 'Skip to main content',
    brandHref: `${relRoot}index.html`,
    home: 'Home',
    demo: 'Demo Hub',
    components: 'Components',
    blog: 'Blog',
    about: 'About',
    supportPage: 'Support',
    sidebarLabel: 'Documentation navigation',
    sidebarClose: 'Close navigation',
    drawerOpen: 'Open navigation',
    collapseLabel: 'Toggle sidebar',
    searchLabel: 'Search documentation',
    searchPlaceholder: 'Search docs...',
    searchResultsLabel: 'Documentation search results',
    siteGroup: 'Site',
    footerChangelog: 'Changelog',
    footerLicense: 'License',
    footerNotices: 'Third-Party Notices'
  };

  const homeHref = `${relRoot}index.html`;
  const demoHref = `${relRoot}demo/index.html`;
  const blogHref = `${relRoot}blog/index.html`;
  const aboutHref = `${relRoot}about/index.html`;
  const supportHref = `${relRoot}support/index.html`;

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

  return `<!DOCTYPE html>
<html lang="en">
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
  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(`${cfg.brandName} Blog`)}" href="${relRoot}blog/feed.xml">
  <link rel="icon" type="image/svg+xml" href="${relRoot}assets/site/favicon.svg">
  <link rel="stylesheet" href="${relRoot}dist/wakuframe.min.css">
  <link rel="stylesheet" href="${relRoot}dist/themes/palettes.min.css">
  <link rel="stylesheet" href="${relRoot}dist/components/theme-panel.min.css">${extraStylesheets.map((href) => `\n  <link rel="stylesheet" href="${relRoot}${href}">`).join('')}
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
              <a href="${KOFI_URL}" class="wk-nav-link" target="_blank" rel="noopener noreferrer">
                ${icon('bell')}
                <span class="wk-nav-text">Buy Me a Coffee</span>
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
        </div>
      </header>

      <main id="main-content" class="wk-content">
${mainHtml}
      </main>

      <footer class="wk-footer">
        <div class="wk-footer-inner">
          <p class="wk-mb-0">&copy; <span data-wk-year>${escapeHtml(cfg.copyrightYear)}</span> <strong data-wk-brand>${escapeHtml(cfg.brandName)}</strong> &middot; Free and open source</p>
          <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-4">
            <a class="wk-site-footer-link" href="${relRoot}CHANGELOG.md">${escapeHtml(labels.footerChangelog)}</a>
            <a class="wk-site-footer-link" href="${relRoot}LICENSE">${escapeHtml(labels.footerLicense)}</a>
            <a class="wk-site-footer-link" href="${relRoot}THIRD-PARTY-NOTICES.md">${escapeHtml(labels.footerNotices)}</a>
            ${KOFI_FOOTER_HTML}
            <span class="wk-font-mono wk-text-xs">v<span data-wk-site-version>${escapeHtml(cfg.version)}</span></span>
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
  if (meta.lang !== 'en') {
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
  for (const lang of ['en']) {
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

function renderBlogIndexPage(cfg, _lang, posts, allTags, relRoot) {
  const homeHref = `${relRoot}index.html`;
  const copyText = {
        kicker: `Blog · v${cfg.version}`,
        title: 'Wakuframe Blog & Devlogs',
        lead: 'Notes on how Wakuframe is built and updates along the way.',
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
            <a class="wk-btn wk-btn--primary" href="${relRoot}blog/feed.xml">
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

function renderBlogPostPage(cfg, post, prevPost, nextPost, _siblingPost, relRoot, bodyHtml) {
  const homeHref = `${relRoot}index.html`;
  const blogHref = `${relRoot}blog/index.html`;
  const editUrl = `${REPO_URL}/blob/main/${post.fileRel}`;

  const labels = {
    home: 'Home',
    blog: 'Blog',
    published: 'Published',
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

  const siblingHtml = '';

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
            <a class="wk-btn wk-btn--secondary wk-btn--sm" href="${relRoot}blog/feed.xml">${escapeHtml(labels.rss)}</a>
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
      const readLabel = 'Read article';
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
          <p class="wk-site-lead">Showing ${matchingPosts.length} post${matchingPosts.length === 1 ? '' : 's'} tagged with "${escapeHtml(tag)}".</p>
          <div class="wk-flex wk-flex-wrap wk-gap-3">
            <a class="wk-btn wk-btn--secondary" href="${relRoot}blog/index.html">
              ${icon('chevron-left')}
              <span>Blog Index</span>
            </a>
            <a class="wk-btn wk-btn--secondary" href="${relRoot}blog/feed.xml">RSS Feed</a>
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

function generateBlogRssFeed(cfg, _lang, posts, buildDateUtc) {
  const lang = 'en';
  const out = 'blog/feed.xml';
  const blogLink = `${SITE_BASE_URL}/blog/`;
  const selfLink = `${SITE_BASE_URL}/${out}`;
  const title = `${cfg.brandName} Blog`;
  const description = `Notes and devlogs I write while building ${cfg.brandName} — a free, open-source admin UI kit (v${cfg.version}).`;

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

function renderSupportPage(cfg, _lang, relRoot) {
  const homeHref = `${relRoot}index.html`;
  const aboutHref = `${relRoot}about/index.html`;

  const copyText = {
        kicker: `Voluntary Support · v${cfg.version}`,
        title: 'Support Wakuframe Development',
        lead: 'Wakuframe is free and open source. If it helps you ship an admin UI faster, voluntary support on Ko-fi helps keep the project moving — with zero pressure.',
        fundsTitle: 'What donations help fund',
        fundsCards: [
          {
            badge: '01 · Building',
            title: 'Time to Keep Building',
            desc: 'Improving existing components, fixing edge cases, and polishing the kit toward a stable 1.0 release.'
          },
          {
            badge: '02 · Devices',
            title: 'Working on More Real Devices',
            desc: 'Covering more physical phones, tablets, and browsers so layouts feel right everywhere.'
          },
          {
            badge: '03 · Guides',
            title: 'Writing Clearer Guides',
            desc: 'Creating step-by-step setup guides, plain HTML starters, and clearer English docs.'
          }
        ],
        faqTitle: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Does Wakuframe stay free?',
            a: 'Yes. Wakuframe is free and open source forever.'
          },
          {
            q: 'Are there paid plans or locked components?',
            a: 'No. Every component, theme, icon, and starter template lives in the same public open-source repository.'
          },
          {
            q: 'How else can I help without donating?',
            a: 'Bug reports, usability feedback, documentation fixes, and pull requests on GitHub help just as much.'
          }
        ],
        backBtn: 'Back to Home',
        aboutBtn: 'About Wakuteka',
        licenseBtn: 'Read License'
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
              <span class="wk-site-kicker">Ko-fi</span>
              <h2>Support via Ko-fi</h2>
              <p class="wk-mb-0">Buy me a coffee on Ko-fi to help fund ongoing development, device polish, and guides.</p>
            </div>
            <div class="wk-flex wk-flex-col wk-items-start wk-gap-3">
              ${KOFI_FOOTER_HTML}
              <span class="wk-font-mono wk-text-xs wk-text-muted">https://ko-fi.com/W8M52CTRUB</span>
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

function renderRoadmapPage(cfg, _lang, relRoot) {
  const homeHref = `${relRoot}index.html`;

  const copyText = {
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

function renderAboutPage(cfg, _lang, relRoot) {
  const homeHref = `${relRoot}index.html`;
  const supportHref = `${relRoot}support/index.html`;

  const copyText = {
        kicker: `About · v${cfg.version}`,
        title: 'About Wakuframe & Wakuteka',
        lead: 'Wakuteka is the independent software studio behind Wakuframe, focused on straightforward, dependency-light developer tools and admin interfaces.',
        whoTitle: 'Who builds Wakuframe',
        whoDesc: 'Wakuframe is built and maintained by anggafartiteur at Wakuteka as a neo-brutalist admin UI kit for server-rendered backends, internal tools, and static HTML projects.',
        philTitle: 'What It Focuses On',
        philBadge: 'Open Source',
        philItems: [
          'Simple wk-* class names, theme variables, and geometric SVG icons bundled right inside the kit.',
          'Zero extra dependencies — drop the CSS and JavaScript into static HTML files or any backend.',
          'Clear focus outlines and readable, high-contrast color palettes in light and dark modes.'
        ],
        techSummary: 'Technical details',
        techItems: [
          'Token-based CSS using --wk-* custom properties without hard-coded colors in component rules.',
          'Consistent light and dark color palettes defined in JSON under palettes/.',
          'Built with scripts/build.mjs using built-in Node.js modules.'
        ],
        techDocLabel: 'Read introduction docs',
        legalTitle: 'Licensing & Documentation',
        legalDesc: 'Wakuframe is free and open source. Build-time tools and notices are documented in the repository.',
        contribTitle: 'How to Contribute',
        contribDesc: 'Open an issue for bugs or usability feedback, or submit a pull request on GitHub.',
        repoBtn: 'GitHub Repository',
        supportBtn: 'Support Page',
        backBtn: 'Back to Home',
        licenseLink: 'License (LICENSE)',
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
            <span class="wk-badge wk-badge--outline">Open Source</span>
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

function renderComponentsSubmenuHtml(groups, orderedEntries, activeOut, relRoot, includeDemoComment = false) {
  const activeEntry = activeOut ? orderedEntries.find((e) => e.out === activeOut) || null : null;
  const activeGroupId = activeEntry ? activeEntry.group : null;
  const submenuOpen = Boolean(activeEntry);

  const groupsHtml = groups.map((grp) => {
    const grpEntries = orderedEntries.filter((e) => e.group === grp.id);
    const isGroupOpen = grp.id === activeGroupId;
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
    }).join('\n                    ');
    return `<details class="wk-nav-subgroup" data-wk-demo-group${isGroupOpen ? ' open' : ''}>
                  <summary class="wk-nav-subgroup-summary">
                    <span>${escapeHtml(grp.name)}</span>
                    <svg class="wk-icon wk-nav-submenu-caret wk-rtl-flip" aria-hidden="true"><use href="#wk-icon-chevron-right"></use></svg>
                  </summary>
                  <ul class="wk-nav-subgroup-list">
                    ${itemsHtml}
                  </ul>
                </details>`;
  }).join('\n                ');

  const commentLine = includeDemoComment ? '\n              <!-- Demo navigation: safe to delete in a real project. -->' : '';
  return `${commentLine}
              <details class="wk-nav-submenu" data-wk-demo-submenu${submenuOpen ? ' open' : ''}>
                <summary class="wk-nav-submenu-summary">
                  ${icon('components')}
                  <span class="wk-nav-text">Components</span>
                  <svg class="wk-icon wk-nav-submenu-caret wk-rtl-flip" aria-hidden="true"><use href="#wk-icon-chevron-right"></use></svg>
                </summary>
                <div class="wk-nav-submenu-body">
                  ${groupsHtml}
                </div>
              </details>`;
}

function syncDemoPagesMenu(groups, orderedEntries) {
  const submenuHtml = renderComponentsSubmenuHtml(groups, orderedEntries, '', '../', true);
  const blockRe = /<!-- wk-demo-components-menu:start -->[\s\S]*?<!-- wk-demo-components-menu:end -->/;
  const replacement = `<!-- wk-demo-components-menu:start -->${submenuHtml}\n              <!-- wk-demo-components-menu:end -->`;
  const synced = [];
  for (const rel of ['pages/dashboard.html', 'pages/list.html', 'pages/form.html']) {
    const abs = path.join(ROOT_DIR, rel);
    if (!fs.existsSync(abs)) continue;
    const raw = fs.readFileSync(abs, 'utf8');
    if (!blockRe.test(raw)) {
      throw new Error(`Missing wk-demo-components-menu markers in ${rel}`);
    }
    const next = raw.replace(blockRe, replacement);
    synced.push(writeOutput(rel, next));
  }
  return synced;
}

function renderDemoComponentPage(opts) {
  const { cfg, entry, prevEntry, nextEntry, groups, orderedEntries, relRoot, extraStylesheets = [] } = opts;
  const canonicalUrl = `${SITE_BASE_URL}/${entry.canonicalPath}`.replace(/\/index\.html$/, '/');
  const ogImageUrl = `${SITE_BASE_URL}/assets/site/og-wakuframe.png`;
  const componentsSubmenuHtml = renderComponentsSubmenuHtml(groups, orderedEntries, entry.out, relRoot, false);
  const isColorsPage = entry.id === 'colors';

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
  <link rel="stylesheet" href="${relRoot}dist/components/theme-panel.min.css">${extraStylesheets.map((href) => `\n  <link rel="stylesheet" href="${relRoot}${href}">`).join('')}
  <link rel="stylesheet" href="${relRoot}assets/site/site.css">
</head>
<body data-wk-site-root="${relRoot}">
  <a href="#wk-demo-main" class="wk-site-skip">Skip to main content</a>
  <div class="wk-shell">
    <aside class="wk-sidebar" id="wk-sidebar" aria-label="Primary navigation">
      <div class="wk-sidebar-brand">
        <a href="${relRoot}pages/dashboard.html" class="wk-brand-link">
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
      <nav class="wk-sidebar-nav" aria-label="Sidebar navigation" data-wk-demo-menu>
        <div class="wk-nav-group">
          <span class="wk-nav-label">Workspace</span>
          <ul class="wk-nav-list">
            <li><a href="${relRoot}pages/dashboard.html" class="wk-nav-link">${icon('dashboard')}<span class="wk-nav-text">Dashboard</span></a></li>
            <li><a href="${relRoot}pages/list.html" class="wk-nav-link">${icon('list')}<span class="wk-nav-text">Data List</span></a></li>
            <li><a href="${relRoot}pages/form.html" class="wk-nav-link">${icon('form')}<span class="wk-nav-text">Forms</span></a></li>
            <li>${componentsSubmenuHtml}</li>
          </ul>
        </div>
        <div class="wk-nav-group">
          <span class="wk-nav-label">Standalone</span>
          <ul class="wk-nav-list">
            <li><a href="${relRoot}pages/login.html" class="wk-nav-link">${icon('login')}<span class="wk-nav-text">Login</span></a></li>
            <li><a href="${relRoot}pages/404.html" class="wk-nav-link">${icon('alert-triangle')}<span class="wk-nav-text">404 Error</span></a></li>
          </ul>
        </div>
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

        ${isColorsPage ? `${renderColorSwatchesHtml({ mode: 'demo' })}\n` : `<div class="wk-demo-toolbar wk-mb-5">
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
        </section>` : ''}`}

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
          <span>${escapeHtml(cfg.brandName)} v<span data-wk-site-version>${escapeHtml(cfg.version)}</span> · Free and open source · by Wakuteka</span>
          <div class="wk-flex wk-flex-wrap wk-items-center wk-gap-3">
            ${KOFI_FOOTER_HTML}
            <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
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
            <li>${renderComponentsSubmenuHtml(groups, orderedEntries, '', relRoot, true)}</li>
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

  const urls = [
    `${SITE_BASE_URL}/`,
    `${SITE_BASE_URL}/demo/`,
    `${SITE_BASE_URL}/blog/`,
    `${SITE_BASE_URL}/support/`,
    `${SITE_BASE_URL}/about/`
  ];

  const blogSlugs = [...new Set(blogPosts.map((p) => p.slug))].sort();
  for (const slug of blogSlugs) {
    urls.push(`${SITE_BASE_URL}/blog/${slug}/`);
  }

  for (const tag of blogTags) {
    urls.push(`${SITE_BASE_URL}/blog/tags/${tag}/`);
  }

  for (const doc of docs) {
    urls.push(`${SITE_BASE_URL}/${doc.canonicalPath}`.replace(/\/index\.html$/, '/'));
  }

  for (const demoEntry of demoEntries) {
    urls.push(`${SITE_BASE_URL}/${demoEntry.canonicalPath}`.replace(/\/index\.html$/, '/'));
  }

  const entries = urls.map((loc) => `  <url>
    <loc>${loc}</loc>
  </url>`);

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;
  writeOutput('sitemap.xml', sitemap);
}

function generateRoadmapRedirectStub(cfg) {
  const out = 'roadmap/index.html';
  const targetRel = '../blog/index.html';
  const targetCanonical = `${SITE_BASE_URL}/blog/`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, follow">
  <title>Redirecting — ${escapeHtml(cfg.brandName)}</title>
  <link rel="canonical" href="${escapeHtml(targetCanonical)}">
  <meta http-equiv="refresh" content="0; url=${escapeHtml(targetRel)}">
</head>
<body>
  <p>This page has moved to the <a href="${escapeHtml(targetRel)}">Wakuframe blog</a>.</p>
</body>
</html>
`;
  return writeOutput(out, html);
}

function generateIndonesianRedirectStubs(cfg, enPosts) {
  const redirects = [
    { out: 'id/index.html', targetRel: '../index.html', canonical: `${SITE_BASE_URL}/`, label: 'English home page' },
    { out: 'id/demo/index.html', targetRel: '../../demo/index.html', canonical: `${SITE_BASE_URL}/demo/`, label: 'English demo hub' },
    { out: 'id/support/index.html', targetRel: '../../support/index.html', canonical: `${SITE_BASE_URL}/support/`, label: 'English support page' },
    { out: 'id/roadmap/index.html', targetRel: '../../blog/index.html', canonical: `${SITE_BASE_URL}/blog/`, label: 'Wakuframe blog' },
    { out: 'id/about/index.html', targetRel: '../../about/index.html', canonical: `${SITE_BASE_URL}/about/`, label: 'English about page' },
    { out: 'id/docs/index.html', targetRel: '../../docs/index.html', canonical: `${SITE_BASE_URL}/docs/`, label: 'English documentation' },
    { out: 'id/blog/index.html', targetRel: '../../blog/index.html', canonical: `${SITE_BASE_URL}/blog/`, label: 'English blog' }
  ];

  for (const post of enPosts) {
    redirects.push({
      out: `id/blog/${post.slug}/index.html`,
      targetRel: `../../../blog/${post.slug}/index.html`,
      canonical: `${SITE_BASE_URL}/blog/${post.slug}/`,
      label: `${post.title} (English)`
    });
  }

  const written = [];
  for (const item of redirects) {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, follow">
  <title>Redirecting — ${escapeHtml(cfg.brandName)}</title>
  <link rel="canonical" href="${escapeHtml(item.canonical)}">
  <meta http-equiv="refresh" content="0; url=${escapeHtml(item.targetRel)}">
</head>
<body>
  <p>This page has moved to the <a href="${escapeHtml(item.targetRel)}">${escapeHtml(item.label)}</a>.</p>
</body>
</html>
`;
    written.push(writeOutput(item.out, html));
  }
  return written;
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
  const { groups: demoGroups, orderedEntries: demoEntries } = loadComponentsManifest();
  const blogPosts = loadBlogPosts();
  const enPosts = blogPosts.filter((p) => p.lang === 'en');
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
      render: (relRoot) => renderLandingPage(cfg, 'en', relRoot, demoGroups, demoEntries)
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
      out: 'blog/index.html',
      lang: 'en',
      pageTitle: 'Blog & Devlogs',
      description: 'Notes, devlogs, and updates from building Wakuframe.',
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
      out: 'support/index.html',
      lang: 'en',
      pageTitle: 'Support Wakuframe',
      description: 'Support Wakuframe on Ko-fi — keeping the admin UI kit free and open source.',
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
      out: 'about/index.html',
      lang: 'en',
      pageTitle: 'About Wakuframe & Wakuteka',
      description: 'Learn about Wakuteka, Wakuframe, and how to contribute. Free and open source.',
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
      mainHtml: renderDocPageMain(cfg, doc, prevDoc, nextDoc, relRoot, bodyHtml),
      extraStylesheets: doc.slug === 'colors' ? ['dist/colors/utilities.min.css'] : []
    });
    written.push(writeOutput(doc.out, pageHtml));
  }

  // Manifest-driven component demo pages (/demo/<group>/<slug>/index.html) + legacy pages/showcase.html index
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
      relRoot,
      extraStylesheets: entry.id === 'colors' ? ['dist/colors/utilities.min.css'] : []
    });
    written.push(writeOutput(entry.out, html));
  }
  written.push(generateShowcaseIndexPage(cfg, demoGroups, demoEntries));
  written.push(...syncDemoPagesMenu(demoGroups, demoEntries));

  const searchIndexJs = `window.WAKUFRAME_SEARCH_INDEX = ${JSON.stringify(searchIndex, null, 2)};\n`;
  written.push(writeOutput('assets/site/search-index.js', searchIndexJs));

  // Blog posts (EN only)
  for (const langList of [enPosts]) {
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

  // Redirect stub for removed /roadmap/ URL
  written.push(generateRoadmapRedirectStub(cfg));

  // Redirect stubs for removed /id/ URLs (removable before 1.0)
  written.push(...generateIndonesianRedirectStubs(cfg, enPosts));

  // RSS 2.0 Feed (/blog/feed.xml)
  const buildDateUtc = new Date().toUTCString();
  written.push(generateBlogRssFeed(cfg, 'en', enPosts, buildDateUtc));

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
