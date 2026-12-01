# December 1 Testing Handoff

Proposed working split: Kaylia owns core development and fixes; the teammate owns independent testing and submission-material preparation. Teammate availability and acceptance of this split still need confirmation. The previous frontend/backend division in TASKS.md is a historical planning baseline, not the current proposed assignment.

## Current product

- Real ME testnet read-only queries: network status and blocks, with chain-ID verification.
- Save and rerun single-operation tests; compare actual results with assertions.
- Multi-step scenarios, references to earlier step outputs, sequential execution, failure/error handling, skipped remaining steps, and persistent run snapshots.
- English, Simplified Chinese, Portuguese, Spanish and German interface choices.
- Local simulator examples remain clearly labeled. No wallet signing, transfers, balance queries, scenario import/export or two-run comparison yet.

## Please test today

Suggested time budget: 60–90 minutes. If time is limited, prioritize items 1–3 and report what could not be checked. Do not provide private keys or seed phrases. These checks require no wallet or test funds.

1. **Independent startup.** Pull the repository, or clone it if needed. Prefer Node.js 24. Run `npm ci`, then `npm run dev`, and open http://127.0.0.1:5173. Report every missing or confusing setup instruction. This URL runs on your own machine, not Kaylia's.
2. **Real ME query.** Select `me.status`, execute with `{}`, and verify `result.network` is `mechain_400-1`. Save as Test, rerun and reload. Change the expected string to `"wrong-network"` and rerun: it should fail and show the actual chain ID. If the node is unavailable, capture the error; a local simulated success would be a bug.
3. **Multi-step demo.** Select a local test and create a scenario. Run the default write-7/read-back steps. Add a third step. Change step 2's expected value to JSON number `8`: step 1 should pass, step 2 fail, and step 3 be skipped. Reload and reopen the scenario; its steps and latest report should remain.
4. **Editing and references.** Try adding, deleting and reordering steps. Use `{"$ref":"step1.result.value"}` as an expected value. References to later steps must be rejected. A missing response path must not produce a passing test. Local writes change shared demo state; they do not roll back automatically.
5. **Languages and clarity.** Switch all five languages and reload once to check persistence. JSON fields, operation IDs and your test names should remain unchanged. Note confusing explanations, untranslated interface labels, clipped text or unusable buttons. Review translation quality only for languages you know.
6. **Send findings.** Provide a short tested/not-tested checklist and any bugs. For each bug include reproduction steps, expected result, actual result, screenshot or recording, browser/OS, and whether it blocks the core workflow. Confirm how much time you can contribute to ongoing testing and later submission materials.

Detailed instructions: [ME queries](ME_READONLY.md), [scenarios](SCENARIOS.md), [languages](LANGUAGES.md).

## Existing developer checks

Before this handoff, typecheck/build and 19 unit/API tests passed. Four Chrome browser tests passed; the existing single-operation live-node browser test was skipped in that regular run. A separate actual two-step ME query verification passed after a temporary connectivity failure. Independent testing is still needed; these results do not certify all PRD requirements.

## Later submission work

Confirm the official checklist with Kaylia before preparing final materials. Proposed responsibilities include the test summary, project-description editing, demo script/video, screenshots and submission packaging. Do not publish or submit on behalf of the team without agreement. No final-material deadline is newly assigned by this handoff.
