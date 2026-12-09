import { useEffect, useState } from 'react';
import type { FunctionFragment } from 'ethers';
import {
  ERC20_READ_ABI,
  contractInput,
  contractWriteInput,
  readFunctions,
  writeFunctions,
} from '../../shared/contracts';
import type { Execution, SavedContract, TransactionStatus } from '../../shared/types';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';
import { TransactionCheck } from './TransactionCheck';
import { InfoTip } from './ui/info';

function TransactionDetails({ transaction }: { transaction: Record<string, unknown> }) {
  const { t } = useI18n();
  return (
    <dl className="transaction-details">
      <div>
        <dt>{t('Transaction hash')}</dt>
        <dd>
          <code>{String(transaction.hash ?? '—')}</code>
        </dd>
      </div>
      <div>
        <dt>{t('Block')}</dt>
        <dd>
          <code>{String(transaction.blockNumber ?? '—')}</code>
        </dd>
      </div>
      <div>
        <dt>{t('Gas used')}</dt>
        <dd>
          <code>{String(transaction.gasUsed ?? '—')}</code>
        </dd>
      </div>
    </dl>
  );
}

type Signer = { configured: boolean; address?: string; networkId?: string };
type Mode = 'read' | 'write';

export function ContractReader({
  online,
  onUpdated,
  onSave,
  onScenarioCreated,
  contracts = [],
  contract,
  onSelectContract,
  savedOnly = false,
  onQuickSave,
}: {
  online: boolean;
  onUpdated: () => Promise<unknown>;
  onSave: (value: Execution) => void;
  onScenarioCreated: (id: string) => void;
  contracts?: SavedContract[];
  contract?: SavedContract;
  onSelectContract?: (id: string) => void;
  savedOnly?: boolean;
  onQuickSave?: (execution: Execution) => Promise<unknown>;
}) {
  const { t } = useI18n();
  const [abiText, setAbiText] = useState('');
  const [mode, setMode] = useState<Mode>('read');
  const [reads, setReads] = useState<FunctionFragment[]>([]);
  const [writes, setWrites] = useState<FunctionFragment[]>([]);
  const [functions, setFunctions] = useState<FunctionFragment[]>([]);
  const [signature, setSignature] = useState('');
  const [address, setAddress] = useState('');
  const [height, setHeight] = useState('');
  const [args, setArgs] = useState<string[]>([]);
  const [result, setResult] = useState<Execution | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [signer, setSigner] = useState<Signer | null>(null);
  const [pending, setPending] = useState<Record<string, unknown> | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [scenarioOpen, setScenarioOpen] = useState(false);
  const [scenarioName, setScenarioName] = useState('');
  const [scenarioError, setScenarioError] = useState('');
  const [creating, setCreating] = useState(false);
  const fn = functions.find((item) => item.format('sighash') === signature);
  const readFn = reads.find((item) => item.inputs.length === 0);

  useEffect(() => {
    void api<Signer>('/signer')
      .then(setSigner)
      .catch(() => setSigner(null));
  }, []);

  useEffect(() => {
    if (!contract) {
      setAbiText('');
      setAddress('');
      setFunctions([]);
      setReads([]);
      setWrites([]);
      setSignature('');
      setResult(null);
      setError('');
      return;
    }
    const text = JSON.stringify(contract.abi, null, 2);
    setAbiText(text);
    setAddress(contract.address);
    setResult(null);
    setError('');
    load(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract?.id]);

  function choose(item: FunctionFragment) {
    setSignature(item.format('sighash'));
    setArgs(item.inputs.map((param) => (param.type === 'bool' ? 'false' : '')));
    setResult(null);
  }
  function applyMode(next: Mode, nextReads = reads, nextWrites = writes) {
    const list = next === 'write' ? nextWrites : nextReads;
    setMode(next);
    setFunctions(list);
    if (list[0]) choose(list[0]);
    else setSignature('');
  }
  function load(text = abiText) {
    setError('');
    setResult(null);
    setFunctions([]);
    try {
      let value: unknown;
      try {
        value = JSON.parse(text);
      } catch {
        throw new Error('Invalid ABI JSON.');
      }
      let nextReads: FunctionFragment[] = [];
      let nextWrites: FunctionFragment[] = [];
      try {
        nextReads = readFunctions(value);
      } catch {
        /* A write-only ABI is valid here. */
      }
      try {
        nextWrites = writeFunctions(value);
      } catch {
        /* A read-only ABI is valid here. */
      }
      if (!nextReads.length && !nextWrites.length)
        throw new Error('ABI must contain a callable function.');
      setReads(nextReads);
      setWrites(nextWrites);
      const nextMode: Mode =
        mode === 'write' && nextWrites.length
          ? 'write'
          : nextReads.length
            ? 'read'
            : 'write';
      applyMode(nextMode, nextReads, nextWrites);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function argumentValues() {
    if (!fn) throw new Error('Select a contract method.');
    return fn.inputs.map((param, index) => {
      if (param.baseType === 'array' || param.baseType === 'tuple') {
        try {
          return JSON.parse(args[index]);
        } catch {
          throw new Error('Array and tuple arguments must be valid JSON.');
        }
      }
      if (param.type === 'bool') return args[index] === 'true';
      return param.type === 'string' ? args[index] : args[index].trim();
    });
  }

  async function query() {
    if (busy || !fn) return;
    setBusy(true);
    setResult(null);
    setError('');
    try {
      const values = argumentValues();
      if (savedOnly && contract) {
        setResult(
          await api<Execution>(`/contracts/${contract.id}/call`, 'POST', {
            method: signature,
            args: values,
          })
        );
      } else {
        const input = {
          address: address.trim(),
          abi: [JSON.parse(fn.format('json'))],
          method: signature,
          args: values,
          ...(height.trim() ? { blockHeight: height.trim() } : {}),
        };
        contractInput(input);
        setResult(await api<Execution>('/execute', 'POST', { operation: 'me.evm.read', input }));
      }
      await onUpdated().catch(() => undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function prepareWrite() {
    if (busy || !fn) return;
    setError('');
    try {
      if (!signer?.configured) throw new Error('No signing account is configured on the server.');
      const values = argumentValues();
      if (savedOnly && contract) {
        setPending({ contractId: contract.id, method: signature, args: values });
        setConfirmOpen(true);
        return;
      }
      const input = {
        address: address.trim(),
        abi: [JSON.parse(fn.format('json'))],
        method: signature,
        args: values,
        confirm: true,
      };
      contractWriteInput(input);
      setPending(input);
      setConfirmOpen(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function write() {
    if (busy || !pending) return;
    setBusy(true);
    setConfirmOpen(false);
    setResult(null);
    setError('');
    try {
      const savedPending = pending as { contractId?: string; method?: string; args?: unknown[] };
      setResult(
        savedPending.contractId
          ? await api<Execution>(`/contracts/${savedPending.contractId}/write`, 'POST', {
              method: savedPending.method,
              args: savedPending.args,
              confirm: true,
            })
          : await api<Execution>('/execute', 'POST', {
              operation: 'me.evm.write',
              input: pending,
            })
      );
      await onUpdated().catch(() => undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      setPending(null);
    }
  }

  async function saveResult() {
    if (!result || saving) return;
    if (!onQuickSave) {
      onSave(result);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onQuickSave(result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function openScenario() {
    if (!fn || !readFn || !result) return;
    setScenarioName(`${fn.name} → ${readFn.name}`);
    setScenarioError('');
    setScenarioOpen(true);
  }

  async function createScenario() {
    if (creating || !result || !readFn || !fn) return;
    setCreating(true);
    setScenarioError('');
    try {
      const name = scenarioName.trim();
      if (!name) throw new Error('Enter a scenario name.');
      const writeInput = result.input;
      const readInput = {
        address: String(writeInput.address ?? address.trim()),
        abi: [JSON.parse(readFn.format('json'))],
        method: readFn.format('sighash'),
        args: [],
      };
      const read = await api<Execution>('/execute', 'POST', {
        operation: 'me.evm.read',
        input: readInput,
      });
      const expected = (read.output.result as Record<string, unknown>).value;
      if (expected === undefined) throw new Error('The read method returned no value.');
      const saved = await api<{ id: string }>('/scenarios', 'POST', {
        name,
        steps: [
          {
            id: 'write',
            operation: 'me.evm.write',
            input: writeInput,
            assertion: { path: 'result.value', operator: 'equals', expected: 'success' },
          },
          {
            id: 'read',
            operation: 'me.evm.read',
            input: readInput,
            assertion: { path: 'result.value', operator: 'equals', expected },
          },
        ],
      });
      await onUpdated().catch(() => undefined);
      setScenarioOpen(false);
      onScenarioCreated(saved.id);
    } catch (e) {
      setScenarioError((e as Error).message);
    } finally {
      setCreating(false);
    }
  }

  function applyReceipt(tx: TransactionStatus) {
    setResult((prev) => {
      if (!prev) return prev;
      const previousResult = (prev.output.result as Record<string, unknown> | undefined) ?? {};
      const previousTransaction =
        (prev.output.transaction as Record<string, unknown> | undefined) ?? {};
      const receipt = {
        ...(tx.blockNumber ? { blockNumber: tx.blockNumber } : {}),
        ...(tx.blockHash ? { blockHash: tx.blockHash } : {}),
        ...(tx.gasUsed ? { gasUsed: tx.gasUsed } : {}),
      };
      return {
        ...prev,
        status: tx.status === 'success' ? 'success' : 'error',
        error:
          tx.status === 'failed' ? 'The transaction was mined but reverted.' : prev.error,
        output: {
          ...prev.output,
          result: { ...previousResult, value: tx.status, ...receipt },
          transaction: { ...previousTransaction, status: tx.status, ...receipt },
        },
      };
    });
    void onUpdated().catch(() => undefined);
  }
  const transaction =
    result?.output.transaction && typeof result.output.transaction === 'object'
      ? (result.output.transaction as Record<string, unknown>)
      : null;
  const writer = mode === 'write';
  return (
    <section
      className="contract-reader panel"
      aria-label={writer ? t('Write to a deployed contract') : t('Contract query')}
    >
      <div className="card-title-row">
        <h2>{writer ? t('Write contract') : t('Contract')}</h2>
        <InfoTip>
          <p>
            {t(
              'Only view and pure methods are listed for reads. Writes use nonpayable or payable methods and are signed by the server test account.'
            )}
          </p>
          <p>{t('An ABI alone does not deploy a contract.')}</p>
        </InfoTip>
      </div>
      <fieldset className="transfer-fields" disabled={busy}>
        {contracts.length > 0 && (
          <label className="field">
            {t('Saved contract')}
            <select
              value={contract?.id ?? ''}
              onChange={(event) => {
                const id = event.target.value;
                onSelectContract?.(id);
                if (!id) {
                  setAbiText('');
                  setAddress('');
                  setFunctions([]);
                  setReads([]);
                  setWrites([]);
                  setResult(null);
                  setError('');
                }
              }}
            >
              {!savedOnly && <option value="">{t('Paste ABI')}</option>}
              {contracts.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name} · {item.address.slice(0, 6)}…{item.address.slice(-4)}
                </option>
              ))}
            </select>
          </label>
        )}
        {!contract && !savedOnly && (
          <>
        <label className="field">
          {t('ABI file')}
          <input
            type="file"
            accept=".json,application/json"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (!file) return;
              setError('');
              setResult(null);
              setFunctions([]);
              setBusy(true);
              try {
                if (file.size > 64 * 1024) throw new Error('ABI file must be 64 KB or smaller.');
                const text = await file.text();
                setAbiText(text);
                load(text);
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        <label className="field">
          {t('Contract ABI')}
          <textarea
            className="scenario-json"
            value={abiText}
            spellCheck={false}
            onChange={(event) => {
              setAbiText(event.target.value);
              setFunctions([]);
              setResult(null);
            }}
          />
        </label>
        <div className="transfer-actions">
          <Button variant="secondary" onClick={() => load()} disabled={!abiText.trim()}>
            {t('Load ABI')}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const text = JSON.stringify(ERC20_READ_ABI, null, 2);
              setAbiText(text);
              load(text);
            }}
          >
            {t('Use ERC20 read methods')}
          </Button>
        </div>
          </>
        )}
        {Boolean(reads.length || writes.length) && (
          <div className="contract-mode" role="tablist" aria-label={t('Contract mode')}>
            <button
              type="button"
              role="tab"
              aria-selected={!writer}
              className={!writer ? 'selected' : ''}
              disabled={!reads.length}
              onClick={() => applyMode('read')}
            >
              {t('Read methods')} · {reads.length}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={writer}
              className={writer ? 'selected' : ''}
              disabled={!writes.length}
              onClick={() => applyMode('write')}
            >
              {t('Write methods')} · {writes.length}
            </button>
          </div>
        )}
        {fn && (
          <div className="contract-methods">
            {writer && (
              <p className="contract-signer">
                {t('Signing account')}:{' '}
                <code>{signer?.configured ? signer.address : t('Not configured')}</code>
              </p>
            )}
            <label className="field">
              {t('Contract address')}
              <input
                placeholder="0x…"
                value={address}
                readOnly={Boolean(contract) || savedOnly}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => {
                  setAddress(event.target.value);
                  setResult(null);
                }}
              />
            </label>
            <label className="field">
              {writer ? t('Write method') : t('Read method')}
              <select
                value={signature}
                onChange={(event) =>
                  choose(functions.find((item) => item.format('sighash') === event.target.value)!)
                }
              >
                {functions.map((item) => (
                  <option value={item.format('sighash')} key={item.format('sighash')}>
                    {item.format('sighash')}
                  </option>
                ))}
              </select>
            </label>
            {fn.inputs.map((param, index) => (
              <label className="field" key={`${signature}-${index}`}>
                {param.name || `${t('Argument')} ${index + 1}`} ({param.format('sighash')})
                {param.type === 'bool' ? (
                  <select
                    value={args[index]}
                    onChange={(event) => {
                      setArgs((all) =>
                        all.map((value, i) => (i === index ? event.target.value : value))
                      );
                      setResult(null);
                    }}
                  >
                    <option value="false">false</option>
                    <option value="true">true</option>
                  </select>
                ) : (
                  <input
                    value={args[index]}
                    spellCheck={false}
                    onChange={(event) => {
                      setArgs((all) =>
                        all.map((value, i) => (i === index ? event.target.value : value))
                      );
                      setResult(null);
                    }}
                  />
                )}
              </label>
            ))}
            {!writer && !savedOnly && (
              <label className="field">
                {t('Block height (optional)')}
                <input
                  value={height}
                  placeholder={t('Latest block')}
                  inputMode="numeric"
                  onChange={(event) => {
                    setHeight(event.target.value);
                    setResult(null);
                  }}
                />
              </label>
            )}
            <Button
              disabled={
                !online || !address.trim() || busy || (writer && !signer?.configured)
              }
              onClick={() => (writer ? prepareWrite() : void query())}
            >
              {busy ? t('Executing…') : writer ? t('Write to contract') : t('Query contract')}
            </Button>
            {!online && (
              <p className="field-error">
                {t('The workspace API is disconnected. Reconnect before checking the network.')}
              </p>
            )}
            {writer && signer && !signer.configured && (
              <p className="field-error">
                {t('No signing account is configured on the server.')}
              </p>
            )}
          </div>
        )}
      </fieldset>
      {error && (
        <p className="field-error" role="alert">
          {t(error)}
        </p>
      )}
      {result?.status === 'pending' ? (
        <section
          className="contract-result pending-result"
          aria-label={t('Pending transaction')}
        >
          <div className="pending-head">
            <h3>{t('Pending')}</h3>
            <InfoTip>
              <p>
                {t('It is broadcast but not confirmed yet. Checking the hash does not resend it.')}
              </p>
              <p>
                {t(
                  'Switch to Read methods and query the contract after confirmation to verify the stored value.'
                )}
              </p>
            </InfoTip>
          </div>
          {transaction && <TransactionDetails transaction={transaction} />}
          <TransactionCheck
            hash={String(transaction?.hash ?? '')}
            onConfirmed={applyReceipt}
          />
        </section>
      ) : result ? (
        <section className="contract-result" aria-label={t('Contract result')}>
          <h3>{writer ? t('Write result') : t('Contract result')}</h3>
          <pre>
            {JSON.stringify((result.output.result as Record<string, unknown>).value, null, 2)}
          </pre>
          {transaction && <TransactionDetails transaction={transaction} />}
          {!writer && (
            <p className="result-meta">
              {t('Block')} {String((result.output.result as Record<string, unknown>).blockHeight)} ·{' '}
              {result.durationMs} ms
            </p>
          )}
          <details className="raw-response">
            <summary>{t('View raw response')}</summary>
            <pre>{JSON.stringify(result.output, null, 2)}</pre>
          </details>
          <div className="transfer-actions">
            <Button disabled={saving} onClick={() => void saveResult()}>
              {saving ? t('Saving…') : t('Save as Test')}
            </Button>
            <Button
              variant="secondary"
              onClick={() => (writer ? prepareWrite() : void query())}
            >
              {t('Run again')}
            </Button>
            {writer &&
              result.status === 'success' &&
              result.operation === 'me.evm.write' &&
              readFn && (
                <Button variant="secondary" onClick={openScenario}>
                  {t('Save as write + read scenario')}
                </Button>
              )}
          </div>
        </section>
      ) : null}
      <Dialog
        open={confirmOpen}
        onOpenChange={(value) => !busy && setConfirmOpen(value)}
        title={t('Confirm contract write')}
        description={t('Cannot be undone.')}
      >
        <dl className="transaction-details">
          <div>
            <dt>{t('Network')}</dt>
            <dd>ME EVM · 400</dd>
          </div>
          <div>
            <dt>{t('Contract address')}</dt>
            <dd>
              <code>{address}</code>
            </dd>
          </div>
          <div>
            <dt>{t('Write method')}</dt>
            <dd>
              <code>{signature}</code>
            </dd>
          </div>
          <div>
            <dt>{t('Arguments')}</dt>
            <dd>
              <code>{JSON.stringify(args)}</code>
            </dd>
          </div>
          <div>
            <dt>{t('Signing account')}</dt>
            <dd>
              <code>{signer?.address}</code>
            </dd>
          </div>
        </dl>
        <div className="dialog-actions">
          <Button variant="secondary" disabled={busy} onClick={() => setConfirmOpen(false)}>
            {t('Cancel')}
          </Button>
          <Button disabled={busy} onClick={() => void write()}>
            {busy ? t('Executing…') : t('Confirm and write')}
          </Button>
        </div>
      </Dialog>
      <Dialog
        open={scenarioOpen}
        onOpenChange={(value) => !creating && setScenarioOpen(value)}
        title={t('Write + read')}
        description={t('Creates two steps.')}
      >
        <label className="field">
          {t('Scenario name')}
          <input
            value={scenarioName}
            maxLength={100}
            onChange={(event) => setScenarioName(event.target.value)}
          />
        </label>
        <dl className="transaction-details">
          <div>
            <dt>{t('Network')}</dt>
            <dd>ME EVM · 400</dd>
          </div>
          <div>
            <dt>{t('Contract address')}</dt>
            <dd>
              <code>{address}</code>
            </dd>
          </div>
          <div>
            <dt>{t('Write method')}</dt>
            <dd>
              <code>{signature}</code>
            </dd>
          </div>
          <div>
            <dt>{t('Read method')}</dt>
            <dd>
              <code>{readFn?.format('sighash')}</code>
            </dd>
          </div>
        </dl>
        {scenarioError && (
          <p className="field-error" role="alert">
            {t(scenarioError)}
          </p>
        )}
        <div className="dialog-actions">
          <Button
            variant="secondary"
            disabled={creating}
            onClick={() => setScenarioOpen(false)}
          >
            {t('Cancel')}
          </Button>
          <Button disabled={creating} onClick={() => void createScenario()}>
            {creating ? t('Executing…') : t('Create scenario')}
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
