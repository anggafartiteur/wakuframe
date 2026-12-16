import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

export const PALETTES = [
  { id: 'pop', name: 'Pop Classic', file: 'themes/pop.css' },
  { id: 'candy', name: 'Candy Pastel', file: 'themes/candy.css' },
  { id: 'acid', name: 'Acid Mono', file: 'themes/acid.css' }
];

export const HUES = [
  'blue', 'azure', 'indigo', 'purple', 'pink', 'red',
  'orange', 'yellow', 'lime', 'green', 'teal', 'cyan'
];

export const COLOR_ROLES = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];

function readCss(relPath) {
  return fs
    .readFileSync(path.join(ROOT_DIR, relPath), 'utf8')
    .replace(/\r\n/g, '\n')
    .replace(/\/\*[\s\S]*?\*\//g, '');
}

export function hexToRgb(hex) {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function relativeLuminance([r, g, b]) {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function contrastRatio(hexA, hexB) {
  const lumA = relativeLuminance(hexToRgb(hexA));
  const lumB = relativeLuminance(hexToRgb(hexB));
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function parseTopLevelBlocks(css) {
  // Strip outer @layer ... { ... } wrapper(s) to examine individual selector & @media blocks cleanly
  let normalized = css.replace(/@layer\s+[^{]+\{/g, (m) => '');
  const blocks = [];
  let depth = 0;
  let selectorStart = 0;
  let bodyStart = -1;
  let currentSelector = '';

  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === '{') {
      if (depth === 0) {
        const hdr = css.slice(selectorStart, i).trim();
        if (hdr.startsWith('@layer')) {
          selectorStart = i + 1;
          continue;
        }
        currentSelector = hdr;
        bodyStart = i + 1;
      }
      depth++;
    } else if (ch === '}') {
      if (depth === 0) {
        // Closing brace of an @layer block we skipped
        selectorStart = i + 1;
        continue;
      }
      depth--;
      if (depth === 0 && bodyStart !== -1) {
        blocks.push({ selector: currentSelector, body: css.slice(bodyStart, i) });
        selectorStart = i + 1;
        bodyStart = -1;
      }
    }
  }
  return blocks;
}

function extractDecls(body) {
  const map = new Map();
  const re = /(--wk-[a-z0-9-]+)\s*:\s*([^;]+);/g;
  let match;
  while ((match = re.exec(body)) !== null) {
    map.set(match[1], match[2].trim());
  }
  return map;
}

function resolveVar(name, decls, depth = 0) {
  if (!name || depth > 12) return null;
  const val = decls.get(name);
  if (!val) return null;
  if (/^#[0-9a-fA-F]{3,6}$/.test(val)) return val.toUpperCase();
  const varMatch = val.match(/^var\(\s*(--wk-[a-z0-9-]+)\s*\)$/);
  if (varMatch) {
    return resolveVar(varMatch[1], decls, depth + 1);
  }
  return null;
}

export function buildColorMatrix() {
  const coreCss = readCss('src/css/tokens-core.css');
  const huesCss = fs.existsSync(path.join(ROOT_DIR, 'src/css/colors/hues.css'))
    ? readCss('src/css/colors/hues.css')
    : '';
  const semanticCss = readCss('src/css/tokens-semantic.css');
  const baseDecls = new Map([
    ...extractDecls(coreCss),
    ...extractDecls(huesCss),
    ...extractDecls(semanticCss)
  ]);

  const rows = [];
  const roleRows = [];
  const surfaceChecks = [];
  const failures = [];

  for (const palette of PALETTES) {
    const themeCss = readCss(palette.file);
    const blocks = parseTopLevelBlocks(themeCss);

    const lightDecls = new Map(baseDecls);
    const darkDecls = new Map(baseDecls);

    // Light blocks: top-level selectors without [data-wk-mode="dark"] and outside @media (prefers-color-scheme: dark)
    for (const block of blocks) {
      if (block.selector.startsWith('@media')) continue;
      if (block.selector.includes('[data-wk-mode="dark"]')) continue;
      for (const [k, v] of extractDecls(block.body)) {
        lightDecls.set(k, v);
        darkDecls.set(k, v);
      }
    }

    // Explicit dark blocks
    for (const block of blocks) {
      if (block.selector.includes('[data-wk-mode="dark"]')) {
        for (const [k, v] of extractDecls(block.body)) {
          darkDecls.set(k, v);
        }
      }
    }

    for (const [modeName, decls] of [['light', lightDecls], ['dark', darkDecls]]) {
      const paper = resolveVar('--wk-neutral-paper', decls);
      const surface = resolveVar('--wk-color-surface', decls);
      const textInk = resolveVar('--wk-color-ink', decls);
      const border = resolveVar('--wk-color-border', decls);
      const shadow = resolveVar('--wk-color-shadow', decls);

      if (!paper || !surface || !textInk || !border || !shadow) {
        failures.push(`${palette.id}/${modeName}: missing neutral/surface/border/shadow hex token`);
        continue;
      }

      const textOnPaper = contrastRatio(textInk, paper);
      const textOnSurface = contrastRatio(textInk, surface);
      const borderOnPaper = contrastRatio(border, paper);
      const shadowOnPaper = contrastRatio(shadow, paper);
      const shadowOnSurface = contrastRatio(shadow, surface);

      surfaceChecks.push({
        palette: palette.id,
        paletteName: palette.name,
        mode: modeName,
        paper,
        surface,
        textInk,
        border,
        shadow,
        textOnPaper,
        textOnSurface,
        borderOnPaper,
        shadowOnPaper,
        shadowOnSurface
      });

      if (textOnPaper < 4.5) failures.push(`${palette.id}/${modeName}: text ${textInk} vs paper ${paper} = ${textOnPaper.toFixed(2)}:1 < 4.5:1`);
      if (textOnSurface < 4.5) failures.push(`${palette.id}/${modeName}: text ${textInk} vs surface ${surface} = ${textOnSurface.toFixed(2)}:1 < 4.5:1`);
      if (borderOnPaper < 3.0) failures.push(`${palette.id}/${modeName}: border ${border} vs paper ${paper} = ${borderOnPaper.toFixed(2)}:1 < 3.0:1`);
      if (shadowOnPaper < 3.0) failures.push(`${palette.id}/${modeName}: shadow ${shadow} vs paper ${paper} = ${shadowOnPaper.toFixed(2)}:1 < 3.0:1`);
      if (shadowOnSurface < 3.0) failures.push(`${palette.id}/${modeName}: shadow ${shadow} vs surface ${surface} = ${shadowOnSurface.toFixed(2)}:1 < 3.0:1`);

      for (const hue of HUES) {
        const fill = resolveVar(`--wk-hue-${hue}-fill`, decls);
        const onFill = resolveVar(`--wk-hue-${hue}-on-fill`, decls);
        const ink = resolveVar(`--wk-hue-${hue}-ink`, decls);

        if (!fill || !onFill || !ink) {
          failures.push(`${palette.id}/${modeName}/${hue}: missing hue token`);
          continue;
        }

        const onFillContrast = contrastRatio(onFill, fill);
        const inkOnPaperContrast = contrastRatio(ink, paper);
        const inkOnSurfaceContrast = contrastRatio(ink, surface);

        if (onFillContrast < 4.5) {
          failures.push(`${palette.id}/${modeName}/${hue}: on-fill ${onFill} vs fill ${fill} = ${onFillContrast.toFixed(2)}:1 < 4.5:1`);
        }
        if (inkOnPaperContrast < 4.5) {
          failures.push(`${palette.id}/${modeName}/${hue}: ink ${ink} vs paper ${paper} = ${inkOnPaperContrast.toFixed(2)}:1 < 4.5:1`);
        }
        if (inkOnSurfaceContrast < 4.5) {
          failures.push(`${palette.id}/${modeName}/${hue}: ink ${ink} vs surface ${surface} = ${inkOnSurfaceContrast.toFixed(2)}:1 < 4.5:1`);
        }

        rows.push({
          palette: palette.id,
          paletteName: palette.name,
          mode: modeName,
          hue,
          fill,
          onFill,
          ink,
          paper,
          surface,
          onFillContrast,
          inkOnPaperContrast,
          inkOnSurfaceContrast
        });
      }

      for (const role of COLOR_ROLES) {
        const fill = resolveVar(`--wk-role-${role}-fill`, decls);
        const onFill = resolveVar(`--wk-role-${role}-on-fill`, decls);
        const ink = resolveVar(`--wk-role-${role}-ink`, decls);

        if (!fill || !onFill || !ink) {
          failures.push(`${palette.id}/${modeName}/role:${role}: missing role token`);
          continue;
        }

        const onFillContrast = contrastRatio(onFill, fill);
        const inkOnPaperContrast = contrastRatio(ink, paper);
        const inkOnSurfaceContrast = contrastRatio(ink, surface);

        if (onFillContrast < 4.5) {
          failures.push(`${palette.id}/${modeName}/role:${role}: on-fill ${onFill} vs fill ${fill} = ${onFillContrast.toFixed(2)}:1 < 4.5:1`);
        }
        if (inkOnPaperContrast < 4.5) {
          failures.push(`${palette.id}/${modeName}/role:${role}: ink ${ink} vs paper ${paper} = ${inkOnPaperContrast.toFixed(2)}:1 < 4.5:1`);
        }
        if (inkOnSurfaceContrast < 4.5) {
          failures.push(`${palette.id}/${modeName}/role:${role}: ink ${ink} vs surface ${surface} = ${inkOnSurfaceContrast.toFixed(2)}:1 < 4.5:1`);
        }

        roleRows.push({
          palette: palette.id,
          paletteName: palette.name,
          mode: modeName,
          role,
          fill,
          onFill,
          ink,
          paper,
          onFillContrast,
          inkOnPaperContrast,
          inkOnSurfaceContrast
        });
      }
    }
  }

  return {
    rows,
    roleRows,
    surfaceChecks,
    failures,
    ok: failures.length === 0
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const result = buildColorMatrix();
  console.log(`Checked ${result.rows.length} hue states (3 palettes x 2 modes x 12 hues), ${result.roleRows.length} role states, and ${result.surfaceChecks.length} surface/border/shadow sets.`);
  if (!result.ok) {
    console.error('Contrast matrix failures:');
    for (const f of result.failures) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }
  const minOnFill = Math.min(...result.rows.map((r) => r.onFillContrast));
  const minInk = Math.min(...result.rows.map((r) => Math.min(r.inkOnPaperContrast, r.inkOnSurfaceContrast)));
  const minShadow = Math.min(...result.surfaceChecks.map((s) => Math.min(s.shadowOnPaper, s.shadowOnSurface)));
  console.log(`PASS: min on-fill = ${minOnFill.toFixed(2)}:1, min ink = ${minInk.toFixed(2)}:1, min shadow = ${minShadow.toFixed(2)}:1`);
}
