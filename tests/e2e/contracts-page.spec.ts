import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const abi = JSON.parse(readFileSync('contracts/Counter.artifact.json', 'utf8')).abi;
const stamp = Date.now().toString(16).padStart(40, '0').slice(-40);
const address = `0x${stamp}`;

test('saves a contract and opens it in the console', async ({ page, request }) => {
  const name = `UI contract ${Date.now()}`;
  try {
    await page.goto('/#/contracts');
    await page.getByRole('button', { name: 'Add contract' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Name').fill(name);
    await dialog.getByLabel('Contract address').fill(address);
    await dialog.getByLabel('Contract ABI').fill(JSON.stringify(abi, null, 2));
    await dialog.getByRole('button', { name: 'Save contract' }).click();
    await expect(page.locator('.contract-row').filter({ hasText: name })).toBeVisible();

    await page.locator('.contract-row').filter({ hasText: name }).locator('.contract-open').click();
    await expect(page).toHaveURL(/#\/workbench/);
    await expect(page.getByRole('heading', { name: 'Console', exact: true })).toBeVisible();
    await expect(page.locator('.operation-nav')).toHaveCount(0);
    await expect(page.getByLabel('Block height (optional)')).toHaveCount(0);
    await expect(page.locator('.contract-reader .field-note code').first()).toHaveText(
      new RegExp(address, 'i')
    );
    await expect(page.getByLabel('Saved contract')).not.toHaveValue('');
    await expect(page.getByRole('button', { name: 'Query contract' })).toBeVisible();
  } finally {
    const list = await (await request.get('/api/contracts')).json();
    for (const contract of list.contracts.filter((item: { name: string }) => item.name === name))
      await request.delete(`/api/contracts/${contract.id}`);
  }
});
