import { expect, test } from '@playwright/test';

const address = '0xb673a1c3eb67B699B567BadD7653aEe3a63a468A';
const getAbi = {
  type: 'function',
  name: 'get',
  stateMutability: 'view',
  inputs: [],
  outputs: [{ name: '', type: 'uint256' }],
};

test('adds a saved contract step to a scenario', async ({ page, request }) => {
  const name = `EVM scenario ${Date.now()}`;
  let createdContract = false;
  const contracts = await (await request.get('/api/contracts')).json();
  let contract = contracts.contracts.find(
    (item: { address: string }) => item.address.toLowerCase() === address.toLowerCase()
  );
  if (!contract) {
    const response = await request.post('/api/contracts', {
      data: {
        name: 'Counter',
        address,
        networkId: 'me-evm-400',
        abi: [
          getAbi,
          {
            type: 'function',
            name: 'set',
            stateMutability: 'nonpayable',
            inputs: [{ name: 'value', type: 'uint256' }],
            outputs: [],
          },
        ],
      },
    });
    contract = await response.json();
    createdContract = true;
  }
  const created = await request.post('/api/tests', {
    data: {
      name,
      operation: 'me.evm.read',
      input: { address, abi: [getAbi], method: 'get()', args: [] },
      assertion: { path: 'result.value', operator: 'exists', expected: null },
    },
  });
  const testId = (await created.json()).id;
  try {
    await page.goto('/#/tests');
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await page.getByRole('button', { name: 'Convert to scenario', exact: true }).click();
    await expect(page.locator('.scenario-step')).toHaveCount(1);
    await page.getByRole('button', { name: 'Add contract step', exact: true }).click();
    const addDialog = page.getByRole('dialog');
    await addDialog.getByLabel('Method').selectOption('set(uint256)');
    await addDialog.getByRole('button', { name: 'Add step', exact: true }).click();
    await expect(page.locator('.scenario-step')).toHaveCount(2);

    const second = page.locator('.scenario-step').nth(1);
    await expect(second.getByLabel('Method')).toHaveValue('set(uint256)');
    await expect(second.getByLabel('Expected value')).toHaveValue('"success"');
    await second.getByLabel('value', { exact: true }).fill('14');
    await page.getByRole('button', { name: 'Save changes', exact: true }).click();
    await expect(page.locator('.field-error')).toHaveCount(0);
  } finally {
    await request.delete(`/api/tests/${testId}`);
    if (createdContract) await request.delete(`/api/contracts/${contract.id}`);
  }
});
