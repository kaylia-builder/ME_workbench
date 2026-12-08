import { useRef, useState } from 'react';
import { ArrowRight, Check, LoaderCircle, Play, RotateCcw } from 'lucide-react';
import type { Execution, SavedTest, TestRun } from '../../shared/types';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';

const NETWORK = 'mechain_400-1';

export function NetworkCheck({
  online,
  onUpdated,
  onOpenTest,
}: {
  online: boolean;
  onUpdated: () => Promise<unknown>;
  onOpenTest: (id: string) => void;
}) {
  const { t, locale } = useI18n();
  const [execution, setExecution] = useState<Execution | null>(null);
  const [saved, setSaved] = useState<SavedTest | null>(null);
  const [run, setRun] = useState<TestRun | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState<'query' | 'save' | 'run' | null>(null);
  const [error, setError] = useState('');
  const [failedStep, setFailedStep] = useState<'query' | 'save' | 'run' | null>(null);
  const [refreshError, setRefreshError] = useState(false);
  const locked = useRef(false);
  const result = execution?.output.result as Record<string, unknown> | undefined;
  const verified =
    execution?.mode === 'me-testnet' &&
    execution.status === 'success' &&
    result?.network === NETWORK;
  const step = saved ? 3 : verified ? 2 : 1;

  async function act(action: 'query' | 'save' | 'run') {
    if (locked.current) return;
    locked.current = true;
    setBusy(action);
    setError('');
    setRefreshError(false);
    try {
      if (action === 'query') {
        setExecution(null);
        setRun(null);
        const response = await api<Execution>('/execute', 'POST', {
          operation: 'me.status',
          input: {},
        });
        const network = response.output?.result as Record<string, unknown> | undefined;
        if (
          response.mode !== 'me-testnet' ||
          response.status !== 'success' ||
          response.operation !== 'me.status' ||
          network?.network !== NETWORK
        )
          throw new Error('Unexpected network check response.');
        setExecution(response);
      } else if (action === 'save') {
        if (!verified || saved) return;
        const test = await api<SavedTest>('/tests', 'POST', {
          name: name.trim() || t('ME network identity check'),
          operation: 'me.status',
          input: {},
          assertion: { path: 'result.network', operator: 'equals', expected: NETWORK },
        });
        setSaved(test);
      } else {
        if (!saved) return;
        setRun(null);
        setExecution(null);
        const response = await api<TestRun>(`/tests/${saved.id}/run`, 'POST');
        setRun(response);
        setExecution(response.execution);
      }
      await onUpdated().catch(() => setRefreshError(true));
    } catch (e) {
      setFailedStep(action);
      setError((e as Error).message);
    } finally {
      locked.current = false;
      setBusy(null);
    }
  }

  const failure = error && (
    <div className="check-error" role="alert">
      <h3>{t('This step could not complete')}</h3>
      <p>
        {t(
          'Review the details and retry this step. This attempt has not produced a passing check.'
        )}
      </p>
      <details className="raw-response">
        <summary>{t('Technical details')}</summary>
        <pre>{t(error)}</pre>
      </details>
    </div>
  );

  return (
    <section className="network-check" aria-label={t('Guided network check')}>
      <ol className="check-progress" aria-label={t('Your first check')}>
        {['Check the network', 'Save the check', 'Run it again'].map((label, index) => (
          <li key={label} aria-current={step === index + 1 ? 'step' : undefined}>
            <span>{step > index + 1 ? <Check size={14} /> : index + 1}</span>
            {t(label)}
          </li>
        ))}
      </ol>
      <div className="check-layout">
        <section className="check-card panel">
          <span className="check-kicker">{t('Step')} 1</span>
          <h2>{t('Check the ME network')}</h2>
          <p>{t('Ask the official node which network it serves. No wallet or JSON needed.')}</p>
          <Button disabled={!online || Boolean(busy)} onClick={() => void act('query')}>
            {busy === 'query' ? <LoaderCircle size={16} className="spin" /> : <Play size={16} />}
            {busy === 'query' ? t('Checking network…') : t('Check ME network')}
          </Button>
          {!online && (
            <p className="field-error">
              {t('The workspace API is disconnected. Reconnect before checking the network.')}
            </p>
          )}
          {failedStep === 'query' && failure}
          {verified && (
            <div className="network-summary" role="status">
              <h3>{t('ME testnet verified')}</h3>
              <p>{t('The node responded with the expected network ID.')}</p>
              <dl>
                <div>
                  <dt>{t('Network')}</dt>
                  <dd>{String(result?.network)}</dd>
                </div>
                <div>
                  <dt>{t('Reported block height')}</dt>
                  <dd>{String(result?.height ?? '—')}</dd>
                </div>
                <div>
                  <dt>{t('Node sync')}</dt>
                  <dd>{result?.catchingUp ? t('Still syncing') : t('Not catching up')}</dd>
                </div>
                <div>
                  <dt>{t('Checked at')}</dt>
                  <dd>{new Date(execution.createdAt).toLocaleTimeString(locale)}</dd>
                </div>
              </dl>
              <p>
                {t('This checks network identity and connectivity, not your contracts or wallet.')}
              </p>
              <details className="raw-response">
                <summary>{t('View raw response')}</summary>
                <pre>{JSON.stringify(execution.output, null, 2)}</pre>
              </details>
            </div>
          )}
        </section>
        <section className="check-card panel">
          <span className="check-kicker">
            {t('Step')} {saved ? 3 : 2}
          </span>
          <h2>{saved ? t('Run your saved check') : t('Keep this as a repeatable check')}</h2>
          <p>
            {t(
              'Each run asks the node again and checks that its network ID is still mechain_400-1.'
            )}
          </p>
          <p className="check-note">
            {t('Block height changes normally, so this check does not compare block heights.')}
          </p>
          {!saved ? (
            <>
              <label className="field">
                {t('Check name')}
                <input
                  value={name}
                  placeholder={t('ME network identity check')}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                  disabled={Boolean(busy)}
                />
              </label>
              <Button disabled={!verified || Boolean(busy)} onClick={() => void act('save')}>
                {busy === 'save' ? (
                  <LoaderCircle size={16} className="spin" />
                ) : (
                  <ArrowRight size={16} />
                )}
                {busy === 'save' ? t('Saving…') : t('Save network check')}
              </Button>
              {!verified && (
                <p className="check-note">
                  {t('Complete the network check first to enable saving.')}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="saved-check-name">{saved.name}</p>
              <Button disabled={!online || Boolean(busy)} onClick={() => void act('run')}>
                {busy === 'run' ? (
                  <LoaderCircle size={16} className="spin" />
                ) : (
                  <RotateCcw size={16} />
                )}
                {busy === 'run' ? t('Checking again…') : t('Run saved check')}
              </Button>
              <button className="check-open" onClick={() => onOpenTest(saved.id)}>
                {t('Open this check in Tests')} <ArrowRight size={16} />
              </button>
              {run && (
                <div className={`guided-run run-result ${run.status}`} role="status">
                  <h3>
                    {t(
                      run.status === 'passed'
                        ? 'Check passed'
                        : run.status === 'failed'
                          ? 'Check failed'
                          : 'Check could not complete'
                    )}
                  </h3>
                  <p>
                    {run.status === 'passed'
                      ? t(
                          'A fresh response matched the saved network ID. Your check is ready to reuse.'
                        )
                      : run.status === 'failed'
                        ? t(
                            'The response did not match the saved expectation. Open the report to inspect the difference.'
                          )
                        : t(
                            'No valid result was available to compare. This is an execution error, not a passed check.'
                          )}
                  </p>
                  {run.status !== 'passed' && (
                    <details className="raw-response">
                      <summary>{t('Technical details')}</summary>
                      <pre>{t(run.assertion.message)}</pre>
                    </details>
                  )}
                </div>
              )}
            </>
          )}
          {failedStep !== 'query' && failure}
        </section>
      </div>
      {refreshError && (
        <p className="field-error" role="alert">
          {t(
            'The action completed, but the workspace list could not refresh. Reload to see saved records.'
          )}
        </p>
      )}
    </section>
  );
}
