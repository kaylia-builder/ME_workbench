import { describe, expect, it } from 'vitest';
import type { Execution, TestRun } from '../shared/types';
import { executionSigner, summarizeFailure } from '../src/lib/failure';

const execution = (overrides: Partial<Execution> = {}): Execution => ({
  id: 'execution',
  mode: 'me-testnet',
  operation: 'me.evm.write',
  input: {},
  output: {},
  status: 'success',
  durationMs: 1,
  createdAt: '2026-12-09T00:00:00.000Z',
  ...overrides,
});

const run = (overrides: Partial<TestRun> = {}): TestRun =>
  ({
    id: 'run',
    testId: 'test',
    snapshot: {
      id: 'test',
      name: 'Test',
      operation: 'me.evm.write',
      input: {},
      assertion: { path: 'result.value', operator: 'equals', expected: 'success' },
      createdAt: '2026-12-09T00:00:00.000Z',
    },
    execution: execution(),
    status: 'failed',
    assertion: { passed: false, actual: 8, message: 'Value at "result.value" does not match.' },
    createdAt: '2026-12-09T00:00:00.000Z',
    ...overrides,
  }) as TestRun;

describe('failure summaries', () => {
  it('describes an assertion failure with expected and actual values', () => {
    const summary = summarizeFailure(run());
    expect(summary).toMatchObject({
      title: 'me.evm.write',
      expected: 'success',
      actual: 8,
      kind: 'assertion',
    });
    expect(summary?.hint).toContain('expectation');
    expect(summarizeFailure(run({ status: 'passed' }))).toBeNull();
  });

  it('distinguishes execution errors and reverted transactions', () => {
    const error = summarizeFailure(run({ status: 'error', execution: execution({ status: 'error', error: 'fetch failed' }) }));
    expect(error?.kind).toBe('execution');
    expect(error?.reason).toBe('fetch failed');
    const reverted = summarizeFailure(
      run({
        status: 'error',
        execution: execution({
          status: 'error',
          error: 'The transaction was mined but reverted.',
          output: { transaction: { hash: '0x' + 'a'.repeat(64), from: '0x' + 'b'.repeat(40) } },
        }),
      })
    );
    expect(reverted?.kind).toBe('reverted');
    expect(reverted?.txHash).toBe('0x' + 'a'.repeat(64));
    const signed = execution({ output: { result: { from: '0x' + 'c'.repeat(40) } } });
    expect(executionSigner(signed)).toBe('0x' + 'c'.repeat(40));
  });

  it('points at the first failing step in a scenario', () => {
    const scenario = run({
      execution: execution({ status: 'error', error: 'reverted' }),
      steps: [
        {
          stepId: 'write',
          status: 'failed',
          execution: execution({ status: 'error', error: 'The transaction was mined but reverted.' }),
          assertion: { passed: false, actual: null, message: 'reverted' },
          resolvedAssertion: { path: 'result.value', operator: 'equals', expected: 'success' },
        },
        { stepId: 'read', status: 'skipped' },
      ],
    });
    const summary = summarizeFailure(scenario);
    expect(summary?.title).toBe('Step 1 · write');
    expect(summary?.kind).toBe('reverted');
    expect(summary?.expected).toBe('success');
  });
});
