import { randomUUID } from 'node:crypto';
import { contractInput, contractWriteInput, EVM_NETWORK } from '../../shared/contracts.js';
import type { Execution } from '../../shared/types.js';
import type { Fetcher } from './me.js';
import { requireSigner } from './signer.js';
import type { Wallet } from 'ethers';

export const EVM_RPC = 'http://118.175.0.249:8545';

function evmRpc(fetcher: Fetcher = fetch) {
  let id = 0;
  return async (method: string, params: unknown[]) => {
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
}

export async function executeContract(
  input: Record<string, unknown>,
  fetcher: Fetcher = fetch
): Promise<Execution> {
  const started = performance.now();
  const query = contractInput(input);
  const rpc = evmRpc(fetcher);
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

export interface TransactionLookup {
  hash: string;
  status: 'pending' | 'success' | 'failed';
  blockNumber?: string;
  blockHash?: string;
  gasUsed?: string;
  from?: string;
  to?: string | null;
}

/**
 * Reads an existing transaction receipt. It never rebroadcasts the transaction,
 * so checking a pending hash is safe.
 */
export async function lookupTransaction(
  hash: string,
  fetcher: Fetcher = fetch
): Promise<TransactionLookup> {
  if (!/^0x[0-9a-f]{64}$/i.test(hash)) throw new Error('Enter a valid transaction hash.');
  const rpc = evmRpc(fetcher);
  if (BigInt(await rpc('eth_chainId', [])) !== 400n)
    throw new Error('Expected ME EVM testnet chain ID 400.');
  const receipt = await rpc('eth_getTransactionReceipt', [hash]);
  if (!receipt) return { hash, status: 'pending' };
  const validStatus = receipt.status === '0x0' || receipt.status === '0x1';
  if (
    !validStatus ||
    typeof receipt.blockNumber !== 'string' ||
    !/^0x[0-9a-f]+$/i.test(receipt.blockNumber) ||
    typeof receipt.gasUsed !== 'string' ||
    !/^0x[0-9a-f]+$/i.test(receipt.gasUsed)
  )
    throw new Error('Invalid EVM receipt response.');
  return {
    hash,
    status: receipt.status === '0x1' ? 'success' : 'failed',
    blockNumber: BigInt(receipt.blockNumber).toString(),
    blockHash: typeof receipt.blockHash === 'string' ? receipt.blockHash : undefined,
    gasUsed: BigInt(receipt.gasUsed).toString(),
    from: typeof receipt.from === 'string' ? receipt.from : undefined,
    to: typeof receipt.to === 'string' ? receipt.to : undefined,
  };
}

/**
 * Signs and broadcasts one state-changing contract call on ME EVM testnet.
 * The signing key stays in the server process; the input must carry
 * confirm:true so a request cannot be turned into a transaction silently.
 */
export async function executeContractWrite(
  input: Record<string, unknown>,
  fetcher: Fetcher = fetch,
  signer?: Wallet | null
): Promise<Execution> {
  const started = performance.now();
  const query = contractWriteInput(input);
  const wallet = signer ?? requireSigner();
  const rpc = evmRpc(fetcher);
  if (BigInt(await rpc('eth_chainId', [])) !== 400n)
    throw new Error('Expected ME EVM testnet chain ID 400.');
  const code = await rpc('eth_getCode', [query.address, 'latest']);
  if (typeof code !== 'string' || !/^0x(?:[0-9a-f]{2})+$/i.test(code))
    throw new Error('No contract bytecode at this address.');
  const from = wallet.address;
  const nonce = Number(BigInt(await rpc('eth_getTransactionCount', [from, 'pending'])));
  const estimate = BigInt(
    await rpc('eth_estimateGas', [{ from, to: query.address, data: query.data }])
  );
  const gasLimit = estimate + estimate / 5n;
  const latest = await rpc('eth_getBlockByNumber', ['latest', false]);
  const baseFee = BigInt(latest?.baseFeePerGas ?? '0x0');
  const gasPrice = BigInt(await rpc('eth_gasPrice', []));
  const maxFeePerGas = baseFee > 0n ? baseFee * 2n : gasPrice > 0n ? gasPrice : 1n;
  const tx = {
    to: query.address,
    data: query.data,
    nonce,
    gasLimit,
    maxFeePerGas,
    maxPriorityFeePerGas: 0n,
    value: 0n,
    chainId: 400,
    type: 2,
  };
  const raw = await wallet.signTransaction(tx);
  const hash = await rpc('eth_sendRawTransaction', [raw]);
  if (typeof hash !== 'string' || !/^0x[0-9a-f]{64}$/i.test(hash))
    throw new Error('The EVM node did not return a transaction hash.');

  const common = {
    transactionHash: hash,
    from,
    to: query.address,
    method: query.fn.format('sighash'),
    chainId: '400',
  };
  const pending = (message?: string): Execution => ({
    id: randomUUID(),
    operation: 'me.evm.write',
    mode: 'me-testnet',
    networkId: EVM_NETWORK,
    input,
    output: {
      result: { value: 'pending', ...common },
      transaction: { hash, status: 'pending', nonce },
      source: { rpc: EVM_RPC },
      environment: EVM_NETWORK,
    },
    status: 'pending',
    durationMs: Math.round(performance.now() - started),
    createdAt: new Date().toISOString(),
    ...(message ? { error: message } : {}),
  });
  const deadline = Date.now() + 60_000;
  let receipt: any;
  try {
    while (Date.now() < deadline) {
      receipt = await rpc('eth_getTransactionReceipt', [hash]);
      if (receipt) break;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  } catch (error) {
    // The transaction was already broadcast; never report it as a failed send.
    return pending(
      `Broadcast succeeded but confirmation lookup failed: ${(error as Error).message}`
    );
  }
  const durationMs = Math.round(performance.now() - started);
  if (!receipt) return pending();
  const success = receipt.status === '0x1' || receipt.status === 1;
  if (!success) {
    return {
      id: randomUUID(),
      operation: 'me.evm.write',
      mode: 'me-testnet',
      networkId: EVM_NETWORK,
      input,
      output: {
        result: { value: 'failed', ...common, blockNumber: receipt.blockNumber },
        transaction: {
          hash,
          status: 'failed',
          nonce,
          blockNumber: BigInt(receipt.blockNumber).toString(),
          gasUsed: BigInt(receipt.gasUsed ?? '0x0').toString(),
        },
        source: { rpc: EVM_RPC },
        environment: EVM_NETWORK,
      },
      status: 'error',
      durationMs,
      createdAt: new Date().toISOString(),
      error: 'The transaction was mined but reverted.',
    };
  }
  return {
    id: randomUUID(),
    operation: 'me.evm.write',
    mode: 'me-testnet',
    networkId: EVM_NETWORK,
    input,
    output: {
      result: {
        value: 'success',
        ...common,
        blockNumber: BigInt(receipt.blockNumber).toString(),
        blockHash: receipt.blockHash,
        gasUsed: BigInt(receipt.gasUsed ?? '0x0').toString(),
      },
      transaction: {
        hash,
        status: 'success',
        nonce,
        blockNumber: BigInt(receipt.blockNumber).toString(),
        blockHash: receipt.blockHash,
        gasUsed: BigInt(receipt.gasUsed ?? '0x0').toString(),
      },
      source: { rpc: EVM_RPC },
      environment: EVM_NETWORK,
    },
    status: 'success',
    durationMs,
    createdAt: new Date().toISOString(),
  };
}
