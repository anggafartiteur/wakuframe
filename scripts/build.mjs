import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CONFIG_PATH = path.join(ROOT_DIR, 'wakuframe.config.json');
const GENERATED_CONFIG_JS = path.join(ROOT_DIR, 'src/js/config.js');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const CSS_FILES = [
  'src/css/tokens.css',
  'src/css/base.css',
  'src/css/layout.css',
  'src/css/components/forms.css',
  'src/css/components/data-display.css',
  'src/css/components/feedback.css',
  'src/css/utilities.css'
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

  Wakuframe.applyConfig = function () {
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
      var nodes = document.querySelectorAll(selector);
      for (var j = 0; j < nodes.length; j++) {
        nodes[j].textContent = value;
      }
    }

    var pageMeta = document.querySelector('meta[name="wk-page-title"]');
    var pageTitle = pageMeta ? (pageMeta.getAttribute('content') || '').trim() : '';
    var brandName = cfg.brandName || 'Wakuframe';
    document.title = pageTitle ? pageTitle + ' \\u2014 ' + brandName : brandName;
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
      // Never strip space before ':' in selectors (e.g. "div :first-child")
      // Only strip space after '{', '}', ';', ',', ':', '('
      const suppressAfter = last === '{' || last === '}' || last === ';' || last === ',' || last === ':' || last === '(';
      if (out.length > 0 && !suppressAfter) {
        out += ' ';
      }
      pendingSpace = false;
    }

    out += ch;
    i++;
  }

  // Remove redundant semicolons right before closing braces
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

function main() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(`Missing config file: ${CONFIG_PATH}`);
  }

  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));

  // 1. Generate src/js/config.js
  fs.mkdirSync(path.dirname(GENERATED_CONFIG_JS), { recursive: true });
  fs.writeFileSync(GENERATED_CONFIG_JS, buildConfigJs(config), 'utf8');

  // 2. Ensure dist directory exists
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // 3. Build CSS bundles
  const cssResult = concatFiles(CSS_FILES);
  const cssOut = path.join(DIST_DIR, 'wakuframe.css');
  const cssMinOut = path.join(DIST_DIR, 'wakuframe.min.css');
  fs.writeFileSync(cssOut, cssResult.content, 'utf8');
  fs.writeFileSync(cssMinOut, minifyCss(cssResult.content) + '\n', 'utf8');

  // 4. Build JS bundles
  const jsResult = concatFiles(JS_FILES);
  const jsOut = path.join(DIST_DIR, 'wakuframe.js');
  const jsMinOut = path.join(DIST_DIR, 'wakuframe.min.js');
  fs.writeFileSync(jsOut, jsResult.content, 'utf8');
  fs.writeFileSync(jsMinOut, minifyJs(jsResult.content), 'utf8');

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
  console.log(`  Outputs: dist/wakuframe.css, dist/wakuframe.min.css, dist/wakuframe.js, dist/wakuframe.min.js`);
}

main();
