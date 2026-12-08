import { useState } from 'react';
import type { FunctionFragment } from 'ethers';
import { ERC20_READ_ABI, readFunctions, contractInput } from '../../shared/contracts';
import type { Execution } from '../../shared/types';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { Button } from './ui/button';

export function ContractReader({
  online,
  onUpdated,
  onSave,
}: {
  online: boolean;
  onUpdated: () => Promise<unknown>;
  onSave: (value: Execution) => void;
}) {
  const { t } = useI18n();
  const [abiText, setAbiText] = useState('');
  const [functions, setFunctions] = useState<FunctionFragment[]>([]);
  const [signature, setSignature] = useState('');
  const [address, setAddress] = useState('');
  const [height, setHeight] = useState('');
  const [args, setArgs] = useState<string[]>([]);
  const [result, setResult] = useState<Execution | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fn = functions.find((item) => item.format('sighash') === signature);
  function choose(item: FunctionFragment) {
    setSignature(item.format('sighash'));
    setArgs(item.inputs.map((param) => (param.type === 'bool' ? 'false' : '')));
    setResult(null);
  }
  function load(text = abiText) {
    setError('');
    setResult(null);
    setFunctions([]);
    try {
      let value: unknown;
      try {
        value = JSON.parse(text);
      } catch {
        throw new Error('Invalid ABI JSON.');
      }
      const methods = readFunctions(value);
      setFunctions(methods);
      choose(methods[0]);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function query() {
    if (busy || !fn) return;
    setBusy(true);
    setResult(null);
    setError('');
    try {
      const values = fn.inputs.map((param, index) => {
        if (param.baseType === 'array' || param.baseType === 'tuple') {
          try {
            return JSON.parse(args[index]);
          } catch {
            throw new Error('Array and tuple arguments must be valid JSON.');
          }
        }
        if (param.type === 'bool') return args[index] === 'true';
        return param.type === 'string' ? args[index] : args[index].trim();
      });
      const input = {
        address: address.trim(),
        abi: [JSON.parse(fn.format('json'))],
        method: signature,
        args: values,
        ...(height.trim() ? { blockHeight: height.trim() } : {}),
      };
      contractInput(input);
      setResult(await api<Execution>('/execute', 'POST', { operation: 'me.evm.read', input }));
      await onUpdated().catch(() => undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="contract-reader panel" aria-label={t('Contract query')}>
      <h2>{t('Read a deployed contract')}</h2>
      <p className="scenario-help">
        {t(
          'ME EVM testnet · chain ID 400. Reading needs no wallet or test tokens. An ABI alone does not deploy a contract.'
        )}
      </p>
      <fieldset className="transfer-fields" disabled={busy}>
        <label className="field">
          {t('ABI file')}
          <input
            type="file"
            accept=".json,application/json"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (!file) return;
              setError('');
              setResult(null);
              setFunctions([]);
              setBusy(true);
              try {
                if (file.size > 64 * 1024) throw new Error('ABI file must be 64 KB or smaller.');
                const text = await file.text();
                setAbiText(text);
                load(text);
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        <label className="field">
          {t('Contract ABI')}
          <textarea
            className="scenario-json"
            value={abiText}
            spellCheck={false}
            onChange={(event) => {
              setAbiText(event.target.value);
              setFunctions([]);
              setResult(null);
            }}
          />
        </label>
        <div className="transfer-actions">
          <Button variant="secondary" onClick={() => load()} disabled={!abiText.trim()}>
            {t('Load ABI')}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const text = JSON.stringify(ERC20_READ_ABI, null, 2);
              setAbiText(text);
              load(text);
            }}
          >
            {t('Use ERC20 read methods')}
          </Button>
        </div>
        {fn && (
          <div className="contract-methods">
            <p className="scenario-help">
              {t('Only view and pure methods are listed. State-changing methods are unavailable.')}
            </p>
            <label className="field">
              {t('Contract address')}
              <input
                placeholder="0x…"
                value={address}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => {
                  setAddress(event.target.value);
                  setResult(null);
                }}
              />
            </label>
            <label className="field">
              {t('Read method')}
              <select
                value={signature}
                onChange={(event) =>
                  choose(functions.find((item) => item.format('sighash') === event.target.value)!)
                }
              >
                {functions.map((item) => (
                  <option value={item.format('sighash')} key={item.format('sighash')}>
                    {item.format('sighash')}
                  </option>
                ))}
              </select>
            </label>
            {fn.inputs.map((param, index) => (
              <label className="field" key={`${signature}-${index}`}>
                {param.name || `${t('Argument')} ${index + 1}`} ({param.format('sighash')})
                {param.type === 'bool' ? (
                  <select
                    value={args[index]}
                    onChange={(event) => {
                      setArgs((all) =>
                        all.map((value, i) => (i === index ? event.target.value : value))
                      );
                      setResult(null);
                    }}
                  >
                    <option value="false">false</option>
                    <option value="true">true</option>
                  </select>
                ) : (
                  <input
                    value={args[index]}
                    spellCheck={false}
                    onChange={(event) => {
                      setArgs((all) =>
                        all.map((value, i) => (i === index ? event.target.value : value))
                      );
                      setResult(null);
                    }}
                  />
                )}
              </label>
            ))}
            <label className="field">
              {t('Block height (optional)')}
              <input
                value={height}
                placeholder={t('Latest block')}
                inputMode="numeric"
                onChange={(event) => {
                  setHeight(event.target.value);
                  setResult(null);
                }}
              />
            </label>
            <Button disabled={!online || !address.trim() || busy} onClick={() => void query()}>
              {busy ? t('Executing…') : t('Query contract')}
            </Button>
            {!online && (
              <p className="field-error">
                {t('The workspace API is disconnected. Reconnect before checking the network.')}
              </p>
            )}
          </div>
        )}
      </fieldset>
      {error && (
        <p className="field-error" role="alert">
          {t(error)}
        </p>
      )}
      {result && (
        <section className="contract-result" aria-label={t('Contract result')}>
          <h3>{t('Contract result')}</h3>
          <pre>
            {JSON.stringify((result.output.result as Record<string, unknown>).value, null, 2)}
          </pre>
          <p className="scenario-help">
            {t('Block height')}:{' '}
            {String((result.output.result as Record<string, unknown>).blockHeight)} ·{' '}
            {result.durationMs} ms
          </p>
          <details className="raw-response">
            <summary>{t('View raw response')}</summary>
            <pre>{JSON.stringify(result.output, null, 2)}</pre>
          </details>
          <Button onClick={() => onSave(result)}>{t('Save as Test')}</Button>
        </section>
      )}
    </section>
  );
}
