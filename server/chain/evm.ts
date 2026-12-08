import { randomUUID } from 'node:crypto';
import { contractInput, EVM_NETWORK } from '../../shared/contracts.js';
import type { Execution } from '../../shared/types.js';
import type { Fetcher } from './me.js';

export const EVM_RPC = 'http://118.175.0.249:8545';
export async function executeContract(
  input: Record<string, unknown>,
  fetcher: Fetcher = fetch
): Promise<Execution> {
  const started = performance.now();
  const query = contractInput(input);
  let id = 0;
  const rpc = async (method: string, params: unknown[]) => {
    const requestId = ++id;
    const response = await fetcher(EVM_RPC, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'error',
      body: JSON.stringify({ jsonrpc: '2.0', id: requestId, method, params }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error(`EVM node HTTP ${response.status}.`);
    const text = await response.text();
    if (text.length > 1024 * 1024) throw new Error('EVM response is too large.');
    const body = JSON.parse(text);
    if (body.id !== requestId || body.jsonrpc !== '2.0')
      throw new Error('Invalid EVM RPC response.');
    if (body.error)
      throw new Error(`EVM query failed: ${String(body.error.message).slice(0, 500)}`);
    if (!Object.hasOwn(body, 'result')) throw new Error('Invalid EVM RPC response.');
    return body.result;
  };
  if (BigInt(await rpc('eth_chainId', [])) !== 400n)
    throw new Error('Expected ME EVM testnet chain ID 400.');
  const block = await rpc('eth_getBlockByNumber', [
    query.blockHeight ? `0x${BigInt(query.blockHeight).toString(16)}` : 'latest',
    false,
  ]);
  if (!block || !/^0x[0-9a-f]+$/i.test(block.number) || !/^0x[0-9a-f]{64}$/i.test(block.hash))
    throw new Error('Invalid EVM block response.');
  if (query.blockHeight && BigInt(block.number) !== BigInt(query.blockHeight))
    throw new Error('EVM node returned a different block height.');
  const code = await rpc('eth_getCode', [query.address, block.number]);
  if (typeof code !== 'string' || !/^0x(?:[0-9a-f]{2})+$/i.test(code))
    throw new Error('No contract bytecode at this address and block.');
  const raw = await rpc('eth_call', [{ to: query.address, data: query.data }, block.number]);
  let decoded: unknown[];
  try {
    decoded = JSON.parse(
      JSON.stringify(
        query.iface.decodeFunctionResult(query.fn, raw).toArray(true),
        (_key, value) => (typeof value === 'bigint' ? value.toString() : value)
      )
    );
  } catch {
    throw new Error('Cannot decode the contract response with this ABI.');
  }
  return {
    id: randomUUID(),
    operation: 'me.evm.read',
    mode: 'me-testnet',
    networkId: EVM_NETWORK,
    input,
    output: {
      result: {
        value: decoded.length === 1 ? decoded[0] : decoded,
        address: query.address,
        method: query.fn.format('sighash'),
        blockHeight: BigInt(block.number).toString(),
        blockHash: block.hash,
        chainId: '400',
      },
      source: { rpc: EVM_RPC },
      environment: EVM_NETWORK,
    },
    status: 'success',
    durationMs: Math.round(performance.now() - started),
    createdAt: new Date().toISOString(),
  };
}
