import { Capacitor } from '@capacitor/core';
import { useState, type FormEvent, type ReactNode } from 'react';
import { probeNativeConnection, setNativeConnection } from '../api/client';
import { languageNames, locales, useI18n, type Locale } from '../i18n';
import { Button } from './ui/button';

function savedServer() {
  try {
    return localStorage.getItem('me-workbench.server') ?? '';
  } catch {
    return '';
  }
}

export function NativeWorkspace({ children }: { children: ReactNode }) {
  const { t, locale, setLocale } = useI18n();
  const [url, setUrl] = useState(savedServer);
  const [token, setToken] = useState('');
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!Capacitor.isNativePlatform()) return children;

  async function connect(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const connection = await probeNativeConnection({ url, token });
      setNativeConnection(connection);
      setUrl(connection.url);
      setToken('');
      try {
        localStorage.setItem('me-workbench.server', connection.url);
      } catch {
        /* The server address can still be used for this session. */
      }
      setConnected(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not connect to the workspace server.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="native-shell">
      {connected ? (
        <>
          <div className="native-connection-bar">
            <span>{new URL(url).hostname}</span>
            <Button
              variant="ghost"
              onClick={() => {
                setNativeConnection(null);
                setConnected(false);
              }}
            >
              {t('Disconnect')}
            </Button>
          </div>
          {children}
        </>
      ) : (
        <main className="native-connect">
          <div className="native-connect-header">
            <span className="mono">ME Workbench</span>
            <select
              aria-label={t('Language')}
              value={locale}
              onChange={(event) => setLocale(event.target.value as Locale)}
            >
              {locales.map((item) => (
                <option key={item} value={item}>
                  {languageNames[item]}
                </option>
              ))}
            </select>
          </div>
          <h1>{t('Connect your workspace')}</h1>
          <p>{t('Run saved tests and read reports from your workspace server.')}</p>
          <form onSubmit={(event) => void connect(event)}>
            <fieldset className="transfer-fields" disabled={busy}>
              <label className="field">
                {t('Workspace server')}
                <input
                  type="url"
                  required
                  placeholder="https://your-workspace.example"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </label>
              <label className="field">
                {t('Workspace access token')}
                <input
                  type="password"
                  required
                  value={token}
                  onChange={(event) => setToken(event.target.value)}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </label>
              <p>
                {t(
                  'Use a server you trust. The access token stays in memory and is cleared when the app restarts or you disconnect.'
                )}
              </p>
              {error && (
                <p className="field-error" role="alert">
                  {t(error)}
                </p>
              )}
              <Button type="submit">{busy ? t('Connecting…') : t('Connect workspace')}</Button>
            </fieldset>
          </form>
          <p className="native-connect-note">
            {t(
              'No server yet? The desktop preview still works. A hosted workspace is required for this app.'
            )}
          </p>
        </main>
      )}
    </div>
  );
}
