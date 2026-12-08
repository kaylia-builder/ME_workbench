# ME Testnet Read Only Workflow

Implemented and checked on December 1, 2026. This increment connects the existing execute → save → rerun → assertion workflow to real ME queries. It does not implement signing, transfers, balances, or multi-step scenarios. The user selected read-only work because a test wallet and test funds are not yet available.

## Try it

Run `npm run dev` and open http://127.0.0.1:5173. The default [guided check](GUIDED_CHECK.md) performs the same network-identity workflow without JSON editing. For the manual steps below, choose **Advanced workspace**, then select **me.status** in the operation list.

1. Run the operation with `{}`. It queries the official RPC, verifies `mechain_400-1`, and returns current block information. `result.value` contains the chain ID.
2. Save as Test. Keep `result.value` Equals `"mechain_400-1"` (a JSON string).
3. Open Tests and run the saved test. A fresh node request supplies the actual result.
4. Reload the page and reopen the test: saved inputs, network binding, run snapshot and result persist.
5. Change the expected value to `"wrong-network"` and select Save & run test. The actual response remains `"mechain_400-1"`, so the assertion fails.

**me.block** reads a block by optional string `height`. Its default input pins block `5611911`; `result.value` is the block hash. Pinning the height makes the hash repeatable. Omitting height reads the latest block, whose hash is expected to change; do not treat that changing value as an application regression.

Demo counter operations are still simulated and labeled separately. Test inputs select a fixed supported operation, not an arbitrary RPC URL. Saved ME tests bind to `mechain_400-1`; old demo tests remain supported. Failed/unreachable/mismatched ME requests do not fall back to the simulator. During test reruns they are recorded as execution errors, distinct from valid responses that fail assertions.

## Sources and actual evidence

The official [ME development guide](https://github.com/openmetaearth/me-docs/blob/main/docs/development-guides/for-developers.md) lists the testnet chain ID and RPC. Read-only requests to `https://beta-hub-26657.explorer-testnet.me` verified:

- `/status`: chain `mechain_400-1`, height `5612111`, block time `2026-12-01T08:34:22.642140531Z` (historical observation, not current height).
- `/block?height=5611911`: chain `mechain_400-1`, hash `58E7EDAAB0321A49E8202B9760F05E37BCD553255917231433D3D6959669F6F8`.
- Browser live test: queried → saved → reran and passed → reloaded → changed expectation → reran and failed. Both runs retained ME provenance. Temporary browser test is deleted after verification; its execution/run records are retained.

The official REST endpoint failed TLS connectivity during investigation. Balance queries were therefore excluded from the UI and adapter. No wallet, key, or test funds were used.

## Verification

- `npm run build`: typecheck and frontend build passed.
- `npm test`: 13 fixture/unit/API tests passed, including chain mismatch, bad input, unavailable node, saved ME test persistence, rerun and execution-error semantics. These tests do not require a live node.
- `ME_LIVE_TEST=1 npm run test:e2e`: 3 Chrome tests passed, including the live ME workflow and existing demo/responsive checks. Without that variable, the live test is skipped deliberately.
- Desktop screenshot of the live failure result was visually reviewed. The previous general marketing-page design-gate limitations remain recorded in [QA.md](QA.md); they are not a claim of full UI certification.

The API executes remote requests before entering the synchronous file-store update, so it does not hold that callback across network awaits. Heights and block hashes remain strings. Node requests have a timeout and reject redirects. This increment still lacks transaction signing/confirmation and the remaining full-PRD scenario capabilities.
