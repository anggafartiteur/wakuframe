import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../..');
export const VERIFY_SCRIPT = path.join(__dirname, 'verify-stack.mjs');

const IS_WIN = process.platform === 'win32';

export function runCmd(cmd, args, opts = {}) {
  console.log(`> ${cmd} ${args.join(' ')}`);
  return execFileSync(cmd, args, {
    stdio: 'inherit',
    shell: IS_WIN,
    ...opts
  });
}

export function runCmdCapture(cmd, args, opts = {}) {
  return execFileSync(cmd, args, {
    encoding: 'utf8',
    shell: IS_WIN,
    ...opts
  });
}

export function spawnBackground(cmd, args, opts = {}) {
  console.log(`> [bg] ${cmd} ${args.join(' ')}`);
  return spawn(cmd, args, {
    stdio: 'pipe',
    shell: IS_WIN,
    ...opts
  });
}

export async function waitForHttpReady(url, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = '';
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
      lastErr = `HTTP ${res.status}`;
    } catch (err) {
      lastErr = err.message || String(err);
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url} (${lastErr})`);
}

export function runVerifier({ stack, shell, form, table, mode = 'http' }) {
  const args = [
    VERIFY_SCRIPT,
    `--stack=${stack}`,
    `--shell=${shell}`,
    `--form=${form}`,
    `--table=${table}`,
    `--mode=${mode}`
  ];
  console.log(`> node ${args.join(' ')}`);
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      cwd: REPO_ROOT,
      stdio: 'inherit'
    });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`verify-stack exited with code ${code}`));
    });
  });
}

export function stopChild(child) {
  if (!child || child.killed) return;
  try {
    if (IS_WIN && child.pid) {
      execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      child.kill('SIGTERM');
    }
  } catch {
    // ignore cleanup error
  }
}

export function cleanupDir(dirPath) {
  if (!dirPath || !fs.existsSync(dirPath)) return;
  try {
    fs.rmSync(dirPath, { recursive: true, force: true });
  } catch {
    // ignore Windows file lock edge cases on temp cleanup
  }
}
