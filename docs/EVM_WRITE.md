# Signed EVM writes on ME testnet

Implemented and verified on December 9, 2026. This increment adds one missing
step to the existing read-only contract workflow: a confirmed, signed
state-changing call on ME EVM testnet (chain ID 400).

## Scope

- ABI-based method selection for `nonpayable` / `payable` functions.
- One method per call, with generated argument fields and strict validation.
- The transaction is signed by a dedicated server-side test account. The key
  never reaches the browser, a scenario, an export, or a log.
- Every write requires `confirm: true`, which the UI only sets after the user
  approves the confirmation dialog.
- The server verifies chain ID 400 and requires deployed bytecode at the target
  address before it signs.
- Calls send zero value and cannot carry raw calldata or an arbitrary RPC URL.
- The result records the transaction hash, block number, block hash, gas used,
  sender, target and method. A mined-but-reverted transaction is an error. A
  broadcast transaction that is not mined within 60 seconds is returned as
  `pending`, not as success. If the receipt lookup itself fails after a
  successful broadcast, the hash is retained and the result stays `pending`.

## Configure the signing account

Production:

```sh
ME_EVM_PRIVATE_KEY=0x… npm run dev
```

Local development only: if `ME_EVM_PRIVATE_KEY` is unset and `NODE_ENV` is not
`production`, the server reads `.data/me-test-wallet.json`. The handover wallet
file is created with mode `0600`, is ignored by Git, and is never printed.

The public address is available at `GET /api/signer`; the private key is never
returned by any endpoint.

### Funding the account

1. Open the [ME testnet faucet](https://www.mec.me/en-US/faucet), tab
   **Faucet**, network **Hub**.
2. Use the ME Chain (bech32 `me1…`) form of the EVM account, not the `0x…` form.
   The faucet rejects `0x…` addresses with "ME Chain address format error".
3. Two MEC are enough for deployment and many writes.

The EVM endpoint exposes the same 20-byte account as the Hub: for the four
validators sampled during verification, `eth_getBalance` equalled the Hub
`umec` balance times `1e10` exactly. The account used in this increment:

```
EVM       0xd56FD71e73581d4163561Cc5423325F535532e4d
ME Chain  me164haw8nntqw5zc6krnz5yve97564xtjdunjsys
```

## Use it

1. Run `npm run dev` and open http://127.0.0.1:5173.
2. Choose **Read a contract**, load the ABI (for example
   [Counter.artifact.json](../contracts/Counter.artifact.json)), and enter the
   contract address.
3. Switch to **Write methods**, select a state-changing function, fill the
   argument fields, and choose **Write to contract**.
4. Review network, contract, method, arguments and signing account in the
   confirmation dialog, then choose **Confirm and write**.
5. The result panel shows the transaction hash, block and gas used. Read the
   contract again to verify the stored value.

API equivalent:

```sh
curl -s -X POST http://127.0.0.1:3001/api/execute \
  -H 'content-type: application/json' \
  -d '{
    "operation": "me.evm.write",
    "input": {
      "address": "0x…",
      "abi": ["function set(uint256 next)"],
      "method": "set(uint256)",
      "args": ["7"],
      "confirm": true
    }
  }'
```

## Write + read scenario

After a successful write, the result panel offers **Save as write + read
scenario**. The dialog names the scenario and lists the network, contract, the
write method and the first no-argument read method. Creating the scenario does
not send a transaction: it reads the current value first, then saves:

1. `write` — the same confirmed `me.evm.write` call, assertion
   `result.value == "success"`.
2. `read` — the selected view method, assertion `result.value` equals the value
   just read back.

Running the scenario signs a new transaction for step 1 and then checks step 2.
If the write value changes later, the read expectation must be updated too; that
mismatch is exactly the regression signal.

Live evidence: scenario **set → get** (`06f53bf0…`), run `3fdec41f…`, both steps
passed. The scenario's write produced tx `0x67551170…fa13b6` in block 5742123
(gas 24757), and `get()` returned 13 (`0x0d`).

Limits: the template picks the first no-argument `view`/`pure` method; edit the
scenario if a different read method is needed. Every run broadcasts a new
transaction, and the run dialog warns before execution.

## Pending transactions

If a broadcast transaction is not mined within 60 seconds, or if the receipt
lookup fails after a successful broadcast, the write result is `pending` with
the transaction hash retained. It is never reported as a failure that could hide
a sent transaction.

- `GET /api/evm/transactions/:hash` validates the hash and chain, then reads
  `eth_getTransactionReceipt`. It never signs or rebroadcasts.
- The contract panel shows a **Pending** card with the hash and sender/target.
  It polls every 4 seconds (the manual **Check confirmation** button still
  works) and shows the block and gas once confirmed.
- On confirmation the client calls `POST /api/evm/transactions/:hash/reconcile`.
  The server verifies the receipt again and writes the result back to the stored
  executions and runs:
  - a single write run becomes `passed`/`failed` using its saved assertion;
  - a write step becomes `passed`/`failed`; if later steps were skipped while
    pending, the scenario run stays `pending` and the report asks for a rerun.
  - the operation is idempotent and never rebroadcasts.
- A pending write step marks the run and that step as `pending`, skips later
  steps, and is not counted as passed.
- Live check: `0x67551170…fa13b6` returns `success` in block 5742123 and
  reconcile is a no-op once the record is already confirmed; an unknown hash
  returns `pending`.

## Sample contract

[contracts/Counter.sol](../contracts/Counter.sol) is a minimal counter compiled
with solc 0.8.30 for the `paris` EVM target (the node rejects `PUSH0`).
Deploy it with `node scripts/deploy-counter.mjs`. The artifact and deploy script
are committed; the deployed address is recorded in `.data/sample-contract.json`
(local, ignored).

## Live evidence

Contract: `0xb673a1c3eb67B699B567BadD7653aEe3a63a468A`
Deployer: `0xd56FD71e73581d4163561Cc5423325F535532e4d`

| Action | Transaction hash | Block | Gas used |
| --- | --- | --- | --- |
| Deploy Counter | `0xe42f48d7941fe13f11ce0731916a928fd2e7b069efa95b7fc24b0a559590e011` | 5741327 | 100705 |
| `set(7)` (ethers script) | `0x500734e1c41e1923d9ba2348d2260bbb378850b4601ade2e157e3becc2c76c9a` | 5741331 | 44657 |
| `set(9)` (API) | `0xb1183fe37a06c0620ad61e23903fd20ff91d0a65b3dd9296e0d3589db3f7a54d` | 5741371 | 27557 |
| `set(11)` (UI) | `0x89c09a20add0b21e72eeddf3d2604086ccd9a98fb0cc2d66e89f9fefd7b5597c` | 5741383 | 27557 |

All four receipts returned status `0x1`. `get()` returned `0x…0b` (11) after
the last write. A live read was also saved as a test through the API and rerun
successfully with the assertion `result.value == "7"` (before the later
writes).

## Safety properties

- Only `eth_chainId`, `eth_getCode`, `eth_getTransactionCount`,
  `eth_estimateGas`, `eth_getBlockByNumber`, `eth_gasPrice`,
  `eth_sendRawTransaction` and `eth_getTransactionReceipt` are called.
- The private key is held in memory; `GET /api/signer` returns only the address.
- Writes are serialized in-process so two requests cannot reuse a nonce.
- No rollback: a successful write is permanent on the testnet. The UI states
  this in the confirmation dialog and before a saved write test is rerun.
- Scenario runs that contain a write step show a stronger warning before
  execution; there is no per-step signing prompt yet.

## Verification

- `npm test`: 13 files, 55 tests pass, including 6 new write tests
  (confirmation gate, mutability and argument validation, signing/broadcast,
  wrong chain, revert, pending-on-lookup-failure, public signer endpoint, no key
  in input).
- `npm run build`: typecheck and production build pass.
- `npx playwright test`: 17 pass, 2 opt-in live-network tests skipped.
- Live: deploy, three signed writes and repeated reads succeed on ME EVM 400.

## Known limits

- No browser wallet or per-transaction wallet approval; the server account signs.
- No balance display, no deployment UI, no payable value input.
- The write path is not yet offered as a step type in the scenario editor;
  imported definitions can contain `me.evm.write` steps, and the run dialog
  warns about them.
- `pending` is a backend status; the result panel currently shows the raw
  status string rather than a dedicated badge.
- The EVM RPC is a plain-HTTP endpoint (`http://118.175.0.249:8545`) and is not
  suitable for public hosting without an HTTPS proxy.
- A single key is shared by every client of one server; this is a private
  team preview, not a multi-user custody design.
