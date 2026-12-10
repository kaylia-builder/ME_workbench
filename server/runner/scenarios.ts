import { networkForOperation } from '../../shared/types.js';
import { randomUUID } from 'node:crypto';
import type {
  Assertion,
  Execution,
  SavedTest,
  ScenarioStep,
  StepResult,
  TestRun,
} from '../../shared/types.js';
import { evaluateAssertion } from './assertions.js';
import { contractInput, contractWriteInput } from '../../shared/contracts.js';

const parts = (ref: string) => {
  const path = ref.split('.');
  if (
    path.length < 2 ||
    path.some(
      (p) => !/^[A-Za-z0-9_-]+$/.test(p) || ['__proto__', 'constructor', 'prototype'].includes(p)
    )
  )
    throw new Error('Invalid step reference.');
  return path;
};
function walk(value: unknown, resolve: (ref: string) => unknown, depth = 0): unknown {
  if (depth > 20) throw new Error('Scenario data is nested too deeply.');
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => walk(item, resolve, depth + 1));
  const record = value as Record<string, unknown>;
  if (Object.hasOwn(record, '$ref')) {
    if (Object.keys(record).length !== 1 || typeof record.$ref !== 'string')
      throw new Error('Invalid step reference.');
    return resolve(record.$ref);
  }
  return Object.fromEntries(
    Object.entries(record).map(([key, item]) => {
      if (['__proto__', 'constructor', 'prototype'].includes(key))
        throw new Error('Invalid step reference.');
      return [key, walk(item, resolve, depth + 1)];
    })
  );
}
export function validateSteps(steps: ScenarioStep[]) {
  const seen = new Set<string>();
  const networks = new Set(steps.map((step) => networkForOperation(step.operation)));
  if (networks.size !== 1) throw new Error('All steps must use the same network.');
  for (const step of steps) {
    if (seen.has(step.id)) throw new Error('Step IDs must be unique.');
    const check = (ref: string) => {
      const [id] = parts(ref);
      if (!seen.has(id)) throw new Error('References must target an earlier step.');
      return null;
    };
    walk(step.input, check);
    walk(step.assertion.expected, check);
    if (step.operation === 'me.evm.read') contractInput(step.input, true);
    if (step.operation === 'me.evm.write') contractWriteInput(step.input, true);
    seen.add(step.id);
  }
}
export async function runScenario(
  test: SavedTest,
  perform: (op: ScenarioStep['operation'], input: Record<string, unknown>) => Promise<Execution>
): Promise<TestRun> {
  const snapshot = structuredClone(test);
  const definitions = snapshot.steps!;
  validateSteps(definitions);
  const outputs = new Map<string, Record<string, unknown>>();
  const results: StepResult[] = [];
  let stopped = false;
  let lastExecution: Execution | undefined;
  let lastAssertion = { passed: true, actual: null as unknown, message: 'Assertion passed.' };
  let outcome: TestRun['status'] = 'passed';
  const resolve = (ref: string) => {
    const [id, ...path] = parts(ref);
    let value: unknown = outputs.get(id);
    for (const key of path) {
      if (!value || typeof value !== 'object' || !Object.hasOwn(value, key))
        throw new Error('Referenced response path does not exist.');
      value = (value as Record<string, unknown>)[key];
    }
    return structuredClone(value);
  };
  for (const step of definitions) {
    if (stopped) {
      results.push({ stepId: step.id, status: 'skipped' });
      continue;
    }
    let execution: Execution | undefined;
    try {
      const input = walk(step.input, resolve) as Record<string, unknown>;
      const assertion: Assertion = {
        ...step.assertion,
        expected: walk(step.assertion.expected, resolve),
      };
      execution = await perform(step.operation, input);
      if (execution.status === 'pending') {
        const pending = {
          passed: false,
          actual: null,
          message: 'Transaction is pending confirmation.',
        };
        lastExecution = execution;
        lastAssertion = pending;
        results.push({
          stepId: step.id,
          execution,
          assertion: pending,
          resolvedAssertion: assertion,
          status: 'pending',
        });
        outcome = 'pending';
        stopped = true;
        continue;
      }
      const result = evaluateAssertion(execution.output, assertion);
      lastExecution = execution;
      lastAssertion = result;
      results.push({
        stepId: step.id,
        execution,
        assertion: result,
        resolvedAssertion: assertion,
        status: result.passed ? 'passed' : 'failed',
      });
      if (!result.passed) {
        stopped = true;
        outcome = 'failed';
      } else outputs.set(step.id, execution.output);
    } catch (error) {
      execution ??= {
        id: randomUUID(),
        operation: step.operation,
        mode: step.operation.startsWith('me.') ? 'me-testnet' : 'demo',
        networkId: test.networkId,
        input: step.input,
        output: {},
        status: 'error',
        durationMs: 0,
        createdAt: new Date().toISOString(),
        error: (error as Error).message,
      };
      lastExecution = execution;
      lastAssertion = { passed: false, actual: null, message: (error as Error).message };
      results.push({ stepId: step.id, execution, assertion: lastAssertion, status: 'error' });
      outcome = 'error';
      stopped = true;
    }
  }
  return {
    id: randomUUID(),
    testId: test.id,
    snapshot,
    execution: lastExecution!,
    assertion: lastAssertion,
    status: outcome,
    createdAt: new Date().toISOString(),
    steps: results,
  };
}
