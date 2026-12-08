# Phase One Demo

Historical phase-one scope below. For the current real ME read-only increment, see [ME_READONLY.md](ME_READONLY.md).

This is a local, interactive prototype of ME Workbench. It is **not connected to ME Network**. Queries and writes run through a local simulator; no wallet, private key, test tokens, or live transactions are involved.

## Run locally

Use Node.js 22.12+ or 24+ and npm.

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173. The Vite frontend proxies `/api` requests to the Fastify service at http://127.0.0.1:3001. Both services bind to loopback. Keep both running through `npm run dev`; a standalone static frontend is not the full application.

## Try the complete workflow

1. Open **Workbench**, choose **Advanced workspace**, select **counter.get**, and choose **Run operation**. A fresh workspace returns 7. The current default guided ME check is separate from this historical local demo.
2. Choose **Save as Test**, name the test, and keep `result.value` **Equals** `7`. Select **Save test**.
3. Open **Tests**, select the saved test, and run it. The assertion passes.
4. Return to **Workbench**, select **counter.set**, change the body to `{"value":8}`, and run the operation. This updates local demo state only.
5. Return to **Tests** and rerun the same test. It fails, showing expected 7 and actual 8.
6. Use **Local simulator → Reset demo counter** to restore 7. Rerun the test to see it pass again.

Saved tests, the counter, and up to 100 execution records and test runs persist in `.data/workspace.json`. This directory is ignored by Git. Resetting the counter retains tests and history. Deleting a test retains historical run snapshots. The two starter tests are templates with no fabricated run results.

## Other working interactions

- Workbench: operation selection, JSON editing and formatting, reference tab, real local responses, response copy, execution history, and Cmd/Ctrl+Enter to run.
- Tests: name filter, assertion editing, typed JSON equality and field-existence checks, save-and-run, latest expected/actual results, raw response inspection, and deletion confirmation.
- Shared UI: local API connectivity on initial load and subsequent workspace refreshes, environment details, quick guide, execution log, error messages, and keyboard-accessible dialogs.

## Verify

```sh
npm run typecheck
npm test
npm run build
```

With the development server running and Google Chrome installed, `npm run test:e2e` verifies the browser workflow and responsive layouts. Browser checks create a temporary named test, delete it afterward, and restore the previous counter value; execution history is retained.

> Historical phase-one record (November 30, 2026). The sections above describe the original local demo. Current status is tracked in [README](../README.md), [ME_READONLY.md](ME_READONLY.md), [CONTRACT_READ.md](CONTRACT_READ.md), [EVM_WRITE.md](EVM_WRITE.md) and [PLAN_2026-12-09.md](PLAN_2026-12-09.md).

Frontend source is in `src/`; the local API is in `server/`; shared types are in `shared/`. The local simulator remains isolated in `server/chain/demo.ts`.

## Current status (December 9, 2026)

Implemented since this note:

- Real ME Hub reads (`me.status`, `me.block`) and EVM contract reads (`me.evm.read`).
- Confirmed, server-signed EVM contract writes (`me.evm.write`) with tx hash and receipt.
- A one-click write-then-read scenario template built from a successful contract write.
- An Activity view with run history, step reports, transaction details, filtering, pagination and run comparison.
- Pending transactions with 4-second polling, a read-only confirmation check that never rebroadcasts, and automatic local run reconciliation.
- Saved contracts, a failure summary and a visible executing account in write reports.
- Multi-step scenarios with references, failure/skip semantics, run snapshots and reports.
- Single-test and scenario import/export with validation.
- `equals`, `exists` and exact-integer `gte` assertions.
- Five interface languages, mobile layout and the Capacitor preview shell.
- Local persistence for tests, runs, executions and the demo counter.

Still outside this increment: a browser wallet, balance display, a deployment UI, public hosting and CI on push. Two-run comparison and hash routing are now available. Run history and per-run reports are available in the new Activity view. The EVM RPC is plain HTTP and is called by the server, not the browser.
