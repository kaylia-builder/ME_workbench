import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('me-workbench.sandbox', '1'));
});


test('create, run, fail, skip, reload and delete a multi-step scenario', async ({
  page,
  request,
}) => {
  const before = (await (await request.get('/api/workspace')).json()).counter;
  const name = `Scenario browser ${Date.now()}`;
  let id = '';
  try {
    await page.goto('/');
    await page.locator('.sidebar nav button').nth(1).click();
    const created = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/scenarios') && response.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Create scenario', exact: true }).click();
    id = (await (await created).json()).id;
    await page.getByLabel('Scenario name', { exact: true }).fill(name);
    await page.getByRole('button', { name: 'Add step', exact: true }).click();
    expect(await page.locator('.scenario-step').count()).toBe(3);
    await page.getByRole('button', { name: 'Run scenario', exact: true }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Confirm and run', exact: true })
      .click();
    await expect(page.locator('.scenario-report .step-result.passed')).toHaveCount(3);
    const secondStep = page.locator('.scenario-step').nth(1);
    await secondStep
      .getByRole('combobox', { name: 'Expected reference', exact: true })
      .selectOption({ label: 'Literal' });
    await secondStep.getByLabel('Expected value', { exact: true }).fill('8');
    await page.getByRole('button', { name: 'Run scenario', exact: true }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Confirm and run', exact: true })
      .click();
    await expect(page.locator('.scenario-report .step-result.failed')).toHaveCount(1);
    await expect(page.locator('.scenario-report .step-result.skipped')).toHaveCount(1);
    await page.reload();
    await page.locator('.sidebar nav button').nth(1).click();
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await expect(page.getByLabel('Scenario name', { exact: true })).toHaveValue(name);
    await expect(page.locator('.scenario-report .step-result.skipped')).toHaveCount(1);
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 960 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
        false
      );
    }
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.screenshot({ path: 'test-results/scenario-report.png', fullPage: true });
    await page.getByRole('button', { name: 'Delete selected test' }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Delete test', exact: true })
      .click();
    await expect(page.getByRole('button', { name: new RegExp(name) })).toHaveCount(0);
  } finally {
    if (id) await request.delete(`/api/tests/${id}`);
    await request.post('/api/execute', {
      data: { operation: 'counter.set', input: { value: before } },
    });
  }
});
