#!/usr/bin/env node
/**
 * Deploy the sample Counter contract to the ME EVM testnet (chain ID 400).
 *
 * Usage:
 *   node scripts/deploy-counter.mjs
 *
 * The key is read from ME_TEST_PRIVATE_KEY, or from the local test-only file
 * .data/me-test-wallet.json generated during handover. Never commit either.
 * This script does not print the key.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { JsonRpcProvider, Wallet, ContractFactory, formatEther } from 'ethers';

const RPC = process.env.ME_EVM_RPC || 'http://118.175.0.249:8545';
const artifact = JSON.parse(readFileSync(new URL('../contracts/Counter.artifact.json', import.meta.url)));
const provider = new JsonRpcProvider(RPC, 400, { staticNetwork: true });

function loadKey() {
  if (process.env.ME_TEST_PRIVATE_KEY) return process.env.ME_TEST_PRIVATE_KEY;
  try {
    return JSON.parse(readFileSync('.data/me-test-wallet.json', 'utf8')).privateKey;
  } catch {
    console.error('No key: set ME_TEST_PRIVATE_KEY or create .data/me-test-wallet.json.');
    process.exit(1);
  }
}

const wallet = new Wallet(loadKey(), provider);
const balance = await provider.getBalance(wallet.address);
const chainId = (await provider.getNetwork()).chainId;
console.log(`RPC        ${RPC}`);
console.log(`Chain ID   ${chainId}`);
console.log(`Deployer   ${wallet.address}`);
console.log(`Balance    ${formatEther(balance)} MEC`);

if (chainId !== 400n) {
  console.error('Wrong chain ID; expected 400. Refusing to deploy.');
  process.exit(1);
}
if (balance === 0n) {
  console.error('Balance is zero. Fund the address from https://www.mec.me/en-US/faucet first.');
  process.exit(2);
}

const factory = new ContractFactory(artifact.abi, artifact.bytecode, wallet);
console.log('Deploying Counter…');
const contract = await factory.deploy();
const receipt = await contract.deploymentTransaction().wait();
const address = await contract.getAddress();
console.log(`Address    ${address}`);
console.log(`Tx hash    ${receipt.hash}`);
console.log(`Block      ${receipt.blockNumber}`);
console.log(`Gas used   ${receipt.gasUsed}`);

const record = {
  networkId: 'me-evm-400',
  chainId: '400',
  rpc: RPC,
  contract: 'Counter',
  address,
  txHash: receipt.hash,
  blockNumber: receipt.blockNumber,
  deployedAt: new Date().toISOString(),
};
writeFileSync('.data/sample-contract.json', JSON.stringify(record, null, 2));
console.log('Saved .data/sample-contract.json');
