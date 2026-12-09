import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('me-workbench.sandbox', '1'));
});


test('save, pass, mutate, fail, reload, and delete a test through the UI', async ({
  page,
  request,
}) => {
  const original = (await (await request.get('/api/workspace')).json()).counter;
  const name = `Browser regression ${Date.now()}`;
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await request.post('/api/reset');
    await page.goto('/#/advanced');
    await page.getByRole('button', { name: 'counter.get', exact: true }).click();
    await expect(page.getByText('Local API ready')).toBeVisible();
    await page.getByRole('button', { name: 'Run operation' }).click();
    await expect(
      page.getByRole('region', { name: 'Operation response' }).getByText('Success', { exact: true })
    ).toBeVisible();
    await page.getByRole('button', { name: 'Save as Test', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Test name').fill(name);
    await dialog.getByRole('button', { name: 'Save test', exact: true }).click();
    await expect(dialog).not.toBeVisible();
    await page.getByRole('button', { name: /^Tests/ }).click();
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await page.getByRole('button', { name: 'Run test', exact: true }).click();
    await expect(page.getByText('Assertion passed.', { exact: true })).toBeVisible();
    await page.goto('/#/advanced');
    await page.getByRole('button', { name: 'counter.set', exact: true }).click();
    await page.getByRole('textbox', { name: 'Request parameters JSON' }).fill('{"value":8}');
    await page.getByRole('button', { name: 'Run operation' }).click();
    await expect(
      page.getByRole('region', { name: 'Operation response' }).getByText('Success', { exact: true })
    ).toBeVisible();
    await page.screenshot({ path: 'test-results/workbench-desktop.png', fullPage: true });
    await page.getByRole('button', { name: /^Tests/ }).click();
    await page.getByRole('button', { name: 'Run test', exact: true }).click();
    await expect(
      page
        .getByText('Value at "result.value" does not match the expectation.', { exact: true })
        .first()
    ).toBeVisible();
    await expect(page.locator('.comparison-grid')).toContainText('7');
    await expect(page.locator('.comparison-grid')).toContainText('8');
    await expect(page.locator('.failure-card')).toBeVisible();
    await expect(page.locator('.failure-card')).toContainText('7');
    await page.screenshot({ path: 'test-results/tests-desktop.png', fullPage: true });
    await page.reload();
    await page.getByRole('button', { name: /^Tests/ }).click();
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await expect(page.getByLabel('Test name')).toHaveValue(name);
    await expect(
      page
        .getByText('Value at "result.value" does not match the expectation.', { exact: true })
        .first()
    ).toBeVisible();
    await page.getByRole('button', { name: 'Delete selected test' }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Delete test', exact: true })
      .click();
    await expect(page.getByRole('button', { name: new RegExp(name) })).toHaveCount(0);
    expect(errors).toEqual([]);
  } finally {
    const state = await (await request.get('/api/workspace')).json();
    for (const saved of state.tests.filter((item: { name: string }) => item.name === name))
      await request.delete(`/api/tests/${saved.id}`);
    await request.post('/api/execute', {
      data: { operation: 'counter.set', input: { value: original } },
    });
  }
});

test('responsive workspace, input errors, and keyboard-accessible guide', async ({ page }) => {
  await page.goto('/#/advanced');
  await page.getByRole('button', { name: 'JSON console', exact: true }).click();
  await expect(page.getByText('Local API ready')).toBeVisible();
  for (const width of [1440, 1024, 768, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await expect(
      page.getByRole('heading', { name: 'Advanced', exact: false }).first()
    ).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow, `horizontal overflow at ${width}px`).toBe(false);
  }
  await page.getByRole('button', { name: 'Quick guide', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.getByRole('textbox', { name: 'Request parameters JSON' }).fill('{not json');
  await page.getByRole('button', { name: 'Run operation' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.screenshot({ path: 'test-results/workbench-mobile.png', fullPage: true });
});
