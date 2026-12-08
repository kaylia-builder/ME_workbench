import { useEffect, useState } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import type { Execution, TestRun } from '../../shared/types';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';

const label = (status: string) => status[0].toUpperCase() + status.slice(1);

function Transaction({ transaction }: { transaction: Record<string, unknown> }) {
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

function executionTransaction(execution?: Execution) {
  const value = execution?.output.transaction;
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

export function Activity({ online }: { online: boolean }) {
  const { t, locale } = useI18n();
  const [runs, setRuns] = useState<TestRun[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState('');

  async function load() {
    if (!online) {
      setError('The workspace API is disconnected. Reconnect before checking the network.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const data = await api<{ runs: TestRun[]; total: number }>('/runs?limit=50');
      setRuns(data.runs);
      setTotal(data.total);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  const run = runs?.find((item) => item.id === selected);
  if (run) return <RunReport run={run} onBack={() => setSelected('')} />;

  return (
    <section className="panel activity-panel" aria-label={t('Run history')}>
      <div className="activity-head">
        <div>
          <h2>{t('Run history')}</h2>
          <p className="scenario-help">{t('Review saved runs and their step results.')}</p>
        </div>
        <Button variant="secondary" onClick={() => void load()} disabled={busy}>
          <RefreshCw size={15} className={busy ? 'spin' : undefined} /> {t('Refresh')}
        </Button>
      </div>
      {error && (
        <p className="field-error" role="alert">
          {t(error)}
        </p>
      )}
      {runs === null && !error && <p className="scenario-help">{t('Loading…')}</p>}
      {runs && !runs.length && (
        <div className="activity-empty">
          <p>{t('No saved runs yet.')}</p>
          <p className="scenario-help">{t('Run a test or scenario to see it here.')}</p>
        </div>
      )}
      {runs && runs.length > 0 && (
        <div className="activity-list">
          {runs.map((item) => {
            const duration = item.steps
              ? item.steps.reduce((sum, step) => sum + (step.execution?.durationMs ?? 0), 0)
              : item.execution.durationMs;
            return (
              <button
                className="activity-row"
                key={item.id}
                onClick={() => setSelected(item.id)}
              >
                <span className="activity-row-main">
                  <strong>{item.snapshot.name}</strong>
                  <span className="activity-meta">
                    {new Date(item.createdAt).toLocaleString(locale)} ·{' '}
                    {item.steps
                      ? `${item.steps.length} ${t('Steps')}`
                      : item.execution.operation}{' '}
                    · {duration} ms
                  </span>
                </span>
                <span className={`status ${item.status}`}>{t(label(item.status))}</span>
              </button>
            );
          })}
        </div>
      )}
      {runs && total > runs.length && (
        <p className="scenario-help">
          {runs.length} / {total}
        </p>
      )}
    </section>
  );
}

function RunReport({ run, onBack }: { run: TestRun; onBack: () => void }) {
  const { t, locale } = useI18n();
  const duration = run.steps
    ? run.steps.reduce((sum, step) => sum + (step.execution?.durationMs ?? 0), 0)
    : run.execution.durationMs;
  return (
    <section className="panel run-report" aria-label={t('Run report')}>
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={15} /> {t('Back to history')}
      </button>
      <div className="run-detail-head">
        <div>
          <h2>{run.snapshot.name}</h2>
          <p className="scenario-help">
            {new Date(run.createdAt).toLocaleString(locale)} · {t('Duration')} {duration} ms
          </p>
        </div>
        <span className={`status ${run.status}`}>{t(label(run.status))}</span>
      </div>

      {run.steps ? (
        run.steps.map((step, index) => {
          const snapshot = run.snapshot.steps?.[index];
          const transaction = executionTransaction(step.execution);
          return (
            <div className={`step-result ${step.status}`} key={step.stepId}>
              <div className="step-heading">
                <strong>
                  {t('Step')} {index + 1} · {step.stepId}
                </strong>
                <span className={`status ${step.status}`}>{t(label(step.status))}</span>
              </div>
              <p className="scenario-help">
                {step.execution?.operation ?? snapshot?.operation ?? '—'}
              </p>
              {step.assertion && (
                <>
                  <p>{t(step.assertion.message)}</p>
                  <div className="comparison-grid">
                    <div>
                      <span>{t('Expected value')}</span>
                      <code>
                        {step.resolvedAssertion?.operator === 'exists'
                          ? t('Path exists')
                          : JSON.stringify(
                              step.resolvedAssertion
                                ? step.resolvedAssertion.expected
                                : snapshot?.assertion.expected
                            )}
                      </code>
                    </div>
                    <div>
                      <span>{t('Actual value')}</span>
                      <code>{JSON.stringify(step.assertion.actual)}</code>
                    </div>
                  </div>
                </>
              )}
              {transaction && <Transaction transaction={transaction} />}
              {step.execution && (
                <details className="raw-response">
                  <summary>{t('Inspect execution response')}</summary>
                  <pre>
                    {JSON.stringify(
                      {
                        input: step.execution.input,
                        output: step.execution.output,
                        error: step.execution.error,
                      },
                      null,
                      2
                    )}
                  </pre>
                </details>
              )}
            </div>
          );
        })
      ) : (
        <div className={`step-result ${run.status}`}>
          <div className="step-heading">
            <strong>{run.execution.operation}</strong>
            <span className={`status ${run.status}`}>{t(label(run.status))}</span>
          </div>
          {run.assertion && (
            <>
              <p>{t(run.assertion.message)}</p>
              <div className="comparison-grid">
                <div>
                  <span>{t('Expected value')}</span>
                  <code>
                    {run.snapshot.assertion.operator === 'exists'
                      ? t('Path exists')
                      : JSON.stringify(run.snapshot.assertion.expected)}
                  </code>
                </div>
                <div>
                  <span>{t('Actual value')}</span>
                  <code>{JSON.stringify(run.assertion.actual)}</code>
                </div>
              </div>
            </>
          )}
          {executionTransaction(run.execution) && (
            <Transaction transaction={executionTransaction(run.execution)!} />
          )}
          <details className="raw-response">
            <summary>{t('Inspect execution response')}</summary>
            <pre>
              {JSON.stringify(
                {
                  input: run.execution.input,
                  output: run.execution.output,
                  error: run.execution.error,
                },
                null,
                2
              )}
            </pre>
          </details>
        </div>
      )}
    </section>
  );
}
