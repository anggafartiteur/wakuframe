import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function parseArg(name, fallback = null) {
  const prefix = `--${name}=`;
  const found = process.argv.slice(2).find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : fallback;
}

function detectPython(explicit) {
  const candidates = explicit ? [explicit] : process.platform === 'win32' ? ['py', 'python', 'python3'] : ['python3', 'python'];
  for (const bin of candidates) {
    const res = spawnSync(bin, ['--version'], { stdio: 'ignore' });
    if (res.status === 0) return bin;
  }
  throw new Error(`Python binary not found (tried: ${candidates.join(', ')})`);
}

function main() {
  const cfgPath = path.join(ROOT_DIR, 'wakuframe.config.json');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const version = String(cfg.version || '').trim();
  if (!version) throw new Error('Missing version in wakuframe.config.json');

  const distDir = path.join(ROOT_DIR, 'dist');
  if (!fs.existsSync(path.join(distDir, 'wakuframe.min.css')) || !fs.existsSync(path.join(distDir, 'wakuframe.min.js'))) {
    throw new Error('Missing dist/ build outputs. Run `node scripts/build.mjs` first.');
  }

  const outDir = path.resolve(ROOT_DIR, parseArg('outdir', 'dist-pypi'));
  const pythonBin = detectPython(parseArg('python'));
  fs.mkdirSync(outDir, { recursive: true });

  const stageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wk-pypi-build-'));
  try {
    const pkgDir = path.join(stageDir, 'wakuframe');
    const staticDest = path.join(pkgDir, 'static', 'wakuframe');
    fs.mkdirSync(staticDest, { recursive: true });

    const pyproject = fs
      .readFileSync(path.join(ROOT_DIR, 'python', 'pyproject.toml'), 'utf8')
      .replaceAll('__WAKUFRAME_VERSION__', version);
    const initPy = fs
      .readFileSync(path.join(ROOT_DIR, 'python', 'wakuframe', '__init__.py'), 'utf8')
      .replaceAll('__WAKUFRAME_VERSION__', version);

    fs.writeFileSync(path.join(stageDir, 'pyproject.toml'), pyproject, 'utf8');
    fs.writeFileSync(path.join(pkgDir, '__init__.py'), initPy, 'utf8');
    fs.copyFileSync(path.join(ROOT_DIR, 'python', 'README.md'), path.join(stageDir, 'README.md'));
    fs.copyFileSync(path.join(ROOT_DIR, 'LICENSE'), path.join(stageDir, 'LICENSE'));
    fs.cpSync(distDir, staticDest, { recursive: true });

    const res = spawnSync(pythonBin, ['-m', 'build', '--outdir', outDir, stageDir], {
      stdio: 'inherit'
    });
    if (res.status !== 0) {
      throw new Error(`Python build failed with exit code ${res.status}`);
    }

    console.log(`PyPI package artifacts built for wakuframe ${version} in ${outDir}`);
  } finally {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }
}

main();
