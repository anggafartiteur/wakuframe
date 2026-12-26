import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { syncShippedPaletteFiles } from './palette.mjs';
import { checkManifestCoverage, formatCoverageReport } from './lib/manifest-coverage.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CONFIG_PATH = path.join(ROOT_DIR, 'wakuframe.config.json');
const BUDGETS_PATH = path.join(ROOT_DIR, 'budgets.json');
const GENERATED_CONFIG_JS = path.join(ROOT_DIR, 'src/js/config.js');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const THEMES_DIR = path.join(ROOT_DIR, 'themes');

const LAYER_HEADER = '@layer tokens, base, layout, components, utilities, overrides;\n\n';

const CORE_CSS_FILES = [
  'src/css/tokens-core.css',
  'src/css/tokens-semantic.css',
  'src/css/base.css',
  'src/css/layout.css',
  'src/css/utilities.css'
];

const CORE_JS_FILES = [
  'src/js/config.js',
  'src/js/icons.js',
  'src/js/index.js'
];

const COMPONENT_CSS_FILES = [
  'src/css/components/forms.css',
  'src/css/components/data-display.css',
  'src/css/components/feedback.css',
  'src/css/components/bottom-nav.css',
  'src/css/components/nav-submenu.css'
];

const OPTIONAL_CSS_FILES = [
  'src/css/components/theme-panel.css'
];

const COLOR_MODULE_CSS_FILES = [
  'src/css/colors/hues.css',
  'src/css/colors/scales.css'
];

const CSS_FILES = [
  'src/css/tokens-core.css',
  'src/css/colors/hues.css',
  'src/css/colors/scales.css',
  'src/css/tokens-semantic.css',
  'src/css/base.css',
  'src/css/layout.css',
  ...COMPONENT_CSS_FILES,
  'src/css/utilities.css'
];

const COMPONENT_JS_FILES = [
  'src/js/theme-init.js',
  'src/js/theme.js',
  'src/js/theme-panel.js'
];

const JS_FILES = [
  'src/js/config.js',
  'src/js/icons.js',
  'src/js/sidebar.js',
  'src/js/dropdown.js',
  'src/js/modal.js',
  'src/js/tabs.js',
  'src/js/toast.js',
  'src/js/index.js'
];

/**
 * Generates src/js/config.js from wakuframe.config.json as an IIFE.
 * @param {Record<string, string>} config
 * @returns {string}
 */
function buildConfigJs(config) {
  const serialized = JSON.stringify(config, null, 2);
  return `(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  Wakuframe.config = ${serialized};

  Wakuframe.applyConfig = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    var cfg = Wakuframe.config || {};
    var bindings = [
      ['[data-wk-brand]', cfg.brandName],
      ['[data-wk-brand-short]', cfg.brandShort],
      ['[data-wk-tagline]', cfg.tagline],
      ['[data-wk-version]', cfg.version],
      ['[data-wk-year]', cfg.copyrightYear]
    ];

    for (var i = 0; i < bindings.length; i++) {
      var selector = bindings[i][0];
      var value = bindings[i][1];
      if (typeof value !== 'string') {
        continue;
      }
      if (scope.nodeType === 1 && typeof scope.matches === 'function' && scope.matches(selector)) {
        scope.textContent = value;
      }
      var nodes = scope.querySelectorAll(selector);
      for (var j = 0; j < nodes.length; j++) {
        nodes[j].textContent = value;
      }
    }

    if (scope === document) {
      var pageMeta = document.querySelector('meta[name="wk-page-title"]');
      var pageTitle = pageMeta ? (pageMeta.getAttribute('content') || '').trim() : '';
      var brandName = cfg.brandName || 'Wakuframe';
      document.title = pageTitle ? pageTitle + ' \\u2014 ' + brandName : brandName;
    }
  };
})(window);
`;
}

/**
 * Concatenates existing files in exact order, skipping missing ones.
 * @param {string[]} relativePaths
 * @returns {{ content: string, included: string[], skipped: string[] }}
 */
function concatFiles(relativePaths) {
  const chunks = [];
  const included = [];
  const skipped = [];

  for (const relPath of relativePaths) {
    const absPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(absPath)) {
      skipped.push(relPath);
      continue;
    }
    const text = fs.readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
    chunks.push(`/* === ${relPath} === */\n${text.trimEnd()}`);
    included.push(relPath);
  }

  return {
    content: chunks.join('\n\n') + (chunks.length ? '\n' : ''),
    included,
    skipped
  };
}

/**
 * Safely minifies CSS without breaking calc(), custom properties, or quoted strings.
 * @param {string} css
 * @returns {string}
 */
function minifyCss(css) {
  let out = '';
  let i = 0;
  const len = css.length;
  let pendingSpace = false;

  while (i < len) {
    const ch = css[i];

    // Preserve quoted strings verbatim
    if (ch === '"' || ch === "'") {
      if (pendingSpace && out.length > 0 && !/[\s{:;,(]$/.test(out)) {
        out += ' ';
      }
      pendingSpace = false;
      const quote = ch;
      out += quote;
      i++;
      while (i < len) {
        const c = css[i];
        out += c;
        if (c === '\\' && i + 1 < len) {
          i++;
          out += css[i];
        } else if (c === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    // Strip /* ... */ comments
    if (ch === '/' && css[i + 1] === '*') {
      i += 2;
      while (i < len && !(css[i] === '*' && css[i + 1] === '/')) {
        i++;
      }
      i += 2;
      pendingSpace = true;
      continue;
    }

    // Collapse whitespace
    if (/\s/.test(ch)) {
      pendingSpace = true;
      i++;
      continue;
    }

    // Punctuation where surrounding whitespace can be safely removed
    if (ch === '{' || ch === '}' || ch === ';' || ch === ',') {
      pendingSpace = false;
      out += ch;
      i++;
      continue;
    }

    // Remove trailing space before ')'
    if (ch === ')') {
      pendingSpace = false;
      out += ch;
      i++;
      continue;
    }

    if (pendingSpace) {
      const last = out[out.length - 1] || '';
      const suppressAfter = last === '{' || last === '}' || last === ';' || last === ',' || last === ':' || last === '(';
      if (out.length > 0 && !suppressAfter) {
        out += ' ';
      }
      pendingSpace = false;
    }

    out += ch;
    i++;
  }

  return out.replace(/;}/g, '}').trim();
}

/**
 * Determines whether '/' starts a regex literal based on preceding non-whitespace context.
 * @param {string} prevChar
 * @param {string} prevWord
 * @returns {boolean}
 */
function canStartRegex(prevChar, prevWord) {
  if (!prevChar) {
    return true;
  }
  if ('([{:;,=!&|?+-*%~^<>\n'.includes(prevChar)) {
    return true;
  }
  const regexPrefixKeywords = new Set([
    'return', 'typeof', 'void', 'delete', 'throw', 'case', 'in', 'instanceof', 'new', 'else', 'do'
  ]);
  return regexPrefixKeywords.has(prevWord);
}

/**
 * Safely strips JS comments and excess whitespace without breaking strings, regexes, or template literals.
 * Preserves line breaks to prevent ASI issues.
 * @param {string} js
 * @returns {string}
 */
function minifyJs(js) {
  let out = '';
  let i = 0;
  const len = js.length;
  let prevSigChar = '';
  let prevWord = '';
  let currentWord = '';

  function flushWord() {
    if (currentWord) {
      prevWord = currentWord;
      currentWord = '';
    }
  }

  function scanQuotedString(quote) {
    let str = quote;
    i++;
    while (i < len) {
      const c = js[i];
      str += c;
      if (c === '\\' && i + 1 < len) {
        i++;
        str += js[i];
      } else if (c === quote) {
        i++;
        break;
      }
      i++;
    }
    return str;
  }

  function scanTemplateLiteral() {
    let tpl = '`';
    i++;
    while (i < len) {
      const c = js[i];
      tpl += c;
      if (c === '\\' && i + 1 < len) {
        i++;
        tpl += js[i];
        i++;
        continue;
      }
      if (c === '$' && js[i + 1] === '{') {
        i++;
        tpl += '{';
        i++;
        let depth = 1;
        while (i < len && depth > 0) {
          const ec = js[i];
          if (ec === '"' || ec === "'") {
            tpl += scanQuotedString(ec);
            continue;
          }
          if (ec === '`') {
            tpl += scanTemplateLiteral();
            continue;
          }
          if (ec === '{') {
            depth++;
          } else if (ec === '}') {
            depth--;
          }
          tpl += ec;
          i++;
        }
        continue;
      }
      if (c === '`') {
        i++;
        break;
      }
      i++;
    }
    return tpl;
  }

  while (i < len) {
    const ch = js[i];

    // Line comment
    if (ch === '/' && js[i + 1] === '/') {
      flushWord();
      i += 2;
      while (i < len && js[i] !== '\n') {
        i++;
      }
      continue;
    }

    // Block comment
    if (ch === '/' && js[i + 1] === '*') {
      flushWord();
      i += 2;
      while (i < len && !(js[i] === '*' && js[i + 1] === '/')) {
        i++;
      }
      i += 2;
      if (out.length > 0 && !/[\s(\[{;,:]$/.test(out)) {
        out += ' ';
      }
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'") {
      flushWord();
      out += scanQuotedString(ch);
      prevSigChar = ch;
      prevWord = '';
      continue;
    }

    // Template literals
    if (ch === '`') {
      flushWord();
      out += scanTemplateLiteral();
      prevSigChar = '`';
      prevWord = '';
      continue;
    }

    // Regex literal
    if (ch === '/' && canStartRegex(prevSigChar, prevWord)) {
      flushWord();
      let regex = '/';
      let inClass = false;
      i++;
      while (i < len) {
        const rc = js[i];
        regex += rc;
        if (rc === '\\' && i + 1 < len) {
          i++;
          regex += js[i];
        } else if (rc === '[' && !inClass) {
          inClass = true;
        } else if (rc === ']' && inClass) {
          inClass = false;
        } else if (rc === '/' && !inClass) {
          i++;
          while (i < len && /[a-z]/i.test(js[i])) {
            regex += js[i];
            i++;
          }
          break;
        } else if (rc === '\n') {
          break;
        }
        i++;
      }
      out += regex;
      prevSigChar = '/';
      prevWord = '';
      continue;
    }

    // Newlines
    if (ch === '\n') {
      flushWord();
      out = out.replace(/[ \t]+$/, '');
      if (out.length > 0 && !out.endsWith('\n')) {
        out += '\n';
        prevSigChar = '\n';
      }
      i++;
      continue;
    }

    // Horizontal whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r') {
      flushWord();
      if (out.length > 0 && !out.endsWith(' ') && !out.endsWith('\n')) {
        out += ' ';
      }
      i++;
      continue;
    }

    if (/[A-Za-z0-9_$]/.test(ch)) {
      currentWord += ch;
    } else {
      flushWord();
      prevWord = '';
    }

    out += ch;
    prevSigChar = ch;
    i++;
  }

  return out
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join('\n') + '\n';
}

function buildEsmWrapper(bundleJs) {
  return `/* Wakuframe ESM Wrapper — executes and re-exports the browser IIFE API */
const _wkRoot = typeof window !== 'undefined' ? window : globalThis;

(function (window) {
${bundleJs.trimEnd()}
})(_wkRoot);

const Wakuframe = _wkRoot.Wakuframe;

export default Wakuframe;
export const {
  config,
  iconNames,
  applyConfig,
  initIcons,
  initSidebar,
  initDropdowns,
  initModals,
  openModal,
  closeModal,
  initTabs,
  initToasts,
  toast,
  initTooltips,
  register,
  init,
  destroy
} = Wakuframe;
`;
}

function buildTypeDefinitions() {
  return `export interface WakuframeConfig {
  brandName: string;
  brandShort: string;
  tagline: string;
  version: string;
  copyrightYear: string;
  [key: string]: string;
}

export type ToastVariant = 'info' | 'success' | 'warning' | 'danger';

export interface ToastOptions {
  title?: string;
  message?: string;
  variant?: ToastVariant;
  duration?: number;
}

export type WakuframeRoot = ParentNode | Document | Element;

export interface WakuframePlugin {
  init?: (root?: WakuframeRoot) => void;
  destroy?: (root?: WakuframeRoot) => void;
}

export type WakuframeEventName =
  | 'wk:sidebar:open'
  | 'wk:sidebar:close'
  | 'wk:dropdown:open'
  | 'wk:dropdown:close'
  | 'wk:modal:open'
  | 'wk:modal:close'
  | 'wk:tab:change'
  | 'wk:toast:show'
  | 'wk:theme-change';

export type ThemePalette = 'pop' | 'candy' | 'acid';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ThemeHue =
  | 'blue'
  | 'azure'
  | 'indigo'
  | 'purple'
  | 'pink'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'lime'
  | 'green'
  | 'teal'
  | 'cyan';

export type ThemeFont =
  | 'system'
  | 'space-grotesk'
  | 'plus-jakarta'
  | 'outfit'
  | 'bricolage'
  | 'ibm-plex'
  | 'jetbrains-mono';
export type ThemeRadius = '0' | '4' | '8' | '12';

export interface ThemeOptions {
  palette?: ThemePalette;
  mode?: ThemeMode;
  primary?: ThemeHue | null;
  secondary?: ThemeHue | null;
  font?: ThemeFont;
  radius?: ThemeRadius | number;
}

export interface ThemeState {
  palette: ThemePalette;
  mode: ThemeMode;
  resolvedMode: 'light' | 'dark';
  primary: ThemeHue | null;
  secondary: ThemeHue | null;
  font: ThemeFont;
  radius: ThemeRadius;
}

export interface WakuframeThemeApi {
  readonly PALETTES: ThemePalette[];
  readonly MODES: ThemeMode[];
  readonly HUES: ThemeHue[];
  readonly FONTS: ThemeFont[];
  readonly RADII: ThemeRadius[];
  readonly FONT_URLS: Record<string, string>;
  get: () => ThemeState;
  set: (options: ThemeOptions) => ThemeState;
  reset: () => ThemeState;
}

export interface WakuframeEventMap {
  'wk:sidebar:open': CustomEvent<{ sidebar: HTMLElement; trigger: HTMLElement | null }>;
  'wk:sidebar:close': CustomEvent<{ sidebar: HTMLElement }>;
  'wk:dropdown:open': CustomEvent<{ dropdown: HTMLElement }>;
  'wk:dropdown:close': CustomEvent<{ dropdown: HTMLElement }>;
  'wk:modal:open': CustomEvent<{ modal: HTMLElement }>;
  'wk:modal:close': CustomEvent<{ modal: HTMLElement }>;
  'wk:tab:change': CustomEvent<{ tab: HTMLElement; panel: HTMLElement | null; container: HTMLElement }>;
  'wk:toast:show': CustomEvent<{
    toast: HTMLElement;
    title: string;
    message: string;
    variant: ToastVariant;
    duration: number;
  }>;
  'wk:theme-change': CustomEvent<ThemeState>;
}

export interface WakuframeThemePanelApi {
  strings: Record<string, Record<string, unknown>>;
  open: () => void;
  close: () => void;
  mount: (container: Element) => void;
}

export interface WakuframeApi {
  config: WakuframeConfig;
  iconNames: string[];
  applyConfig: (root?: WakuframeRoot) => void;
  initIcons: () => void;
  initSidebar: (root?: WakuframeRoot) => void;
  destroySidebar?: (root?: WakuframeRoot) => void;
  initDropdowns: (root?: WakuframeRoot) => void;
  destroyDropdowns?: (root?: WakuframeRoot) => void;
  initModals: (root?: WakuframeRoot) => void;
  destroyModals?: (root?: WakuframeRoot) => void;
  openModal: (idOrEl: string | Element) => void;
  closeModal: (el?: string | Element | null) => void;
  initTabs: (root?: WakuframeRoot) => void;
  destroyTabs?: (root?: WakuframeRoot) => void;
  initToasts: (root?: WakuframeRoot) => void;
  destroyToasts?: (root?: WakuframeRoot) => void;
  toast: (options?: ToastOptions) => HTMLDivElement | null;
  initTooltips: () => void;
  destroyTooltips?: (root?: WakuframeRoot) => void;
  register: (name: string, plugin: WakuframePlugin) => void;
  init: (root?: WakuframeRoot) => void;
  destroy: (root?: WakuframeRoot) => void;
  theme?: WakuframeThemeApi;
  themePanel?: WakuframeThemePanelApi;
}

export declare const config: WakuframeConfig;
export declare const iconNames: string[];
export declare const applyConfig: WakuframeApi['applyConfig'];
export declare const initIcons: WakuframeApi['initIcons'];
export declare const initSidebar: WakuframeApi['initSidebar'];
export declare const initDropdowns: WakuframeApi['initDropdowns'];
export declare const initModals: WakuframeApi['initModals'];
export declare const openModal: WakuframeApi['openModal'];
export declare const closeModal: WakuframeApi['closeModal'];
export declare const initTabs: WakuframeApi['initTabs'];
export declare const initToasts: WakuframeApi['initToasts'];
export declare const toast: WakuframeApi['toast'];
export declare const initTooltips: WakuframeApi['initTooltips'];
export declare const register: WakuframeApi['register'];
export declare const init: WakuframeApi['init'];
export declare const destroy: WakuframeApi['destroy'];

declare const Wakuframe: WakuframeApi;
export default Wakuframe;

declare global {
  interface Window {
    Wakuframe: WakuframeApi;
  }
}
`;
}

function toLf(text) {
  return String(text).replace(/\r\n/g, '\n');
}

function writeCssPair(outPath, rawContent) {
  const minPath = outPath.replace(/\.css$/, '.min.css');
  const lf = toLf(rawContent);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, lf, 'utf8');
  fs.writeFileSync(minPath, toLf(minifyCss(lf)) + '\n', 'utf8');
}

function writeJsPair(outPath, rawContent) {
  const minPath = outPath.replace(/\.js$/, '.min.js');
  const lf = toLf(rawContent);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, lf, 'utf8');
  fs.writeFileSync(minPath, toLf(minifyJs(lf)), 'utf8');
}

function measureOutputRow(relMinPath, rawContent, budgets) {
  const absMin = path.join(ROOT_DIR, relMinPath);
  const minBuf = fs.readFileSync(absMin);
  const rawBytes = Buffer.byteLength(rawContent, 'utf8');
  const minBytes = minBuf.length;
  const gzipBytes = zlib.gzipSync(minBuf).length;

  let group = null;
  let mode = 'enforced';
  let budgetBytes = null;

  if (budgets.core?.files && Object.prototype.hasOwnProperty.call(budgets.core.files, relMinPath)) {
    group = 'core';
    mode = budgets.core.mode || 'enforced';
    budgetBytes = budgets.core.files[relMinPath];
  } else if (relMinPath.startsWith('dist/colors/') && relMinPath.endsWith('.min.css')) {
    group = 'colorsCss';
    mode = budgets.colorsCss?.mode || 'enforced';
    budgetBytes = budgets.colorsCss?.files?.[relMinPath] ?? budgets.colorsCss?.default ?? null;
  } else if (relMinPath.startsWith('dist/components/') && relMinPath.endsWith('.min.css')) {
    group = 'componentsCss';
    mode = budgets.componentsCss?.mode || 'enforced';
    budgetBytes = budgets.componentsCss?.files?.[relMinPath] ?? budgets.componentsCss?.default ?? null;
  } else if (relMinPath.startsWith('dist/components/') && relMinPath.endsWith('.min.js')) {
    group = 'componentsJs';
    mode = budgets.componentsJs?.mode || 'enforced';
    budgetBytes = budgets.componentsJs?.files?.[relMinPath] ?? budgets.componentsJs?.default ?? null;
  } else if (relMinPath.startsWith('dist/themes/') && relMinPath.endsWith('.min.css')) {
    group = 'themesCss';
    mode = budgets.themesCss?.mode || 'enforced';
    budgetBytes = budgets.themesCss?.files?.[relMinPath] ?? budgets.themesCss?.default ?? null;
  } else if (budgets.fullBundle?.files && Object.prototype.hasOwnProperty.call(budgets.fullBundle.files, relMinPath)) {
    group = 'fullBundle';
    mode = budgets.fullBundle.mode || 'informational';
    budgetBytes = budgets.fullBundle.files[relMinPath];
  }

  const headroomBytes = typeof budgetBytes === 'number' ? budgetBytes - gzipBytes : null;
  const exceeded = typeof budgetBytes === 'number' && gzipBytes > budgetBytes;
  const failed = mode === 'enforced' && exceeded;
  let status = 'OK';
  if (mode === 'informational') {
    status = exceeded ? 'WARN' : 'INFO';
  } else if (failed) {
    status = 'FAIL';
  }

  return {
    file: relMinPath,
    rawBytes,
    minBytes,
    gzipBytes,
    budgetBytes,
    headroomBytes,
    mode,
    status,
    failed
  };
}

function formatSizeTable(rows) {
  const header = [
    'Output'.padEnd(36),
    'Raw'.padStart(8),
    'Min'.padStart(8),
    'Min+Gz'.padStart(8),
    'Budget'.padStart(8),
    'Headroom'.padStart(10),
    'Status'.padStart(7)
  ].join(' | ');
  const sep = '-'.repeat(header.length);
  const lines = [header, sep];
  for (const r of rows) {
    const budgetStr = r.budgetBytes === null ? 'n/a' : `${r.budgetBytes}B`;
    const headroomStr = r.headroomBytes === null
      ? 'n/a'
      : `${r.headroomBytes >= 0 ? '+' : ''}${r.headroomBytes}B`;
    lines.push([
      r.file.padEnd(36),
      `${r.rawBytes}B`.padStart(8),
      `${r.minBytes}B`.padStart(8),
      `${r.gzipBytes}B`.padStart(8),
      budgetStr.padStart(8),
      headroomStr.padStart(10),
      r.status.padStart(7)
    ].join(' | '));
  }
  return lines.join('\n');
}

function main() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(`Missing config file: ${CONFIG_PATH}`);
  }
  if (!fs.existsSync(BUDGETS_PATH)) {
    throw new Error(`Missing budgets file: ${BUDGETS_PATH}`);
  }

  // Regenerate tokens-core.css, colors/scales.css, and themes/*.css from palettes/*.json
  syncShippedPaletteFiles();

  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const budgets = JSON.parse(fs.readFileSync(BUDGETS_PATH, 'utf8'));
  const measuredEntries = [];

  // 1. Generate src/js/config.js
  fs.mkdirSync(path.dirname(GENERATED_CONFIG_JS), { recursive: true });
  fs.writeFileSync(GENERATED_CONFIG_JS, toLf(buildConfigJs(config)), 'utf8');

  // 2. Ensure dist directories exist
  const distComponentsDir = path.join(DIST_DIR, 'components');
  const distThemesDir = path.join(DIST_DIR, 'themes');
  const distColorsDir = path.join(DIST_DIR, 'colors');
  fs.mkdirSync(distComponentsDir, { recursive: true });
  fs.mkdirSync(distThemesDir, { recursive: true });
  fs.mkdirSync(distColorsDir, { recursive: true });

  // 3. Build full CSS & core-only CSS bundles
  const cssResult = concatFiles(CSS_FILES);
  const cssMinified = minifyCss(cssResult.content) + '\n';
  fs.writeFileSync(path.join(DIST_DIR, 'wakuframe.css'), toLf(cssResult.content), 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'wakuframe.min.css'), toLf(cssMinified), 'utf8');
  measuredEntries.push(['dist/wakuframe.min.css', cssResult.content]);

  const coreCssResult = concatFiles(CORE_CSS_FILES);
  writeCssPair(path.join(DIST_DIR, 'wakuframe-core.css'), coreCssResult.content);
  measuredEntries.push(['dist/wakuframe-core.min.css', coreCssResult.content]);

  // 3b. Build optional color modules (scales, etc.)
  for (const relPath of COLOR_MODULE_CSS_FILES) {
    const absPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(absPath)) continue;
    const raw = fs.readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
    const content = LAYER_HEADER + raw.trimEnd() + '\n';
    const baseName = path.basename(relPath);
    writeCssPair(path.join(distColorsDir, baseName), content);
    measuredEntries.push([`dist/colors/${baseName.replace(/\.css$/, '.min.css')}`, content]);
  }

  // 4. Build per-component CSS files (with @layer order header)
  const huesRawPath = path.join(ROOT_DIR, 'src/css/colors/hues.css');
  const huesRaw = fs.existsSync(huesRawPath) ? fs.readFileSync(huesRawPath, 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n\n' : '';
  for (const relPath of [...COMPONENT_CSS_FILES, ...OPTIONAL_CSS_FILES]) {
    const absPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(absPath)) continue;
    const raw = fs.readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
    const prefix = relPath === 'src/css/components/theme-panel.css' ? huesRaw : '';
    const content = LAYER_HEADER + prefix + raw.trimEnd() + '\n';
    const baseName = path.basename(relPath);
    writeCssPair(path.join(distComponentsDir, baseName), content);
    measuredEntries.push([`dist/components/${baseName.replace(/\.css$/, '.min.css')}`, content]);
  }

  // 5. Build themes
  if (fs.existsSync(THEMES_DIR)) {
    const themeFiles = fs.readdirSync(THEMES_DIR).filter((f) => f.endsWith('.css')).sort();
    for (const fileName of themeFiles) {
      const raw = fs.readFileSync(path.join(THEMES_DIR, fileName), 'utf8').replace(/\r\n/g, '\n');
      const content = raw.trimEnd() + '\n';
      writeCssPair(path.join(distThemesDir, fileName), content);
      measuredEntries.push([`dist/themes/${fileName.replace(/\.css$/, '.min.css')}`, content]);
    }
    const paletteSet = concatFiles(['themes/pop.css', 'themes/candy.css', 'themes/acid.css']);
    if (paletteSet.included.length === 3) {
      writeCssPair(path.join(distThemesDir, 'palettes.css'), paletteSet.content);
      measuredEntries.push(['dist/themes/palettes.min.css', paletteSet.content]);
    }
  }

  // 6. Build full JS IIFE bundle, core-only JS bundle, per-component JS, ESM wrapper, and TypeScript types
  const jsResult = concatFiles(JS_FILES);
  const jsMinified = minifyJs(jsResult.content);
  fs.writeFileSync(path.join(DIST_DIR, 'wakuframe.js'), toLf(jsResult.content), 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'wakuframe.min.js'), toLf(jsMinified), 'utf8');
  measuredEntries.push(['dist/wakuframe.min.js', jsResult.content]);

  const coreJsResult = concatFiles(CORE_JS_FILES);
  writeJsPair(path.join(DIST_DIR, 'wakuframe-core.js'), coreJsResult.content);
  measuredEntries.push(['dist/wakuframe-core.min.js', coreJsResult.content]);

  for (const relPath of [...JS_FILES, ...COMPONENT_JS_FILES]) {
    const absPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(absPath)) continue;
    const raw = fs.readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
    const content = raw.trimEnd() + '\n';
    const baseName = path.basename(relPath);
    writeJsPair(path.join(distComponentsDir, baseName), content);
    measuredEntries.push([`dist/components/${baseName.replace(/\.js$/, '.min.js')}`, content]);
  }

  fs.writeFileSync(path.join(DIST_DIR, 'wakuframe.esm.js'), toLf(buildEsmWrapper(jsResult.content)), 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'wakuframe.d.ts'), toLf(buildTypeDefinitions()), 'utf8');

  const rows = measuredEntries.map(([relMinPath, rawContent]) => measureOutputRow(relMinPath, rawContent, budgets));
  const failedRows = rows.filter((r) => r.failed);

  console.log('Wakuframe build complete:');
  console.log(`  Generated: src/js/config.js`);
  console.log(`  CSS included (${cssResult.included.length}): ${cssResult.included.join(', ')}`);
  if (cssResult.skipped.length) {
    console.log(`  CSS skipped (${cssResult.skipped.length}): ${cssResult.skipped.join(', ')}`);
  }
  console.log(`  JS included (${jsResult.included.length}): ${jsResult.included.join(', ')}`);
  if (jsResult.skipped.length) {
    console.log(`  JS skipped (${jsResult.skipped.length}): ${jsResult.skipped.join(', ')}`);
  }
  console.log(`  Outputs: dist/wakuframe.{css,min.css,js,min.js,esm.js,d.ts}, dist/wakuframe-core.{css,min.css,js,min.js}, dist/colors/*, dist/components/*, dist/themes/*`);
  console.log('\nSize Budget Report (gzip bytes from budgets.json):');
  console.log(formatSizeTable(rows));

  const pageWeightSamples = [
    { label: 'Landing page (index.html)', htmlPath: 'index.html' },
    { label: 'Docs page (docs/colors/index.html)', htmlPath: 'docs/colors/index.html' },
    { label: 'Kit demo (pages/dashboard.html)', htmlPath: 'pages/dashboard.html' }
  ];
  const pageSoftCeiling = budgets.pageWeight?.softCeilingBytes ?? 32768;
  const pageWeightLines = [];
  for (const sample of pageWeightSamples) {
    const absHtml = path.join(ROOT_DIR, sample.htmlPath);
    if (!fs.existsSync(absHtml)) continue;
    const html = fs.readFileSync(absHtml, 'utf8');
    const assetMatches = [
      ...[...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/gi)].map((m) => m[1]),
      ...[...html.matchAll(/<script[^>]+src="([^"]+)"/gi)].map((m) => m[1])
    ];
    const seen = new Set();
    let cssGz = 0;
    let jsGz = 0;
    let count = 0;
    for (const ref of assetMatches) {
      if (!ref || /^(https?:|data:|\/\/|#)/i.test(ref)) continue;
      const cleanRef = ref.split(/[?#]/)[0];
      const absAsset = path.resolve(path.dirname(absHtml), cleanRef);
      if (seen.has(absAsset) || !fs.existsSync(absAsset)) continue;
      seen.add(absAsset);
      const gz = zlib.gzipSync(fs.readFileSync(absAsset)).length;
      if (absAsset.endsWith('.css')) cssGz += gz;
      else if (absAsset.endsWith('.js')) jsGz += gz;
      count++;
    }
    const totalGz = cssGz + jsGz;
    const headroom = pageSoftCeiling - totalGz;
    const status = totalGz <= pageSoftCeiling ? 'INFO' : 'WARN';
    pageWeightLines.push(
      `${sample.label.padEnd(36)} | ${String(cssGz + 'B').padStart(8)} | ${String(jsGz + 'B').padStart(8)} | ${String(totalGz + 'B').padStart(8)} | ${String(pageSoftCeiling + 'B').padStart(8)} | ${((headroom >= 0 ? '+' : '') + headroom + 'B').padStart(10)} | ${status.padStart(7)} (${count} files)`
    );
  }
  if (pageWeightLines.length > 0) {
    console.log('\nTypical Page Weight (CSS + JS min+gz, soft ceiling informational):');
    const pwHeader = `${'Page'.padEnd(36)} | ${'CSS Gz'.padStart(8)} | ${'JS Gz'.padStart(8)} | ${'Total Gz'.padStart(8)} | ${'Ceiling'.padStart(8)} | ${'Headroom'.padStart(10)} | ${'Status'.padStart(7)}`;
    console.log(pwHeader);
    console.log('-'.repeat(pwHeader.length));
    console.log(pageWeightLines.join('\n'));
  }

  const coverage = checkManifestCoverage();
  console.log(formatCoverageReport(coverage));

  if (!coverage.ok) {
    console.error(`\nBuild failed: ${coverage.errors.join('; ')}`);
    process.exit(1);
  }

  if (failedRows.length > 0) {
    console.error(`\nBuild failed: ${failedRows.length} output(s) exceeded enforced budgets:`);
    for (const r of failedRows) {
      console.error(`  - ${r.file}: ${r.gzipBytes} B > ${r.budgetBytes} B`);
    }
    process.exit(1);
  }
}

main();
