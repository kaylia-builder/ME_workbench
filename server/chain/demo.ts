import { randomUUID } from 'node:crypto';
import type { Execution, Operation, WorkspaceState } from '../../shared/types.js';

// The only adapter in phase one is explicitly local. No fake ME transaction hashes.
export function executeDemo(
  state: WorkspaceState,
  operation: Operation,
  input: Record<string, unknown>
): Execution {
  const start = performance.now();
  let output: Record<string, unknown>;
  if (operation === 'counter.set') {
    if (
      Object.keys(input).some((k) => k !== 'value') ||
      !Number.isSafeInteger(input.value) ||
      Number(input.value) < 0
    ) {
      throw new Error('value must be a non-negative safe integer; no other fields are supported.');
    }
    const previous = state.counter;
    state.counter = Number(input.value);
    output = {
      result: { value: state.counter, previous },
      environment: 'local-demo',
      operation: 'counter.set',
      reference: `demo:${randomUUID()}`,
    };
  } else {
    if (Object.keys(input).length) throw new Error('This query expects an empty JSON object: {}.');
    output =
      operation === 'counter.get'
        ? { result: { value: state.counter }, environment: 'local-demo', operation: 'counter.get' }
        : {
            result: {
              network: 'me-demo',
              mode: 'simulated',
              connectedToME: false,
              adapter: 'local-counter',
            },
            environment: 'local-demo',
          };
  }
  return {
    id: randomUUID(),
    mode: 'demo',
    operation,
    input,
    output,
    status: 'success',
    durationMs: Math.max(1, Math.round(performance.now() - start)),
    createdAt: new Date().toISOString(),
  };
}
