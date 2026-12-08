import type { TestRun } from '../../shared/types';

/**
 * Fields that legitimately change between two runs of the same test. They are
 * removed before comparing outputs so a passing test does not look changed just
 * because a new block or transaction was produced.
 */
const VOLATILE = new Set([
  'createdAt',
  'queriedAt',
  'durationMs',
  'blockHeight',
  'blockNumber',
  'blockHash',
  'height',
  'blockTime',
  'transactionHash',
  'hash',
  'nonce',
  'gasUsed',
  'catchingUp',
  'id',
]);

export function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => canonical(item));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .filter((key) => !VOLATILE.has(key))
        .map((key) => [key, canonical((value as Record<string, unknown>)[key])])
        .filter(([, item]) => item !== undefined)
    );
  }
  return value;
}

export const stable = (value: unknown) => JSON.stringify(canonical(value));

export interface ComparisonRow {
  key: string;
  operation: string;
  baselineStatus: string;
  currentStatus: string;
  baselineExpected: unknown;
  currentExpected: unknown;
  baselineActual: unknown;
  currentActual: unknown;
  changed: boolean;
  reasons: string[];
}

export interface RunComparison {
  rows: ComparisonRow[];
  changed: number;
}

function diffReasons(
  status: [string, string],
  expected: [unknown, unknown],
  actual: [unknown, unknown],
  output: [unknown, unknown]
) {
  const reasons: string[] = [];
  if (status[0] !== status[1]) reasons.push('status');
  if (stable(expected[0]) !== stable(expected[1])) reasons.push('expected');
  if (stable(actual[0]) !== stable(actual[1])) reasons.push('actual');
  if (stable(output[0]) !== stable(output[1])) reasons.push('output');
  return reasons;
}

export function compareRuns(baseline: TestRun, current: TestRun): RunComparison {
  const keys = new Set<string>();
  for (const step of baseline.steps ?? []) keys.add(step.stepId);
  for (const step of current.steps ?? []) keys.add(step.stepId);

  const rows: ComparisonRow[] = [];
  if (!keys.size) {
    const reasons = diffReasons(
      [baseline.status, current.status],
      [baseline.snapshot.assertion.expected, current.snapshot.assertion.expected],
      [baseline.assertion.actual, current.assertion.actual],
      [baseline.execution.output, current.execution.output]
    );
    rows.push({
      key: 'run',
      operation: current.execution.operation,
      baselineStatus: baseline.status,
      currentStatus: current.status,
      baselineExpected: baseline.snapshot.assertion.expected,
      currentExpected: current.snapshot.assertion.expected,
      baselineActual: baseline.assertion.actual,
      currentActual: current.assertion.actual,
      changed: reasons.length > 0,
      reasons,
    });
    return { rows, changed: rows.filter((row) => row.changed).length };
  }

  for (const key of keys) {
    const before = baseline.steps?.find((step) => step.stepId === key);
    const after = current.steps?.find((step) => step.stepId === key);
    const reasons = diffReasons(
      [before?.status ?? 'missing', after?.status ?? 'missing'],
      [before?.resolvedAssertion?.expected, after?.resolvedAssertion?.expected],
      [before?.assertion?.actual, after?.assertion?.actual],
      [before?.execution?.output, after?.execution?.output]
    );
    rows.push({
      key,
      operation: after?.execution?.operation ?? before?.execution?.operation ?? '—',
      baselineStatus: before?.status ?? 'missing',
      currentStatus: after?.status ?? 'missing',
      baselineExpected: before?.resolvedAssertion?.expected,
      currentExpected: after?.resolvedAssertion?.expected,
      baselineActual: before?.assertion?.actual,
      currentActual: after?.assertion?.actual,
      changed: reasons.length > 0,
      reasons,
    });
  }
  return { rows, changed: rows.filter((row) => row.changed).length };
}
