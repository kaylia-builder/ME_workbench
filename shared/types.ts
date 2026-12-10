export type Operation =
  | 'counter.get'
  | 'counter.set'
  | 'network.status'
  | 'me.status'
  | 'me.block'
  | 'me.evm.read'
  | 'me.evm.write';
export const networkForOperation = (op: Operation) =>
  op === 'me.evm.read' || op === 'me.evm.write'
    ? 'me-evm-400'
    : op.startsWith('me.')
      ? 'mechain_400-1'
      : 'local-demo';
export type AssertionOperator = 'equals' | 'exists' | 'gte';
export interface Assertion {
  path: string;
  operator: AssertionOperator;
  expected: unknown;
}
export interface SavedTest {
  schemaVersion?: 2;
  steps?: ScenarioStep[];
  networkId?: string;
  id: string;
  name: string;
  operation: Operation;
  input: Record<string, unknown>;
  assertion: Assertion;
  createdAt: string;
}
export interface ScenarioStep {
  id: string;
  operation: Operation;
  input: Record<string, unknown>;
  assertion: Assertion;
}
export interface TransferDocument {
  format: 'me-workbench-test';
  version: 1;
  test: {
    kind: 'single' | 'scenario';
    name: string;
    networkId: 'local-demo' | 'mechain_400-1' | 'me-evm-400';
    steps: ScenarioStep[];
  };
}
export interface StepResult {
  stepId: string;
  status: 'passed' | 'failed' | 'error' | 'skipped' | 'pending';
  execution?: Execution;
  assertion?: AssertionResult;
  resolvedAssertion?: Assertion;
}
export interface TransactionStatus {
  hash: string;
  status: 'pending' | 'success' | 'failed';
  blockNumber?: string;
  blockHash?: string;
  gasUsed?: string;
  from?: string;
  to?: string | null;
}

export interface Execution {
  id: string;
  mode: 'demo' | 'me-testnet';
  networkId?: string;
  operation: Operation;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  status: 'success' | 'error' | 'pending';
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
  steps?: StepResult[];
  id: string;
  testId: string;
  snapshot: SavedTest;
  execution: Execution;
  status: 'passed' | 'failed' | 'error' | 'pending';
  assertion: AssertionResult;
  createdAt: string;
}
export interface ContractMethod {
  signature: string;
  name: string;
  kind: 'read' | 'write';
  stateMutability: string;
  inputs: { name: string; type: string }[];
  outputs: { name: string; type: string }[];
  abi: Record<string, unknown>;
}

export interface SavedContract {
  id: string;
  name: string;
  address: string;
  networkId: 'me-evm-400';
  abi: unknown[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceState {
  counter: number;
  tests: SavedTest[];
  executions: Execution[];
  runs: TestRun[];
  contracts: SavedContract[];
}
export const operations: {
  id: Operation;
  name: string;
  method: 'QUERY' | 'WRITE';
  description: string;
  input: string;
}[] = [
  {
    id: 'me.evm.read',
    name: 'Read a contract',
    method: 'QUERY',
    description: 'Call a read-only EVM contract method on ME testnet.',
    input: '{}',
  },
  {
    id: 'me.status',
    name: 'ME testnet status',
    method: 'QUERY',
    description:
      'Query the official ME testnet node. result.value is the verified chain ID; height changes as blocks are produced.',
    input: '{}',
  },
  {
    id: 'me.block',
    name: 'ME testnet block',
    method: 'QUERY',
    description:
      'Read a block from the official ME testnet. Pin height for a repeatable hash assertion.',
    input: '{\n  "height": "5611911"\n}',
  },
  {
    id: 'counter.get',
    name: 'Read counter',
    method: 'QUERY',
    description: 'Read the current value from the local simulator counter.',
    input: '{}',
  },
  {
    id: 'counter.set',
    name: 'Update counter',
    method: 'WRITE',
    description: 'Set a value in the local simulator. This does not send a blockchain transaction.',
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

const writeOperation = {
  id: 'me.evm.write' as Operation,
  name: 'Write to a contract',
  method: 'WRITE' as const,
  description:
    'Sign one state-changing EVM transaction on ME testnet. It is broadcast only after confirmation and cannot be undone.',
  input:
    '{\n  "address": "",\n  "abi": [],\n  "method": "",\n  "args": [],\n  "confirm": true\n}',
};
// Scenario steps may sign transactions; the workbench sidebar deliberately lists
// only read operations, whose direct Run button has no transaction confirmation.
export const scenarioOperations: typeof operations = [
  operations[0],
  writeOperation,
  ...operations.slice(1),
];
