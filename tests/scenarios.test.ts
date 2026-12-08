import { describe, it, expect } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server/app';
import { FileStore } from '../server/storage/store';
import { runScenario, validateSteps } from '../server/runner/scenarios';
import type { Execution, SavedTest, ScenarioStep } from '../shared/types';

const steps = (): ScenarioStep[] => [
  {
    id: 'step1',
    operation: 'counter.set',
    input: { value: 7 },
    assertion: { path: 'result.value', operator: 'equals', expected: 7 },
  },
  {
    id: 'step2',
    operation: 'counter.get',
    input: {},
    assertion: {
      path: 'result.value',
      operator: 'equals',
      expected: { $ref: 'step1.result.value' },
    },
  },
  {
    id: 'step3',
    operation: 'counter.get',
    input: {},
    assertion: { path: 'result.value', operator: 'exists', expected: null },
  },
];
describe('multi-step scenarios', () => {
  it('marks a pending transaction as pending and skips dependent steps', async () => {
    const list = steps();
    const test: SavedTest = {
      id: 'pending-scenario',
      name: 'Pending write',
      operation: 'counter.set',
      input: list[0].input,
      assertion: list[0].assertion,
      steps: list,
      createdAt: '2026-12-09T00:00:00.000Z',
    };
    const pending: Execution = {
      id: 'pending-execution',
      mode: 'demo',
      operation: 'counter.set',
      input: { value: 7 },
      output: {},
      status: 'pending',
      durationMs: 1,
      createdAt: '2026-12-09T00:00:00.000Z',
    };
    let calls = 0;
    const run = await runScenario(test, async () => {
      calls++;
      return pending;
    });
    expect(run.status).toBe('pending');
    expect(run.steps?.map((step) => step.status)).toEqual(['pending', 'skipped', 'skipped']);
    expect(calls).toBe(1);
    expect(run.assertion.message).toBe('Transaction is pending confirmation.');
  });

  it('rejects duplicate IDs, mixed networks, forward and unsafe references before execution', () => {
    const forward = steps();
    forward[0].input = { value: { $ref: 'step2.result.value' } };
    expect(() => validateSteps(forward)).toThrow('earlier');
    const duplicate = steps();
    duplicate[1].id = 'step1';
    expect(() => validateSteps(duplicate)).toThrow('unique');
    const mixed = steps();
    mixed[1].operation = 'me.status';
    expect(() => validateSteps(mixed)).toThrow('same network');
    const unsafe = steps();
    unsafe[1].assertion.expected = { $ref: 'step1.__proto__.value' };
    expect(() => validateSteps(unsafe)).toThrow('Invalid');
  });
  it('runs references in order, stops on failures/errors, keeps immutable snapshots and survives restart', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-scenarios-'));
    let app = createApp(new FileStore(join(dir, 'state.json')));
    try {
      const saved = await app.inject({
        method: 'POST',
        url: '/api/scenarios',
        payload: { name: 'Reference test', steps: steps() },
      });
      expect(saved.statusCode).toBe(201);
      const id = saved.json().id;
      const run = async () =>
        (await app.inject({ method: 'POST', url: `/api/tests/${id}/run` })).json();
      const passed = await run();
      expect(passed.steps.map((s: { status: string }) => s.status)).toEqual([
        'passed',
        'passed',
        'passed',
      ]);
      expect(passed.steps[1].resolvedAssertion.expected).toBe(7);
      const failure = steps();
      failure[1].assertion.expected = 8;
      await app.inject({
        method: 'PUT',
        url: `/api/scenarios/${id}`,
        payload: { name: 'Changed', steps: failure },
      });
      const failed = await run();
      expect(failed.status).toBe('failed');
      expect(failed.steps.map((s: { status: string }) => s.status)).toEqual([
        'passed',
        'failed',
        'skipped',
      ]);
      const missing = steps();
      missing[1].assertion.expected = { $ref: 'step1.result.missing' };
      await app.inject({
        method: 'PUT',
        url: `/api/scenarios/${id}`,
        payload: { name: 'Missing', steps: missing },
      });
      const error = await run();
      expect(error.status).toBe('error');
      expect(error.steps[2].status).toBe('skipped');
      expect(error.steps[1].assertion.message).toContain('does not exist');
      await app.close();
      app = createApp(new FileStore(join(dir, 'state.json')));
      const state = (await app.inject({ url: '/api/workspace' })).json();
      expect(state.tests.find((test: { id: string }) => test.id === id).steps).toHaveLength(3);
      expect(state.runs.find((r: { id: string }) => r.id === passed.id).snapshot.name).toBe(
        'Reference test'
      );
      expect(
        state.runs.find((r: { id: string }) => r.id === passed.id).steps[1].assertion.actual
      ).toBe(7);
      const legacy = await app.inject({
        method: 'PUT',
        url: `/api/tests/${id}`,
        payload: {
          name: 'Accidental overwrite',
          operation: 'counter.get',
          input: {},
          assertion: { path: 'result.value', operator: 'equals', expected: 7 },
        },
      });
      expect(legacy.statusCode).toBe(409);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });
  it('resolves ME response heights into the next real-adapter request without mixing with demo data', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-step-ref-'));
    const urls: string[] = [];
    const app = createApp(new FileStore(join(dir, 'state.json')), async (url) => {
      urls.push(String(url));
      return new Response(
        JSON.stringify(
          String(url).includes('/block')
            ? {
                result: {
                  block_id: { hash: 'A'.repeat(64) },
                  block: {
                    header: {
                      chain_id: 'mechain_400-1',
                      height: '100',
                      time: '2026-12-01T00:00:00Z',
                    },
                  },
                },
              }
            : {
                result: {
                  node_info: { network: 'mechain_400-1' },
                  sync_info: { latest_block_height: '100', catching_up: false },
                },
              }
        )
      );
    });
    try {
      const created = await app.inject({
        method: 'POST',
        url: '/api/scenarios',
        payload: {
          name: 'ME fixture scenario',
          steps: [
            {
              id: 'network',
              operation: 'me.status',
              input: {},
              assertion: { path: 'result.network', operator: 'equals', expected: 'mechain_400-1' },
            },
            {
              id: 'block',
              operation: 'me.block',
              input: { height: { $ref: 'network.result.height' } },
              assertion: { path: 'result.value', operator: 'exists', expected: null },
            },
          ],
        },
      });
      const run = (
        await app.inject({ method: 'POST', url: `/api/tests/${created.json().id}/run` })
      ).json();
      expect(run.status).toBe('passed');
      expect(urls.some((url) => url.endsWith('/block?height=100'))).toBe(true);
      expect(
        run.steps.every((s: { execution: { mode: string } }) => s.execution.mode === 'me-testnet')
      ).toBe(true);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });
});
