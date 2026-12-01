# Interface Languages

The current interface supports English (`en`), Simplified Chinese (`zh-CN`), Portuguese (`pt`), Spanish (`es`) and German (`de`). Portuguese and Spanish use a general language catalog, without separate country variants.

Use the selector in the top bar. On first visit, the browser language selects a matching language; unsupported languages fall back to English. A manual choice takes precedence and is saved as `me-workbench.language` in browser localStorage. Restricted storage still permits in-memory switching. Page language, browser title and timestamps follow the selected language.

Translated content includes navigation, operation descriptions, request/test editors, dialogs, guides, empty states, confirmations, assertion outcomes and common application errors. Protocol identifiers, operation IDs, response paths, raw JSON, chain IDs, addresses, transaction references and saved test names remain unchanged. Unexpected third-party error messages retain their original wording for diagnosis rather than being inaccurately translated.

## Implementation

- `src/i18n/catalog.ts`: one English phrase key per row, with Chinese, Portuguese, Spanish and German translations. The English fallback is readable source text. Named placeholders preserve identifiers and user data without interpreting HTML.
- `src/i18n/index.ts`: reactive language selection, browser detection, local persistence and dynamic report-message translation. No translation API is called.
- UI components call `useI18n().t(...)`. Keep persisted report messages and payloads in their original format; translate their presentation so changing language does not rewrite tests or history.

## Verification

`npm test` includes catalog parity, language-variant detection, report interpolation and preservation of field paths/user names. `npm run test:e2e` exercises all five language choices, persistence after reload, dialogs, unchanged JSON, local execution, translated reports and responsive pages. Live ME testing remains opt-in with `ME_LIVE_TEST=1` and is independent of locale catalogs.

Translations are an initial product-language draft. Before public submission, a fluent reviewer should check terminology and tone, particularly Portuguese, Spanish and German. No region-specific translation variants have been commissioned.
