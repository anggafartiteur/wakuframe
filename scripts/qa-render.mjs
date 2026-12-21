import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PAGES_DIR = path.join(ROOT_DIR, 'pages');
const SCREENSHOTS_DIR = path.join(ROOT_DIR, 'qa', 'screenshots');
const TRACES_DIR = path.join(ROOT_DIR, 'qa', 'traces');
const REPORTS_DIR = path.join(ROOT_DIR, 'qa', 'reports');

const PAGES = [
  'showcase.html',
  'dashboard.html',
  'list.html',
  'form.html',
  'login.html',
  '404.html'
];

const VIEWPORT_WIDTHS = [320, 375, 414, 768, 1024, 1440];
const ENGINE_MAP = { chromium, firefox, webkit };

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseCliArgs(argv) {
  let engines = null;
  let allBrowsers = false;
  let widths = null;
  let pages = null;
  let trace = false;

  for (const arg of argv) {
    if (arg === '--all-browsers') {
      allBrowsers = true;
    } else if (arg === '--trace') {
      trace = true;
    } else if (arg.startsWith('--engines=')) {
      const raw = arg.slice('--engines='.length).trim();
      const list = raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (list.length === 0) {
        throw new Error(`Invalid --engines value: "${raw}"`);
      }
      for (const name of list) {
        if (!Object.prototype.hasOwnProperty.call(ENGINE_MAP, name)) {
          throw new Error(`Unsupported engine "${name}". Use chromium, firefox, or webkit.`);
        }
      }
      engines = [...new Set(list)];
    } else if (arg.startsWith('--widths=')) {
      const raw = arg.slice('--widths='.length).trim();
      const parsed = raw.split(',').map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n > 0);
      if (parsed.length === 0) {
        throw new Error(`Invalid --widths value: "${raw}"`);
      }
      widths = parsed;
    } else if (arg.startsWith('--pages=')) {
      const raw = arg.slice('--pages='.length).trim();
      const list = raw.split(',').map((s) => s.trim()).filter(Boolean);
      if (list.length === 0) {
        throw new Error(`Invalid --pages value: "${raw}"`);
      }
      for (const p of list) {
        if (!PAGES.includes(p)) {
          throw new Error(`Unknown kit page "${p}". Available: ${PAGES.join(', ')}`);
        }
      }
      pages = list;
    }
  }

  return { engines, allBrowsers, widths, pages, trace };
}

function getScreenshotPath(browserName, pageFile, width) {
  const pageBase = pageFile.replace(/\.html$/i, '');
  return path.join(SCREENSHOTS_DIR, browserName, `${pageBase}-${width}px.png`);
}

function writeHtmlReport(reportPath, title, engineSummaries, results) {
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  const summaryRows = engineSummaries
    .map(
      (s) => `<tr><td>${escapeHtml(s.engine)}</td><td>${s.passed}</td><td>${s.failed}</td><td>${(s.durationMs / 1000).toFixed(2)}s</td></tr>`
    )
    .join('\n');
  const detailRows = results
    .map((r) => {
      const ok = r.defects.length === 0;
      const status = ok ? 'PASS' : 'FAIL';
      const note = ok ? 'OK' : r.defects.join('; ');
      const shotLink = r.screenshot ? `<a href="../../${escapeHtml(r.screenshot)}">${escapeHtml(r.screenshot)}</a>` : '-';
      const traceLink = r.trace ? `<a href="../../${escapeHtml(r.trace)}">trace.zip</a>` : '-';
      return `<tr><td>${escapeHtml(r.browser)}</td><td>${escapeHtml(r.page)}</td><td>${r.width}px</td><td><strong>${status}</strong></td><td>${shotLink}</td><td>${traceLink}</td><td>${escapeHtml(note)}</td></tr>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; line-height: 1.5; }
    table { border-collapse: collapse; width: 100%; margin: 16px 0; }
    th, td { border: 1px solid #222; padding: 8px 10px; text-align: left; vertical-align: top; }
    th { background: #eee; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <h2>Engine Summary</h2>
  <table>
    <thead><tr><th>Engine</th><th>Passed</th><th>Failed</th><th>Duration</th></tr></thead>
    <tbody>${summaryRows}</tbody>
  </table>
  <h2>Check Results (${results.length} total)</h2>
  <table>
    <thead><tr><th>Engine</th><th>Page / Suite</th><th>Width</th><th>Status</th><th>Screenshot</th><th>Trace</th><th>Details</th></tr></thead>
    <tbody>${detailRows}</tbody>
  </table>
</body>
</html>
`;
  fs.writeFileSync(reportPath, html, 'utf8');
}

function printEngineSummaryTable(engineSummaries) {
  console.log('\nRender QA Engine Summary:');
  console.log('Engine     | Passed | Failed | Duration');
  console.log('-----------+--------+--------+---------');
  for (const s of engineSummaries) {
    const eng = s.engine.padEnd(10);
    const p = String(s.passed).padStart(6);
    const f = String(s.failed).padStart(6);
    const d = `${(s.durationMs / 1000).toFixed(2)}s`.padStart(8);
    console.log(`${eng} | ${p} | ${f} | ${d}`);
  }
}

async function auditPageAtViewport(browser, browserName, pageFile, width, traceEnabled) {
  const height = width < 768 ? 812 : 900;
  const pageAbs = path.join(PAGES_DIR, pageFile);
  const pageUrl = pathToFileURL(pageAbs).href;
  const screenshotPath = getScreenshotPath(browserName, pageFile, width);
  const pageBase = pageFile.replace(/\.html$/i, '');
  const tracePath = path.join(TRACES_DIR, `render-${browserName}-${pageBase}-${width}px.zip`);
  fs.mkdirSync(path.dirname(screenshotPath), { recursive: true });

  const defects = [];
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: 'reduce'
  });

  if (traceEnabled) {
    await context.tracing.start({ screenshots: true, snapshots: true });
  }

  let savedTrace = null;
  try {
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message || String(err));
    });
    page.on('requestfailed', (req) => {
      failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        failedRequests.push(`HTTP ${res.status()} ${res.url()}`);
      }
    });

    await page.goto(pageUrl, { waitUntil: 'load' });
    await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));

    const domChecks = await page.evaluate(() => {
      const innerWidth = window.innerWidth;
      const scrollWidth = document.documentElement.scrollWidth;
      const docOverflow = scrollWidth > innerWidth;

      const overflowElements = [];
      const containerSelector = '.wk-topbar, .wk-page-header, .wk-content, .wk-footer, .wk-auth-card, .wk-bottom-nav';
      const containers = Array.from(document.querySelectorAll(containerSelector));
      const seen = new Set();

      function describeElement(el) {
        const tag = el.tagName.toLowerCase();
        const idPart = el.id ? `#${el.id}` : '';
        const classes = typeof el.className === 'string'
          ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).map((c) => `.${c}`).join('')
          : '';
        return `${tag}${idPart}${classes}`;
      }

      function inspectElement(el) {
        if (!el || seen.has(el)) return;
        seen.add(el);

        if (el.closest('.wk-sidebar')) return;
        const tableWrap = el.closest('.wk-table-wrap');
        if (tableWrap && el !== tableWrap) return;
        const preWrap = el.closest('pre');
        if (preWrap && el !== preWrap) return;
        if (el.classList.contains('wk-sr-only') || el.closest('.wk-icon-sprite')) return;

        const style = window.getComputedStyle(el);
        if (
          style.display === 'none' ||
          style.visibility === 'hidden' ||
          parseFloat(style.opacity) === 0
        ) {
          return;
        }

        if (el.getClientRects().length === 0) return;

        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        if (rect.right > innerWidth + 1 || rect.left < -1) {
          overflowElements.push(
            `${describeElement(el)} (left=${Math.round(rect.left)}, right=${Math.round(rect.right)}, vw=${innerWidth})`
          );
        }
      }

      for (const container of containers) {
        inspectElement(container);
        const descendants = container.querySelectorAll('*');
        for (const el of descendants) {
          inspectElement(el);
        }
      }

      let topbarOverlap = null;
      const topbarLeft = document.querySelector('.wk-topbar-left');
      const topbarActions = document.querySelector('.wk-topbar-actions');
      if (topbarLeft && topbarActions) {
        const leftRect = topbarLeft.getBoundingClientRect();
        const actionsRect = topbarActions.getBoundingClientRect();
        if (leftRect.width > 0 && actionsRect.width > 0 && leftRect.right > actionsRect.left + 1) {
          topbarOverlap = {
            leftRight: Math.round(leftRect.right),
            actionsLeft: Math.round(actionsRect.left)
          };
        }
      }

      let themePanelIssue = null;
      const fab = document.querySelector('[data-wk-theme-panel-fab]');
      if (!fab) {
        themePanelIssue = 'missing [data-wk-theme-panel-fab]';
      } else {
        const fr = fab.getBoundingClientRect();
        const fs = window.getComputedStyle(fab);
        if (fs.display === 'none' || fr.width < 44 || fr.height < 44) {
          themePanelIssue = `theme panel FAB size invalid (${Math.round(fr.width)}x${Math.round(fr.height)})`;
        } else if (fr.left < -1 || fr.right > innerWidth + 1) {
          themePanelIssue = `theme panel FAB overflows viewport (${Math.round(fr.left)}..${Math.round(fr.right)} vs ${innerWidth})`;
        } else {
          for (const sel of ['.wk-bottom-nav', '[data-wk-sidebar-toggle]']) {
            const el = document.querySelector(sel);
            if (!el) continue;
            const es = window.getComputedStyle(el);
            if (es.display === 'none' || es.visibility === 'hidden') continue;
            const er = el.getBoundingClientRect();
            if (er.width === 0 || er.height === 0) continue;
            const overlaps = !(fr.right <= er.left + 1 || er.right <= fr.left + 1 || fr.bottom <= er.top + 1 || er.bottom <= fr.top + 1);
            if (overlaps) {
              themePanelIssue = `theme panel FAB (${Math.round(fr.top)}..${Math.round(fr.bottom)}) overlaps ${sel} (${Math.round(er.top)}..${Math.round(er.bottom)})`;
              break;
            }
          }
        }
      }

      return {
        innerWidth,
        scrollWidth,
        docOverflow,
        overflowElements: overflowElements.slice(0, 8),
        overflowCount: overflowElements.length,
        topbarOverlap,
        themePanelIssue
      };
    });

    await page.screenshot({ path: screenshotPath, fullPage: true, animations: 'disabled' });

    if (consoleErrors.length > 0) {
      defects.push(`console error(s): ${consoleErrors.join(' | ')}`);
    }
    if (pageErrors.length > 0) {
      defects.push(`pageerror(s): ${pageErrors.join(' | ')}`);
    }
    if (failedRequests.length > 0) {
      defects.push(`failed request(s): ${failedRequests.join(' | ')}`);
    }
    if (domChecks.docOverflow) {
      defects.push(`document horizontal overflow: scrollWidth=${domChecks.scrollWidth} > innerWidth=${domChecks.innerWidth}`);
    }
    if (domChecks.overflowCount > 0) {
      const more = domChecks.overflowCount > domChecks.overflowElements.length
        ? ` (+${domChecks.overflowCount - domChecks.overflowElements.length} more)`
        : '';
      defects.push(`element overflow/clipping: ${domChecks.overflowElements.join(', ')}${more}`);
    }
    if (domChecks.topbarOverlap) {
      defects.push(
        `topbar overlap: .wk-topbar-left right (${domChecks.topbarOverlap.leftRight}) > .wk-topbar-actions left (${domChecks.topbarOverlap.actionsLeft})`
      );
    }
    if (domChecks.themePanelIssue) {
      defects.push(domChecks.themePanelIssue);
    }
  } finally {
    if (traceEnabled) {
      if (defects.length > 0) {
        fs.mkdirSync(TRACES_DIR, { recursive: true });
        await context.tracing.stop({ path: tracePath });
        savedTrace = path.relative(ROOT_DIR, tracePath).replace(/\\/g, '/');
      } else {
        await context.tracing.stop();
      }
    }
    await context.close();
  }

  return {
    browser: browserName,
    page: pageFile,
    width,
    height,
    screenshot: path.relative(ROOT_DIR, screenshotPath).replace(/\\/g, '/'),
    trace: savedTrace,
    defects
  };
}

async function runTouchTests(browser, browserName, silent, traceEnabled, targetPages) {
  const touchResults = [];

  async function measureTargets(page, squareSelectors, heightSelectors) {
    return page.evaluate(({ squareSelectors, heightSelectors }) => {
      const issues = [];
      function desc(el) {
        const tag = el.tagName.toLowerCase();
        const cls = typeof el.className === 'string'
          ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).map((c) => `.${c}`).join('')
          : '';
        return `${tag}${cls}`;
      }
      function isVisible(el) {
        const s = window.getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden') return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      }

      for (const sel of squareSelectors) {
        for (const el of document.querySelectorAll(sel)) {
          if (!isVisible(el)) continue;
          const r = el.getBoundingClientRect();
          if (r.width < 43.5 || r.height < 43.5) {
            issues.push(`${sel} (${desc(el)})=${Math.round(r.width)}x${Math.round(r.height)}px < 44x44px`);
          }
        }
      }
      for (const sel of heightSelectors) {
        for (const el of document.querySelectorAll(sel)) {
          if (!isVisible(el)) continue;
          const r = el.getBoundingClientRect();
          if (r.height < 43.5) {
            issues.push(`${sel} (${desc(el)}) height=${Math.round(r.height)}px < 44px`);
          }
        }
      }
      return issues;
    }, { squareSelectors, heightSelectors });
  }

  async function checkInputFontSizes(page) {
    return page.evaluate(() => {
      const issues = [];
      const sels = ['.wk-input', '.wk-select', '.wk-textarea', '.wk-topbar-search-input'];
      for (const sel of sels) {
        for (const el of document.querySelectorAll(sel)) {
          const s = window.getComputedStyle(el);
          if (s.display === 'none') continue;
          const fs = parseFloat(s.fontSize);
          if (Number.isNaN(fs) || fs < 16) {
            issues.push(`${sel} computed font-size=${s.fontSize} < 16px`);
          }
        }
      }
      return issues;
    });
  }

  function touchContextOptions() {
    return {
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      reducedMotion: 'reduce',
      // Firefox throws "options.isMobile is not supported in Firefox"
      ...(browserName !== 'firefox' ? { isMobile: true } : {})
    };
  }

  function attachFailureListeners(page, errors, failedRequests) {
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message || String(e)));
    page.on('requestfailed', (req) => failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`));
    page.on('response', (res) => { if (res.status() >= 400) failedRequests.push(`HTTP ${res.status()} ${res.url()}`); });
  }

  // 1. showcase.html @ 375px touch
  if (!targetPages || targetPages.includes('showcase.html')) {
    const defects = [];
    const context = await browser.newContext(touchContextOptions());
    const tracePath = path.join(TRACES_DIR, `render-${browserName}-touch-showcase.zip`);
    const shotPath = path.join(SCREENSHOTS_DIR, browserName, 'touch-showcase-375px.png');
    if (traceEnabled) await context.tracing.start({ screenshots: true, snapshots: true });

    let savedTrace = null;
    let savedShot = null;
    try {
      const page = await context.newPage();
      const errors = [];
      const failedRequests = [];
      attachFailureListeners(page, errors, failedRequests);

      await page.goto(pathToFileURL(path.join(PAGES_DIR, 'showcase.html')).href, { waitUntil: 'load' });
      await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));

      // Sidebar drawer: open via tap, measure drawer touch targets, close via backdrop
      const toggle = page.locator('[data-wk-sidebar-toggle]');
      await page.locator('[data-wk-sidebar-toggle]').tap({ timeout: 5000 });
      const afterOpen = await page.evaluate(() => ({
        sidebarOpen: document.querySelector('.wk-sidebar')?.classList.contains('wk-sidebar--open'),
        bodyLocked: document.body.classList.contains('wk-body-locked')
      }));
      if (!afterOpen.sidebarOpen || !afterOpen.bodyLocked) {
        defects.push('Sidebar tap open failed');
      }

      const drawerTargets = await measureTargets(page, ['.wk-sidebar-close'], ['.wk-sidebar .wk-nav-link']);
      defects.push(...drawerTargets);

      await page.locator('.wk-sidebar-backdrop').tap({ position: { x: 340, y: 400 }, timeout: 5000 });
      const afterBackdrop = await page.evaluate(() => ({
        sidebarOpen: document.querySelector('.wk-sidebar')?.classList.contains('wk-sidebar--open'),
        bodyLocked: document.body.classList.contains('wk-body-locked')
      }));
      if (afterBackdrop.sidebarOpen || afterBackdrop.bodyLocked) {
        defects.push('Sidebar backdrop tap close failed');
      }

      // Reopen, Escape closes & restores focus to toggle
      await toggle.tap({ timeout: 5000 });
      await page.keyboard.press('Escape');
      const afterEsc = await page.evaluate(() => ({
        sidebarOpen: document.querySelector('.wk-sidebar')?.classList.contains('wk-sidebar--open'),
        bodyLocked: document.body.classList.contains('wk-body-locked'),
        focusedToggle: document.activeElement?.hasAttribute('data-wk-sidebar-toggle')
      }));
      if (afterEsc.sidebarOpen || afterEsc.bodyLocked || !afterEsc.focusedToggle) {
        defects.push('Sidebar Escape close or focus restore failed');
      }

      // Reopen, tap .wk-nav-link closes drawer cleanly
      await toggle.tap({ timeout: 5000 });
      await page.evaluate(() => {
        const firstLink = document.querySelector('.wk-sidebar .wk-nav-link');
        if (firstLink) {
          firstLink.addEventListener('click', (e) => e.preventDefault(), { once: true });
        }
      });
      await page.locator('.wk-sidebar .wk-nav-link').first().tap({ timeout: 5000 });
      const afterNavLink = await page.evaluate(() => ({
        sidebarOpen: document.querySelector('.wk-sidebar')?.classList.contains('wk-sidebar--open'),
        bodyLocked: document.body.classList.contains('wk-body-locked')
      }));
      if (afterNavLink.sidebarOpen || afterNavLink.bodyLocked) {
        defects.push('Sidebar .wk-nav-link tap close failed');
      }

      // Dropdown tap open & outside tap close (moved to structured demo page in v0.6.2)
      await page.goto(pathToFileURL(path.join(ROOT_DIR, 'demo/feedback/dropdown/index.html')).href, { waitUntil: 'load' });
      const ddToggle = page.locator('[data-wk-preview-stage] [data-wk-dropdown-toggle]').first();
      await ddToggle.tap({ timeout: 5000 });
      const ddOpen = await page.evaluate(() =>
        document.querySelector('[data-wk-preview-stage] .wk-dropdown')?.classList.contains('wk-dropdown--open')
      );
      if (!ddOpen) {
        defects.push('Dropdown tap open failed');
      }
      const ddTargets = await measureTargets(page, [], ['[data-wk-preview-stage] .wk-dropdown--open .wk-dropdown-item']);
      defects.push(...ddTargets);

      await page.locator('h1').tap({ timeout: 5000 });
      const ddClosed = await page.evaluate(() =>
        !document.querySelector('[data-wk-preview-stage] .wk-dropdown')?.classList.contains('wk-dropdown--open')
      );
      if (!ddClosed) {
        defects.push('Dropdown outside tap close failed');
        await page.keyboard.press('Escape');
      }

      // Tabs tap second tab
      await page.goto(pathToFileURL(path.join(ROOT_DIR, 'demo/navigation/tabs/index.html')).href, { waitUntil: 'load' });
      const secondTab = page.locator('[data-wk-preview-stage] [role="tab"]').nth(1);
      await secondTab.tap({ timeout: 5000 });
      const tabOk = await page.evaluate(() => {
        const t = document.querySelectorAll('[data-wk-preview-stage] [role="tab"]')[1];
        const p = document.getElementById('wk-demo-panel-audit');
        return t?.getAttribute('aria-selected') === 'true' && p && !p.hidden && p.getBoundingClientRect().height > 0;
      });
      if (!tabOk) {
        defects.push('Tabs second tab tap activation failed');
      }

      // Modal tap open & close with focus restore
      await page.goto(pathToFileURL(path.join(ROOT_DIR, 'demo/feedback/modal/index.html')).href, { waitUntil: 'load' });
      const modalOpener = page.locator('[data-wk-modal-open="wk-demo-modal-standard"]');
      await modalOpener.tap();
      const modalOpen = await page.evaluate(() =>
        document.getElementById('wk-demo-modal-standard')?.classList.contains('wk-modal--open')
      );
      if (!modalOpen) {
        defects.push('Modal tap open failed');
      }
      const modalTargets = await measureTargets(page, ['#wk-demo-modal-standard .wk-modal-close'], ['#wk-demo-modal-standard .wk-btn']);
      defects.push(...modalTargets);

      await page.locator('#wk-demo-modal-standard .wk-modal-close').tap();
      const modalClosed = await page.evaluate(() => ({
        closed: !document.getElementById('wk-demo-modal-standard')?.classList.contains('wk-modal--open'),
        focusedOpener: document.activeElement?.getAttribute('data-wk-modal-open') === 'wk-demo-modal-standard'
      }));
      if (!modalClosed.closed || !modalClosed.focusedOpener) {
        defects.push('Modal tap close or focus restore failed');
      }

      // Tooltip tap toggle
      await page.goto(pathToFileURL(path.join(ROOT_DIR, 'demo/feedback/tooltip/index.html')).href, { waitUntil: 'load' });
      await page.locator('[data-wk-preview-stage] .wk-tooltip[data-wk-tooltip]').first().tap();
      const tipOpen = await page.evaluate(() =>
        document.querySelector('[data-wk-preview-stage] .wk-tooltip[data-wk-tooltip]')?.classList.contains('wk-tooltip--open')
      );
      if (!tipOpen) {
        defects.push('Tooltip tap open failed');
      }
      await page.locator('h1').tap();
      const tipClosed = await page.evaluate(() =>
        !document.querySelector('[data-wk-preview-stage] .wk-tooltip[data-wk-tooltip]')?.classList.contains('wk-tooltip--open')
      );
      if (!tipClosed) {
        defects.push('Tooltip outside tap close failed');
      }

      // Return to pages/showcase.html for Extension Callout check
      await page.goto(pathToFileURL(path.join(PAGES_DIR, 'showcase.html')).href, { waitUntil: 'load' });
      const calloutVisible = await page.evaluate(() => {
        const el = document.querySelector('#extension-callout .wk-callout');
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      if (!calloutVisible) {
        defects.push('Extension callout not rendered in #extension-callout');
      }
      defects.push(...(await measureTargets(page, ['#extension-callout .wk-callout-close'], [])));

      await page.evaluate(() => {
        window.__wkCalloutDismissed = 0;
        document.addEventListener('wk:callout:dismiss', () => {
          window.__wkCalloutDismissed++;
        });
      });
      const calloutBefore = await page.locator('#extension-callout .wk-callout').count();
      await page.locator('#extension-callout [data-wk-callout-dismiss]').first().tap();
      const calloutAfter = await page.evaluate(() => ({
        count: document.querySelectorAll('#extension-callout .wk-callout').length,
        fired: window.__wkCalloutDismissed || 0
      }));
      if (calloutAfter.count !== calloutBefore - 1 || calloutAfter.fired !== 1) {
        defects.push(`Extension callout tap dismiss failed (before=${calloutBefore}, after=${calloutAfter.count}, event=${calloutAfter.fired})`);
      }

      // Verify stacked table + button targets on structured pages
      await page.goto(pathToFileURL(path.join(ROOT_DIR, 'demo/data-display/table/index.html')).href, { waitUntil: 'load' });
      const stackIssues = await page.evaluate(() => {
        const tds = Array.from(document.querySelectorAll('.wk-table--stack tbody td'));
        if (tds.length === 0) return ['No .wk-table--stack td elements found'];
        const bad = tds.filter((td) => window.getComputedStyle(td).display !== 'block');
        return bad.length ? [`${bad.length} .wk-table--stack td elements do not have display: block`] : [];
      });
      defects.push(...stackIssues);

      await page.goto(pathToFileURL(path.join(ROOT_DIR, 'demo/forms/button/index.html')).href, { waitUntil: 'load' });
      defects.push(...(await checkInputFontSizes(page)));
      defects.push(...(await measureTargets(
        page,
        ['.wk-btn--icon', '.wk-topbar-menu-btn'],
        ['.wk-btn']
      )));

      if (errors.length) defects.push(`runtime errors: ${errors.join(' | ')}`);
      if (failedRequests.length) defects.push(`failed requests: ${failedRequests.join(' | ')}`);
      if (defects.length > 0) {
        fs.mkdirSync(path.dirname(shotPath), { recursive: true });
        await page.screenshot({ path: shotPath, fullPage: false, animations: 'disabled' });
        savedShot = path.relative(ROOT_DIR, shotPath).replace(/\\/g, '/');
      }
    } catch (err) {
      defects.push(`touch exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
      try {
        const activePages = context.pages();
        if (activePages.length > 0) {
          fs.mkdirSync(path.dirname(shotPath), { recursive: true });
          await activePages[0].screenshot({ path: shotPath, fullPage: false, animations: 'disabled' });
          savedShot = path.relative(ROOT_DIR, shotPath).replace(/\\/g, '/');
        }
      } catch {
        // Ignore screenshot fallback errors.
      }
    } finally {
      if (traceEnabled) {
        if (defects.length > 0) {
          fs.mkdirSync(TRACES_DIR, { recursive: true });
          await context.tracing.stop({ path: tracePath });
          savedTrace = path.relative(ROOT_DIR, tracePath).replace(/\\/g, '/');
        } else {
          await context.tracing.stop();
        }
      }
      await context.close();
    }
    touchResults.push({
      browser: browserName,
      page: 'showcase.html (touch)',
      width: 375,
      height: 812,
      screenshot: savedShot,
      trace: savedTrace,
      defects
    });
  }

  // 2. form.html @ 375px touch
  if (!targetPages || targetPages.includes('form.html')) {
    const defects = [];
    const context = await browser.newContext(touchContextOptions());
    const tracePath = path.join(TRACES_DIR, `render-${browserName}-touch-form.zip`);
    const shotPath = path.join(SCREENSHOTS_DIR, browserName, 'touch-form-375px.png');
    if (traceEnabled) await context.tracing.start({ screenshots: true, snapshots: true });

    let savedTrace = null;
    let savedShot = null;
    try {
      const page = await context.newPage();
      const errors = [];
      const failedRequests = [];
      attachFailureListeners(page, errors, failedRequests);

      await page.goto(pathToFileURL(path.join(PAGES_DIR, 'form.html')).href, { waitUntil: 'load' });
      await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));

      await page.locator('#wk-form-name').tap();
      await page.locator('#wk-form-slug').tap();
      await page.locator('#wk-form-webhook').tap();

      const validationOk = await page.evaluate(() => {
        const validMsg = document.querySelector('.wk-field--valid .wk-feedback--valid');
        const invalidMsg = document.querySelector('.wk-field--invalid .wk-feedback--invalid');
        const vr = validMsg?.getBoundingClientRect();
        const ir = invalidMsg?.getBoundingClientRect();
        return Boolean(vr && vr.width > 0 && vr.height > 0 && ir && ir.width > 0 && ir.height > 0);
      });
      if (!validationOk) {
        defects.push('Validation feedback messages not visible');
      }
      defects.push(...(await checkInputFontSizes(page)));
      if (errors.length) defects.push(`runtime errors: ${errors.join(' | ')}`);
      if (failedRequests.length) defects.push(`failed requests: ${failedRequests.join(' | ')}`);
      if (defects.length > 0) {
        fs.mkdirSync(path.dirname(shotPath), { recursive: true });
        await page.screenshot({ path: shotPath, fullPage: false, animations: 'disabled' });
        savedShot = path.relative(ROOT_DIR, shotPath).replace(/\\/g, '/');
      }
    } catch (err) {
      defects.push(`touch exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
      try {
        const activePages = context.pages();
        if (activePages.length > 0) {
          fs.mkdirSync(path.dirname(shotPath), { recursive: true });
          await activePages[0].screenshot({ path: shotPath, fullPage: false, animations: 'disabled' });
          savedShot = path.relative(ROOT_DIR, shotPath).replace(/\\/g, '/');
        }
      } catch {
        // Ignore screenshot fallback errors.
      }
    } finally {
      if (traceEnabled) {
        if (defects.length > 0) {
          fs.mkdirSync(TRACES_DIR, { recursive: true });
          await context.tracing.stop({ path: tracePath });
          savedTrace = path.relative(ROOT_DIR, tracePath).replace(/\\/g, '/');
        } else {
          await context.tracing.stop();
        }
      }
      await context.close();
    }
    touchResults.push({
      browser: browserName,
      page: 'form.html (touch)',
      width: 375,
      height: 812,
      screenshot: savedShot,
      trace: savedTrace,
      defects
    });
  }

  // 3. dashboard.html bottom-nav @ 375px touch & 1024px desktop
  if (!targetPages || targetPages.includes('dashboard.html')) {
    const defects = [];
    const mobileCtx = await browser.newContext(touchContextOptions());
    const tracePath = path.join(TRACES_DIR, `render-${browserName}-touch-dashboard.zip`);
    const shotPath = path.join(SCREENSHOTS_DIR, browserName, 'touch-dashboard-375px.png');
    if (traceEnabled) await mobileCtx.tracing.start({ screenshots: true, snapshots: true });

    let savedTrace = null;
    let savedShot = null;
    try {
      const page = await mobileCtx.newPage();
      const errors = [];
      const failedRequests = [];
      attachFailureListeners(page, errors, failedRequests);

      await page.goto(pathToFileURL(path.join(PAGES_DIR, 'dashboard.html')).href, { waitUntil: 'load' });
      const mobileCheck = await page.evaluate(() => {
        const nav = document.querySelector('.wk-bottom-nav');
        if (!nav) return { ok: false, reason: 'Missing .wk-bottom-nav' };
        const s = window.getComputedStyle(nav);
        const r = nav.getBoundingClientRect();
        return { ok: s.display !== 'none' && r.height >= 44, reason: `display=${s.display}, height=${r.height}` };
      });
      if (!mobileCheck.ok) {
        defects.push(`Mobile .wk-bottom-nav visibility failed (${mobileCheck.reason})`);
      }
      defects.push(...(await measureTargets(page, [], ['.wk-bottom-nav-item'])));

      // Theme panel at 375px: open from FAB, pick acid/dark/orange, verify cross-page persistence on login.html
      await page.locator('[data-wk-theme-panel-fab]').tap();
      await page.locator('[data-wk-palette-choice="acid"]').tap();
      await page.locator('[data-wk-mode-choice="dark"]').tap();
      await page.locator('[data-wk-primary-choice="orange"]').tap();
      await page.goto(pathToFileURL(path.join(PAGES_DIR, 'login.html')).href, { waitUntil: 'load' });
      const loginPersist = await page.evaluate(() => ({
        hasFab: Boolean(document.querySelector('[data-wk-theme-panel-fab]')),
        palette: document.documentElement.getAttribute('data-wk-palette'),
        mode: document.documentElement.getAttribute('data-wk-mode'),
        primary: document.documentElement.getAttribute('data-wk-primary')
      }));
      if (!loginPersist.hasFab || loginPersist.palette !== 'acid' || loginPersist.mode !== 'dark' || loginPersist.primary !== 'orange') {
        defects.push(`Kit theme-panel cross-page persistence failed (${JSON.stringify(loginPersist)})`);
      }

      if (errors.length) defects.push(`runtime errors: ${errors.join(' | ')}`);
      if (failedRequests.length) defects.push(`failed requests: ${failedRequests.join(' | ')}`);
      if (defects.length > 0) {
        fs.mkdirSync(path.dirname(shotPath), { recursive: true });
        await page.screenshot({ path: shotPath, fullPage: false, animations: 'disabled' });
        savedShot = path.relative(ROOT_DIR, shotPath).replace(/\\/g, '/');
      }
    } catch (err) {
      defects.push(`touch exception: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
      try {
        const activePages = context.pages();
        if (activePages.length > 0) {
          fs.mkdirSync(path.dirname(shotPath), { recursive: true });
          await activePages[0].screenshot({ path: shotPath, fullPage: false, animations: 'disabled' });
          savedShot = path.relative(ROOT_DIR, shotPath).replace(/\\/g, '/');
        }
      } catch {
        // Ignore screenshot fallback errors.
      }
    } finally {
      if (traceEnabled) {
        if (defects.length > 0) {
          fs.mkdirSync(TRACES_DIR, { recursive: true });
          await mobileCtx.tracing.stop({ path: tracePath });
          savedTrace = path.relative(ROOT_DIR, tracePath).replace(/\\/g, '/');
        } else {
          await mobileCtx.tracing.stop();
        }
      }
      await mobileCtx.close();
    }

    const desktopCtx = await browser.newContext({ viewport: { width: 1024, height: 900 }, reducedMotion: 'reduce' });
    try {
      const page = await desktopCtx.newPage();
      await page.goto(pathToFileURL(path.join(PAGES_DIR, 'dashboard.html')).href, { waitUntil: 'load' });
      const desktopDisplay = await page.evaluate(() => {
        const nav = document.querySelector('.wk-bottom-nav');
        return nav ? window.getComputedStyle(nav).display : 'missing';
      });
      if (desktopDisplay !== 'none') {
        defects.push(`Desktop 1024px .wk-bottom-nav expected display:none, got ${desktopDisplay}`);
      }
    } finally {
      await desktopCtx.close();
    }

    touchResults.push({
      browser: browserName,
      page: 'dashboard.html (bottom-nav touch)',
      width: 375,
      height: 812,
      screenshot: savedShot,
      trace: savedTrace,
      defects
    });
  }

  if (!silent) {
    for (const item of touchResults) {
      if (item.defects.length === 0) {
        console.log(`  [PASS] ${item.browser} ${item.page} @ ${item.width}px`);
      } else {
        console.error(`  [FAIL] ${item.browser} ${item.page} @ ${item.width}px: ${item.defects.join('; ')}`);
      }
    }
  }

  return touchResults;
}

async function runRtlTests(browser, browserName, silent, targetPages) {
  const rtlResults = [];
  const pagesToCheck = targetPages || PAGES;
  const widths = [375, 1280];

  for (const pageFile of pagesToCheck) {
    for (const width of widths) {
      const defects = [];
      const context = await browser.newContext({ viewport: { width, height: width === 375 ? 812 : 900 }, reducedMotion: 'reduce' });
      try {
        const page = await context.newPage();
        await page.goto(pathToFileURL(path.join(PAGES_DIR, pageFile)).href, { waitUntil: 'load' });
        await page.evaluate(() => {
          document.documentElement.setAttribute('dir', 'rtl');
        });
        await page.waitForTimeout(30);

        const rtlAudit = await page.evaluate(() => {
          const iw = window.innerWidth;
          const sw = document.documentElement.scrollWidth;
          const overflow = sw > iw + 1;

          const fab = document.querySelector('[data-wk-theme-panel-fab]');
          let fabOk = false;
          let fabMsg = 'missing fab';
          if (fab) {
            const fr = fab.getBoundingClientRect();
            fabOk = fr.width >= 44 && fr.height >= 44 && fr.left >= -1 && fr.right <= iw / 2 + 10;
            fabMsg = `left=${Math.round(fr.left)}, right=${Math.round(fr.right)}, vw=${iw}`;
          }

          let overlap = null;
          if (fab) {
            const fr = fab.getBoundingClientRect();
            for (const sel of ['.wk-bottom-nav', '[data-wk-sidebar-toggle]']) {
              const b = document.querySelector(sel);
              if (!b) continue;
              const bs = window.getComputedStyle(b);
              if (bs.display === 'none' || bs.visibility === 'hidden') continue;
              const br = b.getBoundingClientRect();
              if (br.width === 0 || br.height === 0) continue;
              if (!(fr.right <= br.left + 1 || br.right <= fr.left + 1 || fr.bottom <= br.top + 1 || br.bottom <= fr.top + 1)) {
                overlap = `fab overlaps ${sel}`;
                break;
              }
            }
          }

          return { overflow, iw, sw, fabOk, fabMsg, overlap };
        });

        if (rtlAudit.overflow) defects.push(`RTL horizontal overflow (${rtlAudit.sw} > ${rtlAudit.iw})`);
        if (!rtlAudit.fabOk) defects.push(`RTL FAB placement unexpected (${rtlAudit.fabMsg})`);
        if (rtlAudit.overlap) defects.push(rtlAudit.overlap);

        if (pageFile === 'dashboard.html' && width === 375) {
          await page.click('[data-wk-sidebar-toggle]');
          await page.waitForTimeout(50);
          const drawerRight = await page.evaluate(() => {
            const sb = document.querySelector('.wk-sidebar.wk-sidebar--open');
            if (!sb) return null;
            const r = sb.getBoundingClientRect();
            return { left: Math.round(r.left), right: Math.round(r.right), vw: window.innerWidth };
          });
          if (!drawerRight || Math.abs(drawerRight.right - drawerRight.vw) > 2) {
            defects.push(`RTL mobile drawer did not open from right edge (${JSON.stringify(drawerRight)})`);
          }
          await page.keyboard.press('Escape');
        }

        if (pageFile === 'dashboard.html' && width === 1280) {
          const ddBtn = page.locator('[data-wk-dropdown-toggle]').first();
          if (await ddBtn.count()) {
            await ddBtn.click();
            const menuClip = await page.evaluate(() => {
              const menu = document.querySelector('.wk-dropdown--open [data-wk-dropdown-menu]');
              if (!menu) return 'dropdown did not open';
              const r = menu.getBoundingClientRect();
              if (r.left < -1 || r.right > window.innerWidth + 1) {
                return `menu clipped (${Math.round(r.left)}..${Math.round(r.right)} vs ${window.innerWidth})`;
              }
              return null;
            });
            if (menuClip) defects.push(menuClip);
            await page.keyboard.press('Escape');
          }
        }
      } catch (err) {
        defects.push(`RTL error: ${String(err && err.message ? err.message : err).split('\n')[0]}`);
      } finally {
        await context.close();
      }

      rtlResults.push({
        browser: browserName,
        page: `${pageFile} (RTL)`,
        width,
        height: width === 375 ? 812 : 900,
        screenshot: null,
        trace: null,
        defects
      });
    }
  }

  if (!silent) {
    for (const item of rtlResults) {
      if (item.defects.length === 0) {
        console.log(`  [PASS] ${item.browser} ${item.page} @ ${item.width}px`);
      } else {
        console.error(`  [FAIL] ${item.browser} ${item.page} @ ${item.width}px: ${item.defects.join('; ')}`);
      }
    }
  }

  return rtlResults;
}

export async function runRenderQa(options = {}) {
  const cli = parseCliArgs(process.argv.slice(2));
  const {
    allBrowsers = cli.allBrowsers,
    engines = cli.engines,
    widths = cli.widths || VIEWPORT_WIDTHS,
    pages = cli.pages || PAGES,
    trace = cli.trace,
    silent = false
  } = options;

  const selectedEngines = engines
    ? engines
    : allBrowsers
      ? ['chromium', 'firefox', 'webkit']
      : ['chromium'];

  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  fs.mkdirSync(REPORTS_DIR, { recursive: true });

  const results = [];
  const defects = [];
  const engineSummaries = [];
  let passed = 0;
  let failed = 0;

  for (const engineName of selectedEngines) {
    const tEng = performance.now();
    let engPassed = 0;
    let engFailed = 0;
    const engResults = [];

    const launcher = ENGINE_MAP[engineName];
    const browser = await launcher.launch({ headless: true });

    try {
      if (!silent) {
        console.log(`\n[Render QA] Engine: ${engineName} (${pages.length} pages x ${widths.length} widths + touch + RTL suites)`);
      }

      const tasks = [];
      for (const pageFile of pages) {
        for (const width of widths) {
          tasks.push({ pageFile, width });
        }
      }

      let nextIdx = 0;
      const concurrency = Math.min(4, Math.max(1, tasks.length));
      const workers = Array.from({ length: concurrency }, async () => {
        while (nextIdx < tasks.length) {
          const idx = nextIdx++;
          const { pageFile, width } = tasks[idx];
          const item = await auditPageAtViewport(browser, engineName, pageFile, width, trace);
          engResults.push(item);
        }
      });
      await Promise.all(workers);

      engResults.sort((a, b) => a.page.localeCompare(b.page) || a.width - b.width);

      for (const item of engResults) {
        results.push(item);
        if (item.defects.length === 0) {
          passed++;
          engPassed++;
          if (!silent) {
            console.log(`  [PASS] ${engineName} ${item.page} @ ${item.width}px`);
          }
        } else {
          failed++;
          engFailed++;
          const msg = `${engineName} ${item.page} @ ${item.width}px: ${item.defects.join('; ')}`;
          defects.push(msg);
          if (!silent) {
            console.error(`  [FAIL] ${msg}`);
          }
        }
      }

      const touchItems = await runTouchTests(browser, engineName, silent, trace, cli.pages);
      const rtlItems = await runRtlTests(browser, engineName, silent, cli.pages);
      for (const item of [...touchItems, ...rtlItems]) {
        results.push(item);
        engResults.push(item);
        if (item.defects.length === 0) {
          passed++;
          engPassed++;
        } else {
          failed++;
          engFailed++;
          defects.push(`${engineName} ${item.page} @ ${item.width}px: ${item.defects.join('; ')}`);
        }
      }
    } finally {
      await browser.close();
    }

    const engSummary = {
      engine: engineName,
      passed: engPassed,
      failed: engFailed,
      durationMs: Math.round(performance.now() - tEng)
    };
    engineSummaries.push(engSummary);
    writeHtmlReport(
      path.join(REPORTS_DIR, `render-${engineName}.html`),
      `Wakuframe Kit Render QA Report (${engineName})`,
      [engSummary],
      engResults
    );
  }

  writeHtmlReport(
    path.join(REPORTS_DIR, 'render-report.html'),
    'Wakuframe Kit Render QA Report (Combined)',
    engineSummaries,
    results
  );

  if (!silent) {
    printEngineSummaryTable(engineSummaries);
    console.log(`\nRender QA Summary: ${passed} passed, ${failed} failed (${results.length} total).`);
  }

  return {
    totalChecks: results.length,
    passed,
    failed,
    defects,
    results,
    engineSummaries
  };
}

const entryArg = process.argv[1] ? path.resolve(process.argv[1]) : '';
const currentFile = path.resolve(__filename);
const isMain = Boolean(entryArg) && (
  process.platform === 'win32'
    ? entryArg.toLowerCase() === currentFile.toLowerCase()
    : entryArg === currentFile
);

if (isMain) {
  runRenderQa()
    .then((summary) => {
      process.exit(summary.failed > 0 ? 1 : 0);
    })
    .catch((err) => {
      console.error(`[FAIL] Render QA aborted: ${err.message || err}`);
      process.exit(1);
    });
}
