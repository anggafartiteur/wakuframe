import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SCREENSHOTS_DIR = path.join(ROOT_DIR, 'qa', 'site-screenshots');
const TRACES_DIR = path.join(ROOT_DIR, 'qa', 'traces');
const REPORTS_DIR = path.join(ROOT_DIR, 'qa', 'reports');
const SITE_CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'wakuframe.config.json'), 'utf8'));
const EXPECTED_VERSION = SITE_CONFIG.version;
const SUPPORTED_ENGINES = new Set(['chromium', 'firefox', 'webkit']);

const TECHNICAL_PATH_ALLOWLIST = [
  'docs/',
  'demo/start/',
  'demo/layout/',
  'demo/forms/',
  'demo/data-display/',
  'demo/feedback/',
  'demo/navigation/',
  'demo/pages/',
  'blog/what-is-wakuframe-and-why/',
  'blog/devlog-building-the-mvp/',
  'blog/tags/',
  'pages/'
];

const SAMPLED_DEMO_PAGES = new Set([
  'demo/start/colors/index.html',
  'demo/start/overview/index.html',
  'demo/layout/shell/index.html',
  'demo/forms/button/index.html',
  'demo/data-display/table/index.html',
  'demo/feedback/modal/index.html',
  'demo/navigation/tabs/index.html',
  'demo/pages/dashboard/index.html'
]);

function isDemoComponentPage(rel) {
  return /^demo\/[^/]+\/[^/]+\/index\.html$/.test(rel);
}

const AVOIDED_TERM_PATTERNS = [
  { name: 'design token(s)', regex: /design tokens?/i },
  { name: 'clean-room', regex: /clean-room/i },
  { name: 'custom property/properties', regex: /custom propert(?:y|ies)/i },
  { name: 'gzip/gzipped', regex: /\bgzip(?:ped)?\b/i },
  { name: 'byte budget(s)', regex: /byte budgets?/i },
  { name: 'wcag', regex: /\bwcag\b/i },
  { name: 'contrast ratio(s)', regex: /contrast ratios?/i },
  { name: '4.5:1', regex: /4\.5:1/i },
  { name: 'aria', regex: /\baria\b/i },
  { name: '@layer', regex: /@layer/i },
  { name: 'esm', regex: /\besm\b/i },
  { name: 'iife', regex: /\biife\b/i },
  { name: 'exports map', regex: /exports map/i },
  { name: 'build pipeline', regex: /build pipeline/i },
  { name: 'qa harness', regex: /qa harness/i },
  { name: 'playwright', regex: /playwright/i },
  { name: 'framework-agnostic', regex: /framework-agnostic/i },
  { name: 'vanilla js', regex: /vanilla js/i },
  { name: 'test count(s)', regex: /test counts?/i },
  { name: 'phase <x>', regex: /\bphase\s+[a-z0-9]+\b/i },
  { name: 'tier <1|2|3>', regex: /\btier\s+[123]\b/i },
  { name: 'file://', regex: /file:\/\//i },
  { name: 'build step', regex: /build\s+step/i },
  { name: 'specificity', regex: /\bspecificity\b/i },
  { name: 'single-page', regex: /single-page/i },
  { name: 're-initialize', regex: /re-initializ(?:e|ing|ation)/i },
  { name: 'MIT', regex: /\bMIT\b/ },
  { name: 'pre-1.0', regex: /pre-1\.0/i },
  { name: 'tested', regex: /\btested\b/i },
  { name: 'verified', regex: /\bverified\b/i },
  { name: 'checked in', regex: /checked in/i },
  { name: 'real phone', regex: /real phone/i },
  { name: 'iPhone', regex: /\biPhone\b/i },
  { name: 'Android', regex: /\bAndroid\b/i },
  { name: 'original implementation', regex: /original implementation/i },
  { name: 'not tested', regex: /not tested/i },
  { name: 'not yet published', regex: /not yet published/i },
  { name: 'no tracking', regex: /no tracking/i },
  { name: 'no cookies', regex: /no cookies/i },
  { name: 'third-party scripts', regex: /third-party scripts/i },
  { name: 'numeric asset count', regex: /\b\d+\s+(?:starter\s+|demo\s+|built-in\s+|color\s+|semantic\s+|named\s+|geometric\s+|svg\s+|inline\s+)*?(?:components?|pages?|themes?|palettes?|icons?|hues?|colors?)\b/i }
];

const GLOBAL_REMOVED_TERM_PATTERNS = [
  { name: 'no tracking', regex: /no tracking/i },
  { name: 'no cookies', regex: /no cookies/i },
  { name: 'third-party scripts', regex: /third-party scripts/i }
];

const RETIRED_BLOG_TAGS = {
  architecture: 'story',
  accessibility: 'mobile',
  qa: 'devlog',
  'neo-brutalism': 'looks'
};

function parseCliArgs(argv) {
  let tier0 = false;
  let tier1 = false;
  let widths = null;
  let pages = null;
  let engines = null;
  let trace = false;
  let scope = 'all';

  for (const arg of argv) {
    if (arg === '--tier0') {
      tier0 = true;
    } else if (arg === '--tier1') {
      tier1 = true;
    } else if (arg === '--trace') {
      trace = true;
    } else if (arg.startsWith('--scope=')) {
      const s = arg.slice('--scope='.length).trim().toLowerCase();
      if (!['all', 'site', 'demo'].includes(s)) {
        throw new Error(`Invalid --scope value: "${s}". Use all, site, or demo.`);
      }
      scope = s;
    } else if (arg.startsWith('--engines=')) {
      const raw = arg.slice('--engines='.length).trim();
      const list = raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (list.length === 0) {
        throw new Error(`Invalid --engines value: "${raw}"`);
      }
      for (const eng of list) {
        if (!SUPPORTED_ENGINES.has(eng)) {
          throw new Error(`Unsupported engine "${eng}". Use chromium, firefox, or webkit.`);
        }
      }
      engines = [...new Set(list)];
    } else if (arg.startsWith('--widths=')) {
      const raw = arg.slice('--widths='.length).trim();
      const parsed = raw
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n > 0);
      if (parsed.length === 0) {
        throw new Error(`Invalid --widths value: "${raw}"`);
      }
      widths = parsed;
    } else if (arg.startsWith('--pages=')) {
      const raw = arg.slice('--pages='.length).trim();
      const list = raw
        .split(',')
        .map((s) => s.trim().replace(/\\/g, '/'))
        .filter(Boolean);
      if (list.length === 0) {
        throw new Error(`Invalid --pages value: "${raw}"`);
      }
      pages = new Set(list);
    }
  }

  const runTier0 = tier0 || (!tier0 && !tier1);
  const runTier1 = tier1 || (!tier0 && !tier1);

  return {
    tier0Only: tier0 && !tier1,
    isTier1: tier1,
    runTier0,
    runTier1,
    widths,
    pages,
    engines: engines || ['chromium'],
    trace,
    scope
  };
}

function discoverSitePages() {
  const pages = [
    'index.html',
    'demo/index.html',
    'blog/index.html',
    'support/index.html',
    'about/index.html',
    '404.html'
  ];

  if (fs.existsSync(path.join(ROOT_DIR, 'docs/index.html'))) {
    pages.push('docs/index.html');
  }

  const docsDir = path.join(ROOT_DIR, 'docs');
  if (fs.existsSync(docsDir)) {
    const subdirs = fs.readdirSync(docsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    for (const dir of subdirs) {
      const rel = `docs/${dir}/index.html`;
      if (fs.existsSync(path.join(ROOT_DIR, rel))) {
        pages.push(rel);
      }
    }
  }

  for (const blogBase of ['blog']) {
    const blogDir = path.join(ROOT_DIR, blogBase);
    if (fs.existsSync(blogDir)) {
      const subdirs = fs.readdirSync(blogDir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && d.name !== 'tags')
        .map((d) => d.name)
        .sort();
      for (const dir of subdirs) {
        const rel = `${blogBase}/${dir}/index.html`;
        if (fs.existsSync(path.join(ROOT_DIR, rel))) {
          pages.push(rel);
        }
      }
    }
  }

  const tagsDir = path.join(ROOT_DIR, 'blog/tags');
  if (fs.existsSync(tagsDir)) {
    const tagDirs = fs.readdirSync(tagsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !Object.prototype.hasOwnProperty.call(RETIRED_BLOG_TAGS, d.name))
      .map((d) => d.name)
      .sort();
    for (const tag of tagDirs) {
      const rel = `blog/tags/${tag}/index.html`;
      if (fs.existsSync(path.join(ROOT_DIR, rel))) {
        pages.push(rel);
      }
    }
  }

  const manifestPath = path.join(ROOT_DIR, 'components.json');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    for (const entry of manifest.entries || []) {
      const rel = `demo/${entry.group}/${entry.slug}/index.html`;
      if (fs.existsSync(path.join(ROOT_DIR, rel))) {
        pages.push(rel);
      }
    }
  }

  return pages;
}

const SITE_PAGES = discoverSitePages();

const VIEWPORT_WIDTHS = [320, 375, 768, 1024, 1440];
const TIER1_WIDTHS = [375, 768, 1280];
const REPRESENTATIVE_PAGES = new Set([
  'index.html',
  'demo/index.html',
  'blog/index.html',
  'blog/what-is-wakuframe-and-why/index.html',
  'blog/devlog-building-the-mvp/index.html',
  'blog/tags/story/index.html',
  'support/index.html',
  'about/index.html',
  '404.html',
  'docs/index.html',
  'docs/components-forms/index.html',
  'docs/components-data/index.html',
  'docs/components-feedback/index.html'
]);

let passedCount = 0;
let failedCount = 0;
const failures = [];

function pass(section, detail) {
  passedCount++;
  console.log(`  [PASS] ${section}: ${detail}`);
}

function fail(section, detail) {
  failedCount++;
  failures.push(`${section}: ${detail}`);
  console.error(`  [FAIL] ${section}: ${detail}`);
}

function assert(condition, section, detail) {
  if (condition) {
    pass(section, detail);
  } else {
    fail(section, detail);
  }
}

function readUtf8(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8').replace(/\r\n/g, '\n');
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function stripHtmlComments(html) {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

function decodeBasicEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&middot;/g, '·')
    .replace(/&copy;/g, '©');
}

function parseAttributes(tagSource) {
  const attrs = {};
  const attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = attrRe.exec(tagSource)) !== null) {
    const name = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[name] = val;
  }
  return attrs;
}

function extractValidIcons() {
  const iconsJs = readUtf8('src/js/icons.js');
  const set = new Set();
  const re = /\[\s*'([a-z0-9-]+)'\s*,/g;
  let m;
  while ((m = re.exec(iconsJs)) !== null) {
    set.add(m[1]);
  }
  return set;
}

function stripTechDetailsAndScripts(html) {
  return html
    .replace(/<details\b[^>]*class\s*=\s*["'][^"']*\bwk-tech-details\b[^"']*["'][^>]*>[\s\S]*?<\/details>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
}

function findAvoidedTerms(text) {
  const hits = [];
  for (const { name, regex } of AVOIDED_TERM_PATTERNS) {
    const m = text.match(regex);
    if (m) {
      hits.push(`${name} ("${m[0]}")`);
    }
  }
  return hits;
}

function auditAvoidedTermsForPage(rel, html) {
  const stripped = stripTechDetailsAndScripts(html);
  const fields = [];

  const titleMatch = stripped.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) {
    fields.push({ label: '<title>', text: decodeBasicEntities(titleMatch[1]) });
  }

  const metaRe = /<meta\b([^>]*)>/gi;
  let mm;
  while ((mm = metaRe.exec(stripped)) !== null) {
    const attrs = parseAttributes(mm[1]);
    const key = (attrs.name || attrs.property || '').toLowerCase();
    if (['description', 'og:title', 'og:description', 'twitter:title', 'twitter:description'].includes(key) && attrs.content) {
      fields.push({ label: `meta[${key}]`, text: decodeBasicEntities(attrs.content) });
    }
  }

  const bodyMatch = stripped.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const bodySource = bodyMatch ? bodyMatch[1] : stripped;
  const visibleBodyText = decodeBasicEntities(bodySource.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
  fields.push({ label: 'body', text: visibleBodyText });

  const hits = [];
  for (const field of fields) {
    const matches = findAvoidedTerms(field.text);
    for (const hit of matches) {
      hits.push(`${field.label}: ${hit}`);
    }
  }

  assert(
    hits.length === 0,
    'Avoided terms',
    hits.length === 0 ? `${rel} has 0 avoided terms` : `${rel} failed avoided-terms scan -> ${hits.join('; ')}`
  );
}

function runStaticChecks() {
  const t0 = performance.now();
  console.log('\n[Site QA Tier 0] Static CSS, HTML, Metadata, Accessibility, Link & Copy Audit...');

  // 0. Site version alignment (reads single source wakuframe.config.json)
  const wkConfig = JSON.parse(readUtf8('wakuframe.config.json'));
  const expectedSiteVersion = String(wkConfig.version || '').trim();
  const pkgJson = JSON.parse(readUtf8('package.json'));
  assert(
    expectedSiteVersion.length > 0 && pkgJson.version === expectedSiteVersion,
    'Site version',
    `wakuframe.config.json (${wkConfig.version}) and package.json (${pkgJson.version}) match ${expectedSiteVersion}`
  );
  assert(
    SITE_PAGES.includes('index.html') && SITE_PAGES.includes('404.html'),
    'Site discovery',
    'SITE_PAGES includes index.html and 404.html'
  );

  // 1. Zero hard-coded colors in site/css/site.css and assets/site/site.css
  const hexRe = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
  const funcRe = /\b(?:rgba?|hsla?)\s*\(/gi;
  for (const cssRel of ['site/css/site.css', 'assets/site/site.css']) {
    const clean = stripCssComments(readUtf8(cssRel));
    const hex = clean.match(hexRe) || [];
    const fn = clean.match(funcRe) || [];
    assert(
      hex.length === 0 && fn.length === 0,
      'CSS tokens',
      hex.length + fn.length === 0
        ? `${cssRel} has 0 hard-coded colors`
        : `${cssRel} has hard-coded colors: ${[...hex, ...fn].join(', ')}`
    );
    assert(!/url\(\s*['"]?\//i.test(clean), 'CSS URLs', `${cssRel} has 0 root-absolute url(/...)`);
  }

  // 2. :focus-visible present in dist/wakuframe.min.css
  const distCss = readUtf8('dist/wakuframe.min.css');
  assert(/:focus-visible/.test(distCss), 'Focus style', 'dist/wakuframe.min.css includes :focus-visible outline rule');

  // 3. Required site assets exist
  for (const assetRel of [
    'assets/site/favicon.svg',
    'assets/site/og-wakuframe.png',
    'assets/site/site.css',
    'assets/site/site.js',
    'assets/site/search-index.js',
    'assets/site/screenshots/dashboard-crop.jpg',
    'assets/site/screenshots/showcase-crop.jpg',
    'assets/site/screenshots/list-crop.jpg',
    'assets/site/screenshots/form-crop.jpg',
    'blog/feed.xml',
    'robots.txt',
    'sitemap.xml'
  ]) {
    assert(fs.existsSync(path.join(ROOT_DIR, assetRel)), 'Assets', `${assetRel} exists`);
  }
  assert(!fs.existsSync(path.join(ROOT_DIR, 'id/blog/feed.xml')), 'Assets', 'id/blog/feed.xml removed');

  // Verify English RSS 2.0 feed (/blog/feed.xml)
  for (const feedSpec of [
    { rel: 'blog/feed.xml', lang: 'en', linkSuffix: '/blog/', disallowed: '/id/blog/' }
  ]) {
    const feedXml = readUtf8(feedSpec.rel);
    const hasRssHeader = /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<rss version="2\.0"[^>]*>\s*<channel>/i.test(feedXml)
      && /<\/channel>\s*<\/rss>\s*$/i.test(feedXml);
    assert(hasRssHeader, 'RSS feed', `${feedSpec.rel} has valid XML declaration and <rss version="2.0"><channel>`);
    assert(feedXml.includes(`<language>${feedSpec.lang}</language>`), 'RSS feed', `${feedSpec.rel} declares <language>${feedSpec.lang}</language>`);
    assert(!/official engineering notes/i.test(feedXml), 'RSS feed', `${feedSpec.rel} avoids formal "official engineering notes" copy`);
    assert(!/\bundefined\b/i.test(feedXml) && !/Invalid Date/i.test(feedXml), 'RSS feed', `${feedSpec.rel} contains no undefined or Invalid Date`);
    assert(
      feedXml.includes(`v${expectedSiteVersion}`) && !feedXml.includes('v0.3.0') && !feedXml.includes('v0.3.1') && !feedXml.includes('v0.3.2'),
      'RSS version',
      `${feedSpec.rel} displays v${expectedSiteVersion} and no stale v0.3.x`
    );

    const rssItems = [...feedXml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
    assert(rssItems.length === 2, 'RSS feed', `${feedSpec.rel} contains ${rssItems.length} <item> entries for lang=${feedSpec.lang}`);
    for (let i = 0; i < rssItems.length; i++) {
      const itemXml = rssItems[i];
      const titleOk = /<title>[^<]+<\/title>/.test(itemXml);
      const linkMatch = itemXml.match(/<link>(https:\/\/anggafartiteur\.github\.io\/wakuframe\/[^<]+)<\/link>/);
      const guidMatch = itemXml.match(/<guid isPermaLink="true">(https:\/\/anggafartiteur\.github\.io\/wakuframe\/[^<]+)<\/guid>/);
      const pubDateMatch = itemXml.match(/<pubDate>([^<]+)<\/pubDate>/);
      const descOk = /<description>[^<]+<\/description>/.test(itemXml);
      const dateValid = pubDateMatch ? !Number.isNaN(Date.parse(pubDateMatch[1])) : false;
      const langScopeOk = linkMatch
        ? (feedSpec.lang === 'id' ? linkMatch[1].includes('/id/blog/') : !linkMatch[1].includes('/id/blog/'))
        : false;
      assert(
        titleOk && Boolean(linkMatch) && Boolean(guidMatch) && dateValid && descOk && langScopeOk,
        'RSS item',
        `${feedSpec.rel} Item #${i + 1} has valid title, canonical ${feedSpec.lang} link/guid, pubDate, and description`
      );
    }

    const feedDescMatches = [...feedXml.matchAll(/<description>([\s\S]*?)<\/description>/gi)];
    const feedAvoidedHits = [];
    feedDescMatches.forEach((m, idx) => {
      const text = decodeBasicEntities(m[1]);
      for (const hit of findAvoidedTerms(text)) {
        feedAvoidedHits.push(`description #${idx + 1}: ${hit}`);
      }
    });
    assert(
      feedAvoidedHits.length === 0,
      'Avoided terms',
      feedAvoidedHits.length === 0
        ? `${feedSpec.rel} <description> summaries have 0 avoided terms`
        : `${feedSpec.rel} failed avoided-terms scan -> ${feedAvoidedHits.join('; ')}`
    );
  }

  // Verify discovered docs & blog pages count
  const docsPages = SITE_PAGES.filter((p) => p.startsWith('docs/'));
  assert(docsPages.length >= 13, 'Docs discovery', `Discovered ${docsPages.length} docs HTML pages`);
  const blogPages = SITE_PAGES.filter((p) => p.startsWith('blog/'));
  assert(blogPages.length >= 7, 'Blog discovery', `Discovered ${blogPages.length} blog & tag HTML pages`);

  // Verify search index content
  const searchIndexSrc = readUtf8('assets/site/search-index.js');
  const searchJsonMatch = searchIndexSrc.match(/window\.WAKUFRAME_SEARCH_INDEX\s*=\s*(\[[\s\S]*\]);/);
  let parsedIndex = [];
  if (searchJsonMatch) {
    try {
      parsedIndex = JSON.parse(searchJsonMatch[1]);
    } catch {
      parsedIndex = [];
    }
  }
  assert(
    Array.isArray(parsedIndex) && parsedIndex.length >= 13,
    'Search index',
    `assets/site/search-index.js contains ${parsedIndex.length} doc entries`
  );

  // Verify synced nested Components submenu in live demo pages (dashboard, list, form)
  for (const demoRel of ['pages/dashboard.html', 'pages/list.html', 'pages/form.html']) {
    const demoHtml = readUtf8(demoRel);
    const ok = demoHtml.includes('wk-nav-submenu')
      && demoHtml.includes('wk-nav-subgroup')
      && demoHtml.includes('Demo navigation: safe to delete in a real project.')
      && demoHtml.includes('../demo/forms/input/index.html');
    assert(ok, 'Demo sidebar submenu', `${demoRel} includes nested Components submenu and demo-deletion comment`);
  }

  // 4. sitemap.xml & robots.txt checks
  const robotsTxt = readUtf8('robots.txt');
  const sitemapXml = readUtf8('sitemap.xml');
  assert(/Sitemap:\s*https:\/\/anggafartiteur\.github\.io\/wakuframe\/sitemap\.xml/i.test(robotsTxt), 'robots.txt', 'Declares Sitemap URL');
  for (const expectedLoc of [
    'https://anggafartiteur.github.io/wakuframe/',
    'https://anggafartiteur.github.io/wakuframe/demo/',
    'https://anggafartiteur.github.io/wakuframe/blog/',
    'https://anggafartiteur.github.io/wakuframe/support/',
    'https://anggafartiteur.github.io/wakuframe/about/',
    'https://anggafartiteur.github.io/wakuframe/docs/'
  ]) {
    assert(sitemapXml.includes(`<loc>${expectedLoc}</loc>`), 'sitemap.xml', `Contains ${expectedLoc}`);
  }
  assert(!sitemapXml.includes('/roadmap/'), 'sitemap.xml', 'Contains zero /roadmap/ entries');
  assert(!sitemapXml.includes('/id/'), 'sitemap.xml', 'Contains zero /id/ entries');
  assert(!/hreflang=/i.test(sitemapXml), 'sitemap.xml', 'Contains zero hreflang entries');

  // Verify redirect stub for removed /roadmap/ page
  {
    const stubRel = 'roadmap/index.html';
    const stubHtml = fs.existsSync(path.join(ROOT_DIR, stubRel)) ? readUtf8(stubRel) : '';
    const ok = stubHtml.includes('noindex')
      && stubHtml.includes('url=../blog/index.html')
      && stubHtml.includes('href="https://anggafartiteur.github.io/wakuframe/blog/"')
      && stubHtml.includes('<a href="../blog/index.html">')
      && fs.existsSync(path.join(ROOT_DIR, 'blog/index.html'));
    assert(ok, 'Roadmap redirect stub', 'roadmap/index.html -> ../blog/index.html');
  }

  // Verify search index excludes roadmap
  assert(
    !parsedIndex.some((entry) => String(entry.url || '').includes('roadmap')),
    'Search index',
    'Excludes removed roadmap page'
  );

  // Verify redirect stubs for removed /id/ pages
  const ID_REDIRECT_STUBS = [
    { rel: 'id/index.html', targetRel: '../index.html', canonical: 'https://anggafartiteur.github.io/wakuframe/' },
    { rel: 'id/demo/index.html', targetRel: '../../demo/index.html', canonical: 'https://anggafartiteur.github.io/wakuframe/demo/' },
    { rel: 'id/support/index.html', targetRel: '../../support/index.html', canonical: 'https://anggafartiteur.github.io/wakuframe/support/' },
    { rel: 'id/roadmap/index.html', targetRel: '../../blog/index.html', canonical: 'https://anggafartiteur.github.io/wakuframe/blog/' },
    { rel: 'id/about/index.html', targetRel: '../../about/index.html', canonical: 'https://anggafartiteur.github.io/wakuframe/about/' },
    { rel: 'id/docs/index.html', targetRel: '../../docs/index.html', canonical: 'https://anggafartiteur.github.io/wakuframe/docs/' },
    { rel: 'id/blog/index.html', targetRel: '../../blog/index.html', canonical: 'https://anggafartiteur.github.io/wakuframe/blog/' },
    { rel: 'id/blog/devlog-building-the-mvp/index.html', targetRel: '../../../blog/devlog-building-the-mvp/index.html', canonical: 'https://anggafartiteur.github.io/wakuframe/blog/devlog-building-the-mvp/' },
    { rel: 'id/blog/what-is-wakuframe-and-why/index.html', targetRel: '../../../blog/what-is-wakuframe-and-why/index.html', canonical: 'https://anggafartiteur.github.io/wakuframe/blog/what-is-wakuframe-and-why/' }
  ];
  for (const stub of ID_REDIRECT_STUBS) {
    const exists = fs.existsSync(path.join(ROOT_DIR, stub.rel));
    const stubHtml = exists ? readUtf8(stub.rel) : '';
    const ok = exists
      && stubHtml.includes('noindex')
      && stubHtml.includes(`url=${stub.targetRel}`)
      && stubHtml.includes(`href="${stub.canonical}"`)
      && stubHtml.includes(`<a href="${stub.targetRel}">`)
      && fs.existsSync(path.resolve(ROOT_DIR, path.dirname(stub.rel), stub.targetRel));
    assert(ok, 'ID redirect stub', `${stub.rel} -> ${stub.targetRel}`);
  }
  for (const subPage of [...docsPages, ...blogPages]) {
    const loc = `https://anggafartiteur.github.io/wakuframe/${subPage}`.replace(/\/index\.html$/, '/');
    assert(sitemapXml.includes(`<loc>${loc}</loc>`), 'sitemap.xml', `Contains ${loc}`);
  }
  for (const [oldTag, newTag] of Object.entries(RETIRED_BLOG_TAGS)) {
    const oldLoc = `https://anggafartiteur.github.io/wakuframe/blog/tags/${oldTag}/`;
    const stubRel = `blog/tags/${oldTag}/index.html`;
    const targetRel = `blog/tags/${newTag}/index.html`;
    assert(!sitemapXml.includes(`<loc>${oldLoc}</loc>`), 'sitemap.xml', `Excludes retired tag redirect ${oldLoc}`);
    const stubExists = fs.existsSync(path.join(ROOT_DIR, stubRel));
    const stubHtml = stubExists ? readUtf8(stubRel) : '';
    const refreshOk = stubHtml.includes(`url=../${newTag}/index.html`) && fs.existsSync(path.join(ROOT_DIR, targetRel));
    const noindexOk = stubHtml.includes('noindex');
    assert(stubExists && refreshOk && noindexOk, 'Tag redirect', `${stubRel} -> ../${newTag}/index.html`);
  }

  const validIcons = extractValidIcons();

  // 5. Audit each generated HTML page
  for (const rel of SITE_PAGES) {
    assert(fs.existsSync(path.join(ROOT_DIR, rel)), 'HTML exists', rel);
    const rawHtml = readUtf8(rel);
    const html = stripHtmlComments(rawHtml);

    // No inline style=, no <style>, no root-absolute URLs
    assert(!/\sstyle\s*=/i.test(html), rel, '0 inline style="..." attributes');
    assert(!/<\s*style\b/i.test(html), rel, '0 <style> blocks');
    assert(!/\b(?:href|src)\s*=\s*["']\//i.test(html), rel, '0 root-absolute href="/" or src="/" URLs');

    // Required SEO & social meta tags
    const hasTitle = /<title>[^<]+<\/title>/i.test(html);
    const hasDesc = /<meta\s+name="description"\s+content="[^"]+"/i.test(html);
    const hasCanonical = /<link\s+rel="canonical"\s+href="https:\/\/anggafartiteur\.github\.io\/wakuframe\/[^"]*"/i.test(html);
    const hasOg = ['og:title', 'og:description', 'og:type', 'og:url', 'og:image'].every((p) =>
      new RegExp(`<meta\\s+property="${p}"\\s+content="[^"]+"`, 'i').test(html)
    );
    const hasTwitter = ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'].every((n) =>
      new RegExp(`<meta\\s+name="${n}"\\s+content="[^"]+"`, 'i').test(html)
    );
    const hasHreflang = /hreflang=/i.test(html);
    assert(hasTitle && hasDesc && hasCanonical && hasOg && hasTwitter && !hasHreflang, rel, 'Title, description, canonical, OG, and Twitter tags present (0 hreflang)');
    assert(!/\bhref=["'](?:\.\.?\/)*id(?:\/|$)/i.test(html), rel, 'Contains 0 links pointing to /id/');
    assert(!/\bhref=["'](?:\.\.?\/)*roadmap(?:\/|$)/i.test(html), rel, 'Contains 0 links pointing to /roadmap/');
    assert(!/>\s*Known Issues\s*<\/a>/i.test(html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] || ''), rel, 'Footer contains 0 Known Issues links');

    if (rel === 'index.html') {
      assert(
        /<a class="wk-site-kicker" href="docs\/changelog-versioning\/index\.html">v\d+\.\d+\.\d+ · Updated [A-Z][a-z]{2} \d{1,2}, \d{4}<\/a>/.test(html),
        'Hero badge',
        'Displays v<version> · Updated <Mon D, YYYY> linking to changelog'
      );
      const sectionOrder = [...html.matchAll(/<section\b[^>]*>/gi)].map((m) => {
        const idMatch = m[0].match(/\bid="([^"]+)"/i);
        return idMatch ? idMatch[1] : (m[0].includes('wk-hero') ? 'hero' : 'unknown');
      });
      const expectedOrder = ['hero', 'make-it-yours', 'components', 'why', 'install', 'support'];
      assert(
        JSON.stringify(sectionOrder) === JSON.stringify(expectedOrder),
        'Landing section order',
        `Expected ${expectedOrder.join(' -> ')}, got ${sectionOrder.join(' -> ')}`
      );
      const compSectionMatch = html.match(/<section\b[^>]*id="components"[^>]*>([\s\S]*?)<\/section>/i);
      const curatedCardCount = compSectionMatch ? (compSectionMatch[1].match(/<article class="wk-card wk-landing-group-card">/g) || []).length : 0;
      assert(
        curatedCardCount === 4,
        'Landing curated examples',
        `#components shows ${curatedCardCount} curated cards (expected 4)`
      );
      assert(
        html.includes('data-wk-theme-panel-inline') && html.includes('data-wk-copy-theme-settings'),
        'Landing inline customizer',
        'Includes inline theme panel mount and Copy settings button'
      );
      const navMatch = html.match(/<nav\b[^>]*id="wk-site-nav"[^>]*>([\s\S]*?)<\/nav>/i);
      const hasComponentsNav = navMatch ? />\s*Components\s*<\/a>/i.test(navMatch[1]) : false;
      assert(!hasComponentsNav, 'Landing header nav', 'Components link removed from landing header nav');
      assert(
        /href="demo\/index\.html"[\s\S]*?<span>Demo hub<\/span>/i.test(html),
        'Landing hero CTA',
        'Secondary hero CTA reads "Demo hub" linking to demo/index.html'
      );
    }

    if (rel === 'demo/index.html') {
      assert(
        /href="\.\.\/pages\/dashboard\.html"[\s\S]*?<span>View live demo<\/span>/i.test(html),
        'Demo hub live link',
        'Includes "View live demo" button linking to ../pages/dashboard.html'
      );
    }

    assert(
      /\bclass="wk-site-skip"/.test(html),
      rel,
      'Includes .wk-site-skip link (visually hidden until focus)'
    );

    // Avoided-terms scan on non-technical pages
    const isTechnicalAllowed = TECHNICAL_PATH_ALLOWLIST.some((prefix) => rel.startsWith(prefix));
    if (!isTechnicalAllowed) {
      auditAvoidedTermsForPage(rel, html);
    }

    // Global scan for removed claims across all generated pages (except historical changelog),
    // and ensure Trakteer appears only inside <footer> (optional second-choice support link).
    if (rel !== 'docs/changelog-versioning/index.html') {
      const strippedGlobal = stripTechDetailsAndScripts(html);
      const textGlobal = decodeBasicEntities(strippedGlobal.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
      const rawUrlHits = GLOBAL_REMOVED_TERM_PATTERNS.filter((p) => p.regex.test(strippedGlobal) || p.regex.test(textGlobal)).map((p) => p.name);
      assert(
        rawUrlHits.length === 0,
        'Removed terms scan',
        rawUrlHits.length === 0 ? `${rel} has 0 removed terms` : `${rel} contains removed term(s): ${rawUrlHits.join(', ')}`
      );
      const outsideFooter = strippedGlobal.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, '');
      assert(
        !/trakteer/i.test(outsideFooter),
        'Trakteer footer-only',
        !/trakteer/i.test(outsideFooter) ? `${rel} has 0 Trakteer refs outside <footer>` : `${rel} mentions Trakteer outside <footer>`
      );
    }

    // Required landmarks
    const hasHeader = /<header\b/i.test(html);
    const hasNav = /<nav\b/i.test(html);
    const hasMain = /<main\b/i.test(html);
    const hasFooter = /<footer\b/i.test(html);
    assert(hasHeader && hasNav && hasMain && hasFooter, rel, 'Has <header>, <nav>, <main>, <footer> landmarks');

    // Heading hierarchy (single h1, no skipped heading levels)
    const headings = [];
    const hRe = /<h([1-6])\b/gi;
    let hm;
    while ((hm = hRe.exec(html)) !== null) {
      headings.push(Number(hm[1]));
    }
    const h1Count = headings.filter((lvl) => lvl === 1).length;
    let skipped = false;
    for (let i = 1; i < headings.length; i++) {
      if (headings[i] - headings[i - 1] > 1) {
        skipped = true;
        break;
      }
    }
    assert(h1Count === 1 && !skipped, rel, `Valid heading hierarchy (${headings.map((n) => `h${n}`).join(', ')})`);

    // Tag & link & ID checks
    const ids = new Set();
    const dupIds = [];
    const brokenLinks = [];
    const badIcons = [];
    const missingAlt = [];
    const missingImgDims = [];
    const anchors = [];
    const idRefs = [];

    const tagRe = /<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g;
    let tm;
    while ((tm = tagRe.exec(html)) !== null) {
      const tag = tm[1].toLowerCase();
      const attrs = parseAttributes(tm[2]);

      if (attrs.id) {
        if (ids.has(attrs.id)) dupIds.push(attrs.id);
        ids.add(attrs.id);
      }

      if (tag === 'img') {
        if (!attrs.alt || !attrs.alt.trim()) {
          missingAlt.push(attrs.src || '(img)');
        }
        const hasNumericWidth = typeof attrs.width === 'string' && /^\d+$/.test(attrs.width.trim()) && Number(attrs.width) > 0;
        const hasNumericHeight = typeof attrs.height === 'string' && /^\d+$/.test(attrs.height.trim()) && Number(attrs.height) > 0;
        if (!hasNumericWidth || !hasNumericHeight) {
          missingImgDims.push(attrs.src || '(img)');
        }
        if (attrs.src && !/^https?:\/\//i.test(attrs.src) && !/^data:/i.test(attrs.src)) {
          const resolved = path.resolve(ROOT_DIR, path.dirname(rel), attrs.src);
          if (!fs.existsSync(resolved)) brokenLinks.push(`img[src="${attrs.src}"]`);
        }
      }

      if (tag === 'script' && attrs.src && !/^https?:\/\//i.test(attrs.src)) {
        const resolved = path.resolve(ROOT_DIR, path.dirname(rel), attrs.src);
        if (!fs.existsSync(resolved)) brokenLinks.push(`script[src="${attrs.src}"]`);
      }

      if ((tag === 'a' || tag === 'link') && attrs.href) {
        const href = attrs.href.trim();
        if (href && !/^https?:\/\//i.test(href) && !href.startsWith('mailto:')) {
          if (href.startsWith('#')) {
            if (href.length > 1) anchors.push(href.slice(1));
          } else {
            const [filePart, hashPart] = href.split('#');
            const resolved = path.resolve(ROOT_DIR, path.dirname(rel), filePart);
            if (!fs.existsSync(resolved)) {
              brokenLinks.push(`${tag}[href="${href}"]`);
            } else if (hashPart && path.resolve(ROOT_DIR, rel) === resolved) {
              anchors.push(hashPart);
            }
          }
        }
      }

      if (tag === 'use' && (attrs.href || attrs['xlink:href'])) {
        const ref = attrs.href || attrs['xlink:href'];
        if (!ref.startsWith('#wk-icon-') || !validIcons.has(ref.slice('#wk-icon-'.length))) {
          badIcons.push(ref);
        }
      }

      if (attrs.for) idRefs.push(`for="${attrs.for}"`);
      for (const a of ['aria-controls', 'aria-labelledby', 'aria-describedby']) {
        if (attrs[a]) {
          for (const tok of attrs[a].split(/\s+/).filter(Boolean)) {
            if (!ids.has(tok)) {
              idRefs.push(`${a}="${tok}"`);
            }
          }
        }
      }
    }

    const unresolvedAnchors = anchors.filter((id) => !ids.has(id));
    const forMatches = [...html.matchAll(/\bfor\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
    const unresolvedFor = forMatches.filter((id) => !ids.has(id));

    assert(dupIds.length === 0, rel, dupIds.length === 0 ? '0 duplicate IDs' : `Duplicate IDs: ${dupIds.join(', ')}`);
    assert(brokenLinks.length === 0, rel, brokenLinks.length === 0 ? 'All relative links & assets resolve' : `Broken: ${brokenLinks.join(', ')}`);
    assert(unresolvedAnchors.length === 0 && unresolvedFor.length === 0, rel, 'All #anchor and label[for] targets exist');
    assert(badIcons.length === 0, rel, 'All #wk-icon-* refs valid');
    assert(missingAlt.length === 0, rel, 'All <img> elements have non-empty alt');
    assert(
      missingImgDims.length === 0,
      rel,
      missingImgDims.length === 0
        ? 'All <img> elements have explicit numeric width and height'
        : `<img> missing numeric width/height: ${missingImgDims.join(', ')}`
    );

    const hasUntaggedInstallRef = /(?:cdn\.jsdelivr\.net\/gh\/anggafartiteur\/wakuframe@v0\.(?:2\.0|3\.[12]|4\.0|5\.0|6\.[0123456]|7\.[0123]|8\.0)|releases\/tag\/v0\.(?:2\.0|3\.[12]|4\.0|5\.0|6\.[0123456]|7\.[0123]|8\.0))/.test(html);
    assert(!hasUntaggedInstallRef, rel, 'Install URLs reference only latest published v0.8.1 release tag (no stale @v0.2.0/@v0.3.x/@v0.4.0/@v0.5.0/@v0.6.x/@v0.7.x/@v0.8.0)');

    const hasLegacyDataWkVersion = /<[^>]*\bdata-wk-version\b[^>]*>/i.test(html);
    const siteVerSpans = [...html.matchAll(/<span\b[^>]*\bdata-wk-site-version\b[^>]*>([\s\S]*?)<\/span>/gi)]
      .map((m) => decodeBasicEntities(m[1]).trim());
    const footerMatches = [...html.matchAll(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi)].map((m) => m[0]);
    const siteFooterHtml = footerMatches.filter((f) => /\bwk-(?:site-)?footer\b/i.test(f)).pop() || '';
    const siteFooterText = decodeBasicEntities(siteFooterHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    const cardFooterHtml = rel === '404.html' ? (footerMatches.find((f) => /\bwk-card-footer\b/i.test(f)) || '') : '';
    const cardFooterText = decodeBasicEntities(cardFooterHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    const cardFooterOk = rel !== '404.html' || (Boolean(cardFooterHtml) && cardFooterText.includes(expectedSiteVersion) && !/0\.3\.[012]/.test(cardFooterText));
    const brandVerMatch = html.match(/<span\b[^>]*class="[^"]*\bwk-(?:site-)?brand-ver(?:sion)?\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const brandVerText = brandVerMatch ? decodeBasicEntities(brandVerMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
    const brandVerOk = brandVerText.includes(expectedSiteVersion) && !/v0\.3\.[012]/.test(brandVerText);

    assert(
      !hasLegacyDataWkVersion
        && siteVerSpans.length > 0
        && siteVerSpans.every((v) => v === expectedSiteVersion)
        && siteFooterText.includes(expectedSiteVersion)
        && !/0\.3\.[012]/.test(siteFooterText)
        && cardFooterOk
        && brandVerOk,
      rel,
      `Footer/version displays ${expectedSiteVersion} cleanly without v0.3.x or data-wk-version`
    );
  }

  const tier0Ms = Math.round(performance.now() - t0);
  console.log(`\nTier 0 duration: ${tier0Ms}ms`);
}

function escapeReportHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function writeSiteHtmlReport(reportPath, title, engineSummaries, rows) {
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  const sumRows = engineSummaries
    .map((s) => `<tr><td>${escapeReportHtml(s.engine)}</td><td>${s.passed}</td><td>${s.failed}</td><td>${(s.durationMs / 1000).toFixed(2)}s</td></tr>`)
    .join('\n');
  const itemRows = rows
    .map((r) => `<tr><td>${escapeReportHtml(r.engine)}</td><td>${escapeReportHtml(r.section)}</td><td><strong>${r.ok ? 'PASS' : 'FAIL'}</strong></td><td>${escapeReportHtml(r.detail)}</td></tr>`)
    .join('\n');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeReportHtml(title)}</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; line-height: 1.5; }
    table { border-collapse: collapse; width: 100%; margin: 16px 0; }
    th, td { border: 1px solid #222; padding: 8px 10px; text-align: left; }
    th { background: #eee; }
  </style>
</head>
<body>
  <h1>${escapeReportHtml(title)}</h1>
  <table><thead><tr><th>Engine</th><th>Passed</th><th>Failed</th><th>Duration</th></tr></thead><tbody>${sumRows}</tbody></table>
  <table><thead><tr><th>Engine</th><th>Check</th><th>Status</th><th>Detail</th></tr></thead><tbody>${itemRows}</tbody></table>
</body>
</html>
`;
  fs.writeFileSync(reportPath, html, 'utf8');
}

async function checkPageAtWidth(browser, engineName, rel, width, traceEnabled) {
  const pageUrl = pathToFileURL(path.join(ROOT_DIR, rel)).href;
  const slug = rel.replace(/\.html$/i, '').replace(/[\\/]+/g, '-');
  const height = width < 768 ? 812 : 900;
  const shotPath = path.join(SCREENSHOTS_DIR, engineName, `${slug}-${width}px.png`);
  const tracePath = path.join(TRACES_DIR, `site-${engineName}-${slug}-${width}px.zip`);
  fs.mkdirSync(path.dirname(shotPath), { recursive: true });

  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: 'reduce'
  });
  if (traceEnabled) {
    await context.tracing.start({ screenshots: true, snapshots: true });
  }
  const pageAssertions = [];
  let pageFailed = false;

  try {
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const failedRequests = [];
    const defaultFontRequests = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message || String(err));
    });
    page.on('request', (req) => {
      if (/^https:\/\/fonts\.(?:googleapis|gstatic)\.com\//i.test(req.url())) {
        defaultFontRequests.push(req.url());
      }
    });
    page.on('requestfailed', (req) => {
      failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) failedRequests.push(`HTTP ${res.status()} ${res.url()}`);
    });

    await page.goto(pageUrl, { waitUntil: 'load' });
    await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));

    const audit = await page.evaluate(({ relPath, expectedVer }) => {
      const innerWidth = window.innerWidth;
      const scrollWidth = document.documentElement.scrollWidth;
      const hasOverflow = scrollWidth > innerWidth;

      const headerBar = document.querySelector('.wk-site-header-inner') || document.querySelector('.wk-topbar');
      const headerOverlaps = [];
      if (headerBar) {
        const items = Array.from(headerBar.children).filter((el) => {
          const s = window.getComputedStyle(el);
          return s.display !== 'none' && s.visibility !== 'hidden' && el.getBoundingClientRect().width > 0;
        });
        for (let i = 0; i < items.length; i++) {
          const a = items[i].getBoundingClientRect();
          if (a.right > innerWidth + 1 || a.left < -1) {
            headerOverlaps.push(`Header child ${items[i].className} out of viewport [${a.left.toFixed(1)}, ${a.right.toFixed(1)}]`);
          }
          for (let j = i + 1; j < items.length; j++) {
            const b = items[j].getBoundingClientRect();
            const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (overlapX > 1 && overlapY > 1) {
              headerOverlaps.push(`Header overlap between ${items[i].className} and ${items[j].className}`);
            }
          }
        }
      }

      const brokenImgs = Array.from(document.querySelectorAll('img'))
        .filter((img) => img.getAttribute('loading') !== 'lazy' && (!img.complete || img.naturalWidth === 0))
        .map((img) => img.getAttribute('src'));

      const galleryEl = document.querySelector('.wk-demo-gallery');
      let gallery = null;
      if (galleryEl) {
        const gRect = galleryEl.getBoundingClientRect();
        gallery = {
          cardCount: galleryEl.querySelectorAll('.wk-demo-card').length,
          height: gRect.height,
          scrollWidth: galleryEl.scrollWidth,
          clientWidth: galleryEl.clientWidth
        };
      }

      const allFooters = Array.from(document.querySelectorAll('footer.wk-site-footer, footer.wk-footer'));
      const siteFooter = allFooters.length ? allFooters[allFooters.length - 1] : null;
      const footerText = siteFooter ? (siteFooter.textContent || '') : '';
      const cardFooter = relPath === '404.html' ? document.querySelector('footer.wk-card-footer') : null;
      const cardFooterText = cardFooter ? (cardFooter.textContent || '') : '';
      const siteVersionValues = Array.from(document.querySelectorAll('[data-wk-site-version]'))
        .map((el) => (el.textContent || '').trim());

      const fab = document.querySelector('[data-wk-theme-panel-fab]');
      let fabOk = false;
      let fabIssue = 'missing .wk-theme-panel-fab';
      if (fab) {
        const fr = fab.getBoundingClientRect();
        const fs = window.getComputedStyle(fab);
        fabOk = fs.display !== 'none' && fr.width >= 44 && fr.height >= 44 && fr.left >= -1 && fr.right <= innerWidth + 1;
        fabIssue = fabOk ? '' : `fab rect ${Math.round(fr.width)}x${Math.round(fr.height)} left=${Math.round(fr.left)} right=${Math.round(fr.right)}`;
        if (fabOk) {
          for (const sel of ['[data-wk-site-menu-toggle]', '[data-wk-sidebar-toggle]', '.wk-bottom-nav']) {
            const blocker = document.querySelector(sel);
            if (!blocker) continue;
            const bs = window.getComputedStyle(blocker);
            if (bs.display === 'none' || bs.visibility === 'hidden') continue;
            const br = blocker.getBoundingClientRect();
            if (br.width === 0 || br.height === 0) continue;
            const overlaps = !(fr.right <= br.left + 1 || br.right <= fr.left + 1 || fr.bottom <= br.top + 1 || br.bottom <= fr.top + 1);
            if (overlaps) {
              fabOk = false;
              fabIssue = `fab overlaps ${sel}`;
              break;
            }
          }
        }
      }

      return {
        innerWidth,
        scrollWidth,
        hasOverflow,
        headerOverlaps,
        brokenImgs,
        gallery,
        fabOk,
        fabIssue,
        footerHasExpectedVer: footerText.includes(expectedVer) && !/0\.3\.[012]/.test(footerText),
        cardFooterOk: relPath !== '404.html' || (Boolean(cardFooter) && cardFooterText.includes(expectedVer) && !/0\.3\.[012]/.test(cardFooterText)),
        siteVersionOk: siteVersionValues.length > 0 && siteVersionValues.every((v) => v === expectedVer)
      };
    }, { relPath: rel, expectedVer: EXPECTED_VERSION });

    await page.screenshot({
      path: shotPath,
      fullPage: false,
      animations: 'disabled'
    });

    const recordCheck = (ok, section, detail) => {
      assert(ok, section, detail);
      pageAssertions.push({ engine: engineName, section, ok, detail });
      if (!ok) pageFailed = true;
    };

    if (width === 375) {
      const mobileImgAudit = await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('img')).filter((img) => {
          const s = window.getComputedStyle(img);
          const r = img.getBoundingClientRect();
          return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
        });

        const maxAllowedHeight = window.innerHeight * 0.6;
        const badNatural = [];
        const badHeight = [];

        for (const img of imgs) {
          if (!img.complete || img.naturalWidth === 0) {
            img.scrollIntoView({ block: 'nearest', inline: 'center' });
            await new Promise((resolve) => {
              if (img.complete && img.naturalWidth > 0) {
                resolve();
                return;
              }
              const timer = setTimeout(resolve, 3000);
              img.addEventListener('load', () => { clearTimeout(timer); resolve(); }, { once: true });
              img.addEventListener('error', () => { clearTimeout(timer); resolve(); }, { once: true });
            });
          }
          const src = img.getAttribute('src') || '(img)';
          const r = img.getBoundingClientRect();
          if (img.naturalWidth <= 0) {
            badNatural.push(src);
          }
          if (r.height > maxAllowedHeight) {
            badHeight.push(`${src} (${r.height.toFixed(1)}px > ${maxAllowedHeight.toFixed(1)}px)`);
          }
        }

        return { count: imgs.length, badNatural, badHeight };
      });

      recordCheck(
        mobileImgAudit.badNatural.length === 0 && mobileImgAudit.badHeight.length === 0,
        'Mobile 375x812 images',
        mobileImgAudit.badNatural.length === 0 && mobileImgAudit.badHeight.length === 0
          ? `[${engineName}] ${rel} @ 375x812 (${mobileImgAudit.count} visible <img> ok: naturalWidth > 0 and height <= 60vh)`
          : `[${engineName}] ${rel} @ 375x812 image check failed -> naturalWidth=0: [${mobileImgAudit.badNatural.join(', ')}], height>60vh: [${mobileImgAudit.badHeight.join(', ')}]`
      );
    }

    if (rel === 'demo/index.html' && (width === 320 || width === 375)) {
      const g = audit.gallery;
      const isSwipeable = Boolean(g && g.cardCount === 4 && g.scrollWidth > g.clientWidth && !audit.hasOverflow);
      recordCheck(
        isSwipeable,
        'Demo gallery mobile strip',
        g
          ? `[${engineName}] ${rel} @ ${width}px: cards=${g.cardCount}, gallery scrollWidth=${g.scrollWidth} > clientWidth=${g.clientWidth}, page scrollWidth=${audit.scrollWidth} <= innerWidth=${audit.innerWidth}`
          : `[${engineName}] ${rel} @ ${width}px: missing .wk-demo-gallery`
      );

      if (width === 375) {
        const measuredHeight = g ? Math.round(g.height * 10) / 10 : -1;
        console.log(`  Measured .wk-demo-gallery height at 375x812 (${engineName}, ${rel}): ${measuredHeight}px`);
        recordCheck(
          Boolean(g && g.height > 0 && g.height < 406),
          'Demo gallery height',
          `[${engineName}] Measured .wk-demo-gallery height at 375x812: ${measuredHeight}px (< 406px)`
        );
      }
    }

    const defects = [];
    if (consoleErrors.length) defects.push(`console errors: ${consoleErrors.join('; ')}`);
    if (pageErrors.length) defects.push(`page errors: ${pageErrors.join('; ')}`);
    if (failedRequests.length) defects.push(`failed requests: ${failedRequests.join('; ')}`);
    if (defaultFontRequests.length) defects.push(`unexpected Google Fonts requests on default load: ${defaultFontRequests.join('; ')}`);
    if (audit.hasOverflow) defects.push(`horizontal overflow (${audit.scrollWidth} > ${audit.innerWidth})`);
    if (audit.headerOverlaps.length) defects.push(audit.headerOverlaps.join('; '));
    if (audit.brokenImgs.length) defects.push(`broken images: ${audit.brokenImgs.join(', ')}`);
    if (!audit.fabOk) defects.push(`theme panel button check failed (${audit.fabIssue})`);
    if (!audit.footerHasExpectedVer) defects.push('site footer missing expected version or still shows 0.3.x after hydration');
    if (!audit.cardFooterOk) defects.push('card footer missing expected version or still shows 0.3.x after hydration');
    if (!audit.siteVersionOk) defects.push('[data-wk-site-version] did not preserve expected version after hydration');

    recordCheck(
      defects.length === 0,
      'Render',
      defects.length === 0 ? `[${engineName}] ${rel} @ ${width}px (0 overflow, 0 errors)` : `[${engineName}] ${rel} @ ${width}px: ${defects.join(' | ')}`
    );
  } finally {
    if (traceEnabled) {
      if (pageFailed) {
        fs.mkdirSync(TRACES_DIR, { recursive: true });
        await context.tracing.stop({ path: tracePath });
      } else {
        await context.tracing.stop();
      }
    }
    await context.close();
  }
  return pageAssertions;
}

async function runBrowserChecks(opts) {
  const t0 = performance.now();
  console.log('\n[Site QA Tier 1] Playwright Cross-Engine Multi-Viewport Render & Interactive Checks...');
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  fs.mkdirSync(REPORTS_DIR, { recursive: true });

  let pagesToCheck = SITE_PAGES;
  if (opts.scope === 'site') {
    pagesToCheck = SITE_PAGES.filter((p) => !isDemoComponentPage(p));
  } else if (opts.scope === 'demo') {
    pagesToCheck = SITE_PAGES.filter((p) => isDemoComponentPage(p));
  }
  if (opts.pages) {
    for (const p of opts.pages) {
      assert(SITE_PAGES.includes(p), 'CLI --pages', `Page exists in SITE_PAGES: ${p}`);
    }
    pagesToCheck = SITE_PAGES.filter((p) => opts.pages.has(p));
  }

  const tasks = [];
  for (const rel of pagesToCheck) {
    let widthsForPage;
    if (isDemoComponentPage(rel) && !opts.pages) {
      widthsForPage = SAMPLED_DEMO_PAGES.has(rel)
        ? (opts.widths ? [...new Set([...opts.widths, 375, 1280])].sort((a, b) => a - b) : [320, 375, 414, 768, 1024, 1280, 1440])
        : [375, 1280];
    } else if (opts.widths) {
      widthsForPage = opts.widths;
    } else if (opts.isTier1) {
      widthsForPage = TIER1_WIDTHS;
    } else {
      widthsForPage = REPRESENTATIVE_PAGES.has(rel) ? VIEWPORT_WIDTHS : [320, 1440];
    }

    for (const width of widthsForPage) {
      tasks.push({ rel, width });
    }
  }

  const pw = await import('playwright');
  const engineSummaries = [];
  const allReportRows = [];

  for (const engineName of opts.engines) {
    const tEng = performance.now();
    const startPassed = passedCount;
    const startFailed = failedCount;
    const engineRows = [];
    const launcher = pw[engineName];
    const browser = await launcher.launch({ headless: true });

    console.log(`\n[Site QA] Engine: ${engineName} (${tasks.length} renders)...`);
    const track = (ok, section, detail) => {
      const labeled = `[${engineName}] ${detail}`;
      assert(ok, section, labeled);
      engineRows.push({ engine: engineName, section, ok, detail: labeled });
    };

    try {
      let nextIdx = 0;
      const concurrency = Math.min(4, Math.max(1, tasks.length));
      const workers = Array.from({ length: concurrency }, async () => {
        while (nextIdx < tasks.length) {
          const idx = nextIdx++;
          const { rel, width } = tasks[idx];
          const rows = await checkPageAtWidth(browser, engineName, rel, width, opts.trace);
          engineRows.push(...rows);
        }
      });
      await Promise.all(workers);

      const runIndexInteractive = opts.scope !== 'demo' && (!opts.pages || opts.pages.has('index.html'));
      if (runIndexInteractive) {
        {
          const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
          if (opts.trace) await context.tracing.start({ screenshots: true, snapshots: true });
          let localFail = false;
          try {
            const page = await context.newPage();
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });

            await page.click('.wk-copy-btn');
            const copyLabel = await page.locator('.wk-copy-btn [data-wk-copy-label]').first().textContent();
            const copyOk = copyLabel === 'Copied';
            if (!copyOk) localFail = true;
            track(copyOk, 'Copy button', `Copy button updates label to "${copyLabel}"`);

            // Skip-link check on index.html, demo/index.html, and demo/start/overview/index.html
            for (const skipRel of ['index.html', 'demo/index.html', 'demo/start/overview/index.html']) {
              await page.goto(pathToFileURL(path.join(ROOT_DIR, skipRel)).href, { waitUntil: 'load' });
              const beforeFocus = await page.evaluate(() => {
                const el = document.querySelector('.wk-site-skip');
                if (!el) return null;
                const r = el.getBoundingClientRect();
                return { top: r.top, bottom: r.bottom, width: r.width, height: r.height };
              });
              await page.locator('.wk-site-skip').focus();
              const afterFocus = await page.evaluate(() => {
                const el = document.querySelector('.wk-site-skip');
                if (!el) return null;
                const r = el.getBoundingClientRect();
                return { top: r.top, bottom: r.bottom, width: r.width, height: r.height };
              });
              const skipOk = Boolean(
                beforeFocus &&
                (beforeFocus.bottom <= 0 || beforeFocus.top < 0) &&
                afterFocus &&
                afterFocus.top >= 0 &&
                afterFocus.width > 0 &&
                afterFocus.height > 0
              );
              if (!skipOk) localFail = true;
              track(skipOk, 'Skip link visibility', `${skipRel}: hidden before focus (top=${beforeFocus?.top}), visible on focus (top=${afterFocus?.top})`);
            }

            // Nested Components submenu test on pages/dashboard.html (desktop 1280)
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'pages/dashboard.html')).href, { waitUntil: 'load' });
            await page.locator('[data-wk-demo-submenu] > summary').click();
            await page.locator('[data-wk-demo-group] > summary', { hasText: 'Forms' }).click();
            await page.locator('[data-wk-demo-group] a', { hasText: 'Input & Textarea' }).click();
            await page.waitForLoadState('load');
            const submenuNavOk = await page.evaluate(() => {
              const submenuOpen = Boolean(document.querySelector('[data-wk-demo-submenu]')?.hasAttribute('open'));
              const activeLink = document.querySelector('[data-wk-demo-submenu] a.wk-nav-link--active');
              const groupOpen = Boolean(activeLink?.closest('[data-wk-demo-group]')?.hasAttribute('open'));
              return location.pathname.includes('demo/forms/input') && submenuOpen && groupOpen && Boolean(activeLink);
            });
            if (!submenuNavOk) localFail = true;
            track(submenuNavOk, 'Demo sidebar submenu nav', 'pages/dashboard.html expands Components -> Forms -> Input & Textarea');

            // Return to index.html for theme panel checks
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });

            // Theme panel: open from FAB, switch theme/mode, verify pickers removed & bidirectional sync with inline panel
            await page.click('[data-wk-theme-panel-fab]');
            await page.click('#wk-theme-panel [data-wk-palette-choice="retro"]');
            await page.click('#wk-theme-panel [data-wk-mode-choice="dark"]');
            const syncFromFloating = await page.evaluate(() => {
              const inline = document.querySelector('[data-wk-theme-panel-inline]');
              const noPickers = document.querySelectorAll('[data-wk-primary-choice], [data-wk-secondary-choice]').length === 0;
              return Boolean(
                noPickers &&
                inline &&
                inline.querySelector('[data-wk-palette-choice="retro"]')?.getAttribute('aria-checked') === 'true' &&
                inline.querySelector('[data-wk-mode-choice="dark"]')?.getAttribute('aria-checked') === 'true'
              );
            });
            if (!syncFromFloating) localFail = true;
            track(syncFromFloating, 'Theme panel sync (floating -> inline)', 'Inline controls mirror floating panel choices and primary/secondary pickers removed');

            // Copy settings snippet for custom state (retro/dark) — no data-wk-primary or data-wk-secondary
            await page.click('[data-wk-theme-panel-close]');
            await page.click('[data-wk-copy-theme-settings]');
            const customSnippet = await page.getAttribute('[data-wk-copy-theme-settings]', 'data-wk-last-copied');
            const customSnippetOk = Boolean(
              customSnippet &&
              customSnippet.includes('theme-init.min.js') &&
              customSnippet.includes('palettes.min.css') &&
              customSnippet.includes('data-wk-palette="retro"') &&
              customSnippet.includes('data-wk-mode="dark"') &&
              !customSnippet.includes('data-wk-primary') &&
              !customSnippet.includes('data-wk-secondary')
            );
            if (!customSnippetOk) localFail = true;
            track(customSnippetOk, 'Copy settings (custom)', 'Produces non-default attributes for retro/dark without primary/secondary');

            await page.reload({ waitUntil: 'load' });
            const persistedLanding = await page.evaluate(() => ({
              palette: document.documentElement.getAttribute('data-wk-palette'),
              mode: document.documentElement.getAttribute('data-wk-mode'),
              primary: document.documentElement.getAttribute('data-wk-primary'),
              secondary: document.documentElement.getAttribute('data-wk-secondary')
            }));
            const persistOk =
              persistedLanding.palette === 'retro' &&
              persistedLanding.mode === 'dark' &&
              !persistedLanding.primary &&
              !persistedLanding.secondary;
            if (!persistOk) localFail = true;
            track(persistOk, 'Theme panel persistence', 'Theme and mode persist across reload without primary/secondary attrs');

            // Inline -> floating sync + single-override & default snippets
            await page.click('[data-wk-theme-panel-inline] [data-wk-palette-choice="forest"]');
            const syncFromInline = await page.evaluate(() =>
              document.querySelector('#wk-theme-panel [data-wk-palette-choice="forest"]')?.getAttribute('aria-checked') === 'true'
            );
            if (!syncFromInline) localFail = true;
            track(syncFromInline, 'Theme panel sync (inline -> floating)', 'Floating panel mirrors inline panel choices (forest)');

            // Check ocean theme switches cleanly
            await page.click('[data-wk-theme-panel-inline] [data-wk-palette-choice="ocean"]');
            const oceanOk = await page.evaluate(() => document.documentElement.getAttribute('data-wk-palette') === 'ocean');
            if (!oceanOk) localFail = true;
            track(oceanOk, 'Theme selection (ocean)', 'Switches to ocean theme cleanly');

            await page.evaluate(() => window.Wakuframe.theme.reset());
            await page.click('[data-wk-copy-theme-settings]');
            const defaultSnippet = await page.getAttribute('[data-wk-copy-theme-settings]', 'data-wk-last-copied');
            const defaultSnippetOk = Boolean(
              defaultSnippet &&
              defaultSnippet.includes('<html lang="en">') &&
              !defaultSnippet.includes('data-wk-palette=') &&
              !defaultSnippet.includes('data-wk-mode=') &&
              !defaultSnippet.includes('data-wk-primary=') &&
              !defaultSnippet.includes('data-wk-secondary=')
            );
            if (!defaultSnippetOk) localFail = true;
            track(defaultSnippetOk, 'Copy settings (default)', 'Omits default attributes for pop/light');

            await page.click('[data-wk-theme-panel-inline] [data-wk-mode-choice="dark"]');
            await page.click('[data-wk-copy-theme-settings]');
            const singleSnippet = await page.getAttribute('[data-wk-copy-theme-settings]', 'data-wk-last-copied');
            const singleSnippetOk = Boolean(
              singleSnippet &&
              singleSnippet.includes('data-wk-mode="dark"') &&
              !singleSnippet.includes('data-wk-palette=') &&
              !singleSnippet.includes('data-wk-primary=') &&
              !singleSnippet.includes('data-wk-secondary=')
            );
            if (!singleSnippetOk) localFail = true;
            track(singleSnippetOk, 'Copy settings (single override)', 'Includes only data-wk-mode="dark"');

            // Inline keyboard operation while floating dialog stays hidden
            await page.evaluate(() => window.Wakuframe.theme.reset());
            await page.locator('[data-wk-theme-panel-inline] [data-wk-palette-choice="pop"]').focus();
            await page.keyboard.press('ArrowRight');
            const inlineKbState = await page.evaluate(() => ({
              palette: document.documentElement.getAttribute('data-wk-palette'),
              dialogHidden: Boolean(document.getElementById('wk-theme-panel')?.hidden)
            }));
            const inlineKbOk = inlineKbState.palette === 'candy' && inlineKbState.dialogHidden;
            if (!inlineKbOk) localFail = true;
            track(inlineKbOk, 'Inline theme panel keyboard', 'ArrowRight switches palette with floating dialog closed');

            // Re-apply custom state before navigating to docs/colors for cross-page check
            await page.click('[data-wk-theme-panel-inline] [data-wk-palette-choice="candy"]');
            await page.click('[data-wk-theme-panel-inline] [data-wk-mode-choice="dark"]');

            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'docs/colors/index.html')).href, { waitUntil: 'load' });
            const docsPersisted = await page.evaluate(() => ({
              palette: document.documentElement.getAttribute('data-wk-palette'),
              mode: document.documentElement.getAttribute('data-wk-mode'),
              bg: getComputedStyle(document.body).backgroundColor,
              hasFab: Boolean(document.querySelector('[data-wk-theme-panel-fab]'))
            }));
            const docsBgNums = (docsPersisted.bg.match(/\d+/g) || []).map(Number);
            const docsDarkLum = docsBgNums.length >= 3 ? (0.2126 * docsBgNums[0] + 0.7152 * docsBgNums[1] + 0.0722 * docsBgNums[2]) / 255 : 1;
            const docsPersistOk = docsPersisted.hasFab && docsPersisted.palette === 'candy' && docsPersisted.mode === 'dark' && docsDarkLum < 0.15;
            if (!docsPersistOk) localFail = true;
            track(docsPersistOk, 'Cross-page theme persistence', 'Saved theme and floating button apply on docs/colors');

            // Verify opt-out data-wk-theme-panel="off" on index.html (kit STRINGS.id remains intact in theme-panel.js)
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });
            const optOutOk = await page.evaluate(() => {
              document.documentElement.setAttribute('data-wk-theme-panel', 'off');
              window.Wakuframe.initThemePanel();
              const removed = !document.querySelector('[data-wk-theme-panel-fab]') && !document.getElementById('wk-theme-panel');
              document.documentElement.removeAttribute('data-wk-theme-panel');
              window.Wakuframe.initThemePanel();
              const restored = Boolean(document.querySelector('[data-wk-theme-panel-fab]') && document.getElementById('wk-theme-panel'));
              return removed && restored;
            });
            if (!optOutOk) localFail = true;
            track(optOutOk, 'Theme panel opt-out', 'data-wk-theme-panel="off" suppresses injection cleanly');

            // System mode follows prefers-color-scheme (emulated)
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });
            await page.evaluate(() => window.Wakuframe.theme.set({ palette: 'pop', mode: 'system' }));
            await page.emulateMedia({ colorScheme: 'dark' });
            await page.waitForFunction(() => {
              const m = (getComputedStyle(document.body).backgroundColor.match(/\d+/g) || []).map(Number);
              return m.length >= 3 && (m[0] + m[1] + m[2]) < 150;
            });
            const sysDarkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
            await page.emulateMedia({ colorScheme: 'light' });
            await page.waitForFunction(() => {
              const m = (getComputedStyle(document.body).backgroundColor.match(/\d+/g) || []).map(Number);
              return m.length >= 3 && (m[0] + m[1] + m[2]) > 650;
            });
            const sysLightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
            const darkRgb = (sysDarkBg.match(/\d+/g) || []).map(Number);
            const lightRgb = (sysLightBg.match(/\d+/g) || []).map(Number);
            const darkSum = darkRgb.length >= 3 ? darkRgb[0] + darkRgb[1] + darkRgb[2] : 999;
            const lightSum = lightRgb.length >= 3 ? lightRgb[0] + lightRgb[1] + lightRgb[2] : 0;
            const sysOk = darkSum < 150 && lightSum > 650;
            if (!sysOk) localFail = true;
            track(sysOk, 'System color mode', `mode=system follows prefers-color-scheme (dark=${sysDarkBg}, light=${sysLightBg})`);

            // Keyboard-only panel operation (Enter opens, ArrowRight switches palette, Escape restores focus)
            await page.evaluate(() => window.Wakuframe.theme.reset());
            await page.locator('[data-wk-theme-panel-fab]').first().focus();
            await page.keyboard.press('Enter');
            await page.locator('#wk-theme-panel [data-wk-palette-choice="pop"]').focus();
            await page.keyboard.press('ArrowRight');
            const kbSelectedPalette = await page.evaluate(() => document.documentElement.getAttribute('data-wk-palette'));
            await page.keyboard.press('Escape');
            const kbAfterEsc = await page.evaluate(() => ({
              hidden: Boolean(document.getElementById('wk-theme-panel')?.hidden),
              focusReturned: Boolean(document.activeElement?.hasAttribute('data-wk-theme-panel-fab'))
            }));
            const kbOk = kbSelectedPalette === 'candy' && kbAfterEsc.hidden && kbAfterEsc.focusReturned;
            if (!kbOk) localFail = true;
            track(kbOk, 'Theme panel keyboard', 'Enter opens, ArrowRight switches palette, Escape closes and restores focus');
          } catch (err) {
            localFail = true;
            track(false, 'Landing interactive', `Exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
          } finally {
            if (opts.trace) {
              if (localFail) {
                fs.mkdirSync(TRACES_DIR, { recursive: true });
                await context.tracing.stop({ path: path.join(TRACES_DIR, `site-${engineName}-landing-interactive.zip`) });
              } else {
                await context.tracing.stop();
              }
            }
            await context.close();
          }
        }

        // Pre-first-paint (no FOUC) & blocked-storage fallback checks
        {
          const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
          let localFail = false;
          try {
            const seedPage = await context.newPage();
            await seedPage.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });
            await seedPage.evaluate(() => window.Wakuframe.theme.set({ palette: 'acid', mode: 'dark', primary: 'lime' }));
            await seedPage.close();

            const page = await context.newPage();
            await page.addInitScript(() => {
              window.__wkHeadBootLog = [];
              const observer = new MutationObserver(() => {
                if (document.documentElement) {
                  window.__wkHeadBootLog.push({
                    hasBody: Boolean(document.body),
                    palette: document.documentElement.getAttribute('data-wk-palette'),
                    mode: document.documentElement.getAttribute('data-wk-mode')
                  });
                }
              });
              observer.observe(document, { attributes: true, subtree: true });
            });
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });
            const bootEvents = await page.evaluate(() => window.__wkHeadBootLog || []);
            const prePaintOk = bootEvents.some((e) => !e.hasBody && e.palette === 'acid' && e.mode === 'dark');
            if (!prePaintOk) localFail = true;
            track(prePaintOk, 'No flash before paint', 'theme-init sets data-wk-palette/mode synchronously before body exists');
          } catch (err) {
            localFail = true;
            track(false, 'No flash before paint', `Exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
          } finally {
            await context.close();
          }
        }

        {
          const context = await browser.newContext({
            viewport: { width: 1280, height: 800 },
            colorScheme: 'dark',
            reducedMotion: 'reduce'
          });
          let localFail = false;
          try {
            const page = await context.newPage();
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });
            const initial = await page.evaluate(() => {
              const probe = document.createElement('button');
              probe.className = 'wk-btn wk-btn--primary';
              probe.textContent = 'probe';
              document.body.appendChild(probe);
              const primaryBg = getComputedStyle(probe).backgroundColor;
              probe.remove();
              return {
                palette: document.documentElement.getAttribute('data-wk-palette'),
                mode: document.documentElement.getAttribute('data-wk-mode'),
                bodyBg: getComputedStyle(document.body).backgroundColor,
                primaryBg
              };
            });
            const defOk = initial.palette === 'pop' && initial.mode === 'light'
              && initial.bodyBg === 'rgb(255, 251, 240)'
              && initial.primaryBg === 'rgb(255, 217, 61)';
            if (!defOk) localFail = true;
            track(defOk, 'Default look under dark OS', `No saved choice + dark OS renders ${initial.palette}/${initial.mode} (body=${initial.bodyBg}, primary=${initial.primaryBg})`);

            // Switch to dark/acid, then Reset must return to pop/light/Sunflower even with emulated dark OS
            await page.evaluate(() => window.Wakuframe.theme.set({ palette: 'acid', mode: 'dark' }));
            await page.click('[data-wk-theme-panel-fab]');
            await page.click('#wk-theme-panel [data-wk-theme-panel-reset]');
            await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === 'rgb(255, 251, 240)');
            const afterReset = await page.evaluate(() => {
              const probe = document.createElement('button');
              probe.className = 'wk-btn wk-btn--primary';
              probe.textContent = 'probe';
              document.body.appendChild(probe);
              const primaryBg = getComputedStyle(probe).backgroundColor;
              probe.remove();
              return {
                palette: document.documentElement.getAttribute('data-wk-palette'),
                mode: document.documentElement.getAttribute('data-wk-mode'),
                primaryAttr: document.documentElement.getAttribute('data-wk-primary'),
                bodyBg: getComputedStyle(document.body).backgroundColor,
                primaryBg,
                checkedPop: document.querySelector('[data-wk-palette-choice="pop"]')?.getAttribute('aria-checked')
              };
            });
            const resetOk = afterReset.palette === 'pop' && afterReset.mode === 'light'
              && !afterReset.primaryAttr
              && afterReset.bodyBg === 'rgb(255, 251, 240)'
              && afterReset.primaryBg === 'rgb(255, 217, 61)'
              && afterReset.checkedPop === 'true';
            if (!resetOk) localFail = true;
            track(resetOk, 'Reset restores light yellow', `Reset under dark OS returns pop/light/Sunflower (body=${afterReset.bodyBg}, primary=${afterReset.primaryBg}, checkedPop=${afterReset.checkedPop})`);
          } catch (err) {
            localFail = true;
            track(false, 'Default look under dark OS', `Exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
          } finally {
            await context.close();
          }
        }

        {
          const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
          let localFail = false;
          try {
            const page = await context.newPage();
            const consoleErrors = [];
            page.on('pageerror', (e) => consoleErrors.push(e.message));
            page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
            await page.addInitScript(() => {
              Object.defineProperty(window, 'localStorage', {
                configurable: true,
                get() {
                  return {
                    getItem() { throw new Error('SecurityError'); },
                    setItem() { throw new Error('SecurityError'); },
                    removeItem() { throw new Error('SecurityError'); }
                  };
                }
              });
            });
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });
            const initAttr = await page.evaluate(() => ({
              palette: document.documentElement.getAttribute('data-wk-palette'),
              mode: document.documentElement.getAttribute('data-wk-mode')
            }));
            await page.click('[data-wk-theme-panel-fab]');
            await page.click('#wk-theme-panel [data-wk-palette-choice="candy"]');
            const switched = await page.evaluate(() => document.documentElement.getAttribute('data-wk-palette'));
            const storageOk = consoleErrors.length === 0 && initAttr.palette === 'pop' && initAttr.mode === 'light' && switched === 'candy';
            if (!storageOk) localFail = true;
            track(storageOk, 'Blocked storage fallback', 'Defaults to pop/light with 0 errors and still switches live when storage throws');
          } catch (err) {
            localFail = true;
            track(false, 'Blocked storage fallback', `Exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
          } finally {
            await context.close();
          }
        }

        // v0.7.0: Font & radius presets, stubbed Google Fonts routing, opt-out, old-shape & invalid prefs, RTL @ 12px
        {
          const context = await browser.newContext({
            viewport: { width: 1280, height: 800 },
            reducedMotion: 'reduce'
          });
          let localFail = false;
          const fontRequests = [];
          await context.route(/^https:\/\/fonts\.(?:googleapis|gstatic)\.com\//i, async (route) => {
            fontRequests.push(route.request().url());
            await route.fulfill({ status: 200, contentType: 'text/css', body: '' });
          });
          try {
            const page = await context.newPage();
            // 1. Default load makes 0 font requests
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });
            const defState = await page.evaluate(() => ({
              state: window.Wakuframe.theme.get(),
              link: Boolean(document.getElementById('wk-font-stylesheet')),
              radius: getComputedStyle(document.documentElement).getPropertyValue('--wk-radius').trim()
            }));
            const defOk = fontRequests.length === 0 && !defState.link && defState.state.font === 'system' && defState.state.radius === '0' && defState.radius === '0px';
            if (!defOk) localFail = true;
            track(defOk, 'Default font & radius load', 'Makes 0 Google Fonts requests and defaults to system / 0px');

            // 2. Selecting space-grotesk + 12px injects 1 exact allowlisted URL, updates radius, Copy settings, persists, and Reset removes it
            await page.click('[data-wk-theme-panel-inline] [data-wk-font-choice="space-grotesk"]');
            await page.click('[data-wk-theme-panel-inline] [data-wk-radius-choice="12"]');
            await page.waitForTimeout(100);
            const expectedUrl = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap';
            const selInfo = await page.evaluate(() => {
              const links = document.querySelectorAll('#wk-font-stylesheet');
              return {
                count: links.length,
                href: links[0]?.getAttribute('href') || '',
                fontAttr: document.documentElement.getAttribute('data-wk-font'),
                radAttr: document.documentElement.getAttribute('data-wk-radius'),
                radCss: getComputedStyle(document.documentElement).getPropertyValue('--wk-radius').trim()
              };
            });
            const selOk = selInfo.count === 1 && selInfo.href === expectedUrl && selInfo.fontAttr === 'space-grotesk' && selInfo.radAttr === '12' && selInfo.radCss === '12px' && fontRequests.includes(expectedUrl);
            if (!selOk) localFail = true;
            track(selOk, 'Font & radius selection', 'Injects 1 allowlisted Google Fonts link and sets --wk-radius: 12px');

            await page.click('[data-wk-copy-theme-settings]');
            const frSnippet = await page.getAttribute('[data-wk-copy-theme-settings]', 'data-wk-last-copied');
            const frSnippetOk = Boolean(
              frSnippet &&
              frSnippet.includes('data-wk-font="space-grotesk"') &&
              frSnippet.includes('data-wk-radius="12"') &&
              frSnippet.includes('<!-- Font loaded from Google Fonts -->') &&
              frSnippet.includes(expectedUrl)
            );
            if (!frSnippetOk) localFail = true;
            track(frSnippetOk, 'Copy settings (font + radius)', 'Emits non-default attrs, comment, and Google Fonts <link>');

            await page.reload({ waitUntil: 'load' });
            const persistedFR = await page.evaluate(() => ({
              font: document.documentElement.getAttribute('data-wk-font'),
              radius: document.documentElement.getAttribute('data-wk-radius'),
              hasLink: Boolean(document.getElementById('wk-font-stylesheet'))
            }));
            const frPersistOk = persistedFR.font === 'space-grotesk' && persistedFR.radius === '12' && persistedFR.hasLink;
            if (!frPersistOk) localFail = true;
            track(frPersistOk, 'Font & radius persistence', 'Font, radius, and injected link persist across reload');

            // Reset removes injected link and restores system / 0
            await page.evaluate(() => window.Wakuframe.theme.reset());
            const afterReset = await page.evaluate(() => ({
              font: document.documentElement.getAttribute('data-wk-font'),
              radius: document.documentElement.getAttribute('data-wk-radius'),
              hasLink: Boolean(document.getElementById('wk-font-stylesheet')),
              state: window.Wakuframe.theme.get()
            }));
            const resetFROk = !afterReset.font && !afterReset.radius && !afterReset.hasLink && afterReset.state.font === 'system' && afterReset.state.radius === '0';
            if (!resetFROk) localFail = true;
            track(resetFROk, 'Reset removes font link', 'Restores system / 0 and removes #wk-font-stylesheet');

            // 3. Opt-out via <html data-wk-font-load="off">
            fontRequests.length = 0;
            await page.evaluate(() => {
              document.documentElement.setAttribute('data-wk-font-load', 'off');
              window.Wakuframe.theme.set({ font: 'ibm-plex', radius: '8' });
            });
            const optOutInfo = await page.evaluate(() => ({
              font: document.documentElement.getAttribute('data-wk-font'),
              hasLink: Boolean(document.getElementById('wk-font-stylesheet'))
            }));
            const optOutFontOk = optOutInfo.font === 'ibm-plex' && !optOutInfo.hasLink && fontRequests.length === 0;
            if (!optOutFontOk) localFail = true;
            track(optOutFontOk, 'Font load opt-out', 'data-wk-font-load="off" sets attr while skipping injection & requests');
            await page.evaluate(() => {
              document.documentElement.removeAttribute('data-wk-font-load');
              window.Wakuframe.theme.reset();
            });

            // 4. Backward compatibility: old-shape wk-theme-prefs (with old primary/secondary, no font/radius)
            fontRequests.length = 0;
            await page.evaluate(() => {
              localStorage.setItem('wk-theme-prefs', JSON.stringify({ palette: 'candy', mode: 'dark', primary: 'orange', secondary: 'teal' }));
            });
            await page.reload({ waitUntil: 'load' });
            const oldPrefState = await page.evaluate(() => ({
              state: window.Wakuframe.theme.get(),
              hasPrimaryAttr: document.documentElement.hasAttribute('data-wk-primary'),
              hasSecondaryAttr: document.documentElement.hasAttribute('data-wk-secondary')
            }));
            const oldPrefOk = oldPrefState.state.palette === 'candy' && oldPrefState.state.mode === 'dark' && !oldPrefState.hasPrimaryAttr && !oldPrefState.hasSecondaryAttr && oldPrefState.state.font === 'system' && oldPrefState.state.radius === '0' && fontRequests.length === 0;
            if (!oldPrefOk) localFail = true;
            track(oldPrefOk, 'Backward-compat wk-theme-prefs', 'Old prefs with primary/secondary load safely (ignored), font=system, radius=0 (0 font requests)');

            // 5. Invalid stored font/radius fall back safely with 0 font requests
            fontRequests.length = 0;
            await page.evaluate(() => {
              localStorage.setItem('wk-theme-prefs', JSON.stringify({ palette: 'pop', mode: 'light', font: 'https://evil.test/x.css', radius: '999' }));
            });
            await page.reload({ waitUntil: 'load' });
            const badPrefState = await page.evaluate(() => ({
              font: document.documentElement.getAttribute('data-wk-font'),
              radius: document.documentElement.getAttribute('data-wk-radius'),
              hasLink: Boolean(document.getElementById('wk-font-stylesheet')),
              state: window.Wakuframe.theme.get()
            }));
            const badPrefOk = !badPrefState.font && !badPrefState.radius && !badPrefState.hasLink && badPrefState.state.font === 'system' && badPrefState.state.radius === '0' && fontRequests.length === 0;
            if (!badPrefOk) localFail = true;
            track(badPrefOk, 'Invalid stored prefs fallback', 'Rejects unknown font/radius safely with 0 font requests');

            // 5b. Existing matching font stylesheet link is not duplicated and survives reset()
            fontRequests.length = 0;
            await page.evaluate((url) => {
              window.Wakuframe.theme.reset();
              const existing = document.createElement('link');
              existing.rel = 'stylesheet';
              existing.href = url;
              existing.setAttribute('data-user-font-link', 'true');
              document.head.appendChild(existing);
              window.Wakuframe.theme.set({ font: 'space-grotesk' });
            }, expectedUrl);
            const dedupDuring = await page.evaluate((url) => {
              const allMatching = Array.from(document.querySelectorAll('link[rel~="stylesheet"]')).filter((l) => l.getAttribute('href') === url);
              return {
                injected: Boolean(document.getElementById('wk-font-stylesheet')),
                matchingCount: allMatching.length,
                userStillThere: Boolean(document.querySelector('link[data-user-font-link="true"]'))
              };
            }, expectedUrl);
            await page.evaluate(() => window.Wakuframe.theme.reset());
            const dedupAfterReset = await page.evaluate((url) => {
              const userLink = document.querySelector('link[data-user-font-link="true"]');
              const remaining = userLink && userLink.getAttribute('href') === url;
              if (userLink) userLink.remove();
              return {
                injected: Boolean(document.getElementById('wk-font-stylesheet')),
                userSurvived: Boolean(remaining)
              };
            }, expectedUrl);
            const dedupOk = !dedupDuring.injected && dedupDuring.matchingCount === 1 && dedupDuring.userStillThere && !dedupAfterReset.injected && dedupAfterReset.userSurvived;
            if (!dedupOk) localFail = true;
            track(dedupOk, 'Existing font link not duplicated', 'Does not inject duplicate #wk-font-stylesheet and reset() leaves user link intact');

            // 5c. Subtree --wk-radius-inner recalculates when --wk-radius is overridden locally
            const subtreeRadiusInfo = await page.evaluate(() => {
              window.Wakuframe.theme.reset();
              const card = document.createElement('div');
              card.className = 'wk-card';
              card.setAttribute('style', '--wk-radius: 12px');
              const header = document.createElement('div');
              header.className = 'wk-card-header';
              card.appendChild(header);
              document.body.appendChild(card);
              const headerRadius = getComputedStyle(header).borderTopLeftRadius;
              const innerVar = getComputedStyle(card).getPropertyValue('--wk-radius-inner').trim();
              card.remove();
              return { headerRadius, innerVar };
            });
            const subtreeOk = subtreeRadiusInfo.headerRadius === '10px';
            if (!subtreeOk) localFail = true;
            track(subtreeOk, 'Subtree --wk-radius-inner recalculates', `Card header border-radius = ${subtreeRadiusInfo.headerRadius} (expected 10px, var=${subtreeRadiusInfo.innerVar})`);

            // 5d. Checkbox radius capped at 4px when data-wk-radius="12" (distinct from radio)
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'demo/forms/checkbox-radio/index.html')).href, { waitUntil: 'load' });
            const checkRadInfo = await page.evaluate(() => {
              window.Wakuframe.theme.set({ radius: '12' });
              const cb = document.querySelector('.wk-checkbox');
              const rd = document.querySelector('.wk-radio');
              return {
                checkboxRadius: cb ? getComputedStyle(cb).borderTopLeftRadius : 'missing',
                radioRadius: rd ? getComputedStyle(rd).borderTopLeftRadius : 'missing'
              };
            });
            const checkRadOk = checkRadInfo.checkboxRadius === '4px' && (checkRadInfo.radioRadius === '50%' || parseFloat(checkRadInfo.radioRadius) >= 10);
            if (!checkRadOk) localFail = true;
            track(checkRadOk, 'Checkbox radius capped at 12px', `checkbox=${checkRadInfo.checkboxRadius}, radio=${checkRadInfo.radioRadius}`);
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });

            // 6. Overflow check at 375px & 1280px with 12px radius + space-grotesk / jetbrains-mono in LTR & RTL
            for (const presetFont of ['space-grotesk', 'jetbrains-mono']) {
              for (const dir of ['ltr', 'rtl']) {
                for (const w of [375, 1280]) {
                  await page.setViewportSize({ width: w, height: 812 });
                  await page.evaluate(({ f, d }) => {
                    document.documentElement.setAttribute('dir', d);
                    window.Wakuframe.theme.set({ font: f, radius: '12' });
                  }, { f: presetFont, d: dir });
                  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
                  if (overflow) localFail = true;
                  track(!overflow, `Font/radius overflow (${presetFont} ${dir} @ ${w}px)`, '0 horizontal overflow at 12px radius');
                }
              }
            }
          } catch (err) {
            localFail = true;
            track(false, 'v0.7.0 font & radius suite', `Exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
          } finally {
            await context.close();
          }
        }

        {
          const context = await browser.newContext({
            viewport: { width: 375, height: 812 },
            hasTouch: true,
            reducedMotion: 'reduce',
            ...(engineName !== 'firefox' ? { isMobile: true } : {})
          });
          if (opts.trace) await context.tracing.start({ screenshots: true, snapshots: true });
          let localFail = false;
          try {
            const page = await context.newPage();
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });

            const toggleBox = await page.locator('[data-wk-site-menu-toggle]').boundingBox();
            const targetOk = Boolean(toggleBox && toggleBox.width >= 44 && toggleBox.height >= 44);
            if (!targetOk) localFail = true;
            track(
              targetOk,
              'Mobile menu target',
              `Menu toggle size = ${toggleBox ? `${toggleBox.width.toFixed(1)}x${toggleBox.height.toFixed(1)}` : 'missing'}`
            );

            await page.locator('[data-wk-site-menu-toggle]').tap();
            const isOpen = await page.evaluate(() => Boolean(document.getElementById('wk-site-nav')?.classList.contains('wk-site-nav--open')));
            if (!isOpen) localFail = true;
            track(isOpen, 'Mobile drawer', 'Opens on tap');

            await page.locator('[data-wk-site-menu-close]').tap();
            const isClosed = await page.evaluate(() => !document.getElementById('wk-site-nav')?.classList.contains('wk-site-nav--open'));
            if (!isClosed) localFail = true;
            track(isClosed, 'Mobile drawer', 'Closes on close button tap');
          } catch (err) {
            localFail = true;
            track(false, 'Mobile drawer', `Exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
          } finally {
            if (opts.trace) {
              if (localFail) {
                fs.mkdirSync(TRACES_DIR, { recursive: true });
                await context.tracing.stop({ path: path.join(TRACES_DIR, `site-${engineName}-mobile-drawer.zip`) });
              } else {
                await context.tracing.stop();
              }
            }
            await context.close();
          }
        }
      }

      const runDocsInteractive = opts.scope !== 'demo' && (!opts.pages || [
        'docs/index.html',
        'docs/tokens-theming/index.html'
      ].some((p) => opts.pages.has(p)));

      if (runDocsInteractive) {
        {
          const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
          if (opts.trace) await context.tracing.start({ screenshots: true, snapshots: true });
          let localFail = false;
          try {
            const page = await context.newPage();
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'docs/index.html')).href, { waitUntil: 'load' });

            await page.fill('#wk-doc-search-input', 'modal');
            const searchState = await page.evaluate(() => {
              const results = document.getElementById('wk-doc-search-results');
              const links = Array.from(document.querySelectorAll('.wk-doc-search-link')).map((a) => ({
                text: a.textContent || '',
                href: a.getAttribute('href') || ''
              }));
              return {
                visible: Boolean(results && !results.hidden),
                count: links.length,
                hasFeedbackMatch: links.some((l) => l.href.includes('components-feedback/index.html'))
              };
            });
            const searchOk = searchState.visible && searchState.count > 0 && searchState.hasFeedbackMatch;
            if (!searchOk) localFail = true;
            track(searchOk, 'Docs search', 'Client-side search filters docs and resolves relative URLs');

            await page.fill('#wk-doc-search-input', 'zzzz-no-such-doc-term');
            const emptyText = await page.locator('.wk-doc-search-empty').textContent();
            const emptyOk = Boolean(emptyText && emptyText.includes('No documentation pages matched'));
            if (!emptyOk) localFail = true;
            track(emptyOk, 'Docs search empty', 'Shows empty state message for unmatched query');

            await page.press('#wk-doc-search-input', 'Escape');
            const searchHidden = await page.evaluate(() => Boolean(document.getElementById('wk-doc-search-results')?.hidden));
            if (!searchHidden) localFail = true;
            track(searchHidden, 'Docs search Escape', 'Closes results panel on Escape');

            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'demo/feedback/dropdown/index.html')).href, { waitUntil: 'load' });
            await page.click('[data-wk-preview-stage] [data-wk-dropdown-toggle]');
            const dropdownOpen = await page.evaluate(() => {
              const dd = document.querySelector('[data-wk-preview-stage] [data-wk-dropdown]');
              const toggle = document.querySelector('[data-wk-preview-stage] [data-wk-dropdown-toggle]');
              return Boolean(dd && dd.classList.contains('wk-dropdown--open') && toggle?.getAttribute('aria-expanded') === 'true');
            });
            if (!dropdownOpen) localFail = true;
            track(dropdownOpen, 'Demo preview dropdown', 'Live dropdown preview opens interactively');

            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'demo/navigation/tabs/index.html')).href, { waitUntil: 'load' });
            await page.click('#wk-demo-tab-audit');
            const docTab2Open = await page.evaluate(() => {
              const btn = document.getElementById('wk-demo-tab-audit');
              const panel = document.getElementById('wk-demo-panel-audit');
              return btn?.getAttribute('aria-selected') === 'true' && Boolean(panel && !panel.hidden);
            });
            if (!docTab2Open) localFail = true;
            track(docTab2Open, 'Demo preview tabs', 'Live tabs preview switches panels interactively');

            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'demo/feedback/modal/index.html')).href, { waitUntil: 'load' });
            await page.click('[data-wk-modal-open="wk-demo-modal-standard"]');
            const modalOpen = await page.evaluate(() => Boolean(document.getElementById('wk-demo-modal-standard')?.classList.contains('wk-modal--open')));
            if (!modalOpen) localFail = true;
            track(modalOpen, 'Demo preview modal', 'Live modal preview opens interactively');
            await page.keyboard.press('Escape');
            const modalClosed = await page.evaluate(() => !document.getElementById('wk-demo-modal-standard')?.classList.contains('wk-modal--open'));
            if (!modalClosed) localFail = true;
            track(modalClosed, 'Demo preview modal', 'Closes on Escape');

            await page.click('.wk-copy-btn');
            const copyLabel = await page.locator('.wk-copy-btn [data-wk-copy-label]').first().textContent();
            const docCopyOk = copyLabel === 'Copied';
            if (!docCopyOk) localFail = true;
            track(docCopyOk, 'Demo preview copy', `Copy button updates label to "${copyLabel}"`);

            // Demo filter + preview-only LTR/RTL toggle + prev/next navigation
            await page.fill('[data-wk-demo-filter]', 'button');
            const filterResult = await page.evaluate(() => {
              const visible = Array.from(document.querySelectorAll('[data-wk-demo-menu-item]')).filter((el) => !el.hidden);
              return visible.map((el) => el.textContent.trim());
            });
            const filterOk = filterResult.some((t) => t === 'Button') && filterResult.length < 10;
            if (!filterOk) localFail = true;
            track(filterOk, 'Demo menu filter', `Filtering "button" narrowed menu to ${filterResult.length} items`);
            await page.press('[data-wk-demo-filter]', 'Escape');

            await page.click('[data-wk-preview-dir="rtl"]');
            const dirState = await page.evaluate(() => ({
              stageDir: document.querySelector('[data-wk-preview-stage]')?.getAttribute('dir'),
              htmlDir: document.documentElement.getAttribute('dir') || ''
            }));
            const dirOk = dirState.stageDir === 'rtl' && dirState.htmlDir !== 'rtl';
            if (!dirOk) localFail = true;
            track(dirOk, 'Demo preview RTL toggle', 'Scopes dir="rtl" to preview stage only without modifying <html>');

            const hasPrevNext = await page.evaluate(() => Boolean(document.querySelector('a[rel="prev"]') && document.querySelector('a[rel="next"]')));
            if (!hasPrevNext) localFail = true;
            track(hasPrevNext, 'Demo prev/next links', 'Both rel=prev and rel=next links present');

            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'docs/tokens-theming/index.html')).href, { waitUntil: 'load' });
            await page.click('[data-wk-theme-pick="dark"]');
            const docDarkOk = (await page.evaluate(() => document.documentElement.getAttribute('data-wk-theme'))) === 'dark';
            await page.click('[data-wk-theme-pick="mint"]');
            const docMintOk = (await page.evaluate(() => document.documentElement.getAttribute('data-wk-theme'))) === 'mint';
            await page.click('[data-wk-theme-pick="default"]');
            const docDefOk = (await page.evaluate(() => document.documentElement.getAttribute('data-wk-theme'))) === 'default';
            const docThemeOk = docDarkOk && docMintOk && docDefOk;
            if (!docThemeOk) localFail = true;
            track(docThemeOk, 'Legacy theme switcher preview', 'Live legacy theme switcher toggles default, dark, and mint on docs/tokens-theming');

            for (const colorPageRel of ['docs/colors/index.html', 'demo/start/colors/index.html']) {
              await page.goto(pathToFileURL(path.join(ROOT_DIR, colorPageRel)).href, { waitUntil: 'load' });
              const swatchCount = await page.evaluate(() => ({
                roles: document.querySelectorAll('.wk-color-swatch[class*="wk-color-swatch--role-"]').length,
                sky: Boolean(document.querySelector('[data-wk-copy-color="var(--wk-sky)"]')),
                navy: Boolean(document.querySelector('[data-wk-copy-color="var(--wk-navy)"]')),
                mist: Boolean(document.querySelector('[data-wk-copy-color="var(--wk-mist)"]')),
                gray100: Boolean(document.querySelector('[data-wk-copy-color="var(--wk-gray-100)"]')),
                gray900: Boolean(document.querySelector('[data-wk-copy-color="var(--wk-gray-900)"]'))
              }));
              const hasAllSwatches = swatchCount.roles === 8 && swatchCount.sky && swatchCount.navy && swatchCount.mist && swatchCount.gray100 && swatchCount.gray900;
              if (!hasAllSwatches) localFail = true;
              track(hasAllSwatches, `Color swatches present (${colorPageRel})`, `roles=${swatchCount.roles}, sky=${swatchCount.sky}, navy=${swatchCount.navy}, mist=${swatchCount.mist}, gray=${swatchCount.gray100}/${swatchCount.gray900}`);

              await page.click('[data-wk-copy-color="var(--wk-sky)"]');
              const clickCopyOk = await page.evaluate(() => (
                document.documentElement.getAttribute('data-wk-last-copied') === 'var(--wk-sky)'
                && document.querySelector('[data-wk-copy-color="var(--wk-sky)"]').getAttribute('data-wk-copied') === 'true'
              ));
              if (!clickCopyOk) localFail = true;
              track(clickCopyOk, `Color swatch click copy (${colorPageRel})`, 'Clicking Sky swatch copies var(--wk-sky)');

              await page.focus('[data-wk-copy-color="var(--wk-mist)"]');
              await page.keyboard.press('Enter');
              const keyCopyOk = await page.evaluate(() => (
                document.documentElement.getAttribute('data-wk-last-copied') === 'var(--wk-mist)'
                && document.querySelector('[data-wk-copy-color="var(--wk-mist)"]').getAttribute('data-wk-copied') === 'true'
              ));
              if (!keyCopyOk) localFail = true;
              track(keyCopyOk, `Color swatch keyboard copy (${colorPageRel})`, 'Pressing Enter on Mist swatch copies var(--wk-mist)');

              const themeBefore = await page.evaluate(() => window.getComputedStyle(document.querySelector('.wk-color-swatch--role-primary')).backgroundColor);
              await page.evaluate(() => document.documentElement.setAttribute('data-wk-palette', 'ocean'));
              const themeAfter = await page.evaluate(() => window.getComputedStyle(document.querySelector('.wk-color-swatch--role-primary')).backgroundColor);
              const liveThemeOk = themeBefore !== themeAfter;
              if (!liveThemeOk) localFail = true;
              track(liveThemeOk, `Color swatch live theme (${colorPageRel})`, `primary swatch updated ${themeBefore} -> ${themeAfter}`);
              await page.evaluate(() => document.documentElement.removeAttribute('data-wk-palette'));
            }
          } catch (err) {
            localFail = true;
            track(false, 'Docs interactive', `Exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
          } finally {
            if (opts.trace) {
              if (localFail) {
                fs.mkdirSync(TRACES_DIR, { recursive: true });
                await context.tracing.stop({ path: path.join(TRACES_DIR, `site-${engineName}-docs-interactive.zip`) });
              } else {
                await context.tracing.stop();
              }
            }
            await context.close();
          }
        }

        {
          const context = await browser.newContext({
            viewport: { width: 375, height: 812 },
            hasTouch: true,
            reducedMotion: 'reduce',
            ...(engineName !== 'firefox' ? { isMobile: true } : {})
          });
          if (opts.trace) await context.tracing.start({ screenshots: true, snapshots: true });
          let localFail = false;
          try {
            const page = await context.newPage();
            await page.goto(pathToFileURL(path.join(ROOT_DIR, 'docs/index.html')).href, { waitUntil: 'load' });

            const docToggleBox = await page.locator('[data-wk-sidebar-toggle]').boundingBox();
            const docToggleOk = Boolean(docToggleBox && docToggleBox.width >= 44 && docToggleBox.height >= 44);
            if (!docToggleOk) localFail = true;
            track(
              docToggleOk,
              'Docs mobile toggle target',
              `Docs drawer toggle size = ${docToggleBox ? `${docToggleBox.width.toFixed(1)}x${docToggleBox.height.toFixed(1)}` : 'missing'}`
            );

            await page.locator('[data-wk-sidebar-toggle]').tap();
            const sidebarOpen = await page.evaluate(() => Boolean(document.getElementById('wk-sidebar')?.classList.contains('wk-sidebar--open')));
            if (!sidebarOpen) localFail = true;
            track(sidebarOpen, 'Docs mobile drawer', 'Opens on tap');

            await page.locator('[data-wk-sidebar-close]').tap();
            const sidebarClosed = await page.evaluate(() => !document.getElementById('wk-sidebar')?.classList.contains('wk-sidebar--open'));
            if (!sidebarClosed) localFail = true;
            track(sidebarClosed, 'Docs mobile drawer', 'Closes on close button tap');
          } catch (err) {
            localFail = true;
            track(false, 'Docs mobile drawer', `Exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
          } finally {
            if (opts.trace) {
              if (localFail) {
                fs.mkdirSync(TRACES_DIR, { recursive: true });
                await context.tracing.stop({ path: path.join(TRACES_DIR, `site-${engineName}-docs-drawer.zip`) });
              } else {
                await context.tracing.stop();
              }
            }
            await context.close();
          }
        }
      }

      // RTL layout verification across key site pages and sampled demo pages at 375 and 1280
      const baseRtlPages = opts.scope === 'demo' ? [] : ['index.html', 'demo/index.html', 'docs/colors/index.html'];
      const demoRtlPages = opts.scope === 'site' ? [] : [...SAMPLED_DEMO_PAGES];
      const rtlPages = [...baseRtlPages, ...demoRtlPages]
        .filter((p) => fs.existsSync(path.join(ROOT_DIR, p)) && (!opts.pages || opts.pages.has(p)));
      if (rtlPages.length > 0) {
        const rtlContext = await browser.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' });
        try {
          const page = await rtlContext.newPage();
          for (const rel of rtlPages) {
            for (const w of [375, 1280]) {
              await page.setViewportSize({ width: w, height: w === 375 ? 812 : 900 });
              await page.goto(pathToFileURL(path.join(ROOT_DIR, rel)).href, { waitUntil: 'load' });
              await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
              await page.waitForTimeout(30);

              const rtlCheck = await page.evaluate(() => {
                const iw = window.innerWidth;
                const sw = document.documentElement.scrollWidth;
                const fab = document.querySelector('[data-wk-theme-panel-fab]');
                const fr = fab ? fab.getBoundingClientRect() : null;
                const fabOk = Boolean(fr && fr.width >= 44 && fr.height >= 44 && fr.right <= iw / 2 + 12 && fr.left >= -1);
                return { overflow: sw > iw + 1, iw, sw, fabOk };
              });

              let extraOk = true;
              if (rel === 'docs/colors/index.html' && w === 375) {
                await page.click('[data-wk-sidebar-toggle]');
                extraOk = await page.evaluate(() => {
                  const sb = document.querySelector('.wk-sidebar.wk-sidebar--open');
                  if (!sb) return false;
                  const r = sb.getBoundingClientRect();
                  return Math.abs(r.right - window.innerWidth) <= 2;
                });
                await page.keyboard.press('Escape');
              } else if (rel === 'demo/index.html' && w === 375) {
                extraOk = await page.evaluate(() => {
                  const g = document.querySelector('.wk-demo-gallery');
                  return Boolean(g && g.scrollWidth > g.clientWidth);
                });
              }

              const ok = !rtlCheck.overflow && rtlCheck.fabOk && extraOk;
              track(ok, 'Site RTL', `${rel} @ ${w}px RTL (overflow=${rtlCheck.overflow}, fabLeft=${rtlCheck.fabOk}, extra=${extraOk})`);
            }
          }
        } finally {
          await rtlContext.close();
        }
      }
    } finally {
      await browser.close();
    }

    const engSummary = {
      engine: engineName,
      passed: passedCount - startPassed,
      failed: failedCount - startFailed,
      durationMs: Math.round(performance.now() - tEng)
    };
    engineSummaries.push(engSummary);
    allReportRows.push(...engineRows);
    writeSiteHtmlReport(
      path.join(REPORTS_DIR, `site-${engineName}.html`),
      `Wakuframe Site QA Report (${engineName})`,
      [engSummary],
      engineRows
    );
  }

  writeSiteHtmlReport(
    path.join(REPORTS_DIR, 'site-report.html'),
    'Wakuframe Site QA Report (Combined)',
    engineSummaries,
    allReportRows
  );

  console.log('\nSite QA Engine Summary:');
  console.log('Engine     | Passed | Failed | Duration');
  console.log('-----------+--------+--------+---------');
  for (const s of engineSummaries) {
    console.log(`${s.engine.padEnd(10)} | ${String(s.passed).padStart(6)} | ${String(s.failed).padStart(6)} | ${`${(s.durationMs / 1000).toFixed(2)}s`.padStart(8)}`);
  }

  const tier1Ms = Math.round(performance.now() - t0);
  console.log(`\nTier 1 duration: ${tier1Ms}ms`);
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  console.log('Running Wakuframe Site QA...');

  if (opts.runTier0) {
    runStaticChecks();
  }

  if (opts.runTier1) {
    await runBrowserChecks(opts);
  }

  console.log(`\nSite QA Summary: ${passedCount} passed, ${failedCount} failed.`);
  if (failedCount > 0) {
    console.error('\nFailures:');
    for (const msg of failures) {
      console.error(`  - ${msg}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`\nSite QA crashed: ${err.message || err}`);
  process.exit(1);
});
