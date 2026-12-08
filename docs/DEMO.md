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
6. Use **Local demo → Reset demo counter** to restore 7. Rerun the test to see it pass again.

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

Frontend source is in `src/`; the local API is in `server/`; shared types are in `shared/`. The simulator is isolated in `server/chain/demo.ts` for replacement with a verified ME adapter later. The runner currently supports one operation per saved test, `equals` and `exists` assertions, and no signing. Counter writes accept non-negative safe integers; large-integer transaction support belongs to the real-chain integration phase.

## Still outside this phase

Real ME network queries, transaction signing and confirmation, deployment, multi-step scenarios, import/export, CI integration, and comparison between multiple application versions are not implemented. The UI marks simulator operations as Demo throughout. Existing PRD and roadmap files describe the broader planning baseline; this file records what phase one actually implements.
