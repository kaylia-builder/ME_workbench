# Mobile workspace and testing handoff

Updated December 2, 2026 (Hong Kong time).

## What works on a phone

- The default [guided network check](GUIDED_CHECK.md) needs no JSON editing. Choose Advanced workspace for the operation selector and the manual workflows below.
- Use the Operation selector to choose `me.status`, `me.block`, or a local demo operation. ME queries remain read-only; local writes only change the simulated counter.
- Run an operation, read its response, and save it as a test.
- Open Tests, select a saved test or scenario, edit it, rerun it, and inspect the report. Tap Saved tests above the configuration to return to the collection. Creating a scenario opens its configuration automatically.
- Expected and actual values stack vertically. Fields and primary actions fit narrow screens, controls have larger touch targets, and form inputs use 16px text to avoid automatic iOS focus zoom.
- Select English, Simplified Chinese, Portuguese, Spanish, or German. The chosen language persists on this browser.
- Open the environment details and quick guide. Dismiss errors and switch operations after a failed query.

The desktop sidebar and two-column desktop layout are retained. This is a responsive browser interface, not an offline app; it needs the frontend and API to be reachable. Complex scenario authoring is available but is still more comfortable on a computer. Wallet signing and transfers are not implemented.

## How to access it

The development preview is at `http://127.0.0.1:5173` on the development computer. This address on a phone refers to the phone itself and will not open this computer's preview. A hosted test URL has not been deployed yet. A domain purchase is not necessary to test a hosted preview.

The current API binds to loopback and stores a shared workspace in a local JSON file. Public hosting needs a separate deployment review for API access and persistent workspace storage; do not simply expose the development API to the internet.

## Phone checklist for a teammate

Once a hosted preview link is available:

1. Open it in your normal phone browser. Record the phone model, browser, and language.
2. Switch languages and reload. Check that the selection persists and that controls and text stay inside the screen.
3. Select `me.status`, run it, and check for a response containing `mechain_400-1`. If the node cannot be reached, capture the error and report it separately from layout problems.
4. Save the successful response as a test. Open Tests, select it, and rerun it. Open the report and check the expected/actual values.
5. Tap Saved tests to go back, reload, and confirm the test is still present.
6. For a predictable failure, use the local demo: run `counter.get`, save its current value as a test, change the counter through `counter.set`, then rerun the saved test. Check that the report shows both values.
7. Test a multi-step scenario: change an expected value so a step fails and confirm later steps are skipped. Local writes are not rolled back automatically.
8. Try portrait and landscape, the guide, environment details, and opening/closing dialogs with the keyboard visible.

Send a short result: **action → expected → actual**, plus a screenshot and reproduction steps for each issue. No wallet or test funds are required for these checks.

## Verification and limits

- Production build and TypeScript checks passed; 19 unit/API tests passed.
- Chrome browser regression checks cover desktop and phone flows, touch input, saving/rerunning tests, failure reports, persistence, deletion, language switching, and error recovery. The mobile language/layout checks include 320px and 390px; test reports also cover 430px. Existing checks cover 768px, 1024px, and 1440px.
- The mobile live-node check is opt-in: `ME_LIVE_TEST=1 npm run test:e2e -- tests/e2e/mobile.spec.ts`. The December 2 attempt failed: the backend returned `fetch failed`, and a direct request to the official node failed during TLS connection establishment. The live save/rerun path was therefore not verified in this run. No simulated response is presented as a live-node success.
- Viewport/touch checks use desktop Chrome emulation. Physical iPhone/Android, Safari, virtual keyboard behavior, and mobile wallet interactions still need device testing.
- Phone workspace and report screenshots were visually reviewed. The generic landing-page design gate reported `GATE: OFF (no build active)` during this update; it is not a passing design audit. Earlier landing-page-specific findings remain documented in QA.md.
