import FastifyStatic from '@fastify/static';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createApp } from './app.js';
import { serverOptions } from './access.js';
import { FileStore } from './storage/store.js';

export interface StartOptions {
  dataFile: string;
  distDir?: string;
  host?: string;
  port?: number;
  token?: string;
  origins?: string[];
}

/**
 * Starts the local product: the API and, when a production build exists, the
 * same-origin web app. The CLI and `npm start` share this path so both behave
 * like one executable instead of two dev servers.
 */
export async function startWorkbench({
  dataFile,
  distDir = resolve('dist'),
  host = process.env.WORKBENCH_HOST || '127.0.0.1',
  port = Number(process.env.PORT || 3001),
  token = process.env.WORKBENCH_API_TOKEN,
  origins = [],
}: StartOptions) {
  const options = serverOptions({
    ...process.env,
    WORKBENCH_HOST: host,
    PORT: String(port),
    WORKBENCH_API_TOKEN: token,
  });
  mkdirSync(dirname(dataFile), { recursive: true });
  const app = createApp(new FileStore(dataFile), fetch, { token: options.token }, undefined, [
    'http://127.0.0.1:5173',
    'http://localhost:5173',
    'http://127.0.0.1:3001',
    `http://127.0.0.1:${options.port}`,
    `http://localhost:${options.port}`,
    ...origins,
  ]);
  if (existsSync(join(distDir, 'index.html'))) {
    await app.register(FastifyStatic, { root: distDir, prefix: '/' });
    app.setNotFoundHandler((request, reply) => {
      if (request.url.startsWith('/api')) return reply.code(404).send({ error: 'Not found.' });
      return reply.sendFile('index.html');
    });
  }
  await app.listen({ host: options.host, port: options.port });
  const displayHost = options.host === '0.0.0.0' || options.host === '::' ? '127.0.0.1' : options.host;
  return {
    app,
    url: `http://${displayHost}:${options.port}`,
    dataFile,
    dist: existsSync(join(distDir, 'index.html')),
  };
}
