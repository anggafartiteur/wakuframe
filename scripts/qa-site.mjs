import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SCREENSHOTS_DIR = path.join(ROOT_DIR, 'qa', 'site-screenshots');

const SITE_PAGES = [
  'index.html',
  'id/index.html',
  'demo/index.html',
  'id/demo/index.html',
  '404.html'
];

const VIEWPORT_WIDTHS = [320, 375, 768, 1024, 1440];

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

function runStaticChecks() {
  console.log('\n[Site QA 1] Static CSS, HTML, Metadata, Accessibility & Link Audit...');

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
    'assets/site/screenshots/dashboard-1440px.png',
    'assets/site/screenshots/dashboard-375px.png',
    'assets/site/screenshots/list-1440px.png',
    'assets/site/screenshots/form-1440px.png',
    'assets/site/screenshots/login-1440px.png',
    'assets/site/screenshots/404-1440px.png',
    'assets/site/screenshots/showcase-1440px.png',
    'robots.txt',
    'sitemap.xml'
  ]) {
    assert(fs.existsSync(path.join(ROOT_DIR, assetRel)), 'Assets', `${assetRel} exists`);
  }

  // 4. sitemap.xml & robots.txt checks
  const robotsTxt = readUtf8('robots.txt');
  const sitemapXml = readUtf8('sitemap.xml');
  assert(/Sitemap:\s*https:\/\/anggafartiteur\.github\.io\/wakuframe\/sitemap\.xml/i.test(robotsTxt), 'robots.txt', 'Declares Sitemap URL');
  for (const expectedLoc of [
    'https://anggafartiteur.github.io/wakuframe/',
    'https://anggafartiteur.github.io/wakuframe/id/',
    'https://anggafartiteur.github.io/wakuframe/demo/',
    'https://anggafartiteur.github.io/wakuframe/id/demo/'
  ]) {
    assert(sitemapXml.includes(`<loc>${expectedLoc}</loc>`), 'sitemap.xml', `Contains ${expectedLoc}`);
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
    const hasHreflang = ['en', 'id', 'x-default'].every((hl) =>
      new RegExp(`<link\\s+rel="alternate"\\s+hreflang="${hl}"\\s+href="https://[^"]+"`, 'i').test(html)
    );
    assert(hasTitle && hasDesc && hasCanonical && hasOg && hasTwitter && hasHreflang, rel, 'Title, description, canonical, OG, Twitter, and hreflang tags present');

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
        if (attrs.src && !/^https?:\/\//i.test(attrs.src)) {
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
    // Re-check for= after full pass
    const forMatches = [...html.matchAll(/\bfor\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
    const unresolvedFor = forMatches.filter((id) => !ids.has(id));

    assert(dupIds.length === 0, rel, dupIds.length === 0 ? '0 duplicate IDs' : `Duplicate IDs: ${dupIds.join(', ')}`);
    assert(brokenLinks.length === 0, rel, brokenLinks.length === 0 ? 'All relative links & assets resolve' : `Broken: ${brokenLinks.join(', ')}`);
    assert(unresolvedAnchors.length === 0 && unresolvedFor.length === 0, rel, 'All #anchor and label[for] targets exist');
    assert(badIcons.length === 0, rel, 'All #wk-icon-* refs valid');
    assert(missingAlt.length === 0, rel, 'All <img> elements have non-empty alt');
  }
}

async function runBrowserChecks() {
  console.log('\n[Site QA 2] Playwright Chromium Multi-Viewport Render & Interactive Checks...');
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  try {
    for (const rel of SITE_PAGES) {
      const pageUrl = pathToFileURL(path.join(ROOT_DIR, rel)).href;
      const slug = rel.replace(/\.html$/i, '').replace(/[\\/]+/g, '-');

      for (const width of VIEWPORT_WIDTHS) {
        const height = width < 768 ? 812 : 900;
        const context = await browser.newContext({ viewport: { width, height } });
        try {
          const page = await context.newPage();
          const consoleErrors = [];
          const pageErrors = [];

          page.on('console', (msg) => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
          });
          page.on('pageerror', (err) => {
            pageErrors.push(err.message || String(err));
          });

          await page.goto(pageUrl, { waitUntil: 'load' });
          await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));

          const audit = await page.evaluate(() => {
            const innerWidth = window.innerWidth;
            const scrollWidth = document.documentElement.scrollWidth;
            const hasOverflow = scrollWidth > innerWidth;

            // Check header items overlap
            const headerInner = document.querySelector('.wk-site-header-inner');
            const headerOverlaps = [];
            if (headerInner) {
              const items = Array.from(headerInner.children).filter((el) => {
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

            // Check images loaded (ignore loading="lazy" below fold unless eager; force check naturalWidth on non-lazy or eager)
            const brokenImgs = Array.from(document.querySelectorAll('img'))
              .filter((img) => img.getAttribute('loading') !== 'lazy' && (!img.complete || img.naturalWidth === 0))
              .map((img) => img.getAttribute('src'));

            return { innerWidth, scrollWidth, hasOverflow, headerOverlaps, brokenImgs };
          });

          await page.screenshot({
            path: path.join(SCREENSHOTS_DIR, `${slug}-${width}px.png`),
            fullPage: false
          });

          const defects = [];
          if (consoleErrors.length) defects.push(`console errors: ${consoleErrors.join('; ')}`);
          if (pageErrors.length) defects.push(`page errors: ${pageErrors.join('; ')}`);
          if (audit.hasOverflow) defects.push(`horizontal overflow (${audit.scrollWidth} > ${audit.innerWidth})`);
          if (audit.headerOverlaps.length) defects.push(audit.headerOverlaps.join('; '));
          if (audit.brokenImgs.length) defects.push(`broken images: ${audit.brokenImgs.join(', ')}`);

          assert(
            defects.length === 0,
            'Render',
            defects.length === 0 ? `${rel} @ ${width}px (0 overflow, 0 errors)` : `${rel} @ ${width}px: ${defects.join(' | ')}`
          );
        } finally {
          await context.close();
        }
      }
    }

    // Interactive behavior checks on index.html
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      try {
        const page = await context.newPage();
        await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });

        await page.click('[data-wk-theme-pick="dark"]');
        const darkState = await page.evaluate(() => ({
          attr: document.documentElement.getAttribute('data-wk-theme'),
          href: document.getElementById('wk-site-theme-css')?.getAttribute('href') || ''
        }));
        assert(
          darkState.attr === 'dark' && darkState.href.endsWith('dist/themes/dark.min.css'),
          'Theme switcher',
          'Switches to dark theme dynamically'
        );

        await page.click('[data-wk-theme-pick="mint"]');
        const mintState = await page.evaluate(() => ({
          attr: document.documentElement.getAttribute('data-wk-theme'),
          href: document.getElementById('wk-site-theme-css')?.getAttribute('href') || ''
        }));
        assert(
          mintState.attr === 'mint' && mintState.href.endsWith('dist/themes/mint.min.css'),
          'Theme switcher',
          'Switches to mint theme dynamically'
        );

        await page.click('[data-wk-theme-pick="default"]');
        const defaultAttr = await page.evaluate(() => document.documentElement.getAttribute('data-wk-theme'));
        assert(defaultAttr === 'default', 'Theme switcher', 'Switches back to default theme');

        // Copy button state check
        await page.click('.wk-copy-btn');
        const copyLabel = await page.locator('.wk-copy-btn [data-wk-copy-label]').first().textContent();
        assert(copyLabel === 'Copied', 'Copy button', `Copy button updates label to "${copyLabel}"`);

        // Tabs check
        await page.click('#tab-btn-2');
        const tab2Active = await page.evaluate(() => {
          const btn = document.getElementById('tab-btn-2');
          const panel = document.getElementById('tab-panel-2');
          return btn?.getAttribute('aria-selected') === 'true' && panel && !panel.hidden;
        });
        assert(tab2Active, 'Live tabs', 'Landing page .wk-tabs switches panels interactively');
      } finally {
        await context.close();
      }
    }

    // Mobile drawer check @ 375px
    {
      const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
      try {
        const page = await context.newPage();
        await page.goto(pathToFileURL(path.join(ROOT_DIR, 'index.html')).href, { waitUntil: 'load' });

        const toggleBox = await page.locator('[data-wk-site-menu-toggle]').boundingBox();
        assert(
          Boolean(toggleBox && toggleBox.width >= 44 && toggleBox.height >= 44),
          'Mobile menu target',
          `Menu toggle size = ${toggleBox ? `${toggleBox.width.toFixed(1)}x${toggleBox.height.toFixed(1)}` : 'missing'}`
        );

        await page.locator('[data-wk-site-menu-toggle]').tap();
        const isOpen = await page.evaluate(() => document.getElementById('wk-site-nav')?.classList.contains('wk-site-nav--open'));
        assert(Boolean(isOpen), 'Mobile drawer', 'Opens on tap');

        await page.locator('[data-wk-site-menu-close]').tap();
        const isClosed = await page.evaluate(() => !document.getElementById('wk-site-nav')?.classList.contains('wk-site-nav--open'));
        assert(Boolean(isClosed), 'Mobile drawer', 'Closes on close button tap');
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
}

async function main() {
  console.log('Running Wakuframe Site QA...');
  runStaticChecks();
  await runBrowserChecks();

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
