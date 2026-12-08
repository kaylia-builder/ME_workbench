import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server/app';
import { FileStore } from '../server/storage/store';
import { serverOptions } from '../server/access';

const token = 't'.repeat(40);
const directories: string[] = [];
afterEach(async () => {
  await Promise.all(directories.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});
describe('private mobile workspace access', () => {
  it('keeps loopback defaults and refuses external listeners without an access token', () => {
    expect(serverOptions({})).toEqual({ host: '127.0.0.1', port: 3001, token: undefined });
    expect(() => serverOptions({ WORKBENCH_HOST: '0.0.0.0' })).toThrow('access token');
    expect(() => serverOptions({ WORKBENCH_API_TOKEN: 'short' })).toThrow('32–256');
    expect(() => serverOptions({ PORT: 'not-a-number' })).toThrow('PORT');
    expect(serverOptions({ WORKBENCH_HOST: '0.0.0.0', WORKBENCH_API_TOKEN: token }).token).toBe(
      token
    );
  });
  it('protects health, workspace reads and mutations without weakening browser origin checks', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'me-native-access-'));
    directories.push(directory);
    const app = createApp(new FileStore(join(directory, 'workspace.json')), undefined, { token });
    try {
      for (const url of ['/api/health', '/api/workspace', '/api/reset']) {
        const method = url.endsWith('/reset') ? 'POST' : 'GET';
        expect((await app.inject({ url, method })).statusCode).toBe(401);
        expect(
          (
            await app.inject({
              url,
              method,
              headers: { authorization: `Bearer ${'x'.repeat(40)}` },
            })
          ).statusCode
        ).toBe(401);
      }
      expect(
        (await app.inject({ url: '/api/health', headers: { authorization: `Bearer ${token}` } }))
          .statusCode
      ).toBe(200);
      expect(
        (await app.inject({ url: '/api/workspace', headers: { authorization: `Bearer ${token}` } }))
          .statusCode
      ).toBe(200);
      expect(
        (
          await app.inject({
            url: '/api/reset',
            method: 'POST',
            headers: { authorization: `Bearer ${token}` },
          })
        ).statusCode
      ).toBe(200);
      expect(
        (
          await app.inject({
            url: '/api/reset',
            method: 'POST',
            headers: { authorization: `Bearer ${token}`, origin: 'https://unrelated.example' },
          })
        ).statusCode
      ).toBe(403);
    } finally {
      await app.close();
    }
  });
});
