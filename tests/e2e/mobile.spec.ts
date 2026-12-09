import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('me-workbench.sandbox', '1'));
});


test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

async function noOverflow(page: import('@playwright/test').Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
}

test('phone: select operations, save, rerun, inspect failure, and return to the collection', async ({
  page,
  request,
}) => {
  const original = (await (await request.get('/api/workspace')).json()).counter;
  const name = `Phone regression ${Date.now()}`;
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await request.post('/api/reset');
    await page.goto('/#/advanced');
    await page.getByRole('button', { name: 'JSON console', exact: true }).tap();
    const operation = page.getByRole('combobox', { name: 'Operation', exact: true });
    await operation.selectOption('me.status');
    await expect(page.getByLabel('Request parameters JSON')).toHaveValue('{}');
    await operation.selectOption('me.block');
    await expect(page.getByLabel('Request parameters JSON')).toContainText('5611911');
    await operation.selectOption('counter.get');
    await page.getByRole('button', { name: 'Run operation' }).tap();
    await expect(page.locator('.response-body')).toContainText('"value": 7');
    await page.getByRole('button', { name: 'Save as Test', exact: true }).tap();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Test name').fill(name);
    await noOverflow(page);
    await dialog.getByRole('button', { name: 'Save test', exact: true }).tap();
    await expect(dialog).not.toBeVisible();
    await page.getByRole('button', { name: /^Tests/ }).tap();
    await expect(page.getByRole('region', { name: 'Test editor' })).not.toBeVisible();
    await page.getByRole('button', { name: new RegExp(name) }).tap();
    await expect(page.getByRole('region', { name: 'Saved tests' })).not.toBeVisible();
    await page.getByRole('button', { name: 'Run test', exact: true }).tap();
    await expect(page.getByText('Assertion passed.', { exact: true })).toBeVisible();
    await request.post('/api/execute', { data: { operation: 'counter.set', input: { value: 8 } } });
    await page.getByRole('button', { name: 'Run test', exact: true }).tap();
    await expect(page.locator('.run-result.failed')).toContainText('does not match');
    await expect(page.locator('.comparison-grid')).toContainText('7');
    await expect(page.locator('.comparison-grid')).toContainText('8');
    for (const width of [320, 390, 430]) {
      await page.setViewportSize({ width, height: 844 });
      await noOverflow(page);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Dismiss notification' }).tap();
    await page.locator('.report-section').scrollIntoViewIfNeeded();
    await page.screenshot({ path: 'test-results/phone-test-report.png' });
    await page.getByRole('button', { name: 'Saved tests', exact: true }).tap();
    await expect(page.getByRole('region', { name: 'Saved tests' })).toBeVisible();
    await page.reload();
    await page.getByRole('button', { name: /^Tests/ }).tap();
    await page.getByRole('button', { name: new RegExp(name) }).tap();
    await expect(page.locator('.run-result.failed')).toBeVisible();
    await page.getByRole('button', { name: 'Delete selected test' }).tap();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete test', exact: true }).tap();
    await expect(page.getByRole('region', { name: 'Saved tests' })).toBeVisible();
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

test('phone: live ME status query can be saved and rerun', async ({ page, request }) => {
  test.skip(process.env.ME_LIVE_TEST !== '1', 'Opt-in read-only live node check.');
  test.setTimeout(60_000);
  const name = `Phone live ME ${Date.now()}`;
  try {
    await page.goto('/#/advanced');
    await page.getByRole('button', { name: 'JSON console', exact: true }).tap();
    await page.locator('.mobile-operation select').selectOption('me.status');
    await page.getByRole('button', { name: 'Run operation' }).tap();
    await expect(page.locator('.response-body')).toContainText('mechain_400-1', {
      timeout: 20_000,
    });
    await page.getByRole('button', { name: 'Save as Test', exact: true }).tap();
    await page.getByRole('dialog').getByLabel('Test name').fill(name);
    await page.getByRole('dialog').getByRole('button', { name: 'Save test', exact: true }).tap();
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await page.getByRole('button', { name: /^Tests/ }).tap();
    await page.getByRole('button', { name: new RegExp(name) }).tap();
    await page.getByRole('button', { name: 'Run test', exact: true }).tap();
    await expect(page.getByText('Assertion passed.', { exact: true })).toBeVisible({
      timeout: 20_000,
    });
    await page.getByRole('button', { name: 'Dismiss notification' }).tap();
    await page.locator('.report-section').scrollIntoViewIfNeeded();
    await page.screenshot({ path: 'test-results/phone-live-me-report.png' });
    await noOverflow(page);
  } finally {
    const state = await (await request.get('/api/workspace')).json();
    for (const saved of state.tests.filter((item: { name: string }) => item.name === name))
      await request.delete(`/api/tests/${saved.id}`);
  }
});

test('phone: node errors stay visible and another operation can still run', async ({ page }) => {
  await page.goto('/#/advanced');
  await page.getByRole('button', { name: 'JSON console', exact: true }).tap();
  await page.locator('.mobile-operation select').selectOption('me.status');
  await page.route('**/api/execute', (route) =>
    route.fulfill({ status: 502, json: { error: 'fetch failed' } })
  );
  await page.getByRole('button', { name: 'Run operation' }).tap();
  await expect(page.getByRole('alert')).toContainText('fetch failed');
  await expect(page.getByLabel('Request parameters JSON')).toHaveValue('{}');
  await expect(page.getByRole('button', { name: 'Run operation' })).toBeEnabled();
  await noOverflow(page);
  await page.unroute('**/api/execute');
  await page.locator('.mobile-operation select').selectOption('counter.get');
  await page.getByRole('button', { name: 'Run operation' }).tap();
  await expect(page.locator('.response-body')).toContainText('"result"');
  await expect(page.getByRole('alert')).not.toBeVisible();
});

test('phone: all languages fit at 320px and environment and guide stay accessible', async ({
  page,
}) => {
  await page.goto('/#/advanced');
  await page.getByRole('button', { name: 'JSON console', exact: true }).tap();
  for (const code of ['en', 'zh-CN', 'pt', 'es', 'de']) {
    await page.locator('.language-control select').selectOption(code);
    await page.locator('.mobile-operation select').selectOption('me.status');
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await noOverflow(page);
      const controls = page.locator(
        '.mobile-operation select, .language-control select, .guide-button'
      );
      for (const control of await controls.all()) {
        expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    }
    await page.locator('.heading-actions button').tap();
    await expect(page).toHaveURL(/#\/settings/);
    await expect(page.locator('.settings-panel').first()).toBeVisible();
    await noOverflow(page);
    await page.goto('/#/advanced');
    if (!(await page.locator('.mobile-operation').count())) {
      await page.locator('.workspace-mode .transfer-actions button').last().tap();
    }
    await page.locator('.guide-button').tap();
    await expect(page.getByRole('dialog')).toBeVisible();
    await noOverflow(page);
    await page.locator('.dialog-close').tap();
  }
  await page.locator('.language-control select').selectOption('zh-CN');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'test-results/phone-workbench-zh.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 960 });
  await expect(page.locator('.mobile-operation')).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'me.status', exact: true })).toBeVisible();
});
