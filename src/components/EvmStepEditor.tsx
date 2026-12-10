import { useEffect, useState } from 'react';
import type { ContractMethod, Operation, SavedContract } from '../../shared/types';
import { api } from '../api/client';
import { useI18n } from '../i18n';

export function EvmStepEditor({
  contracts,
  inputText,
  previous,
  onChange,
}: {
  contracts: SavedContract[];
  inputText: string;
  previous: { id: string; operation: Operation }[];
  onChange: (patch: { operation?: Operation; inputText?: string }) => void;
}) {
  const { t } = useI18n();
  const parsed = (() => {
    try {
      const value = JSON.parse(inputText);
      return value && typeof value === 'object' && !Array.isArray(value)
        ? (value as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  })();
  const address = typeof parsed?.address === 'string' ? parsed.address : '';
  const contract = contracts.find(
    (item) => item.address.toLowerCase() === address.toLowerCase()
  );
  const [methods, setMethods] = useState<ContractMethod[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!contract) {
      setMethods([]);
      return;
    }
    setLoading(true);
    void api<{ methods: ContractMethod[] }>(`/contracts/${contract.id}/methods`)
      .then((data) => setMethods(data.methods))
      .catch(() => setMethods([]))
      .finally(() => setLoading(false));
  }, [contract?.id]);

  if (!parsed || !contract) {
    return (
      <label className="field">
        {t('Parameters')}
        <textarea
          aria-label={t('Parameters')}
          className="scenario-json"
          value={inputText}
          onChange={(event) => onChange({ inputText: event.target.value })}
          spellCheck={false}
        />
      </label>
    );
  }

  const method = methods.find((item) => item.signature === parsed.method);
  const args = Array.isArray(parsed.args) ? parsed.args : [];
  const literal = (value: unknown) =>
    typeof value === 'string' ? value : JSON.stringify(value) ?? '';

  function update(patch: Record<string, unknown>) {
    const next = { ...parsed, ...patch };
    onChange({ inputText: JSON.stringify(next, null, 2) });
  }

  function chooseMethod(next: ContractMethod) {
    onChange({
      operation: next.kind === 'write' ? 'me.evm.write' : 'me.evm.read',
      inputText: JSON.stringify(
        {
          address: contract!.address,
          abi: [next.abi],
          method: next.signature,
          args: next.inputs.map(() => ''),
          ...(next.kind === 'write' ? { confirm: true } : {}),
        },
        null,
        2
      ),
    });
  }

  function changeArg(index: number, value: unknown) {
    update({ args: nextArgs(index, value) });
  }
  function nextArgs(index: number, value: unknown) {
    const next = [...args];
    next[index] = value;
    return next;
  }
  function literalValue(inputType: string, value: string) {
    if (inputType === 'bool') return value === 'true';
    if (inputType.endsWith('[]') || inputType.startsWith('tuple')) {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  }

  return (
    <>
      <label className="field">
        {t('Contract')}
        <select
          value={contract.id}
          onChange={(event) => {
            const next = contracts.find((item) => item.id === event.target.value);
            if (!next) return;
            onChange({
              inputText: JSON.stringify(
                { ...parsed, address: next.address },
                null,
                2
              ),
            });
          }}
        >
          {contracts.map((item) => (
            <option value={item.id} key={item.id}>
              {item.name} · {item.address.slice(0, 6)}…{item.address.slice(-4)}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        {t('Method')}
        <select
          value={method?.signature ?? ''}
          disabled={loading || !methods.length}
          onChange={(event) => {
            const next = methods.find((item) => item.signature === event.target.value);
            if (next) chooseMethod(next);
          }}
        >
          {!method && <option value="">{t('Select method')}</option>}
          {methods.map((item) => (
            <option value={item.signature} key={item.signature}>
              {item.kind === 'write' ? `${t('Write')} · ` : ''}
              {item.signature}
            </option>
          ))}
        </select>
      </label>
      {method?.inputs.map((input, index) => {
        const value = args[index];
        const reference =
          value && typeof value === 'object' && !Array.isArray(value) && '$ref' in value
            ? String((value as { $ref: unknown }).$ref)
            : '';
        const options = previous.flatMap((step) => [
          `${step.id}.result.value`,
          ...(step.operation === 'me.evm.write' ? [`${step.id}.transaction.hash`] : []),
        ]);
        return (
          <div className="field" key={`${method.signature}-${index}`}>
            <span>
              {input.name} ({input.type})
            </span>
            <div className="field-row">
              <label className="field">
                <span className="sr-only">{t('Reference')}</span>
                <select
                  aria-label={`${t('Reference')} ${input.name}`}
                  value={reference}
                  onChange={(event) =>
                    changeArg(
                      index,
                      event.target.value ? { $ref: event.target.value } : ''
                    )
                  }
                >
                  <option value="">{t('Literal')}</option>
                  {options.map((path) => (
                    <option value={path} key={path}>
                      {path}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="sr-only">{input.name}</span>
                {input.type === 'bool' ? (
                  <select
                    disabled={Boolean(reference)}
                    value={value === true ? 'true' : 'false'}
                    onChange={(event) => changeArg(index, event.target.value === 'true')}
                  >
                    <option value="false">false</option>
                    <option value="true">true</option>
                  </select>
                ) : (
                  <input
                    aria-label={input.name}
                    placeholder={t('Value')}
                    disabled={Boolean(reference)}
                    value={reference ? '' : literal(value)}
                    onChange={(event) =>
                      changeArg(index, literalValue(input.type, event.target.value))
                    }
                  />
                )}
              </label>
            </div>
          </div>
        );
      })}
    </>
  );
}
