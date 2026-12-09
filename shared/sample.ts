import type { SavedContract } from './types.js';

export const SAMPLE_COUNTER_ADDRESS = '0xb673a1c3eb67B699B567BadD7653aEe3a63a468A';

export const sampleCounter: Omit<SavedContract, 'id' | 'createdAt' | 'updatedAt'> = {
  name: 'Counter',
  address: SAMPLE_COUNTER_ADDRESS,
  networkId: 'me-evm-400',
  abi: [
    {
      type: 'function',
      name: 'get',
      stateMutability: 'view',
      inputs: [],
      outputs: [{ name: '', type: 'uint256' }],
    },
    {
      type: 'function',
      name: 'set',
      stateMutability: 'nonpayable',
      inputs: [{ name: 'value', type: 'uint256' }],
      outputs: [],
    },
  ],
};
