import { useEffect, useState } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import type { Execution, TestRun } from '../../shared/types';
import { compareRuns, type RunComparison } from '../lib/compare';
import { executionSigner } from '../lib/failure';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';
import { TransactionCheck } from './TransactionCheck';
import { InfoTip } from './ui/info';
import { FailureSummary } from './FailureSummary';

const PAGE = 20;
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

const show = (value: unknown) => JSON.stringify(value) ?? '—';

export function Activity({
  online,
  tests,
  initialRunId,
  onOpenRun,
  onBack,
}: {
  online: boolean;
  tests: { id: string; name: string }[];
  initialRunId?: string;
  onOpenRun: (id: string) => void;
  onBack: () => void;
}) {
  const { t, locale } = useI18n();
  const [runs, setRuns] = useState<TestRun[] | null>(null);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);
  const [direct, setDirect] = useState<TestRun | null>(null);
  const [known, setKnown] = useState<Record<string, string>>({});

  async function load(nextOffset = 0, append = false, testId = filter) {
    if (!online) {
      setError('The workspace API is disconnected. Reconnect before checking the network.');
      return;
    }
    if (append) setMore(true);
    else setBusy(true);
    setError('');
    try {
      const query = new URLSearchParams({ limit: String(PAGE), offset: String(nextOffset) });
      if (testId) query.set('testId', testId);
      const data = await api<{ runs: TestRun[]; total: number }>(`/runs?${query.toString()}`);
      setRuns((current) => (append ? [...(current ?? []), ...data.runs] : data.runs));
      setKnown((current) => ({
        ...current,
        ...Object.fromEntries(data.runs.map((run) => [run.testId, run.snapshot.name])),
      }));
      setOffset(nextOffset);
      setTotal(data.total);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      setMore(false);
    }
  }

  useEffect(() => {
    void load(0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  useEffect(() => {
    if (!initialRunId) {
      setDirect(null);
      return;
    }
    if (runs?.some((run) => run.id === initialRunId)) {
      setDirect(null);
      return;
    }
    void api<TestRun>(`/runs/${initialRunId}`)
      .then(setDirect)
      .catch((e) => setError((e as Error).message));
  }, [initialRunId, runs]);

  const options = new Map<string, string>(Object.entries(known));
  for (const test of tests) options.set(test.id, test.name);

  const run = initialRunId ? (runs?.find((item) => item.id === initialRunId) ?? direct) : null;
  async function refreshRun(id: string) {
    try {
      setDirect(await api<TestRun>(`/runs/${id}`));
      await load(0, false);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  if (run)
    return (
      <RunReport
        run={run}
        runs={runs ?? []}
        onBack={onBack}
        onConfirmed={() => void refreshRun(run.id)}
      />
    );

  return (
    <section className="panel activity-panel" aria-label={t('Run history')}>
      <div className="activity-head">
        <div className="card-title-row">
          <h2>{t('Run history')}</h2>
          <InfoTip>{t('Review saved runs and their step results.')}</InfoTip>
        </div>
        <div className="activity-actions">
          <label className="field activity-filter">
            {t('Filter by test')}
            <select
              value={filter}
              onChange={(event) => {
                const next = event.target.value;
                setFilter(next);
                void load(0, false, next);
              }}
            >
              <option value="">{t('All runs')}</option>
              {[...options].map(([id, name]) => (
                <option value={id} key={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <Button variant="secondary" onClick={() => void load(0, false)} disabled={busy}>
            <RefreshCw size={15} className={busy ? 'spin' : undefined} /> {t('Refresh')}
          </Button>
        </div>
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
        </div>
      )}
      {runs && runs.length > 0 && (
        <>
          <div className="activity-list">
            {runs.map((item) => {
              const duration = item.steps
                ? item.steps.reduce((sum, step) => sum + (step.execution?.durationMs ?? 0), 0)
                : item.execution.durationMs;
              return (
                <button className="activity-row" key={item.id} onClick={() => onOpenRun(item.id)}>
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
          <div className="activity-footer">
            <span className="scenario-help">
              {runs.length} / {total}
            </span>
            {runs.length < total && (
              <Button
                variant="secondary"
                onClick={() => void load(offset + PAGE, true)}
                disabled={more}
              >
                {more ? t('Loading…') : t('Load more')}
              </Button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function RunReport({
  run,
  runs,
  onBack,
  onConfirmed,
}: {
  run: TestRun;
  runs: TestRun[];
  onBack: () => void;
  onConfirmed: () => void;
}) {
  const { t, locale } = useI18n();
  const [all, setAll] = useState<TestRun[] | null>(null);
  useEffect(() => {
    setAll(null);
    void api<{ runs: TestRun[] }>(`/runs?testId=${encodeURIComponent(run.testId)}&limit=50`)
      .then((data) => setAll(data.runs))
      .catch(() => undefined);
  }, [run.testId]);
  const pool = all ?? runs;
  const candidates = pool.filter((item) => item.testId === run.testId && item.id !== run.id);
  const [baselineId, setBaselineId] = useState(candidates[0]?.id ?? '');
  useEffect(() => {
    if (!candidates.some((item) => item.id === baselineId)) setBaselineId(candidates[0]?.id ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run.id, all, runs]);
  const baseline = candidates.find((item) => item.id === baselineId);
  const comparison = baseline ? compareRuns(baseline, run) : null;
  const duration = run.steps
    ? run.steps.reduce((sum, step) => sum + (step.execution?.durationMs ?? 0), 0)
    : run.execution.durationMs;
  const signer = [
    ...(run.steps ?? []).map((step) => executionSigner(step.execution)),
    executionSigner(run.execution),
  ].find(Boolean);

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
          {signer && (
            <p className="run-signer">
              {t('Executed as')} <code>{signer}</code>
            </p>
          )}
        </div>
        <span className={`status ${run.status}`}>{t(label(run.status))}</span>
      </div>
      <FailureSummary run={run} />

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
              {step.status === 'pending' && transaction?.hash ? (
                <TransactionCheck hash={String(transaction.hash)} onConfirmed={onConfirmed} />
              ) : null}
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
          {run.status === 'pending' && executionTransaction(run.execution)?.hash ? (
            <TransactionCheck
              hash={String(executionTransaction(run.execution)!.hash)}
              onConfirmed={onConfirmed}
            />
          ) : null}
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

      {run.status === 'pending' &&
        run.steps &&
        !run.steps.some((step) => step.status === 'pending') && (
          <div className="card-title-row">
            <span className="status pending">{t('Rerun to finish')}</span>
            <InfoTip>
              {t(
                'The write is confirmed. Rerun the scenario to complete the steps that were skipped.'
              )}
            </InfoTip>
          </div>
        )}
      <section className="comparison-section" aria-label={t('Compare with')}>
        <div className="comparison-section-head">
          <div className="card-title-row">
            <h3>{t('Compare with')}</h3>
            <InfoTip>
              {t(
                'Volatile fields ignored: timestamps, durations, block height, block hash, transaction hash, nonce and gas used.'
              )}
            </InfoTip>
          </div>
          {candidates.length > 0 && (
            <label className="field activity-filter">
              {t('Baseline')}
              <select value={baselineId} onChange={(event) => setBaselineId(event.target.value)}>
                {candidates.map((item) => (
                  <option value={item.id} key={item.id}>
                    {new Date(item.createdAt).toLocaleString(locale)} · {t(label(item.status))}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        {!comparison && (
          <p className="scenario-help">{t('No baseline.')}</p>
        )}
        {comparison && <ComparisonTable comparison={comparison} />}
      </section>
    </section>
  );
}

function ComparisonTable({ comparison }: { comparison: RunComparison }) {
  const { t } = useI18n();
  if (!comparison.changed) {
    return (
      <p className="comparison-same">
        <span className="status passed">{t('Passed')}</span>{' '}
        {t('No differences after ignoring volatile fields.')}
      </p>
    );
  }
  return (
    <div className="compare-table">
      <div className="compare-row compare-head">
        <span>{t('Step')}</span>
        <span>{t('Baseline')}</span>
        <span>{t('Current')}</span>
        <span>{t('Difference')}</span>
      </div>
      {comparison.rows.map((row) => (
        <div className={`compare-row ${row.changed ? 'changed' : ''}`} key={row.key}>
          <span className="compare-step">
            <strong>{row.key}</strong>
            <small>{row.operation}</small>
          </span>
          <span>
            <span className={`status ${row.baselineStatus}`}>
              {t(label(row.baselineStatus))}
            </span>{' '}
            <code>{show(row.baselineActual)}</code>
          </span>
          <span>
            <span className={`status ${row.currentStatus}`}>{t(label(row.currentStatus))}</span>{' '}
            <code>{show(row.currentActual)}</code>
          </span>
          <span className="compare-change">
            {row.changed ? t('Changed') : t('Same')}
            {row.reasons.includes('expected') && (
              <small>
                {t('Expected value')}: {show(row.baselineExpected)} → {show(row.currentExpected)}
              </small>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}
