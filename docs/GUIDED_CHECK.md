# First-use network check

Updated December 2, 2026. The default Workbench now offers a guided network check. Advanced workspace retains JSON requests, response history, local examples, and custom assertions.

## Task for a first-time tester

Give the tester only this goal first:

> Find out which ME network the node reports, save a repeatable check, and run it again.

Observe whether they can finish within three minutes without verbal instructions. Record where they pause, what they expect each button to do, and whether they can explain what a passing result proves. A successful automated test is not evidence that a person finds this useful.

If the official node is unreachable, record a connectivity blocker separately. Do not score an unavailable node as a successful onboarding session or substitute a local simulator response for a real ME result.

## Implemented path

1. **Check ME network** requests `me.status` with `{}`. After a successful verified response, show network identity, reported block height, node catching-up status, and query time. Raw JSON is collapsed under View raw response.
2. **Save network check** creates a named single-operation test with `result.network` Equals `"mechain_400-1"`. A name is optional; the current interface language supplies the default. The user does not need to enter JSON or select an assertion path. Block height is deliberately excluded from this equality assertion.
3. **Run saved check** calls the existing test-run endpoint. Each rerun executes the adapter again. Show passed, assertion failed, or execution error separately. A request error clears the prior run result; a node execution error does not retain the previous green response summary.
4. **Open this check in Tests** opens the saved definition and ordinary report/editor. The test, execution records, and actual API-run reports use the existing file persistence. Reloading resets the guided panel, but saved tests remain accessible in Tests.

The check verifies the node's reported network identity and request connectivity. It does not establish contract correctness, wallet configuration, balances, continuous availability, or independent consensus/security of the chain. A node reporting `catchingUp: false` is displayed as that observation; it is not relabeled as a guarantee of chain freshness.

Advanced operation selection leaves the guide. The Advanced workspace button opens the currently selected ME query; choose counter operations explicitly to use the simulator. The Guided network check button returns to the ME status flow. The quick guide explains the same three steps. All new copy is available in the five interface languages.

## Verification and current limits

- TypeScript and production build passed. The 24 unit/API tests passed.
- 12 Chrome browser tests passed; 2 opt-in live checks were skipped in that suite. New first-use checks cover 1440px/390px, an actionable button within the first 844px screen, summary-first results, hidden raw JSON, default assertion persistence, changed-height reruns, error recovery, reopening a saved test, and five languages at 320px.
- The new browser success/error tests explicitly intercept network responses as UI fixtures. They do not certify live-node availability or persist fabricated test-run reports in the application store. Fixture-named saved definitions are deleted after each test.
- A separate actual request through `/api/execute` still returned `fetch failed` on December 2. The real happy path could not be reverified in this increment. A previous direct-node investigation failed during TLS establishment; that observation does not prove a global ME network outage.
- Desktop and phone first-use screenshots were visually inspected. Physical-device and unassisted human testing remain outstanding. The earlier generic landing-page design-gate limitations still apply; this increment is not a passing formal design audit.
