import { useSyncExternalStore } from 'react';
import { catalogs, locales, type Locale } from './catalog';
export { locales, languageNames, type Locale } from './catalog';

export function detectLocale(language: string): Locale {
  const base = language.toLowerCase().split('-')[0];
  return base === 'zh' ? 'zh-CN' : base === 'pt' || base === 'es' || base === 'de' ? base : 'en';
}
function initialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = localStorage.getItem('me-workbench.language');
    if (locales.includes(saved as Locale)) return saved as Locale;
  } catch {
    /* Restricted storage: the selector still works in memory. */
  }
  return detectLocale(navigator.language);
}
let current = initialLocale();
const listeners = new Set<() => void>();
export function setLocale(locale: Locale) {
  if (!locales.includes(locale)) return;
  current = locale;
  try {
    localStorage.setItem('me-workbench.language', locale);
  } catch {
    /* Keep in-memory selection. */
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
    document.title = `ME Workbench — ${translate('Developer workspace', {}, locale)}`;
  }
  listeners.forEach((listener) => listener());
}
export function translate(
  key: string,
  params: Record<string, string | number> = {},
  locale: Locale = current
): string {
  let result = catalogs[locale][key] ?? key;
  const mismatch = /^Value at "(.+)" does not match the expectation\.$/.exec(key);
  const missing = /^Path "(.+)" does not exist\.$/.exec(key);
  const http = /^ME node returned HTTP (\d+)\.$/.exec(key);
  const network = /^Wrong ME network: expected (.+), received (.+)\.$/.exec(key);
  if (http) {
    result = locale === 'en' ? key : catalogs[locale]['Node HTTP error'];
    params = { ...params, status: http[1] };
  }
  if (network) {
    result = locale === 'en' ? key : catalogs[locale]['Wrong network error'];
    params = { ...params, expected: network[1], actual: network[2] };
  }
  if (mismatch || missing) {
    result = catalogs[locale][mismatch ? 'Assertion mismatch' : 'Missing response path'];
    params = { ...params, path: (mismatch ?? missing)![1] };
  }
  return result.replace(/\{(\w+)\}/g, (token, name: string) => String(params[name] ?? token));
}
export function useI18n() {
  const locale = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => current,
    () => 'en' as Locale
  );
  return {
    locale,
    setLocale,
    t: (key: string, params?: Record<string, string | number>) => translate(key, params, locale),
  };
}
if (typeof document !== 'undefined') {
  document.documentElement.lang = current;
  document.title = `ME Workbench — ${translate('Developer workspace')}`;
}
