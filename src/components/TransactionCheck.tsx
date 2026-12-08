import { useState } from 'react';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';

type Lookup = {
  hash: string;
  status: 'pending' | 'success' | 'failed';
  blockNumber?: string;
  blockHash?: string;
  gasUsed?: string;
};

/**
 * Looks up an existing transaction receipt. It never signs or broadcasts a new
 * transaction, so it is safe to press repeatedly while a write is pending.
 */
export function TransactionCheck({ hash }: { hash: string }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Lookup | null>(null);
  const [error, setError] = useState('');

  async function check() {
    if (busy || !hash) return;
    setBusy(true);
    setError('');
    try {
      setResult(await api<Lookup>(`/evm/transactions/${hash}`));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="tx-check">
      <Button variant="secondary" onClick={() => void check()} disabled={busy || !hash}>
        {busy ? t('Checking…') : t('Check confirmation')}
      </Button>
      {result?.status === 'success' && (
        <p className="status passed">
          {t('Confirmed in block')} {result.blockNumber}
          {result.gasUsed ? ` · ${t('Gas used')} ${result.gasUsed}` : ''}
        </p>
      )}
      {result?.status === 'pending' && <p className="status pending">{t('Still pending.')}</p>}
      {result?.status === 'failed' && (
        <p className="status error">{t('The transaction reverted.')}</p>
      )}
      {error && (
        <p className="field-error" role="alert">
          {t(error)}
        </p>
      )}
    </div>
  );
}
