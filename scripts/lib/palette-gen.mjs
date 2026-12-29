import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

export const THEME_IDS = ['pop', 'candy', 'acid', 'retro', 'forest', 'ocean'];
export const ROLE_NAMES = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];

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

export function mixSrgbHex(hexA, pctA, hexB) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const wA = pctA / 100;
  const wB = 1 - wA;
  return rgbToHex([
    a[0] * wA + b[0] * wB,
    a[1] * wA + b[1] * wB,
    a[2] * wA + b[2] * wB
  ]);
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

export function loadColorSet() {
  const filePath = path.join(ROOT_DIR, 'palettes/colors.json');
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function loadPaletteJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(raw);
  if (!data || typeof data !== 'object' || !data.id || !data.modes || !data.modes.light) {
    throw new Error(`Invalid theme JSON (${filePath}): requires "id" and "modes.light".`);
  }
  return data;
}

export function loadShippedPalettes() {
  const dir = path.join(ROOT_DIR, 'palettes');
  return THEME_IDS.map((id) => loadPaletteJson(path.join(dir, `${id}.json`)));
}

function getNeutralRef(hex, palette) {
  const norm = normalizeHex(hex);
  const black = normalizeHex((palette.neutrals && palette.neutrals.black) || '#171A1D');
  const white = normalizeHex((palette.neutrals && palette.neutrals.white) || '#FFFDF7');
  if (norm === black) return 'var(--wk-neutral-black)';
  if (norm === white) return 'var(--wk-neutral-white)';
  return norm;
}

/**
 * Evaluates contrast pairs for a theme JSON across available modes.
 * Checks ink, inkMuted, inkInverse, border (paper + surface), shadow (paper + surface),
 * and per role: onFill on fill, onFill on hover, role.ink on paper + surface, ink on soft.
 */
export function evaluatePaletteContrast(palette) {
  const warnings = [];
  const rows = [];
  const surfaceChecks = [];
  const blackFallback = normalizeHex((palette.neutrals && palette.neutrals.black) || '#171A1D');
  const whiteFallback = normalizeHex((palette.neutrals && palette.neutrals.white) || '#FFFDF7');
  const modeEntries = Object.entries(palette.modes || {}).filter(([, m]) => m && typeof m === 'object');

  for (const [modeName, modeData] of modeEntries) {
    const paper = normalizeHex(modeData.paper);
    const surface = normalizeHex(modeData.surface || (modeName === 'light' ? whiteFallback : '#2D3136'));
    const surfaceSubtle = modeData.surfaceSubtle && /^#/.test(modeData.surfaceSubtle)
      ? normalizeHex(modeData.surfaceSubtle)
      : mixSrgbHex(paper, 92, blackFallback);
    const surfaceMuted = modeData.surfaceMuted && /^#/.test(modeData.surfaceMuted)
      ? normalizeHex(modeData.surfaceMuted)
      : mixSrgbHex(paper, 84, blackFallback);
    const textInk = normalizeHex(modeData.ink || (modeName === 'light' ? blackFallback : '#F0F2F3'));
    const inkMuted = modeData.inkMuted && /^#/.test(modeData.inkMuted)
      ? normalizeHex(modeData.inkMuted)
      : (modeName === 'light' ? '#444B51' : '#C6CBCF');
    const inkInverse = normalizeHex(modeData.inkInverse || (modeName === 'light' ? whiteFallback : blackFallback));
    const border = normalizeHex(modeData.border || textInk);
    const shadow = normalizeHex(modeData.shadow || border);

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

    if (textOnPaper < 4.5) warnings.push(`text / ${modeName}: ink ${textInk} on paper ${paper} is ${textOnPaper.toFixed(2)}:1, below AA (4.5:1)`);
    if (textOnSurface < 4.5) warnings.push(`text / ${modeName}: ink ${textInk} on surface ${surface} is ${textOnSurface.toFixed(2)}:1, below AA (4.5:1)`);
    if (textOnSubtle < 4.5) warnings.push(`text / ${modeName}: ink ${textInk} on surfaceSubtle ${surfaceSubtle} is ${textOnSubtle.toFixed(2)}:1, below AA (4.5:1)`);
    if (textOnMuted < 4.5) warnings.push(`text / ${modeName}: ink ${textInk} on surfaceMuted ${surfaceMuted} is ${textOnMuted.toFixed(2)}:1, below AA (4.5:1)`);
    if (mutedOnPaper < 4.5) warnings.push(`inkMuted / ${modeName}: ${inkMuted} on paper ${paper} is ${mutedOnPaper.toFixed(2)}:1, below AA (4.5:1)`);
    if (mutedOnSurface < 4.5) warnings.push(`inkMuted / ${modeName}: ${inkMuted} on surface ${surface} is ${mutedOnSurface.toFixed(2)}:1, below AA (4.5:1)`);
    if (mutedOnSubtle < 4.5) warnings.push(`inkMuted / ${modeName}: ${inkMuted} on surfaceSubtle ${surfaceSubtle} is ${mutedOnSubtle.toFixed(2)}:1, below AA (4.5:1)`);
    if (inverseOnInk < 4.5) warnings.push(`inkInverse / ${modeName}: ${inkInverse} on ink ${textInk} is ${inverseOnInk.toFixed(2)}:1, below AA (4.5:1)`);
    if (borderOnPaper < 3.0) warnings.push(`border / ${modeName}: border ${border} on paper ${paper} is ${borderOnPaper.toFixed(2)}:1, below 3.0:1`);
    if (borderOnSurface < 3.0) warnings.push(`border / ${modeName}: border ${border} on surface ${surface} is ${borderOnSurface.toFixed(2)}:1, below 3.0:1`);
    if (shadowOnPaper < 3.0) warnings.push(`shadow / ${modeName}: shadow ${shadow} on paper ${paper} is ${shadowOnPaper.toFixed(2)}:1, below 3.0:1`);
    if (shadowOnSurface < 3.0) warnings.push(`shadow / ${modeName}: shadow ${shadow} on surface ${surface} is ${shadowOnSurface.toFixed(2)}:1, below 3.0:1`);

    surfaceChecks.push({
      palette: palette.id,
      paletteName: palette.name || palette.id,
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

    const roles = modeData.roles || {};
    for (const role of ROLE_NAMES) {
      const entry = roles[role];
      if (!entry) continue;
      const fill = normalizeHex(entry.fill);
      const onFill = normalizeHex(entry.onFill || blackFallback);
      const ink = normalizeHex(entry.ink);
      const hoverMixTarget = onFill === whiteFallback ? blackFallback : whiteFallback;
      const hoverBg = mixSrgbHex(fill, 86, hoverMixTarget);
      const softBg = mixSrgbHex(fill, 18, paper);

      const onFillContrast = contrastRatio(onFill, fill);
      const onFillHoverContrast = contrastRatio(onFill, hoverBg);
      const inkOnPaperContrast = contrastRatio(ink, paper);
      const inkOnSurfaceContrast = contrastRatio(ink, surface);
      const textOnSoftContrast = contrastRatio(textInk, softBg);

      if (onFillContrast < 4.5) warnings.push(`${role} / ${modeName}: onFill (${onFill}) on fill (${fill}) is ${onFillContrast.toFixed(2)}:1, below AA`);
      if (onFillHoverContrast < 4.5) warnings.push(`${role} / ${modeName}: onFill (${onFill}) on hover (${hoverBg}) is ${onFillHoverContrast.toFixed(2)}:1, below AA`);
      if (inkOnPaperContrast < 4.5) warnings.push(`${role} / ${modeName}: ink (${ink}) on paper (${paper}) is ${inkOnPaperContrast.toFixed(2)}:1, below AA`);
      if (inkOnSurfaceContrast < 4.5) warnings.push(`${role} / ${modeName}: ink (${ink}) on surface (${surface}) is ${inkOnSurfaceContrast.toFixed(2)}:1, below AA`);
      if (textOnSoftContrast < 4.5) warnings.push(`${role} / ${modeName}: ink (${textInk}) on soft (${softBg}) is ${textOnSoftContrast.toFixed(2)}:1, below AA`);

      rows.push({
        kind: 'role',
        palette: palette.id,
        paletteName: palette.name || palette.id,
        name: role,
        role,
        mode: modeName,
        fill,
        onFill,
        ink,
        hoverBg,
        softBg,
        onFillContrast,
        onFillHoverContrast,
        inkOnPaperContrast,
        inkOnSurfaceContrast,
        textOnSoftContrast
      });
    }
  }

  return { warnings, rows, surfaceChecks };
}

/**
 * Generates src/css/tokens-core.css with the fixed v0.7.1 color set (Section A)
 * plus raw spacing, typography, z-index, and layout tokens.
 */
export function generateCoreTokensCss(colorSet = loadColorSet()) {
  const lines = [
    '@layer tokens, base, layout, components, utilities, overrides;',
    '',
    '@layer tokens {',
    '  /* Generated from palettes/colors.json. Fixed color set (never changes with theme). */',
    '  :root {',
    '    /* === Neutral Role Anchors === */',
    '    --wk-neutral-black: var(--wk-gray-900);',
    '    --wk-neutral-white: var(--wk-milk);',
    '    --wk-neutral-paper: var(--wk-ivory);',
    '',
    '    /* === Color Families (12 x 5 steps + nickname aliases) === */'
  ];

  for (const [family, steps] of Object.entries(colorSet.families)) {
    for (const [step, entry] of Object.entries(steps)) {
      lines.push(`    --wk-${family}-${step}: ${normalizeHex(entry.hex)};`);
      lines.push(`    --wk-${entry.name}: var(--wk-${family}-${step});`);
    }
  }

  lines.push('');
  lines.push('    /* === Extras (nickname only) === */');
  for (const [name, hex] of Object.entries(colorSet.extras)) {
    lines.push(`    --wk-${name}: ${normalizeHex(hex)};`);
  }

  lines.push('');
  lines.push('    /* === Gray Scale (100-900) === */');
  for (const [step, hex] of Object.entries(colorSet.gray)) {
    lines.push(`    --wk-gray-${step}: ${normalizeHex(hex)};`);
  }

  lines.push(
    '',
    '    --wk-raw-backdrop: rgba(23, 26, 29, 0.55);',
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

/**
 * Generates opt-in src/css/colors/utilities.css for all Section A color tokens & aliases.
 */
export function generateColorUtilitiesCss(colorSet = loadColorSet()) {
  const names = [];
  for (const [family, steps] of Object.entries(colorSet.families)) {
    for (const [step, entry] of Object.entries(steps)) {
      names.push(`${family}-${step}`);
      if (entry.name !== `${family}-${step}`) {
        names.push(entry.name);
      }
    }
  }
  for (const name of Object.keys(colorSet.extras)) {
    names.push(name);
  }
  for (const step of Object.keys(colorSet.gray)) {
    names.push(`gray-${step}`);
  }

  const lines = [
    '@layer utilities {',
    '  /* Opt-in color utilities generated from palettes/colors.json (not included in core bundle). */'
  ];
  for (const name of names) {
    lines.push(`  .wk-bg-${name} { background-color: var(--wk-${name}); }`);
    lines.push(`  .wk-text-${name} { color: var(--wk-${name}); }`);
    lines.push(`  .wk-border-${name} { border-color: var(--wk-${name}); }`);
  }
  lines.push('}');
  lines.push('');
  return lines.join('\n');
}

function buildThemeBaseDecls(palette, includeTransition) {
  const light = palette.modes.light;
  const dark = palette.modes.dark || null;
  const id = palette.id;
  const isDefault = Boolean(palette.isDefault);
  const black = normalizeHex((palette.neutrals && palette.neutrals.black) || '#171A1D');
  const white = normalizeHex((palette.neutrals && palette.neutrals.white) || '#FFFDF7');
  const lightSelector = isDefault ? `:root,\n  [data-wk-palette="${id}"]` : `[data-wk-palette="${id}"]`;
  const lines = [];

  lines.push(`  ${lightSelector} {`);
  lines.push(`    --wk-neutral-paper: ${normalizeHex(light.paper)};`);
  lines.push('    --wk-color-bg: var(--wk-role-paper);');
  lines.push(`    --wk-color-surface: ${getNeutralRef(light.surface, palette)};`);
  lines.push(`    --wk-color-ink: ${getNeutralRef(light.ink, palette)};`);
  lines.push(`    --wk-color-ink-inverse: ${getNeutralRef(light.inkInverse, palette)};`);
  lines.push(`    --wk-color-border: ${getNeutralRef(light.border, palette)};`);
  lines.push(`    --wk-color-shadow: ${getNeutralRef(light.shadow, palette)};`);
  if (light.surfaceSubtle) lines.push(`    --wk-color-surface-subtle: ${light.surfaceSubtle};`);
  if (light.surfaceMuted) lines.push(`    --wk-color-surface-muted: ${light.surfaceMuted};`);
  if (light.inkMuted) lines.push(`    --wk-color-ink-muted: ${normalizeHex(light.inkMuted)};`);
  if (light.backdrop) lines.push(`    --wk-color-backdrop: ${light.backdrop};`);

  for (const role of ROLE_NAMES) {
    const lr = light.roles && light.roles[role];
    if (!lr) continue;
    const onFillHex = normalizeHex(lr.onFill || black);
    lines.push(`    --wk-role-${role}-fill: ${normalizeHex(lr.fill)};`);
    lines.push(`    --wk-role-${role}-on-fill: ${getNeutralRef(onFillHex, palette)};`);
    lines.push(`    --wk-role-${role}-ink: ${getNeutralRef(lr.ink, palette)};`);
    const hoverKey = role === 'secondary' ? 'accent' : role;
    if (onFillHex === white) {
      lines.push(`    --wk-color-${hoverKey}-hover: color-mix(in srgb, var(--wk-role-${role}-fill) 86%, var(--wk-neutral-black));`);
    }
  }
  lines.push('  }');
  lines.push('');

  if (dark) {
    const writeDarkBlock = (selectorPrefix, indent) => {
      lines.push(`${indent}${selectorPrefix} {`);
      lines.push(`${indent}  --wk-neutral-paper: ${normalizeHex(dark.paper)};`);
      lines.push(`${indent}  --wk-color-surface: ${getNeutralRef(dark.surface, palette)};`);
      if (dark.surfaceSubtle) lines.push(`${indent}  --wk-color-surface-subtle: ${normalizeHex(dark.surfaceSubtle)};`);
      if (dark.surfaceMuted) lines.push(`${indent}  --wk-color-surface-muted: ${normalizeHex(dark.surfaceMuted)};`);
      lines.push(`${indent}  --wk-color-ink: ${getNeutralRef(dark.ink, palette)};`);
      if (dark.inkMuted) lines.push(`${indent}  --wk-color-ink-muted: ${normalizeHex(dark.inkMuted)};`);
      lines.push(`${indent}  --wk-color-ink-inverse: ${getNeutralRef(dark.inkInverse, palette)};`);
      lines.push(`${indent}  --wk-color-border: ${getNeutralRef(dark.border, palette)};`);
      lines.push(`${indent}  --wk-color-shadow: ${getNeutralRef(dark.shadow, palette)};`);
      if (dark.backdrop) lines.push(`${indent}  --wk-color-backdrop: ${dark.backdrop};`);

      for (const role of ROLE_NAMES) {
        const dr = dark.roles && dark.roles[role];
        if (!dr) continue;
        const lr = light.roles && light.roles[role];
        const drOnFill = normalizeHex(dr.onFill || black);
        if (!lr || normalizeHex(dr.fill) !== normalizeHex(lr.fill)) {
          lines.push(`${indent}  --wk-role-${role}-fill: ${normalizeHex(dr.fill)};`);
        }
        if (!lr || drOnFill !== normalizeHex(lr.onFill || black)) {
          lines.push(`${indent}  --wk-role-${role}-on-fill: ${getNeutralRef(drOnFill, palette)};`);
        }
        lines.push(`${indent}  --wk-role-${role}-ink: ${getNeutralRef(dr.ink, palette)};`);
        const hoverKey = role === 'secondary' ? 'accent' : role;
        if (drOnFill === white && (!lr || normalizeHex(lr.onFill || black) !== white)) {
          lines.push(`${indent}  --wk-color-${hoverKey}-hover: color-mix(in srgb, var(--wk-role-${role}-fill) 86%, var(--wk-neutral-black));`);
        }
      }
      lines.push(`${indent}}`);
      lines.push('');
    };

    const darkSelector = isDefault
      ? `:root:not([data-wk-palette])[data-wk-mode="dark"],\n  [data-wk-palette="${id}"][data-wk-mode="dark"]`
      : `[data-wk-palette="${id}"][data-wk-mode="dark"]`;
    writeDarkBlock(darkSelector, '  ');

    lines.push('  @media (prefers-color-scheme: dark) {');
    const mediaSelector = isDefault
      ? `:root:not([data-wk-palette])[data-wk-mode="system"],\n    [data-wk-palette="${id}"][data-wk-mode="system"]`
      : `[data-wk-palette="${id}"][data-wk-mode="system"]`;
    writeDarkBlock(mediaSelector, '    ');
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
  return [
    '/*',
    ` * Wakuframe Theme: ${palette.name || palette.id}${palette.isDefault ? ' (Default)' : ''}`,
    ` * ${palette.description || 'Generated from theme JSON source.'}`,
    ` * Usage: <html data-wk-palette="${palette.id}" data-wk-mode="light|dark|system">`,
    ` * Generated by scripts/palette.mjs — edit palettes/${palette.id}.json instead.`,
    ' */',
    '',
    '@layer overrides {',
    buildThemeBaseDecls(palette, Boolean(palette.isDefault)),
    '}',
    ''
  ].join('\n');
}

export function generateCustomThemeCss(palette) {
  return [
    '/*',
    ` * Wakuframe Custom Theme: ${palette.name || palette.id}`,
    ` * ${palette.description || 'Generated by scripts/palette.mjs'}`,
    ` * Usage: <html data-wk-palette="${palette.id}" data-wk-mode="light|dark|system">`,
    ' */',
    '',
    '@layer tokens, base, layout, components, utilities, overrides;',
    '',
    '@layer overrides {',
    buildThemeBaseDecls({ ...palette, isDefault: false }, false),
    '}',
    ''
  ].join('\n');
}
