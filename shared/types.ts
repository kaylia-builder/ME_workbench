export type Operation = 'counter.get' | 'counter.set' | 'network.status';
export type AssertionOperator = 'equals' | 'exists';
export interface Assertion {
  path: string;
  operator: AssertionOperator;
  expected: unknown;
}
export interface SavedTest {
  id: string;
  name: string;
  operation: Operation;
  input: Record<string, unknown>;
  assertion: Assertion;
  createdAt: string;
}
export interface Execution {
  id: string;
  mode: 'demo';
  operation: Operation;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  status: 'success' | 'error';
  durationMs: number;
  createdAt: string;
  error?: string;
}
export interface AssertionResult {
  passed: boolean;
  actual: unknown;
  message: string;
}
export interface TestRun {
  id: string;
  testId: string;
  snapshot: SavedTest;
  execution: Execution;
  status: 'passed' | 'failed' | 'error';
  assertion: AssertionResult;
  createdAt: string;
}
export interface WorkspaceState {
  counter: number;
  tests: SavedTest[];
  executions: Execution[];
  runs: TestRun[];
}
export const operations: {
  id: Operation;
  name: string;
  method: 'QUERY' | 'WRITE';
  description: string;
  input: string;
}[] = [
  {
    id: 'counter.get',
    name: 'Read counter',
    method: 'QUERY',
    description: 'Read the current value from the local demo counter.',
    input: '{}',
  },
  {
    id: 'counter.set',
    name: 'Update counter',
    method: 'WRITE',
    description: 'Set a value in the local demo. This does not send a blockchain transaction.',
    input: '{\n  "value": 7\n}',
  },
  {
    id: 'network.status',
    name: 'Network information',
    method: 'QUERY',
    description: 'Inspect the local simulator metadata. No ME node is connected.',
    input: '{}',
  },
];
