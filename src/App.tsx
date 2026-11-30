import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Braces,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  CircleX,
  Code2,
  Copy,
  Database,
  FileCode2,
  FlaskConical,
  History,
  Layers2,
  LoaderCircle,
  Play,
  Plus,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Terminal,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { Button } from './components/ui/button';
import { Dialog } from './components/ui/dialog';
import { api } from './api/client';
import { cn } from './lib/utils';
import {
  operations,
  type Assertion,
  type Execution,
  type Operation,
  type SavedTest,
  type TestRun,
  type WorkspaceState,
} from '../shared/types';

const format = (value: unknown) => JSON.stringify(value, null, 2) ?? 'null';
const clock = (value: string) =>
  new Date(value).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
function parseObject(text: string): Record<string, unknown> {
  const value: unknown = JSON.parse(text);
  if (value === null || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Parameters must be a JSON object.');
  return value as Record<string, unknown>;
}
function JsonView({ value }: { value: unknown }) {
  const text = format(value);
  const tokens = text.split(
    /("(?:\\.|[^"\\])*"\s*:|"(?:\\.|[^"\\])*"|\b(?:true|false|null)\b|\b\d+\b)/g
  );
  return (
    <pre className="json-view">
      <code>
        {tokens.map((token, index) => (
          <span
            key={index}
            className={
              token.startsWith('"')
                ? token.trimEnd().endsWith(':')
                  ? 'json-key'
                  : 'json-string'
                : /^(true|false|null)$/.test(token)
                  ? 'json-bool'
                  : /^\d+$/.test(token)
                    ? 'json-number'
                    : ''
            }
          >
            {token}
          </span>
        ))}
      </code>
    </pre>
  );
}
function Status({ status }: { status?: string }) {
  const Icon =
    status === 'passed' || status === 'success'
      ? CircleCheck
      : status === 'failed' || status === 'error'
        ? CircleX
        : CircleDashed;
  return (
    <span className={cn('status', status)}>
      <Icon size={14} />
      {status
        ? status === 'success'
          ? 'Success'
          : status[0].toUpperCase() + status.slice(1)
        : 'Not run'}
    </span>
  );
}
const emptyState: WorkspaceState = { counter: 7, tests: [], executions: [], runs: [] };

export default function App() {
  const [page, setPage] = useState<'workbench' | 'tests'>('workbench');
  const [workspace, setWorkspace] = useState(emptyState);
  const [online, setOnline] = useState(false);
  const [operation, setOperation] = useState<Operation>('counter.get');
  const [input, setInput] = useState('{}');
  const [execution, setExecution] = useState<Execution | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState<'save' | 'environment' | 'guide' | 'delete' | null>(null);
  const [tab, setTab] = useState<'response' | 'history'>('response');
  const [requestTab, setRequestTab] = useState<'parameters' | 'reference'>('parameters');
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('starter-counter');
  const [name, setName] = useState('');
  const [path, setPath] = useState('result.value');
  const [operator, setOperator] = useState<Assertion['operator']>('equals');
  const [expected, setExpected] = useState('7');
  const [dialogError, setDialogError] = useState('');
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState('');
  const selected = workspace.tests.find((test) => test.id === selectedId);
  const latestRun = workspace.runs.find((run) => run.testId === selectedId);
  const meta = operations.find((op) => op.id === operation)!;

  const refresh = useCallback(async () => {
    const data = await api<WorkspaceState>('/workspace');
    setWorkspace(data);
    setOnline(true);
    return data;
  }, []);
  useEffect(() => {
    void refresh().catch((e) => {
      setError(e.message);
      setOnline(false);
    });
  }, [refresh]);
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timeout);
  }, [toast]);
  useEffect(() => {
    if (page !== 'tests' || !selected) return;
    setName(selected.name);
    setPath(selected.assertion.path);
    setOperator(selected.assertion.operator);
    setExpected(format(selected.assertion.expected));
    setError('');
  }, [page, selected]);

  function chooseOperation(next: Operation) {
    setPage('workbench');
    setOperation(next);
    setInput(operations.find((op) => op.id === next)!.input);
    setExecution(null);
    setError('');
    setRequestTab('parameters');
    setTab('response');
  }
  async function execute() {
    if (busyRef.current) return;
    setError('');
    let params;
    try {
      params = parseObject(input);
    } catch (e) {
      setError((e as Error).message);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setExecution(null);
    setTab('response');
    try {
      const result = await api<Execution>('/execute', 'POST', { operation, input: params });
      setExecution(result);
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  const executeRef = useRef(execute);
  executeRef.current = execute;
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key === 'Enter' &&
        page === 'workbench' &&
        !modal
      ) {
        event.preventDefault();
        void executeRef.current();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [page, modal]);

  function openSave() {
    if (!execution) return;
    setName(`${operations.find((op) => op.id === execution.operation)!.name} test`);
    const network = execution.operation === 'network.status';
    setPath(network ? 'result.network' : 'result.value');
    setOperator('equals');
    const result = execution.output.result as Record<string, unknown>;
    setExpected(format(network ? result.network : result.value));
    setDialogError('');
    setModal('save');
  }
  function assertion(): Assertion {
    return {
      path: path.trim(),
      operator,
      expected: operator === 'exists' ? null : JSON.parse(expected),
    };
  }
  async function saveNew() {
    if (busyRef.current || !execution) return;
    setDialogError('');
    try {
      if (!name.trim() || !path.trim()) throw new Error('Enter a test name and response path.');
      const body = {
        name,
        operation: execution.operation,
        input: execution.input,
        assertion: assertion(),
      };
      busyRef.current = true;
      setBusy(true);
      const saved = await api<SavedTest>('/tests', 'POST', body);
      await refresh();
      setSelectedId(saved.id);
      setModal(null);
      setToast('Test saved. Open Tests to edit or rerun it.');
    } catch (e) {
      setDialogError((e as Error).message);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  const dirty = Boolean(
    selected &&
    (name !== selected.name ||
      path !== selected.assertion.path ||
      operator !== selected.assertion.operator ||
      expected !== format(selected.assertion.expected))
  );
  async function runOrSave(run: boolean) {
    if (!selected || busyRef.current) return;
    setError('');
    try {
      if (!name.trim() || !path.trim()) throw new Error('Enter a test name and response path.');
      const nextAssertion = assertion();
      busyRef.current = true;
      setBusy(true);
      if (dirty)
        await api(`/tests/${selected.id}`, 'PUT', {
          name,
          operation: selected.operation,
          input: selected.input,
          assertion: nextAssertion,
        });
      if (run) {
        const result = await api<TestRun>(`/tests/${selected.id}/run`, 'POST');
        setToast(
          result.status === 'passed'
            ? 'Test passed. Your expectation matches the response.'
            : result.status === 'failed'
              ? 'Assertion failed. Inspect the expected and actual values.'
              : 'Execution failed. Check the error in the report.'
        );
      } else setToast('Test changes saved.');
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function deleteTest() {
    if (!selected || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setDialogError('');
    try {
      await api(`/tests/${selected.id}`, 'DELETE');
      const data = await refresh();
      setSelectedId(data.tests[0]?.id || '');
      setModal(null);
      setToast('Test deleted. Previous run records are retained.');
    } catch (e) {
      setDialogError((e as Error).message);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function resetCounter() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setDialogError('');
    try {
      await api('/reset', 'POST');
      await refresh();
      setExecution(null);
      setModal(null);
      setToast('Demo counter reset to 7. Saved tests and history are unchanged.');
    } catch (e) {
      setDialogError((e as Error).message);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function copyResponse() {
    if (!execution) return;
    try {
      await navigator.clipboard.writeText(format(execution.output));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setToast('Clipboard access was denied by the browser.');
    }
  }
  function showModal(next: typeof modal) {
    setDialogError('');
    setModal(next);
  }
  const activeExecutions = workspace.executions.filter((item) => item.operation === operation);
  const passedCount = workspace.tests.filter(
    (test) => workspace.runs.find((run) => run.testId === test.id)?.status === 'passed'
  ).length;

  const assertionFields = (
    <>
      <label className="field">
        Test name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          placeholder="Name this test"
        />
      </label>
      <div className="field-row">
        <label className="field">
          Response path
          <input
            className="mono"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="result.value"
          />
        </label>
        <label className="field operator-field">
          Condition
          <select
            value={operator}
            onChange={(e) => setOperator(e.target.value as Assertion['operator'])}
          >
            <option value="equals">Equals</option>
            <option value="exists">Exists</option>
          </select>
        </label>
      </div>
      {operator === 'equals' && (
        <label className="field">
          Expected value <span className="field-note">Valid JSON, e.g. 7 or "me-demo"</span>
          <input className="mono" value={expected} onChange={(e) => setExpected(e.target.value)} />
        </label>
      )}
    </>
  );

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to workspace
      </a>
      <aside className="sidebar">
        <div className="brand">
          <img src="/favicon.svg" alt="" />
          <div>
            ME Workbench<span>Developer workspace</span>
          </div>
          <span className="version">v0.1</span>
        </div>
        <div className="workspace-switch">
          <span className="workspace-icon">
            <Layers2 size={17} />
          </span>
          <span>
            Local workspace<small>Personal project</small>
          </span>
          <span className="local-label">LOCAL</span>
        </div>
        <div className="nav-label">Workspace</div>
        <nav aria-label="Workspace navigation">
          <button
            className={cn('nav-item', page === 'workbench' && 'active')}
            onClick={() => {
              setPage('workbench');
              setError('');
            }}
          >
            <Terminal size={18} />
            <span>Workbench</span>
            <kbd>01</kbd>
          </button>
          <button
            className={cn('nav-item', page === 'tests' && 'active')}
            onClick={() => {
              setPage('tests');
              setError('');
              if (!selected) setSelectedId(workspace.tests[0]?.id || '');
            }}
          >
            <FlaskConical size={18} />
            <span>Tests</span>
            <span className="nav-count">{workspace.tests.length}</span>
          </button>
        </nav>
        <div className="collection-head">
          <span className="nav-label">Demo collection</span>
          <span className="collection-count">3</span>
        </div>
        <div className="collection-name">
          <ChevronDown size={14} />
          <FileCode2 size={15} />
          <span>Counter application</span>
        </div>
        <div className="collection-operations">
          {operations.map((op) => (
            <button
              key={op.id}
              disabled={busy}
              onClick={() => chooseOperation(op.id)}
              className={cn(
                'operation-nav',
                page === 'workbench' && operation === op.id && 'selected'
              )}
            >
              <span className={cn('operation-square', op.method === 'WRITE' && 'write')} />
              <span>{op.id}</span>
              {page === 'workbench' && operation === op.id && <span className="selection-dot" />}
            </button>
          ))}
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <Code2 size={18} />
            <strong>From request to regression test.</strong>
            <p>Run an operation. Save what should happen. Check it again.</p>
            <button onClick={() => showModal('guide')}>
              Read the quick guide <BookOpen size={13} />
            </button>
          </div>
          <button className="environment-button" onClick={() => showModal('environment')}>
            <span className="environment-icon">
              <Database size={17} />
            </span>
            <span>
              Local simulator<small>No ME node connected</small>
            </span>
            <Settings2 size={16} />
          </button>
          <div className="sidebar-footer">
            <span>ME Workbench</span>
            <span>Phase 01</span>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <Layers2 size={16} />
            <span>Local workspace</span>
            <span className="slash">/</span>
            <strong>{page === 'workbench' ? 'Workbench' : 'Tests'}</strong>
          </div>
          <div className="top-actions">
            <span className={cn('service-indicator', online && 'online')}>
              <span />
              {online ? 'Local API ready' : 'API disconnected'}
            </span>
            <div className="top-divider" />
            <button onClick={() => showModal('guide')} className="guide-button">
              <BookOpen size={16} />
              Quick guide
            </button>
            <span className="avatar">ME</span>
          </div>
        </header>
        <main id="main" className="main-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">BUILD · INSPECT · VERIFY</div>
              <div className="title-row">
                <h1>{page === 'workbench' ? 'Workbench' : 'Tests'}</h1>
                <span className="phase-tag">Preview</span>
              </div>
              <p>
                {page === 'workbench'
                  ? 'A working request is the beginning of a reliable test.'
                  : 'Your expectations, saved. Run them again whenever things change.'}
              </p>
            </div>
            <Button variant="secondary" onClick={() => showModal('environment')}>
              <Database size={15} />
              <span>Local demo</span>
              <ChevronDown size={14} />
            </Button>
          </div>
          <div className="demo-notice">
            <ShieldCheck size={17} />
            <span>
              <strong>Demo environment.</strong> Operations run on a local simulator. No ME Network
              transactions are sent.
            </span>
            <span className="demo-badge">SIMULATED</span>
          </div>
          {error && (
            <div className="error-banner" role="alert">
              <CircleX size={17} />
              <span>{error}</span>
              <button
                onClick={() => {
                  setError('');
                  if (!online) void refresh().catch((e) => setError(e.message));
                }}
                aria-label="Dismiss error or retry connection"
              >
                <X size={16} />
              </button>
            </div>
          )}
          {page === 'workbench' ? (
            <>
              <div className="operation-header">
                <div>
                  <span className={cn('method-tag', meta.method === 'WRITE' && 'write')}>
                    {meta.method}
                  </span>
                  <span className="operation-path">
                    demo.{operation.split('.')[0]}
                    <span>/</span>
                    <strong>{operation.split('.')[1]}</strong>
                  </span>
                </div>
                <span className="local-only">
                  <span /> Local execution
                </span>
              </div>
              <div className="workbench-grid">
                <section className="request-panel panel" aria-label="Request editor">
                  <div className="panel-heading">
                    <div>
                      <Code2 size={17} />
                      <h2>Request</h2>
                    </div>
                    <span className="panel-meta">{meta.name}</span>
                  </div>
                  <div className="panel-tabs" role="tablist" aria-label="Request view">
                    <button
                      role="tab"
                      aria-selected={requestTab === 'parameters'}
                      onClick={() => setRequestTab('parameters')}
                    >
                      Parameters<span className="tiny-tag">JSON</span>
                    </button>
                    <button
                      role="tab"
                      aria-selected={requestTab === 'reference'}
                      onClick={() => setRequestTab('reference')}
                    >
                      Reference
                    </button>
                  </div>
                  {requestTab === 'parameters' ? (
                    <div className="editor-wrap">
                      <div className="editor-caption">
                        <label htmlFor="request-json">Request body</label>
                        <button
                          onClick={() => {
                            try {
                              setInput(format(parseObject(input)));
                              setError('');
                            } catch (e) {
                              setError((e as Error).message);
                            }
                          }}
                        >
                          <Braces size={13} />
                          Format JSON
                        </button>
                      </div>
                      <div className="code-editor">
                        <div className="line-numbers" aria-hidden="true">
                          {input.split('\n').map((_, i) => (
                            <div key={i}>{i + 1}</div>
                          ))}
                        </div>
                        <textarea
                          id="request-json"
                          aria-label="Request parameters JSON"
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          spellCheck={false}
                          disabled={busy}
                        />
                      </div>
                      <div className="editor-footer">
                        <span className="mono">application/json</span>
                        <span>UTF-8</span>
                      </div>
                    </div>
                  ) : (
                    <div className="reference">
                      <h3>{meta.name}</h3>
                      <p>{meta.description}</p>
                      <dl>
                        <dt>Operation</dt>
                        <dd>{operation}</dd>
                        <dt>Parameters</dt>
                        <dd>
                          {meta.method === 'WRITE'
                            ? 'value: non-negative safe integer'
                            : 'Empty JSON object {}'}
                        </dd>
                        <dt>Response path</dt>
                        <dd>
                          {operation === 'network.status' ? 'result.network' : 'result.value'}
                        </dd>
                        <dt>Execution</dt>
                        <dd>Local simulator only</dd>
                      </dl>
                    </div>
                  )}
                  <div className="request-bottom">
                    <div>
                      <span className="request-hint">
                        {meta.method === 'WRITE'
                          ? 'Writes local demo state only.'
                          : 'Read-only operation. No signature needed.'}
                      </span>
                      <Button onClick={() => void execute()} disabled={busy || !online}>
                        {busy ? (
                          <LoaderCircle size={15} className="spin" />
                        ) : (
                          <Play size={15} fill="currentColor" />
                        )}
                        Run operation<kbd>⌘ ↵</kbd>
                      </Button>
                    </div>
                  </div>
                </section>
                <section className="response-panel panel" aria-label="Operation response">
                  <div className="panel-heading">
                    <div>
                      <Braces size={17} />
                      <h2>Response</h2>
                    </div>
                    {execution ? (
                      <div className="response-meta">
                        <Status status={execution.status} />
                        <span>{execution.durationMs} ms</span>
                      </div>
                    ) : (
                      <span className="panel-meta">
                        {busy ? 'Executing…' : 'Waiting for a request'}
                      </span>
                    )}
                  </div>
                  <div
                    className="panel-tabs response-tabs"
                    role="tablist"
                    aria-label="Response view"
                  >
                    <button
                      role="tab"
                      aria-selected={tab === 'response'}
                      onClick={() => setTab('response')}
                    >
                      Response<span className="tiny-tag">JSON</span>
                    </button>
                    <button
                      role="tab"
                      aria-selected={tab === 'history'}
                      onClick={() => setTab('history')}
                    >
                      History<span className="tab-count">{activeExecutions.length}</span>
                    </button>
                    <button
                      className="copy-button"
                      disabled={!execution}
                      onClick={() => void copyResponse()}
                      aria-label="Copy response"
                    >
                      {copied ? <Check size={15} /> : <Copy size={15} />}
                    </button>
                  </div>
                  <div className="response-body">
                    {tab === 'history' ? (
                      <div className="history-list">
                        {activeExecutions.length ? (
                          activeExecutions.map((item) => (
                            <button
                              className="history-row"
                              key={item.id}
                              onClick={() => {
                                setExecution(item);
                                setTab('response');
                              }}
                            >
                              <History size={15} />
                              <span>
                                {item.operation}
                                <small>{clock(item.createdAt)}</small>
                              </span>
                              <Status status={item.status} />
                              <ChevronRight size={14} />
                            </button>
                          ))
                        ) : (
                          <div className="empty-result">
                            <History size={28} />
                            <h3>No requests yet</h3>
                            <p>Executed operations will appear here.</p>
                          </div>
                        )}
                      </div>
                    ) : execution ? (
                      <JsonView value={execution.output} />
                    ) : (
                      <div className="empty-result">
                        <div className="empty-icon">
                          <Braces size={31} />
                        </div>
                        <h3>{busy ? 'Running your operation' : 'Ready when you are'}</h3>
                        <p>
                          {busy
                            ? 'Waiting for the local API response.'
                            : 'Run an operation to inspect its response, then save it as a repeatable test.'}
                        </p>
                        <div className="empty-shortcut">
                          <kbd>⌘</kbd>
                          <kbd>↵</kbd>
                          <span>to run an operation</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="response-bottom">
                    <span>
                      <span className="small-indicator" />
                      {execution
                        ? `Completed at ${clock(execution.createdAt)}`
                        : 'Results stay on your machine'}
                    </span>
                    <Button variant="secondary" onClick={openSave} disabled={!execution || busy}>
                      <Plus size={15} />
                      Save as Test
                    </Button>
                  </div>
                </section>
              </div>
              <section className="workflow-strip" aria-label="Testing workflow">
                <div>
                  <span className="step-number">01</span>
                  <div>
                    <h3>Execute an operation</h3>
                    <p>Start with a query or a local write.</p>
                  </div>
                </div>
                <ChevronRight size={15} />
                <div>
                  <span className="step-number">02</span>
                  <div>
                    <h3>Save an expectation</h3>
                    <p>Choose a response field and its value.</p>
                  </div>
                </div>
                <ChevronRight size={15} />
                <div>
                  <span className="step-number">03</span>
                  <div>
                    <h3>Run it again</h3>
                    <p>See exactly what passed or changed.</p>
                  </div>
                </div>
              </section>
              <div className="workspace-caption">
                <span>
                  <FlaskConical size={14} />
                  {workspace.tests.length} saved tests in this workspace
                </span>
                <button
                  onClick={() => {
                    setPage('tests');
                    if (!selected) setSelectedId(workspace.tests[0]?.id || '');
                  }}
                >
                  Open tests
                  <ChevronRight size={14} />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="tests-toolbar">
                <div className="tests-summary">
                  <strong>{workspace.tests.length}</strong> saved tests
                  <span className="summary-separator" />{' '}
                  <span className="green">{passedCount} passing</span>
                  <span className="subtle">based on latest runs</span>
                </div>
                <label className="filter-input">
                  <span className="sr-only">Filter tests</span>
                  <input
                    placeholder="Filter tests…"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  />
                </label>
              </div>
              <div className="tests-grid">
                <section className="test-list panel" aria-label="Saved tests">
                  <div className="panel-heading">
                    <div>
                      <FlaskConical size={17} />
                      <h2>Collection</h2>
                    </div>
                    <span className="panel-meta">Local demo</span>
                  </div>
                  {workspace.tests
                    .filter((test) => test.name.toLowerCase().includes(filter.toLowerCase()))
                    .map((test) => {
                      const run = workspace.runs.find((item) => item.testId === test.id);
                      return (
                        <button
                          key={test.id}
                          disabled={busy}
                          onClick={() => setSelectedId(test.id)}
                          className={cn('test-row', selectedId === test.id && 'selected')}
                        >
                          <span className="test-file-icon">
                            <FileCode2 size={18} />
                          </span>
                          <span className="test-row-content">
                            <strong>{test.name}</strong>
                            <span className="mono">{test.operation}</span>
                            <Status status={run?.status} />
                          </span>
                          <ChevronRight size={15} />
                        </button>
                      );
                    })}
                  {!workspace.tests.length && (
                    <div className="empty-result">
                      <FlaskConical size={28} />
                      <h3>Your first test starts in Workbench</h3>
                      <p>Execute an operation, then select Save as Test.</p>
                      <Button variant="secondary" onClick={() => setPage('workbench')}>
                        Open workbench
                      </Button>
                    </div>
                  )}
                  {workspace.tests.length > 0 &&
                    !workspace.tests.some((test) =>
                      test.name.toLowerCase().includes(filter.toLowerCase())
                    ) && <div className="no-matches">No tests match this filter.</div>}
                  <div className="test-list-footer">
                    <Plus size={14} />
                    <span>Create tests from a Workbench response.</span>
                  </div>
                </section>
                <section className="test-detail panel" aria-label="Test editor">
                  {selected ? (
                    <>
                      <div className="panel-heading">
                        <div>
                          <Settings2 size={17} />
                          <h2>Test configuration</h2>
                        </div>
                        <button
                          className="icon-button danger"
                          onClick={() => showModal('delete')}
                          aria-label="Delete selected test"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="test-editor-fields">
                        <div className="test-operation">
                          <span
                            className={cn(
                              'method-tag',
                              selected.operation === 'counter.set' && 'write'
                            )}
                          >
                            {selected.operation === 'counter.set' ? 'WRITE' : 'QUERY'}
                          </span>
                          <code>{selected.operation}</code>
                          <span className="local-only">Local demo</span>
                        </div>
                        {assertionFields}
                        <div className="assertion-hint">
                          <ShieldCheck size={15} />
                          Assertions evaluate the actual response from each run.
                        </div>
                        <div className="test-editor-actions">
                          <Button
                            variant="secondary"
                            onClick={() => void runOrSave(false)}
                            disabled={busy || !dirty}
                          >
                            <Check size={15} />
                            Save changes
                          </Button>
                          <Button onClick={() => void runOrSave(true)} disabled={busy || !online}>
                            {busy ? (
                              <LoaderCircle size={15} className="spin" />
                            ) : (
                              <Play size={15} fill="currentColor" />
                            )}
                            {dirty ? 'Save & run test' : 'Run test'}
                          </Button>
                        </div>
                      </div>
                      <div className="report-section">
                        <div className="report-heading">
                          <h3>Latest result</h3>
                          {latestRun && <span>{clock(latestRun.createdAt)}</span>}
                        </div>
                        {latestRun ? (
                          <>
                            <div className={cn('run-result', latestRun.status)}>
                              <Status status={latestRun.status} />
                              <p>{latestRun.assertion.message}</p>
                            </div>
                            <div className="comparison-grid">
                              <div>
                                <span>
                                  Expected
                                  {latestRun.snapshot.assertion.operator === 'exists'
                                    ? ' condition'
                                    : ' value'}
                                </span>
                                <code>
                                  {latestRun.snapshot.assertion.operator === 'exists'
                                    ? 'Path exists'
                                    : format(latestRun.snapshot.assertion.expected)}
                                </code>
                              </div>
                              <div>
                                <span>Actual value</span>
                                <code>{format(latestRun.assertion.actual)}</code>
                              </div>
                            </div>
                            <div className="run-snapshot">
                              Recorded assertion: <code>{latestRun.snapshot.assertion.path}</code>
                              {dirty && <span> · Run again to test your changes.</span>}
                            </div>
                            <details className="raw-response">
                              <summary>Inspect execution response</summary>
                              <JsonView value={latestRun.execution.output} />
                            </details>
                          </>
                        ) : (
                          <div className="no-run">
                            <CircleDashed size={22} />
                            <span>
                              No run recorded yet.
                              <small>Run this test to check its expectation.</small>
                            </span>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="empty-result">
                      <FlaskConical size={30} />
                      <h3>Select a test</h3>
                      <p>Choose a saved test to edit its expectation and run it.</p>
                    </div>
                  )}
                </section>
              </div>
              <div className="tests-tip">
                <Zap size={16} />
                <span>
                  <strong>Try a regression.</strong> Set the counter to 8 in Workbench, then rerun
                  the starter counter test. Its expected value is 7.
                </span>
              </div>
            </>
          )}
        </main>
        <footer className="statusbar">
          <button onClick={() => setConsoleOpen(!consoleOpen)} aria-expanded={consoleOpen}>
            <Terminal size={14} />
            Execution log{consoleOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </button>
          <span className="statusbar-mode">
            <span />
            Demo adapter<span className="statusbar-separator">·</span>Local storage
          </span>
          <span className="statusbar-right">
            <ShieldCheck size={13} />
            No live transactions<span className="statusbar-separator">·</span>v0.1.0
          </span>
        </footer>
        {consoleOpen && (
          <div className="console-panel">
            <div className="console-heading">
              <span>Local execution log</span>
              <button onClick={() => setConsoleOpen(false)} aria-label="Close execution log">
                <X size={16} />
              </button>
            </div>
            {workspace.executions.length ? (
              workspace.executions.slice(0, 8).map((item) => (
                <div className="console-line" key={item.id}>
                  <span>{clock(item.createdAt)}</span>
                  <span className={item.status === 'success' ? 'green' : 'red'}>{item.status}</span>
                  <code>{item.operation}</code>
                  <span>{item.durationMs}ms</span>
                  <span className="console-id">{item.id.slice(0, 8)}</span>
                </div>
              ))
            ) : (
              <p>No operations executed. Run your first request in Workbench.</p>
            )}
          </div>
        )}
      </div>
      <Dialog
        open={modal === 'save'}
        onOpenChange={(value) => {
          if (!value && !busy) setModal(null);
        }}
        title="Save as Test"
        description="Keep this operation and define what a successful response should contain."
      >
        <div className="dialog-fields">
          {assertionFields}
          {dialogError && (
            <p className="field-error" role="alert">
              {dialogError}
            </p>
          )}
          <div className="dialog-actions">
            <Button variant="secondary" onClick={() => setModal(null)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={() => void saveNew()} disabled={busy}>
              {busy ? <LoaderCircle size={15} className="spin" /> : <Plus size={15} />}Save test
            </Button>
          </div>
        </div>
      </Dialog>
      <Dialog
        open={modal === 'environment'}
        onOpenChange={(value) => {
          if (!value && !busy) setModal(null);
        }}
        title="Development environment"
        description="Phase one uses a local simulator so you can try the full testing workflow."
      >
        <div className="environment-details">
          <div>
            <span>Adapter</span>
            <code>local-counter</code>
          </div>
          <div>
            <span>Network mode</span>
            <span className="demo-badge">SIMULATED</span>
          </div>
          <div>
            <span>Connected to ME Network</span>
            <strong>No</strong>
          </div>
          <div>
            <span>Current counter value</span>
            <code>{workspace.counter}</code>
          </div>
          <div>
            <span>Storage</span>
            <code>.data/workspace.json</code>
          </div>
        </div>
        <p className="environment-explainer">
          Changes persist on this machine. Resetting restores the counter to 7 without deleting
          tests or history.
        </p>
        {dialogError && (
          <p className="field-error" role="alert">
            {dialogError}
          </p>
        )}
        <div className="dialog-actions">
          <Button variant="secondary" onClick={() => void resetCounter()} disabled={busy}>
            <RotateCcw size={15} />
            Reset demo counter
          </Button>
          <Button onClick={() => setModal(null)} disabled={busy}>
            Done
          </Button>
        </div>
      </Dialog>
      <Dialog
        open={modal === 'guide'}
        onOpenChange={(value) => !value && setModal(null)}
        title="Your first repeatable test"
        description="A short walkthrough of the phase-one demo."
      >
        <ol className="guide-steps">
          <li>
            <span>1</span>
            <div>
              <strong>Read the counter</strong>
              <p>Select counter.get and run the operation. The initial demo value is 7.</p>
            </div>
          </li>
          <li>
            <span>2</span>
            <div>
              <strong>Save your expectation</strong>
              <p>Select Save as Test. Keep result.value equal to 7, then save.</p>
            </div>
          </li>
          <li>
            <span>3</span>
            <div>
              <strong>Change the state</strong>
              <p>Select counter.set, change value to 8, and run the operation.</p>
            </div>
          </li>
          <li>
            <span>4</span>
            <div>
              <strong>Catch the change</strong>
              <p>
                Open Tests and run the saved test. Compare expected 7 with actual 8. Reset the demo
                counter to make it pass again.
              </p>
            </div>
          </li>
        </ol>
        <div className="dialog-actions">
          <Button onClick={() => setModal(null)}>Start in workspace</Button>
        </div>
      </Dialog>
      <Dialog
        open={modal === 'delete'}
        onOpenChange={(value) => {
          if (!value && !busy) setModal(null);
        }}
        title="Delete this test?"
        description={`“${selected?.name || 'This test'}” will be removed. Previous execution records will be retained.`}
      >
        {dialogError && (
          <p className="field-error" role="alert">
            {dialogError}
          </p>
        )}
        <div className="dialog-actions">
          <Button variant="secondary" onClick={() => setModal(null)} disabled={busy}>
            Keep test
          </Button>
          <Button variant="destructive" onClick={() => void deleteTest()} disabled={busy}>
            <Trash2 size={15} />
            Delete test
          </Button>
        </div>
      </Dialog>
      {toast && (
        <div
          className={cn(
            'toast',
            /^(Assertion failed|Execution failed|Clipboard access)/.test(toast) && 'toast-warning'
          )}
          role="status"
        >
          {/^(Assertion failed|Execution failed|Clipboard access)/.test(toast) ? (
            <CircleX size={17} />
          ) : (
            <CheckCheck size={17} />
          )}
          <span>{toast}</span>
          <button onClick={() => setToast('')} aria-label="Dismiss notification">
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
