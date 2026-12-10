import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import type { ContractMethod, Execution, SavedContract } from '../../shared/types';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';
import { InfoTip } from './ui/info';
import { TransactionCheck } from './TransactionCheck';

export function SavedConsole({
  online,
  contracts,
  contract,
  onSelectContract,
  onUpdated,
  onQuickSave,
}: {
  online: boolean;
  contracts: SavedContract[];
  contract?: SavedContract;
  onSelectContract: (id: string) => void;
  onUpdated: () => Promise<unknown>;
  onQuickSave?: (value: Execution) => Promise<unknown>;
}) {
  const { t } = useI18n();
  const [methods, setMethods] = useState<ContractMethod[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'read' | 'write'>('read');
  const [signature, setSignature] = useState('');
  const [args, setArgs] = useState<string[]>([]);
  const [result, setResult] = useState<Execution | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pubkey, setPubkey] = useState<{ configured: boolean; address?: string } | null>(null);

  const reads = methods.filter((method) => method.kind === 'read');
  const writes = methods.filter((method) => method.kind === 'write');
  const available = mode === 'read' ? reads : writes;
  const current = methods.find((method) => method.signature === signature);

  useEffect(() => {
    void api<{ configured: boolean; address?: string }>('/signer')
      .then(setPubkey)
      .catch(() => setPubkey(null));
  }, []);

  useEffect(() => {
    if (!contract) {
      setMethods([]);
      setSignature('');
      setResult(null);
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    void api<{ methods: ContractMethod[] }>(`/contracts/${contract.id}/methods`)
      .then((data) => {
        setMethods(data.methods);
        const firstRead = data.methods.find((method) => method.kind === 'read');
        const first = firstRead ?? data.methods[0];
        setMode(firstRead ? 'read' : 'write');
        setSignature(first?.signature ?? '');
        setArgs(first ? first.inputs.map(() => '') : []);
      })
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, [contract?.id]);

  function choose(method: ContractMethod) {
    setSignature(method.signature);
    setArgs(method.inputs.map(() => ''));
    setResult(null);
    setError('');
  }

  function selectMode(next: 'read' | 'write') {
    setMode(next);
    const first = (next === 'read' ? reads : writes)[0];
    if (first) choose(first);
  }

  function argumentValues() {
    if (!current) throw new Error('Select a contract method.');
    return current.inputs.map((input, index) => {
      const value = args[index] ?? '';
      if (input.type === 'bool') return value === 'true';
      if (input.type.endsWith('[]') || input.type.startsWith('tuple')) {
        try {
          return JSON.parse(value);
        } catch {
          throw new Error('Array and tuple arguments must be valid JSON.');
        }
      }
      return value;
    });
  }

  async function query() {
    if (!contract || !current || busy) return;
    setBusy(true);
    setResult(null);
    setError('');
    try {
      setResult(
        await api<Execution>(`/contracts/${contract.id}/call`, 'POST', {
          method: current.signature,
          args: argumentValues(),
        })
      );
      await onUpdated().catch(() => undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function prepareWrite() {
    if (!current || busy) return;
    setError('');
    try {
      if (!pubkey?.configured)
        throw new Error('No signing account is configured on the server.');
      argumentValues();
      setConfirmOpen(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function write() {
    if (!contract || !current || busy) return;
    setBusy(true);
    setConfirmOpen(false);
    setResult(null);
    setError('');
    try {
      setResult(
        await api<Execution>(`/contracts/${contract.id}/write`, 'POST', {
          method: current.signature,
          args: argumentValues(),
          confirm: true,
        })
      );
      await onUpdated().catch(() => undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function saveResult() {
    if (!result || saving || !onQuickSave) return;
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

  const transaction = (result?.output.transaction ?? null) as Record<string, unknown> | null;
  const hash = typeof transaction?.hash === 'string' ? transaction.hash : '';
  const readResult = (result?.output.result ?? null) as { blockHeight?: unknown } | null;

  return (
    <section className="contract-reader panel" aria-label={t('Contract')}>
      <div className="card-title-row">
        <h2>{t('Contract')}</h2>
        <InfoTip>
          <p>
            {t(
              'Reads use the official ME EVM testnet. Writes are signed by the server test account.'
            )}
          </p>
        </InfoTip>
      </div>
      <fieldset className="transfer-fields" disabled={busy}>
        <label className="field">
          {t('Saved contract')}
          <select value={contract?.id ?? ''} onChange={(event) => onSelectContract(event.target.value)}>
            {contracts.map((item) => (
              <option value={item.id} key={item.id}>
                {item.name} · {item.address.slice(0, 6)}…{item.address.slice(-4)}
              </option>
            ))}
          </select>
        </label>
        {contract && (
          <p className="field-note">
            <code>{contract.address}</code>
          </p>
        )}

        {!loading && methods.length > 0 && (
          <div className="contract-mode" role="tablist" aria-label={t('Contract mode')}>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'read'}
              className={mode === 'read' ? 'selected' : ''}
              disabled={!reads.length}
              onClick={() => selectMode('read')}
            >
              {t('Read methods')} · {reads.length}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'write'}
              className={mode === 'write' ? 'selected' : ''}
              disabled={!writes.length}
              onClick={() => selectMode('write')}
            >
              {t('Write methods')} · {writes.length}
            </button>
          </div>
        )}

        {loading && <p className="field-note">{t('Loading methods…')}</p>}
        {!loading && !methods.length && <p className="field-note">{t('No methods.')}</p>}

        {current && (
          <div className="contract-methods">
            {mode === 'write' && (
              <p className="contract-signer">
                {t('Signing account')}:{' '}
                <code>{pubkey?.configured ? pubkey.address : t('Not configured')}</code>
              </p>
            )}
            <label className="field">
              {mode === 'write' ? t('Write method') : t('Read method')}
              <select
                value={signature}
                onChange={(event) => {
                  const next = available.find((item) => item.signature === event.target.value);
                  if (next) choose(next);
                }}
              >
                {available.map((method) => (
                  <option value={method.signature} key={method.signature}>
                    {method.signature}
                  </option>
                ))}
              </select>
            </label>
            {current.inputs.map((input, index) => (
              <label className="field" key={`${signature}-${index}`}>
                {input.name} ({input.type})
                <input
                  aria-label={input.name}
                  value={args[index] ?? ''}
                  spellCheck={false}
                  onChange={(event) => {
                    setArgs((all) =>
                      all.map((value, item) => (item === index ? event.target.value : value))
                    );
                    setResult(null);
                  }}
                />
              </label>
            ))}
            <Button
              disabled={!online || busy}
              onClick={() => (mode === 'write' ? prepareWrite() : void query())}
            >
              {busy ? t('Executing…') : mode === 'write' ? t('Write to contract') : t('Query contract')}
            </Button>
          </div>
        )}
      </fieldset>

      {error && (
        <p className="field-error" role="alert">
          {t(error)}
        </p>
      )}

      {result?.status === 'pending' ? (
        <section className="contract-result pending-result" aria-label={t('Pending transaction')}>
          <div className="pending-head">
            <h3>{t('Pending')}</h3>
          </div>
          {hash && (
            <p className="result-meta">
              <code>{hash}</code>
            </p>
          )}
          <TransactionCheck
            hash={hash}
            onConfirmed={(transaction) => {
              void onUpdated();
              setResult((previous) => {
                if (!previous) return previous;
                const success = transaction.status === 'success';
                return {
                  ...previous,
                  status: success ? 'success' : 'error',
                  output: {
                    ...previous.output,
                    result: {
                      ...(previous.output.result as Record<string, unknown>),
                      value: success ? 'success' : 'failed',
                    },
                    transaction: {
                      ...(previous.output.transaction as Record<string, unknown>),
                      status: transaction.status,
                      blockNumber: transaction.blockNumber,
                      gasUsed: transaction.gasUsed,
                    },
                  },
                  ...(success
                    ? {}
                    : { error: 'The transaction was mined but reverted.' }),
                };
              });
            }}
          />
        </section>
      ) : result ? (
        <section className="contract-result" aria-label={t('Contract result')}>
          <h3>{mode === 'write' ? t('Write result') : t('Contract result')}</h3>
          <pre>{JSON.stringify((result.output.result as Record<string, unknown>).value, null, 2)}</pre>
          {transaction && (
            <p className="result-meta">
              {typeof transaction.hash === 'string' && <code>{transaction.hash}</code>}
              {typeof transaction.blockNumber === 'string' && ` · ${t('Block')} ${transaction.blockNumber}`}
            </p>
          )}
          {result.operation === 'me.evm.read' && readResult?.blockHeight !== undefined && (
            <p className="result-meta">
              {t('Block')} {String(readResult.blockHeight)} · {result.durationMs} ms
            </p>
          )}
          <details className="raw-response">
            <summary>{t('View raw response')}</summary>
            <pre>{JSON.stringify(result.output, null, 2)}</pre>
          </details>
          <div className="transfer-actions">
            {onQuickSave && (
              <Button disabled={saving} onClick={() => void saveResult()}>
                {saving ? t('Saving…') : t('Save as Test')}
              </Button>
            )}
            <Button variant="secondary" onClick={() => (mode === 'write' ? prepareWrite() : void query())}>
              {t('Run again')}
            </Button>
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
              <code>{contract?.address}</code>
            </dd>
          </div>
          <div>
            <dt>{t('Write method')}</dt>
            <dd>
              <code>{current?.signature}</code>
            </dd>
          </div>
          <div>
            <dt>{t('Arguments')}</dt>
            <dd>
              <code>
                {(() => {
                  try {
                    return JSON.stringify(argumentValues());
                  } catch {
                    return '[]';
                  }
                })()}
              </code>
            </dd>
          </div>
          <div>
            <dt>{t('Signing account')}</dt>
            <dd>
              <code>{pubkey?.address}</code>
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
    </section>
  );
}
