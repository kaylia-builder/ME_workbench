import { describe, expect, it } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lookupTransaction } from '../server/chain/evm';
import { createApp } from '../server/app';
import { FileStore } from '../server/storage/store';

const hash = '0x' + 'a'.repeat(64);

function fixture(options: { chain?: string; receipt?: unknown } = {}) {
  const calls: string[] = [];
  const fetcher: typeof fetch = async (_url, init) => {
    const body = JSON.parse(init!.body as string);
    calls.push(body.method);
    if (body.method === 'eth_chainId') {
      return new Response(
        JSON.stringify({ jsonrpc: '2.0', id: body.id, result: options.chain ?? '0x190' })
      );
    }
    if (body.method === 'eth_getTransactionReceipt') {
      return new Response(
        JSON.stringify({ jsonrpc: '2.0', id: body.id, result: options.receipt ?? null })
      );
    }
    throw new Error(`Unexpected method ${body.method}`);
  };
  return { fetcher, calls };
}

const receipt = {
  status: '0x1',
  blockNumber: '0x10',
  blockHash: '0x' + 'b'.repeat(64),
  gasUsed: '0x5208',
  from: '0x1111111111111111111111111111111111111111',
  to: '0x2222222222222222222222222222222222222222',
};

describe('transaction receipt lookup', () => {
  it('reports pending without rebroadcasting, and returns a confirmed receipt', async () => {
    const pending = fixture();
    expect(await lookupTransaction(hash, pending.fetcher)).toEqual({ hash, status: 'pending' });
    expect(pending.calls).toEqual(['eth_chainId', 'eth_getTransactionReceipt']);
    const success = await lookupTransaction(hash, fixture({ receipt }).fetcher);
    expect(success).toMatchObject({
      status: 'success',
      blockNumber: '16',
      gasUsed: '21000',
      to: receipt.to,
    });
    const failed = await lookupTransaction(
      hash,
      fixture({ receipt: { ...receipt, status: '0x0' } }).fetcher
    );
    expect(failed.status).toBe('failed');
  });

  it('rejects malformed hashes, wrong chains and incomplete receipts', async () => {
    await expect(lookupTransaction('0x1234', fixture().fetcher)).rejects.toThrow('hash');
    await expect(lookupTransaction(hash, fixture({ chain: '0x1' }).fetcher)).rejects.toThrow('400');
    await expect(
      lookupTransaction(hash, fixture({ receipt: { ...receipt, blockNumber: 'latest' } }).fetcher)
    ).rejects.toThrow('receipt');
  });

  it('exposes the lookup through the API without a signer', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-lookup-'));
    const app = createApp(new FileStore(join(dir, 'state.json')), fixture({ receipt }).fetcher);
    try {
      const found = await app.inject({ url: `/api/evm/transactions/${hash}` });
      expect(found.statusCode).toBe(200);
      expect(found.json()).toMatchObject({ status: 'success', blockNumber: '16' });
      expect(
        (await app.inject({ url: '/api/evm/transactions/0x1234' })).statusCode
      ).toBe(400);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });
});
