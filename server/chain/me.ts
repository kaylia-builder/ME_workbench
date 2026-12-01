import { randomUUID } from 'node:crypto';
import type { Execution, Operation } from '../../shared/types.js';

export const ME = {
  id: 'me-testnet',
  chainId: 'mechain_400-1',
  rpc: 'https://beta-hub-26657.explorer-testnet.me',
} as const;
export const isME = (operation: Operation) => operation.startsWith('me.');
export type Fetcher = typeof fetch;

// Fixed official endpoints: request parameters cannot turn this into an arbitrary URL proxy.
export async function executeME(
  operation: Operation,
  input: Record<string, unknown>,
  fetcher: Fetcher = fetch
): Promise<Execution> {
  const start = performance.now();
  const read = async (url: string): Promise<any> => {
    const response = await fetcher(url, { signal: AbortSignal.timeout(12_000), redirect: 'error' });
    if (!response.ok) throw new Error(`ME node returned HTTP ${response.status}.`);
    const body = await response.json();
    if (body.error || body.code)
      throw new Error(body.error?.message || body.message || 'ME node rejected the query.');
    return body;
  };
  if (operation !== 'me.status' && operation !== 'me.block')
    throw new Error('Unsupported ME query.');
  if (operation === 'me.status' && Object.keys(input).length)
    throw new Error('Network status expects {}.');
  if (
    operation === 'me.block' &&
    (Object.keys(input).some((k) => k !== 'height') ||
      (input.height !== undefined &&
        (typeof input.height !== 'string' || !/^[1-9][0-9]{0,19}$/.test(input.height))))
  )
    throw new Error('height must be a positive integer string, or omit it for the latest block.');
  const status = await read(`${ME.rpc}/status`);
  const chainId = status.result?.node_info?.network;
  if (chainId !== ME.chainId)
    throw new Error(`Wrong ME network: expected ${ME.chainId}, received ${String(chainId)}.`);
  const sync = status.result?.sync_info;
  if (!sync || !/^\d+$/.test(sync.latest_block_height) || typeof sync.catching_up !== 'boolean')
    throw new Error('ME node returned an invalid status response.');
  let result: Record<string, unknown> = {
    value: chainId,
    network: chainId,
    height: sync.latest_block_height,
    blockTime: sync.latest_block_time,
    catchingUp: sync.catching_up,
  };
  if (operation === 'me.block') {
    const block = await read(
      `${ME.rpc}/block${input.height ? `?height=${encodeURIComponent(String(input.height))}` : ''}`
    );
    const header = block.result?.block?.header;
    const hash = block.result?.block_id?.hash;
    if (
      header?.chain_id !== ME.chainId ||
      !/^[1-9][0-9]*$/.test(header?.height ?? '') ||
      typeof hash !== 'string' ||
      !/^[A-Fa-f0-9]{64}$/.test(hash)
    )
      throw new Error('ME node returned an invalid block or mismatched network.');
    if (input.height && header.height !== input.height)
      throw new Error('ME node returned a different block height than requested.');
    result = {
      value: hash,
      height: header.height,
      hash,
      blockTime: header.time,
      network: ME.chainId,
    };
  }

  return {
    id: randomUUID(),
    mode: 'me-testnet',
    networkId: ME.chainId,
    operation,
    input,
    output: {
      result,
      environment: ME.id,
      source: { rpc: ME.rpc },
      queriedAt: new Date().toISOString(),
    },
    status: 'success',
    durationMs: Math.round(performance.now() - start),
    createdAt: new Date().toISOString(),
  };
}
