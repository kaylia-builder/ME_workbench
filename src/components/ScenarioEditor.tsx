import { useEffect, useState } from 'react';
import {
  networkForOperation,
  scenarioOperations,
  type Assertion,
  type ContractMethod,
  type SavedContract,
  type SavedTest,
  type ScenarioStep,
  type TestRun,
} from '../../shared/types';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';
import { TransactionCheck } from './TransactionCheck';
import { InfoTip } from './ui/info';
import { FailureSummary } from './FailureSummary';
import { EvmStepEditor } from './EvmStepEditor';
import { executionSigner } from '../lib/failure';

type Draft = Omit<ScenarioStep, 'input' | 'assertion'> & {
  inputText: string;
  path: string;
  operator: Assertion['operator'];
  expectedText: string;
};
const draft = (step: ScenarioStep): Draft => ({
  id: step.id,
  operation: step.operation,
  inputText: JSON.stringify(step.input, null, 2),
  path: step.assertion.path,
  operator: step.assertion.operator,
  expectedText: JSON.stringify(step.assertion.expected, null, 2) ?? 'null',
});
export function ScenarioEditor({
  test,
  run,
  contracts = [],
  onUpdated,
}: {
  test: SavedTest;
  run?: TestRun;
  contracts?: SavedContract[];
  onUpdated: () => Promise<unknown>;
}) {
  const { t } = useI18n();
  const [name, setName] = useState(test.name);
  const [steps, setSteps] = useState<Draft[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addContractId, setAddContractId] = useState('');
  const [addMethods, setAddMethods] = useState<ContractMethod[]>([]);
  const [addMethod, setAddMethod] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  useEffect(() => {
    setName(test.name);
    setSteps(test.steps!.map(draft));
    setError('');
  }, [test]);
  const real = test.operation.startsWith('me.');
  const hasWrite = steps.some((step) => step.operation === 'me.evm.write');
  const evmScenario = networkForOperation(test.operation) === 'me-evm-400';
  const allowed = scenarioOperations.filter(
    (op) => networkForOperation(op.id) === networkForOperation(test.operation)
  );
  function change(index: number, patch: Partial<Draft>) {
    setSteps((current) =>
      current.map((step, i) => {
        if (i !== index) return step;
        const next = { ...step, ...patch };
        if (patch.operation && patch.operation !== step.operation) {
          next.path = 'result.value';
          next.operator = 'equals';
          next.expectedText = patch.operation === 'me.evm.write' ? '"success"' : '""';
        }
        return next;
      })
    );
  }
  function referencePaths(index: number) {
    return steps.slice(0, index).flatMap((step) => [
      `${step.id}.result.value`,
      ...(step.operation === 'me.evm.write' ? [`${step.id}.transaction.hash`] : []),
    ]);
  }
  function expectedReference(step: Draft) {
    try {
      const value = JSON.parse(step.expectedText);
      return value &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        typeof (value as { $ref?: unknown }).$ref === 'string'
        ? String((value as { $ref: string }).$ref)
        : '';
    } catch {
      return '';
    }
  }
  function move(index: number, delta: number) {
    setSteps((current) => {
      const next = [...current];
      [next[index], next[index + delta]] = [next[index + delta], next[index]];
      return next;
    });
  }
  function serialize(): ScenarioStep[] {
    return steps.map((step) => {
      let input: unknown;
      let expected: unknown;
      try {
        input = JSON.parse(step.inputText);
        expected = step.operator === 'exists' ? null : JSON.parse(step.expectedText);
      } catch {
        throw new Error('Invalid JSON. Check request parameters.');
      }
      if (!input || typeof input !== 'object' || Array.isArray(input))
        throw new Error('Parameters must be a JSON object.');
      return {
        id: step.id,
        operation: step.operation,
        input: input as Record<string, unknown>,
        assertion: { path: step.path, operator: step.operator, expected },
      };
    });
  }
  async function loadAddMethods(contractId: string) {
    setAddLoading(true);
    setAddMethods([]);
    try {
      const data = await api<{ methods: ContractMethod[] }>(
        `/contracts/${contractId}/methods`
      );
      setAddMethods(data.methods);
      const first = data.methods.find((item) => item.kind === 'read') ?? data.methods[0];
      setAddMethod(first?.signature ?? '');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setAddLoading(false);
    }
  }

  function openContractStep() {
    if (!contracts.length || !evmScenario) return;
    const contract = contracts[0];
    setAddOpen(true);
    setAddContractId(contract.id);
    setAddMethod('');
    setError('');
    void loadAddMethods(contract.id);
  }

  function addContractStepNow() {
    const contract = contracts.find((item) => item.id === addContractId);
    const method = addMethods.find((item) => item.signature === addMethod);
    if (!contract || !method) return;
    const write = method.kind === 'write';
    setSteps((current) => [
      ...current,
      draft({
        id: `step_${crypto.randomUUID().slice(0, 8)}`,
        operation: write ? 'me.evm.write' : 'me.evm.read',
        input: {
          address: contract.address,
          abi: [method.abi],
          method: method.signature,
          args: method.inputs.map(() => ''),
          ...(write ? { confirm: true } : {}),
        },
        assertion: {
          path: 'result.value',
          operator: 'equals',
          expected: write ? 'success' : '',
        },
      }),
    ]);
    setAddOpen(false);
  }

  async function save(andRun = false) {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await api(`/scenarios/${test.id}`, 'PUT', { name, steps: serialize() });
      if (andRun) await api(`/tests/${test.id}/run`, 'POST');
      await onUpdated();
      setConfirm(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="scenario-editor">
      <fieldset disabled={busy}>
        <label className="field">
          {t('Scenario name')}
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
        </label>
        <div className="card-title-row">
          <span className="field-note">{t('Steps')}</span>
          <InfoTip>
            <p>
              {t(
                'Steps run in order. A failure skips every remaining step. No rollback is performed.'
              )}
            </p>
            <p>
              {t('Reference an earlier response with')}{' '}
              <code>{'{"$ref":"step1.result.value"}'}</code>
            </p>
          </InfoTip>
        </div>
        {steps.map((step, index) => (
          <section className="scenario-step" key={step.id} aria-label={`${t('Step')} ${index + 1}`}>
            <div className="step-heading">
              <strong>
                {t('Step')} {index + 1}
              </strong>
              <code>{step.id}</code>
              {step.operation === 'me.evm.write' && (
                <span className="step-tag">{t('On-chain')}</span>
              )}
              <div className="step-actions">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={index === 0 || busy}
                  onClick={() => move(index, -1)}
                >
                  {t('Move up')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={index === steps.length - 1 || busy}
                  onClick={() => move(index, 1)}
                >
                  {t('Move down')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={steps.length === 1 || busy}
                  onClick={() => setSteps((current) => current.filter((_, i) => i !== index))}
                >
                  {t('Remove step')}
                </Button>
              </div>
            </div>
            {step.operation.startsWith('me.evm.') && contracts.length ? (
              <EvmStepEditor
                contracts={contracts}
                inputText={step.inputText}
                previous={steps.slice(0, index).map((item) => ({
                  id: item.id,
                  operation: item.operation,
                }))}
                onChange={(patch) => change(index, patch)}
              />
            ) : (
              <>
                <label className="field">
                  {t('Operation')}
                  <select
                    value={step.operation}
                    onChange={(e) => {
                      const op = allowed.find((op) => op.id === e.target.value)!;
                      change(index, { operation: op.id, inputText: op.input });
                    }}
                  >
                    {allowed.map((op) => (
                      <option value={op.id} key={op.id}>
                        {op.id} — {t(op.name)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  {t('Parameters')}
                  <textarea
                    aria-label={t('Parameters')}
                    className="scenario-json"
                    value={step.inputText}
                    onChange={(e) => change(index, { inputText: e.target.value })}
                    spellCheck={false}
                  />
                </label>
              </>
            )}
            <div className="field-row">
              <label className="field">
                {t('Response path')}
                <input
                  value={step.path}
                  onChange={(e) => change(index, { path: e.target.value })}
                />
              </label>
              <label className="field operator-field">
                {t('Condition')}
                <select
                  value={step.operator}
                  onChange={(e) => change(index, { operator: e.target.value as Draft['operator'] })}
                >
                  <option value="equals">{t('Equals')}</option>
                  <option value="exists">{t('Exists')}</option>
                  <option value="gte">{t('Greater than or equal')}</option>
                </select>
              </label>
            </div>
            {step.operator !== 'exists' && (
              <>
                <label className="field">
                  {t('Expected reference')}
                  <select
                    aria-label={t('Expected reference')}
                    value={expectedReference(step)}
                    onChange={(e) =>
                      change(index, {
                        expectedText: e.target.value
                          ? JSON.stringify({ $ref: e.target.value }, null, 2)
                          : 'null',
                      })
                    }
                  >
                    <option value="">{t('Literal')}</option>
                    {referencePaths(index).map((path) => (
                      <option value={path} key={path}>
                        {path}
                      </option>
                    ))}
                  </select>
                </label>
                {expectedReference(step) ? (
                  <p className="field-note">
                    <code>{expectedReference(step)}</code>
                  </p>
                ) : (
                  <label className="field">
                    {t('Expected value')}
                    <textarea
                      aria-label={t('Expected value')}
                      className="scenario-json"
                      value={step.expectedText}
                      onChange={(e) => change(index, { expectedText: e.target.value })}
                      spellCheck={false}
                    />
                  </label>
                )}
              </>
            )}
          </section>
        ))}
        <div className="scenario-actions">
          <Button
            variant="secondary"
            disabled={busy || !evmScenario || !contracts.length || steps.length >= 20}
            onClick={openContractStep}
          >
            {t('Add contract step')}
          </Button>
          <Button
            variant="secondary"
            disabled={busy || steps.length >= 20}
            onClick={() =>
              setSteps((current) => [
                ...current,
                draft({
                  id: `step_${crypto.randomUUID().slice(0, 8)}`,
                  operation: allowed[0].id,
                  input: JSON.parse(allowed[0].input),
                  assertion: { path: 'result.value', operator: 'exists', expected: null },
                }),
              ])
            }
          >
            {t('Add step')}
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => void save()}>
            {t('Save changes')}
          </Button>
          <Button
            disabled={busy}
            onClick={() => {
              setError('');
              setConfirm(true);
            }}
          >
            {busy ? t('Executing…') : t('Run scenario')}
          </Button>
        </div>
      </fieldset>
      {error && (
        <p className="field-error" role="alert">
          {t(error)}
        </p>
      )}
      {run?.steps && (
        <section className="scenario-report" aria-label={t('Step report')}>
          <h3>{t('Latest result')}</h3>
          <p className={`status ${run.status}`}>
            {t(run.status[0].toUpperCase() + run.status.slice(1))}
          </p>
          {(() => {
            const signer = [
              ...run.steps.map((step) => executionSigner(step.execution)),
              executionSigner(run.execution),
            ].find(Boolean);
            return signer ? (
              <p className="run-signer">
                {t('Executed as')} <code>{signer}</code>
              </p>
            ) : null;
          })()}
          <FailureSummary run={run} />
          {run.steps.map((step, index) => (
            <div className={`step-result ${step.status}`} key={step.stepId}>
              <div className="step-heading">
                <strong>
                  {t('Step')} {index + 1} · {step.stepId}
                </strong>
                <span className={`status ${step.status}`}>
                  {t(step.status[0].toUpperCase() + step.status.slice(1))}
                </span>
              </div>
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
                                : run.snapshot.steps?.[index].assertion.expected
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
              {step.execution?.output.transaction ? (
                <p className="scenario-help">
                  {t('Transaction hash')}:{' '}
                  <code>
                    {String(
                      (step.execution.output.transaction as Record<string, unknown>).hash ?? '—'
                    )}
                  </code>
                </p>
              ) : null}
              {step.status === 'pending' && step.execution?.output.transaction ? (
                <TransactionCheck
                  hash={String(
                    (step.execution.output.transaction as Record<string, unknown>).hash ?? ''
                  )}
                  onConfirmed={() => void onUpdated()}
                />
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
          ))}
        </section>
      )}
      <Dialog
        open={addOpen}
        onOpenChange={(value) => !addLoading && setAddOpen(value)}
        title={t('Add contract step')}
        description={t('Choose a contract and method.')}
      >
        <label className="field">
          {t('Contract')}
          <select
            value={addContractId}
            onChange={(event) => {
              setAddContractId(event.target.value);
              setAddMethod('');
              void loadAddMethods(event.target.value);
            }}
          >
            {contracts.map((contract) => (
              <option value={contract.id} key={contract.id}>
                {contract.name} · {contract.address.slice(0, 6)}…{contract.address.slice(-4)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          {t('Method')}
          <select
            value={addMethod}
            disabled={addLoading || !addMethods.length}
            onChange={(event) => setAddMethod(event.target.value)}
          >
            {addMethods.map((method) => (
              <option value={method.signature} key={method.signature}>
                {method.kind === 'write' ? `${t('Write')} · ` : ''}
                {method.signature}
              </option>
            ))}
          </select>
        </label>
        <div className="dialog-actions">
          <Button variant="secondary" disabled={addLoading} onClick={() => setAddOpen(false)}>
            {t('Cancel')}
          </Button>
          <Button
            disabled={addLoading || !addMethod}
            onClick={addContractStepNow}
          >
            {t('Add step')}
          </Button>
        </div>
      </Dialog>
      <Dialog
        open={confirm}
        onOpenChange={(value) => !busy && setConfirm(value)}
        title={t('Run scenario')}
        description={hasWrite ? t('Signs real transactions.') : t('Runs all steps.')}
      >
        <p>
          {t('Steps')}: {steps.length} · {real ? t('ME testnet') : t('Local simulator')}
        </p>
        {error && (
          <p className="field-error" role="alert">
            {t(error)}
          </p>
        )}
        <div className="dialog-actions">
          <Button variant="secondary" disabled={busy} onClick={() => setConfirm(false)}>
            {t('Cancel')}
          </Button>
          <Button disabled={busy} onClick={() => void save(true)}>
            {busy ? t('Executing…') : t('Confirm and run')}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
