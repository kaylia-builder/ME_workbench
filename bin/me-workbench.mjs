#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);

function value(name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}
const flag = (name) => args.includes(name);

if (flag('--help') || flag('-h')) {
  console.log(`me-workbench [options]

  --port <n>    Local port (default 4317)
  --data <dir>  Workspace data directory (default ~/.me-workbench)
  --host <h>    Bind host (default 127.0.0.1; non-loopback needs a token)
  --no-open     Do not open the browser
  --help        Show this help

Environment:
  ME_WORKBENCH_DATA, ME_EVM_PRIVATE_KEY, WORKBENCH_API_TOKEN,
  WORKBENCH_ALLOWED_ORIGINS (comma-separated)
`);
  process.exit(0);
}

const dataDir = resolve(value('--data', process.env.ME_WORKBENCH_DATA || join(homedir(), '.me-workbench')));
process.env.ME_WORKBENCH_DATA = dataDir;
const requestedPort = Number(value('--port', process.env.PORT || 4317));
if (!Number.isInteger(requestedPort) || requestedPort < 1 || requestedPort > 65535) {
  console.error('Invalid port.');
  process.exit(1);
}
const host = value('--host', process.env.WORKBENCH_HOST || '127.0.0.1');
const distDir = join(root, 'dist');
if (!existsSync(join(distDir, 'index.html'))) {
  console.error('The web build is missing. Run "npm run build" first.');
  process.exit(1);
}

const { startWorkbench } = await import('../dist-server/server/start.js');
const allowed = (process.env.WORKBENCH_ALLOWED_ORIGINS || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

let started;
let lastError;
try {
  for (let port = requestedPort; port < requestedPort + 20; port++) {
    try {
      started = await startWorkbench({
        dataFile: join(dataDir, 'workspace.json'),
        distDir,
        host,
        port,
        token: process.env.WORKBENCH_API_TOKEN,
        origins: allowed,
      });
      break;
    } catch (error) {
      lastError = error;
      if (error?.code !== 'EADDRINUSE') throw error;
    }
  }
  if (!started) throw lastError;
} catch (error) {
  console.error(error?.message || String(error));
  process.exit(1);
}

console.log(`\nME Workbench\n  ${started.url}\n  data: ${dataDir}\n  open: ${!flag('--no-open')}\n`);
if (!flag('--no-open')) {
  const opener =
    process.platform === 'darwin'
      ? ['open', [started.url]]
      : process.platform === 'win32'
        ? ['cmd', ['/c', 'start', '', started.url]]
        : ['xdg-open', [started.url]];
  spawn(opener[0], opener[1], { detached: true, stdio: 'ignore' }).unref();
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    void started.app.close().then(() => process.exit(0));
  });
}
