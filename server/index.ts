import { createApp } from './app.js';
import { serverOptions } from './access.js';
const options = serverOptions(process.env);
const app = createApp(undefined, undefined, { token: options.token });
try {
  await app.listen({ port: options.port, host: options.host });
  console.log(`ME Workbench API listening on ${options.host}:${options.port}`);
} catch (error) {
  console.error(error);
  process.exit(1);
}
for (const signal of ['SIGTERM', 'SIGINT'] as const)
  process.on(signal, () => {
    void app.close().then(() => process.exit(0));
  });
