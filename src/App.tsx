import { Activity } from './components/Activity';
import { Console } from './components/Console';
import { Settings } from './components/Settings';
import { Contracts } from './components/Contracts';
import { sampleCounter } from '../shared/sample';
import { FailureSummary } from './components/FailureSummary';
import { ContractReader } from './components/ContractReader';
import { ScenarioEditor } from './components/ScenarioEditor';
import { ImportTest } from './components/ImportTest';
import { NetworkCheck } from './components/NetworkCheck';
import { useI18n, languageNames, locales, type Locale } from './i18n';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Braces,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  CircleX,
  Code2,
  Copy,
  Download,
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
  Terminal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Button } from './components/ui/button';
import { Dialog } from './components/ui/dialog';
import { InfoTip } from './components/ui/info';
import { api } from './api/client';
import { copyText, exportJson } from './lib/device';
import { cn } from './lib/utils';
import {
  networkForOperation,
  operations,
  type Assertion,
  type ContractMethod,
  type Execution,
  type Operation,
  type SavedContract,
  type SavedTest,
  type TestRun,
  type TransferDocument,
  type WorkspaceState,
} from '../shared/types';

const format = (value: unknown) => JSON.stringify(value, null, 2) ?? 'null';
function parseObject(text: string): Record<string, unknown> {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON. Check request parameters.');
  }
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
  const { t } = useI18n();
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
          ? t('Success')
          : t(status[0].toUpperCase() + status.slice(1))
        : t('Not run')}
    </span>
  );
}
const emptyState: WorkspaceState = {
  counter: 7,
  tests: [],
  executions: [],
  runs: [],
  contracts: [],
};

function readOperationGroups(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const parsed = JSON.parse(localStorage.getItem('me-workbench.operation-groups') ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

type Page = 'workbench' | 'advanced' | 'tests' | 'activity' | 'contracts' | 'settings';
type Route = { page: Page; runId?: string };

function parseRoute(): Route {
  if (typeof window === 'undefined') return { page: 'workbench' };
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [head, tail] = raw.split('/');
  if (head === 'tests') return { page: 'tests' };
  if (head === 'contracts') return { page: 'contracts' };
  if (head === 'advanced') return { page: 'advanced' };
  if (head === 'settings') return { page: 'settings' };
  if (head === 'activity') return { page: 'activity', ...(tail ? { runId: tail } : {}) };
  if (head === 'runs' && tail) return { page: 'activity', runId: tail };
  return { page: 'workbench' };
}

export default function App() {
  const { t, locale, setLocale } = useI18n();
  const clock = (value: string) =>
    new Date(value).toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  const [route, setRoute] = useState<Route>(() => parseRoute());
  const page = route.page;
  const navigate = useCallback((next: Route) => {
    const hash =
      next.page === 'workbench'
        ? '#/workbench'
        : next.page === 'advanced'
          ? '#/advanced'
          : next.page === 'settings'
            ? '#/settings'
            : next.page === 'tests'
          ? '#/tests'
          : next.page === 'contracts'
            ? '#/contracts'
            : next.runId
              ? `#/runs/${next.runId}`
              : '#/activity';
    if (window.location.hash !== hash) window.location.hash = hash;
    setRoute(next);
  }, []);
  const setPage = useCallback((next: Page) => navigate({ page: next }), [navigate]);
  useEffect(() => {
    const sync = () => setRoute(parseRoute());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);
  const [workspace, setWorkspace] = useState(emptyState);
  const [online, setOnline] = useState(false);
  const [operation, setOperation] = useState<Operation>('me.status');
  const [guided, setGuided] = useState(true);
  const [contractView, setContractView] = useState(false);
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
  const [selectedId, setSelectedId] = useState('');
  const [selectedContractId, setSelectedContractId] = useState('');
  const [signer, setSigner] = useState<{ configured: boolean; address?: string } | null>(null);
  const [sandboxEnabled, setSandboxEnabled] = useState(() => {
    try {
      return localStorage.getItem('me-workbench.sandbox') === '1';
    } catch {
      return false;
    }
  });
  const [name, setName] = useState('');
  const [path, setPath] = useState('result.value');
  const [operator, setOperator] = useState<Assertion['operator']>('equals');
  const [expected, setExpected] = useState('7');
  const [dialogError, setDialogError] = useState('');
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState('');
  const [mobileTestOpen, setMobileTestOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(readOperationGroups);
  const [importOpen, setImportOpen] = useState(false);
  const testDetailRef = useRef<HTMLElement>(null);
  const visibleTests = workspace.tests.filter(
    (test) => sandboxEnabled || test.operation.startsWith('me.')
  );
  const selected = visibleTests.find((test) => test.id === selectedId);
  useEffect(() => {
    if (page !== 'tests' || selected) return;
    const first = visibleTests[0];
    if (first) setSelectedId(first.id);
  }, [page, selected, visibleTests]);
  const selectedContract = workspace.contracts.find(
    (contract) => contract.id === selectedContractId
  );
  const latestRun = workspace.runs.find((run) => run.testId === selectedId);
  const meta = operations.find((op) => op.id === operation)!;
  const activityRun =
    page === 'activity'
      ? workspace.runs.find((item) => item.id === route.runId) ?? workspace.runs[0]
      : undefined;
  const activeOperation =
    page === 'tests'
      ? selected?.operation
      : page === 'activity'
        ? activityRun?.execution.operation ?? operation
        : page === 'workbench' || page === 'contracts'
          ? 'me.evm.read'
          : operation;
  const realMode = activeOperation?.startsWith('me.') ?? false;
  const evmMode = activeOperation === 'me.evm.read' || activeOperation === 'me.evm.write';
  const environmentName = evmMode
    ? t('ME EVM testnet')
    : realMode
      ? t('ME testnet')
      : t('Local simulator');
  const verifiedME = workspace.executions.find(
    (item) =>
      item.mode === 'me-testnet' &&
      item.status === 'success' &&
      item.networkId === networkForOperation(activeOperation ?? 'me.status')
  );

  const refresh = useCallback(async () => {
    const data = await api<WorkspaceState>('/workspace');
    setWorkspace(data);
    setOnline(true);
    return data;
  }, []);
  useEffect(() => {
    if (page === 'tests' && mobileTestOpen && window.matchMedia('(max-width: 640px)').matches) {
      testDetailRef.current?.focus({ preventScroll: true });
      testDetailRef.current?.scrollIntoView({ block: 'start' });
    }
  }, [page, mobileTestOpen, selectedId]);
  useEffect(() => {
    void api<{ configured: boolean; address?: string }>('/signer')
      .then(setSigner)
      .catch(() => setSigner(null));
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

  function changeSandbox(value: boolean) {
    setSandboxEnabled(value);
    try {
      localStorage.setItem('me-workbench.sandbox', value ? '1' : '0');
    } catch {
      // The toggle still works for this session.
    }
  }

  const operationGroups = [
    {
      id: 'me',
      label: t('ME network'),
      icon: <Database size={15} />,
      items: operations.filter((op) => op.id.startsWith('me.')),
    },
    {
      id: 'local',
      label: t('Local simulator'),
      icon: <FlaskConical size={15} />,
      items: operations.filter((op) => !op.id.startsWith('me.')),
    },
  ];
  const visibleGroups = operationGroups.filter(
    (group) => group.id !== 'local' || sandboxEnabled
  );
  const groupOpen = (id: string) => openGroups[id] !== false;
  function saveGroups(next: Record<string, boolean>) {
    setOpenGroups(next);
    try {
      localStorage.setItem('me-workbench.operation-groups', JSON.stringify(next));
    } catch {
      /* Keep the in-memory state when storage is restricted. */
    }
  }
  function toggleGroup(id: string) {
    saveGroups({ ...openGroups, [id]: !groupOpen(id) });
  }

  function chooseOperation(next: Operation) {
    if (next === 'me.evm.read') setSelectedContractId('');
    const group = next.startsWith('me.') ? 'me' : 'local';
    if (!groupOpen(group)) saveGroups({ ...openGroups, [group]: true });
    setGuided(false);
    setContractView(next === 'me.evm.read');
    setPage('advanced');
    setOperation(next);
    setInput(operations.find((op) => op.id === next)!.input);
    setExecution(null);
    setError('');
    setRequestTab('parameters');
    setTab('response');
  }
  function openContract(contract: SavedContract) {
    setSelectedContractId(contract.id);
    setGuided(false);
    setContractView(false);
    setPage('workbench');
    setError('');
  }

  async function loadSampleContract() {
    setError('');
    const existing = workspace.contracts.find(
      (contract) => contract.address.toLowerCase() === sampleCounter.address.toLowerCase()
    );
    if (existing) {
      setSelectedContractId(existing.id);
      return;
    }
    try {
      const saved = await api<SavedContract>('/contracts', 'POST', sampleCounter);
      await refresh();
      setSelectedContractId(saved.id);
      setToast(t('Sample contract added.'));
    } catch (e) {
      const data = await refresh().catch(() => null);
      const contract = data?.contracts.find(
        (item) => item.address.toLowerCase() === sampleCounter.address.toLowerCase()
      );
      if (contract) setSelectedContractId(contract.id);
      else setError((e as Error).message);
    }
  }

  async function quickSaveTest(execution: Execution) {
    await api(`/executions/${execution.id}/save-test`, 'POST', {});
    await refresh();
    setToast(t('Test saved.'));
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
        page === 'advanced' &&
        !modal &&
        !importOpen &&
        !guided &&
        !contractView
      ) {
        event.preventDefault();
        void executeRef.current();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [page, modal, importOpen, guided, contractView]);

  function openSave(source: Execution | null = execution) {
    if (!source) return;
    setName(`${operations.find((op) => op.id === source.operation)!.name} test`);
    const network = source.operation === 'network.status';
    setPath(network ? 'result.network' : 'result.value');
    setOperator('equals');
    const result = source.output.result as Record<string, unknown>;
    setExpected(format(network ? result.network : result.value));
    setDialogError('');
    setModal('save');
  }
  function parseExpected(value: string): unknown {
    try {
      return JSON.parse(value);
    } catch {
      throw new Error('Enter valid JSON for the expected value.');
    }
  }
  function assertion(): Assertion {
    return {
      path: path.trim(),
      operator,
      expected: operator === 'exists' ? null : parseExpected(expected),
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
  async function createEvmScenario() {
    if (busyRef.current || !workspace.contracts.length) return;
    busyRef.current = true;
    setBusy(true);
    setError('');
    try {
      const contract = workspace.contracts[0];
      const data = await api<{ methods: ContractMethod[] }>(
        `/contracts/${contract.id}/methods`
      );
      const method = data.methods.find((item) => item.kind === 'read') ?? data.methods[0];
      if (!method) throw new Error('This contract has no callable method.');
      const write = method.kind === 'write';
      const saved = await api<SavedTest>('/scenarios', 'POST', {
        name: t('New EVM scenario'),
        steps: [
          {
            id: `step_${crypto.randomUUID().slice(0, 8)}`,
            operation: write ? 'me.evm.write' : 'me.evm.read',
            input: {
              address: contract.address,
              abi: [method.abi],
              method: method.signature,
              args: method.inputs.map(() => ''),
              ...(write ? { confirm: true } : {}),
            },
            assertion: {
              path: 'result.value',
              operator: 'equals',
              expected: write ? 'success' : '',
            },
          },
        ],
      });
      await refresh();
      setSelectedId(saved.id);
      setPage('tests');
      setMobileTestOpen(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function createScenario(convert = false) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError('');
    try {
      const steps =
        convert && selected
          ? [
              {
                id: 'step1',
                operation: selected.operation,
                input: selected.input,
                assertion: selected.assertion,
              },
            ]
          : sandboxEnabled
            ? [
                {
                  id: 'step1',
                  operation: 'counter.set' as const,
                  input: { value: 7 },
                  assertion: { path: 'result.value', operator: 'equals' as const, expected: 7 },
                },
                {
                  id: 'step2',
                  operation: 'counter.get' as const,
                  input: {},
                  assertion: {
                    path: 'result.value',
                    operator: 'equals' as const,
                    expected: { $ref: 'step1.result.value' },
                  },
                },
              ]
            : [
                {
                  id: 'step1',
                  operation: 'me.status' as const,
                  input: {},
                  assertion: {
                    path: 'result.value',
                    operator: 'equals' as const,
                    expected: 'mechain_400-1',
                  },
                },
                {
                  id: 'step2',
                  operation: 'me.block' as const,
                  input: { height: { $ref: 'step1.result.height' } },
                  assertion: { path: 'result.value', operator: 'exists' as const, expected: null },
                },
              ];
      const saved = await api<SavedTest>(
        convert ? `/scenarios/${selected!.id}` : '/scenarios',
        convert ? 'PUT' : 'POST',
        { name: convert ? selected!.name : t('New scenario'), steps }
      );
      await refresh();
      setSelectedId(saved.id);
      setMobileTestOpen(true);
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
      setMobileTestOpen(false);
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
      await copyText(format(execution.output));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setToast('Clipboard access was denied by the browser.');
    }
  }
  async function exportTest() {
    if (!selected || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError('');
    try {
      const document = await api<TransferDocument>(`/tests/${selected.id}/export`);
      const destination = await exportJson(`me-workbench-${selected.id}.json`, document);
      setToast(
        destination === 'share'
          ? 'Test definition ready to save or share.'
          : 'Saved definition exported. Unsaved edits are not included.'
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  function showModal(next: typeof modal) {
    setDialogError('');
    setModal(next);
  }
  const activeExecutions = workspace.executions.filter((item) => item.operation === operation);
  const passedCount = visibleTests.filter(
    (test) => workspace.runs.find((run) => run.testId === test.id)?.status === 'passed'
  ).length;

  const assertionFields = (
    <>
      <label className="field">
        {' '}
        {t('Test name')}{' '}
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          placeholder={t('Name this test')}
        />
      </label>
      <div className="field-row">
        <label className="field">
          {' '}
          {t('Response path')}{' '}
          <input
            className="mono"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="result.value"
          />
        </label>
        <label className="field operator-field">
          {' '}
          {t('Condition')}{' '}
          <select
            value={operator}
            onChange={(e) => setOperator(e.target.value as Assertion['operator'])}
          >
            <option value="equals">{t('Equals')}</option>
            <option value="exists">{t('Exists')}</option>
            <option value="gte">{t('Greater than or equal')}</option>
          </select>
        </label>
      </div>
      {operator !== 'exists' && (
        <label className="field">
          {' '}
          {t('Expected value')}{' '}
          <input
            className="mono"
            placeholder="JSON"
            value={expected}
            onChange={(e) => setExpected(e.target.value)}
          />
        </label>
      )}
    </>
  );

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          // Keep the route hash intact; only move focus and scroll.
          event.preventDefault();
          const main = document.getElementById('main');
          main?.focus();
          main?.scrollIntoView({ block: 'start' });
        }}
      >
        {' '}
        {t('Skip to workspace')}{' '}
      </a>
      <aside className="sidebar">
        <div className="brand">
          <img src="/favicon.svg" alt="" />
          <div>
            ME Workbench<span>{t('Contract testing')}</span>
          </div>
        </div>
        <div className="workspace-switch">
          <span className="workspace-icon">
            <Layers2 size={17} />
          </span>
          <span>
            {' '}
            {t('Workspace')}
            <small>{environmentName}</small>
          </span>
        </div>
        <div className="nav-label">{t('Workspace')}</div>
        <nav aria-label={t('Workspace navigation')}>
          <button
            className={cn('nav-item', (page === 'workbench' || page === 'advanced') && 'active')}
            aria-current={
              page === 'workbench' || page === 'advanced' ? 'page' : undefined
            }
            onClick={() => {
              setPage('workbench');
              setError('');
            }}
          >
            <Terminal size={18} />
            <span>{t('Console')}</span>
            <kbd>01</kbd>
          </button>
          <button
            className={cn('nav-item', page === 'tests' && 'active')}
            aria-current={page === 'tests' ? 'page' : undefined}
            onClick={() => {
              setPage('tests');
              setMobileTestOpen(false);
              setError('');
              if (!selected) setSelectedId(visibleTests[0]?.id || '');
            }}
          >
            <FlaskConical size={18} />
            <span>{t('Tests')}</span>
            <span className="nav-count">{visibleTests.length}</span>
          </button>
          <button
            className={cn('nav-item', page === 'activity' && 'active')}
            aria-current={page === 'activity' ? 'page' : undefined}
            onClick={() => {
              setPage('activity');
              setError('');
            }}
          >
            <History size={18} />
            <span>{t('Activity')}</span>
            <span className="nav-count">{workspace.runs.length}</span>
          </button>
          <button
            className={cn('nav-item', page === 'contracts' && 'active')}
            aria-current={page === 'contracts' ? 'page' : undefined}
            onClick={() => {
              setPage('contracts');
              setError('');
            }}
          >
            <FileCode2 size={18} />
            <span>{t('Contracts')}</span>
            <span className="nav-count">{workspace.contracts.length}</span>
          </button>
        </nav>
        {page === 'advanced' && (
          <>
        <div className="collection-head">
          <span className="nav-label">{t('Operations')}</span>
          <span className="collection-count">{operations.length}</span>
        </div>
        {visibleGroups.map((group) => {
          const open = groupOpen(group.id);
          return (
            <div className="collection-group" key={group.id}>
              <button
                type="button"
                className={cn('collection-name', !open && 'collapsed')}
                aria-expanded={open}
                aria-controls={`operation-group-${group.id}`}
                title={
                  group.id === 'local'
                    ? t('Runs only in this workspace; never sends an ME transaction.')
                    : group.label
                }
                onClick={() => toggleGroup(group.id)}
              >
                {group.icon}
                <span>{group.label}</span>
                <span className="group-count">{group.items.length}</span>
                <ChevronDown size={13} className="group-chevron" />
              </button>
              {open && (
                <div className="collection-operations" id={`operation-group-${group.id}`}>
                  {group.items.map((op) => (
                    <button
                      key={op.id}
                      disabled={busy}
                      onClick={() => chooseOperation(op.id)}
                      className={cn(
                        'operation-nav',
                        page === 'advanced' && operation === op.id && 'selected'
                      )}
                    >
                      <span className={cn('operation-square', op.method === 'WRITE' && 'write')} />
                      <span>{op.id}</span>
                      {page === 'advanced' && operation === op.id && (
                        <span className="selection-dot" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
          </>
        )}
        <div className="sidebar-bottom">
          <button className="sidebar-guide" onClick={() => setPage('settings')}>
            <Settings2 size={14} /> {t('Settings')}
          </button>
          <button className="sidebar-guide" onClick={() => showModal('guide')}>
            <BookOpen size={14} /> {t('Guide')}
          </button>
          <button className="environment-button" onClick={() => setPage('settings')}>
            <span className="environment-icon">
              <Database size={17} />
            </span>
            <span>
              {environmentName}
              <small>
                {evmMode ? '400' : realMode ? 'mechain_400-1' : t('Local')}
              </small>
            </span>
            <Settings2 size={16} />
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <Layers2 size={16} />
            <span>{t('Workspace')}</span>
            <span className="slash">/</span>
            <strong>
              {page === 'workbench'
                ? t('Console')
                : page === 'advanced'
                  ? t('Advanced')
                : page === 'activity'
                  ? route.runId
                    ? t('Run report')
                    : t('Activity')
                  : page === 'contracts'
                    ? t('Contracts')
                    : page === 'settings'
                      ? t('Settings')
                      : t('Tests')}
            </strong>
          </div>
          <div className="top-actions">
            <label className="language-control">
              <span className="sr-only">{t('Language')}</span>
              <select
                aria-label={t('Language')}
                value={locale}
                onChange={(event) => setLocale(event.target.value as Locale)}
              >
                {locales.map((code) => (
                  <option key={code} value={code} lang={code}>
                    {languageNames[code]}
                  </option>
                ))}
              </select>
            </label>
            <span className={cn('service-indicator', online && 'online')}>
              <span />
              {online ? t('Local API ready') : t('API disconnected')}
            </span>
            <div className="top-divider" />
            <button onClick={() => showModal('guide')} className="guide-button">
              <BookOpen size={16} /> {t('Quick guide')}{' '}
            </button>
            <span className="avatar">ME</span>
          </div>
        </header>
        <main
          id="main"
          tabIndex={-1}
          className={cn('main-content', page === 'advanced' && guided && 'guided-content')}
        >
          <div className="page-heading">
            <div>
              <div className="eyebrow">{t('BUILD · INSPECT · VERIFY')}</div>
              <div className="title-row">
                <h1>
                  {page === 'workbench'
                    ? t('Console')
                    : page === 'advanced'
                      ? t('Advanced')
                    : page === 'activity'
                      ? route.runId
                        ? t('Run report')
                        : t('Activity')
                      : page === 'contracts'
                        ? t('Contracts')
                        : page === 'settings'
                          ? t('Settings')
                          : t('Tests')}
                </h1>
              </div>
            </div>
            {(page === 'workbench' || page === 'advanced') && (
              <div className="heading-actions">
                <Button variant="secondary" onClick={() => setPage('settings')}>
                  <Database size={15} />
                  <span>{environmentName}</span>
                  <ChevronDown size={14} />
                </Button>
                <InfoTip>
                  <p>
                    {evmMode
                      ? t(
                          'Queries and confirmed writes use ME EVM chain ID 400. The server signs with its test account.'
                        )
                      : realMode
                        ? t(
                            'Queries use official nodes and verify mechain_400-1. No wallet or transaction signing.'
                          )
                        : t(
                            'Operations run on a local simulator. No ME Network transactions are sent.'
                          )}
                  </p>
                </InfoTip>
              </div>
            )}
          </div>
          {error && (
            <div className="error-banner" role="alert">
              <CircleX size={17} />
              <span>{t(error)}</span>
              <button
                onClick={() => {
                  setError('');
                  if (!online) void refresh().catch((e) => setError(e.message));
                }}
                aria-label={t('Dismiss error or retry connection')}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {page === 'workbench' ? (
            <Console
              online={online}
              contracts={workspace.contracts}
              contract={selectedContract}
              onSelectContract={setSelectedContractId}
              onOpenContracts={() => setPage('contracts')}
              onLoadSample={loadSampleContract}
              onGuided={() => {
                setGuided(true);
                setPage('advanced');
              }}
              onUpdated={refresh}
              onQuickSave={quickSaveTest}
            />
          ) : page === 'advanced' ? (
            <>
              <div className="workspace-mode">
                <div className="transfer-actions">
                  <Button variant="secondary" onClick={() => setPage('workbench')}>
                    {t('Console')}
                  </Button>
                  {!contractView && (
                    <Button variant="secondary" onClick={() => chooseOperation('me.evm.read')}>
                      {t('Read a contract')}
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    onClick={() => {
                      if (guided) setGuided(false);
                      else {
                        chooseOperation('me.status');
                        setGuided(true);
                      }
                    }}
                  >
                    {guided ? t('JSON console') : t('Guided check')}
                  </Button>
                </div>
              </div>
              {guided ? (
                <NetworkCheck
                  online={online}
                  onUpdated={refresh}
                  onOpenTest={(id) => {
                    setSelectedId(id);
                    setPage('tests');
                    setMobileTestOpen(true);
                  }}
                />
              ) : contractView ? (
                <ContractReader
                  online={online}
                  onUpdated={refresh}
                  contracts={workspace.contracts}
                  contract={selectedContract}
                  onSelectContract={setSelectedContractId}
                  onSave={(value) => {
                    setExecution(value);
                    openSave(value);
                  }}
                  onScenarioCreated={(id) => {
                    setSelectedId(id);
                    setPage('tests');
                    setMobileTestOpen(true);
                    setToast(
                      t('Scenario created. Run it to verify the write and read-back.')
                    );
                  }}
                />
              ) : (
                <>
                  <label className="mobile-operation field">
                    {t('Operation')}
                    <select
                      value={operation}
                      disabled={busy}
                      onChange={(event) => chooseOperation(event.target.value as Operation)}
                    >
                      {operations.map((op) => (
                        <option key={op.id} value={op.id}>
                          {op.id} — {t(op.name)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="operation-header">
                    <div>
                      <span className={cn('method-tag', meta.method === 'WRITE' && 'write')}>
                        {meta.method}
                      </span>
                      <span className="operation-path">
                        {operation.startsWith('me.')
                          ? t('ME testnet')
                          : `demo.${operation.split('.')[0]}`}
                        <span>/</span>
                        <strong>{operation.split('.')[1]}</strong>
                      </span>
                    </div>
                    <span className="local-only">
                      <span /> {realMode ? t('Official RPC query') : t('Local execution')}
                    </span>
                  </div>
                  <div className="workbench-grid">
                    <section className="request-panel panel" aria-label={t('Request editor')}>
                      <div className="panel-heading">
                        <div>
                          <Code2 size={17} />
                          <h2>{t('Request')}</h2>
                        </div>
                        <span className="panel-meta">{t(meta.name)}</span>
                      </div>
                      <div className="panel-tabs" role="tablist" aria-label={t('Request view')}>
                        <button
                          role="tab"
                          aria-selected={requestTab === 'parameters'}
                          onClick={() => setRequestTab('parameters')}
                        >
                          {' '}
                          {t('Parameters')}
                          <span className="tiny-tag">JSON</span>
                        </button>
                        <button
                          role="tab"
                          aria-selected={requestTab === 'reference'}
                          onClick={() => setRequestTab('reference')}
                        >
                          {' '}
                          {t('Reference')}{' '}
                        </button>
                      </div>
                      {requestTab === 'parameters' ? (
                        <div className="editor-wrap">
                          <div className="editor-caption">
                            <label htmlFor="request-json">{t('Request body')}</label>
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
                              <Braces size={13} /> {t('Format JSON')}{' '}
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
                              aria-label={t('Request parameters JSON')}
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
                          <h3>{t(meta.name)}</h3>
                          <p>{t(meta.description)}</p>
                          <dl>
                            <dt>{t('Operation')}</dt>
                            <dd>{operation}</dd>
                            <dt>{t('Parameters')}</dt>
                            <dd>
                              {meta.method === 'WRITE'
                                ? t('value: non-negative safe integer')
                                : operation === 'me.block'
                                  ? t('height: positive integer string; omit for latest')
                                  : t('Empty JSON object {}')}
                            </dd>
                            <dt>{t('Response path')}</dt>
                            <dd>
                              {operation === 'network.status' ? 'result.network' : 'result.value'}
                            </dd>
                            <dt>{t('Execution')}</dt>
                            <dd>
                              {evmMode
                                ? t('Official ME EVM testnet')
                                : realMode
                                  ? t('ME testnet')
                                  : t('Local simulator only')}
                            </dd>
                          </dl>
                        </div>
                      )}
                      <div className="request-bottom">
                        <div>
                          <Button onClick={() => void execute()} disabled={busy || !online}>
                            {busy ? (
                              <LoaderCircle size={15} className="spin" />
                            ) : (
                              <Play size={15} fill="currentColor" />
                            )}{' '}
                            {t('Run operation')}
                            <kbd>⌘ ↵</kbd>
                          </Button>
                        </div>
                      </div>
                    </section>
                    <section className="response-panel panel" aria-label={t('Operation response')}>
                      <div className="panel-heading">
                        <div>
                          <Braces size={17} />
                          <h2>{t('Response')}</h2>
                        </div>
                        {execution ? (
                          <div className="response-meta">
                            <Status status={execution.status} />
                            <span>{execution.durationMs} ms</span>
                          </div>
                        ) : (
                          <span className="panel-meta">
                            {busy ? t('Executing…') : t('Waiting for a request')}
                          </span>
                        )}
                      </div>
                      <div
                        className="panel-tabs response-tabs"
                        role="tablist"
                        aria-label={t('Response view')}
                      >
                        <button
                          role="tab"
                          aria-selected={tab === 'response'}
                          onClick={() => setTab('response')}
                        >
                          {' '}
                          {t('Response')}
                          <span className="tiny-tag">JSON</span>
                        </button>
                        <button
                          role="tab"
                          aria-selected={tab === 'history'}
                          onClick={() => setTab('history')}
                        >
                          {' '}
                          {t('History')}
                          <span className="tab-count">{activeExecutions.length}</span>
                        </button>
                        <button
                          className="copy-button"
                          disabled={!execution}
                          onClick={() => void copyResponse()}
                          aria-label={t('Copy response')}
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
                                <h3>{t('No requests yet')}</h3>
                                <p>{t('Executed operations will appear here.')}</p>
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
                            <h3>{busy ? t('Running your operation') : t('Ready when you are')}</h3>
                            <div className="empty-shortcut">
                              <kbd>⌘</kbd>
                              <kbd>↵</kbd>
                              <span>{t('to run an operation')}</span>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="response-bottom">
                        {execution && (
                          <span>
                            <span className="small-indicator" />
                            {t('Completed at {time}', { time: clock(execution.createdAt) })}
                          </span>
                        )}
                        <Button
                          variant="secondary"
                          onClick={() => openSave()}
                          disabled={!execution || busy}
                        >
                          <Plus size={15} /> {t('Save as Test')}{' '}
                        </Button>
                      </div>
                    </section>
                  </div>
                  <div className="workspace-caption">
                    <span>
                      <FlaskConical size={14} />
                      {visibleTests.length}{' '}
                      {t(
                        visibleTests.length === 1
                          ? 'one saved test in this workspace'
                          : 'saved tests in this workspace'
                      )}{' '}
                    </span>
                    <button
                      onClick={() => {
                        setPage('tests');
                        if (!selected) setSelectedId(visibleTests[0]?.id || '');
                      }}
                    >
                      {' '}
                      {t('Open tests')} <ChevronRight size={14} />
                    </button>
                  </div>
                </>
              )}
            </>
          ) : page === 'settings' ? (
            <Settings
              locale={locale}
              onLocale={setLocale}
              signer={signer}
              sandbox={sandboxEnabled}
              onSandbox={changeSandbox}
              onAdvanced={() => setPage('advanced')}
            />
          ) : page === 'contracts' ? (
            <Contracts
              contracts={workspace.contracts}
              onUpdated={refresh}
              onOpen={openContract}
            />
          ) : page === 'activity' ? (
            <Activity
              online={online}
              tests={visibleTests.map((test) => ({ id: test.id, name: test.name }))}
              initialRunId={route.runId}
              onOpenRun={(id) => navigate({ page: 'activity', runId: id })}
              onBack={() => navigate({ page: 'activity' })}
            />
          ) : (
            <>
              <div className="tests-toolbar">
                <div className="transfer-actions">
                  <Button variant="secondary" disabled={busy} onClick={() => void createScenario()}>
                    {t('Create scenario')}
                  </Button>
                  {workspace.contracts.length > 0 && (
                    <Button
                      variant="secondary"
                      disabled={busy}
                      onClick={() => void createEvmScenario()}
                    >
                      {t('New EVM scenario')}
                    </Button>
                  )}
                  <Button variant="secondary" disabled={busy} onClick={() => setImportOpen(true)}>
                    <Upload size={15} /> {t('Import test')}
                  </Button>
                </div>
                <div className="tests-summary">
                  <strong>{visibleTests.length}</strong>{' '}
                  {t('Tests')}{' '}
                  <span className="summary-separator" />{' '}
                  <span className="green">
                    {passedCount} {t('passing')}
                  </span>
                </div>
                <label className="filter-input">
                  <span className="sr-only">{t('Filter tests')}</span>
                  <input
                    placeholder={t('Filter tests…')}
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  />
                </label>
              </div>
              <div className={cn('tests-grid', mobileTestOpen && selected && 'mobile-test-open')}>
                <section className="test-list panel" aria-label={t('Saved tests')}>
                  <div className="panel-heading">
                    <div>
                      <FlaskConical size={17} />
                      <h2>{t('Collection')}</h2>
                    </div>
                    <span className="panel-meta">{t('Saved operations')}</span>
                  </div>
                  {visibleTests
                    .filter((test) => test.name.toLowerCase().includes(filter.toLowerCase()))
                    .map((test) => {
                      const run = workspace.runs.find((item) => item.testId === test.id);
                      return (
                        <button
                          key={test.id}
                          disabled={busy}
                          onClick={() => {
                            setSelectedId(test.id);
                            setMobileTestOpen(true);
                          }}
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
                  {!visibleTests.length && (
                    <div className="empty-result">
                      <FlaskConical size={28} />
                      <h3>{t('Your first test starts in Console')}</h3>
                      <p>{t('Execute an operation, then select Save as Test.')}</p>
                      <Button variant="secondary" onClick={() => setPage('workbench')}>
                        {' '}
                        {t('Open console')}{' '}
                      </Button>
                    </div>
                  )}
                  {visibleTests.length > 0 &&
                    !visibleTests.some((test) =>
                      test.name.toLowerCase().includes(filter.toLowerCase())
                    ) && <div className="no-matches">{t('No tests match this filter.')}</div>}
                </section>
                <section
                  className="test-detail panel"
                  aria-label={t('Test editor')}
                  ref={testDetailRef}
                  tabIndex={-1}
                >
                  <button
                    className="mobile-tests-back"
                    disabled={busy}
                    onClick={() => setMobileTestOpen(false)}
                  >
                    <ChevronLeft size={16} /> {t('Saved tests')}
                  </button>
                  {selected ? (
                    <>
                      <div className="panel-heading">
                        <div>
                          <Settings2 size={17} />
                          <h2>{t('Test configuration')}</h2>
                        </div>
                        <div className="transfer-actions">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            onClick={() => void exportTest()}
                          >
                            <Download size={15} /> {t('Export saved test')}
                          </Button>
                          <button
                            className="icon-button danger"
                            onClick={() => showModal('delete')}
                            aria-label={t('Delete selected test')}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      {selected.steps ? (
                        <ScenarioEditor
                          key={selected.id}
                          test={selected}
                          run={latestRun}
                          contracts={workspace.contracts}
                          onUpdated={refresh}
                        />
                      ) : (
                        <>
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
                              <span className="local-only">
                                {selected.operation === 'me.evm.read'
                                  ? t('ME EVM testnet')
                                  : selected.operation.startsWith('me.')
                                    ? t('ME testnet')
                                    : t('Local simulator')}
                              </span>
                            </div>
                            <div className="card-title-row">
                              <span className="field-note">{t('Assertion')}</span>
                              <InfoTip>
                                {t('Assertions evaluate the actual response from each run.')}
                              </InfoTip>
                            </div>
                            {assertionFields}
                            <Button
                              variant="secondary"
                              disabled={busy}
                              onClick={() => void createScenario(true)}
                            >
                              {t('Convert to scenario')}
                            </Button>
                            {selected.operation === 'me.evm.write' && (
                              <div className="card-title-row">
                                <span className="step-tag">{t('On-chain')}</span>
                                <InfoTip>
                                  {t(
                                    'Running this test signs and broadcasts a new ME EVM transaction each time.'
                                  )}
                                </InfoTip>
                              </div>
                            )}
                            <div className="test-editor-actions">
                              <Button
                                variant="secondary"
                                onClick={() => void runOrSave(false)}
                                disabled={busy || !dirty}
                              >
                                <Check size={15} /> {t('Save changes')}{' '}
                              </Button>
                              <Button
                                onClick={() => void runOrSave(true)}
                                disabled={busy || !online}
                              >
                                {busy ? (
                                  <LoaderCircle size={15} className="spin" />
                                ) : (
                                  <Play size={15} fill="currentColor" />
                                )}
                                {dirty ? t('Save & run test') : t('Run test')}
                              </Button>
                            </div>
                          </div>
                          <div className="report-section">
                            <div className="report-heading">
                              <h3>{t('Latest result')}</h3>
                              {latestRun && <span>{clock(latestRun.createdAt)}</span>}
                            </div>
                            {latestRun ? (
                              <>
                                <div className={cn('run-result', latestRun.status)}>
                                  <Status status={latestRun.status} />
                                  <p>{t(latestRun.assertion.message)}</p>
                                </div>
                                <FailureSummary run={latestRun} />
                                <div className="comparison-grid">
                                  <div>
                                    <span>
                                      {' '}
                                      {t(
                                        latestRun.snapshot.assertion.operator === 'exists'
                                          ? 'Expected condition'
                                          : 'Expected value'
                                      )}
                                    </span>
                                    <code>
                                      {latestRun.snapshot.assertion.operator === 'exists'
                                        ? t('Path exists')
                                        : format(latestRun.snapshot.assertion.expected)}
                                    </code>
                                  </div>
                                  <div>
                                    <span>{t('Actual value')}</span>
                                    <code>{format(latestRun.assertion.actual)}</code>
                                  </div>
                                </div>
                                <div className="run-snapshot">
                                  {' '}
                                  {t('Recorded assertion:')}{' '}
                                  <code>{latestRun.snapshot.assertion.path}</code>
                                  {dirty && <span> {t('· Run again to test your changes.')}</span>}
                                </div>
                                <details className="raw-response">
                                  <summary>{t('Inspect execution response')}</summary>
                                  <JsonView value={latestRun.execution.output} />
                                </details>
                              </>
                            ) : (
                              <div className="no-run">
                                <CircleDashed size={22} />
                                <span>
                                  {' '}
                                  {t('No run recorded yet.')}{' '}
                                  <small>{t('Run this test to check its expectation.')}</small>
                                </span>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="empty-result">
                      <FlaskConical size={30} />
                      <h3>{t('Select a test')}</h3>
                    </div>
                  )}
                </section>
              </div>
            </>
          )}
        </main>
        <footer className="statusbar">
          <button onClick={() => setConsoleOpen(!consoleOpen)} aria-expanded={consoleOpen}>
            <Terminal size={14} /> {t('Execution log')}
            {consoleOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </button>

        </footer>
        {consoleOpen && (
          <div className="console-panel">
            <div className="console-heading">
              <span>{t('Local execution log')}</span>
              <button onClick={() => setConsoleOpen(false)} aria-label={t('Close execution log')}>
                <X size={16} />
              </button>
            </div>
            {workspace.executions.length ? (
              workspace.executions.slice(0, 8).map((item) => (
                <div className="console-line" key={item.id}>
                  <span>{clock(item.createdAt)}</span>
                  <span className={item.status === 'success' ? 'green' : 'red'}>
                    {t(item.status[0].toUpperCase() + item.status.slice(1))}
                  </span>
                  <code>{item.operation}</code>
                  <span>{item.durationMs}ms</span>
                  <span className="console-id">{item.id.slice(0, 8)}</span>
                </div>
              ))
            ) : (
              <p>{t('No executions.')}</p>
            )}
          </div>
        )}
      </div>
      <Dialog
        open={modal === 'save'}
        onOpenChange={(value) => {
          if (!value && !busy) setModal(null);
        }}
        title={t('Save as Test')}
        description={t('Saves this request.')}
      >
        <div className="dialog-fields">
          {assertionFields}
          {dialogError && (
            <p className="field-error" role="alert">
              {t(dialogError)}
            </p>
          )}
          <div className="dialog-actions">
            <Button variant="secondary" onClick={() => setModal(null)} disabled={busy}>
              {' '}
              {t('Cancel')}{' '}
            </Button>
            <Button onClick={() => void saveNew()} disabled={busy}>
              {busy ? <LoaderCircle size={15} className="spin" /> : <Plus size={15} />}
              {t('Save test')}{' '}
            </Button>
          </div>
        </div>
      </Dialog>
      <Dialog
        open={modal === 'environment'}
        onOpenChange={(value) => {
          if (!value && !busy) setModal(null);
        }}
        title={t('Development environment')}
        description={environmentName}
      >
        <div className="environment-details">
          <div>
            <span>{t('Network mode')}</span>
            <span className="demo-badge">{realMode ? t('TESTNET') : t('SIMULATED')}</span>
          </div>
          <div>
            <span>{t('Last successful ME query')}</span>
            <strong>{verifiedME ? clock(verifiedME.createdAt) : t('Not yet verified')}</strong>
          </div>
          {realMode && (
            <div>
              <span>{t('Expected chain ID')}</span>
              <code>{evmMode ? '400' : 'mechain_400-1'}</code>
            </div>
          )}
          {evmMode && (
            <div>
              <span>{t('Signing account')}</span>
              <code>{signer?.address ?? t('Not configured')}</code>
            </div>
          )}
          {!realMode && (
            <div>
              <span>{t('Current counter value')}</span>
              <code>{workspace.counter}</code>
            </div>
          )}
          {realMode && (
            <div>
              <span>{t('Official RPC')}</span>
              <code>{evmMode ? '118.175.0.249:8545' : 'beta-hub-26657.explorer-testnet.me'}</code>
            </div>
          )}
        </div>
        {dialogError && (
          <p className="field-error" role="alert">
            {t(dialogError)}
          </p>
        )}
        <div className="dialog-actions">
          {!realMode && (
            <Button variant="secondary" onClick={() => void resetCounter()} disabled={busy}>
              <RotateCcw size={15} /> {t('Reset demo counter')}{' '}
            </Button>
          )}
          <Button onClick={() => setModal(null)} disabled={busy}>
            {' '}
            {t('Done')}{' '}
          </Button>
        </div>
      </Dialog>
      <Dialog
        open={modal === 'guide'}
        onOpenChange={(value) => !value && setModal(null)}
        title={t('Your first repeatable test')}
        description={t('Verify a network response, save your expectation, and check it again.')}
      >
        <ol className="guide-steps">
          <li>
            <span>1</span>
            <div>
              <strong>{t('Check the network')}</strong>
              <p>{t('Ask the official node which network it serves. No wallet or JSON needed.')}</p>
            </div>
          </li>
          <li>
            <span>2</span>
            <div>
              <strong>{t('Save the check')}</strong>
              <p>
                {t(
                  'Once verified, name and save your check. The expected network ID is filled in for you.'
                )}
              </p>
            </div>
          </li>
          <li>
            <span>3</span>
            <div>
              <strong>{t('Run it again')}</strong>
              <p>
                {t(
                  'Each run asks the node again and checks that its network ID is still mechain_400-1.'
                )}
              </p>
            </div>
          </li>
        </ol>
        <div className="dialog-actions">
          <Button
            onClick={() => {
              setModal(null);
              chooseOperation('me.status');
              setGuided(true);
            }}
          >
            {t('Guided network check')}
          </Button>
        </div>
      </Dialog>
      <Dialog
        open={modal === 'delete'}
        onOpenChange={(value) => {
          if (!value && !busy) setModal(null);
        }}
        title={t('Delete this test?')}
        description={t('Delete confirmation', { name: selected?.name || t('This test') })}
      >
        {dialogError && (
          <p className="field-error" role="alert">
            {t(dialogError)}
          </p>
        )}
        <div className="dialog-actions">
          <Button variant="secondary" onClick={() => setModal(null)} disabled={busy}>
            {' '}
            {t('Keep test')}{' '}
          </Button>
          <Button variant="destructive" onClick={() => void deleteTest()} disabled={busy}>
            <Trash2 size={15} /> {t('Delete test')}{' '}
          </Button>
        </div>
      </Dialog>
      {importOpen && (
        <ImportTest
          onClose={() => setImportOpen(false)}
          onImported={async (saved) => {
            try {
              await refresh();
              setSelectedId(saved.id);
              setMobileTestOpen(true);
              setPage('tests');
              setToast('Test imported. Review it before running.');
            } catch (e) {
              setError((e as Error).message);
            }
          }}
        />
      )}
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
          <span>{t(toast)}</span>
          <button onClick={() => setToast('')} aria-label={t('Dismiss notification')}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
