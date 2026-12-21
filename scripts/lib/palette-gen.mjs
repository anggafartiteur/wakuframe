import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

export const HUE_NAMES = [
  'blue', 'azure', 'indigo', 'purple', 'pink', 'red',
  'orange', 'yellow', 'lime', 'green', 'teal', 'cyan'
];

export const CORE_ROLE_HUES = ['indigo', 'pink', 'green', 'orange', 'yellow', 'red', 'cyan'];

export const ROLE_NAMES = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

export function normalizeHex(hex) {
  let clean = String(hex || '').replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }
  return `#${clean.toUpperCase()}`;
}

export function hexToRgb(hex) {
  const norm = normalizeHex(hex);
  const num = parseInt(norm.slice(1), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex([r, g, b]) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
  return '#' + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('').toUpperCase();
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

function srgbChannelToLinear(c255) {
  const c = c255 / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearChannelToSrgb(c) {
  const clamped = Math.max(0, Math.min(1, c));
  const s = clamped <= 0.0031308
    ? 12.92 * clamped
    : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(s * 255);
}

/**
 * Converts a 6-digit hex color to OKLCH { L, C, h }.
 * Uses standard Björn Ottosson OKLab matrices.
 */
export function hexToOklch(hex) {
  const [r8, g8, b8] = hexToRgb(hex);
  const r = srgbChannelToLinear(r8);
  const g = srgbChannelToLinear(g8);
  const b = srgbChannelToLinear(b8);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const bv = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;

  const C = Math.hypot(a, bv);
  const h = C < 1e-6 ? 0 : ((Math.atan2(bv, a) * 180) / Math.PI + 360) % 360;
  return { L, C, h };
}

function oklchToLinearRgb(L, C, hDeg) {
  const rad = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ];
}

function inSrgbGamut([r, g, b]) {
  const eps = -0.0005;
  const hi = 1.0005;
  return r >= eps && r <= hi && g >= eps && g <= hi && b >= eps && b <= hi;
}

/**
 * Converts OKLCH to the nearest in-gamut hex color by clamping chroma while holding L and hue.
 */
export function oklchToHex({ L, C, h }) {
  const clampedL = Math.max(0, Math.min(1, L));
  let rgb = oklchToLinearRgb(clampedL, Math.max(0, C), h);
  if (!inSrgbGamut(rgb)) {
    let low = 0;
    let high = Math.max(0, C);
    for (let i = 0; i < 20; i++) {
      const mid = (low + high) / 2;
      const probe = oklchToLinearRgb(clampedL, mid, h);
      if (inSrgbGamut(probe)) {
        low = mid;
      } else {
        high = mid;
      }
    }
    rgb = oklchToLinearRgb(clampedL, low, h);
  }
  return rgbToHex([
    linearChannelToSrgb(rgb[0]),
    linearChannelToSrgb(rgb[1]),
    linearChannelToSrgb(rgb[2])
  ]);
}

function interpolateOklch(c1, c2, t) {
  let dh = c2.h - c1.h;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  const h = (c1.h + dh * t + 360) % 360;
  return {
    L: c1.L + (c2.L - c1.L) * t,
    C: c1.C + (c2.C - c1.C) * t,
    h: c1.C < 1e-5 ? c2.h : c2.C < 1e-5 ? c1.h : h
  };
}

/**
 * Generates an 11-step hue scale (50..950) anchored strictly at:
 *   300 -> darkInk (exact)
 *   400 -> fill    (exact)
 *   700 -> lightInk (exact)
 */
export function generateHueScale({ fill, lightInk, darkInk }) {
  const hex400 = normalizeHex(fill);
  const hex700 = normalizeHex(lightInk);
  const hex300 = normalizeHex(darkInk || fill);

  const o300 = hexToOklch(hex300);
  const o400 = hexToOklch(hex400);
  const o700 = hexToOklch(hex700);

  const highlight = {
    L: Math.min(0.985, Math.max(0.955, o300.L + 0.085)),
    C: Math.min(o300.C * 0.24, 0.055),
    h: o300.h
  };

  const shadow = {
    L: Math.max(0.18, o700.L * 0.44),
    C: o700.C * 0.55,
    h: o700.h
  };

  return {
    50: oklchToHex(highlight),
    100: oklchToHex(interpolateOklch(o300, highlight, 0.68)),
    200: oklchToHex(interpolateOklch(o300, highlight, 0.34)),
    300: hex300,
    400: hex400,
    500: oklchToHex(interpolateOklch(o400, o700, 1 / 3)),
    600: oklchToHex(interpolateOklch(o400, o700, 2 / 3)),
    700: hex700,
    800: oklchToHex(interpolateOklch(o700, shadow, 0.33)),
    900: oklchToHex(interpolateOklch(o700, shadow, 0.67)),
    950: oklchToHex(shadow)
  };
}

export function loadPaletteJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(raw);
  if (!data || typeof data !== 'object' || !data.id || !data.modes || !data.modes.light) {
    throw new Error(`Invalid palette JSON (${filePath}): requires "id", "name", and "modes.light".`);
  }
  return data;
}

export function loadShippedPalettes() {
  const dir = path.join(ROOT_DIR, 'palettes');
  return ['pop', 'candy', 'acid'].map((id) => loadPaletteJson(path.join(dir, `${id}.json`)));
}

/**
 * Evaluates all contrast pairs for a palette JSON across available modes.
 * Returns { warnings, rows, surfaceChecks, scales }.
 */
export function evaluatePaletteContrast(palette) {
  const warnings = [];
  const rows = [];
  const surfaceChecks = [];
  const blackFallback = (palette.neutrals && palette.neutrals.black) || '#111111';
  const modeEntries = Object.entries(palette.modes || {}).filter(([, m]) => m && typeof m === 'object');

  for (const [modeName, modeData] of modeEntries) {
    const paper = normalizeHex(modeData.paper);
    const surface = normalizeHex(modeData.surface || (modeName === 'light' ? '#FFFFFF' : paper));
    const textInk = normalizeHex(modeData.ink || (modeName === 'light' ? '#111111' : '#F4F4F0'));
    const border = normalizeHex(modeData.border || textInk);
    const shadow = normalizeHex(modeData.shadow || border);

    const textOnPaper = contrastRatio(textInk, paper);
    const textOnSurface = contrastRatio(textInk, surface);
    const borderOnPaper = contrastRatio(border, paper);
    const shadowOnPaper = contrastRatio(shadow, paper);
    const shadowOnSurface = contrastRatio(shadow, surface);

    if (textOnPaper < 4.5) {
      warnings.push(`text / ${modeName}: ink ${textInk} on paper ${paper} is ${textOnPaper.toFixed(2)}:1, below AA (4.5:1)`);
    }
    if (textOnSurface < 4.5) {
      warnings.push(`text / ${modeName}: ink ${textInk} on surface ${surface} is ${textOnSurface.toFixed(2)}:1, below AA (4.5:1)`);
    }
    if (borderOnPaper < 3.0) {
      warnings.push(`border / ${modeName}: border ${border} on paper ${paper} is ${borderOnPaper.toFixed(2)}:1, below 3.0:1`);
    }
    if (shadowOnPaper < 3.0) {
      warnings.push(`shadow / ${modeName}: shadow ${shadow} on paper ${paper} is ${shadowOnPaper.toFixed(2)}:1, below 3.0:1`);
    }
    if (shadowOnSurface < 3.0) {
      warnings.push(`shadow / ${modeName}: shadow ${shadow} on surface ${surface} is ${shadowOnSurface.toFixed(2)}:1, below 3.0:1`);
    }

    surfaceChecks.push({
      palette: palette.id,
      paletteName: palette.name || palette.id,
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

    const roles = modeData.roles || {};
    for (const role of ROLE_NAMES) {
      const entry = roles[role];
      if (!entry) continue;
      const fill = normalizeHex(entry.fill);
      const onFill = normalizeHex(entry.onFill || blackFallback);
      const ink = normalizeHex(entry.ink);

      const onFillContrast = contrastRatio(onFill, fill);
      const inkOnPaperContrast = contrastRatio(ink, paper);
      const inkOnSurfaceContrast = contrastRatio(ink, surface);

      if (onFillContrast < 4.5) {
        warnings.push(`${role} / ${modeName}: black on fill (${onFill} on ${fill}) is ${onFillContrast.toFixed(2)}:1, below AA`);
      }
      if (inkOnPaperContrast < 4.5) {
        warnings.push(`${role} / ${modeName}: ink (${ink}) on paper (${paper}) is ${inkOnPaperContrast.toFixed(2)}:1, below AA`);
      }
      if (inkOnSurfaceContrast < 4.5) {
        warnings.push(`${role} / ${modeName}: ink (${ink}) on surface (${surface}) is ${inkOnSurfaceContrast.toFixed(2)}:1, below AA`);
      }

      rows.push({ kind: 'role', name: role, mode: modeName, fill, onFill, ink, onFillContrast, inkOnPaperContrast, inkOnSurfaceContrast });
    }

    const hues = modeData.hues || {};
    for (const hue of HUE_NAMES) {
      const entry = hues[hue];
      if (!entry) continue;
      const fill = normalizeHex(entry.fill);
      const onFill = normalizeHex(entry.onFill || blackFallback);
      const ink = normalizeHex(entry.ink);

      const onFillContrast = contrastRatio(onFill, fill);
      const inkOnPaperContrast = contrastRatio(ink, paper);
      const inkOnSurfaceContrast = contrastRatio(ink, surface);

      if (onFillContrast < 4.5) {
        warnings.push(`hue ${hue} / ${modeName}: black on fill (${onFill} on ${fill}) is ${onFillContrast.toFixed(2)}:1, below AA`);
      }
      if (inkOnPaperContrast < 4.5) {
        warnings.push(`hue ${hue} / ${modeName}: ink (${ink}) on paper (${paper}) is ${inkOnPaperContrast.toFixed(2)}:1, below AA`);
      }
      if (inkOnSurfaceContrast < 4.5) {
        warnings.push(`hue ${hue} / ${modeName}: ink (${ink}) on surface (${surface}) is ${inkOnSurfaceContrast.toFixed(2)}:1, below AA`);
      }

      rows.push({ kind: 'hue', name: hue, mode: modeName, fill, onFill, ink, onFillContrast, inkOnPaperContrast, inkOnSurfaceContrast });
    }
  }

  const scales = {};
  const lightHues = (palette.modes.light && palette.modes.light.hues) || {};
  const darkHues = (palette.modes.dark && palette.modes.dark.hues) || {};
  for (const hue of HUE_NAMES) {
    if (!lightHues[hue]) continue;
    const fill = lightHues[hue].fill;
    const lightInk = lightHues[hue].ink;
    const darkInk = darkHues[hue] ? darkHues[hue].ink : fill;
    scales[hue] = generateHueScale({ fill, lightInk, darkInk });
  }

  return { warnings, rows, surfaceChecks, scales };
}

/**
 * Generates src/css/tokens-core.css from Pop Classic light palette JSON.
 * Keeps spacing, typography, z-index, and layout tokens preserved cleanly.
 */
export function generateCoreTokensCss(popPalette) {
  const light = popPalette.modes.light;
  const dark = popPalette.modes.dark;
  const black = normalizeHex((popPalette.neutrals && popPalette.neutrals.black) || '#111111');
  const white = normalizeHex((popPalette.neutrals && popPalette.neutrals.white) || '#FFFFFF');
  const paper = normalizeHex(light.paper);

  const lines = [
    '@layer tokens, base, layout, components, utilities, overrides;',
    '',
    '@layer tokens {',
    '  /* Generated from palettes/pop.json. Edit palettes/pop.json to tune colors. */',
    '  :root {',
    '    /* === Neutral Anchors === */',
    `    --wk-neutral-black: ${black};`,
    `    --wk-neutral-white: ${white};`,
    `    --wk-neutral-paper: ${paper};`,
    '',
    '    /* === Core Role Hue Families (7: indigo/pink/green/orange/yellow/red/cyan); full 12 hues live in colors/hues.css === */'
  ];

  for (const hue of CORE_ROLE_HUES) {
    const lh = light.hues[hue];
    const hex400 = normalizeHex(lh.fill);
    const hex700 = normalizeHex(lh.ink);
    lines.push(`    --wk-hue-${hue}-400: ${hex400};`);
    lines.push(`    --wk-hue-${hue}-700: ${hex700};`);
    lines.push(`    --wk-hue-${hue}-fill: var(--wk-hue-${hue}-400);`);
    lines.push(`    --wk-hue-${hue}-on-fill: var(--wk-neutral-black);`);
    lines.push(`    --wk-hue-${hue}-ink: var(--wk-hue-${hue}-700);`);
    lines.push('');
  }

  lines.push(
    '    --wk-raw-backdrop: rgba(17, 17, 17, 0.55);',
    '',
    '    /* === Raw Borders & Radius === */',
    '    --wk-raw-border-width: 2px;',
    '    --wk-raw-border-width-thick: 3px;',
    '    --wk-raw-radius: 0px;',
    '',
    '    /* === Raw Spacing Scale === */',
    '    --wk-raw-space-0: 0;',
    '    --wk-raw-space-1: 0.25rem;',
    '    --wk-raw-space-2: 0.5rem;',
    '    --wk-raw-space-3: 0.75rem;',
    '    --wk-raw-space-4: 1rem;',
    '    --wk-raw-space-5: 1.25rem;',
    '    --wk-raw-space-6: 1.5rem;',
    '    --wk-raw-space-8: 2rem;',
    '    --wk-raw-space-10: 2.5rem;',
    '    --wk-raw-space-12: 3rem;',
    '',
    '    /* === Raw Typography Scale === */',
    '    --wk-raw-font-sans: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;',
    '    --wk-raw-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;',
    '',
    '    --wk-raw-text-xs: 0.75rem;',
    '    --wk-raw-text-sm: 0.875rem;',
    '    --wk-raw-text-base: 1rem;',
    '    --wk-raw-text-lg: 1.125rem;',
    '    --wk-raw-text-xl: 1.25rem;',
    '    --wk-raw-text-2xl: 1.5rem;',
    '    --wk-raw-text-3xl: 1.875rem;',
    '    --wk-raw-text-4xl: 2.25rem;',
    '',
    '    --wk-raw-font-normal: 400;',
    '    --wk-raw-font-medium: 500;',
    '    --wk-raw-font-bold: 700;',
    '    --wk-raw-font-black: 800;',
    '',
    '    --wk-raw-leading-tight: 1.15;',
    '    --wk-raw-leading-normal: 1.5;',
    '',
    '    /* === Raw Z-Index Scale === */',
    '    --wk-raw-z-base: 1;',
    '    --wk-raw-z-sticky: 20;',
    '    --wk-raw-z-dropdown: 30;',
    '    --wk-raw-z-drawer: 40;',
    '    --wk-raw-z-modal: 50;',
    '    --wk-raw-z-toast: 60;',
    '    --wk-raw-z-tooltip: 70;',
    '',
    '    /* === Raw Layout Dimensions === */',
    '    --wk-raw-sidebar-width: 260px;',
    '    --wk-raw-sidebar-collapsed-width: 72px;',
    '    --wk-raw-topbar-height: 64px;',
    '    --wk-raw-container-max: 1280px;',
    '    --wk-raw-touch-target: 2.75rem;',
    '  }',
    '}',
    ''
  );

  return lines.join('\n');
}

function buildPaletteBaseDecls(palette, includeAnchors, includeTransition) {
  const light = palette.modes.light;
  const dark = palette.modes.dark || null;
  const id = palette.id;
  const isDefault = Boolean(palette.isDefault);
  const lightSelector = isDefault ? `:root,\n  [data-wk-palette="${id}"]` : `[data-wk-palette="${id}"]`;
  const lines = [];

  lines.push(`  ${lightSelector} {`);
  lines.push(`    --wk-neutral-paper: ${normalizeHex(light.paper)};`);
  lines.push('    --wk-color-bg: var(--wk-role-paper);');
  lines.push(`    --wk-color-surface: ${normalizeHex(light.surface) === normalizeHex(palette.neutrals?.white || '#FFFFFF') ? 'var(--wk-neutral-white)' : normalizeHex(light.surface)};`);
  lines.push(`    --wk-color-ink: ${normalizeHex(light.ink) === normalizeHex(palette.neutrals?.black || '#111111') ? 'var(--wk-neutral-black)' : normalizeHex(light.ink)};`);
  lines.push(`    --wk-color-ink-inverse: ${normalizeHex(light.inkInverse) === normalizeHex(palette.neutrals?.white || '#FFFFFF') ? 'var(--wk-neutral-white)' : normalizeHex(light.inkInverse)};`);
  lines.push(`    --wk-color-border: ${normalizeHex(light.border) === normalizeHex(palette.neutrals?.black || '#111111') ? 'var(--wk-neutral-black)' : normalizeHex(light.border)};`);
  lines.push(`    --wk-color-shadow: ${normalizeHex(light.shadow) === normalizeHex(palette.neutrals?.black || '#111111') ? 'var(--wk-neutral-black)' : normalizeHex(light.shadow)};`);

  if (light.surfaceSubtle) lines.push(`    --wk-color-surface-subtle: ${light.surfaceSubtle};`);
  if (light.surfaceMuted) lines.push(`    --wk-color-surface-muted: ${light.surfaceMuted};`);
  if (light.inkMuted) lines.push(`    --wk-color-ink-muted: ${light.inkMuted};`);
  if (light.backdrop) lines.push(`    --wk-color-backdrop: ${light.backdrop};`);

  for (const hue of HUE_NAMES) {
    const lh = light.hues[hue];
    if (!lh) continue;
    const dh = dark && dark.hues && dark.hues[hue] ? dark.hues[hue] : lh;
    const hex300 = normalizeHex(dh.ink);
    const hex400 = normalizeHex(lh.fill);
    const hex700 = normalizeHex(lh.ink);
    lines.push(`    --wk-hue-${hue}-300: ${hex300};`);
    lines.push(`    --wk-hue-${hue}-400: ${hex400};`);
    lines.push(`    --wk-hue-${hue}-700: ${hex700};`);
    lines.push(`    --wk-hue-${hue}-fill: var(--wk-hue-${hue}-400);`);
    lines.push(`    --wk-hue-${hue}-ink: var(--wk-hue-${hue}-700);`);
  }

  const findMatchingHue = (modeObj, roleObj) => {
    if (!modeObj || !modeObj.hues || !roleObj) return null;
    for (const h of HUE_NAMES) {
      const mh = modeObj.hues[h];
      if (mh && normalizeHex(mh.fill) === normalizeHex(roleObj.fill) && normalizeHex(mh.ink) === normalizeHex(roleObj.ink)) {
        return h;
      }
    }
    return null;
  };

  for (const role of ['success', 'warning', 'danger', 'info']) {
    const lr = light.roles[role];
    if (!lr) continue;
    const matchHue = findMatchingHue(light, lr);
    if (matchHue && (!dark || findMatchingHue(dark, dark.roles?.[role]) === matchHue)) {
      lines.push(`    --wk-role-${role}-fill: var(--wk-hue-${matchHue}-fill);`);
      lines.push(`    --wk-role-${role}-on-fill: var(--wk-neutral-black);`);
      lines.push(`    --wk-role-${role}-ink: var(--wk-hue-${matchHue}-ink);`);
    } else {
      lines.push(`    --wk-role-${role}-fill: ${normalizeHex(lr.fill)};`);
      lines.push(`    --wk-role-${role}-on-fill: var(--wk-neutral-black);`);
      lines.push(`    --wk-role-${role}-ink: ${normalizeHex(lr.ink)};`);
    }
  }
  lines.push('  }');
  lines.push('');

  for (const role of ['primary', 'secondary']) {
    const lr = light.roles[role];
    if (!lr) continue;
    const whereSel = isDefault
      ? `:where(:root, [data-wk-palette="${id}"]):not([data-wk-${role}])`
      : `:where([data-wk-palette="${id}"]):not([data-wk-${role}])`;
    lines.push(`  ${whereSel} {`);
    const matchHue = findMatchingHue(light, lr);
    if (matchHue && (!dark || findMatchingHue(dark, dark.roles?.[role]) === matchHue)) {
      lines.push(`    --wk-role-${role}-fill: var(--wk-hue-${matchHue}-fill);`);
      lines.push(`    --wk-role-${role}-on-fill: var(--wk-neutral-black);`);
      lines.push(`    --wk-role-${role}-ink: var(--wk-hue-${matchHue}-ink);`);
    } else {
      lines.push(`    --wk-role-${role}-fill: ${normalizeHex(lr.fill)};`);
      lines.push(`    --wk-role-${role}-on-fill: var(--wk-neutral-black);`);
      lines.push(`    --wk-role-${role}-ink: ${normalizeHex(lr.ink)};`);
    }
    lines.push('  }');
    lines.push('');
  }

  if (dark) {
    const writeDarkBlock = (selectorPrefix, indent, isMediaBlock) => {
      lines.push(`${indent}${selectorPrefix} {`);
      lines.push(`${indent}  --wk-neutral-paper: ${normalizeHex(dark.paper)};`);
      lines.push(`${indent}  --wk-color-surface: ${normalizeHex(dark.surface)};`);
      if (dark.surfaceSubtle) lines.push(`${indent}  --wk-color-surface-subtle: ${dark.surfaceSubtle};`);
      if (dark.surfaceMuted) lines.push(`${indent}  --wk-color-surface-muted: ${dark.surfaceMuted};`);
      lines.push(`${indent}  --wk-color-ink: ${normalizeHex(dark.ink)};`);
      if (dark.inkMuted) lines.push(`${indent}  --wk-color-ink-muted: ${dark.inkMuted};`);
      lines.push(`${indent}  --wk-color-ink-inverse: ${normalizeHex(dark.inkInverse)};`);
      lines.push(`${indent}  --wk-color-border: ${normalizeHex(dark.border)};`);
      lines.push(`${indent}  --wk-color-shadow: ${normalizeHex(dark.shadow)};`);
      if (dark.backdrop) lines.push(`${indent}  --wk-color-backdrop: ${dark.backdrop};`);

      for (const hue of HUE_NAMES) {
        const dh = dark.hues && dark.hues[hue];
        if (!dh) continue;
        const lh = light.hues && light.hues[hue];
        if (lh && normalizeHex(dh.fill) !== normalizeHex(lh.fill)) {
          lines.push(`${indent}  --wk-hue-${hue}-fill: ${normalizeHex(dh.fill)};`);
        }
        lines.push(`${indent}  --wk-hue-${hue}-ink: var(--wk-hue-${hue}-300);`);
      }
      for (const role of ['success', 'warning', 'danger', 'info']) {
        const dr = dark.roles && dark.roles[role];
        if (!dr) continue;
        const lr = light.roles && light.roles[role];
        const matchHue = lr ? findMatchingHue(light, lr) : null;
        if (matchHue && findMatchingHue(dark, dr) === matchHue) {
          continue;
        }
        if (lr && normalizeHex(dr.fill) !== normalizeHex(lr.fill)) {
          lines.push(`${indent}  --wk-role-${role}-fill: ${normalizeHex(dr.fill)};`);
        }
        lines.push(`${indent}  --wk-role-${role}-ink: ${normalizeHex(dr.ink)};`);
      }
      lines.push(`${indent}}`);
      lines.push('');

      for (const role of ['primary', 'secondary']) {
        const dr = dark.roles && dark.roles[role];
        if (!dr) continue;
        const lr = light.roles && light.roles[role];
        const matchHue = lr ? findMatchingHue(light, lr) : null;
        if (matchHue && findMatchingHue(dark, dr) === matchHue) {
          continue;
        }
        let whereSel;
        if (isMediaBlock) {
          whereSel = isDefault
            ? `:where(:root:not([data-wk-palette]), [data-wk-palette="${id}"])[data-wk-mode="system"]:not([data-wk-${role}])`
            : `:where([data-wk-palette="${id}"])[data-wk-mode="system"]:not([data-wk-${role}])`;
        } else {
          whereSel = isDefault
            ? `:where(:root:not([data-wk-palette]), [data-wk-palette="${id}"])[data-wk-mode="dark"]:not([data-wk-${role}])`
            : `:where([data-wk-palette="${id}"][data-wk-mode="dark"]):not([data-wk-${role}])`;
        }
        lines.push(`${indent}${whereSel} {`);
        if (lr && normalizeHex(dr.fill) !== normalizeHex(lr.fill)) {
          lines.push(`${indent}  --wk-role-${role}-fill: ${normalizeHex(dr.fill)};`);
        }
        lines.push(`${indent}  --wk-role-${role}-ink: ${normalizeHex(dr.ink)};`);
        lines.push(`${indent}}`);
        lines.push('');
      }
    };

    const darkSelector = isDefault
      ? `:root:not([data-wk-palette])[data-wk-mode="dark"],\n  [data-wk-palette="${id}"][data-wk-mode="dark"]`
      : `[data-wk-palette="${id}"][data-wk-mode="dark"]`;
    writeDarkBlock(darkSelector, '  ', false);

    lines.push('  @media (prefers-color-scheme: dark) {');
    const mediaSelector = isDefault
      ? `:root:not([data-wk-palette])[data-wk-mode="system"],\n    [data-wk-palette="${id}"][data-wk-mode="system"]`
      : `[data-wk-palette="${id}"][data-wk-mode="system"]`;
    writeDarkBlock(mediaSelector, '    ', true);
    lines.push('  }');
  }

  if (includeTransition) {
    lines.push('');
    lines.push('  @media (prefers-reduced-motion: no-preference) {');
    lines.push('    body,');
    lines.push('    .wk-card,');
    lines.push('    .wk-btn,');
    lines.push('    .wk-badge,');
    lines.push('    .wk-alert,');
    lines.push('    .wk-topbar,');
    lines.push('    .wk-sidebar,');
    lines.push('    .wk-footer {');
    lines.push('      transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;');
    lines.push('    }');
    lines.push('  }');
  }

  return lines.join('\n');
}

export function generateThemeCss(palette) {
  const header = [
    '/*',
    ` * Wakuframe Palette: ${palette.name || palette.id}${palette.isDefault ? ' (Default)' : ''}`,
    ` * ${palette.description || 'Generated from palette JSON source.'}`,
    ` * Usage: <html data-wk-palette="${palette.id}" data-wk-mode="light|dark|system">`,
    ' * Generated by scripts/palette.mjs — edit palettes/' + palette.id + '.json instead.',
    ' */',
    '',
    '@layer overrides {',
    buildPaletteBaseDecls(palette, true, Boolean(palette.isDefault)),
    '}',
    ''
  ];
  return header.join('\n');
}

/**
 * Generates src/css/colors/hues.css defining all 12 Pop Classic hue families
 * plus data-wk-primary / data-wk-secondary role selectors.
 */
export function generateHuesCss(popPalette) {
  const light = popPalette.modes.light;
  const lines = [
    '@layer tokens {',
    '  /* Full 12-hue families generated from palettes/pop.json (optional for core-only builds). */',
    '  :root {'
  ];

  for (const hue of HUE_NAMES) {
    const lh = light.hues[hue];
    const hex400 = normalizeHex(lh.fill);
    const hex700 = normalizeHex(lh.ink);
    lines.push(`    --wk-hue-${hue}-400: ${hex400};`);
    lines.push(`    --wk-hue-${hue}-700: ${hex700};`);
    lines.push(`    --wk-hue-${hue}-fill: var(--wk-hue-${hue}-400);`);
    lines.push(`    --wk-hue-${hue}-on-fill: var(--wk-neutral-black);`);
    lines.push(`    --wk-hue-${hue}-ink: var(--wk-hue-${hue}-700);`);
  }

  lines.push('  }');
  lines.push('}');
  lines.push('');
  lines.push('@layer overrides {');
  for (const hue of HUE_NAMES) {
    lines.push(`  [data-wk-primary="${hue}"] { --wk-role-primary-fill: var(--wk-hue-${hue}-fill); --wk-role-primary-on-fill: var(--wk-hue-${hue}-on-fill); --wk-role-primary-ink: var(--wk-hue-${hue}-ink); }`);
  }
  lines.push('');
  for (const hue of HUE_NAMES) {
    lines.push(`  [data-wk-secondary="${hue}"] { --wk-role-secondary-fill: var(--wk-hue-${hue}-fill); --wk-role-secondary-on-fill: var(--wk-hue-${hue}-on-fill); --wk-role-secondary-ink: var(--wk-hue-${hue}-ink); }`);
  }
  lines.push('}');
  lines.push('');
  return lines.join('\n');
}

/**
 * Generates src/css/colors/scales.css defining all 11 OKLCH scale steps (50..950)
 * for every shipped palette (used optionally or via full bundle).
 */
export function generateScalesCss(palettes) {
  const lines = [
    '@layer tokens {',
    '  /* Generated 11-step OKLCH hue scales from palettes/*.json (300=dark ink, 400=fill, 700=light ink). */'
  ];

  for (const palette of palettes) {
    const id = palette.id;
    const selector = palette.isDefault ? `:root,\n  [data-wk-palette="${id}"]` : `[data-wk-palette="${id}"]`;
    const { scales } = evaluatePaletteContrast(palette);

    lines.push(`  ${selector} {`);
    for (const hue of HUE_NAMES) {
      const ramp = scales[hue];
      if (!ramp) continue;
      for (const step of SCALE_STEPS) {
        lines.push(`    --wk-hue-${hue}-${step}: ${ramp[step]};`);
      }
    }
    lines.push('  }');
    lines.push('');
  }

  lines.push('}');
  lines.push('');
  return lines.join('\n');
}

/**
 * Generates a complete standalone theme CSS file for a custom palette JSON
 * (including its 11-step scales, hue mappings, role mappings, and dark/system modes).
 */
export function generateCustomThemeCss(palette) {
  const id = palette.id;
  const { scales } = evaluatePaletteContrast(palette);
  const light = palette.modes.light;
  const dark = palette.modes.dark || null;

  const scaleLines = [];
  scaleLines.push(`@layer tokens {`);
  scaleLines.push(`  [data-wk-palette="${id}"] {`);
  for (const hue of HUE_NAMES) {
    const ramp = scales[hue];
    if (!ramp) continue;
    for (const step of SCALE_STEPS) {
      scaleLines.push(`    --wk-hue-${hue}-${step}: ${ramp[step]};`);
    }
  }
  scaleLines.push('  }');
  scaleLines.push('}');
  scaleLines.push('');

  const overridesHeader = [
    '/*',
    ` * Wakuframe Custom Palette: ${palette.name || id}`,
    ` * ${palette.description || 'Generated by scripts/palette.mjs'}`,
    ` * Usage: <html data-wk-palette="${id}" data-wk-mode="light|dark|system">`,
    ' */',
    '',
    '@layer tokens, base, layout, components, utilities, overrides;',
    '',
    scaleLines.join('\n'),
    '@layer overrides {',
    buildPaletteBaseDecls({ ...palette, isDefault: false }, true, false),
    '}',
    ''
  ];

  return overridesHeader.join('\n');
}
