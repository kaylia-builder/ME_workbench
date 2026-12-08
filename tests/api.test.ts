import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createApp } from '../server/app';
import { FileStore } from '../server/storage/store';
import type { WorkspaceState, TestRun } from '../shared/types';

describe('local API and persistence', () => {
  let directory: string;
  let app: ReturnType<typeof createApp>;
  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'me-workbench-test-'));
    app = createApp(new FileStore(join(directory, 'workspace.json')));
  });
  afterEach(async () => {
    await app.close();
    await rm(directory, { recursive: true, force: true });
  });
  it('saves a test, reruns it, detects changed state, and survives a new app instance', async () => {
    const saved = await app.inject({
      method: 'POST',
      url: '/api/tests',
      payload: {
        name: 'Regression check',
        operation: 'counter.get',
        input: {},
        assertion: { path: 'result.value', operator: 'equals', expected: 7 },
      },
    });
    expect(saved.statusCode).toBe(201);
    const id = saved.json().id;
    const passed = await app.inject({ method: 'POST', url: `/api/tests/${id}/run` });
    expect(passed.json<TestRun>().status).toBe('passed');
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/execute',
          payload: { operation: 'counter.set', input: { value: 8 } },
        })
      ).statusCode
    ).toBe(200);
    const failed = await app.inject({ method: 'POST', url: `/api/tests/${id}/run` });
    expect(failed.json<TestRun>().status).toBe('failed');
    expect(failed.json<TestRun>().assertion.actual).toBe(8);
    await app.close();
    app = createApp(new FileStore(join(directory, 'workspace.json')));
    const state = (await app.inject({ url: '/api/workspace' })).json<WorkspaceState>();
    expect(state.counter).toBe(8);
    expect(state.tests.some((test) => test.id === id)).toBe(true);
    expect(state.runs).toHaveLength(2);
    expect(state.runs[0].snapshot.assertion.expected).toBe(7);
  });
  it('accepts a greater-than-or-equal assertion and evaluates it on each run', async () => {
    const saved = await app.inject({
      method: 'POST',
      url: '/api/tests',
      payload: {
        name: 'Counter is at least five',
        operation: 'counter.get',
        input: {},
        assertion: { path: 'result.value', operator: 'gte', expected: '5' },
      },
    });
    expect(saved.statusCode).toBe(201);
    const id = saved.json().id;
    const passed = await app.inject({ method: 'POST', url: `/api/tests/${id}/run` });
    expect(passed.json<TestRun>().status).toBe('passed');
    expect(passed.json<TestRun>().assertion.actual).toBe(7);
    await app.inject({
      method: 'POST',
      url: '/api/execute',
      payload: { operation: 'counter.set', input: { value: 3 } },
    });
    const failed = await app.inject({ method: 'POST', url: `/api/tests/${id}/run` });
    expect(failed.json<TestRun>().status).toBe('failed');
    expect(failed.json<TestRun>().assertion.message).toBe(
      'The actual value is less than the expected value.'
    );
  });
  it('lists runs with filtering, pagination and a single-run lookup', async () => {
    const saved = await app.inject({
      method: 'POST',
      url: '/api/tests',
      payload: {
        name: 'Run history check',
        operation: 'counter.get',
        input: {},
        assertion: { path: 'result.value', operator: 'equals', expected: 7 },
      },
    });
    const id = saved.json().id;
    await app.inject({ method: 'POST', url: `/api/tests/${id}/run` });
    await app.inject({ method: 'POST', url: `/api/tests/${id}/run` });
    const list = (await app.inject({ url: '/api/runs' })).json();
    expect(list.total).toBe(2);
    expect(list.runs).toHaveLength(2);
    expect(list.runs[0].testId).toBe(id);
    expect(list.runs[0].snapshot.name).toBe('Run history check');
    const page = (await app.inject({ url: '/api/runs?limit=1&offset=1' })).json();
    expect(page.runs).toHaveLength(1);
    expect(page.total).toBe(2);
    const filtered = (await app.inject({ url: `/api/runs?testId=${id}` })).json();
    expect(filtered.total).toBe(2);
    expect((await app.inject({ url: '/api/runs?testId=missing' })).json().total).toBe(0);
    expect((await app.inject({ url: '/api/runs?limit=0' })).statusCode).toBe(400);
    expect((await app.inject({ url: '/api/runs?offset=-1' })).statusCode).toBe(400);
    const detail = (await app.inject({ url: `/api/runs/${list.runs[0].id}` })).json();
    expect(detail.id).toBe(list.runs[0].id);
    expect(detail.assertion.passed).toBe(true);
    expect((await app.inject({ url: '/api/runs/missing' })).statusCode).toBe(404);
  });
  it('records execution errors separately from assertion failures', async () => {
    const saved = await app.inject({
      method: 'POST',
      url: '/api/tests',
      payload: {
        name: 'Invalid write',
        operation: 'counter.set',
        input: { value: -1 },
        assertion: { path: 'result.value', operator: 'equals', expected: 7 },
      },
    });
    const run = await app.inject({ method: 'POST', url: `/api/tests/${saved.json().id}/run` });
    expect(run.json<TestRun>().status).toBe('error');
    expect(run.json<TestRun>().execution.status).toBe('error');
  });
  it('rejects unsupported operations and invalid payloads', async () => {
    const invalid = await app.inject({
      method: 'POST',
      url: '/api/execute',
      payload: { operation: 'arbitrary.fetch', input: {} },
    });
    expect(invalid.statusCode).toBe(400);
    const unsafe = await app.inject({
      method: 'POST',
      url: '/api/execute',
      payload: { operation: 'counter.set', input: { value: 1.5 } },
    });
    expect(unsafe.statusCode).toBe(400);
  });
  it('retains history when resetting counter or deleting tests', async () => {
    await app.inject({ method: 'POST', url: '/api/tests/starter-counter/run' });
    await app.inject({ method: 'POST', url: '/api/reset' });
    await app.inject({ method: 'DELETE', url: '/api/tests/starter-counter' });
    const state = (await app.inject({ url: '/api/workspace' })).json<WorkspaceState>();
    expect(state.tests).toHaveLength(1);
    expect(state.runs).toHaveLength(1);
    expect(state.counter).toBe(7);
  });
  it('serializes concurrent writes and rejects unrelated browser origins', async () => {
    const body = { operation: 'counter.get', input: {} };
    await Promise.all(
      Array.from({ length: 8 }, () =>
        app.inject({ method: 'POST', url: '/api/execute', payload: body })
      )
    );
    expect(
      (await app.inject({ url: '/api/workspace' })).json<WorkspaceState>().executions
    ).toHaveLength(8);
    const response = await app.inject({
      method: 'POST',
      url: '/api/reset',
      headers: { origin: 'https://unrelated.example' },
    });
    expect(response.statusCode).toBe(403);
  });
});
