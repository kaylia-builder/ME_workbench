import { describe, it, expect } from 'vitest';
import { executeME, ME, type Fetcher } from '../server/chain/me';
import { createApp } from '../server/app';
import { FileStore } from '../server/storage/store';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const status = (chain = ME.chainId) => ({
  result: {
    node_info: { network: chain },
    sync_info: {
      latest_block_height: '5611911',
      latest_block_time: '2026-12-01T08:18:00Z',
      catching_up: false,
    },
  },
});
const fixture: Fetcher = async (url) =>
  new Response(
    JSON.stringify(
      String(url).includes('/block')
        ? {
            result: {
              block_id: { hash: 'A'.repeat(64) },
              block: {
                header: { chain_id: ME.chainId, height: '5611911', time: '2026-12-01T08:18:00Z' },
              },
            },
          }
        : status()
    )
  );

describe('ME read-only adapter (fixture tests, not live evidence)', () => {
  it('verifies chain identity and keeps block heights as strings', async () => {
    const record = await executeME('me.status', {}, fixture);
    expect(record.mode).toBe('me-testnet');
    expect(record.output.result).toMatchObject({ value: ME.chainId, height: '5611911' });
    const block = await executeME('me.block', { height: '5611911' }, fixture);
    expect(block.output.result).toMatchObject({ value: 'A'.repeat(64), height: '5611911' });
  });
  it('rejects mismatched chain, invalid parameters, invalid block and unreachable node without fallback', async () => {
    await expect(
      executeME(
        'me.status',
        {},
        async () => new Response(JSON.stringify(status('wrong' as typeof ME.chainId)))
      )
    ).rejects.toThrow('Wrong ME network');
    await expect(executeME('me.block', { height: 5611911 }, fixture)).rejects.toThrow('height');
    await expect(
      executeME('me.status', { url: 'https://unrelated.example' }, fixture)
    ).rejects.toThrow('expects');
    await expect(
      executeME('me.block', {}, async () => new Response(JSON.stringify(status())))
    ).rejects.toThrow('invalid block');
    await expect(
      executeME('me.status', {}, async () => {
        throw new Error('offline');
      })
    ).rejects.toThrow('offline');
  });
  it('saves and reruns an ME test with provenance, records errors separately, and survives restart', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-query-'));
    let offline = false;
    const fetcher: Fetcher = async (...args) => {
      if (offline) throw new Error('offline');
      return fixture(...args);
    };
    let app = createApp(new FileStore(join(dir, 'state.json')), fetcher);
    try {
      const execution = await app.inject({
        method: 'POST',
        url: '/api/execute',
        payload: { operation: 'me.status', input: {} },
      });
      expect(execution.json().networkId).toBe(ME.chainId);
      const saved = await app.inject({
        method: 'POST',
        url: '/api/tests',
        payload: {
          name: 'Real query contract',
          operation: 'me.status',
          input: {},
          assertion: { path: 'result.value', operator: 'equals', expected: ME.chainId },
        },
      });
      expect(saved.json().networkId).toBe(ME.chainId);
      const id = saved.json().id;
      expect(
        (await app.inject({ method: 'POST', url: `/api/tests/${id}/run` })).json().status
      ).toBe('passed');
      await app.close();
      app = createApp(new FileStore(join(dir, 'state.json')), fetcher);
      expect((await app.inject({ url: '/api/workspace' })).json().tests[0].id).toBe(id);
      offline = true;
      const failed = (await app.inject({ method: 'POST', url: `/api/tests/${id}/run` })).json();
      expect(failed.status).toBe('error');
      expect(failed.execution.mode).toBe('me-testnet');
      expect(failed.assertion.message).toBe('offline');
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });
});
