import { evaluateAssertion } from './assertions.js';
import type {
  Execution,
  TestRun,
  TransactionStatus,
  WorkspaceState,
} from '../../shared/types.js';

function hashOf(execution?: Execution): string | undefined {
  if (!execution) return undefined;
  const transaction = execution.output.transaction as { hash?: unknown } | undefined;
  if (typeof transaction?.hash === 'string') return transaction.hash;
  const result = execution.output.result as { transactionHash?: unknown } | undefined;
  return typeof result?.transactionHash === 'string' ? result.transactionHash : undefined;
}

/**
 * Applies a confirmed receipt to pending execution records and to the runs that
 * reference them. This is intentionally local write-back: the chain receipt is
 * the source of truth, and the stored run is only a snapshot for the report.
 *
 * A scenario whose later steps were skipped because the write was pending keeps
 * the run status `pending`; the write step itself becomes passed/failed. The
 * skipped steps still need an explicit rerun.
 */
export function reconcileTransaction(state: WorkspaceState, tx: TransactionStatus) {
  if (tx.status === 'pending') return { executions: 0, runs: 0 };
  let executions = 0;

  const apply = (execution?: Execution) => {
    if (!execution || execution.status !== 'pending' || hashOf(execution) !== tx.hash) return false;
    execution.status = tx.status === 'success' ? 'success' : 'error';
    const result = (execution.output.result as Record<string, unknown> | undefined) ?? {};
    const transaction =
      (execution.output.transaction as Record<string, unknown> | undefined) ?? {};
    const receipt = {
      ...(tx.blockNumber ? { blockNumber: tx.blockNumber } : {}),
      ...(tx.blockHash ? { blockHash: tx.blockHash } : {}),
      ...(tx.gasUsed ? { gasUsed: tx.gasUsed } : {}),
    };
    execution.output = {
      ...execution.output,
      result: { ...result, value: tx.status, ...receipt },
      transaction: { ...transaction, status: tx.status, ...receipt },
    };
    if (tx.status === 'failed') execution.error = 'The transaction was mined but reverted.';
    executions++;
    return true;
  };

  for (const execution of state.executions) apply(execution);

  let runs = 0;
  for (const run of state.runs) {
    const runMatches = hashOf(run.execution) === tx.hash;
    apply(run.execution);
    let changed = false;
    if (run.steps) {
      for (const step of run.steps) {
        if (step.status !== 'pending' || hashOf(step.execution) !== tx.hash) continue;
        apply(step.execution);
        const snapshot = run.snapshot.steps?.find((item) => item.id === step.stepId);
        const assertion = step.resolvedAssertion ?? snapshot?.assertion;
        if (!step.execution || !assertion) {
          step.status = 'failed';
          changed = true;
          continue;
        }
        const result = evaluateAssertion(step.execution.output, assertion);
        step.assertion = result;
        step.status = result.passed ? 'passed' : 'failed';
        changed = true;
      }
      if (changed) {
        const statuses = run.steps.map((step) => step.status);
        const next: TestRun['status'] = statuses.some((status) => status === 'error')
          ? 'error'
          : statuses.some((status) => status === 'failed')
            ? 'failed'
            : statuses.every((status) => status === 'passed')
              ? 'passed'
              : 'pending';
        run.status = next;
        const last = [...run.steps].reverse().find((step) => step.assertion);
        if (last?.assertion) run.assertion = last.assertion;
        runs++;
      }
    } else if (runMatches) {
      const result = evaluateAssertion(run.execution.output, run.snapshot.assertion);
      const next: TestRun['status'] = result.passed ? 'passed' : 'failed';
      if (next !== run.status || run.assertion.passed !== result.passed) {
        run.status = next;
        run.assertion = result;
        runs++;
      }
    }
  }
  return { executions, runs };
}
