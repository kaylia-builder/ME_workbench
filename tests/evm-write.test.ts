import { describe, expect, it } from 'vitest';
import { Interface, Transaction, Wallet } from 'ethers';
import { contractWriteInput, writeFunctions } from '../shared/contracts';
import { executeContractWrite } from '../server/chain/evm';
import { createApp } from '../server/app';
import { FileStore } from '../server/storage/store';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const address = '0x1111111111111111111111111111111111111111';
const signer = new Wallet(Wallet.createRandom().privateKey);
const abi = ['function set(uint256 next)'];
const input = (overrides: Record<string, unknown> = {}) => ({
  address,
  abi,
  method: 'set(uint256)',
  args: ['7'],
  confirm: true,
  ...overrides,
});

function fixture(options: { chain?: string; status?: string; receiptError?: boolean } = {}) {
  const calls: any[] = [];
  const fetcher: typeof fetch = async (_url, init) => {
    const body = JSON.parse(init!.body as string);
    calls.push(body);
    let result: unknown;
    switch (body.method) {
      case 'eth_chainId':
        result = options.chain ?? '0x190';
        break;
      case 'eth_getCode':
        result = '0x6000';
        break;
      case 'eth_getTransactionCount':
        result = '0x0';
        break;
      case 'eth_estimateGas':
        result = '0x186a0';
        break;
      case 'eth_getBlockByNumber':
        result = {
          number: '0x64',
          hash: '0x' + 'a'.repeat(64),
          baseFeePerGas: '0x7',
        };
        break;
      case 'eth_gasPrice':
        result = '0x7';
        break;
      case 'eth_sendRawTransaction':
        result = '0x' + 'b'.repeat(64);
        break;
      case 'eth_call':
        result = new Interface(['function get() view returns (uint256)']).encodeFunctionResult(
          'get',
          [7]
        );
        break;
      case 'eth_getTransactionReceipt':
        if (options.receiptError) throw new Error('receipt lookup unavailable');
        result = {
          transactionHash: '0x' + 'b'.repeat(64),
          status: options.status ?? '0x1',
          blockNumber: '0x65',
          blockHash: '0x' + 'c'.repeat(64),
          gasUsed: '0x5208',
        };
        break;
      default:
        throw new Error(`Unexpected method ${body.method}`);
    }
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: body.id, result }));
  };
  return { fetcher, calls };
}

describe('signed ME EVM writes', () => {
  it('validates confirm, mutability, signature and arguments before any network request', () => {
    expect(writeFunctions({ abi: ['function set(uint256)', 'function get() view returns (uint256)'] }).map((fn) => fn.format('sighash'))).toEqual(['set(uint256)']);
    expect(() => contractWriteInput(input({ confirm: false }))).toThrow('Confirm');
    expect(() => contractWriteInput(input({ abi: ['function get() view returns (uint256)'], method: 'get()', args: [] }))).toThrow('state-changing');
    expect(() => contractWriteInput(input({ method: 'set' }))).toThrow('signature');
    expect(() => contractWriteInput(input({ args: [] }))).toThrow('arguments');
    expect(() => contractWriteInput(input({ gas: '1' }))).toThrow('field');
    expect(() => contractWriteInput(input({ args: [{ $ref: 'one.result.value' }] }))).toThrow('references');
  });

  it('signs, broadcasts and confirms one transaction with a real sender address', async () => {
    const f = fixture();
    const result = await executeContractWrite(input(), f.fetcher, signer);
    expect(result.status).toBe('success');
    expect(result.operation).toBe('me.evm.write');
    expect(result.networkId).toBe('me-evm-400');
    expect(result.output.result).toMatchObject({
      value: 'success',
      from: signer.address,
      to: address,
      method: 'set(uint256)',
      transactionHash: '0x' + 'b'.repeat(64),
      blockNumber: '101',
    });
    expect(result.output.transaction).toMatchObject({ status: 'success', nonce: 0 });
    expect(f.calls.map((call) => call.method)).toEqual([
      'eth_chainId',
      'eth_getCode',
      'eth_getTransactionCount',
      'eth_estimateGas',
      'eth_getBlockByNumber',
      'eth_gasPrice',
      'eth_sendRawTransaction',
      'eth_getTransactionReceipt',
    ]);
    const raw = f.calls.find((call) => call.method === 'eth_sendRawTransaction').params[0];
    expect(Transaction.from(raw).from).toBe(signer.address);
  });

  it('rejects the wrong chain and reports a reverted transaction as an error', async () => {
    await expect(
      executeContractWrite(input(), fixture({ chain: '0x1' }).fetcher, signer)
    ).rejects.toThrow('400');
    const reverted = await executeContractWrite(
      input(),
      fixture({ status: '0x0' }).fetcher,
      signer
    );
    expect(reverted.status).toBe('error');
    expect(reverted.error).toContain('reverted');
    expect(reverted.output.result).toMatchObject({ value: 'failed' });
  });

  it('keeps the transaction hash and reports pending when confirmation lookup fails', async () => {
    const result = await executeContractWrite(
      input(),
      fixture({ receiptError: true }).fetcher,
      signer
    );
    expect(result.status).toBe('pending');
    expect(result.error).toContain('confirmation lookup failed');
    expect(result.output.transaction).toMatchObject({
      hash: '0x' + 'b'.repeat(64),
      status: 'pending',
    });
  });

  it('runs a write-then-read scenario and keeps the transaction in the step report', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-write-scenario-'));
    const f = fixture();
    const app = createApp(new FileStore(join(dir, 'state.json')), f.fetcher, {}, signer);
    try {
      const created = await app.inject({
        method: 'POST',
        url: '/api/scenarios',
        payload: {
          name: 'Write then read',
          steps: [
            {
              id: 'write',
              operation: 'me.evm.write',
              input: input(),
              assertion: { path: 'result.value', operator: 'equals', expected: 'success' },
            },
            {
              id: 'read',
              operation: 'me.evm.read',
              input: {
                address,
                abi: ['function get() view returns (uint256)'],
                method: 'get()',
                args: [],
              },
              assertion: { path: 'result.value', operator: 'equals', expected: '7' },
            },
          ],
        },
      });
      expect(created.statusCode).toBe(201);
      const run = (
        await app.inject({ method: 'POST', url: `/api/tests/${created.json().id}/run` })
      ).json();
      expect(run.status).toBe('passed');
      expect(run.steps).toHaveLength(2);
      expect(run.steps[0].status).toBe('passed');
      expect(run.steps[0].execution.output.transaction).toMatchObject({
        hash: '0x' + 'b'.repeat(64),
        status: 'success',
      });
      expect(run.steps[1].status).toBe('passed');
      expect(run.steps[1].assertion.actual).toBe('7');
      const runs = (await app.inject({ url: '/api/runs' })).json();
      expect(runs.total).toBe(1);
      expect(runs.runs[0].steps[0].execution.output.result.value).toBe('success');
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('exposes only the public signer address and requires confirm through the API', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-write-'));
    const f = fixture();
    const app = createApp(new FileStore(join(dir, 'state.json')), f.fetcher, {}, signer);
    try {
      expect((await app.inject({ url: '/api/signer' })).json()).toEqual({
        configured: true,
        address: signer.address,
        networkId: 'me-evm-400',
      });
      const denied = await app.inject({
        method: 'POST',
        url: '/api/execute',
        payload: { operation: 'me.evm.write', input: input({ confirm: false }) },
      });
      expect(denied.statusCode).toBe(400);
      expect(denied.json().error).toContain('Confirm');
      expect(f.calls).toEqual([]);
      const ok = await app.inject({
        method: 'POST',
        url: '/api/execute',
        payload: { operation: 'me.evm.write', input: input() },
      });
      expect(ok.statusCode).toBe(200);
      expect(ok.json().status).toBe('success');
      expect(ok.json().input).not.toHaveProperty('privateKey');
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });
});
