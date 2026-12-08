# ME Workbench Two Person Task Plan

Historical frontend/backend split. For the latest proposed split (Kaylia: development and fixes; teammate: testing and submission materials) and December 1 handoff, see [TODAY.md](TODAY.md). Task statuses below have not been updated to certify later implementation; actual increment evidence is in ME_READONLY.md and SCENARIOS.md.

Updated November 30, 2026. Baseline: `338b609`. Internal MVP target: **December 12, 2026, 23:59 Hong Kong time (UTC+8)**. Official HARBOR submission deadline: **December 21, 2026, 15:59 UTC** (23:59 Hong Kong time). All dates below are in 2026, UTC+8. Start from the existing demo, not an empty repository.

> **Status note (2026-12-09).** This file is a historical planning baseline, not a live status board. Since November 30 the project has shipped real ME Hub reads, EVM contract reads, confirmed server-signed EVM writes with live transactions, multi-step scenarios, references, run snapshots, import/export, five languages, the mobile layout and the Capacitor shell. Assertions now include `equals`, `exists` and exact-integer `gte`. The contract reader can now create a two-step write-then-read scenario, and the Activity view lists runs with step and transaction details. Two-run comparison, Activity filtering/pagination, hash routing, and a dedicated pending-transaction state with auto-polling, a read-only confirmation lookup and local run reconciliation are now implemented. Still open: browser wallet, balance display, deployment UI, public hosting and CI. See [PLAN_2026-12-09.md](PLAN_2026-12-09.md) for the current order of work.

This is the authoritative task-status table. The [Chinese roadmap](ROADMAP.md) summarizes the schedule. The [English PRD](PRD.en.md) and [Chinese PRD](PRD.md) define acceptance. Replace A/B with names when roles are claimed. No GitHub issues or external assignments have been created.

## 1 Ownership

| Role | Responsibilities | Primary files |
| --- | --- | --- |
| A — Frontend and user workflow | Screens, browser-wallet UI if selected, browser tests, user instructions | `src/**`, `index.html`, `public/**`, `tests/e2e/**`, `playwright.config.ts` |
| B — ME integration and execution | Chain adapter, signing path, transaction lifecycle, runner, storage, API/runner tests | `server/**`, `shared/**`, `tests/api.test.ts`, `tests/runner.test.ts`, new backend tests |

B owns shared contracts and operation metadata; A reviews changes. Nominate one editor for each dependency/configuration change. Each task has one accountable owner and an estimated 2–4 hours of focused work. Estimates are assumptions, not measured implementation times. Split or report a task that exceeds four hours.

## 2 Existing Work

Reuse the React/Vite frontend, Fastify API, Workbench/Tests screens, local persistence, single-operation test editing/running, `equals`/`exists` assertions, and expected/actual results. Ten backend tests and two browser tests passed for phase one. Details: [DEMO.md](DEMO.md), [QA.md](QA.md).

These are simulator capabilities, not completed ME integration. Real queries, signing, transaction confirmation, multi-step scenarios, exact numeric comparison, references, import/export and multi-run comparison remain to be implemented or extended. No remaining-work task below is marked Done yet.

## 3 A Tasks

| ID | Task | Hours | Due | Depends on | Acceptance and evidence | PRD | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A01 | Split App into pages and reusable components/hooks | 2 | Dec 1 | Demo | Preserve current behavior; existing browser tests pass | F05, F07 | Not started |
| A02 | Environment and account settings UI | 2 | Dec 2 | B02 fixtures | Show network identifier, connectivity, public account/balance; distinguish demo/ME; cover disconnected/mismatch/loading states | F01, F02 | Not started |
| A03 | Workbench API integration and signing confirmation UI | 3 | Dec 3 | B02; B03 for live signing | Supported operation metadata and input validation; show account/network/target/amount; approval/cancellation works against fixtures; live acceptance in J01 | F02–F05 | Not started |
| A04 | History and transaction-state views | 3 | Dec 4 | B02 state fixtures | Original requests/results visible; distinguish rejected, broadcast, pending, success and failure; checking a pending hash never resends | F04, F06 | Not started |
| A05 | Scenario saving, network binding and assertion forms | 3 | Dec 5 | B02; B06 fixtures | Preserve executed input; edit name, response path, condition and typed expectation; invalid paths/numbers and network mismatch are clear | F07, F08 | Not started |
| A06 | Multi-step editor and run confirmation | 3 | Dec 6 | B02 scenario schema | Add/reorder/delete steps; edit permitted references; show writes/signature requirements; block invalid forward references | F07–F09 | Not started |
| A07 | Step report and two-run comparison | 3 | Dec 7 | B02 fixtures; B07 live results | Show passed/failed/error/skipped/pending, failed step and expected/actual; select two runs and filter defined volatile fields | F10 | Not started |
| A08 | Import/export interactions | 2 | Dec 8 | B08 | Export/reimport/open scenario; actionable schema/version/network errors; browser round-trip check | F11 | Not started |
| A09 | Five-page navigation and startup instructions | 2 | Dec 9 | A02–A08 | Settings, Workbench, Activity, Scenarios and Report accessible; applicable empty/loading/error states; document B's funding/preparation steps | F01, F05–F07, F10–F12 | Not started |
| A10 | Browser acceptance coverage and demo script | 3 | Dec 10 | J01, B09 | Cover save/run/reload, rejection, pending, steps and reports; label fixture tests; write a 3–5-minute demo using actual evidence | F12; acceptance A01–A08 | Not started |

**A: 26h + 4h for J01/J03 = 30h.** Fixture acceptance allows parallel development; it does not satisfy real ME acceptance.

## 4 B Tasks

| ID | Task | Hours | Due | Depends on | Acceptance and evidence | PRD | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B01 | Verify one ME environment and real query | 4 | Dec 1 | Official access | Record actual network identifier, node, limits, request/response, account/funding path and VM decision; mark Blocked with exact missing prerequisite if unavailable | F01, F03 | Not started |
| B02 | Shared contracts, operation metadata and fixtures | 2 | Dec 2 | B01; A review | Define demo/ME provenance, networks, accounts, transaction states, scenario schema and snapshots; provide success/rejection/pending/failure fixtures and migration plan | F01–F11 foundation | Not started |
| B03 | Verify signing and one actual ME transaction | 4 | Dec 2–3 | B01 | Actual signing/broadcast/hash/final status evidence; cancellation behavior checked; wallet vs local CLI/SDK decision recorded; no keys in fixtures/logs | F02, F04 | Not started |
| B04 | Async ME adapter and transaction lookup | 3 | Dec 4 | B02, B03 | Actual query/write path; keep demo adapter; timeout is pending; querying a hash does not rebroadcast | F03, F04 | Not started |
| B05 | Persist configuration and execution lifecycle | 3 | Dec 5 | B02, B04 | Restart preserves network/public account references and records; pending hash lookup recoverable; concurrent updates retain data; no key material | F01, F02, F06 | Not started |
| B06 | Exact numeric assertions and safe references | 3 | Dec 6 | B02 | Add greater-than-or-equal with exact integers; missing/unsafe paths fail; references read earlier steps in this run only; focused tests pass | F08 | Not started |
| B07 | Ordered scenario runner and snapshots | 4 | Dec 7 | B04–B06 | Ordered steps, reference resolution and signing; failure skips dependent steps; pending never passes; retain immutable scenario/input/assertion/output snapshots for comparison | F09, F10 | Not started |
| B08 | Versioned persistence and import/export API | 3 | Dec 8 | B02, B07 | Existing single-operation tests migrate without silent loss; schema/version/network checks; restart and round-trip tests pass | F07, F11 | Not started |
| B09 | Repeatable normal/changed examples | 2 | Dec 9 | B04, B07 | Scripts prepare two actual example versions/verified targets; identical parameters/assertions pass normally and fail after behavior changes; document reset/isolation | F10, F12 | Not started |
| B10 | Clean setup and backend/chain documentation | 2 | Dec 10 | B05, B08, B09 | Fresh checkout startup; environment examples, node/signing/funding/example instructions; sanitized actual evidence and version recorded | F12 | Not started |

**B: 30h + 4h for J02/J04 = 34h.** Access, wallet compatibility and official examples are the largest estimation risks. B09 assumes a usable example path from B01/B03; split and re-estimate immediately if it requires a new deployment system. A deployment UI remains P1.

### Backend constraints

- Current adapter execution and `FileStore.update` callbacks are synchronous. Define async execution/persistence boundaries; simply adding `await` inside the current callback is not a persistence design.
- Preserve demo/ME provenance on every record. Changing environment cannot relabel old simulated results as ME results.
- Shared data contains public addresses/account references. Agree browser signing request/result exchange with A before implementation; CLI/SDK signing remains local.
- Separate request execution, transaction lifecycle and assertion outcome. Broadcast is not confirmation; pending is not passed.

## 5 Integration Tasks

The listed owner is accountable; the other person participates as needed using capacity reserve.

| ID | Owner | Hours | Due | Depends on | Acceptance and evidence | Status |
| --- | --- | --- | --- | --- | --- | --- |
| J01 | A | 2 | Dec 9 | A02–A08, B04–B08 | Full UI against verified ME: connect/query/confirm/cancel/history/save/rerun; identify and resolve contract mismatches | Not started |
| J02 | B | 2 | Dec 10 | J01, B09 | Record PRD acceptance A01–A08, clearly distinguish live vs fixture checks; verify pending, failures and no duplicate broadcast | Not started |
| J03 | A | 2 | Dec 11 | A09, A10, J02 | Two non-core implementers try the README workflow; log issues, fix/assign blockers and recheck affected screens | Not started |
| J04 | B | 2 | Dec 11 | B10, J02 | Recheck chain fixes; prepare sanitized evidence/configuration and known limitations; reserve Dec 12 for final verification/version freeze | Not started |

## 6 Contract Handoff by December 2

B delivers reviewed shared types and a short technical note. These concepts describe the required contract, not already implemented endpoints.

| Area | Agreement |
| --- | --- |
| Environment | Stable ID, demo/ME mode, chain identifier, connectivity and supported operations; scenario network binding |
| Account | Public address, exact balance/units, signing method, approval/cancellation exchange |
| Execution | ID, request snapshot, environment, timing, broadcast hash if applicable, lifecycle/error; explicit pending-hash lookup |
| Scenario | Version, ID, bound network, ordered steps/assertions/references; migration from single-operation tests |
| Run | Scenario-version snapshot, step results and expected/actual; passed/failed/error/skipped/pending; stable comparison fields |
| Fixtures | Success, rejection, pending, on-chain failure, assertion failure, missing path, network mismatch, invalid import |

Keep current endpoints compatible during transition or coordinate an explicit breaking change. B edits shared types; A reviews/consumes them. Do not independently invent two signing flows.

## 7 Milestones and Capacity

| Checkpoint | Outcome |
| --- | --- |
| Dec 1–3 | Real query and environment decision; reviewed contracts; actual signed transaction with final status |
| Dec 4–5 | Async adapter, transaction lifecycle, persistence, Workbench and history ready to integrate |
| Dec 6–8 | Scenario editing/execution, assertions, references, reports and import/export |
| Dec 9–10 | Live integration, repeatable version-change example, acceptance evidence, setup docs and demo script |
| Dec 11 | External trial and blocker fixes |
| Dec 12 | Buffer, affected-check reruns, final demo and acceptance by 23:59 |

December 1–12 gives **36–48h per person** at 3–4h/day. Planned work is **A 30h + B 34h = 64h**. The remaining **8–32 team-hours** cover investigation, review, coordination, fixes and overrun, not extra features. Unfinished November 30 work is carried into this schedule.

## 8 Working Rules and Completion

Statuses: **Not started / In progress / Review / Done / Blocked / Deferred**. Done requires a commit/PR plus the stated acceptance evidence. If verification used only fixtures, say so. Product completion is still PRD F01–F12 acceptance, not the proportion of tasks closed.

- Use separate branches, e.g. `feat/a03-workbench-signing` and `feat/b04-me-adapter`; prefer one task per PR. A spike still delivers evidence and a decision note.
- Coordinate dependency/config changes. Do not simultaneously edit App or shared contracts. Use this table as the only editable task status source.
- For source changes, run typecheck/build and affected tests. Mock tests must not require real funds or credentials in CI.
- Daily handoff: finished IDs/evidence, blocker, next handoff. If work exceeds four hours, split/re-estimate rather than assuming overtime.
- If B01 is blocked at Dec 1 end of day, report missing access/resources and replan. A can continue with labeled fixtures; they do not satisfy ME acceptance.
- If signing remains unverified at Dec 3 end of day, resolve/replan that critical path before optional work.
- Defer F13/F14 first if overloaded. Removing any P0 requires an explicit scope decision and updates to both PRDs and acceptance criteria. This plan retains the five-page and multi-step requirements.

## 9 Claiming Roles

| Role | Person | Start here | First handoff |
| --- | --- | --- | --- |
| A | To assign | A01: split frontend without changing behavior | Consume B02 fixtures/contracts by Dec 2 |
| B | To assign | B01: verify one ME query | Environment evidence Dec 1; shared contract Dec 2 |
