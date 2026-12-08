import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import type { WorkspaceState } from '../../shared/types.js';

export const initialState = (): WorkspaceState => ({
  counter: 7,
  tests: [
    {
      id: 'starter-counter',
      name: 'Counter returns the expected value',
      operation: 'counter.get',
      input: {},
      assertion: { path: 'result.value', operator: 'equals', expected: 7 },
      createdAt: new Date().toISOString(),
    },
    {
      id: 'starter-network',
      name: 'Demo environment is identifiable',
      operation: 'network.status',
      input: {},
      assertion: { path: 'result.network', operator: 'equals', expected: 'me-demo' },
      createdAt: new Date().toISOString(),
    },
  ],
  executions: [],
  runs: [],
  contracts: [],
});

export class FileStore {
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private file = resolve('.data/workspace.json')) {}
  async read(): Promise<WorkspaceState> {
    try {
      const state = JSON.parse(await readFile(this.file, 'utf8')) as WorkspaceState;
      return { ...state, contracts: Array.isArray(state.contracts) ? state.contracts : [] };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return initialState();
      throw error;
    }
  }
  async update<T>(fn: (state: WorkspaceState) => T): Promise<T> {
    const task = this.queue.then(async () => {
      const state = await this.read();
      const result = fn(state);
      state.executions = state.executions.slice(0, 100);
      state.runs = state.runs.slice(0, 100);
      await mkdir(dirname(this.file), { recursive: true });
      await writeFile(`${this.file}.tmp`, JSON.stringify(state, null, 2), { mode: 0o600 });
      await rename(`${this.file}.tmp`, this.file);
      return result;
    });
    this.queue = task.catch(() => undefined);
    return task;
  }
}
