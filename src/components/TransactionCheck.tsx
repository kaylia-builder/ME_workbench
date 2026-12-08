import { useCallback, useEffect, useRef, useState } from 'react';
import type { TransactionStatus } from '../../shared/types';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';

const POLL_MS = 4000;

/**
 * Polls an existing transaction receipt and, once confirmed, asks the server to
 * reconcile the stored execution/run. It never signs or broadcasts.
 */
export function TransactionCheck({
  hash,
  auto = true,
  onConfirmed,
}: {
  hash: string;
  auto?: boolean;
  onConfirmed?: (transaction: TransactionStatus) => void;
}) {
  const { t } = useI18n();
  const [result, setResult] = useState<TransactionStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const done = useRef(false);
  const running = useRef(false);
  const reconciled = useRef(false);
  const confirmed = useRef(onConfirmed);
  confirmed.current = onConfirmed;

  useEffect(() => {
    done.current = false;
    reconciled.current = false;
    setResult(null);
    setError('');
  }, [hash]);

  const check = useCallback(
    async (silent: boolean) => {
      if (!hash || running.current || done.current) return;
      running.current = true;
      if (!silent) setBusy(true);
      try {
        const next = await api<TransactionStatus>(`/evm/transactions/${hash}`);
        setResult(next);
        setError('');
        if (next.status !== 'pending') {
          done.current = true;
          if (!reconciled.current) {
            reconciled.current = true;
            try {
              const updated = await api<{ transaction: TransactionStatus }>(
                `/evm/transactions/${hash}/reconcile`,
                'POST'
              );
              confirmed.current?.(updated.transaction ?? next);
            } catch (e) {
              setError((e as Error).message);
              confirmed.current?.(next);
            }
          }
        }
      } catch (e) {
        setError((e as Error).message);
      } finally {
        running.current = false;
        setBusy(false);
      }
    },
    [hash]
  );

  useEffect(() => {
    if (!auto || !hash) return;
    void check(true);
    const timer = setInterval(() => {
      if (done.current) {
        clearInterval(timer);
        return;
      }
      void check(true);
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [auto, hash, check]);

  return (
    <div className="tx-check">
      <Button
        variant="secondary"
        onClick={() => void check(false)}
        disabled={busy || !hash || result?.status === 'success' || result?.status === 'failed'}
      >
        {busy ? t('Checking…') : t('Check confirmation')}
      </Button>
      {result === null && !error && (
        <p className="status pending">{t('Waiting for confirmation…')}</p>
      )}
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
      {auto && !done.current && (
        <p className="scenario-help tx-auto">{t('Auto-checking every 4 seconds.')}</p>
      )}
      {error && (
        <p className="field-error" role="alert">
          {t(error)}
        </p>
      )}
    </div>
  );
}
