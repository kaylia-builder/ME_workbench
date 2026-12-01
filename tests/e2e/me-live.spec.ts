import { test, expect } from '@playwright/test';

test('live ME query → save → rerun → reload → wrong expectation fails', async ({
  page,
  request,
}) => {
  test.skip(process.env.ME_LIVE_TEST !== '1', 'Opt-in read-only live node check.');
  test.setTimeout(60_000);
  const name = `ME live verification ${Date.now()}`;
  try {
    await page.goto('/');
    await page.getByRole('button', { name: 'me.status', exact: true }).click();
    await expect(page.locator('.demo-notice')).toContainText('ME testnet · read-only');
    await page.getByRole('button', { name: 'Run operation' }).click();
    await expect(page.locator('.response-body')).toContainText('mechain_400-1', {
      timeout: 20_000,
    });
    await page.getByRole('button', { name: 'Save as Test', exact: true }).click();
    await page.getByRole('dialog').getByLabel('Test name').fill(name);
    await page.getByRole('dialog').getByRole('button', { name: 'Save test', exact: true }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await page.getByRole('button', { name: /^Tests/ }).click();
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await page.getByRole('button', { name: 'Run test', exact: true }).click();
    await expect(page.getByText('Assertion passed.', { exact: true })).toBeVisible({
      timeout: 20_000,
    });
    await page.reload();
    await page.getByRole('button', { name: /^Tests/ }).click();
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await expect(page.getByText('Assertion passed.', { exact: true })).toBeVisible();
    await page.getByLabel('Expected value').fill('"wrong-network"');
    await page.getByRole('button', { name: 'Save & run test', exact: true }).click();
    await expect(
      page.getByText('Value at "result.value" does not match the expectation.', { exact: true })
    ).toBeVisible({ timeout: 20_000 });
    await page.screenshot({ path: 'test-results/me-live-desktop.png', fullPage: true });
    const state = await (await request.get('/api/workspace')).json();
    const saved = state.tests.find((item: { name: string }) => item.name === name);
    expect(saved.networkId).toBe('mechain_400-1');
    const runs = state.runs.filter((run: { testId: string }) => run.testId === saved.id);
    expect(runs.map((run: { status: string }) => run.status)).toEqual(['failed', 'passed']);
    expect(
      runs.every((run: { execution: { mode: string } }) => run.execution.mode === 'me-testnet')
    ).toBe(true);
  } finally {
    const state = await (await request.get('/api/workspace')).json();
    for (const saved of state.tests.filter((item: { name: string }) => item.name === name))
      await request.delete(`/api/tests/${saved.id}`);
  }
});
