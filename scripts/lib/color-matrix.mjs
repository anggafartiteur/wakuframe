import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrastRatio, hexToRgb, mixSrgbHex, relativeLuminance } from './palette-gen.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

export { hexToRgb, relativeLuminance, contrastRatio };

export const PALETTES = [
  { id: 'pop', name: 'Pop Classic', file: 'themes/pop.css' },
  { id: 'candy', name: 'Candy Pastel', file: 'themes/candy.css' },
  { id: 'acid', name: 'Acid Mono', file: 'themes/acid.css' },
  { id: 'retro', name: 'Retro Diner', file: 'themes/retro.css' },
  { id: 'forest', name: 'Forest Market', file: 'themes/forest.css' },
  { id: 'ocean', name: 'Ocean Club', file: 'themes/ocean.css' }
];

export const COLOR_ROLES = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];

function readCss(relPath) {
  return fs
    .readFileSync(path.join(ROOT_DIR, relPath), 'utf8')
    .replace(/\r\n/g, '\n')
    .replace(/\/\*[\s\S]*?\*\//g, '');
}

function parseTopLevelBlocks(css) {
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

function resolveColor(val, decls, depth = 0) {
  if (!val || depth > 14) return null;
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{3,6}$/.test(trimmed)) return trimmed.toUpperCase();
  const varMatch = trimmed.match(/^var\(\s*(--wk-[a-z0-9-]+)\s*\)$/);
  if (varMatch) {
    return resolveColor(decls.get(varMatch[1]), decls, depth + 1);
  }
  const mixMatch = trimmed.match(/^color-mix\(\s*in\s+srgb\s*,\s*(var\(--wk-[a-z0-9-]+\)|#[0-9a-fA-F]{3,6})\s+([0-9.]+)%\s*,\s*(var\(--wk-[a-z0-9-]+\)|#[0-9a-fA-F]{3,6})\s*\)$/i);
  if (mixMatch) {
    const a = resolveColor(mixMatch[1], decls, depth + 1);
    const b = resolveColor(mixMatch[3], decls, depth + 1);
    if (a && b) return mixSrgbHex(a, parseFloat(mixMatch[2]), b);
  }
  return null;
}

function resolveVar(name, decls) {
  return resolveColor(decls.get(name), decls);
}

export function buildColorMatrix() {
  const coreCss = readCss('src/css/tokens-core.css');
  const semanticCss = readCss('src/css/tokens-semantic.css');
  const baseDecls = new Map([
    ...extractDecls(coreCss),
    ...extractDecls(semanticCss)
  ]);

  const roleRows = [];
  const surfaceChecks = [];
  const dropdownFocusChecks = [];
  const failures = [];

  for (const palette of PALETTES) {
    const themeCss = readCss(palette.file);
    const blocks = parseTopLevelBlocks(themeCss);

    const lightDecls = new Map(baseDecls);
    const darkDecls = new Map(baseDecls);

    for (const block of blocks) {
      if (block.selector.startsWith('@media')) continue;
      if (block.selector.includes('[data-wk-mode="dark"]')) continue;
      for (const [k, v] of extractDecls(block.body)) {
        lightDecls.set(k, v);
        darkDecls.set(k, v);
      }
    }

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
      const surfaceSubtle = resolveVar('--wk-color-surface-subtle', decls);
      const surfaceMuted = resolveVar('--wk-color-surface-muted', decls);
      const textInk = resolveVar('--wk-color-ink', decls);
      const inkMuted = resolveVar('--wk-color-ink-muted', decls);
      const inkInverse = resolveVar('--wk-color-ink-inverse', decls);
      const border = resolveVar('--wk-color-border', decls);
      const shadow = resolveVar('--wk-color-shadow', decls);

      if (!paper || !surface || !surfaceSubtle || !surfaceMuted || !textInk || !inkMuted || !inkInverse || !border || !shadow) {
        failures.push(`${palette.id}/${modeName}: missing neutral/surface/border/shadow hex token`);
        continue;
      }

      const textOnPaper = contrastRatio(textInk, paper);
      const textOnSurface = contrastRatio(textInk, surface);
      const textOnSubtle = contrastRatio(textInk, surfaceSubtle);
      const textOnMuted = contrastRatio(textInk, surfaceMuted);
      const mutedOnPaper = contrastRatio(inkMuted, paper);
      const mutedOnSurface = contrastRatio(inkMuted, surface);
      const mutedOnSubtle = contrastRatio(inkMuted, surfaceSubtle);
      const inverseOnInk = contrastRatio(inkInverse, textInk);
      const borderOnPaper = contrastRatio(border, paper);
      const borderOnSurface = contrastRatio(border, surface);
      const shadowOnPaper = contrastRatio(shadow, paper);
      const shadowOnSurface = contrastRatio(shadow, surface);

      surfaceChecks.push({
        palette: palette.id,
        paletteName: palette.name,
        mode: modeName,
        paper,
        surface,
        surfaceSubtle,
        surfaceMuted,
        textInk,
        inkMuted,
        inkInverse,
        border,
        shadow,
        textOnPaper,
        textOnSurface,
        textOnSubtle,
        textOnMuted,
        mutedOnPaper,
        mutedOnSurface,
        mutedOnSubtle,
        inverseOnInk,
        borderOnPaper,
        borderOnSurface,
        shadowOnPaper,
        shadowOnSurface
      });

      if (textOnPaper < 4.5) failures.push(`${palette.id}/${modeName}: text ${textInk} vs paper ${paper} = ${textOnPaper.toFixed(2)}:1 < 4.5:1`);
      if (textOnSurface < 4.5) failures.push(`${palette.id}/${modeName}: text ${textInk} vs surface ${surface} = ${textOnSurface.toFixed(2)}:1 < 4.5:1`);
      if (textOnSubtle < 4.5) failures.push(`${palette.id}/${modeName}: text ${textInk} vs subtle ${surfaceSubtle} = ${textOnSubtle.toFixed(2)}:1 < 4.5:1`);
      if (textOnMuted < 4.5) failures.push(`${palette.id}/${modeName}: text ${textInk} vs muted ${surfaceMuted} = ${textOnMuted.toFixed(2)}:1 < 4.5:1`);
      if (mutedOnPaper < 4.5) failures.push(`${palette.id}/${modeName}: ink-muted ${inkMuted} vs paper ${paper} = ${mutedOnPaper.toFixed(2)}:1 < 4.5:1`);
      if (mutedOnSurface < 4.5) failures.push(`${palette.id}/${modeName}: ink-muted ${inkMuted} vs surface ${surface} = ${mutedOnSurface.toFixed(2)}:1 < 4.5:1`);
      if (mutedOnSubtle < 4.5) failures.push(`${palette.id}/${modeName}: ink-muted ${inkMuted} vs subtle ${surfaceSubtle} = ${mutedOnSubtle.toFixed(2)}:1 < 4.5:1`);
      if (inverseOnInk < 4.5) failures.push(`${palette.id}/${modeName}: ink-inverse ${inkInverse} vs ink ${textInk} = ${inverseOnInk.toFixed(2)}:1 < 4.5:1`);
      if (borderOnPaper < 3.0) failures.push(`${palette.id}/${modeName}: border ${border} vs paper ${paper} = ${borderOnPaper.toFixed(2)}:1 < 3.0:1`);
      if (borderOnSurface < 3.0) failures.push(`${palette.id}/${modeName}: border ${border} vs surface ${surface} = ${borderOnSurface.toFixed(2)}:1 < 3.0:1`);
      if (shadowOnPaper < 3.0) failures.push(`${palette.id}/${modeName}: shadow ${shadow} vs paper ${paper} = ${shadowOnPaper.toFixed(2)}:1 < 3.0:1`);
      if (shadowOnSurface < 3.0) failures.push(`${palette.id}/${modeName}: shadow ${shadow} vs surface ${surface} = ${shadowOnSurface.toFixed(2)}:1 < 3.0:1`);

      for (const role of COLOR_ROLES) {
        const fill = resolveVar(`--wk-role-${role}-fill`, decls);
        const onFill = resolveVar(`--wk-role-${role}-on-fill`, decls);
        const ink = resolveVar(`--wk-role-${role}-ink`, decls);
        const key = role === 'secondary' ? 'accent' : role;
        const hoverBg = resolveVar(`--wk-color-${key}-hover`, decls);
        const softBg = resolveVar(`--wk-color-${key}-soft`, decls);

        if (!fill || !onFill || !ink || !hoverBg || !softBg) {
          failures.push(`${palette.id}/${modeName}/role:${role}: missing role/hover/soft color token`);
          continue;
        }

        const onFillContrast = contrastRatio(onFill, fill);
        const onFillHoverContrast = contrastRatio(onFill, hoverBg);
        const inkOnPaperContrast = contrastRatio(ink, paper);
        const inkOnSurfaceContrast = contrastRatio(ink, surface);
        const textOnSoftContrast = contrastRatio(textInk, softBg);

        if (onFillContrast < 4.5) failures.push(`${palette.id}/${modeName}/role:${role}: on-fill ${onFill} vs fill ${fill} = ${onFillContrast.toFixed(2)}:1 < 4.5:1`);
        if (onFillHoverContrast < 4.5) failures.push(`${palette.id}/${modeName}/role:${role}: on-fill ${onFill} vs hover ${hoverBg} = ${onFillHoverContrast.toFixed(2)}:1 < 4.5:1`);
        if (inkOnPaperContrast < 4.5) failures.push(`${palette.id}/${modeName}/role:${role}: ink ${ink} vs paper ${paper} = ${inkOnPaperContrast.toFixed(2)}:1 < 4.5:1`);
        if (inkOnSurfaceContrast < 4.5) failures.push(`${palette.id}/${modeName}/role:${role}: ink ${ink} vs surface ${surface} = ${inkOnSurfaceContrast.toFixed(2)}:1 < 4.5:1`);
        if (textOnSoftContrast < 4.5) failures.push(`${palette.id}/${modeName}/role:${role}: text ${textInk} vs soft ${softBg} = ${textOnSoftContrast.toFixed(2)}:1 < 4.5:1`);

        roleRows.push({
          palette: palette.id,
          paletteName: palette.name,
          mode: modeName,
          role,
          fill,
          onFill,
          ink,
          hoverBg,
          softBg,
          paper,
          surface,
          onFillContrast,
          onFillHoverContrast,
          inkOnPaperContrast,
          inkOnSurfaceContrast,
          textOnSoftContrast
        });
      }
      const primaryFill = resolveVar('--wk-role-primary-fill', decls);
      const primaryOnFill = resolveVar('--wk-role-primary-on-fill', decls);
      const dangerFill = resolveVar('--wk-role-danger-fill', decls);
      const dangerOnFill = resolveVar('--wk-role-danger-on-fill', decls);

      if (!primaryFill || !primaryOnFill || !dangerFill || !dangerOnFill) {
        failures.push(`${palette.id}/${modeName}/dropdown-focus: missing primary/danger fill or on-fill token`);
      } else {
        const primaryFocusContrast = contrastRatio(primaryOnFill, primaryFill);
        const dangerFocusContrast = contrastRatio(dangerOnFill, dangerFill);
        dropdownFocusChecks.push({
          palette: palette.id,
          paletteName: palette.name,
          mode: modeName,
          primaryFill,
          primaryOnFill,
          primaryFocusContrast,
          dangerFill,
          dangerOnFill,
          dangerFocusContrast
        });
        if (primaryFocusContrast < 3.0) {
          failures.push(`${palette.id}/${modeName}/dropdown-focus:primary: on-fill ${primaryOnFill} vs fill ${primaryFill} = ${primaryFocusContrast.toFixed(2)}:1 < 3.0:1`);
        }
        if (dangerFocusContrast < 3.0) {
          failures.push(`${palette.id}/${modeName}/dropdown-focus:danger: on-fill ${dangerOnFill} vs fill ${dangerFill} = ${dangerFocusContrast.toFixed(2)}:1 < 3.0:1`);
        }
      }
    }
  }

  const feedbackCss = readCss('src/css/components/feedback.css');
  const primaryFocusMatch = feedbackCss.match(/\.wk-dropdown-item:focus-visible\s*\{[^}]*outline\s*:\s*3px\s+solid\s+var\(--wk-role-primary-on-fill\)/);
  const dangerFocusMatch = feedbackCss.match(/\.wk-dropdown-item--danger:focus-visible\s*\{[^}]*outline-color\s*:\s*var\(--wk-role-danger-on-fill\)/);
  if (!primaryFocusMatch) {
    failures.push('src/css/components/feedback.css: .wk-dropdown-item:focus-visible must use var(--wk-role-primary-on-fill)');
  }
  if (!dangerFocusMatch) {
    failures.push('src/css/components/feedback.css: .wk-dropdown-item--danger:focus-visible must use var(--wk-role-danger-on-fill)');
  }

  return { ok: failures.length === 0, failures, roleRows, surfaceChecks, dropdownFocusChecks };
}
