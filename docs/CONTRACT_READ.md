# Read-only EVM contract integration

Implemented December 3, 2026. The contract reader connects ABI-based queries to the existing save → rerun → assertion → export/import workflow. No test tokens, wallet, signing, deployment, or broadcast are needed for a read. A deployed contract address is required.

A separate `me.evm.write` path now signs one confirmed state-changing call with a dedicated server-side test account. It still requires no browser wallet or private-key import. See [Signed EVM writes](EVM_WRITE.md) for setup, safety rules and live transaction evidence.

## Use it

1. Open Workbench and choose **Read a contract**, or select `me.evm.read` from the desktop operations list / advanced mobile selector.
2. Upload an ABI JSON array or a compiler artifact containing `abi`, paste ABI JSON and select Load ABI, or choose **Use ERC20 read methods**. File size is limited to 64 KiB; the ABI itself is limited to 32 KiB and 200 entries.
3. Enter the address of a contract deployed on **ME EVM testnet, chain ID 400**. Importing ABI does not deploy anything. No fabricated address is supplied by the application.
4. Select a `view` or `pure` method with outputs. Overloads are listed by full signature. Supply each parameter in its generated field: integers as decimal strings, booleans as true/false, arrays and tuples as JSON. String arguments are entered literally, without JSON quotes.
5. Optionally pin a decimal block height. Leaving it blank uses the latest block reported at execution time.
6. Select **Query contract**, inspect the decoded value and recorded block height, then **Save as Test**. The default assertion compares `result.value` against the current decoded value. Review this expectation: balances and other changing data may legitimately differ at a later block.
7. Open Tests and rerun. The saved address, method ABI, arguments and optional block pin are reused, but node requests run again. Saved tests and scenarios can be exported and reimported.

Example ABI: [erc20-read.abi.json](../examples/erc20-read.abi.json). It supplies interfaces only. It is not a deployed contract or proof that a particular address implements ERC20. No wallet or private key is imported by this feature.

## Network and execution rules

- Fixed EVM RPC: `http://118.175.0.249:8545`, from the [official ME SDK documentation](https://github.com/openmetaearth/meta-earth-js-sdk#evm-contract-operations-sdkcontract). User input cannot override the RPC URL, supply raw calldata, or choose arbitrary JSON-RPC methods.
- The backend verifies chain ID 400, obtains a block number/hash, checks bytecode at the target address at that block, then calls `eth_call` at that block number. An empty address, wrong network, revert, or undecodable result is an error. There is no fallback to demo output.
- Only `eth_chainId`, `eth_getBlockByNumber`, `eth_getCode`, and `eth_call` are used. Even if a submitted ABI is misleading about mutability, this path never broadcasts a transaction or persists simulated writes.
- Integer outputs use decimal strings throughout JSON, persistence, assertions, and exports. One output is `result.value`; multiple outputs and tuple/array results use indexed arrays. Names are not substituted for array positions.
- The saved network ID is **me-evm-400**, separate from **mechain_400-1** used by the existing Hub RPC adapter. Mixed EVM/Hub/local scenarios are rejected. EVM steps may reference earlier EVM results through the existing scenario mechanism.
- Calls have per-request timeouts, redirect rejection, and a response-size check. The block hash is provenance; calls are pinned by block number, not a consensus/finality guarantee across reorganizations. Historical reads require node support for the requested state.
- The supplied ABI is trusted as the developer's interface description. Checking bytecode presence does not verify ABI/source correspondence or audit the target contract. Unsupported methods and malformed arguments are rejected before an interactive query reaches the node.
- The HTTP endpoint remains behind the local backend; the browser calls the local `/api` route. It has not been replaced with a verified HTTPS EVM endpoint for public hosting.

ABI parsing, encoding, and decoding use [ethers v6 Interface](https://docs.ethers.org/v6/api/abi/). The ethers `ws` dependency is overridden to the patched 8.23 series; npm install audit reported zero vulnerabilities after that update.

## Verification

- TypeScript/production build and 28 unit/API tests passed. New coverage includes ABI overload filtering, state-changing-method rejection, invalid addresses/arguments, wrong chain, empty code, revert/decode errors, pinned block numbers, uint256 precision, fresh reruns, portable definitions, and EVM/Hub scenario separation.
- New desktop/phone browser checks cover ABI file import, generated parameters, query output, Save as Test, rerun, export, reload, and all five languages at 320px. Query and run outputs in these browser tests are explicitly intercepted fixtures. Backend adapter/API behavior is separately exercised with an injected RPC fetcher.
- December 3 live connectivity check: the official EVM endpoint returned `eth_chainId = 0x190` (400). A live successful contract read is **not yet verified**: no deployed sample contract address has been confirmed. This is not a live query/deployment certification.
- Desktop and phone screenshots were visually reviewed. Physical devices, Safari, browser-wallet signing, native MEC balances, a deployment UI, source verification, and public deployment remain outside this increment. Signed contract writes are documented separately in [EVM_WRITE.md](EVM_WRITE.md). The generic marketing-page design gate remains inactive as previously documented.
