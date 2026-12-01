import Fastify from 'fastify';
import { runScenario, validateSteps } from './runner/scenarios.js';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { executeME, isME, ME, type Fetcher } from './chain/me.js';
import type { Execution } from '../shared/types.js';
import { FileStore } from './storage/store.js';
import { executeDemo } from './chain/demo.js';
import { evaluateAssertion } from './runner/assertions.js';
import type { TestRun } from '../shared/types.js';

const operation = z.enum(['counter.get', 'counter.set', 'network.status', 'me.status', 'me.block']);
const requestSchema = z.object({ operation, input: z.record(z.string(), z.unknown()) }).strict();
const testSchema = requestSchema.extend({
  name: z.string().trim().min(1).max(100),
  assertion: z
    .object({
      path: z.string().trim().min(1).max(200),
      operator: z.enum(['equals', 'exists']),
      expected: z.unknown(),
    })
    .strict(),
});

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

export function createApp(store = new FileStore(), fetcher: Fetcher = fetch) {
  const app = Fastify({ logger: false, bodyLimit: 64 * 1024 });
  // This service is local-only. Browser requests from unrelated origins are rejected.
  app.addHook('onRequest', async (request, reply) => {
    const origin = request.headers.origin;
    if (
      origin &&
      !['http://127.0.0.1:5173', 'http://localhost:5173', 'http://127.0.0.1:3001'].includes(origin)
    ) {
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
  const perform = async (
    op: import('../shared/types.js').Operation,
    input: Record<string, unknown>
  ): Promise<Execution> => {
    if (isME(op)) {
      const execution = await executeME(op, input, fetcher);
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
      networkId: isME(first.operation) ? ME.chainId : 'local-demo',
    };
  };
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
  app.get('/api/workspace', async () => store.read());
  app.post('/api/execute', async (request, reply) => {
    const parsed = requestSchema.parse(request.body);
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
          networkId: isME(parsed.operation) ? ME.chainId : 'local-demo',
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
        networkId: isME(parsed.operation) ? ME.chainId : 'local-demo',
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
        if (test.networkId !== (isME(test.steps[0].operation) ? ME.chainId : 'local-demo'))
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
      if (test.networkId && test.networkId !== (isME(test.operation) ? ME.chainId : 'local-demo'))
        throw new Error('Saved test network does not match its operation.');
      execution = await perform(test.operation, test.input);
    } catch (error) {
      execution = {
        id: randomUUID(),
        mode: isME(test.operation) ? 'me-testnet' : 'demo',
        networkId: isME(test.operation) ? ME.chainId : 'local-demo',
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
        : evaluateAssertion(execution.output, test.assertion);
    const run: TestRun = {
      id: randomUUID(),
      testId: test.id,
      snapshot: test,
      execution,
      status: execution.status === 'error' ? 'error' : assertion.passed ? 'passed' : 'failed',
      assertion,
      createdAt: new Date().toISOString(),
    };
    await store.update((state) => {
      state.runs.unshift(run);
    });
    return run;
  });
  app.post('/api/reset', async () =>
    store.update((state) => {
      state.counter = 7;
      return { counter: 7 };
    })
  );
  return app;
}
