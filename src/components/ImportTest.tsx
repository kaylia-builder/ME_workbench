import { useState } from 'react';
import type { SavedTest, TransferDocument } from '../../shared/types';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';
import { InfoTip } from './ui/info';

export function ImportTest({
  onClose,
  onImported,
}: {
  onClose: () => void;
  onImported: (test: SavedTest) => Promise<void>;
}) {
  const { t } = useI18n();
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<TransferDocument | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function change(value: string) {
    setText(value);
    setPreview(null);
    setError('');
  }
  async function read(file?: File) {
    if (!file) return;
    setBusy(true);
    setPreview(null);
    setText('');
    setError('');
    try {
      if (file.size > 64 * 1024) throw new Error('Test files must be 64 KB or smaller.');
      setText(await file.text());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function validate() {
    setBusy(true);
    setError('');
    setPreview(null);
    try {
      if (new TextEncoder().encode(text).length > 64 * 1024)
        throw new Error('Test files must be 64 KB or smaller.');
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error('Invalid JSON test file.');
      }
      setPreview(await api<TransferDocument>('/tests/import/preview', 'POST', parsed));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (!preview || busy) return;
    setBusy(true);
    setError('');
    try {
      const saved = await api<SavedTest>('/tests/import', 'POST', preview);
      onClose();
      await onImported(saved);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !busy && onClose()}
      title={t('Import test')}
      description={t('Adds a copy.')}
    >
      <fieldset className="transfer-fields" disabled={busy}>
        <label className="field">
          {t('JSON file')}
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              void read(file);
            }}
          />
        </label>
        <label className="field">
          {t('Test JSON')}
          <textarea
            className="scenario-json transfer-json"
            value={text}
            onChange={(e) => change(e.target.value)}
            spellCheck={false}
          />
        </label>
        <div className="card-title-row">
          <InfoTip>
            <p>
              {t(
                'Import a test definition as a new copy. Nothing runs until you choose Run.'
              )}
            </p>
            <p>
              {t(
                'Only test definitions are shared. Keep credentials out of names and expected values.'
              )}
            </p>
          </InfoTip>
        </div>
        {preview && (
          <div className="import-preview" role="status">
            <strong>{preview.test.name}</strong>
            <p>
              {preview.test.networkId} · {t('Steps')}: {preview.test.steps.length}
            </p>
            <p>
              {t('Local writes')}:{' '}
              {preview.test.steps.filter((step) => step.operation === 'counter.set').length}
            </p>
          </div>
        )}
        {error && (
          <p className="field-error" role="alert">
            {t(error)}
          </p>
        )}
        <div className="dialog-actions">
          <Button variant="secondary" onClick={onClose}>
            {t('Cancel')}
          </Button>
          {preview ? (
            <Button onClick={() => void save()}>
              {busy ? t('Importing…') : t('Import as new test')}
            </Button>
          ) : (
            <Button disabled={!text.trim() || busy} onClick={() => void validate()}>
              {busy ? t('Validating…') : t('Validate file')}
            </Button>
          )}
        </div>
      </fieldset>
    </Dialog>
  );
}
