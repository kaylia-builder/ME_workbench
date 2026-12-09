import { expect, test } from '@playwright/test';

test('settings exposes network, signer, language and a sandbox toggle', async ({ page }) => {
  await page.goto('/#/settings');
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
  await expect(page.locator('.settings-panel')).toHaveCount(4);
  await expect(page.getByText('Signing account', { exact: true })).toBeVisible();

  await page.goto('/#/advanced');
  await expect(page.getByRole('button', { name: 'counter.get', exact: true })).toHaveCount(0);

  await page.goto('/#/settings');
  await page.getByLabel('Enable sandbox operations').check();
  await page.goto('/#/advanced');
  await expect(page.getByRole('button', { name: 'counter.get', exact: true })).toBeVisible();

  await page.goto('/#/settings');
  await page.getByLabel('Enable sandbox operations').uncheck();
  await page.goto('/#/advanced');
  await expect(page.getByRole('button', { name: 'counter.get', exact: true })).toHaveCount(0);
});
