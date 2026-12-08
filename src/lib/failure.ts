import type { Execution, TestRun } from '../../shared/types';

export function executionSigner(execution?: Execution): string | undefined {
  if (!execution) return undefined;
  const result = execution.output.result as { from?: unknown } | undefined;
  if (typeof result?.from === 'string') return result.from;
  const transaction = execution.output.transaction as { from?: unknown } | undefined;
  return typeof transaction?.from === 'string' ? transaction.from : undefined;
}

export function executionHash(execution?: Execution): string | undefined {
  if (!execution) return undefined;
  const transaction = execution.output.transaction as { hash?: unknown } | undefined;
  if (typeof transaction?.hash === 'string') return transaction.hash;
  const result = execution.output.result as { transactionHash?: unknown } | undefined;
  return typeof result?.transactionHash === 'string' ? result.transactionHash : undefined;
}

export type FailureKind = 'assertion' | 'execution' | 'reverted';

export interface FailureSummary {
  title: string;
  operation?: string;
  expected?: unknown;
  actual?: unknown;
  txHash?: string;
  reason: string;
  kind: FailureKind;
  hint: string;
}

function classify(reason: string, executionError?: string): FailureKind {
  if (executionError) return reason.toLowerCase().includes('revert') ? 'reverted' : 'execution';
  return 'assertion';
}

function hintFor(kind: FailureKind) {
  if (kind === 'assertion') return 'Update the expectation or inspect the response.';
  if (kind === 'reverted') return 'Check the signer and contract conditions.';
  return 'Retry or inspect the node error.';
}

export function summarizeFailure(run: TestRun): FailureSummary | null {
  if (run.status !== 'failed' && run.status !== 'error') return null;

  if (run.steps) {
    const index = run.steps.findIndex(
      (step) => step.status === 'failed' || step.status === 'error'
    );
    if (index < 0) return null;
    const step = run.steps[index];
    const snapshot = run.snapshot.steps?.[index];
    const reason =
      step.execution?.error ??
      step.assertion?.message ??
      'The step did not produce a passing result.';
    const kind = classify(reason, step.execution?.error);
    return {
      title: `Step ${index + 1} · ${step.stepId}`,
      operation: step.execution?.operation ?? snapshot?.operation,
      expected: step.resolvedAssertion?.expected ?? snapshot?.assertion.expected,
      actual: step.assertion?.actual,
      txHash: executionHash(step.execution),
      reason,
      kind,
      hint: hintFor(kind),
    };
  }

  const reason = run.execution.error ?? run.assertion.message ?? 'The run did not pass.';
  const kind = classify(reason, run.execution.error);
  return {
    title: run.execution.operation,
    expected: run.snapshot.assertion.expected,
    actual: run.assertion.actual,
    txHash: executionHash(run.execution),
    reason,
    kind,
    hint: hintFor(kind),
  };
}
