import { useState } from 'react';
import { ChevronRight, Plus, Trash2 } from 'lucide-react';
import type { SavedContract } from '../../shared/types';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';

function normalizeAbi(text: string): unknown[] {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('Invalid ABI JSON.');
  }
  const abi = Array.isArray(value)
    ? value
    : (value as { abi?: unknown } | null)?.abi;
  if (!Array.isArray(abi) || !abi.length) throw new Error('ABI must contain a function.');
  return abi;
}

export function Contracts({
  contracts,
  onUpdated,
  onOpen,
}: {
  contracts: SavedContract[];
  onUpdated: () => Promise<unknown>;
  onOpen: (contract: SavedContract) => void;
}) {
  const { t } = useI18n();
  const [editing, setEditing] = useState<SavedContract | 'new' | null>(null);
  const [deleting, setDeleting] = useState<SavedContract | null>(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [abiText, setAbiText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function openForm(contract: SavedContract | 'new') {
    setEditing(contract);
    setError('');
    setName(contract === 'new' ? '' : contract.name);
    setAddress(contract === 'new' ? '' : contract.address);
    setAbiText(contract === 'new' ? '' : JSON.stringify(contract.abi, null, 2));
  }

  async function save() {
    if (busy || !editing) return;
    setBusy(true);
    setError('');
    try {
      if (!name.trim()) throw new Error('Enter a contract name.');
      if (!address.trim()) throw new Error('Enter a contract address.');
      const abi = normalizeAbi(abiText);
      const body = { name: name.trim(), address: address.trim(), networkId: 'me-evm-400', abi };
      if (editing === 'new') {
        await api('/contracts', 'POST', body);
      } else {
        await api(`/contracts/${editing.id}`, 'PUT', body);
      }
      await onUpdated();
      setEditing(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (busy || !deleting) return;
    setBusy(true);
    setError('');
    try {
      await api(`/contracts/${deleting.id}`, 'DELETE');
      await onUpdated();
      setDeleting(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel contracts-panel" aria-label={t('Contracts')}>
      <div className="contracts-head">
        <Button onClick={() => openForm('new')}>
          <Plus size={15} /> {t('Add contract')}
        </Button>
      </div>
      {!contracts.length && (
        <div className="activity-empty">
          <p>{t('No contracts yet.')}</p>
        </div>
      )}
      {contracts.length > 0 && (
        <div className="contracts-list">
          {contracts.map((contract) => (
            <div className="contract-row" key={contract.id}>
              <button className="contract-open" onClick={() => onOpen(contract)}>
                <span className="contract-main">
                  <strong>{contract.name}</strong>
                  <small>
                    {contract.address} · {contract.networkId}
                  </small>
                </span>
                <ChevronRight size={16} />
              </button>
              <div className="contract-actions">
                <Button variant="ghost" size="sm" onClick={() => openForm(contract)}>
                  {t('Edit')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t('Delete contract')}
                  onClick={() => {
                    setError('');
                    setDeleting(contract);
                  }}
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && !busy && setEditing(null)}
        title={editing === 'new' ? t('Add contract') : t('Edit contract')}
        description={t('Name, address and ABI.')}
      >
        <fieldset className="transfer-fields" disabled={busy}>
          <label className="field">
            {t('Name')}
            <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            {t('Contract address')}
            <input
              value={address}
              placeholder="0x…"
              spellCheck={false}
              onChange={(e) => setAddress(e.target.value)}
            />
          </label>
          <label className="field">
            {t('Contract ABI')}
            <textarea
              className="scenario-json"
              value={abiText}
              spellCheck={false}
              onChange={(e) => setAbiText(e.target.value)}
            />
          </label>
          <label className="field">
            {t('ABI file')}
            <input
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                setError('');
                if (file.size > 64 * 1024) {
                  setError(t('ABI file must be 64 KB or smaller.'));
                  return;
                }
                setAbiText(await file.text());
              }}
            />
          </label>
          {error && (
            <p className="field-error" role="alert">
              {t(error)}
            </p>
          )}
          <div className="dialog-actions">
            <Button variant="secondary" disabled={busy} onClick={() => setEditing(null)}>
              {t('Cancel')}
            </Button>
            <Button disabled={busy} onClick={() => void save()}>
              {busy ? t('Saving…') : t('Save contract')}
            </Button>
          </div>
        </fieldset>
      </Dialog>

      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && !busy && setDeleting(null)}
        title={t('Delete contract?')}
        description={deleting?.name ?? ''}
      >
        {error && (
          <p className="field-error" role="alert">
            {t(error)}
          </p>
        )}
        <div className="dialog-actions">
          <Button variant="secondary" disabled={busy} onClick={() => setDeleting(null)}>
            {t('Cancel')}
          </Button>
          <Button variant="destructive" disabled={busy} onClick={() => void remove()}>
            {busy ? t('Deleting…') : t('Delete')}
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
