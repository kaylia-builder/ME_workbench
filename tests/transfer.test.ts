import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server/app';
import { FileStore } from '../server/storage/store';
import { parseTransfer } from '../server/transfer';

function document() {
  return {
    format: 'me-workbench-test',
    version: 1,
    test: {
      kind: 'scenario',
      name: 'Portable write and read',
      networkId: 'local-demo',
      steps: [
        {
          id: 'write',
          operation: 'counter.set',
          input: { value: 11 },
          assertion: { path: 'result.value', operator: 'equals', expected: 11 },
        },
        {
          id: 'read',
          operation: 'counter.get',
          input: {},
          assertion: {
            path: 'result.value',
            operator: 'equals',
            expected: { $ref: 'write.result.value' },
          },
        },
      ],
    },
  };
}

describe('portable test definitions', () => {
  let directory: string;
  let app: ReturnType<typeof createApp>;
  let file: string;
  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'me-transfer-'));
    file = join(directory, 'state.json');
    const store = new FileStore(file);
    await store.update(() => undefined);
    app = createApp(store);
  });
  afterEach(async () => {
    await app.close();
    await rm(directory, { recursive: true, force: true });
  });
  it('previews without writes, imports new copies, roundtrips runnable references and survives restart', async () => {
    const before = (await app.inject({ url: '/api/workspace' })).json();
    const source = document();
    const preview = await app.inject({
      method: 'POST',
      url: '/api/tests/import/preview',
      payload: source,
    });
    expect(preview.statusCode).toBe(200);
    expect((await app.inject({ url: '/api/workspace' })).json()).toEqual(before);
    const first = await app.inject({
      method: 'POST',
      url: '/api/tests/import',
      payload: preview.json(),
    });
    expect(first.statusCode).toBe(201);
    const id = first.json().id;
    const state = (await app.inject({ url: '/api/workspace' })).json();
    expect(state.counter).toBe(7);
    expect(state.runs).toHaveLength(0);
    expect(state.executions).toHaveLength(0);
    const exported = await app.inject({ url: `/api/tests/${id}/export` });
    expect(exported.json()).toEqual(source);
    expect(exported.body).not.toContain('createdAt');
    expect(exported.body).not.toContain('executions');
    const second = await app.inject({
      method: 'POST',
      url: '/api/tests/import',
      payload: exported.json(),
    });
    expect(second.json().id).not.toBe(id);
    const result = await app.inject({ method: 'POST', url: `/api/tests/${second.json().id}/run` });
    expect(result.json().status).toBe('passed');
    expect(result.json().steps[1].resolvedAssertion.expected).toBe(11);
    await app.close();
    app = createApp(new FileStore(file));
    const restored = (await app.inject({ url: '/api/workspace' })).json();
    expect(
      restored.tests.filter((test: { name: string }) => test.name === source.test.name)
    ).toHaveLength(2);
    expect(restored.counter).toBe(11);
  });
  it('exports legacy single tests without converting their type or copying run history', async () => {
    await app.inject({ method: 'POST', url: '/api/tests/starter-counter/run' });
    const exported = (await app.inject({ url: '/api/tests/starter-counter/export' })).json();
    expect(exported.test.kind).toBe('single');
    expect(exported.test.networkId).toBe('local-demo');
    const imported = await app.inject({
      method: 'POST',
      url: '/api/tests/import',
      payload: exported,
    });
    expect(imported.statusCode).toBe(201);
    expect(imported.json().steps).toBeUndefined();
    expect(
      (await app.inject({ method: 'POST', url: `/api/tests/${imported.json().id}/run` })).json()
        .status
    ).toBe('passed');
    expect((await app.inject({ url: '/api/tests/missing/export' })).statusCode).toBe(404);
  });
  it('rejects invalid documents atomically, including direct imports that bypass preview', async () => {
    const source = document();
    const bad = [
      { ...source, version: 99 },
      { ...source, runs: [] },
      { ...source, test: { ...source.test, networkId: 'mechain_400-1' } },
      {
        ...source,
        test: {
          ...source.test,
          steps: [{ ...source.test.steps[0], input: { private_key: 'secret' } }],
        },
      },
      {
        ...source,
        test: {
          ...source.test,
          steps: [{ ...source.test.steps[0], input: { value: { $ref: 'read.result.value' } } }],
        },
      },
      {
        ...source,
        test: { ...source.test, steps: [{ ...source.test.steps[0], operation: 'shell.exec' }] },
      },
      {
        ...source,
        test: {
          ...source.test,
          steps: [
            { ...source.test.steps[0], input: { value: 3, url: 'https://arbitrary.example' } },
          ],
        },
      },
      {
        ...source,
        test: {
          ...source.test,
          steps: [
            { ...source.test.steps[0], assertion: { path: 'result.value', operator: 'equals' } },
          ],
        },
      },
    ];
    for (const payload of bad) {
      for (const url of ['/api/tests/import/preview', '/api/tests/import']) {
        expect((await app.inject({ method: 'POST', url, payload })).statusCode).toBe(400);
      }
    }
    const state = (await app.inject({ url: '/api/workspace' })).json();
    expect(state.tests).toHaveLength(2);
    expect(state.executions).toHaveLength(0);
    expect(state.counter).toBe(7);
  });
  it('preserves integer strings, rejects unsafe numbers, credentials, deep and oversized content', () => {
    const source = document();
    const withExpected = (expected: unknown) => ({
      ...source,
      test: {
        ...source.test,
        steps: [
          {
            ...source.test.steps[0],
            assertion: { path: 'result.value', operator: 'equals', expected },
          },
        ],
      },
    });
    expect(
      parseTransfer(withExpected('900719925474099312345')).test.steps[0].assertion.expected
    ).toBe('900719925474099312345');
    expect(() => parseTransfer(withExpected(9007199254740992))).toThrow('strings');
    expect(() => parseTransfer(withExpected({ api_key: 'secret' }))).toThrow('Credential');
    expect(() =>
      parseTransfer(withExpected(JSON.parse('{"__proto__":{"polluted":true}}')))
    ).toThrow('unsafe');
    let deep: unknown = null;
    for (let i = 0; i < 25; i++) deep = { nested: deep };
    expect(() => parseTransfer(withExpected(deep))).toThrow('deeply');
    expect(() => parseTransfer(withExpected('x'.repeat(65536)))).toThrow('64 KB');
  });
  it('keeps ME network binding without requiring a live node during import', async () => {
    const source = document();
    const response = await app.inject({
      method: 'POST',
      url: '/api/tests/import',
      payload: {
        ...source,
        test: {
          ...source.test,
          kind: 'single',
          networkId: 'mechain_400-1',
          steps: [
            {
              id: 'network',
              operation: 'me.status',
              input: {},
              assertion: { path: 'result.value', operator: 'equals', expected: 'mechain_400-1' },
            },
          ],
        },
      },
    });
    expect(response.statusCode).toBe(201);
    expect(response.json().networkId).toBe('mechain_400-1');
    const state = (await app.inject({ url: '/api/workspace' })).json();
    expect(state.executions).toHaveLength(0);
  });
});
