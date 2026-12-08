import { readFileSync } from 'node:fs';
import { Wallet } from 'ethers';
import { EVM_NETWORK } from '../../shared/contracts.js';

/**
 * A dedicated testnet signing key. It is read from ME_EVM_PRIVATE_KEY, or, for
 * local development only, from the git-ignored .data/me-test-wallet.json file.
 * The key is never logged, returned by the API, or written into scenarios.
 */
let cached: Wallet | undefined;

function localKey(): string | undefined {
  if (process.env.NODE_ENV === 'production') return undefined;
  try {
    const value = JSON.parse(readFileSync('.data/me-test-wallet.json', 'utf8')) as {
      privateKey?: unknown;
    };
    return typeof value.privateKey === 'string' ? value.privateKey : undefined;
  } catch {
    return undefined;
  }
}

export function configuredSigner(): Wallet | undefined {
  if (cached) return cached;
  const key = process.env.ME_EVM_PRIVATE_KEY?.trim() || localKey();
  if (!key) return undefined;
  try {
    cached = new Wallet(key);
    return cached;
  } catch {
    throw new Error('The configured test signing key is not a valid EVM private key.');
  }
}

export function requireSigner(): Wallet {
  const signer = configuredSigner();
  if (!signer) throw new Error('No test signing account is configured. Set ME_EVM_PRIVATE_KEY.');
  return signer;
}

export function signerInfo() {
  const signer = configuredSigner();
  return signer ? { address: signer.address, networkId: EVM_NETWORK } : null;
}
