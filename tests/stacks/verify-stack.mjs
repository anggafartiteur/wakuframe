import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

function parseArgs(argv) {
  const out = {};
  for (const arg of argv) {
    if (arg.startsWith('--')) {
      const idx = arg.indexOf('=');
      if (idx > 2) {
        out[arg.slice(2, idx)] = arg.slice(idx + 1);
      } else {
        out[arg.slice(2)] = 'true';
      }
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const stackName = args.stack || 'unknown';
const shellUrl = args.shell;
const formUrl = args.form;
const tableUrl = args.table;
const mode = args.mode || 'http'; // 'http' | 'file'

if (!shellUrl || !formUrl || !tableUrl) {
  console.error('Usage: node tests/stacks/verify-stack.mjs --stack=<name> --shell=<url> --form=<url> --table=<url> [--mode=http|file]');
  process.exit(1);
}

const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 1280, height: 800 }
];

async function verifyPageBasics(page, label, url, vp) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const badStatuses = [];

  const onConsole = (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  };
  const onPageError = (err) => pageErrors.push(err.message || String(err));
  const onReqFailed = (req) => failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
  const onResponse = (res) => {
    const reqUrl = res.url();
    if (reqUrl.startsWith('data:') || reqUrl.endsWith('/favicon.ico')) return;
    if (res.status() !== 200 && res.status() !== 304) {
      badStatuses.push(`${res.status()} ${reqUrl}`);
    }
  };

  page.on('console', onConsole);
  page.on('pageerror', onPageError);
  page.on('requestfailed', onReqFailed);
  page.on('response', onResponse);

  try {
    await page.setViewportSize(vp);
    await page.goto(url, { waitUntil: 'networkidle' });

    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      spriteCount: document.querySelectorAll('#wk-icon-sprite symbol').length,
      stylesheets: document.styleSheets.length,
      hasApi: Boolean(window.Wakuframe && typeof window.Wakuframe.init === 'function')
    }));

    assert.equal(consoleErrors.length, 0, `${label} @ ${vp.width}: console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `${label} @ ${vp.width}: page errors: ${pageErrors.join('; ')}`);
    assert.equal(failedRequests.length, 0, `${label} @ ${vp.width}: failed requests: ${failedRequests.join('; ')}`);
    if (mode === 'http') {
      assert.equal(badStatuses.length, 0, `${label} @ ${vp.width}: non-200 HTTP responses: ${badStatuses.join('; ')}`);
    }
    assert.ok(metrics.scrollWidth <= metrics.innerWidth, `${label} @ ${vp.width}: horizontal overflow ${metrics.scrollWidth} > ${metrics.innerWidth}`);
    assert.equal(metrics.spriteCount, 34, `${label} @ ${vp.width}: expected 34 SVG icons, got ${metrics.spriteCount}`);
    assert.ok(metrics.hasApi, `${label} @ ${vp.width}: window.Wakuframe.init missing`);
    console.log(`  [PASS] [${stackName}] ${label} @ ${vp.width}x${vp.height} (0 overflow, 0 errors, 34 icons)`);
  } finally {
    page.off('console', onConsole);
    page.off('pageerror', onPageError);
    page.off('requestfailed', onReqFailed);
    page.off('response', onResponse);
  }
}

async function verifyShellInteractions(page, vp) {
  await page.setViewportSize(vp);
  await page.evaluate(() => {
    try { localStorage.removeItem('wk_stack_theme'); } catch (e) {}
    document.documentElement.setAttribute('data-wk-theme', 'default');
  });
  await page.goto(shellUrl, { waitUntil: 'networkidle' });

  // 1. Drawer check on mobile viewport
  if (vp.width < 960) {
    await page.click('[data-wk-sidebar-toggle]');
    const drawerOpened = await page.evaluate(() => ({
      sidebarOpen: document.querySelector('#wk-sidebar')?.classList.contains('wk-sidebar--open'),
      locked: document.body.classList.contains('wk-body-locked')
    }));
    assert.ok(drawerOpened.sidebarOpen && drawerOpened.locked, `[${stackName}] drawer failed to open at ${vp.width}px`);

    await page.click('[data-wk-sidebar-close]');
    const drawerClosed = await page.evaluate(() => ({
      sidebarOpen: document.querySelector('#wk-sidebar')?.classList.contains('wk-sidebar--open'),
      locked: document.body.classList.contains('wk-body-locked')
    }));
    assert.ok(!drawerClosed.sidebarOpen && !drawerClosed.locked, `[${stackName}] drawer failed to close at ${vp.width}px`);
    console.log(`  [PASS] [${stackName}] Drawer open/close @ ${vp.width}px`);
  }

  // 2. Modal open + Tab focus trap + Escape close
  await page.click('#open-stack-modal-btn');
  const modalOpen = await page.locator('#stack-modal.wk-modal--open').count();
  assert.equal(modalOpen, 1, `[${stackName}] modal did not open at ${vp.width}px`);

  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    const insideModal = await page.evaluate(() => {
      const dialog = document.querySelector('#stack-modal .wk-modal-dialog');
      return Boolean(dialog && dialog.contains(document.activeElement));
    });
    assert.ok(insideModal, `[${stackName}] focus escaped modal on Tab #${i + 1} at ${vp.width}px`);
  }
  await page.keyboard.press('Escape');
  const modalAfterEsc = await page.locator('#stack-modal.wk-modal--open').count();
  assert.equal(modalAfterEsc, 0, `[${stackName}] modal did not close on Escape at ${vp.width}px`);
  const focusRestored = await page.evaluate(() => document.activeElement?.id === 'open-stack-modal-btn');
  assert.ok(focusRestored, `[${stackName}] modal did not restore focus to opener at ${vp.width}px`);
  console.log(`  [PASS] [${stackName}] Modal open, focus trap, Escape close & focus restore @ ${vp.width}px`);

  // 3. Dropdown open + outside close
  await page.click('#stack-dd [data-wk-dropdown-toggle]');
  assert.equal(await page.locator('#stack-dd.wk-dropdown--open').count(), 1, `[${stackName}] dropdown did not open`);
  await page.click('#shell-outside');
  assert.equal(await page.locator('#stack-dd.wk-dropdown--open').count(), 0, `[${stackName}] dropdown did not close on outside click`);
  console.log(`  [PASS] [${stackName}] Dropdown toggle & outside close @ ${vp.width}px`);

  // 4. Tabs switch
  await page.click('#stack-tabs [data-wk-tab="stack-panel-2"]');
  const tabState = await page.evaluate(() => ({
    selected: document.querySelector('#stack-tabs [data-wk-tab="stack-panel-2"]')?.getAttribute('aria-selected'),
    panelHidden: document.getElementById('stack-panel-2')?.hidden
  }));
  assert.equal(tabState.selected, 'true', `[${stackName}] tab 2 aria-selected not true`);
  assert.equal(tabState.panelHidden, false, `[${stackName}] tab 2 panel remained hidden`);
  console.log(`  [PASS] [${stackName}] Tabs switch @ ${vp.width}px`);

  // 5. Theme switch & reload persistence
  await page.click('#stack-theme-dark');
  const darkAttr = await page.evaluate(() => document.documentElement.getAttribute('data-wk-theme'));
  assert.equal(darkAttr, 'dark', `[${stackName}] theme did not switch to dark`);
  await page.reload({ waitUntil: 'networkidle' });
  const persistedTheme = await page.evaluate(() => document.documentElement.getAttribute('data-wk-theme'));
  assert.equal(persistedTheme, 'dark', `[${stackName}] dark theme did not persist across reload`);
  await page.click('#stack-theme-default');
  console.log(`  [PASS] [${stackName}] Theme toggle & reload persistence @ ${vp.width}px`);

  // 6. Dynamic fragment swap (fetch + innerHTML) + Wakuframe.init(slot)
  await page.click('#load-fragment-btn');
  await page.waitForSelector('#dynamic-slot[data-loaded="true"]', { timeout: 10000 });

  await page.click('#dyn-tabs [data-wk-tab="dyn-panel-2"]');
  const dynTabHidden = await page.evaluate(() => document.getElementById('dyn-panel-2')?.hidden);
  assert.equal(dynTabHidden, false, `[${stackName}] dynamic fragment tabs did not switch after Wakuframe.init(slot)`);

  await page.click('#dyn-dd [data-wk-dropdown-toggle]');
  assert.equal(await page.locator('#dyn-dd.wk-dropdown--open').count(), 1, `[${stackName}] dynamic dropdown did not open after Wakuframe.init(slot)`);
  await page.click('#shell-outside');
  assert.equal(await page.locator('#dyn-dd.wk-dropdown--open').count(), 0, `[${stackName}] dynamic dropdown did not close`);

  await page.click('#open-dyn-modal-btn');
  assert.equal(await page.locator('#dyn-modal.wk-modal--open').count(), 1, `[${stackName}] dynamic modal did not open after Wakuframe.init(slot)`);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#dyn-modal.wk-modal--open').count(), 0, `[${stackName}] dynamic modal did not close on Escape`);
  console.log(`  [PASS] [${stackName}] Dynamic fragment swap (tabs + dropdown + modal) after Wakuframe.init(slot) @ ${vp.width}px`);
}

async function verifyFormAndTableSpecifics(page) {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(formUrl, { waitUntil: 'networkidle' });
  const inputFontPx = await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('project-name')).fontSize));
  assert.ok(inputFontPx >= 16, `[${stackName}] mobile input font ${inputFontPx}px < 16px`);
  await page.click('label[for="project-active"]');
  console.log(`  [PASS] [${stackName}] Form mobile font (${inputFontPx}px) & switch toggle @ 375px`);

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(tableUrl, { waitUntil: 'networkidle' });
  const mobileCellDisplay = await page.evaluate(() => getComputedStyle(document.querySelector('#stack-table td')).display);
  assert.equal(mobileCellDisplay, 'block', `[${stackName}] table did not stack on 375px (display=${mobileCellDisplay})`);

  await page.setViewportSize({ width: 1280, height: 800 });
  const desktopCellDisplay = await page.evaluate(() => getComputedStyle(document.querySelector('#stack-table td')).display);
  assert.equal(desktopCellDisplay, 'table-cell', `[${stackName}] table did not render table-cell on 1280px`);
  console.log(`  [PASS] [${stackName}] Responsive table stack (375px block / 1280px table-cell)`);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log(`\nRunning Stack Smoke Verification: ${stackName} (${mode})`);
    for (const vp of VIEWPORTS) {
      await verifyPageBasics(page, 'shell', shellUrl, vp);
      await verifyPageBasics(page, 'form', formUrl, vp);
      await verifyPageBasics(page, 'table', tableUrl, vp);
      await verifyShellInteractions(page, vp);
    }
    await verifyFormAndTableSpecifics(page);
    console.log(`\n[PASS] Stack "${stackName}" verified cleanly.`);
  } catch (err) {
    const outDir = path.resolve(process.cwd(), 'qa/stack-screenshots');
    fs.mkdirSync(outDir, { recursive: true });
    await page.screenshot({ path: path.join(outDir, `${stackName}-failure.png`), fullPage: true }).catch(() => {});
    console.error(`\n[FAIL] Stack "${stackName}" failed: ${err.stack || err.message}`);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main();
