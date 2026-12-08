import { resolve } from 'node:path';
import { serverOptions } from './access.js';
import { startWorkbench } from './start.js';

const options = serverOptions(process.env);
try {
  const started = await startWorkbench({
    dataFile: resolve('.data/workspace.json'),
    distDir: resolve('dist'),
    host: options.host,
    port: options.port,
    token: options.token,
  });
  console.log(`ME Workbench listening on ${started.url}`);
} catch (error) {
  console.error(error);
  process.exit(1);
}
