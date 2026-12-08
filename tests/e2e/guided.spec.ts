import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`first-use network check at ${width}px: summary, save, fresh rerun and error recovery`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    const name = `Guided browser fixture ${width} ${Date.now()}`;
    let savedId = '';
    let reads = 0;
    let failRun = false;
    // Explicit UI fixtures: this does not certify availability of the real ME node.
    function execution(error = false) {
      reads++;
      return {
        id: `browser-fixture-${reads}`,
        mode: 'me-testnet',
        networkId: 'mechain_400-1',
        operation: 'me.status',
        input: {},
        durationMs: 10,
        createdAt: new Date().toISOString(),
        status: error ? 'error' : 'success',
        error: error ? 'fetch failed' : undefined,
        output: error
          ? {}
          : {
              result: {
                value: 'mechain_400-1',
                network: 'mechain_400-1',
                height: String(100 + reads),
                catchingUp: false,
              },
              environment: 'me-testnet',
              source: { rpc: 'https://fixture.invalid' },
            },
      };
    }
    await page.route('**/api/execute', async (route) => {
      expect(route.request().postDataJSON()).toEqual({ operation: 'me.status', input: {} });
      await route.fulfill({ json: execution() });
    });
    await page.route('**/api/tests/*/run', async (route) => {
      const state = await (await request.get('/api/workspace')).json();
      const saved = state.tests.find((item: { id: string }) => item.id === savedId);
      await route.fulfill({
        json: {
          id: `fixture-run-${reads}`,
          testId: savedId,
          snapshot: saved,
          execution: execution(failRun),
          status: failRun ? 'error' : 'passed',
          assertion: {
            passed: !failRun,
            actual: failRun ? null : 'mechain_400-1',
            message: failRun ? 'fetch failed' : 'Assertion passed.',
          },
          createdAt: new Date().toISOString(),
        },
      });
    });
    try {
      await page.goto('/');
      await expect(
        page.getByRole('heading', { name: 'Your first check', exact: true })
      ).toBeVisible();
      await expect(page.getByLabel('Request parameters JSON')).not.toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Save network check', exact: true })
      ).toBeDisabled();
      const check = page.getByRole('button', { name: 'Check ME network', exact: true });
      await expect(check).toBeEnabled();
      const rect = await check.boundingBox();
      expect(
        rect!.y + rect!.height,
        'first action should fit in the first screen'
      ).toBeLessThanOrEqual(844);
      await page.screenshot({ path: `test-results/guided-start-${width}.png`, fullPage: true });
      await check.click();
      await expect(
        page.getByRole('heading', { name: 'ME testnet verified', exact: true })
      ).toBeVisible();
      await expect(page.locator('.network-summary')).toContainText('101');
      await expect(page.locator('.network-summary pre')).not.toBeVisible();
      await page.getByLabel('Check name', { exact: true }).fill(name);
      const created = page.waitForResponse(
        (response) =>
          response.url().endsWith('/api/tests') && response.request().method() === 'POST'
      );
      await page.getByRole('button', { name: 'Save network check', exact: true }).click();
      savedId = (await (await created).json()).id;
      const saved = (await (await request.get('/api/workspace')).json()).tests.find(
        (item: { id: string }) => item.id === savedId
      );
      expect(saved.assertion).toEqual({
        path: 'result.network',
        operator: 'equals',
        expected: 'mechain_400-1',
      });
      await page.getByRole('button', { name: 'Run saved check', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Check passed', exact: true })).toBeVisible();
      expect(reads).toBe(2);
      await expect(page.locator('.network-summary')).toContainText('102');
      failRun = true;
      await page.getByRole('button', { name: 'Run saved check', exact: true }).click();
      await expect(
        page.getByRole('heading', { name: 'Check could not complete', exact: true })
      ).toBeVisible();
      await expect(
        page.getByRole('heading', { name: 'Check passed', exact: true })
      ).not.toBeVisible();
      await expect(page.locator('.network-summary')).not.toBeVisible();
      failRun = false;
      await page.getByRole('button', { name: 'Run saved check', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Check passed', exact: true })).toBeVisible();
      expect(reads).toBe(4);
      await page.screenshot({ path: `test-results/guided-passed-${width}.png`, fullPage: true });
      await page.getByRole('button', { name: 'Open this check in Tests', exact: true }).click();
      await expect(page.getByLabel('Test name', { exact: true })).toHaveValue(name);
      await page.reload();
      await page.locator('.sidebar nav button').nth(1).click();
      await page.getByRole('button', { name: new RegExp(name) }).click();
      await expect(page.getByLabel('Test name', { exact: true })).toHaveValue(name);
    } finally {
      if (savedId) await request.delete(`/api/tests/${savedId}`);
    }
  });
}

test('first-use check: failures cannot be saved and five languages fit small phones', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.route('**/api/execute', (route) =>
    route.fulfill({ status: 502, json: { error: 'fetch failed' } })
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Check ME network', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('This step could not complete');
  await expect(
    page.getByRole('button', { name: 'Save network check', exact: true })
  ).toBeDisabled();
  for (const locale of ['en', 'zh-CN', 'pt', 'es', 'de']) {
    await page.locator('.language-control select').selectOption(locale);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      locale
    ).toBe(false);
    await expect(page.locator('.network-check')).toBeVisible();
  }
  await page.screenshot({ path: 'test-results/guided-error-small.png', fullPage: true });
});
