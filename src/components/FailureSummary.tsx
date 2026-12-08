import type { TestRun } from '../../shared/types';
import { summarizeFailure } from '../lib/failure';
import { useI18n } from '../i18n';

const show = (value: unknown) => JSON.stringify(value) ?? '—';

export function FailureSummary({ run }: { run: TestRun }) {
  const { t } = useI18n();
  const summary = summarizeFailure(run);
  if (!summary) return null;
  return (
    <section className="failure-card" aria-label={t('Failure')}>
      <div className="failure-head">
        <span className="status error">
          {t(summary.kind === 'assertion' ? 'Assertion failed' : 'Execution failed')}
        </span>
        <strong>{summary.title}</strong>
        {summary.operation && <code>{summary.operation}</code>}
      </div>
      <dl className="failure-grid">
        {summary.expected !== undefined && (
          <div>
            <dt>{t('Expected value')}</dt>
            <dd>
              <code>{show(summary.expected)}</code>
            </dd>
          </div>
        )}
        {summary.actual !== undefined && (
          <div>
            <dt>{t('Actual value')}</dt>
            <dd>
              <code>{show(summary.actual)}</code>
            </dd>
          </div>
        )}
        {summary.txHash && (
          <div>
            <dt>{t('Transaction hash')}</dt>
            <dd>
              <code>{summary.txHash}</code>
            </dd>
          </div>
        )}
      </dl>
      <p className="failure-reason">{summary.reason}</p>
      <p className="failure-hint">{t(summary.hint)}</p>
    </section>
  );
}
