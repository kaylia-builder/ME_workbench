import { describe, expect, it } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server/app';
import { FileStore } from '../server/storage/store';
import type { Execution } from '../shared/types';

const address = '0x1111111111111111111111111111111111111111';
const abi = ['function get() view returns (uint256)', 'function set(uint256)'];
const body = (overrides: Record<string, unknown> = {}) => ({
  name: 'Counter',
  address,
  networkId: 'me-evm-400',
  abi,
  ...overrides,
});

describe('saved contracts', () => {
  it('creates, lists, updates and deletes a contract', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-contracts-'));
    const app = createApp(new FileStore(join(dir, 'state.json')));
    try {
      const created = await app.inject({
        method: 'POST',
        url: '/api/contracts',
        payload: body(),
      });
      expect(created.statusCode).toBe(201);
      const id = created.json().id;
      expect(created.json().address).toBe(address);
      const list = await app.inject({ url: '/api/contracts' });
      expect(list.json().contracts).toHaveLength(1);
      const updated = await app.inject({
        method: 'PUT',
        url: `/api/contracts/${id}`,
        payload: body({ name: 'Counter v2' }),
      });
      expect(updated.json().name).toBe('Counter v2');
      expect(updated.json().id).toBe(id);
      const duplicate = await app.inject({
        method: 'POST',
        url: '/api/contracts',
        payload: body({ name: 'Duplicate' }),
      });
      expect(duplicate.statusCode).toBe(409);
      const deleted = await app.inject({ method: 'DELETE', url: `/api/contracts/${id}` });
      expect(deleted.json()).toEqual({ deleted: true });
      expect((await app.inject({ url: '/api/contracts' })).json().contracts).toHaveLength(0);
      expect((await app.inject({ method: 'DELETE', url: `/api/contracts/${id}` })).statusCode).toBe(
        404
      );
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('validates address, network, ABI and size', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-contracts-'));
    const app = createApp(new FileStore(join(dir, 'state.json')));
    try {
      for (const payload of [
        body({ address: '0x123' }),
        body({ networkId: 'mechain_400-1' }),
        body({ abi: [] }),
        body({ abi: [{ type: 'event', name: 'Changed' }] }),
        body({ abi: ['x'.repeat(40 * 1024)] }),
      ]) {
        const response = await app.inject({
          method: 'POST',
          url: '/api/contracts',
          payload,
        });
        expect(response.statusCode).toBe(400);
      }
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('reads an older workspace that has no contracts field', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-contracts-'));
    const file = join(dir, 'state.json');
    await writeFile(
      file,
      JSON.stringify({ counter: 7, tests: [], executions: [], runs: [] })
    );
    const store = new FileStore(file);
    try {
      expect((await store.read()).contracts).toEqual([]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});


describe('contract methods and one-click tests', () => {
  it('lists methods and turns a successful execution into a test', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-contracts-'));
    const store = new FileStore(join(dir, 'state.json'));
    const app = createApp(store);
    try {
      const created = await app.inject({
        method: 'POST',
        url: '/api/contracts',
        payload: body(),
      });
      const id = created.json().id;
      const methods = await app.inject({ url: `/api/contracts/${id}/methods` });
      expect(methods.statusCode).toBe(200);
      expect(methods.json().methods).toMatchObject([
        { signature: 'get()', kind: 'read' },
        { signature: 'set(uint256)', kind: 'write' },
      ]);
      expect((await app.inject({ url: '/api/contracts/missing/methods' })).statusCode).toBe(404);

      const invalidScenario = await app.inject({
        method: 'POST',
        url: '/api/scenarios',
        payload: {
          name: 'Invalid EVM scenario',
          steps: [
            {
              id: 'step1',
              operation: 'me.evm.write',
              input: {
                address,
                abi: ['function set(uint256)'],
                method: 'set(uint256)',
                args: [],
                confirm: true,
              },
              assertion: { path: 'result.value', operator: 'equals', expected: 'success' },
            },
          ],
        },
      });
      expect(invalidScenario.statusCode).toBe(400);
      const writeAsRead = await app.inject({
        method: 'POST',
        url: `/api/contracts/${id}/call`,
        payload: { method: 'set(uint256)', args: [1] },
      });
      expect(writeAsRead.statusCode).toBe(400);
      const readAsWrite = await app.inject({
        method: 'POST',
        url: `/api/contracts/${id}/write`,
        payload: { method: 'get()', args: [], confirm: true },
      });
      expect(readAsWrite.statusCode).toBe(400);

      const execution: Execution = {
        id: 'execution-1',
        mode: 'me-testnet',
        networkId: 'me-evm-400',
        operation: 'me.evm.read',
        input: {
          address,
          abi: ['function get() view returns (uint256)'],
          method: 'get()',
          args: [],
        },
        output: { result: { value: '13' } },
        status: 'success',
        durationMs: 1,
        createdAt: '2026-12-09T00:00:00.000Z',
      };
      await store.update((state) => {
        state.executions.unshift(execution);
      });
      const saved = await app.inject({
        method: 'POST',
        url: '/api/executions/execution-1/save-test',
        payload: {},
      });
      expect(saved.statusCode).toBe(201);
      expect(saved.json()).toMatchObject({
        name: 'Counter get',
        operation: 'me.evm.read',
        assertion: { path: 'result.value', operator: 'equals', expected: '13' },
      });
      expect(
        (await app.inject({ url: '/api/workspace' })).json().tests.some(
          (test: { id: string }) => test.id === saved.json().id
        )
      ).toBe(true);
      expect(
        (
          await app.inject({
            method: 'POST',
            url: '/api/executions/missing/save-test',
            payload: {},
          })
        ).statusCode
      ).toBe(404);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });
});
