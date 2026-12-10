import { networkForOperation } from '../shared/types.js';
import { executeContract, executeContractWrite, lookupTransaction } from './chain/evm.js';
import { reconcileTransaction } from './runner/reconcile.js';
import { allFunctions, contractInput, contractWriteInput } from '../shared/contracts.js';
import Fastify from 'fastify';
import { runScenario, validateSteps } from './runner/scenarios.js';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { getAddress, Interface, type FunctionFragment } from 'ethers';
import { executeME, isME, ME, type Fetcher } from './chain/me.js';
import type { ContractMethod, Execution } from '../shared/types.js';
import { FileStore } from './storage/store.js';
import { executeDemo } from './chain/demo.js';
import { evaluateAssertion } from './runner/assertions.js';
import { parseTransfer, exportTransfer, importedTest } from './transfer.js';
import type { TestRun } from '../shared/types.js';
import { acceptsToken, validateAccessToken } from './access.js';
import { signerInfo } from './chain/signer.js';
import { EVM_NETWORK } from '../shared/contracts.js';
import type { Wallet } from 'ethers';

const operation = z.enum([
  'counter.get',
  'counter.set',
  'network.status',
  'me.status',
  'me.block',
  'me.evm.read',
  'me.evm.write',
]);
const requestSchema = z.object({ operation, input: z.record(z.string(), z.unknown()) }).strict();
const testSchema = requestSchema.extend({
  name: z.string().trim().min(1).max(100),
  assertion: z
    .object({
      path: z.string().trim().min(1).max(200),
      operator: z.enum(['equals', 'exists', 'gte']),
      expected: z.unknown(),
    })
    .strict(),
});

function methodInfo(fn: FunctionFragment): ContractMethod {
  const kind = ['view', 'pure'].includes(fn.stateMutability) ? 'read' : 'write';
  return {
    signature: fn.format('sighash'),
    name: fn.name,
    kind,
    stateMutability: fn.stateMutability,
    inputs: fn.inputs.map((input, index) => ({
      name: input.name || `arg${index + 1}`,
      type: input.type,
    })),
    outputs: fn.outputs.map((output, index) => ({
      name: output.name || `value${index + 1}`,
      type: output.type,
    })),
    abi: JSON.parse(fn.format('json')) as Record<string, unknown>,
  };
}

const contractCallSchema = z
  .object({
    method: z.string().trim().min(1).max(200),
    args: z.array(z.unknown()).max(20).default([]),
  })
  .strict();
const contractWriteBodySchema = contractCallSchema
  .extend({ confirm: z.literal(true) })
  .strict();
const saveTestSchema = z
  .object({ name: z.string().trim().min(1).max(100).optional() })
  .strict();

const contractSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    address: z.string(),
    networkId: z.literal('me-evm-400'),
    abi: z.array(z.unknown()).min(1).max(200),
  })
  .strict();

function contractPayload(body: unknown) {
  const parsed = contractSchema.parse(body);
  let address: string;
  try {
    address = getAddress(parsed.address);
  } catch {
    throw new Error('Enter a valid EVM contract address.');
  }
  if (JSON.stringify(parsed.abi).length > 32768) throw new Error('ABI must be 32 KB or smaller.');
  try {
    const iface = new Interface(parsed.abi as never[]);
    if (!iface.fragments.some((fragment) => fragment.type === 'function'))
      throw new Error('no function');
  } catch {
    throw new Error('ABI must contain at least one function.');
  }
  return { ...parsed, address };
}

const scenarioSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    steps: z
      .array(
        z
          .object({
            id: z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,63}$/),
            operation,
            input: z.record(z.string(), z.unknown()),
            assertion: testSchema.shape.assertion,
          })
          .strict()
      )
      .min(1)
      .max(20),
  })
  .strict();

export function createApp(
  store = new FileStore(),
  fetcher: Fetcher = fetch,
  access: { token?: string } = {},
  signer?: Wallet,
  origins: string[] = []
) {
  if (access.token) validateAccessToken(access.token);
  const app = Fastify({ logger: false, bodyLimit: 64 * 1024 });
  // Browser clients remain local. Native HTTPS clients use the optional bearer token;
  // enabling native access never enables arbitrary browser origins.
  app.addHook('onRequest', async (request, reply) => {
    if (access.token && !acceptsToken(request.headers.authorization, access.token)) {
      return reply.header('WWW-Authenticate', 'Bearer').code(401).send({ error: 'Unauthorized.' });
    }
    const origin = request.headers.origin;
    const allowedOrigins = origins.length
      ? origins
      : ['http://127.0.0.1:5173', 'http://localhost:5173', 'http://127.0.0.1:3001'];
    if (origin && !allowedOrigins.includes(origin)) {
      return reply
        .code(403)
        .send({ error: 'This local workspace does not accept requests from that origin.' });
    }
  });
  app.setErrorHandler((error, _request, reply) => {
    const message =
      error instanceof z.ZodError
        ? error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
        : error instanceof Error
          ? error.message
          : 'Request failed.';
    reply.code(error instanceof z.ZodError ? 400 : 500).send({ error: message });
  });
  let writeQueue: Promise<unknown> = Promise.resolve();
  const serializeWrite = <T>(run: () => Promise<T>): Promise<T> => {
    const next = writeQueue.then(run, run);
    writeQueue = next.catch(() => undefined);
    return next;
  };
  const perform = async (
    op: import('../shared/types.js').Operation,
    input: Record<string, unknown>
  ): Promise<Execution> => {
    if (isME(op)) {
      const execution = await (op === 'me.evm.write'
        ? serializeWrite(() => executeContractWrite(input, fetcher, signer))
        : op === 'me.evm.read'
          ? executeContract(input, fetcher)
          : executeME(op, input, fetcher));
      await store.update((state) => {
        state.executions.unshift(execution);
      });
      return execution;
    }
    return store.update((state) => {
      const execution = executeDemo(state, op, input);
      state.executions.unshift(execution);
      return execution;
    });
  };
  const activeRuns = new Set<string>();
  const saveScenario = (body: unknown) => {
    const parsed = scenarioSchema.parse(body);
    validateSteps(parsed.steps);
    const first = parsed.steps[0];
    return {
      ...parsed,
      ...first,
      schemaVersion: 2 as const,
      steps: parsed.steps,
      networkId: networkForOperation(first.operation),
    };
  };
  app.get('/api/contracts', async () => ({ contracts: (await store.read()).contracts }));
  app.post('/api/contracts', async (request, reply) => {
    let payload;
    try {
      payload = contractPayload(request.body);
    } catch (error) {
      return reply.code(400).send({ error: (error as Error).message });
    }
    try {
      return reply.code(201).send(
        await store.update((state) => {
          if (state.contracts.length >= 50)
            throw new Error('This workspace supports up to 50 saved contracts.');
          if (
            state.contracts.some(
              (contract) => contract.address.toLowerCase() === payload.address.toLowerCase()
            )
          )
            throw new Error('A contract with this address already exists.');
          const saved = {
            ...payload,
            id: randomUUID(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          state.contracts.unshift(saved);
          return saved;
        })
      );
    } catch (error) {
      return reply.code(409).send({ error: (error as Error).message });
    }
  });
  app.put<{ Params: { id: string } }>('/api/contracts/:id', async (request, reply) => {
    let payload;
    try {
      payload = contractPayload(request.body);
    } catch (error) {
      return reply.code(400).send({ error: (error as Error).message });
    }
    return store.update((state) => {
      const index = state.contracts.findIndex((contract) => contract.id === request.params.id);
      if (index < 0) {
        reply.code(404);
        return { error: 'Contract not found.' };
      }
      if (
        state.contracts.some(
          (contract, item) =>
            item !== index &&
            contract.address.toLowerCase() === payload.address.toLowerCase()
        )
      ) {
        reply.code(409);
        return { error: 'A contract with this address already exists.' };
      }
      state.contracts[index] = {
        ...state.contracts[index],
        ...payload,
        updatedAt: new Date().toISOString(),
      };
      return state.contracts[index];
    });
  });
  app.delete<{ Params: { id: string } }>('/api/contracts/:id', async (request, reply) =>
    store.update((state) => {
      const index = state.contracts.findIndex((contract) => contract.id === request.params.id);
      if (index < 0) {
        reply.code(404);
        return { error: 'Contract not found.' };
      }
      state.contracts.splice(index, 1);
      return { deleted: true };
    })
  );
  app.post('/api/scenarios', async (request, reply) => {
    let parsed;
    try {
      parsed = saveScenario(request.body);
    } catch (error) {
      return reply.code(400).send({ error: (error as Error).message });
    }
    return reply.code(201).send(
      await store.update((state) => {
        if (state.tests.length >= 100) throw new Error('This demo supports up to 100 saved tests.');
        const saved = { ...parsed, id: randomUUID(), createdAt: new Date().toISOString() };
        state.tests.unshift(saved);
        return saved;
      })
    );
  });
  app.put<{ Params: { id: string } }>('/api/scenarios/:id', async (request, reply) => {
    let parsed;
    try {
      parsed = saveScenario(request.body);
    } catch (error) {
      return reply.code(400).send({ error: (error as Error).message });
    }
    return store.update((state) => {
      const index = state.tests.findIndex((test) => test.id === request.params.id);
      if (index < 0) {
        reply.code(404);
        return { error: 'Test not found.' };
      }
      const existing = state.tests[index];
      state.tests[index] = { ...existing, ...parsed, id: existing.id };
      return state.tests[index];
    });
  });
  app.get('/api/health', async () => ({
    mode: 'demo-and-me-readonly',
    connection: 'verified-per-request',
    version: '0.2.0',
    availableNetwork: ME,
  }));
  // The public address may be shown; the private key never leaves the process.
  app.get('/api/signer', async () => {
    const info = signer
      ? { address: signer.address, networkId: EVM_NETWORK }
      : signerInfo();
    return { configured: Boolean(info), ...info };
  });
  app.get('/api/workspace', async () => store.read());
  app.get<{ Params: { id: string } }>('/api/contracts/:id/methods', async (request, reply) => {
    const contract = (await store.read()).contracts.find((item) => item.id === request.params.id);
    if (!contract) return reply.code(404).send({ error: 'Contract not found.' });
    try {
      return { methods: allFunctions(contract.abi).map(methodInfo) };
    } catch (error) {
      return reply.code(400).send({ error: (error as Error).message });
    }
  });
  app.post<{ Params: { id: string } }>(
    '/api/contracts/:id/call',
    async (request, reply) => {
      const body = contractCallSchema.safeParse(request.body);
      if (!body.success) return reply.code(400).send({ error: 'Check the method and arguments.' });
      const contract = (await store.read()).contracts.find((item) => item.id === request.params.id);
      if (!contract) return reply.code(404).send({ error: 'Contract not found.' });
      const fn = allFunctions(contract.abi).find(
        (item) => item.format('sighash') === body.data.method
      );
      if (!fn) return reply.code(400).send({ error: 'Unknown contract method.' });
      if (!['view', 'pure'].includes(fn.stateMutability))
        return reply.code(400).send({ error: 'This method changes state. Use write.' });
      const input = {
        address: contract.address,
        abi: [JSON.parse(fn.format('json'))],
        method: body.data.method,
        args: body.data.args,
      };
      try {
        contractInput(input);
      } catch (error) {
        return reply.code(400).send({ error: (error as Error).message });
      }
      try {
        return await perform('me.evm.read', input);
      } catch (error) {
        return reply.code(502).send({ error: (error as Error).message });
      }
    }
  );
  app.post<{ Params: { id: string } }>(
    '/api/contracts/:id/write',
    async (request, reply) => {
      const body = contractWriteBodySchema.safeParse(request.body);
      if (!body.success)
        return reply.code(400).send({ error: 'Confirm the method and arguments before writing.' });
      const contract = (await store.read()).contracts.find((item) => item.id === request.params.id);
      if (!contract) return reply.code(404).send({ error: 'Contract not found.' });
      const fn = allFunctions(contract.abi).find(
        (item) => item.format('sighash') === body.data.method
      );
      if (!fn) return reply.code(400).send({ error: 'Unknown contract method.' });
      if (!['nonpayable', 'payable'].includes(fn.stateMutability))
        return reply.code(400).send({ error: 'This method is read-only. Use call.' });
      const input = {
        address: contract.address,
        abi: [JSON.parse(fn.format('json'))],
        method: body.data.method,
        args: body.data.args,
        confirm: true,
      };
      try {
        contractWriteInput(input);
      } catch (error) {
        return reply.code(400).send({ error: (error as Error).message });
      }
      try {
        return await perform('me.evm.write', input);
      } catch (error) {
        return reply.code(502).send({ error: (error as Error).message });
      }
    }
  );
  app.post<{ Params: { id: string } }>(
    '/api/executions/:id/save-test',
    async (request, reply) => {
      const body = saveTestSchema.safeParse(request.body ?? {});
      if (!body.success) return reply.code(400).send({ error: 'Check the test name.' });
      const state = await store.read();
      const execution = state.executions.find((item) => item.id === request.params.id);
      if (!execution) return reply.code(404).send({ error: 'Execution not found.' });
      if (execution.status === 'pending')
        return reply.code(400).send({ error: 'Wait for the transaction to confirm.' });
      if (execution.status !== 'success')
        return reply.code(400).send({ error: 'Only a successful run can become a test.' });
      if (!['me.evm.read', 'me.evm.write'].includes(execution.operation))
        return reply.code(400).send({ error: 'Only contract calls can become a test.' });
      try {
        return reply.code(201).send(
          await store.update((workspace) => {
            if (workspace.tests.length >= 100)
              throw new Error('This workspace supports up to 100 saved tests.');
            const contract = workspace.contracts.find(
              (item) =>
                item.address.toLowerCase() ===
                String(execution.input.address ?? '').toLowerCase()
            );
            let fn: FunctionFragment | undefined;
            try {
              fn = allFunctions(execution.input.abi)[0];
            } catch {
              fn = undefined;
            }
            const methodName =
              fn?.name ?? String(execution.input.method ?? 'call').split('(')[0] ?? 'call';
            const fallbackName = `${contract?.name ?? 'Contract'} ${methodName}`.slice(0, 100);
            const result = execution.output.result as { value?: unknown } | undefined;
            const saved = {
              id: randomUUID(),
              name: body.data.name ?? fallbackName,
              operation: execution.operation,
              input: execution.input,
              assertion:
                execution.operation === 'me.evm.write'
                  ? { path: 'result.value', operator: 'equals' as const, expected: 'success' }
                  : {
                      path: 'result.value',
                      operator: 'equals' as const,
                      expected: result?.value ?? null,
                    },
              networkId: execution.networkId ?? EVM_NETWORK,
              createdAt: new Date().toISOString(),
            };
            workspace.tests.unshift(saved);
            return saved;
          })
        );
      } catch (error) {
        return reply.code(409).send({ error: (error as Error).message });
      }
    }
  );
  app.get<{ Params: { id: string } }>('/api/tests/:id/export', async (request, reply) => {
    const test = (await store.read()).tests.find((item) => item.id === request.params.id);
    if (!test) return reply.code(404).send({ error: 'Test not found.' });
    try {
      return exportTransfer(test);
    } catch (error) {
      return reply.code(400).send({ error: (error as Error).message });
    }
  });
  app.post('/api/tests/import/preview', async (request, reply) => {
    try {
      return parseTransfer(request.body);
    } catch (error) {
      return reply.code(400).send({ error: (error as Error).message });
    }
  });
  app.post('/api/tests/import', async (request, reply) => {
    let document;
    try {
      document = parseTransfer(request.body);
    } catch (error) {
      return reply.code(400).send({ error: (error as Error).message });
    }
    return reply.code(201).send(
      await store.update((state) => {
        if (state.tests.length >= 100) throw new Error('This demo supports up to 100 saved tests.');
        const saved = {
          ...importedTest(document),
          id: randomUUID(),
          createdAt: new Date().toISOString(),
        };
        state.tests.unshift(saved);
        return saved;
      })
    );
  });
  app.post('/api/execute', async (request, reply) => {
    const parsed = requestSchema.parse(request.body);
    if (parsed.operation === 'me.evm.read') {
      try {
        contractInput(parsed.input);
      } catch (error) {
        return reply.code(400).send({ error: (error as Error).message });
      }
    }
    if (parsed.operation === 'me.evm.write') {
      try {
        contractWriteInput(parsed.input);
      } catch (error) {
        return reply.code(400).send({ error: (error as Error).message });
      }
    }
    try {
      return await perform(parsed.operation, parsed.input);
    } catch (error) {
      return reply
        .code(isME(parsed.operation) ? 502 : 400)
        .send({ error: (error as Error).message });
    }
  });
  app.post('/api/tests', async (request, reply) => {
    const parsed = testSchema.parse(request.body);
    return reply.code(201).send(
      await store.update((state) => {
        if (state.tests.length >= 100) throw new Error('This demo supports up to 100 saved tests.');
        const saved = {
          ...parsed,
          networkId: networkForOperation(parsed.operation),
          id: randomUUID(),
          createdAt: new Date().toISOString(),
        };
        state.tests.unshift(saved);
        return saved;
      })
    );
  });
  app.put<{ Params: { id: string } }>('/api/tests/:id', async (request, reply) => {
    const parsed = testSchema.parse(request.body);
    return store.update((state) => {
      const index = state.tests.findIndex((test) => test.id === request.params.id);
      if (index < 0) {
        reply.code(404);
        return { error: 'Test not found.' };
      }
      if (state.tests[index].steps) {
        reply.code(409);
        return { error: 'Use the scenario editor for multi-step tests.' };
      }
      state.tests[index] = {
        ...state.tests[index],
        ...parsed,
        networkId: networkForOperation(parsed.operation),
      };
      return state.tests[index];
    });
  });
  app.delete<{ Params: { id: string } }>('/api/tests/:id', async (request, reply) =>
    store.update((state) => {
      const index = state.tests.findIndex((test) => test.id === request.params.id);
      if (index < 0) {
        reply.code(404);
        return { error: 'Test not found.' };
      }
      state.tests.splice(index, 1);
      return { deleted: true };
    })
  );
  app.post<{ Params: { id: string } }>('/api/tests/:id/run', async (request, reply) => {
    const test = (await store.read()).tests.find((test) => test.id === request.params.id);
    if (!test) return reply.code(404).send({ error: 'Test not found.' });
    if (test.steps) {
      if (activeRuns.has(test.id))
        return reply.code(409).send({ error: 'This scenario is already running.' });
      activeRuns.add(test.id);
      try {
        if (test.networkId !== networkForOperation(test.steps[0].operation))
          throw new Error('Saved test network does not match its operation.');
        const run = await runScenario(test, perform);
        await store.update((state) => {
          state.runs.unshift(run);
          for (const step of run.steps ?? [])
            if (step.execution?.status === 'error') state.executions.unshift(step.execution);
        });
        return run;
      } finally {
        activeRuns.delete(test.id);
      }
    }
    let execution: Execution;
    try {
      if (test.networkId && test.networkId !== networkForOperation(test.operation))
        throw new Error('Saved test network does not match its operation.');
      execution = await perform(test.operation, test.input);
    } catch (error) {
      execution = {
        id: randomUUID(),
        mode: isME(test.operation) ? 'me-testnet' : 'demo',
        networkId: networkForOperation(test.operation),
        operation: test.operation,
        input: test.input,
        output: {},
        status: 'error',
        durationMs: 0,
        createdAt: new Date().toISOString(),
        error: (error as Error).message,
      };
      await store.update((state) => {
        state.executions.unshift(execution);
      });
    }
    const assertion =
      execution.status === 'error'
        ? { passed: false, actual: null, message: execution.error! }
        : execution.status === 'pending'
          ? {
              passed: false,
              actual: null,
              message: 'Transaction is pending confirmation.',
            }
          : evaluateAssertion(execution.output, test.assertion);
    const run: TestRun = {
      id: randomUUID(),
      testId: test.id,
      snapshot: test,
      execution,
      status:
        execution.status === 'error'
          ? 'error'
          : execution.status === 'pending'
            ? 'pending'
            : assertion.passed
              ? 'passed'
              : 'failed',
      assertion,
      createdAt: new Date().toISOString(),
    };
    await store.update((state) => {
      state.runs.unshift(run);
    });
    return run;
  });
  app.get<{
    Querystring: { testId?: string; limit?: string; offset?: string };
  }>('/api/runs', async (request, reply) => {
    const limit = request.query.limit === undefined ? 20 : Number(request.query.limit);
    const offset = request.query.offset === undefined ? 0 : Number(request.query.offset);
    if (!Number.isInteger(limit) || limit < 1 || limit > 50)
      return reply.code(400).send({ error: 'limit must be between 1 and 50.' });
    if (!Number.isInteger(offset) || offset < 0 || offset > 10000)
      return reply.code(400).send({ error: 'offset must be between 0 and 10000.' });
    const { runs } = await store.read();
    const filtered = request.query.testId
      ? runs.filter((run) => run.testId === request.query.testId)
      : runs;
    return {
      runs: filtered.slice(offset, offset + limit),
      total: filtered.length,
      limit,
      offset,
    };
  });
  app.get<{ Params: { id: string } }>('/api/runs/:id', async (request, reply) => {
    const run = (await store.read()).runs.find((item) => item.id === request.params.id);
    return run ?? reply.code(404).send({ error: 'Run not found.' });
  });
  app.get<{ Params: { hash: string } }>('/api/evm/transactions/:hash', async (request, reply) => {
    if (!/^0x[0-9a-f]{64}$/i.test(request.params.hash))
      return reply.code(400).send({ error: 'Enter a valid transaction hash.' });
    try {
      return await lookupTransaction(request.params.hash, fetcher);
    } catch (error) {
      return reply.code(502).send({ error: (error as Error).message });
    }
  });
  app.post<{ Params: { hash: string } }>(
    '/api/evm/transactions/:hash/reconcile',
    async (request, reply) => {
      if (!/^0x[0-9a-f]{64}$/i.test(request.params.hash))
        return reply.code(400).send({ error: 'Enter a valid transaction hash.' });
      try {
        const transaction = await lookupTransaction(request.params.hash, fetcher);
        if (transaction.status === 'pending')
          return { transaction, executions: 0, runs: 0 };
        const counts = await store.update((state) => reconcileTransaction(state, transaction));
        return { transaction, ...counts };
      } catch (error) {
        return reply.code(502).send({ error: (error as Error).message });
      }
    }
  );
  app.post('/api/reset', async () =>
    store.update((state) => {
      state.counter = 7;
      return { counter: 7 };
    })
  );
  return app;
}
