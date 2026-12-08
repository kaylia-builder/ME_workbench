import { describe, it, expect } from 'vitest';
import { Interface } from 'ethers';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { contractInput, readFunctions } from '../shared/contracts';
import { executeContract } from '../server/chain/evm';
import { createApp } from '../server/app';
import { FileStore } from '../server/storage/store';
import { validateSteps } from '../server/runner/scenarios';

const abi = ['function balanceOf(address account) view returns (uint256)'];
const address = '0x1111111111111111111111111111111111111111';
const input = () => ({ address, abi, method: 'balanceOf(address)', args: [address] });
const iface = new Interface(abi);
function fixture(options: { chain?: string; code?: string; raw?: string; revert?: boolean } = {}) {
  const methods: string[] = [];
  const calls: { method: string; params: any[] }[] = [];
  let reads = 0;
  const fetcher: typeof fetch = async (_url, init) => {
    const body = JSON.parse(init!.body as string);
    methods.push(body.method);
    calls.push(body);
    if (body.method === 'eth_call') reads++;
    const result =
      body.method === 'eth_chainId'
        ? (options.chain ?? '0x190')
        : body.method === 'eth_getBlockByNumber'
          ? { number: '0x64', hash: '0x' + 'a'.repeat(64) }
          : body.method === 'eth_getCode'
            ? (options.code ?? '0x6000')
            : (options.raw ??
              iface.encodeFunctionResult('balanceOf', [900719925474099312345n + BigInt(reads)]));
    return new Response(
      JSON.stringify({
        jsonrpc: '2.0',
        id: body.id,
        ...(options.revert && body.method === 'eth_call'
          ? { error: { code: 3, message: 'execution reverted' } }
          : { result }),
      })
    );
  };
  return { fetcher, methods, calls };
}

describe('read-only ME EVM contracts', () => {
  it('selects overloads and rejects writes, bad arguments, unsafe numbers and arbitrary RPC fields before network requests', () => {
    expect(
      readFunctions({
        abi: [
          ...abi,
          'function balanceOf() view returns (uint256)',
          'function mint(address,uint256)',
        ],
      }).map((fn) => fn.format('sighash'))
    ).toEqual(['balanceOf(address)', 'balanceOf()']);
    expect(() =>
      contractInput({
        ...input(),
        abi: ['function mint(address,uint256)'],
        method: 'mint(address,uint256)',
        args: [address, '7'],
      })
    ).toThrow('view or pure');
    expect(() => contractInput({ ...input(), address: '0x123' })).toThrow('address');
    expect(() => contractInput({ ...input(), method: 'balanceOf' })).toThrow('signature');
    expect(() => contractInput({ ...input(), args: [] })).toThrow('arguments');
    expect(() => contractInput({ ...input(), rpc: 'http://unrelated.invalid' })).toThrow('field');
    expect(() => contractInput({ ...input(), args: [9007199254740992] })).toThrow('strings');
    expect(() => contractInput({ ...input(), blockHeight: 100 })).toThrow('decimal');
  });
  it('verifies the chain, checks code, pins calls to a block, and retains uint256 precision', async () => {
    const f = fixture();
    const result = await executeContract(input(), f.fetcher);
    expect(result.networkId).toBe('me-evm-400');
    expect(result.output.result).toMatchObject({
      value: '900719925474099312346',
      blockHeight: '100',
      chainId: '400',
    });
    expect(f.methods).toEqual(['eth_chainId', 'eth_getBlockByNumber', 'eth_getCode', 'eth_call']);
    expect(f.calls[3].params[1]).toBe('0x64');
    expect(f.calls[3].params[0]).toEqual({
      to: address,
      data: iface.encodeFunctionData('balanceOf', [address]),
    });
  });
  it('rejects wrong chains, empty addresses, reverted and undecodable responses', async () => {
    for (const [options, message] of [
      [{ chain: '0x1' }, '400'],
      [{ code: '0x' }, 'bytecode'],
      [{ revert: true }, 'reverted'],
      [{ raw: '0x' }, 'decode'],
    ] as const)
      await expect(executeContract(input(), fixture(options).fetcher)).rejects.toThrow(message);
  });
  it('saves, reruns fresh calls, exports/imports and prevents mixed EVM/Hub scenarios', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'me-evm-'));
    const f = fixture();
    const app = createApp(new FileStore(join(dir, 'state.json')), f.fetcher);
    try {
      const first = (
        await app.inject({
          method: 'POST',
          url: '/api/execute',
          payload: { operation: 'me.evm.read', input: input() },
        })
      ).json();
      const saved = (
        await app.inject({
          method: 'POST',
          url: '/api/tests',
          payload: {
            name: 'Contract balance',
            operation: 'me.evm.read',
            input: input(),
            assertion: {
              path: 'result.value',
              operator: 'equals',
              expected: first.output.result.value,
            },
          },
        })
      ).json();
      expect(saved.networkId).toBe('me-evm-400');
      const run = (await app.inject({ method: 'POST', url: `/api/tests/${saved.id}/run` })).json();
      expect(run.status).toBe('failed');
      expect(run.assertion.actual).toBe('900719925474099312347');
      const exported = (await app.inject({ url: `/api/tests/${saved.id}/export` })).json();
      expect(exported.test.networkId).toBe('me-evm-400');
      const imported = await app.inject({
        method: 'POST',
        url: '/api/tests/import',
        payload: exported,
      });
      expect(imported.statusCode).toBe(201);
      expect(imported.json().input).toEqual(input());
      exported.test.networkId = 'mechain_400-1';
      expect(
        (await app.inject({ method: 'POST', url: '/api/tests/import', payload: exported }))
          .statusCode
      ).toBe(400);
      expect(() =>
        validateSteps([
          { id: 'one', operation: 'me.evm.read', input: input(), assertion: saved.assertion },
          { id: 'two', operation: 'me.status', input: {}, assertion: saved.assertion },
        ])
      ).toThrow('same network');
      expect(
        f.methods.every((method) =>
          ['eth_chainId', 'eth_getBlockByNumber', 'eth_getCode', 'eth_call'].includes(method)
        )
      ).toBe(true);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  });
});
