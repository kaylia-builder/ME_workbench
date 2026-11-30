import Fastify from 'fastify';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { FileStore } from './storage/store.js';
import { executeDemo } from './chain/demo.js';
import { evaluateAssertion } from './runner/assertions.js';
import type { TestRun } from '../shared/types.js';

const operation = z.enum(['counter.get', 'counter.set', 'network.status']);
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

export function createApp(store = new FileStore()) {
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
  app.get('/api/health', async () => ({ mode: 'demo', connectedToME: false, version: '0.1.0' }));
  app.get('/api/workspace', async () => store.read());
  app.post('/api/execute', async (request, reply) => {
    const input = requestSchema.parse(request.body);
    try {
      return await store.update((state) => {
        const execution = executeDemo(state, input.operation, input.input);
        state.executions.unshift(execution);
        return execution;
      });
    } catch (error) {
      return reply.code(400).send({ error: (error as Error).message });
    }
  });
  app.post('/api/tests', async (request, reply) => {
    const parsed = testSchema.parse(request.body);
    return reply.code(201).send(
      await store.update((state) => {
        if (state.tests.length >= 100) throw new Error('This demo supports up to 100 saved tests.');
        const saved = { ...parsed, id: randomUUID(), createdAt: new Date().toISOString() };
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
      state.tests[index] = { ...state.tests[index], ...parsed };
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
  app.post<{ Params: { id: string } }>('/api/tests/:id/run', async (request, reply) =>
    store.update((state) => {
      const test = state.tests.find((test) => test.id === request.params.id);
      if (!test) {
        reply.code(404);
        return { error: 'Test not found.' };
      }
      let execution;
      try {
        execution = executeDemo(state, test.operation, test.input);
      } catch (error) {
        execution = {
          id: randomUUID(),
          mode: 'demo' as const,
          operation: test.operation,
          input: test.input,
          output: {},
          status: 'error' as const,
          durationMs: 0,
          createdAt: new Date().toISOString(),
          error: (error as Error).message,
        };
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
      state.executions.unshift(execution);
      state.runs.unshift(run);
      return run;
    })
  );
  app.post('/api/reset', async () =>
    store.update((state) => {
      state.counter = 7;
      return { counter: 7 };
    })
  );
  return app;
}
