import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PAGES_DIR = path.join(ROOT_DIR, 'pages');
const SCREENSHOTS_DIR = path.join(ROOT_DIR, 'qa', 'screenshots');

const PAGES = [
  'showcase.html',
  'dashboard.html',
  'list.html',
  'form.html',
  'login.html',
  '404.html'
];

const VIEWPORT_WIDTHS = [320, 375, 414, 768, 1024, 1440];

function getScreenshotPath(browserName, pageFile, width) {
  const pageBase = pageFile.replace(/\.html$/i, '');
  const prefix = browserName === 'chromium' ? '' : `${browserName}-`;
  return path.join(SCREENSHOTS_DIR, `${prefix}${pageBase}-${width}px.png`);
}

async function auditPageAtViewport(browser, browserName, pageFile, width) {
  const height = width < 768 ? 812 : 900;
  const pageAbs = path.join(PAGES_DIR, pageFile);
  const pageUrl = pathToFileURL(pageAbs).href;
  const screenshotPath = getScreenshotPath(browserName, pageFile, width);

  const defects = [];
  const consoleErrors = [];
  const pageErrors = [];

  const context = await browser.newContext({
    viewport: { width, height }
  });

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

      return {
        innerWidth,
        scrollWidth,
        docOverflow,
        overflowElements: overflowElements.slice(0, 8),
        overflowCount: overflowElements.length,
        topbarOverlap
      };
    });

    await page.screenshot({ path: screenshotPath, fullPage: true });

    if (consoleErrors.length > 0) {
      defects.push(`console error(s): ${consoleErrors.join(' | ')}`);
    }
    if (pageErrors.length > 0) {
      defects.push(`pageerror(s): ${pageErrors.join(' | ')}`);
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
  } finally {
    await context.close();
  }

  return {
    browser: browserName,
    page: pageFile,
    width,
    height,
    screenshot: path.relative(ROOT_DIR, screenshotPath).replace(/\\/g, '/'),
    defects
  };
}

async function runTouchTests(browser, browserName, silent) {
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

  // 1. showcase.html @ 375px touch
  {
    const defects = [];
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      isMobile: true
    });
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(e.message || String(e)));

      await page.goto(pathToFileURL(path.join(PAGES_DIR, 'showcase.html')).href, { waitUntil: 'load' });
      await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));

      // Sidebar drawer: open via tap, measure drawer touch targets, close via backdrop
      const toggle = page.locator('[data-wk-sidebar-toggle]');
      await toggle.tap();
      const afterOpen = await page.evaluate(() => ({
        sidebarOpen: document.querySelector('.wk-sidebar')?.classList.contains('wk-sidebar--open'),
        bodyLocked: document.body.classList.contains('wk-body-locked')
      }));
      if (!afterOpen.sidebarOpen || !afterOpen.bodyLocked) {
        defects.push('Sidebar tap open failed');
      }

      const drawerTargets = await measureTargets(page, ['.wk-sidebar-close'], ['.wk-sidebar .wk-nav-link']);
      defects.push(...drawerTargets);

      await page.locator('.wk-sidebar-backdrop').tap({ position: { x: 340, y: 400 } });
      const afterBackdrop = await page.evaluate(() => ({
        sidebarOpen: document.querySelector('.wk-sidebar')?.classList.contains('wk-sidebar--open'),
        bodyLocked: document.body.classList.contains('wk-body-locked')
      }));
      if (afterBackdrop.sidebarOpen || afterBackdrop.bodyLocked) {
        defects.push('Sidebar backdrop tap close failed');
      }

      // Reopen, Escape closes & restores focus to toggle
      await toggle.tap();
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
      await toggle.tap();
      await page.evaluate(() => {
        const firstLink = document.querySelector('.wk-sidebar .wk-nav-link');
        if (firstLink) {
          firstLink.addEventListener('click', (e) => e.preventDefault(), { once: true });
        }
      });
      await page.locator('.wk-sidebar .wk-nav-link').first().tap();
      const afterNavLink = await page.evaluate(() => ({
        sidebarOpen: document.querySelector('.wk-sidebar')?.classList.contains('wk-sidebar--open'),
        bodyLocked: document.body.classList.contains('wk-body-locked')
      }));
      if (afterNavLink.sidebarOpen || afterNavLink.bodyLocked) {
        defects.push('Sidebar .wk-nav-link tap close failed');
      }

      // Dropdown tap open & outside tap close
      const ddToggle = page.locator('#dropdowns-tabs [data-wk-dropdown-toggle]').first();
      await ddToggle.tap();
      const ddOpen = await page.evaluate(() =>
        document.querySelector('#dropdowns-tabs .wk-dropdown')?.classList.contains('wk-dropdown--open')
      );
      if (!ddOpen) {
        defects.push('Dropdown tap open failed');
      }
      const ddTargets = await measureTargets(page, [], ['#dropdowns-tabs .wk-dropdown--open .wk-dropdown-item']);
      defects.push(...ddTargets);

      await page.locator('#dropdowns-tabs-heading').tap();
      const ddClosed = await page.evaluate(() =>
        !document.querySelector('#dropdowns-tabs .wk-dropdown')?.classList.contains('wk-dropdown--open')
      );
      if (!ddClosed) {
        defects.push('Dropdown outside tap close failed');
      }

      // Tabs tap second tab
      const secondTab = page.locator('#dropdowns-tabs [role="tab"]').nth(1);
      await secondTab.tap();
      const tabOk = await page.evaluate(() => {
        const t = document.querySelectorAll('#dropdowns-tabs [role="tab"]')[1];
        const p = document.getElementById('wk-demo-panel-audit');
        return t?.getAttribute('aria-selected') === 'true' && p && !p.hidden && p.getBoundingClientRect().height > 0;
      });
      if (!tabOk) {
        defects.push('Tabs second tab tap activation failed');
      }

      // Modal tap open & close with focus restore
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
      await page.locator('#tooltips .wk-tooltip[data-wk-tooltip]').first().tap();
      const tipOpen = await page.evaluate(() =>
        document.querySelector('#tooltips .wk-tooltip[data-wk-tooltip]')?.classList.contains('wk-tooltip--open')
      );
      if (!tipOpen) {
        defects.push('Tooltip tap open failed');
      }
      await page.locator('#tooltips-heading').tap();
      const tipClosed = await page.evaluate(() =>
        !document.querySelector('#tooltips .wk-tooltip[data-wk-tooltip]')?.classList.contains('wk-tooltip--open')
      );
      if (!tipClosed) {
        defects.push('Tooltip outside tap close failed');
      }

      // Extension Callout: visible render, >=44x44px dismiss touch target, tap dismisses & fires wk:callout:dismiss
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

      // Input font-size >= 16px
      defects.push(...(await checkInputFontSizes(page)));

      // Page-wide touch target bounding boxes
      defects.push(...(await measureTargets(
        page,
        ['.wk-btn--icon', '.wk-topbar-menu-btn', '.wk-topbar-icon-btn', '.wk-page-link', '.wk-alert-close', '.wk-toast-close', '.wk-table-action-btn'],
        ['.wk-btn', '.wk-tab', '.wk-check', '.wk-switch']
      )));

      // Stacked table cells display: block on 375px
      const stackIssues = await page.evaluate(() => {
        const tds = Array.from(document.querySelectorAll('.wk-table--stack tbody td'));
        if (tds.length === 0) return ['No .wk-table--stack td elements found'];
        const bad = tds.filter((td) => window.getComputedStyle(td).display !== 'block');
        return bad.length ? [`${bad.length} .wk-table--stack td elements do not have display: block`] : [];
      });
      defects.push(...stackIssues);

      if (errors.length) defects.push(`runtime errors: ${errors.join(' | ')}`);
    } finally {
      await context.close();
    }
    touchResults.push({
      browser: browserName,
      page: 'showcase.html (touch)',
      width: 375,
      height: 812,
      defects
    });
  }

  // 2. form.html @ 375px touch
  {
    const defects = [];
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      isMobile: true
    });
    try {
      const page = await context.newPage();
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
    } finally {
      await context.close();
    }
    touchResults.push({
      browser: browserName,
      page: 'form.html (touch)',
      width: 375,
      height: 812,
      defects
    });
  }

  // 3. dashboard.html bottom-nav @ 375px touch & 1024px desktop
  {
    const defects = [];
    const mobileCtx = await browser.newContext({
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      isMobile: true
    });
    try {
      const page = await mobileCtx.newPage();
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
    } finally {
      await mobileCtx.close();
    }

    const desktopCtx = await browser.newContext({ viewport: { width: 1024, height: 900 } });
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

export async function runRenderQa(options = {}) {
  const {
    allBrowsers = process.argv.includes('--all-browsers'),
    silent = false
  } = options;

  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  const browserConfigs = [{ name: 'chromium', launcher: chromium, required: true }];
  if (allBrowsers) {
    browserConfigs.push(
      { name: 'firefox', launcher: firefox, required: false },
      { name: 'webkit', launcher: webkit, required: false }
    );
  }

  const results = [];
  const defects = [];
  let passed = 0;
  let failed = 0;

  for (const cfg of browserConfigs) {
    let browser;
    try {
      browser = await cfg.launcher.launch({ headless: true });
    } catch (err) {
      if (cfg.required) {
        throw err;
      }
      if (!silent) {
        console.warn(`  [WARN] Skipping ${cfg.name}: ${err.message}`);
      }
      continue;
    }

    try {
      if (!silent) {
        console.log(`\n[Render QA] Browser: ${cfg.name}`);
      }
      for (const pageFile of PAGES) {
        for (const width of VIEWPORT_WIDTHS) {
          const item = await auditPageAtViewport(browser, cfg.name, pageFile, width);
          results.push(item);

          if (item.defects.length === 0) {
            passed++;
            if (!silent) {
              console.log(`  [PASS] ${cfg.name} ${pageFile} @ ${width}px`);
            }
          } else {
            failed++;
            const msg = `${cfg.name} ${pageFile} @ ${width}px: ${item.defects.join('; ')}`;
            defects.push(msg);
            if (!silent) {
              console.error(`  [FAIL] ${msg}`);
            }
          }
        }
      }

      const touchItems = await runTouchTests(browser, cfg.name, silent);
      for (const item of touchItems) {
        results.push(item);
        if (item.defects.length === 0) {
          passed++;
        } else {
          failed++;
          defects.push(`${cfg.name} ${item.page} @ ${item.width}px: ${item.defects.join('; ')}`);
        }
      }
    } finally {
      await browser.close();
    }
  }

  if (!silent) {
    console.log(`\nRender QA Summary: ${passed} passed, ${failed} failed (${results.length} total).`);
  }

  return {
    totalChecks: results.length,
    passed,
    failed,
    defects,
    results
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
