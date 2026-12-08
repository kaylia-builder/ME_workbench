# Share tests and scenarios

Implemented December 2, 2026. Covers the scenario portability part of PRD F11 for currently supported operations. This does not add transaction signing, numeric greater-than-or-equal assertions, or run-to-run comparison.

December 3 extension: the same version-1 envelope also supports `me.evm.read` with network ID `me-evm-400`. Its input retains an address, one read-only ABI function, its full signature, argument array, and optional block height. See [contract reads](CONTRACT_READ.md). EVM steps cannot be mixed with Hub steps even though both are on ME infrastructure.

## Try it

1. Open **Tests**, choose **Import test**, and select a JSON file or paste its contents.
2. Choose **Validate file**. Review the name, network, step count, and local write count.
3. Choose **Import as new test**. A new test opens in the editor. Existing tests are retained, even when names are identical. Nothing executes during preview or import.
4. Review the definition and run it explicitly. Local write scenarios still require the existing run confirmation.
5. Choose **Export saved test** in the configuration header to download its definition. Save editor changes first if you want them included; export always uses the persisted definition.

Import/export is available on desktop and mobile, in all five interface languages. The native file picker and download handling depend on the device/browser. Physical-device file handling remains to be checked; browser verification used Chrome desktop and 390px layouts.

Example files:

- [Local write/read](../examples/local-write-read.json): sets the simulated counter to 7 and checks the read result against the previous step. This changes local demo state when run, with no automatic rollback.
- [ME network/block queries](../examples/me-status-block.json): verifies the real ME testnet network and uses its reported height to request a block. It needs a reachable official node; no wallet or test funds are required. Importing this file needs no node connection. It does not promise that the node is currently reachable.

## Format version 1

```json
{
  "format": "me-workbench-test",
  "version": 1,
  "test": {
    "kind": "single",
    "name": "Check the ME network",
    "networkId": "mechain_400-1",
    "steps": [
      {
        "id": "network",
        "operation": "me.status",
        "input": {},
        "assertion": {
          "path": "result.value",
          "operator": "equals",
          "expected": "mechain_400-1"
        }
      }
    ]
  }
}
```

`kind` is `single` (exactly one step) or `scenario` (1–20 steps). The file format version is separate from the internal stored scenario schema version. Single tests remain single tests when reimported. A fresh ID and creation time are assigned at import. Names, operation IDs, network IDs, and JSON values are not translated.

The accepted network IDs are `local-demo` and `mechain_400-1`. Every step must match the declared network. Supported operations are `counter.get`, `counter.set`, `network.status`, `me.status`, and `me.block`; assertions support `equals` and `exists`. References use `{"$ref":"earlierStep.result.field"}` and must target an earlier step. Missing response fields are reported at execution time, since import never queries nodes.

Files must be at most 64 KiB, with bounded nesting and no unknown schema fields. Unsupported versions, unknown operations, invalid parameter shapes, unsafe keys, duplicate step IDs, mixed/mismatched networks, and invalid/forward references are rejected before saving. Validation is repeated by the import endpoint, so preview is not a security boundary.

Large integers must be JSON strings. Unsafe integer numbers are rejected to avoid saving already-rounded values. Actual values must use the matching type for an equality assertion; importing a numeric string does not convert the node's response type.

Exports use an explicit allowlist of definition fields: no workspace ID, creation time, run reports, execution history, node configuration, or account/signing state is included. Recognized credential field names in JSON objects are rejected, but arbitrary text in names and expected values cannot be proven secret-free. Do not put passwords, private keys, or seed phrases in these fields. This feature does not scan arbitrary prose for secrets.

## API

- `GET /api/tests/:id/export`: validate and return a saved portable definition.
- `POST /api/tests/import/preview`: validate without changing state or executing operations.
- `POST /api/tests/import`: validate again and create a new saved test. No overwrite or automatic execution.

Failed validation leaves the workspace unchanged. Current workspace capacity remains 100 saved tests. Existing origin restrictions remain in place; this is still a local workspace service.

## Verification

- TypeScript and production build passed.
- 24 unit/API tests passed, including portability, reference execution after roundtrip, legacy single tests, persistence, network binding, validation failures, credentials, and large integers.
- 9 Chrome browser tests passed, with 2 opt-in live-node checks skipped. New checks exercise file selection, malformed-version feedback, preview, download contents, unsaved-edit behavior, independent imported copies, rerun, and reload at 1440px and 390px.
- Desktop and phone import previews were visually inspected. This is not a physical-device or Safari certification. No live network success is claimed for this increment. The general landing-page design gate remains inactive, as recorded for the mobile update.
