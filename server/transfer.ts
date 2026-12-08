import { networkForOperation } from '../shared/types.js';
import { contractInput, contractWriteInput } from '../shared/contracts.js';
import { z } from 'zod';
import type { SavedTest, ScenarioStep } from '../shared/types.js';
import { validateSteps } from './runner/scenarios.js';

export const TRANSFER_LIMIT = 64 * 1024;
const reference = z.object({ $ref: z.string().max(200) }).strict();
const assertion = z
  .object({
    path: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .regex(/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/),
    operator: z.enum(['equals', 'exists', 'gte']),
    expected: z.unknown(),
  })
  .strict()
  .refine((value) => Object.hasOwn(value, 'expected'), 'Expected value is required.');
const step = z
  .object({
    id: z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,63}$/),
    operation: z.enum([
      'counter.get',
      'counter.set',
      'network.status',
      'me.status',
      'me.block',
      'me.evm.read',
      'me.evm.write',
    ]),
    input: z.record(z.string(), z.unknown()),
    assertion,
  })
  .strict();
const schema = z
  .object({
    format: z.literal('me-workbench-test'),
    version: z.literal(1),
    test: z
      .object({
        kind: z.enum(['single', 'scenario']),
        name: z.string().trim().min(1).max(100),
        networkId: z.enum(['local-demo', 'mechain_400-1', 'me-evm-400']),
        steps: z.array(step).min(1).max(20),
      })
      .strict(),
  })
  .strict();

const forbidden = new Set([
  '__proto__',
  'prototype',
  'constructor',
  'privatekey',
  'mnemonic',
  'seedphrase',
  'secretkey',
  'password',
  'apikey',
  'accesstoken',
  'authorization',
]);
function inspect(value: unknown, depth = 0): void {
  if (depth > 20) throw new Error('Scenario data is nested too deeply.');
  if (
    typeof value === 'number' &&
    (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))
  )
    throw new Error('Encode large integers as strings.');
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (forbidden.has(key.toLowerCase().replace(/[^a-z0-9]/g, '')) || forbidden.has(key))
        throw new Error('Credential fields and unsafe keys are not allowed.');
      inspect(item, depth + 1);
    }
  }
}

export function parseTransfer(value: unknown) {
  if (Buffer.byteLength(JSON.stringify(value) ?? '', 'utf8') > TRANSFER_LIMIT)
    throw new Error('Test files must be 64 KB or smaller.');
  inspect(value);
  const header = value as { format?: unknown; version?: unknown } | null;
  if (!header || header.format !== 'me-workbench-test' || header.version !== 1)
    throw new Error('Unsupported test file format or version.');
  const result = schema.safeParse(value);
  if (!result.success) throw new Error('Invalid test file structure.');
  const { test } = result.data;
  if (test.kind === 'single' && test.steps.length !== 1)
    throw new Error('A single-operation test must contain exactly one step.');
  validateSteps(test.steps);
  for (const item of test.steps) {
    const network = networkForOperation(item.operation);
    if (test.networkId !== network)
      throw new Error('Test file network does not match its operations.');
    if (item.assertion.path.split('.').some((part) => forbidden.has(part)))
      throw new Error('Invalid response path.');
    if (item.operation === 'me.evm.read') {
      contractInput(item.input, true);
      continue;
    }
    if (item.operation === 'me.evm.write') {
      contractWriteInput(item.input, true);
      continue;
    }
    const input =
      item.operation === 'counter.set'
        ? z
            .object({
              value: z.union([
                z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
                reference,
              ]),
            })
            .strict()
        : item.operation === 'me.block'
          ? z
              .object({
                height: z.union([z.string().regex(/^[1-9][0-9]{0,19}$/), reference]).optional(),
              })
              .strict()
          : z.object({}).strict();
    if (!input.safeParse(item.input).success) throw new Error('Invalid parameters in test file.');
  }
  return result.data;
}

export function exportTransfer(test: SavedTest) {
  const pickStep = (item: ScenarioStep): ScenarioStep => ({
    id: item.id,
    operation: item.operation,
    input: item.input,
    assertion: {
      path: item.assertion.path,
      operator: item.assertion.operator,
      expected: item.assertion.expected ?? null,
    },
  });
  return parseTransfer({
    format: 'me-workbench-test',
    version: 1,
    test: {
      kind: test.steps ? 'scenario' : 'single',
      name: test.name,
      networkId: test.networkId ?? networkForOperation(test.operation),
      steps: test.steps ? test.steps.map(pickStep) : [pickStep({ ...test, id: 'step1' })],
    },
  });
}

export function importedTest(
  document: ReturnType<typeof parseTransfer>
): Omit<SavedTest, 'id' | 'createdAt'> {
  const { test } = document;
  const { id: _stepId, ...first } = test.steps[0];
  return {
    ...first,
    name: test.name,
    networkId: test.networkId,
    ...(test.kind === 'scenario' ? { schemaVersion: 2, steps: test.steps } : {}),
  };
}
