import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildColorMatrix } from './lib/color-matrix.mjs';
import { SCALE_STEPS, HUE_NAMES, evaluatePaletteContrast, loadShippedPalettes } from './lib/palette-gen.mjs';
import { checkManifestCoverage } from './lib/manifest-coverage.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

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

function walkFiles(dirAbs, results = []) {
  const entries = fs.readdirSync(dirAbs, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules') {
      continue;
    }
    const full = path.join(dirAbs, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, results);
    } else {
      results.push(full);
    }
  }
  return results;
}

/* ==========================================================================
   1. Zero hard-coded colors outside tokens-core.css & themes/*.css
   ========================================================================== */
function checkNoHardcodedColors() {
  console.log('\n[1] Checking zero hard-coded colors outside src/css/tokens-core.css & themes/*.css...');
  const siteCssFiles = fs.existsSync(path.join(ROOT_DIR, 'site/css'))
    ? walkFiles(path.join(ROOT_DIR, 'site/css'))
        .map((abs) => path.relative(ROOT_DIR, abs).replace(/\\/g, '/'))
        .filter((rel) => rel.endsWith('.css'))
    : [];
  const assetSiteCssFiles = fs.existsSync(path.join(ROOT_DIR, 'assets/site'))
    ? walkFiles(path.join(ROOT_DIR, 'assets/site'))
        .map((abs) => path.relative(ROOT_DIR, abs).replace(/\\/g, '/'))
        .filter((rel) => rel.endsWith('.css'))
    : [];

  const cssFiles = [
    ...walkFiles(path.join(ROOT_DIR, 'src/css'))
      .map((abs) => path.relative(ROOT_DIR, abs).replace(/\\/g, '/'))
      .filter((rel) => rel.endsWith('.css') && rel !== 'src/css/tokens-core.css' && !rel.startsWith('src/css/colors/')),
    ...walkFiles(path.join(ROOT_DIR, 'extensions'))
      .map((abs) => path.relative(ROOT_DIR, abs).replace(/\\/g, '/'))
      .filter((rel) => rel.endsWith('.css')),
    ...siteCssFiles,
    ...assetSiteCssFiles
  ].sort();

  assert(cssFiles.length >= 8, 'CSS scan', `Found ${cssFiles.length} non-core CSS files`);

  const hexRe = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
  const funcRe = /\b(?:rgba?|hsla?)\s*\(/gi;

  for (const rel of cssFiles) {
    const clean = stripCssComments(readUtf8(rel));
    const hexMatches = clean.match(hexRe) || [];
    const funcMatches = clean.match(funcRe) || [];
    assert(
      hexMatches.length === 0 && funcMatches.length === 0,
      rel,
      hexMatches.length + funcMatches.length === 0
        ? '0 hard-coded colors'
        : `Found hard-coded colors: ${[...hexMatches, ...funcMatches].join(', ')}`
    );
  }
}

/* ==========================================================================
   1b. Logical CSS properties scan (zero physical left/right unless allowlisted)
   ========================================================================== */
function checkNoPhysicalCssProperties() {
  console.log('\n[1b] Checking logical CSS properties (zero physical left/right outside allowlist)...');
  const targets = [
    ...walkFiles(path.join(ROOT_DIR, 'src/css'))
      .map((abs) => path.relative(ROOT_DIR, abs).replace(/\\/g, '/'))
      .filter((rel) => rel.endsWith('.css')),
    ...walkFiles(path.join(ROOT_DIR, 'extensions'))
      .map((abs) => path.relative(ROOT_DIR, abs).replace(/\\/g, '/'))
      .filter((rel) => rel.endsWith('.css')),
    ...(fs.existsSync(path.join(ROOT_DIR, 'site/css'))
      ? walkFiles(path.join(ROOT_DIR, 'site/css'))
          .map((abs) => path.relative(ROOT_DIR, abs).replace(/\\/g, '/'))
          .filter((rel) => rel.endsWith('.css'))
      : [])
  ].sort();

  const physicalRe = /(?:^|[;{\s])(margin-left|margin-right|padding-left|padding-right|border-left(?:-width|-style|-color)?|border-right(?:-width|-style|-color)?|left|right)\s*:|text-align\s*:\s*(left|right)\b|(?:float|clear)\s*:\s*(left|right)\b/i;

  for (const rel of targets) {
    const rawLines = readUtf8(rel).split('\n');
    const badLines = [];
    let inComment = false;
    for (let idx = 0; idx < rawLines.length; idx++) {
      let line = rawLines[idx];
      if (/\/\*\s*wk-rtl-allow:/i.test(line)) {
        continue;
      }
      // Strip block comments cleanly while tracking multi-line comments
      let cleaned = '';
      let cursor = 0;
      while (cursor < line.length) {
        if (inComment) {
          const endIdx = line.indexOf('*/', cursor);
          if (endIdx === -1) {
            cursor = line.length;
          } else {
            inComment = false;
            cursor = endIdx + 2;
          }
        } else {
          const startIdx = line.indexOf('/*', cursor);
          if (startIdx === -1) {
            cleaned += line.slice(cursor);
            cursor = line.length;
          } else {
            cleaned += line.slice(cursor, startIdx);
            inComment = true;
            cursor = startIdx + 2;
          }
        }
      }
      if (physicalRe.test(cleaned)) {
        badLines.push(`L${idx + 1}: ${cleaned.trim()}`);
      }
    }
    assert(
      badLines.length === 0,
      'RTL logical CSS',
      badLines.length === 0
        ? `${rel}: 0 unallowlisted physical properties`
        : `${rel}: physical properties found -> ${badLines.slice(0, 4).join(' | ')}`
    );
  }
}

/* ==========================================================================
   2. Zero unused tokens
   ========================================================================== */
function checkNoUnusedTokens() {
  console.log('\n[2] Checking zero unused --wk-* tokens...');
  const coreCss = stripCssComments(readUtf8('src/css/tokens-core.css'));
  const semanticCss = stripCssComments(readUtf8('src/css/tokens-semantic.css'));
  const declaredTokens = new Set();
  const declRe = /(--wk-[a-z0-9-]+)\s*:/g;
  let match;
  while ((match = declRe.exec(coreCss)) !== null) {
    declaredTokens.add(match[1]);
  }
  while ((match = declRe.exec(semanticCss)) !== null) {
    declaredTokens.add(match[1]);
  }

  assert(declaredTokens.size > 0, 'Tokens', `Extracted ${declaredTokens.size} --wk-* declarations from tokens-core.css & tokens-semantic.css`);

  const allCssFiles = walkFiles(path.join(ROOT_DIR, 'src/css'))
    .filter((abs) => abs.endsWith('.css'));

  const combinedCleanCss = allCssFiles
    .map((abs) => stripCssComments(fs.readFileSync(abs, 'utf8')))
    .join('\n');

  const usedTokens = new Set();
  const varRe = /var\(\s*(--wk-[a-z0-9-]+)\b/g;
  while ((match = varRe.exec(combinedCleanCss)) !== null) {
    usedTokens.add(match[1]);
  }

  const unused = [...declaredTokens].filter((token) => !usedTokens.has(token));
  assert(
    unused.length === 0,
    'Token usage',
    unused.length === 0
      ? `All ${declaredTokens.size} tokens referenced via var(--wk-...)`
      : `Unused tokens (${unused.length}): ${unused.join(', ')}`
  );
}

/* ==========================================================================
   3. Zero inline styles, <style> blocks, or extra CSS files
   ========================================================================== */
function checkNoInlineOrExtraCss() {
  console.log('\n[3] Checking zero inline styles, <style> blocks, and extra CSS files...');
  const pageFiles = fs.readdirSync(path.join(ROOT_DIR, 'pages'))
    .filter((name) => name.endsWith('.html'))
    .sort()
    .map((name) => `pages/${name}`);

  assert(pageFiles.length === 6, 'Pages count', `Found ${pageFiles.length} HTML pages in pages/`);

  for (const rel of pageFiles) {
    const html = stripHtmlComments(readUtf8(rel));
    const hasInlineStyle = /\sstyle\s*=/i.test(html);
    const hasStyleTag = /<\s*style\b/i.test(html);
    assert(!hasInlineStyle, rel, '0 inline style="..." attributes');
    assert(!hasStyleTag, rel, '0 <style> blocks');
  }

  const allCss = walkFiles(ROOT_DIR)
    .map((abs) => path.relative(ROOT_DIR, abs).replace(/\\/g, '/'))
    .filter((rel) => rel.endsWith('.css'));

  const unexpectedCss = allCss.filter(
    (rel) =>
      !rel.startsWith('src/css/') &&
      !rel.startsWith('dist/') &&
      !rel.startsWith('themes/') &&
      !rel.startsWith('extensions/') &&
      !rel.startsWith('site/css/') &&
      !rel.startsWith('assets/site/')
  );
  assert(
    unexpectedCss.length === 0,
    'CSS locations',
    unexpectedCss.length === 0
      ? `All ${allCss.length} CSS files live inside src/css/, dist/, themes/, extensions/, site/css/, or assets/site/`
      : `Unexpected CSS files outside allowed folders: ${unexpectedCss.join(', ')}`
  );
}

/* ==========================================================================
   4. Programmatic WCAG AA contrast check
   ========================================================================== */
function hexToRgb(hex) {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance([r, g, b]) {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function contrastRatio(hexA, hexB) {
  const lumA = relativeLuminance(hexToRgb(hexA));
  const lumB = relativeLuminance(hexToRgb(hexB));
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function mixHex(hexA, weightA, hexB) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const mix = [
    Math.round(r1 * weightA + r2 * (1 - weightA)),
    Math.round(g1 * weightA + g2 * (1 - weightA)),
    Math.round(b1 * weightA + b2 * (1 - weightA))
  ];
  return `#${mix.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function extractRootDeclarations(css) {
  const map = new Map();
  const rootMatch = css.match(/:root\s*\{([\s\S]*?)\}/);
  const scope = rootMatch ? rootMatch[1] : css;
  const declRe = /(--wk-[a-z0-9-]+)\s*:\s*([^;]+);/g;
  let match;
  while ((match = declRe.exec(scope)) !== null) {
    map.set(match[1], match[2].trim());
  }
  return map;
}

function resolveCssColorExpr(expr, rawDeclMap, cache, depth = 0) {
  if (!expr || depth > 12) return null;
  const trimmed = expr.trim();
  if (/^#[0-9a-fA-F]{3,6}$/.test(trimmed)) return trimmed;

  const varMatch = trimmed.match(/^var\(\s*(--wk-[a-z0-9-]+)\s*\)$/);
  if (varMatch) {
    const key = varMatch[1];
    if (cache.has(key)) return cache.get(key);
    const val = resolveCssColorExpr(rawDeclMap.get(key), rawDeclMap, cache, depth + 1);
    if (val) cache.set(key, val);
    return val;
  }

  const mixMatch = trimmed.match(/^color-mix\(\s*in\s+srgb\s*,\s*(.+?)\s+(\d+(?:\.\d+)?)%\s*,\s*(.+?)\s*\)$/i);
  if (mixMatch) {
    const hexA = resolveCssColorExpr(mixMatch[1], rawDeclMap, cache, depth + 1);
    const pctA = Number(mixMatch[2]) / 100;
    const hexB = resolveCssColorExpr(mixMatch[3], rawDeclMap, cache, depth + 1);
    if (hexA && hexB && Number.isFinite(pctA)) {
      return mixHex(hexA, pctA, hexB);
    }
  }
  return null;
}

function resolveDefaultColorMap() {
  const coreCss = stripCssComments(readUtf8('src/css/tokens-core.css'));
  const semanticCss = stripCssComments(readUtf8('src/css/tokens-semantic.css'));
  const declMap = new Map([
    ...extractRootDeclarations(coreCss),
    ...extractRootDeclarations(semanticCss)
  ]);

  const cache = new Map();
  const colorMap = new Map();
  for (const [token] of declMap.entries()) {
    if (token.startsWith('--wk-color-') || token.startsWith('--wk-role-') || token.startsWith('--wk-hue-')) {
      const hex = resolveCssColorExpr(`var(${token})`, declMap, cache);
      if (hex) {
        colorMap.set(token, hex);
      }
    }
  }
  return colorMap;
}

function extractThemeColorMap(relPath) {
  const css = stripCssComments(readUtf8(relPath));
  const colorMap = new Map();
  const hexDeclRe = /(--wk-color-[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\s*;/g;
  let match;
  while ((match = hexDeclRe.exec(css)) !== null) {
    colorMap.set(match[1], match[2]);
  }
  return colorMap;
}

function checkWcagContrast() {
  console.log('\n[4] Checking programmatic WCAG AA contrast ratios (>= 4.5:1) across core & themes...');
  const pairs = [
    ['ink', 'bg'],
    ['ink', 'surface'],
    ['ink', 'surface-subtle'],
    ['ink', 'surface-muted'],
    ['ink-muted', 'bg'],
    ['ink-muted', 'surface'],
    ['ink-muted', 'surface-subtle'],
    ['primary-ink', 'primary'],
    ['primary-ink', 'primary-hover'],
    ['ink', 'primary-soft'],
    ['accent-ink', 'accent'],
    ['accent-ink', 'accent-hover'],
    ['ink', 'accent-soft'],
    ['success-ink', 'success'],
    ['success-ink', 'success-hover'],
    ['ink', 'success-soft'],
    ['warning-ink', 'warning'],
    ['warning-ink', 'warning-hover'],
    ['ink', 'warning-soft'],
    ['danger-ink', 'danger'],
    ['danger-ink', 'danger-hover'],
    ['ink', 'danger-soft'],
    ['info-ink', 'info'],
    ['info-ink', 'info-hover'],
    ['ink', 'info-soft'],
    ['ink-inverse', 'ink']
  ];

  const themeSets = [
    ['core', resolveDefaultColorMap()],
    ['themes/default.css', extractThemeColorMap('themes/default.css')],
    ['themes/dark.css', extractThemeColorMap('themes/dark.css')],
    ['themes/mint.css', extractThemeColorMap('themes/mint.css')]
  ];

  for (const [label, colorMap] of themeSets) {
    let minRatio = Infinity;
    let failedPair = null;
    for (const [fgName, bgName] of pairs) {
      const fgHex = colorMap.get(`--wk-color-${fgName}`);
      const bgHex = colorMap.get(`--wk-color-${bgName}`);
      if (!fgHex || !bgHex) {
        failedPair = `Missing hex token for ${fgName} on ${bgName}`;
        break;
      }
      const ratio = contrastRatio(fgHex, bgHex);
      if (ratio < minRatio) {
        minRatio = ratio;
      }
      if (ratio < 4.5) {
        failedPair = `${fgName} (${fgHex}) on ${bgName} (${bgHex}) = ${ratio.toFixed(2)}:1 < 4.5:1`;
        break;
      }
    }
    assert(
      !failedPair,
      `WCAG AA (${label})`,
      failedPair || `All ${pairs.length} pairs >= 4.5:1 (min ${minRatio.toFixed(2)}:1)`
    );
  }

  // [4b] Full Palette x Mode x Hue matrix (3 palettes x 2 modes x 12 hues + roles + dark shadows)
  const matrix = buildColorMatrix();
  assert(
    matrix.ok,
    'Contrast matrix (3x2x12)',
    matrix.ok
      ? `All ${matrix.rows.length} hue states + ${matrix.roleRows.length} role states >= 4.5:1 & ${matrix.surfaceChecks.length} border/shadow sets >= 3.0:1`
      : matrix.failures.slice(0, 5).join('; ')
  );

  // [4c] Snapshot parity vs v0.6.0 + 11-step scales + custom palette CLI tests
  const snapshot = JSON.parse(readUtf8('tests/snapshots/v0.6.0-colors.json'));
  const snapDiffs = [];
  for (const s of snapshot.surfaces) {
    const cur = matrix.surfaceChecks.find((x) => x.palette === s.palette && x.mode === s.mode);
    for (const k of ['paper', 'surface', 'textInk', 'border', 'shadow']) {
      if (!cur || cur[k] !== s[k]) snapDiffs.push(`${s.palette}/${s.mode}.${k}:${s[k]}!=${cur?.[k]}`);
    }
  }
  for (const h of snapshot.hues) {
    const cur = matrix.rows.find((x) => x.palette === h.palette && x.mode === h.mode && x.hue === h.hue);
    for (const k of ['fill', 'onFill', 'ink']) {
      if (!cur || cur[k] !== h[k]) snapDiffs.push(`${h.palette}/${h.mode}/${h.hue}.${k}:${h[k]}!=${cur?.[k]}`);
    }
  }
  for (const r of snapshot.roles) {
    const cur = matrix.roleRows.find((x) => x.palette === r.palette && x.mode === r.mode && x.role === r.role);
    for (const k of ['fill', 'onFill', 'ink']) {
      if (!cur || cur[k] !== r[k]) snapDiffs.push(`${r.palette}/${r.mode}/role:${r.role}.${k}:${r[k]}!=${cur?.[k]}`);
    }
  }
  assert(
    snapDiffs.length === 0,
    'Color snapshot v0.6.0',
    snapDiffs.length === 0
      ? 'All shipped surfaces, 72 hue states, and 36 role states match tests/snapshots/v0.6.0-colors.json 100%'
      : `Snapshot mismatch: ${snapDiffs.slice(0, 5).join('; ')}`
  );

  const scalesCss = readUtf8('src/css/colors/scales.css');
  const shipped = loadShippedPalettes();
  const scaleIssues = [];
  for (const pal of shipped) {
    const { scales } = evaluatePaletteContrast(pal);
    for (const hue of HUE_NAMES) {
      const ramp = scales[hue];
      if (!ramp) { scaleIssues.push(`${pal.id}/${hue} missing ramp`); continue; }
      if (ramp[400] !== pal.modes.light.hues[hue].fill.toUpperCase()) scaleIssues.push(`${pal.id}/${hue}.400 anchor mismatch`);
      if (ramp[700] !== pal.modes.light.hues[hue].ink.toUpperCase()) scaleIssues.push(`${pal.id}/${hue}.700 anchor mismatch`);
      if (ramp[300] !== pal.modes.dark.hues[hue].ink.toUpperCase()) scaleIssues.push(`${pal.id}/${hue}.300 anchor mismatch`);
      for (const step of SCALE_STEPS) {
        if (!scalesCss.includes(`--wk-hue-${hue}-${step}: ${ramp[step]};`)) {
          scaleIssues.push(`${pal.id}/${hue}-${step} missing in scales.css`);
          break;
        }
      }
    }
  }
  assert(
    scaleIssues.length === 0,
    '11-step OKLCH scales',
    scaleIssues.length === 0
      ? `All 3 palettes x 12 hues x 11 steps (${3 * 12 * 11} tokens) generated with exact 300/400/700 anchors`
      : `Scale issues: ${scaleIssues.slice(0, 5).join('; ')}`
  );

  // CLI: check + build on palettes/example-custom.json
  try {
    const checkOut = execFileSync(process.execPath, ['scripts/palette.mjs', 'check', 'palettes/example-custom.json'], {
      cwd: ROOT_DIR,
      encoding: 'utf8'
    });
    assert(
      /WARNING danger \/ light:/i.test(checkOut),
      'Palette CLI check',
      'palettes/example-custom.json exited 0 and reported warning for danger / light'
    );
  } catch (err) {
    fail('Palette CLI check', err.message || String(err));
  }

  const tmpCustomCss = path.join(os.tmpdir(), `wakuframe-sunset-${process.pid}.css`);
  try {
    execFileSync(process.execPath, ['scripts/palette.mjs', 'build', 'palettes/example-custom.json', '--out', tmpCustomCss], {
      cwd: ROOT_DIR,
      encoding: 'utf8'
    });
    const customCss = fs.readFileSync(tmpCustomCss, 'utf8');
    const hasSelector = customCss.includes('[data-wk-palette="sunset"]');
    const hasSteps = customCss.includes('--wk-hue-blue-50:') && customCss.includes('--wk-hue-blue-950:');
    assert(hasSelector && hasSteps, 'Palette CLI build', 'Generated custom sunset theme CSS with 11-step OKLCH scales');
  } catch (err) {
    fail('Palette CLI build', err.message || String(err));
  } finally {
    if (fs.existsSync(tmpCustomCss)) {
      fs.unlinkSync(tmpCustomCss);
    }
  }
}

/* ==========================================================================
   5. HTML integrity across all 6 pages/*.html
   ========================================================================== */
function extractCssClassesFromFile(relPath) {
  const css = stripCssComments(readUtf8(relPath));
  const noStrings = css.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
  const classSet = new Set();
  const classRe = /\.(wk-[a-zA-Z0-9_-]+)/g;
  let match;
  while ((match = classRe.exec(noStrings)) !== null) {
    classSet.add(match[1]);
  }
  return classSet;
}

function extractCssClassesFromDist() {
  return extractCssClassesFromFile('dist/wakuframe.css');
}

function extractIconNames() {
  const iconsJs = readUtf8('src/js/icons.js');
  const iconSet = new Set();
  const re = /\[\s*'([a-z0-9-]+)'\s*,/g;
  let match;
  while ((match = re.exec(iconsJs)) !== null) {
    iconSet.add(match[1]);
  }
  return iconSet;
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

function checkHtmlIntegrity() {
  console.log('\n[5] Checking HTML integrity across all 6 pages/*.html...');
  const validIcons = extractIconNames();
  assert(validIcons.size === 34, 'Icons inventory', `Loaded ${validIcons.size} icons from src/js/icons.js`);

  const validClasses = extractCssClassesFromDist();
  assert(validClasses.size > 0, 'CSS class inventory', `Loaded ${validClasses.size} .wk-* selectors from dist/wakuframe.css`);

  const config = JSON.parse(readUtf8('wakuframe.config.json'));
  const pageFiles = fs.readdirSync(path.join(ROOT_DIR, 'pages'))
    .filter((name) => name.endsWith('.html'))
    .sort()
    .map((name) => `pages/${name}`);

  for (const rel of pageFiles) {
    const html = stripHtmlComments(readUtf8(rel));
    const ids = new Map();
    const duplicateIds = [];
    const invalidIcons = [];
    const brokenLinks = [];
    const undefinedClasses = [];
    const idRefsToCheck = [];
    const anchorTargetsToCheck = [];

    let hasBrand = false;
    let hasBrandShort = false;
    let hasYear = false;
    let hasVersion = false;
    let hasPageTitleMeta = false;
    let hasShell = false;

    const linkedStylesheets = [];
    const linkRe = /<link\b([^>]*)>/gi;
    let linkMatch;
    while ((linkMatch = linkRe.exec(html)) !== null) {
      const linkAttrs = parseAttributes(linkMatch[1]);
      if ((linkAttrs.rel || '').toLowerCase() === 'stylesheet' && linkAttrs.href) {
        const resolvedCss = path.resolve(ROOT_DIR, path.dirname(rel), linkAttrs.href.trim());
        if (fs.existsSync(resolvedCss)) {
          linkedStylesheets.push(path.relative(ROOT_DIR, resolvedCss).replace(/\\/g, '/'));
        }
      }
    }
    const pageValidClasses = new Set(validClasses);
    for (const cssRel of linkedStylesheets) {
      for (const cls of extractCssClassesFromFile(cssRel)) {
        pageValidClasses.add(cls);
      }
    }

    const tagRe = /<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g;
    let tagMatch;
    while ((tagMatch = tagRe.exec(html)) !== null) {
      const tagName = tagMatch[1].toLowerCase();
      const attrStr = tagMatch[2];
      const attrs = parseAttributes(attrStr);

      if (attrs.id) {
        if (ids.has(attrs.id)) {
          duplicateIds.push(attrs.id);
        } else {
          ids.set(attrs.id, tagName);
        }
      }

      if (attrs.class) {
        const tokens = attrs.class.split(/\s+/).filter(Boolean);
        for (const cls of tokens) {
          if (cls === 'wk-shell') {
            hasShell = true;
          }
          if (cls.startsWith('wk-') && !pageValidClasses.has(cls)) {
            undefinedClasses.push(cls);
          }
        }
      }

      if (tagName === 'use' && (attrs.href || attrs['xlink:href'])) {
        const ref = attrs.href || attrs['xlink:href'];
        if (!ref.startsWith('#wk-icon-')) {
          invalidIcons.push(ref);
        } else {
          const iconName = ref.slice('#wk-icon-'.length);
          if (!validIcons.has(iconName)) {
            invalidIcons.push(ref);
          }
        }
      }

      if ((tagName === 'a' || tagName === 'link') && attrs.href) {
        const href = attrs.href.trim();
        if (href && !href.startsWith('http://') && !href.startsWith('https://') && !href.startsWith('mailto:')) {
          if (href.startsWith('#')) {
            if (href.length > 1) {
              anchorTargetsToCheck.push({ attr: 'href', target: href.slice(1) });
            }
          } else {
            const [filePart, hashPart] = href.split('#');
            const resolved = path.resolve(ROOT_DIR, path.dirname(rel), filePart);
            if (!fs.existsSync(resolved)) {
              brokenLinks.push(`${tagName}[href="${href}"]`);
            } else if (hashPart && filePart === path.basename(rel)) {
              anchorTargetsToCheck.push({ attr: 'href', target: hashPart });
            }
          }
        }
      }

      if (tagName === 'script' && attrs.src) {
        const src = attrs.src.trim();
        if (!src.startsWith('http://') && !src.startsWith('https://')) {
          const resolved = path.resolve(ROOT_DIR, path.dirname(rel), src);
          if (!fs.existsSync(resolved)) {
            brokenLinks.push(`script[src="${src}"]`);
          }
        }
      }

      if (attrs.for) {
        idRefsToCheck.push({ attr: 'for', target: attrs.for });
      }
      if (attrs['data-wk-modal-open']) {
        idRefsToCheck.push({ attr: 'data-wk-modal-open', target: attrs['data-wk-modal-open'].replace(/^#/, '') });
      }
      for (const ariaAttr of ['aria-labelledby', 'aria-controls', 'aria-describedby']) {
        if (attrs[ariaAttr]) {
          for (const token of attrs[ariaAttr].split(/\s+/).filter(Boolean)) {
            idRefsToCheck.push({ attr: ariaAttr, target: token });
          }
        }
      }

      if ('data-wk-brand' in attrs) hasBrand = true;
      if ('data-wk-brand-short' in attrs) hasBrandShort = true;
      if ('data-wk-year' in attrs) hasYear = true;
      if ('data-wk-version' in attrs) hasVersion = true;
      if (tagName === 'meta' && attrs.name === 'wk-page-title' && attrs.content) {
        hasPageTitleMeta = true;
      }
    }

    const brokenIdRefs = [...idRefsToCheck, ...anchorTargetsToCheck]
      .filter((entry) => !ids.has(entry.target))
      .map((entry) => `${entry.attr}="${entry.target}"`);

    assert(duplicateIds.length === 0, rel, duplicateIds.length === 0 ? '0 duplicate IDs' : `Duplicate IDs: ${duplicateIds.join(', ')}`);
    assert(brokenIdRefs.length === 0, rel, brokenIdRefs.length === 0 ? 'All ID/ARIA/modal/anchor targets resolve' : `Broken ID refs: ${brokenIdRefs.join(', ')}`);
    assert(invalidIcons.length === 0, rel, invalidIcons.length === 0 ? 'All #wk-icon-* references valid' : `Invalid icon refs: ${invalidIcons.join(', ')}`);
    assert(brokenLinks.length === 0, rel, brokenLinks.length === 0 ? 'All relative .html/.css/.js links exist' : `Broken links: ${brokenLinks.join(', ')}`);
    assert(undefinedClasses.length === 0, rel, undefinedClasses.length === 0 ? 'All wk-* classes defined in dist/wakuframe.css' : `Undefined classes: ${[...new Set(undefinedClasses)].join(', ')}`);
    assert(
      hasBrand && hasBrandShort && hasYear && hasPageTitleMeta && (!hasShell || hasVersion),
      rel,
      `Hydration hooks present (brand=${hasBrand}, short=${hasBrandShort}, year=${hasYear}, version=${hasVersion}, metaTitle=${hasPageTitleMeta}, shell=${hasShell})`
    );
    assert(
      html.includes(`>${config.brandName}<`) && html.includes(`>${config.brandShort}<`),
      rel,
      'Static fallback brand text matches wakuframe.config.json'
    );
  }
}

/* ==========================================================================
   6. JS syntax & mocked-DOM behavioral/keyboard tests
   ========================================================================== */
async function checkJsSyntax() {
  console.log('\n[6] Checking JS syntax, @layer headers, ESM & TypeScript artifacts...');
  const componentJs = fs.existsSync(path.join(ROOT_DIR, 'dist/components'))
    ? fs.readdirSync(path.join(ROOT_DIR, 'dist/components')).filter((f) => f.endsWith('.js')).sort().map((f) => `dist/components/${f}`)
    : [];

  const jsFiles = [
    ...fs.readdirSync(path.join(ROOT_DIR, 'src/js')).filter((f) => f.endsWith('.js')).sort().map((f) => `src/js/${f}`),
    'extensions/callout/callout.js',
    'dist/wakuframe.js',
    'dist/wakuframe.min.js',
    ...componentJs
  ];

  for (const rel of jsFiles) {
    try {
      new vm.Script(readUtf8(rel), { filename: rel });
      pass('JS syntax', rel);
    } catch (err) {
      fail('JS syntax', `${rel}: ${err.message}`);
    }
  }

  const esmText = fs.existsSync(path.join(ROOT_DIR, 'dist/wakuframe.esm.js')) ? readUtf8('dist/wakuframe.esm.js') : '';
  let esmMod = null;
  try {
    esmMod = await import(pathToFileURL(path.join(ROOT_DIR, 'dist/wakuframe.esm.js')).href);
  } catch (err) {
    fail('ESM wrapper', `Failed to import dist/wakuframe.esm.js: ${err.message}`);
  }
  const esmExpected = [
    'init', 'destroy', 'register', 'initSidebar', 'initDropdowns',
    'initModals', 'initTabs', 'initToasts', 'toast', 'openModal',
    'closeModal', 'initIcons', 'applyConfig'
  ];
  assert(
    esmText.length > 0 &&
      !!esmMod &&
      !!esmMod.default &&
      esmExpected.every((fn) => typeof esmMod[fn] === 'function'),
    'ESM wrapper',
    'dist/wakuframe.esm.js imports cleanly and exports default Wakuframe + all named APIs'
  );
  delete globalThis.Wakuframe;

  const dtsText = fs.existsSync(path.join(ROOT_DIR, 'dist/wakuframe.d.ts')) ? readUtf8('dist/wakuframe.d.ts') : '';
  const dtsChecks = ['WakuframeApi', 'WakuframePlugin', 'ToastOptions', 'WakuframeConfig', 'wk:modal:open', 'wk:tab:change'];
  assert(
    dtsText.length > 0 && dtsChecks.every((token) => dtsText.includes(token)),
    'TypeScript types',
    'dist/wakuframe.d.ts declares WakuframeApi, WakuframePlugin, ToastOptions, WakuframeConfig, and custom events'
  );

  const layerHeader = '@layer tokens, base, layout, components, utilities, overrides;';
  for (const rel of [
    'dist/wakuframe.css',
    'dist/wakuframe-core.css',
    'dist/components/forms.css',
    'dist/components/data-display.css',
    'dist/components/feedback.css',
    'dist/components/bottom-nav.css',
    'dist/components/nav-submenu.css'
  ]) {
    const css = fs.existsSync(path.join(ROOT_DIR, rel)) ? readUtf8(rel) : '';
    assert(css.includes(layerHeader), '@layer header', `${rel} declares full @layer ordering`);
  }
}

function createMockEnvironment() {
  const activeTimers = new Map();
  let nextTimerId = 1;

  function splitSelectorList(selector) {
    const parts = [];
    let current = '';
    let parenDepth = 0;
    let bracketDepth = 0;
    for (let i = 0; i < selector.length; i++) {
      const ch = selector[i];
      if (ch === '(') parenDepth++;
      else if (ch === ')') parenDepth--;
      else if (ch === '[') bracketDepth++;
      else if (ch === ']') bracketDepth--;
      if (ch === ',' && parenDepth === 0 && bracketDepth === 0) {
        parts.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.trim()) parts.push(current.trim());
    return parts;
  }

  function matchCompound(el, compound) {
    if (!el || el.nodeType !== 1) return false;
    let rest = compound.trim();

    // Handle :not(...)
    const notMatches = [];
    rest = rest.replace(/:not\(([^)]+)\)/g, (_, inner) => {
      notMatches.push(inner.trim());
      return '';
    });
    for (const negated of notMatches) {
      if (matchCompound(el, negated)) {
        return false;
      }
    }

    // Tag prefix
    const tagMatch = rest.match(/^([a-zA-Z*][a-zA-Z0-9-]*)/);
    if (tagMatch) {
      const tag = tagMatch[1].toLowerCase();
      if (tag !== '*' && el.tagName.toLowerCase() !== tag) {
        return false;
      }
      rest = rest.slice(tagMatch[0].length);
    }

    while (rest.length > 0) {
      if (rest[0] === '#') {
        const m = rest.match(/^#([a-zA-Z0-9_-]+)/);
        if (!m || el.id !== m[1]) return false;
        rest = rest.slice(m[0].length);
      } else if (rest[0] === '.') {
        const m = rest.match(/^\.([a-zA-Z0-9_-]+)/);
        if (!m || !el.classList.contains(m[1])) return false;
        rest = rest.slice(m[0].length);
      } else if (rest[0] === '[') {
        const end = rest.indexOf(']');
        if (end < 0) return false;
        const inner = rest.slice(1, end).trim();
        const eqIdx = inner.indexOf('=');
        if (eqIdx < 0) {
          if (!el.hasAttribute(inner)) return false;
        } else {
          const attrName = inner.slice(0, eqIdx).trim();
          const expected = inner.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
          if (el.getAttribute(attrName) !== expected) return false;
        }
        rest = rest.slice(end + 1);
      } else {
        return false;
      }
    }
    return true;
  }

  function matchesSingleSelector(el, selector) {
    const tokens = selector.trim().split(/\s+/);
    if (!tokens.length) return false;
    if (!matchCompound(el, tokens[tokens.length - 1])) {
      return false;
    }
    let current = el.parentNode;
    for (let i = tokens.length - 2; i >= 0; i--) {
      const needed = tokens[i];
      if (needed === '>') {
        continue;
      }
      const isDirectChild = i + 1 < tokens.length && tokens[i + 1] === '>';
      if (isDirectChild) {
        if (!current || !matchCompound(current, needed)) return false;
        current = current.parentNode;
      } else {
        while (current && !matchCompound(current, needed)) {
          current = current.parentNode;
        }
        if (!current) return false;
        current = current.parentNode;
      }
    }
    return true;
  }

  function matchesSelector(el, selector) {
    return splitSelectorList(selector).some((sel) => matchesSingleSelector(el, sel));
  }

  class MockEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.key = init.key || '';
      this.shiftKey = !!init.shiftKey;
      this.bubbles = init.bubbles !== false;
      this.defaultPrevented = false;
      this.propagationStopped = false;
      this.target = null;
      this.currentTarget = null;
    }
    preventDefault() {
      this.defaultPrevented = true;
    }
    stopPropagation() {
      this.propagationStopped = true;
    }
  }

  class MockClassList {
    constructor(el) {
      this.el = el;
    }
    _list() {
      const raw = this.el._attrs.get('class') || '';
      return raw ? raw.split(/\s+/).filter(Boolean) : [];
    }
    _save(arr) {
      this.el._attrs.set('class', arr.join(' '));
    }
    add(...names) {
      const arr = this._list();
      for (const n of names) {
        if (n && !arr.includes(n)) arr.push(n);
      }
      this._save(arr);
    }
    remove(...names) {
      const arr = this._list().filter((n) => !names.includes(n));
      this._save(arr);
    }
    contains(name) {
      return this._list().includes(name);
    }
    toggle(name, force) {
      const has = this.contains(name);
      const next = force === undefined ? !has : !!force;
      if (next) this.add(name);
      else this.remove(name);
      return next;
    }
  }

  let doc;

  class MockElement {
    constructor(tagName, ownerDocument) {
      this.nodeType = 1;
      this.tagName = tagName.toUpperCase();
      this.ownerDocument = ownerDocument;
      this._attrs = new Map();
      this._children = [];
      this.parentNode = null;
      this._listeners = new Map();
      this._textContent = '';
      this._innerHTML = '';
      this.classList = new MockClassList(this);
      this.hidden = false;
      this.disabled = false;
    }
    get id() {
      return this.getAttribute('id') || '';
    }
    set id(val) {
      this.setAttribute('id', String(val));
    }
    get className() {
      return this.getAttribute('class') || '';
    }
    set className(val) {
      this.setAttribute('class', String(val));
    }
    get type() {
      return this.getAttribute('type') || '';
    }
    set type(val) {
      this.setAttribute('type', String(val));
    }
    get children() {
      return this._children;
    }
    get firstChild() {
      return this._children[0] || null;
    }
    get textContent() {
      if (this._children.length === 0) return this._textContent;
      return this._children.map((c) => c.textContent).join('');
    }
    set textContent(val) {
      this._children = [];
      this._textContent = val == null ? '' : String(val);
    }
    get innerHTML() {
      return this._innerHTML;
    }
    set innerHTML(val) {
      this._innerHTML = String(val);
      this._children = [];
      // Parse <symbol id="..."> tags for SVG sprite verification
      const symRe = /<symbol\b([^>]*)>/g;
      let m;
      while ((m = symRe.exec(this._innerHTML)) !== null) {
        const sym = new MockElement('symbol', this.ownerDocument);
        const attrs = parseAttributes(m[1]);
        for (const [k, v] of Object.entries(attrs)) {
          sym.setAttribute(k, v);
        }
        this.appendChild(sym);
      }
    }
    get offsetParent() {
      if (this.hidden || this.hasAttribute('hidden')) return null;
      let cur = this.parentNode;
      while (cur && cur.nodeType === 1) {
        if (cur.hidden || cur.hasAttribute('hidden')) return null;
        cur = cur.parentNode;
      }
      return doc.body;
    }
    getClientRects() {
      return this.offsetParent ? [{ width: 10, height: 10 }] : [];
    }
    setAttribute(name, value) {
      const key = String(name).toLowerCase();
      this._attrs.set(key, String(value));
      if (key === 'hidden') this.hidden = true;
      if (key === 'disabled') this.disabled = true;
    }
    getAttribute(name) {
      const key = String(name).toLowerCase();
      return this._attrs.has(key) ? this._attrs.get(key) : null;
    }
    hasAttribute(name) {
      return this._attrs.has(String(name).toLowerCase());
    }
    removeAttribute(name) {
      const key = String(name).toLowerCase();
      this._attrs.delete(key);
      if (key === 'hidden') this.hidden = false;
      if (key === 'disabled') this.disabled = false;
    }
    appendChild(child) {
      if (child.parentNode) {
        child.parentNode.removeChild(child);
      }
      child.parentNode = this;
      this._children.push(child);
      return child;
    }
    insertBefore(newNode, refNode) {
      if (!refNode) return this.appendChild(newNode);
      if (newNode.parentNode) {
        newNode.parentNode.removeChild(newNode);
      }
      const idx = this._children.indexOf(refNode);
      newNode.parentNode = this;
      if (idx < 0) this._children.push(newNode);
      else this._children.splice(idx, 0, newNode);
      return newNode;
    }
    removeChild(child) {
      const idx = this._children.indexOf(child);
      if (idx >= 0) {
        this._children.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }
    contains(node) {
      let cur = node;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentNode;
      }
      return false;
    }
    closest(selector) {
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (matchesSelector(cur, selector)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }
    matches(selector) {
      return matchesSelector(this, selector);
    }
    querySelectorAll(selector) {
      const out = [];
      const visit = (node) => {
        for (const child of node._children) {
          if (matchesSelector(child, selector)) {
            out.push(child);
          }
          visit(child);
        }
      };
      visit(this);
      return out;
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
    focus() {
      this.ownerDocument.activeElement = this;
    }
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    }
    removeEventListener(type, fn) {
      const list = this._listeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    }
    dispatchEvent(event) {
      if (!event.target) event.target = this;
      let cur = this;
      while (cur) {
        event.currentTarget = cur;
        const handlers = cur._listeners ? (cur._listeners.get(event.type) || []) : [];
        for (const fn of [...handlers]) {
          fn.call(cur, event);
        }
        if (!event.bubbles || event.propagationStopped) break;
        cur = cur.parentNode;
      }
      return !event.defaultPrevented;
    }
  }

  doc = {
    nodeType: 9,
    readyState: 'complete',
    title: '',
    activeElement: null,
    _listeners: new Map(),
    createElement(tag) {
      return new MockElement(tag, doc);
    },
    createElementNS(_ns, tag) {
      return new MockElement(tag, doc);
    },
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    },
    dispatchEvent(event) {
      if (!event.target) event.target = this.body || this.documentElement;
      event.currentTarget = this;
      const handlers = this._listeners.get(event.type) || [];
      for (const fn of [...handlers]) {
        fn.call(this, event);
      }
      return !event.defaultPrevented;
    },
    querySelectorAll(selector) {
      return this.documentElement.querySelectorAll(selector);
    },
    querySelector(selector) {
      return this.documentElement.querySelector(selector);
    },
    getElementById(id) {
      const visit = (node) => {
        for (const child of node._children) {
          if (child.id === id) return child;
          const found = visit(child);
          if (found) return found;
        }
        return null;
      };
      return visit(this.documentElement);
    }
  };

  doc.documentElement = new MockElement('html', doc);
  doc.head = new MockElement('head', doc);
  doc.body = new MockElement('body', doc);
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);
  doc.activeElement = doc.body;

  // Hook document-level event bubbling from body up to document
  const origBodyDispatch = doc.body.dispatchEvent.bind(doc.body);
  doc.body.dispatchEvent = (event) => {
    const res = origBodyDispatch(event);
    if (event.bubbles && !event.propagationStopped) {
      doc.dispatchEvent(event);
    }
    return res;
  };
  doc.documentElement.parentNode = doc;

  const storageData = new Map();
  const win = {
    innerWidth: 1280,
    document: doc,
    localStorage: {
      getItem: (k) => (storageData.has(k) ? storageData.get(k) : null),
      setItem: (k, v) => storageData.set(k, String(v)),
      removeItem: (k) => storageData.delete(k)
    },
    _listeners: new Map(),
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    },
    dispatchEvent(event) {
      const handlers = this._listeners.get(event.type) || [];
      for (const fn of [...handlers]) {
        fn.call(this, event);
      }
    },
    setTimeout(fn, delay) {
      const id = nextTimerId++;
      activeTimers.set(id, { fn, delay });
      return id;
    },
    clearTimeout(id) {
      activeTimers.delete(id);
    }
  };
  win.window = win;
  win.MockEvent = MockEvent;
  win.CustomEvent = class MockCustomEvent extends MockEvent {
    constructor(type, init = {}) {
      super(type, init);
      this.detail = init.detail || {};
    }
  };

  return { win, doc, MockEvent, activeTimers };
}

function el(doc, tag, attrs = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') {
      node.textContent = v;
    } else if (k === 'disabled' && v) {
      node.setAttribute('disabled', '');
      node.disabled = true;
    } else if (k === 'hidden' && v) {
      node.setAttribute('hidden', '');
      node.hidden = true;
    } else {
      node.setAttribute(k, v);
    }
  }
  for (const child of children) {
    node.appendChild(child);
  }
  return node;
}

function checkBehavioralDom() {
  console.log('\n[7] Running mocked-DOM behavioral & keyboard tests on dist/wakuframe.js...');
  const config = JSON.parse(readUtf8('wakuframe.config.json'));
  const { win, doc, MockEvent, activeTimers } = createMockEnvironment();

  // Build test DOM
  doc.head.appendChild(el(doc, 'meta', { name: 'wk-page-title', content: 'QA Harness' }));

  const brandEl = el(doc, 'strong', { 'data-wk-brand': '', text: 'OldBrand' });
  const shortEl = el(doc, 'span', { 'data-wk-brand-short': '', text: 'OB' });
  const taglineEl = el(doc, 'span', { 'data-wk-tagline': '', text: 'OldTagline' });
  const versionEl = el(doc, 'span', { 'data-wk-version': '', text: '0.0.0' });
  const yearEl = el(doc, 'span', { 'data-wk-year': '', text: '1999' });

  const collapseBtn = el(doc, 'button', { type: 'button', 'data-wk-sidebar-collapse': '', 'aria-expanded': 'true' });
  const toggleBtn = el(doc, 'button', { type: 'button', 'data-wk-sidebar-toggle': '', 'aria-expanded': 'false' });
  const closeSidebarBtn = el(doc, 'button', { type: 'button', 'data-wk-sidebar-close': '' });
  const sidebarNavLink = el(doc, 'a', { href: '#qa', class: 'wk-nav-link', text: 'QA Link' });
  const sidebar = el(doc, 'aside', { class: 'wk-sidebar', id: 'wk-sidebar' }, [closeSidebarBtn, sidebarNavLink]);
  const backdrop = el(doc, 'div', { class: 'wk-sidebar-backdrop' });

  const ddToggle = el(doc, 'button', { type: 'button', 'data-wk-dropdown-toggle': '' });
  const ddItem1 = el(doc, 'button', { type: 'button', class: 'wk-dropdown-item', text: 'First' });
  const ddItem2 = el(doc, 'button', { type: 'button', class: 'wk-dropdown-item', text: 'Second' });
  const ddItem3 = el(doc, 'button', { type: 'button', class: 'wk-dropdown-item', text: 'Third' });
  const ddMenu = el(doc, 'div', { class: 'wk-dropdown-menu', 'data-wk-dropdown-menu': '' }, [ddItem1, ddItem2, ddItem3]);
  const dropdown = el(doc, 'div', { class: 'wk-dropdown', 'data-wk-dropdown': '' }, [ddToggle, ddMenu]);

  const modalOpenBtn = el(doc, 'button', { type: 'button', 'data-wk-modal-open': 'qa-modal', text: 'Open Modal' });
  const modalFirstBtn = el(doc, 'button', { type: 'button', text: 'First Focusable' });
  const modalLastBtn = el(doc, 'button', { type: 'button', 'data-wk-modal-close': '', text: 'Close Modal' });
  const modalDialog = el(doc, 'div', { class: 'wk-modal-dialog' }, [modalFirstBtn, modalLastBtn]);
  const modal = el(doc, 'div', { class: 'wk-modal', id: 'qa-modal' }, [modalDialog]);

  const tab1 = el(doc, 'button', { type: 'button', role: 'tab', class: 'wk-tab wk-tab--active', 'aria-selected': 'true', 'aria-controls': 'qa-panel-1', text: 'Tab 1' });
  const tab2 = el(doc, 'button', { type: 'button', role: 'tab', class: 'wk-tab', 'aria-selected': 'false', 'aria-controls': 'qa-panel-2', text: 'Tab 2' });
  const tab3 = el(doc, 'button', { type: 'button', role: 'tab', class: 'wk-tab', 'aria-selected': 'false', 'aria-controls': 'qa-panel-3', text: 'Tab 3' });
  const panel1 = el(doc, 'div', { id: 'qa-panel-1', role: 'tabpanel' });
  const panel2 = el(doc, 'div', { id: 'qa-panel-2', role: 'tabpanel', hidden: true });
  const panel3 = el(doc, 'div', { id: 'qa-panel-3', role: 'tabpanel', hidden: true });
  const tabsWrap = el(doc, 'div', { 'data-wk-tabs': '' }, [
    el(doc, 'div', { role: 'tablist' }, [tab1, tab2, tab3]),
    panel1,
    panel2,
    panel3
  ]);

  const toastTrigger = el(doc, 'button', {
    type: 'button',
    'data-wk-toast-trigger': '',
    'data-wk-toast-title': 'Trigger Title',
    'data-wk-toast-message': 'Triggered cleanly',
    'data-wk-toast-variant': 'success',
    'data-wk-toast-duration': '0'
  });

  const alertCloseBtn = el(doc, 'button', { type: 'button', 'data-wk-alert-close': '' });
  const alertBox = el(doc, 'div', { class: 'wk-alert' }, [alertCloseBtn]);

  const tooltipBtn = el(doc, 'button', { type: 'button', class: 'wk-btn wk-tooltip', 'data-wk-tooltip': 'Helpful hint' });

  const outsideArea = el(doc, 'div', { class: 'wk-outside' });

  const shell = el(doc, 'div', { class: 'wk-shell' }, [
    sidebar,
    backdrop,
    brandEl,
    shortEl,
    taglineEl,
    versionEl,
    yearEl,
    collapseBtn,
    toggleBtn,
    dropdown,
    modalOpenBtn,
    modal,
    tabsWrap,
    toastTrigger,
    alertBox,
    tooltipBtn,
    outsideArea
  ]);
  doc.body.appendChild(shell);

  // Track custom wk:* events bubbling to document
  const capturedEvents = new Map();
  for (const evtName of [
    'wk:sidebar:open',
    'wk:sidebar:close',
    'wk:dropdown:open',
    'wk:dropdown:close',
    'wk:modal:open',
    'wk:modal:close',
    'wk:tab:change',
    'wk:toast:show',
    'wk:callout:dismiss'
  ]) {
    capturedEvents.set(evtName, []);
    doc.addEventListener(evtName, (e) => capturedEvents.get(evtName).push(e.detail));
  }

  // Execute dist/wakuframe.js + extensions/callout/callout.js in clean VM context
  const context = vm.createContext(win);
  const bundleCode = readUtf8('dist/wakuframe.js');
  vm.runInContext(bundleCode, context, { filename: 'dist/wakuframe.js' });
  vm.runInContext(readUtf8('extensions/callout/callout.js'), context, { filename: 'extensions/callout/callout.js' });

  // 7.1 Config & brand hydration
  assert(
    doc.title === `QA Harness \u2014 ${config.brandName}`,
    'Config hydration',
    `document.title hydrated to "${doc.title}"`
  );
  assert(
    brandEl.textContent === config.brandName &&
      shortEl.textContent === config.brandShort &&
      taglineEl.textContent === config.tagline &&
      versionEl.textContent === config.version &&
      yearEl.textContent === config.copyrightYear,
    'Config hydration',
    'Hydrated [data-wk-brand], [data-wk-brand-short], [data-wk-tagline], [data-wk-version], [data-wk-year]'
  );

  // 7.2 SVG sprite injection (idempotent, 34 symbols)
  const sprite1 = doc.getElementById('wk-icon-sprite');
  const symbolsCount1 = sprite1 ? sprite1.querySelectorAll('symbol').length : 0;
  win.Wakuframe.initIcons();
  const spritesCount = doc.querySelectorAll('#wk-icon-sprite').length;
  assert(
    spritesCount === 1 && symbolsCount1 === 34,
    'SVG sprite',
    `Idempotent single #wk-icon-sprite injected with ${symbolsCount1} <symbol> icons`
  );

  // 7.3 Sidebar desktop collapse & mobile drawer
  collapseBtn.dispatchEvent(new MockEvent('click'));
  assert(
    shell.classList.contains('wk-shell--collapsed') && collapseBtn.getAttribute('aria-expanded') === 'false',
    'Sidebar desktop',
    'Collapse click sets .wk-shell--collapsed and aria-expanded="false"'
  );
  collapseBtn.dispatchEvent(new MockEvent('click'));
  assert(
    !shell.classList.contains('wk-shell--collapsed') && collapseBtn.getAttribute('aria-expanded') === 'true',
    'Sidebar desktop',
    'Second collapse click expands shell and sets aria-expanded="true"'
  );

  win.innerWidth = 640;
  toggleBtn.dispatchEvent(new MockEvent('click'));
  assert(
    sidebar.classList.contains('wk-sidebar--open') &&
      doc.body.classList.contains('wk-body-locked') &&
      toggleBtn.getAttribute('aria-expanded') === 'true',
    'Sidebar drawer',
    'Mobile toggle opens drawer, locks body, sets aria-expanded="true"'
  );

  doc.dispatchEvent(new MockEvent('keydown', { key: 'Escape' }));
  assert(
    !sidebar.classList.contains('wk-sidebar--open') &&
      !doc.body.classList.contains('wk-body-locked') &&
      doc.activeElement === toggleBtn,
    'Sidebar drawer',
    'Escape closes drawer, unlocks body, and restores focus to toggle'
  );

  toggleBtn.dispatchEvent(new MockEvent('click'));
  backdrop.dispatchEvent(new MockEvent('click'));
  assert(
    !sidebar.classList.contains('wk-sidebar--open') && !doc.body.classList.contains('wk-body-locked'),
    'Sidebar drawer',
    'Backdrop click closes mobile drawer and unlocks body'
  );

  toggleBtn.dispatchEvent(new MockEvent('click'));
  sidebarNavLink.dispatchEvent(new MockEvent('click'));
  assert(
    !sidebar.classList.contains('wk-sidebar--open') &&
      !doc.body.classList.contains('wk-body-locked') &&
      doc.activeElement === toggleBtn,
    'Sidebar drawer',
    'Clicking .wk-nav-link closes mobile drawer, unlocks body, and restores focus to toggle'
  );
  win.innerWidth = 1280;

  // 7.4 Dropdown click, ArrowDown, ArrowUp, Home, End, Escape focus restore, outside click
  ddToggle.focus();
  ddToggle.dispatchEvent(new MockEvent('click'));
  assert(
    dropdown.classList.contains('wk-dropdown--open') && ddToggle.getAttribute('aria-expanded') === 'true',
    'Dropdown',
    'Click opens dropdown and sets aria-expanded="true"'
  );

  ddToggle.dispatchEvent(new MockEvent('keydown', { key: 'ArrowDown' }));
  assert(doc.activeElement === ddItem1, 'Dropdown keyboard', 'ArrowDown on toggle focuses first item');

  ddMenu.dispatchEvent(new MockEvent('keydown', { key: 'ArrowDown' }));
  assert(doc.activeElement === ddItem2, 'Dropdown keyboard', 'ArrowDown in menu moves to second item');

  ddMenu.dispatchEvent(new MockEvent('keydown', { key: 'End' }));
  assert(doc.activeElement === ddItem3, 'Dropdown keyboard', 'End moves to last item');

  ddMenu.dispatchEvent(new MockEvent('keydown', { key: 'ArrowUp' }));
  assert(doc.activeElement === ddItem2, 'Dropdown keyboard', 'ArrowUp moves to previous item');

  ddMenu.dispatchEvent(new MockEvent('keydown', { key: 'Home' }));
  assert(doc.activeElement === ddItem1, 'Dropdown keyboard', 'Home moves to first item');

  ddMenu.dispatchEvent(new MockEvent('keydown', { key: 'Escape' }));
  assert(
    !dropdown.classList.contains('wk-dropdown--open') && doc.activeElement === ddToggle,
    'Dropdown keyboard',
    'Escape closes dropdown and restores focus to toggle'
  );

  ddToggle.dispatchEvent(new MockEvent('click'));
  outsideArea.dispatchEvent(new MockEvent('click'));
  assert(
    !dropdown.classList.contains('wk-dropdown--open'),
    'Dropdown outside click',
    'Outside click closes open dropdown'
  );

  // 7.5 Modal open trigger, Tab/Shift+Tab focus trap, Escape close + focus restore
  modalOpenBtn.focus();
  modalOpenBtn.dispatchEvent(new MockEvent('click'));
  assert(
    modal.classList.contains('wk-modal--open') &&
      modal.getAttribute('aria-hidden') === 'false' &&
      doc.body.classList.contains('wk-body-locked') &&
      doc.activeElement === modalFirstBtn,
    'Modal open',
    'Open trigger opens modal, sets aria-hidden="false", locks body, focuses first element'
  );

  // Shift+Tab on first focusable wraps to last
  doc.dispatchEvent(new MockEvent('keydown', { key: 'Tab', shiftKey: true }));
  assert(doc.activeElement === modalLastBtn, 'Modal focus trap', 'Shift+Tab on first element wraps to last');

  // Tab on last focusable wraps to first
  doc.dispatchEvent(new MockEvent('keydown', { key: 'Tab', shiftKey: false }));
  assert(doc.activeElement === modalFirstBtn, 'Modal focus trap', 'Tab on last element wraps to first');

  // Escape closes modal and restores focus
  doc.dispatchEvent(new MockEvent('keydown', { key: 'Escape' }));
  assert(
    !modal.classList.contains('wk-modal--open') &&
      modal.getAttribute('aria-hidden') === 'true' &&
      !doc.body.classList.contains('wk-body-locked') &&
      doc.activeElement === modalOpenBtn,
    'Modal close',
    'Escape closes modal, unlocks body, and restores focus to opener'
  );

  // 7.6 Tabs click + ArrowRight, ArrowLeft, Home, End
  tab2.dispatchEvent(new MockEvent('click'));
  assert(
    tab2.getAttribute('aria-selected') === 'true' &&
      tab2.getAttribute('tabindex') === '0' &&
      tab1.getAttribute('aria-selected') === 'false' &&
      tab1.getAttribute('tabindex') === '-1' &&
      !panel2.hasAttribute('hidden') &&
      panel1.hasAttribute('hidden'),
    'Tabs click',
    'Clicking Tab 2 updates aria-selected, tabindex, and hidden panels'
  );

  tab2.focus();
  tab2.dispatchEvent(new MockEvent('keydown', { key: 'ArrowRight' }));
  assert(
    doc.activeElement === tab3 && tab3.getAttribute('aria-selected') === 'true' && !panel3.hasAttribute('hidden'),
    'Tabs keyboard',
    'ArrowRight activates and focuses Tab 3'
  );

  tab3.dispatchEvent(new MockEvent('keydown', { key: 'ArrowLeft' }));
  assert(
    doc.activeElement === tab2 && tab2.getAttribute('aria-selected') === 'true' && !panel2.hasAttribute('hidden'),
    'Tabs keyboard',
    'ArrowLeft activates and focuses Tab 2'
  );

  tab2.dispatchEvent(new MockEvent('keydown', { key: 'Home' }));
  assert(
    doc.activeElement === tab1 && tab1.getAttribute('aria-selected') === 'true' && !panel1.hasAttribute('hidden'),
    'Tabs keyboard',
    'Home activates and focuses Tab 1'
  );

  tab1.dispatchEvent(new MockEvent('keydown', { key: 'End' }));
  assert(
    doc.activeElement === tab3 && tab3.getAttribute('aria-selected') === 'true' && !panel3.hasAttribute('hidden'),
    'Tabs keyboard',
    'End activates and focuses Tab 3'
  );

  // 7.7 Toast & Alert close
  const toastEl = win.Wakuframe.toast({ title: 'API Toast', message: 'Direct call', variant: 'info', duration: 0 });
  assert(
    !!toastEl && doc.querySelectorAll('.wk-toast').length === 1 && activeTimers.size === 0,
    'Toast API',
    'Wakuframe.toast({ duration: 0 }) appends toast with zero dangling timers'
  );

  toastTrigger.dispatchEvent(new MockEvent('click'));
  assert(
    doc.querySelectorAll('.wk-toast').length === 2 && activeTimers.size === 0,
    'Toast trigger',
    '[data-wk-toast-trigger] appends second toast without dangling timers'
  );

  const closeToastBtn = toastEl.querySelector('.wk-toast-close');
  closeToastBtn.dispatchEvent(new MockEvent('click'));
  assert(
    doc.querySelectorAll('.wk-toast').length === 1,
    'Toast dismiss',
    'Clicking .wk-toast-close removes toast element'
  );

  alertCloseBtn.dispatchEvent(new MockEvent('click'));
  assert(
    doc.querySelectorAll('.wk-alert').length === 0,
    'Alert dismiss',
    'Clicking [data-wk-alert-close] removes alert element'
  );

  // 7.7b Tooltip tap toggle & outside/Escape close
  tooltipBtn.dispatchEvent(new MockEvent('click'));
  assert(
    tooltipBtn.classList.contains('wk-tooltip--open'),
    'Tooltip tap',
    'Clicking .wk-tooltip[data-wk-tooltip] adds .wk-tooltip--open'
  );
  outsideArea.dispatchEvent(new MockEvent('click'));
  assert(
    !tooltipBtn.classList.contains('wk-tooltip--open'),
    'Tooltip outside click',
    'Outside click closes .wk-tooltip--open'
  );
  tooltipBtn.dispatchEvent(new MockEvent('click'));
  doc.dispatchEvent(new MockEvent('keydown', { key: 'Escape' }));
  assert(
    !tooltipBtn.classList.contains('wk-tooltip--open'),
    'Tooltip Escape',
    'Escape closes .wk-tooltip--open'
  );

  assert(activeTimers.size === 0, 'Timer hygiene', 'Zero dangling timers remain after mocked-DOM suite');

  // 7.7c Custom wk:* events verification
  for (const evtName of [
    'wk:sidebar:open',
    'wk:sidebar:close',
    'wk:dropdown:open',
    'wk:dropdown:close',
    'wk:modal:open',
    'wk:modal:close',
    'wk:tab:change',
    'wk:toast:show'
  ]) {
    const list = capturedEvents.get(evtName);
    assert(list && list.length > 0, 'Custom events', `${evtName} fired (${list ? list.length : 0}x)`);
  }

  // 7.7d Wakuframe.register, subtree init(el), and destroy(el)
  let pluginInits = 0;
  let pluginDestroys = 0;
  let lastInitRoot = null;
  let lastDestroyRoot = null;
  win.Wakuframe.register('qa-lifecycle-probe', {
    init(r) {
      pluginInits++;
      lastInitRoot = r;
    },
    destroy(r) {
      pluginDestroys++;
      lastDestroyRoot = r;
    }
  });
  assert(
    pluginInits === 1 && lastInitRoot === doc,
    'Wakuframe.register',
    'register() auto-runs init(document) when DOM is ready'
  );

  const subDdToggle = el(doc, 'button', { type: 'button', 'data-wk-dropdown-toggle': '' });
  const subDdItem = el(doc, 'button', { type: 'button', class: 'wk-dropdown-item', text: 'Sub Item' });
  const subDdMenu = el(doc, 'div', { class: 'wk-dropdown-menu', 'data-wk-dropdown-menu': '' }, [subDdItem]);
  const subDd = el(doc, 'div', { class: 'wk-dropdown', 'data-wk-dropdown': '' }, [subDdToggle, subDdMenu]);

  const subCalloutDismiss = el(doc, 'button', { type: 'button', class: 'wk-callout-close', 'data-wk-callout-dismiss': '' });
  const subCallout = el(doc, 'aside', { class: 'wk-callout' }, [subCalloutDismiss]);
  const subtree = el(doc, 'div', { class: 'wk-subtree-host' }, [subDd, subCallout]);
  doc.body.appendChild(subtree);

  win.Wakuframe.init(subtree);
  win.Wakuframe.init(subtree); // idempotent second call
  assert(
    lastInitRoot === subtree && pluginInits === 3,
    'Subtree init',
    'Wakuframe.init(subtree) runs registered plugin scoped to subtree'
  );

  subDdToggle.dispatchEvent(new MockEvent('click'));
  assert(
    subDd.classList.contains('wk-dropdown--open'),
    'Subtree dropdown',
    'Dynamically inserted dropdown opens after Wakuframe.init(subtree)'
  );

  subCalloutDismiss.dispatchEvent(new MockEvent('click'));
  assert(
    capturedEvents.get('wk:callout:dismiss').length === 1 && subtree.querySelectorAll('.wk-callout').length === 0,
    'Extension callout',
    'extensions/callout/callout.js dispatches wk:callout:dismiss and removes callout on click'
  );

  // Test destroy(subtree) tears down listeners cleanly
  const subCallout2Dismiss = el(doc, 'button', { type: 'button', class: 'wk-callout-close', 'data-wk-callout-dismiss': '' });
  const subCallout2 = el(doc, 'aside', { class: 'wk-callout' }, [subCallout2Dismiss]);
  subtree.appendChild(subCallout2);
  win.Wakuframe.init(subCallout2);
  win.Wakuframe.destroy(subtree);
  assert(
    pluginDestroys === 1 && lastDestroyRoot === subtree,
    'Subtree destroy',
    'Wakuframe.destroy(subtree) invokes registered plugin destroy(subtree)'
  );

  subDdToggle.dispatchEvent(new MockEvent('click'));
  subCallout2Dismiss.dispatchEvent(new MockEvent('click'));
  assert(
    !subDd.classList.contains('wk-dropdown--open') &&
      subtree.querySelectorAll('.wk-callout').length === 1 &&
      capturedEvents.get('wk:callout:dismiss').length === 1,
    'Subtree teardown',
    'Destroyed dropdown and callout ignore clicks after Wakuframe.destroy(subtree)'
  );

  win.Wakuframe.init(subtree);
  subDdToggle.dispatchEvent(new MockEvent('click'));
  subCallout2Dismiss.dispatchEvent(new MockEvent('click'));
  assert(
    subDd.classList.contains('wk-dropdown--open') &&
      subtree.querySelectorAll('.wk-callout').length === 0 &&
      capturedEvents.get('wk:callout:dismiss').length === 2,
    'Subtree re-init',
    'Re-calling Wakuframe.init(subtree) after destroy() cleanly rebinds controls'
  );

  // 7.8 Minified bundle smoke test in fresh mocked DOM
  const minEnv = createMockEnvironment();
  minEnv.doc.head.appendChild(el(minEnv.doc, 'meta', { name: 'wk-page-title', content: 'Minified Smoke' }));
  const minBrand = el(minEnv.doc, 'strong', { 'data-wk-brand': '', text: 'Placeholder' });
  minEnv.doc.body.appendChild(minBrand);
  const minCtx = vm.createContext(minEnv.win);
  vm.runInContext(readUtf8('dist/wakuframe.min.js'), minCtx, { filename: 'dist/wakuframe.min.js' });
  const minSprite = minEnv.doc.getElementById('wk-icon-sprite');
  assert(
    minBrand.textContent === config.brandName &&
      minEnv.doc.title === `Minified Smoke \u2014 ${config.brandName}` &&
      !!minSprite &&
      minSprite.querySelectorAll('symbol').length === 34 &&
      typeof minEnv.win.Wakuframe.toast === 'function' &&
      minEnv.activeTimers.size === 0,
    'Minified bundle runtime',
    'dist/wakuframe.min.js hydrates config, injects 34 SVG icons, exposes API, and leaves 0 dangling timers'
  );

  // 7.9 Optional theme-init + Wakuframe.theme API + blocked localStorage fallback
  const themeEnv = createMockEnvironment();
  themeEnv.win.localStorage.setItem('wk-theme-prefs', JSON.stringify({ palette: 'candy', mode: 'dark', primary: 'orange', secondary: 'teal' }));
  const themeCtx = vm.createContext(themeEnv.win);
  vm.runInContext(readUtf8('dist/components/theme-init.min.js'), themeCtx, { filename: 'theme-init.min.js' });
  assert(
    themeEnv.doc.documentElement.getAttribute('data-wk-palette') === 'candy' &&
      themeEnv.doc.documentElement.getAttribute('data-wk-mode') === 'dark' &&
      themeEnv.doc.documentElement.getAttribute('data-wk-primary') === 'orange' &&
      themeEnv.doc.documentElement.getAttribute('data-wk-secondary') === 'teal',
    'Theme early boot',
    'theme-init.min.js applies saved palette/mode/primary/secondary before first paint'
  );

  vm.runInContext(readUtf8('dist/wakuframe-core.min.js'), themeCtx, { filename: 'wakuframe-core.min.js' });
  vm.runInContext(readUtf8('dist/components/theme.min.js'), themeCtx, { filename: 'theme.min.js' });
  const themeChanges = [];
  themeEnv.doc.addEventListener('wk:theme-change', (e) => themeChanges.push(e.detail));
  const afterSet = themeEnv.win.Wakuframe.theme.set({ palette: 'acid', mode: 'light', primary: 'lime', secondary: 'pink' });
  assert(
    afterSet.palette === 'acid' &&
      themeEnv.doc.documentElement.getAttribute('data-wk-palette') === 'acid' &&
      themeEnv.doc.documentElement.getAttribute('data-wk-mode') === 'light' &&
      themeChanges.length === 1,
    'Wakuframe.theme.set',
    'theme.set() updates attributes, saves prefs, and dispatches wk:theme-change'
  );
  const afterReset = themeEnv.win.Wakuframe.theme.reset();
  assert(
    afterReset.palette === 'pop' &&
      afterReset.mode === 'light' &&
      afterReset.resolvedMode === 'light' &&
      themeEnv.doc.documentElement.getAttribute('data-wk-palette') === 'pop' &&
      themeEnv.doc.documentElement.getAttribute('data-wk-mode') === 'light' &&
      !themeEnv.doc.documentElement.hasAttribute('data-wk-primary'),
    'Wakuframe.theme.reset',
    'theme.reset() restores pop/light defaults and clears primary/secondary overrides'
  );

  const blockedEnv = createMockEnvironment();
  blockedEnv.win.localStorage = {
    getItem() { throw new Error('SecurityError'); },
    setItem() { throw new Error('SecurityError'); },
    removeItem() { throw new Error('SecurityError'); }
  };
  const blockedCtx = vm.createContext(blockedEnv.win);
  let blockedErr = null;
  try {
    vm.runInContext(readUtf8('dist/components/theme-init.min.js'), blockedCtx, { filename: 'theme-init.min.js' });
    vm.runInContext(readUtf8('dist/wakuframe-core.min.js'), blockedCtx, { filename: 'wakuframe-core.min.js' });
    vm.runInContext(readUtf8('dist/components/theme.min.js'), blockedCtx, { filename: 'theme.min.js' });
    blockedEnv.win.Wakuframe.theme.set({ palette: 'candy' });
  } catch (e) {
    blockedErr = e;
  }
  assert(
    !blockedErr && blockedEnv.doc.documentElement.getAttribute('data-wk-palette') === 'candy',
    'Blocked storage fallback',
    'theme-init.min.js and theme.min.js fall back safely when localStorage throws'
  );
}

/* ==========================================================================
   8. Single-source config & recolor verification
   ========================================================================== */
function checkSingleSourceConfigAndTokens() {
  console.log('\n[8] Checking single-source config & --wk-color-primary uniqueness...');
  const rawConfig = readUtf8('wakuframe.config.json').trim();
  const parsedConfig = JSON.parse(rawConfig);
  const configJs = readUtf8('src/js/config.js');
  const distJs = readUtf8('dist/wakuframe.js');

  const expectedFragment = `Wakuframe.config = ${JSON.stringify(parsedConfig, null, 2)};`;
  assert(
    configJs.includes(expectedFragment),
    'Config sync',
    'src/js/config.js matches wakuframe.config.json'
  );
  assert(
    distJs.includes(expectedFragment),
    'Config bundle',
    'dist/wakuframe.js contains synced Wakuframe.config'
  );

  const cssFiles = walkFiles(path.join(ROOT_DIR, 'src/css'))
    .map((abs) => path.relative(ROOT_DIR, abs).replace(/\\/g, '/'))
    .filter((rel) => rel.endsWith('.css'));

  const primaryDefs = [];
  for (const rel of cssFiles) {
    const clean = stripCssComments(readUtf8(rel));
    if (/--wk-color-primary\s*:/.test(clean)) {
      primaryDefs.push(rel);
    }
  }
  assert(
    primaryDefs.length === 1 && primaryDefs[0] === 'src/css/tokens-semantic.css',
    'Primary recolor',
    `--wk-color-primary defined only in ${primaryDefs.join(', ')}`
  );
}

/* ==========================================================================
   9. Mobile performance budget (gzip from budgets.json), dependency & meta check
   ========================================================================== */
function checkComponentDependencies(budgets) {
  console.log('\n[9a] Checking CSS & JS component dependency isolation...');
  const depsMap = budgets.componentDependencies || {};

  // 1. CSS components may only depend on core tokens (or explicitly declared color modules)
  const coreCss = readUtf8('src/css/tokens-core.css') + '\n' + readUtf8('src/css/tokens-semantic.css');
  const coreTokenSet = new Set([...coreCss.matchAll(/(--wk-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
  const huesCssPath = path.join(ROOT_DIR, 'src/css/colors/hues.css');
  const huesTokenSet = fs.existsSync(huesCssPath)
    ? new Set([...fs.readFileSync(huesCssPath, 'utf8').matchAll(/(--wk-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    : new Set();

  const cssCompDir = path.join(ROOT_DIR, 'src/css/components');
  const cssCompFiles = fs.readdirSync(cssCompDir).filter((f) => f.endsWith('.css')).sort();
  for (const fileName of cssCompFiles) {
    const rel = `src/css/components/${fileName}`;
    const raw = stripCssComments(readUtf8(rel));
    const hasImport = /@import\b/i.test(raw);
    const localDefs = new Set([...raw.matchAll(/(--wk-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
    const declaredDeps = depsMap[fileName] || [];
    const allowedExtras = new Set();
    if (declaredDeps.includes('hues.css')) {
      for (const t of huesTokenSet) allowedExtras.add(t);
    }
    const refs = [...raw.matchAll(/var\(\s*(--wk-[a-z0-9-]+)/gi)].map((m) => m[1]);
    const undeclaredRefs = [...new Set(refs.filter((t) => !coreTokenSet.has(t) && !localDefs.has(t) && !allowedExtras.has(t)))];
    assert(
      !hasImport && undeclaredRefs.length === 0 && Object.prototype.hasOwnProperty.call(depsMap, fileName),
      'CSS component isolation',
      undeclaredRefs.length === 0 && !hasImport
        ? `${rel} depends only on core tokens (declared: [${(depsMap[fileName] || []).join(', ')}])`
        : `${rel} failed isolation (import=${hasImport}, foreign tokens=[${undeclaredRefs.join(', ')}])`
    );
  }

  // 2. JS component modules must execute cleanly with ONLY dist/wakuframe-core.min.js loaded
  const jsModules = [
    { name: 'sidebar.js', api: 'initSidebar', siblings: ['initDropdowns', 'openModal', 'initTabs', 'toast'] },
    { name: 'dropdown.js', api: 'initDropdowns', siblings: ['initSidebar', 'openModal', 'initTabs', 'toast'] },
    { name: 'modal.js', api: 'openModal', siblings: ['initSidebar', 'initDropdowns', 'initTabs', 'toast'] },
    { name: 'tabs.js', api: 'initTabs', siblings: ['initSidebar', 'initDropdowns', 'openModal', 'toast'] },
    { name: 'toast.js', api: 'toast', siblings: ['initSidebar', 'initDropdowns', 'openModal', 'initTabs'] }
  ];
  const coreJsCode = readUtf8('dist/wakuframe-core.min.js');

  for (const mod of jsModules) {
    const srcCode = readUtf8(`src/js/${mod.name}`);
    const siblingCalls = mod.siblings.filter((fn) => new RegExp(`\\b${fn}\\b`).test(srcCode));
    const declared = depsMap[mod.name] || [];
    const undeclaredCalls = siblingCalls.filter((fn) => !declared.includes(fn));

    const env = createMockEnvironment();
    const { doc, MockEvent } = env;

    // Minimal markup covering any standalone component behavior
    const sidebar = el(doc, 'aside', { class: 'wk-sidebar', id: 'solo-sb' });
    const sbToggle = el(doc, 'button', { type: 'button', 'data-wk-sidebar-toggle': '', 'aria-expanded': 'false' });
    const ddToggle = el(doc, 'button', { type: 'button', 'data-wk-dropdown-toggle': '' });
    const ddMenu = el(doc, 'div', { class: 'wk-dropdown-menu', 'data-wk-dropdown-menu': '' }, [
      el(doc, 'button', { type: 'button', class: 'wk-dropdown-item', text: 'Solo' })
    ]);
    const dd = el(doc, 'div', { class: 'wk-dropdown', 'data-wk-dropdown': '' }, [ddToggle, ddMenu]);
    const modalBtn = el(doc, 'button', { type: 'button', 'data-wk-modal-open': 'solo-modal' });
    const modalClose = el(doc, 'button', { type: 'button', 'data-wk-modal-close': '' });
    const modal = el(doc, 'div', { class: 'wk-modal', id: 'solo-modal' }, [modalClose]);
    const tab1 = el(doc, 'button', { type: 'button', role: 'tab', 'data-wk-tab': 'solo-p1', 'aria-selected': 'true' });
    const tab2 = el(doc, 'button', { type: 'button', role: 'tab', 'data-wk-tab': 'solo-p2', 'aria-selected': 'false' });
    const p1 = el(doc, 'div', { id: 'solo-p1', role: 'tabpanel' });
    const p2 = el(doc, 'div', { id: 'solo-p2', role: 'tabpanel', hidden: '' });
    const tabs = el(doc, 'div', { 'data-wk-tabs': '' }, [tab1, tab2, p1, p2]);
    const toastBtn = el(doc, 'button', { type: 'button', 'data-wk-toast-trigger': '', 'data-wk-toast-title': 'Solo', 'data-wk-toast-message': 'OK', 'data-wk-toast-duration': '0' });
    doc.body.appendChild(sidebar);
    doc.body.appendChild(sbToggle);
    doc.body.appendChild(dd);
    doc.body.appendChild(modalBtn);
    doc.body.appendChild(modal);
    doc.body.appendChild(tabs);
    doc.body.appendChild(toastBtn);

    const ctx = vm.createContext(env.win);
    let runtimeErr = null;
    try {
      vm.runInContext(coreJsCode, ctx, { filename: 'dist/wakuframe-core.min.js' });
      vm.runInContext(readUtf8(`dist/components/${mod.name.replace(/\.js$/, '.min.js')}`), ctx, { filename: mod.name });
      env.win.Wakuframe.init(doc);
      if (mod.name === 'sidebar.js') sbToggle.dispatchEvent(new MockEvent('click'));
      if (mod.name === 'dropdown.js') ddToggle.dispatchEvent(new MockEvent('click'));
      if (mod.name === 'modal.js') { modalBtn.dispatchEvent(new MockEvent('click')); modalClose.dispatchEvent(new MockEvent('click')); }
      if (mod.name === 'tabs.js') tab2.dispatchEvent(new MockEvent('click'));
      if (mod.name === 'toast.js') toastBtn.dispatchEvent(new MockEvent('click'));
      env.win.Wakuframe.destroy(doc);
    } catch (e) {
      runtimeErr = e;
    }

    const ok = !runtimeErr && undeclaredCalls.length === 0 && typeof env.win.Wakuframe?.[mod.api] === 'function' && env.activeTimers.size === 0;
    assert(
      ok,
      'JS component isolation',
      ok
        ? `dist/components/${mod.name.replace(/\.js$/, '.min.js')} works standalone with core only (0 sibling calls, 0 timers)`
        : `${mod.name} standalone check failed: err=${runtimeErr ? runtimeErr.message : 'none'}, siblingCalls=[${undeclaredCalls.join(',')}]`
    );
  }
}

function checkMobileBudgetsAndMeta() {
  console.log('\n[9] Checking mobile performance budgets (budgets.json) & viewport-fit=cover...');
  const budgets = JSON.parse(readUtf8('budgets.json'));

  const checkFileBudget = (rel, budget, labelPrefix, mode) => {
    const buf = fs.readFileSync(path.join(ROOT_DIR, rel));
    const gz = zlib.gzipSync(buf).length;
    if (mode === 'informational') {
      assert(
        typeof budget === 'number' && budget > 0,
        `${labelPrefix} ceiling`,
        `${rel} gzip = ${gz} B (${(gz / 1024).toFixed(2)} KB), informational ceiling = ${budget} B`
      );
      return;
    }
    assert(
      gz <= budget,
      `${labelPrefix} budget`,
      `${rel} gzip = ${gz} B (${(gz / 1024).toFixed(2)} KB) <= ${budget} B`
    );
  };

  for (const [rel, limit] of Object.entries(budgets.core?.files || {})) {
    checkFileBudget(rel, limit, 'Core gzip', budgets.core.mode || 'enforced');
  }
  for (const [rel, limit] of Object.entries(budgets.colorsCss?.files || {})) {
    checkFileBudget(rel, limit, 'Color module CSS gzip', budgets.colorsCss.mode || 'enforced');
  }
  for (const [rel, limit] of Object.entries(budgets.componentsCss?.files || {})) {
    checkFileBudget(rel, limit, 'Component CSS gzip', budgets.componentsCss.mode || 'enforced');
  }
  for (const [rel, limit] of Object.entries(budgets.componentsJs?.files || {})) {
    checkFileBudget(rel, limit, 'Component JS gzip', budgets.componentsJs.mode || 'enforced');
  }
  for (const [rel, limit] of Object.entries(budgets.themesCss?.files || {})) {
    checkFileBudget(rel, limit, 'Theme CSS gzip', budgets.themesCss.mode || 'enforced');
  }
  for (const [rel, limit] of Object.entries(budgets.fullBundle?.files || {})) {
    checkFileBudget(rel, limit, 'Full bundle', budgets.fullBundle.mode || 'informational');
  }

  checkComponentDependencies(budgets);

  const expectedArtifacts = [
    'dist/wakuframe-core.css',
    'dist/wakuframe-core.min.css',
    'dist/colors/hues.css',
    'dist/colors/hues.min.css',
    'dist/colors/scales.css',
    'dist/colors/scales.min.css',
    'dist/wakuframe-core.js',
    'dist/wakuframe-core.min.js',
    'dist/wakuframe.esm.js',
    'dist/wakuframe.d.ts',
    'dist/components/forms.css',
    'dist/components/forms.min.css',
    'dist/components/data-display.css',
    'dist/components/data-display.min.css',
    'dist/components/feedback.css',
    'dist/components/feedback.min.css',
    'dist/components/bottom-nav.css',
    'dist/components/bottom-nav.min.css',
    'dist/components/nav-submenu.css',
    'dist/components/nav-submenu.min.css',
    'dist/components/theme-panel.css',
    'dist/components/theme-panel.min.css',
    'dist/components/config.js',
    'dist/components/icons.js',
    'dist/components/sidebar.js',
    'dist/components/dropdown.js',
    'dist/components/modal.js',
    'dist/components/tabs.js',
    'dist/components/toast.js',
    'dist/components/index.js',
    'dist/components/theme-init.js',
    'dist/components/theme-init.min.js',
    'dist/components/theme.js',
    'dist/components/theme.min.js',
    'dist/components/theme-panel.js',
    'dist/components/theme-panel.min.js',
    'dist/themes/default.css',
    'dist/themes/default.min.css',
    'dist/themes/dark.css',
    'dist/themes/dark.min.css',
    'dist/themes/mint.css',
    'dist/themes/mint.min.css',
    'dist/themes/pop.css',
    'dist/themes/pop.min.css',
    'dist/themes/candy.css',
    'dist/themes/candy.min.css',
    'dist/themes/acid.css',
    'dist/themes/acid.min.css',
    'dist/themes/palettes.css',
    'dist/themes/palettes.min.css'
  ];
  const missingArtifacts = expectedArtifacts.filter((rel) => !fs.existsSync(path.join(ROOT_DIR, rel)));
  assert(
    missingArtifacts.length === 0,
    'Build artifacts',
    missingArtifacts.length === 0
      ? `All ${expectedArtifacts.length} modular CSS/JS/theme/ESM/DTS artifacts exist`
      : `Missing build artifacts: ${missingArtifacts.join(', ')}`
  );

  const htmlPages = [
    'index.html',
    ...fs.readdirSync(path.join(ROOT_DIR, 'pages'))
      .filter((name) => name.endsWith('.html'))
      .sort()
      .map((name) => `pages/${name}`)
  ];
  for (const rel of htmlPages) {
    const html = readUtf8(rel);
    assert(
      /<meta\s+name="viewport"\s+content="width=device-width,\s*initial-scale=1\.0,\s*viewport-fit=cover"\s*>/i.test(html),
      'Viewport meta',
      `${rel} includes viewport-fit=cover`
    );
  }
}

/* ==========================================================================
   10. Playwright visual & responsive render QA (--render)
   ========================================================================== */
async function checkRenderQa() {
  console.log('\n[10] Running Playwright visual, responsive & touch render QA...');
  try {
    const { runRenderQa } = await import('./qa-render.mjs');
    const allBrowsers = process.argv.includes('--all-browsers');
    const summary = await runRenderQa({ allBrowsers, silent: true });

    if (!summary || summary.results.length === 0) {
      fail('Render QA', 'No render checks executed');
      return;
    }

    for (const item of summary.results) {
      assert(
        item.defects.length === 0,
        `Render (${item.browser})`,
        item.defects.length === 0
          ? `${item.page} @ ${item.width}px`
          : `${item.page} @ ${item.width}px: ${item.defects.join('; ')}`
      );
    }
  } catch (err) {
    fail('Render QA', err.message || String(err));
  }
}

async function main() {
  console.log('Running Wakuframe QA Audit...');
  checkNoHardcodedColors();
  checkNoPhysicalCssProperties();
  checkNoUnusedTokens();
  checkNoInlineOrExtraCss();
  checkWcagContrast();
  checkHtmlIntegrity();
  await checkJsSyntax();
  checkBehavioralDom();
  checkSingleSourceConfigAndTokens();
  checkMobileBudgetsAndMeta();

  console.log('\n[9b] Checking components.json manifest coverage...');
  const coverage = checkManifestCoverage();
  assert(
    coverage.ok,
    'Manifest coverage',
    coverage.ok
      ? `${coverage.entries} entries, ${coverage.rootClassesCovered}/${coverage.rootClassesTotal} component roots covered, ${coverage.allClassesCovered}/${coverage.allClassesTotal} classes covered (${coverage.warnings.length} warnings)`
      : coverage.errors.join('; ')
  );

  if (process.argv.includes('--render')) {
    await checkRenderQa();
  }

  console.log(`\nQA Summary: ${passedCount} passed, ${failedCount} failed.`);
  if (failedCount > 0) {
    console.error('\nFailures:');
    for (const msg of failures) {
      console.error(`  - ${msg}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`\nQA Audit crashed: ${err.message || err}`);
  process.exit(1);
});
