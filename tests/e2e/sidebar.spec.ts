import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('me-workbench.sandbox', '1'));
});


test('operation groups collapse, expand and keep their state after reload', async ({ page }) => {
  await page.goto('/#/advanced');
  const meStatus = page.getByRole('button', { name: 'me.status', exact: true });
  await expect(meStatus).toBeVisible();
  const meGroup = page.locator('.collection-name').filter({ hasText: 'ME network' });
  await expect(meGroup).toHaveAttribute('aria-expanded', 'true');
  await meGroup.click();
  await expect(meGroup).toHaveAttribute('aria-expanded', 'false');
  await expect(meStatus).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'counter.get', exact: true })).toBeVisible();

  await page.reload();
  const collapsed = page.locator('.collection-name').filter({ hasText: 'ME network' });
  await expect(collapsed).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('button', { name: 'me.status', exact: true })).toHaveCount(0);
  await collapsed.click();
  await expect(page.getByRole('button', { name: 'me.status', exact: true })).toBeVisible();
});
