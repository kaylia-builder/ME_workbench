import { describe, expect, it } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { reconcileTransaction } from '../server/runner/reconcile';
import { createApp } from '../server/app';
import { FileStore } from '../server/storage/store';
import type {
  Execution,
  SavedTest,
  TestRun,
  TransactionStatus,
  WorkspaceState,
} from '../shared/types';

const hash = '0x' + 'b'.repeat(64);
const success: TransactionStatus = {
  hash,
  status: 'success',
  blockNumber: '5743000',
  blockHash: '0x' + 'c'.repeat(64),
  gasUsed: '24757',
};
const failed: TransactionStatus = { ...success, status: 'failed' };

const pendingExecution = (): Execution => ({
  id: 'execution-' + Math.random(),
  mode: 'me-testnet',
  networkId: 'me-evm-400',
  operation: 'me.evm.write',
  input: {},
  output: {
    result: { value: 'pending', transactionHash: hash },
    transaction: { hash, status: 'pending', nonce: 9 },
  },
  status: 'pending',
  durationMs: 1,
  createdAt: '2026-12-09T00:00:00.000Z',
});

const singleRun = (execution: Execution): TestRun => ({
  id: 'run-single',
  testId: 'single',
  snapshot: {
    id: 'single',
    name: 'Write once',
    operation: 'me.evm.write',
    input: {},
    assertion: { path: 'result.value', operator: 'equals', expected: 'success' },
    createdAt: '2026-12-09T00:00:00.000Z',
  },
  execution,
  status: 'pending',
  assertion: { passed: false, actual: null, message: 'Transaction is pending confirmation.' },
  createdAt: '2026-12-09T00:00:00.000Z',
});

const scenarioRun = (execution: Execution): TestRun => {
  const snapshot: SavedTest = {
    id: 'scenario',
    name: 'Write then read',
    operation: 'me.evm.write',
    input: {},
    assertion: { path: 'result.value', operator: 'equals', expected: 'success' },
    schemaVersion: 2,
    networkId: 'me-evm-400',
    createdAt: '2026-12-09T00:00:00.000Z',
    steps: [
      {
        id: 'write',
        operation: 'me.evm.write',
        input: {},
        assertion: { path: 'result.value', operator: 'equals', expected: 'success' },
      },
      {
        id: 'read',
        operation: 'me.evm.read',
        input: {},
        assertion: { path: 'result.value', operator: 'equals', expected: 13 },
      },
    ],
  };
  return {
    id: 'run-scenario',
    testId: 'scenario',
    snapshot,
    execution,
    status: 'pending',
    assertion: { passed: false, actual: null, message: 'Transaction is pending confirmation.' },
    createdAt: '2026-12-09T00:00:00.000Z',
    steps: [
      {
        stepId: 'write',
        status: 'pending',
        execution,
        assertion: { passed: false, actual: null, message: 'Pending' },
        resolvedAssertion: { path: 'result.value', operator: 'equals', expected: 'success' },
      },
      { stepId: 'read', status: 'skipped' },
    ],
  };
};

const state = (runs: TestRun[], executions: Execution[]): WorkspaceState => ({
  counter: 7,
  tests: [],
  executions,
  runs,
  contracts: [],
});

describe('pending transaction reconciliation', () => {
  it('updates a pending single run to passed and records the receipt', () => {
    const execution = pendingExecution();
    const run = singleRun(execution);
    const workspace = state([run], [execution]);
    const counts = reconcileTransaction(workspace, success);
    expect(counts.runs).toBe(1);
    expect(execution.status).toBe('success');
    expect(execution.output.result).toMatchObject({
      value: 'success',
      blockNumber: '5743000',
      gasUsed: '24757',
    });
    expect(run.status).toBe('passed');
    expect(run.assertion.passed).toBe(true);
    expect(reconcileTransaction(workspace, success)).toEqual({ executions: 0, runs: 0 });
  });

  it('updates the write step but keeps a scenario pending while later steps are skipped', () => {
    const execution = pendingExecution();
    const run = scenarioRun(execution);
    const workspace = state([run], [execution]);
    reconcileTransaction(workspace, success);
    expect(run.steps?.[0].status).toBe('passed');
    expect(run.steps?.[1].status).toBe('skipped');
    expect(run.status).toBe('pending');
  });

  it('turns a reverted receipt into failed execution and run states', () => {
    const execution = pendingExecution();
    const run = singleRun(execution);
    const workspace = state([run], [execution]);
    reconcileTransaction(workspace, failed);
    expect(execution.status).toBe('error');
    expect(execution.error).toContain('reverted');
    expect(run.status).toBe('failed');
    expect(run.assertion.passed).toBe(false);
  });

  it('reconciles through the API and rejects malformed hashes', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-reconcile-'));
    const store = new FileStore(join(dir, 'state.json'));
    const execution = pendingExecution();
    const run = singleRun(execution);
    await store.update((current) => {
      current.executions.push(execution);
      current.runs.push(run);
    });
    const fetcher: typeof fetch = async (_url, init) => {
      const body = JSON.parse(init!.body as string);
      const result =
        body.method === 'eth_chainId'
          ? '0x190'
          : body.method === 'eth_getTransactionReceipt'
            ? {
                status: '0x1',
                blockNumber: '0x57a0c8',
                blockHash: '0x' + 'd'.repeat(64),
                gasUsed: '0x60ad',
              }
            : undefined;
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: body.id, result }));
    };
    const app = createApp(store, fetcher);
    try {
      const response = await app.inject({
        method: 'POST',
        url: `/api/evm/transactions/${hash}/reconcile`,
      });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ runs: 1, transaction: { status: 'success' } });
      const saved = await store.read();
      expect(saved.runs[0].status).toBe('passed');
      expect(saved.executions[0].status).toBe('success');
      expect(
        (await app.inject({ method: 'POST', url: '/api/evm/transactions/0x1234/reconcile' }))
          .statusCode
      ).toBe(400);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });
});
