# Local distribution

ME Workbench is a local-first developer tool. It runs the API and the built web
app from one process on `127.0.0.1`; no public backend, account, or hosted
workspace is required.

## Install from a tarball

```sh
npm pack --cache /tmp/npm-cache-me
npm install -g ./me-workbench-0.1.0.tgz
ME_EVM_PRIVATE_KEY=0x… me-workbench
```

The command opens http://127.0.0.1:4317. Data lives in `~/.me-workbench` until
you pass `--data`.

## Commands

```sh
me-workbench                         # open http://127.0.0.1:4317
me-workbench --port 4400             # another port (retries if busy)
me-workbench --data ./workspace      # keep data next to the project
me-workbench --no-open               # do not launch a browser
```

Only loopback is allowed by default. A non-loopback host requires a token:

```sh
WORKBENCH_API_TOKEN=... me-workbench --host 0.0.0.0
WORKBENCH_ALLOWED_ORIGINS=http://192.168.1.20:4317 me-workbench --host 0.0.0.0
```

## Docker

```sh
docker build -t me-workbench .
docker run --rm -p 4317:4317 \
  -e WORKBENCH_API_TOKEN=<32–256 url-safe chars> \
  -e WORKBENCH_ALLOWED_ORIGINS=http://localhost:4317 \
  -e ME_EVM_PRIVATE_KEY=0x… \
  -v "$HOME/.me-workbench:/data" \
  me-workbench
```

The container binds `0.0.0.0`, so the token is mandatory. Without
`ME_EVM_PRIVATE_KEY`, reads work but writes are disabled.

## What is intentionally not included

- No public write endpoint. A hosted read-only demo may be added later.
- No auto-update or installer signing yet; the tarball is the supported form.
- No multi-user storage. One process owns one workspace directory.
- Node.js 24 or newer is required for the CLI.
- Docker image build is not verified in this environment (the daemon was not
  running during the handover).
