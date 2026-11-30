import { createApp } from './app.js';
const app = createApp();
try {
  await app.listen({ port: 3001, host: '127.0.0.1' });
  console.log('ME Workbench demo API: http://127.0.0.1:3001');
} catch (error) {
  console.error(error);
  process.exit(1);
}
for (const signal of ['SIGTERM', 'SIGINT'] as const)
  process.on(signal, () => {
    void app.close().then(() => process.exit(0));
  });
