import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function extractClassesFromCssFile(relPath) {
  const abs = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(abs)) return new Set();
  const clean = stripCssComments(fs.readFileSync(abs, 'utf8'));
  return new Set([...clean.matchAll(/\.wk-[a-z0-9-]+/gi)].map((m) => m[0].slice(1)));
}

/**
 * Checks CSS class coverage against components.json.
 *
 * Component-root rule:
 *   A class `.wk-<name>` defined in `src/css/components/*.css` is treated as a
 *   component-root class when:
 *     1. It has no `--` modifier suffix.
 *     2. It is not listed in `manifest.ignoredClasses`.
 *     3. It is not already defined in `src/css/utilities.css` or `src/css/layout.css`.
 *     4. It does not start with `<ownedRoot>-` for any owned root class in `components.json`.
 *
 * Missing manifest entries for component-root classes FAIL (ok: false).
 * Missing manifest entries for modifier/sub-element classes WARN only.
 */
export function checkManifestCoverage(options = {}) {
  const manifestRel = options.manifestPath || 'components.json';
  const manifestAbs = path.join(ROOT_DIR, manifestRel);
  if (!fs.existsSync(manifestAbs)) {
    return {
      ok: false,
      entries: 0,
      rootClassesTotal: 0,
      rootClassesCovered: 0,
      allClassesTotal: 0,
      allClassesCovered: 0,
      missingRoots: [],
      warnings: [],
      errors: [`Missing manifest file: ${manifestRel}`]
    };
  }

  const manifest = JSON.parse(fs.readFileSync(manifestAbs, 'utf8'));
  const ignored = new Set(manifest.ignoredClasses || []);
  const entries = Array.isArray(manifest.entries) ? manifest.entries : [];

  const ownedClasses = new Set();
  for (const entry of entries) {
    for (const cls of entry.classes || []) {
      ownedClasses.add(cls);
    }
  }

  const ownedRoots = [...ownedClasses].filter((cls) => !cls.includes('--'));
  const sharedClasses = new Set([
    ...extractClassesFromCssFile('src/css/utilities.css'),
    ...extractClassesFromCssFile('src/css/layout.css')
  ]);

  const compDir = path.join(ROOT_DIR, 'src/css/components');
  const compFiles = fs.existsSync(compDir)
    ? fs.readdirSync(compDir).filter((f) => f.endsWith('.css')).sort()
    : [];

  const allComponentClasses = new Set();
  const classToFiles = new Map();
  for (const fileName of compFiles) {
    const classes = extractClassesFromCssFile(`src/css/components/${fileName}`);
    for (const cls of classes) {
      if (ignored.has(cls) || sharedClasses.has(cls)) continue;
      allComponentClasses.add(cls);
      if (!classToFiles.has(cls)) classToFiles.set(cls, []);
      classToFiles.get(cls).push(fileName);
    }
  }

  const isRootCandidate = (cls) => {
    if (cls.includes('--')) return false;
    for (const root of ownedRoots) {
      if (cls !== root && cls.startsWith(`${root}-`)) {
        return false;
      }
    }
    return true;
  };

  const missingRoots = [];
  const warnings = [];
  let rootClassesTotal = 0;
  let rootClassesCovered = 0;
  let allClassesCovered = 0;

  for (const cls of [...allComponentClasses].sort()) {
    const covered = ownedClasses.has(cls);
    if (covered) {
      allClassesCovered++;
    }
    if (isRootCandidate(cls)) {
      rootClassesTotal++;
      if (covered) {
        rootClassesCovered++;
      } else {
        missingRoots.push(`${cls} (${(classToFiles.get(cls) || []).join(', ')})`);
      }
    } else if (!covered) {
      warnings.push(`${cls} (${(classToFiles.get(cls) || []).join(', ')})`);
    }
  }

  const errors = missingRoots.length > 0
    ? [`Undocumented component-root CSS classes (${missingRoots.length}): ${missingRoots.join(', ')}`]
    : [];

  const groups = Array.isArray(manifest.groups) ? manifest.groups : [];
  for (const group of groups) {
    if (!group || typeof group.description !== 'string' || !group.description.trim()) {
      errors.push(`Manifest group "${group?.id || '(unknown)'}" is missing a non-empty description`);
    }
    const groupEntries = entries.filter((e) => e.group === group?.id);
    const featured = groupEntries.filter((e) => e.featured === true);
    if (featured.length !== 1) {
      errors.push(`Manifest group "${group?.id || '(unknown)'}" must have exactly 1 entry with "featured": true (found ${featured.length})`);
    } else {
      const html = featured[0]?.variants?.[0]?.html;
      if (typeof html !== 'string' || !html.trim()) {
        errors.push(`Featured entry "${featured[0].id}" in group "${group.id}" is missing non-empty variants[0].html`);
      }
    }
  }

  const landingEntries = entries.filter((e) => e.landing === true);
  if (landingEntries.length !== 4) {
    errors.push(`components.json must have exactly 4 entries with "landing": true (found ${landingEntries.length})`);
  } else {
    for (const entry of landingEntries) {
      const html = entry?.landingPreview || entry?.variants?.[0]?.html;
      if (typeof html !== 'string' || !html.trim()) {
        errors.push(`Landing entry "${entry.id}" is missing non-empty landingPreview or variants[0].html`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    entries: entries.length,
    groups: groups.length,
    rootClassesTotal,
    rootClassesCovered,
    allClassesTotal: allComponentClasses.size,
    allClassesCovered,
    missingRoots,
    warnings,
    errors
  };
}

export function formatCoverageReport(report) {
  const lines = [
    '\nManifest Coverage Report (components.json):',
    `  Groups: ${report.groups ?? 0}, Entries: ${report.entries}`,
    `  Component roots covered: ${report.rootClassesCovered}/${report.rootClassesTotal}`,
    `  All component CSS classes covered: ${report.allClassesCovered}/${report.allClassesTotal}`,
    `  Warnings (non-root classes missing): ${report.warnings.length}`,
    `  Errors (component roots missing): ${report.missingRoots.length}`
  ];
  if (report.warnings.length > 0) {
    lines.push(`  WARN: ${report.warnings.slice(0, 12).join(', ')}${report.warnings.length > 12 ? ` (+${report.warnings.length - 12} more)` : ''}`);
  }
  if (report.missingRoots.length > 0) {
    lines.push(`  FAIL: ${report.missingRoots.join(', ')}`);
  }
  return lines.join('\n');
}
