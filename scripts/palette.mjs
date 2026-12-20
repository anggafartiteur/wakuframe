import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  evaluatePaletteContrast,
  generateCoreTokensCss,
  generateCustomThemeCss,
  generateHuesCss,
  generateScalesCss,
  generateThemeCss,
  loadPaletteJson,
  loadShippedPalettes
} from './lib/palette-gen.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function printHelp() {
  console.log(`Wakuframe Palette CLI (artist mode & code generation)

Usage:
  node scripts/palette.mjs check <file.json>
  node scripts/palette.mjs build <file.json> --out <file.css>
  node scripts/palette.mjs sync-shipped
`);
}

function cmdCheck(fileArg) {
  const absPath = path.resolve(process.cwd(), fileArg);
  const palette = loadPaletteJson(absPath);
  const { warnings, rows, surfaceChecks } = evaluatePaletteContrast(palette);

  console.log(`Palette Check: ${palette.name || palette.id} (${palette.id})`);
  console.log(`  Checked ${surfaceChecks.length} mode(s), ${rows.length} role/hue states.`);

  if (warnings.length === 0) {
    console.log('  PASS: 0 contrast warnings (all pairs meet WCAG AA).');
  } else {
    console.log(`  WARNINGS (${warnings.length}):`);
    for (const w of warnings) {
      console.log(`    - WARNING ${w}`);
    }
  }
  // Custom-palette check prints warnings only and never fails with non-zero exit code.
  process.exit(0);
}

function cmdBuild(fileArg, outArg) {
  if (!outArg) {
    console.error('Missing --out <file.css> argument.');
    process.exit(1);
  }
  const absIn = path.resolve(process.cwd(), fileArg);
  const absOut = path.resolve(process.cwd(), outArg);
  const palette = loadPaletteJson(absIn);
  const { warnings } = evaluatePaletteContrast(palette);
  const css = generateCustomThemeCss(palette);

  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  fs.writeFileSync(absOut, css.replace(/\r\n/g, '\n'), 'utf8');

  console.log(`Built custom theme CSS: ${absOut}`);
  if (warnings.length > 0) {
    console.log(`  Contrast warnings (${warnings.length}):`);
    for (const w of warnings) {
      console.log(`    - WARNING ${w}`);
    }
  } else {
    console.log('  0 contrast warnings.');
  }
  process.exit(0);
}

export function syncShippedPaletteFiles() {
  const palettes = loadShippedPalettes();
  const pop = palettes.find((p) => p.id === 'pop');
  if (!pop) {
    throw new Error('Missing palettes/pop.json');
  }

  fs.writeFileSync(path.join(ROOT_DIR, 'src/css/tokens-core.css'), generateCoreTokensCss(pop).replace(/\r\n/g, '\n'), 'utf8');
  fs.mkdirSync(path.join(ROOT_DIR, 'src/css/colors'), { recursive: true });
  fs.writeFileSync(path.join(ROOT_DIR, 'src/css/colors/hues.css'), generateHuesCss(pop).replace(/\r\n/g, '\n'), 'utf8');
  fs.writeFileSync(path.join(ROOT_DIR, 'src/css/colors/scales.css'), generateScalesCss(palettes).replace(/\r\n/g, '\n'), 'utf8');

  for (const palette of palettes) {
    fs.writeFileSync(path.join(ROOT_DIR, 'themes', `${palette.id}.css`), generateThemeCss(palette).replace(/\r\n/g, '\n'), 'utf8');
  }

  return palettes;
}

function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (!cmd || cmd === '--help' || cmd === '-h') {
    printHelp();
    process.exit(0);
  }

  if (cmd === 'check') {
    if (!args[1]) {
      console.error('Usage: node scripts/palette.mjs check <file.json>');
      process.exit(1);
    }
    cmdCheck(args[1]);
    return;
  }

  if (cmd === 'build') {
    const fileArg = args[1];
    const outIdx = args.indexOf('--out');
    const outArg = outIdx !== -1 ? args[outIdx + 1] : null;
    if (!fileArg || !outArg) {
      console.error('Usage: node scripts/palette.mjs build <file.json> --out <file.css>');
      process.exit(1);
    }
    cmdBuild(fileArg, outArg);
    return;
  }

  if (cmd === 'sync-shipped') {
    const synced = syncShippedPaletteFiles();
    console.log(`Synced core tokens, 11-step scales, and themes for: ${synced.map((p) => p.id).join(', ')}`);
    process.exit(0);
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
