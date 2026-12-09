import { Database, ExternalLink, Settings2 } from 'lucide-react';
import type { Locale } from '../i18n';
import { languageNames, locales, useI18n } from '../i18n';
import { Button } from './ui/button';
import { InfoTip } from './ui/info';

export function Settings({
  locale,
  onLocale,
  signer,
  sandbox,
  onSandbox,
  onAdvanced,
}: {
  locale: Locale;
  onLocale: (locale: Locale) => void;
  signer: { configured: boolean; address?: string } | null;
  sandbox: boolean;
  onSandbox: (value: boolean) => void;
  onAdvanced: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="settings-grid">
      <section className="panel settings-panel" aria-label={t('Network')}>
        <h2>
          <Database size={17} /> {t('Network')}
        </h2>
        <dl className="environment-details">
          <div>
            <span>{t('ME EVM testnet')}</span>
            <code>400</code>
          </div>
          <div>
            <span>{t('EVM RPC')}</span>
            <code>118.175.0.249:8545</code>
          </div>
          <div>
            <span>{t('ME Hub')}</span>
            <code>mechain_400-1</code>
          </div>
          <div>
            <span>{t('Hub RPC')}</span>
            <code>beta-hub-26657.explorer-testnet.me</code>
          </div>
        </dl>
      </section>

      <section className="panel settings-panel" aria-label={t('Signing account')}>
        <h2>
          <Settings2 size={17} /> {t('Signing account')}
        </h2>
        <code className="settings-address">
          {signer?.address ?? (signer ? t('Not configured') : t('Loading…'))}
        </code>
        <p className="field-note">{t('Writes are signed by this testnet account.')}</p>
      </section>

      <section className="panel settings-panel" aria-label={t('Language')}>
        <h2>{t('Language')}</h2>
        <label className="field">
          <span className="sr-only">{t('Language')}</span>
          <select value={locale} onChange={(event) => onLocale(event.target.value as Locale)}>
            {locales.map((code) => (
              <option key={code} value={code} lang={code}>
                {languageNames[code]}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="panel settings-panel" aria-label={t('Sandbox')}>
        <h2>
          {t('Sandbox')}{' '}
          <InfoTip>
            <p>
              {t(
                'Sandbox operations run only in this workspace and never send an ME transaction.'
              )}
            </p>
          </InfoTip>
        </h2>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={sandbox}
            onChange={(event) => onSandbox(event.target.checked)}
          />
          <span>{t('Enable sandbox operations')}</span>
        </label>
        <Button variant="secondary" onClick={onAdvanced}>
          <ExternalLink size={15} /> {t('Open advanced')}
        </Button>
      </section>
    </div>
  );
}
