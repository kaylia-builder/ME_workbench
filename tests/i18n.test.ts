import { describe, it, expect } from 'vitest';
import { catalogs, locales } from '../src/i18n/catalog';
import { detectLocale, translate } from '../src/i18n';

describe('five-language interface', () => {
  it('provides the same nonempty keys in all five catalogs', () => {
    const keys = Object.keys(catalogs.en).sort();
    expect(keys.length).toBeGreaterThan(180);
    for (const locale of locales) {
      expect(Object.keys(catalogs[locale]).sort()).toEqual(keys);
      expect(Object.values(catalogs[locale]).every((value) => value.trim().length > 0)).toBe(true);
    }
  });
  it('detects language variants and uses English for unsupported languages', () => {
    expect(['zh-HK', 'pt-BR', 'es-MX', 'de-AT', 'fr-FR'].map(detectLocale)).toEqual([
      'zh-CN',
      'pt',
      'es',
      'de',
      'en',
    ]);
  });
  it('translates reports while preserving field paths and user names literally', () => {
    expect(
      translate('Value at "result.value" does not match the expectation.', {}, 'zh-CN')
    ).toContain('result.value');
    expect(translate('Delete confirmation', { name: '<my-test>' }, 'de')).toContain('<my-test>');
    expect(translate('Assertion passed.', {}, 'es')).toBe('Aserción aprobada.');
    expect(translate('Unknown upstream node message', {}, 'pt')).toBe(
      'Unknown upstream node message'
    );
    expect(translate('ME node returned HTTP 503.', {}, 'de')).toContain('503');
  });
});
