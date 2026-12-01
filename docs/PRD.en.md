# ME Workbench Product Requirements and MVP

Version: v0.2, for team alignment on scope and responsibilities. Original planning date: November 29, 2026. English edition and two-person task schedule updated: November 30, 2026. MVP acceptance deadline: **December 12, 2026, at 23:59 Hong Kong time (UTC+8)**.

ME Workbench helps developers execute queries and transactions on ME Network, inspect results, and save working interactions as test scenarios with assertions. By December 12, we will deliver a version that a teammate can independently start, connect to a real ME development environment, and use to complete the full testing workflow. Feature status, owners, and the daily schedule are tracked in the [development roadmap, currently in Chinese](ROADMAP.md). The [Chinese PRD](PRD.md) is the corresponding source document.

## 1 Product Goals and Users

### Target Users

The first group is application developers integrating with ME Network for the first time who need to verify their network, account, and request parameters. The second group is developers who can already make calls but still manually repeat checks after each code change.

### Problem

Developers switch between documentation, command-line tools, and transaction records to determine whether an operation succeeded. Working requests often do not become reusable tests, making behavior changes easy to miss after configuration or application updates. These are product hypotheses to validate through feedback from two potential users by December 2.

### User Workflow

> Connect to a network → execute a query or transaction → inspect the actual result → Save as Test → define expectations → rerun → identify failing assertions.

The core differentiator is turning interactive debugging directly into repeatable tests. The MVP prioritizes this workflow.

## 2 Delivery Targets and Team Capacity

| Area | Target for December 12 |
| --- | --- |
| Features | All 12 P0 features, F01–F12, pass acceptance. P1 features are tracked separately and are outside the required scope. |
| UI | Five functional core pages, with applicable empty, loading, success, failure, and disconnected states. |
| Network | One verified ME development environment, using its actual node to execute queries and at least one type of signed transaction. |
| Example | One repeatable example workflow containing at least a query step and a state-changing step. |
| Testing | Saved requests, ordered execution, explicit assertions, and references to outputs from earlier steps. |
| Usability | Two testers who did not implement the main workflow independently follow the README to save and rerun a scenario. Blocking issues are recorded and resolved. |
| Evidence | Actual requests, transaction hashes, execution records, and test results are retained. Assertion failures and on-chain transaction failures are displayed separately. |
| Deliverables | Runnable code, startup instructions, example environment variables, sample data, known limitations, and a draft 3–5-minute demo. |

The confirmed planning baseline is **two developers, each contributing 3–4 hours per day**. Original capacity for November 30–December 12 was 78–104 person-hours. With the local demo now implemented, remaining December 1–12 capacity is 72–96 person-hours; the [two-person task plan](TASKS.md) estimates 64 hours of remaining tasks. Role A owns the frontend and user workflow. Role B owns chain integration and test execution, with explicit integration and acceptance handoffs. Names have not yet been assigned to these roles.

“Complete by December 12” means the MVP meets these criteria; it does not mean a production-grade platform. Planned and actual progress are tracked separately. Finished UI mockups do not count as implemented functionality.

## 3 ME Integration and Technical Validation

The official developer center describes EVM and WASM capabilities, but these descriptions do not replace hands-on interface validation. The MVP will support only one execution environment that has been verified end to end. A demo deployed on another chain must not be presented as actual ME integration.

### Technical Validation Checkpoints

Replanned on November 30, 2026, from the existing demo: verify a real query and select the environment by December 1, deliver shared contracts by December 2, and verify a real signed transaction and final status by December 3. The validation scope below is unchanged. The [two-person task plan](TASKS.md) owns current dependencies, responsibilities, and status, replacing the original schedule that placed all validation before December 1.

| Item | Required Evidence | Scope Implication |
| --- | --- | --- |
| Available development network | Network name, chain identifier, node URL, connectivity, and usage limits. | Determines the target for all requests. Network parameters must be verified. |
| One read-only query | Request and actual response. | Determines the first supported operation in the workbench. |
| One signed transaction | Working signing method, broadcast response, transaction hash, and final-status query. | Determines transaction lifecycle handling and wallet integration. |
| Test account and funds | Working test account, source of test funds, and funding instructions. | Makes repeated demos possible without borrowing an account at the last minute. |
| One example workflow | Query, state-changing operation, and verifiable expected results. | Determines scenario templates and demo content. |
| Deployment path | If deployment is added, verify the compiled artifact, deployment interface, and result lookup. | Deployment is P1. Do not promise it in the UI before verification. |

If the official remote test environment is unavailable, investigate an officially supported local development environment and confirm with the organizers whether it qualifies as actual ME integration. Until confirmed, treat this as a project blocker. Mock data may support UI development, but it must be labeled **Demo** and does not count toward integration acceptance.

### Proposed Implementation

Use a TypeScript frontend stack familiar to the team, preferably React. A single chain adapter handles network checks, queries, signing and broadcasting, and transaction-status queries. Requests and responses become consistent execution records, which the scenario runner uses to evaluate assertions. Initially, configuration and scenarios are stored locally, with JSON import and export for scenarios.

Prefer a verified wallet integration for signing. If the environment only supports signing through an official CLI or SDK, restrict the MVP to local execution: a local signing adapter manages keys, while the browser receives only addresses and signing results. The MVP will not expose a public private-key import service. Private keys must never appear in scenarios, logs, or exports. Record the selected libraries and signing method in the README after validation.

## 4 MVP Features and Acceptance Criteria

**P0:** Required for delivery. **P1:** Added only after P0 is stable. **P2:** Deferred until after December 12.

| ID | Priority | Feature | Acceptance Criteria | Owner | Dependencies |
| --- | --- | --- | --- | --- | --- |
| F01 | P0 | Network configuration and connection checks | Save one verified environment; show chain identifier, connection status, and errors; retain configuration after refresh. | A+B | Technical validation |
| F02 | P0 | Development account and signing | Show the current address and available balance; confirm account, network, and operation before a transaction; canceled signing must not produce a success record. | B | Technical validation |
| F03 | P0 | Query execution | At least one read-only query returns actual results; display parameters, response, timing, and errors. | B | F01 |
| F04 | P0 | Transaction execution and status | Broadcast and query at least one type of actual signed transaction; retain its hash and block information when available; display a timeout as pending rather than incorrectly reporting success or failure. | B | F01, F02 |
| F05 | P0 | Interactive request panel | Select supported operations, edit parameters, validate input, execute, and inspect results; warn about scenario network bindings when switching networks. | A | F03, F04 |
| F06 | P0 | Execution history and diagnostics | Review query and transaction records; distinguish invalid input, rejected signing, request failures, on-chain execution failures, and pending confirmation; retain recent records after refresh. | A+B | F03, F04 |
| F07 | P0 | Save as Test and scenario editing | Save an operation as a named, network-bound scenario; add, reorder, and delete steps; edit parameters and save changes. | A | F05, F06 |
| F08 | P0 | Assertions and output references | Support path existence, equality, and numeric greater-than-or-equal assertions; reference allowed fields from earlier steps in the current run; report missing paths rather than defaulting to zero; preserve large-integer precision. | B | F07 |
| F09 | P0 | Sequential execution and signing confirmation | Run steps in order; explicitly request signing for transaction steps; after failure, stop dependent steps and mark them skipped; rerunning must not automatically replay historical signatures. | B | F04, F08 |
| F10 | P0 | Test reports and result comparison | Show passed, failed, error, skipped, and pending states; display expected and actual values; compare two runs while filtering volatile fields such as timestamps. | A+B | F09 |
| F11 | P0 | Scenario persistence, import, and export | Restore scenarios after restart; export and reimport runnable JSON without keys; clearly report unsupported format versions and network mismatches. | A+B | F07, F08 |
| F12 | P0 | Example workflow and reproducible delivery | Provide an example, test-data reset instructions, README, environment example, and demo draft; two testers independently complete the workflow using the instructions. | A+B | F01–F11 |
| F13 | P1 | Deployment interface for one example | Deploy only a verified artifact type; populate the returned address or identifier; retain the deployment transaction record. | B | Technical validation; stable P0 |
| F14 | P1 | Command-line execution for CI | Load the same scenario JSON, execute with a locally controlled account, and return an exit code. | B | F09, F11 |

### Deferred Capabilities

P2 includes support for both EVM and WASM, full Rollapp lifecycle management, an in-browser compiling IDE, AI error explanations, general internal transaction tracing, multiple chains, cloud accounts and team permissions, scheduled runs, parallel tests, and arbitrary script assertions. Error views show the original errors returned by the node and explanations we can substantiate; they do not promise debugging information the node does not provide.

## 5 UI Pages and Interactions

The MVP is desktop-first, with acceptance focused on widths of 1280–1440 px. The sidebar contains Workbench, Scenarios, Activity, and Settings. Reports are accessible from scenarios and history. A shared header displays the current network, account, and connection status. UI copy will initially be in English for team collaboration and the hackathon demo.

### Page Plan

| Page | Proposed Route | Main Content | Main Actions | Required States | Features |
| --- | --- | --- | --- | --- | --- |
| Environment and Account | /settings | Network name, node, chain identifier, address, balance, and connection-check results. | Save configuration, check connection, connect account. | Not configured, connecting, connected, unreachable node, network mismatch, account disconnected. | F01, F02 |
| Workbench | /workbench | Operation selector on the left, parameter editor in the center, results on the right; transaction status and hash below. | Execute query, confirm transaction, copy results, Save as Test. | Disconnected, invalid parameters, signing, signing rejected, broadcasting, pending, success, failure. | F03–F05, F07 |
| Execution History | /activity | Time, operation, network, status, and transaction hash; expandable raw request and response. | Filter, inspect details, copy hash, save as scenario. | Empty list, query failure, transaction failure, pending, records loaded. | F06 |
| Scenarios and Editor | /scenarios | Scenario list, step editor, parameters, assertions, and output references. | Create, edit, reorder steps, run, import, export, confirm deletion. | Empty scenario, unsaved changes, invalid reference, network mismatch, invalid import, ready to run. | F07–F09, F11 |
| Test Report | /runs/:id | Step timeline, summary, expected and actual values, errors, and comparison between two runs. | Inspect failed steps, select baseline, return to editing, rerun. | Running, all passed, assertion failed, execution error, skipped, pending. | F10 |

### Key Dialogs

| Dialog | Required Information | Completion Criteria |
| --- | --- | --- |
| Save as Test | Scenario name, network, operation to save, and initial assertions. | Open the scenario editor after saving; exclude sensitive fields. |
| Confirm Transaction | Network, signing account, target, operation, transfer amount, and fees when available. | Request a signature only after confirmation; retain editable input if canceled. |
| Run Scenario | Bound network, state-changing operations, steps requiring signatures, and test-data requirements. | Require an explicit start action; explain that transactions cannot be undone and rerunning may write state again. |
| Import Scenario | Format version, scenario name, network, and validation results. | Reject invalid formats and unsupported references. |

### Workbench Wireframe

```text
+---------------------------------------------------------------------+
| ME Workbench        Network: [verified environment]   Account: [...] |
+-------------+----------------------+--------------------------------+
| Workbench   | Operation            | Result                         |
| Scenarios   | [query / transaction]| Status / duration / tx hash    |
| Activity    | Parameters           |                                |
| Settings    | [structured / JSON]  | [formatted response / raw]     |
|             |                      |                                |
|             | [Run]                | [Copy] [Save as Test]          |
+-------------+----------------------+--------------------------------+
```

UI acceptance focuses on information hierarchy, readable errors, appropriate disabled buttons, loading feedback, and recovery after interrupted operations. Define colors, typography, spacing, tables, and status indicators by December 3. After December 9, limit visual changes to issues affecting usability.

## 6 Scenario Execution Rules

### Minimum Scenario Data

Each scenario contains an ID, name, format version, network identifier, steps, and assertions. A step contains an operation type, parameters, optional transaction funding parameters, and output references. Each run records a runId, a scenario-version snapshot, network, start and end times, and per-step results. Account data contains only public addresses or references to local accounts.

Resolve references before validating a step's parameters. References may read only allowed fields from earlier steps in the current run. Arbitrary code, file paths, and expressions that fetch external resources are unsupported. Save each step's resolved input and actual output to explain failures.

### Repeatable Example

Prefer an example compatible with the official development environment that modifies a simple value or counter. Each run generates an independent runId or restores its initial state so earlier writes do not affect later runs. Determine the example's behavior during technical validation rather than assuming an unverified contract standard.

The demo can assert that a written value matches the value read back: the normal version writes 7 and returns 7; a modified version adds 1 during the write and returns 8, causing the same assertion to fail. If deployment is outside P0, supplied scripts prepare both actual example versions, and the user switches target addresses in the UI. Both runs use the same parameters and assertions except for the target version. Failure must come from actual execution results, not a hard-coded failure display.

### Assertions and Final Transaction Status

- Separate assertion failures from network or execution errors: a valid result that violates an expectation is **failed**; a result that cannot yet be evaluated is **error** or **pending**, as appropriate.
- Represent amounts and other large on-chain integers using strings and exact integer arithmetic. Display units using metadata; do not compare these values using JavaScript floating-point numbers.
- After a transaction times out, query its existing broadcast hash first. Do not automatically rebroadcast or count pending as passed. Transactions used for P0 acceptance require a verifiable final status.
- When the target environment has no automatic rollback, state-changing steps have actual effects. Use a development network and dedicated test accounts, with clearly documented preparation steps for each run.

## 7 Acceptance Tests

All eight tests must pass, with reproduction steps and evidence. A demo recording does not replace a usable implementation.

| ID | Action | Expected Result |
| --- | --- | --- |
| A01 | Follow the README in a fresh environment, configure the network, and execute a read-only query. | An actual response is returned, the network identifier is verifiable, and no additional verbal instructions are needed. |
| A02 | Connect a test account, initiate a supported transaction, and confirm it. | Obtain an actual hash and verifiable final status; transaction details remain available for review. |
| A03 | Reject signing, then edit parameters and retry. | The first attempt has no successful broadcast record; the second can proceed normally; input is retained. |
| A04 | Save query and state-changing operations, add assertions, restart, and reopen. | The scenario, step order, assertions, and correct network binding persist. |
| A05 | Run the same example scenario twice in succession. | Both runs execute correctly with independent data or explicit preparation; references resolve within the current run. |
| A06 | Run the normal and behavior-modified versions with the same parameters and assertions. | The first passes and the second actually fails; the report clearly shows expected and actual differences. |
| A07 | Test an unreachable node, invalid parameters, and a confirmation timeout; inspect the records afterward. | Errors are understandable; pending is not reported as success; records remain accessible; transfers are not automatically repeated. |
| A08 | Export and reimport a scenario; check large-integer assertions and assertions on missing paths. | The scenario remains runnable and contains no keys; integer precision is preserved; missing paths explicitly fail. |

Release requires all 12 P0 features, five pages, and eight acceptance tests to be complete, with blocking issues from both testers resolved. There must be no defects that expose keys, cause duplicate broadcasts, incorrectly pass tests, or block the core workflow. Document the impact and workaround for remaining defects. Initial browser coverage is desktop Chrome and Edge.

## 8 Key Risks and Scope Decisions

| Risk | Latest Checkpoint | Response |
| --- | --- | --- |
| No working development node, test funds, or signing method. | December 1 | Prioritize actual connectivity, record blockers, and seek official support. Mock on-chain results do not satisfy delivery. |
| Insufficient time from the two developers. | November 30 | Re-estimate, drop all P1 work, and narrow supported operations and examples while retaining queries, actual transactions, saving, rerunning, and reports. |
| Wallet compatibility issues. | December 1 | Use a verified official signing path; restrict execution to local use if necessary and document startup requirements. |
| Node does not provide internal call tracing. | December 1 | Display errors actually returned by the node; internal tracing stays in P2. |
| Reruns contaminate test state. | December 6 | Use runIds, independent test resources, or explicit preparation scripts. Do not promise general state rollback. |
| Deployment and compilation consume too much time. | December 5 | Keep F13 outside required scope; deploy examples with separate scripts and focus the UI on calls and tests. |
| Reports become disconnected from actual execution. | December 8 | Associate each result with actual execution records and a parameter snapshot; verify against the normal and modified examples. |
| The core workflow is still blocked on December 9. | December 9 | Stop adding features and have A and B resolve blockers together. Preserve December 11–12 as buffer and revise delivery commitments promptly if necessary. |

## 9 After December 12

After the internal MVP acceptance on December 12, use remaining time for the deployment interface, CI, the demo video, and formal submission materials. Do not let these extensions displace the core workflow before acceptance. Official event dates remain subject to the organizers' latest announcements.

## 10 References and Decision Log

- [Official HARBOR announcement](https://www.mec.me/en-US/developer-blog/harbor-2026-a-total-prize-pool-of-100-000-usdt-build-the-nex): The developer tools track covers development, deployment, and efficient data usage. At least one core feature must actually run on ME Network.
- [Official ME developer center](https://www.mec.me/en-US/developer-center): Introduces EVM/WASM, SDKs, development environments, and test-token access. Specific networks, interfaces, and compatibility require hands-on verification.
- [Official ME documentation repository](https://github.com/openmetaearth/me-docs) and [documentation site](https://docs.mec.me/): Starting points for technical validation.

These references were checked on November 29, 2026. Features, schedule, pages, and architecture in this document are team planning proposals to update as implementation is validated.

| Date | Decision | Status |
| --- | --- | --- |
| November 29, 2026 | MVP deadline is December 12. | Confirmed by the project owner. |
| November 29, 2026 | Focus on converting interactive debugging into regression tests. | Planning baseline. |
| November 29, 2026 | Two developers, each contributing 3–4 hours per day. | Confirmed planning baseline; names remain unassigned. |
| November 29, 2026 | One ME execution environment and signing method. | To be selected after validation by December 1. |
