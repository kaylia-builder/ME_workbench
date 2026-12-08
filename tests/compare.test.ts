import { describe, expect, it } from 'vitest';
import type { TestRun } from '../shared/types';
import { canonical, compareRuns, stable } from '../src/lib/compare';

const execution = (output: Record<string, unknown>) => ({
  id: 'exec',
  mode: 'demo' as const,
  operation: 'counter.get' as const,
  input: {},
  output,
  status: 'success' as const,
  durationMs: 1,
  createdAt: '2026-12-09T00:00:00.000Z',
});

const single = (overrides: {
  actual?: unknown;
  output?: Record<string, unknown>;
  status?: TestRun['status'];
  expected?: unknown;
  createdAt?: string;
}) =>
  ({
    id: 'run-' + Math.random(),
    testId: 'test-1',
    snapshot: {
      id: 'test-1',
      name: 'Counter',
      operation: 'counter.get',
      input: {},
      assertion: { path: 'result.value', operator: 'equals', expected: overrides.expected ?? 7 },
      createdAt: '2026-12-09T00:00:00.000Z',
    },
    execution: execution(overrides.output ?? { result: { value: overrides.actual ?? 7 } }),
    status: overrides.status ?? 'passed',
    assertion: {
      passed: (overrides.status ?? 'passed') === 'passed',
      actual: overrides.actual ?? 7,
      message: 'Assertion passed.',
    },
    createdAt: overrides.createdAt ?? '2026-12-09T00:00:00.000Z',
  }) as unknown as TestRun;

const step = (
  stepId: string,
  status: 'passed' | 'failed' | 'error' | 'skipped',
  actual: unknown,
  output: Record<string, unknown>,
  expected: unknown = 7
) => ({
  stepId,
  status,
  execution: execution(output),
  assertion: { passed: status === 'passed', actual, message: 'Assertion passed.' },
  resolvedAssertion: { path: 'result.value', operator: 'equals' as const, expected },
});

const scenario = (steps: ReturnType<typeof step>[]) =>
  ({
    ...single({}),
    steps,
    status: steps.some((item) => item.status === 'failed') ? 'failed' : 'passed',
  }) as unknown as TestRun;

describe('run comparison', () => {
  it('ignores volatile block, transaction and timing fields', () => {
    const before = single({
      output: {
        result: { value: 7, blockHeight: '100', blockHash: '0x' + 'a'.repeat(64) },
        queriedAt: '2026-12-09T00:00:00.000Z',
        transaction: { hash: '0x' + 'b'.repeat(64), blockNumber: '100', gasUsed: '21000' },
      },
    });
    const after = single({
      output: {
        result: { value: 7, blockHeight: '200', blockHash: '0x' + 'c'.repeat(64) },
        queriedAt: '2026-12-09T01:00:00.000Z',
        transaction: { hash: '0x' + 'd'.repeat(64), blockNumber: '200', gasUsed: '22000' },
      },
      createdAt: '2026-12-09T01:00:00.000Z',
    });
    const comparison = compareRuns(before, after);
    expect(comparison.changed).toBe(0);
    expect(comparison.rows[0].changed).toBe(false);
    expect(stable(canonical(before.execution.output))).toBe(
      stable(canonical(after.execution.output))
    );
  });

  it('reports actual, expected and status changes', () => {
    const before = single({ actual: 7, expected: 7 });
    const actual = single({ actual: 8, output: { result: { value: 8 } } });
    expect(compareRuns(before, actual).rows[0].reasons).toEqual(['actual', 'output']);
    expect(compareRuns(before, single({ expected: 9 })).rows[0].reasons).toEqual(['expected']);
    expect(compareRuns(before, single({ status: 'failed' })).rows[0].reasons).toContain('status');
  });

  it('compares scenario steps by id and detects missing steps', () => {
    const before = scenario([
      step('write', 'passed', 'success', { result: { value: 'success', blockNumber: '1' } }, 'success'),
      step('read', 'passed', 13, { result: { value: 13, blockHeight: '10' } }, 13),
    ]);
    const after = scenario([
      step('write', 'passed', 'success', { result: { value: 'success', blockNumber: '2' } }, 'success'),
      step('read', 'failed', 14, { result: { value: 14, blockHeight: '20' } }, 13),
    ]);
    const comparison = compareRuns(before, after);
    expect(comparison.rows.map((row) => row.key)).toEqual(['write', 'read']);
    expect(comparison.rows[0].changed).toBe(false);
    expect(comparison.rows[1].changed).toBe(true);
    expect(comparison.changed).toBe(1);
    const missing = compareRuns(
      before,
      scenario([step('write', 'passed', 'success', { result: { value: 'success' } }, 'success')])
    );
    expect(missing.rows.find((row) => row.key === 'read')?.currentStatus).toBe('missing');
    expect(missing.changed).toBe(1);
  });
});
