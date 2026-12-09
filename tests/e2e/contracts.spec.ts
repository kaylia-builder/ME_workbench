import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`contract reader at ${width}px: ABI, method parameters, query, save and rerun`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 960 });
    const name = `Contract browser fixture ${Date.now()}`;
    let id = '';
    let body: any;
    let fixtureRun: any = null;
    await page.route('**/api/workspace', async (route) => {
      const response = await route.fetch();
      const state = await response.json();
      if (fixtureRun) state.runs.unshift(fixtureRun);
      await route.fulfill({ json: state });
    });
    const output = {
      result: {
        value: '900719925474099312345',
        address: '0x1111111111111111111111111111111111111111',
        method: 'balanceOf(address)',
        blockHeight: '100',
        chainId: '400',
      },
      environment: 'me-evm-400',
    };
    const execution = {
      id: 'contract-ui-fixture',
      mode: 'me-testnet',
      networkId: 'me-evm-400',
      operation: 'me.evm.read',
      status: 'success',
      output,
      durationMs: 10,
      createdAt: new Date().toISOString(),
    };
    await page.route('**/api/execute', (route) => {
      body = route.request().postDataJSON();
      return route.fulfill({ json: { ...execution, input: body.input } });
    });
    await page.route('**/api/tests/*/run', async (route) => {
      const saved = (await (await request.get('/api/workspace')).json()).tests.find(
        (item: { id: string }) => item.id === id
      );
      fixtureRun = {
        id: 'run-ui-fixture',
        testId: id,
        snapshot: saved,
        execution: { ...execution, input: saved.input },
        status: 'passed',
        assertion: { passed: true, actual: output.result.value, message: 'Assertion passed.' },
        createdAt: new Date().toISOString(),
      };
      await route.fulfill({ json: fixtureRun });
    });
    try {
      await page.goto('/#/advanced');
      await page
        .locator('.workspace-mode')
        .getByRole('button', { name: 'Read a contract', exact: true })
        .click();
      await page.getByLabel('Contract ABI', { exact: true }).fill('{bad');
      await page.getByRole('button', { name: 'Load ABI', exact: true }).click();
      await expect(page.getByRole('alert')).toContainText('Invalid ABI');
      await page.getByLabel('ABI file', { exact: true }).setInputFiles({
        name: 'abi.json',
        mimeType: 'application/json',
        buffer: Buffer.from(
          JSON.stringify({
            abi: [
              'function balanceOf(address account) view returns (uint256)',
              'function mint(address,uint256)',
              'function balanceOf() view returns (uint256)',
            ],
          })
        ),
      });
      await expect(page.getByRole('combobox', { name: 'Read method', exact: true })).toHaveValue(
        'balanceOf(address)'
      );
      await expect(
        page.getByRole('combobox', { name: 'Read method', exact: true }).locator('option')
      ).toHaveCount(2);
      await page
        .getByLabel('Contract address', { exact: true })
        .fill('0x1111111111111111111111111111111111111111');
      await page
        .getByLabel('account (address)', { exact: true })
        .fill('0x2222222222222222222222222222222222222222');
      await page.getByRole('button', { name: 'Query contract', exact: true }).click();
      await expect(
        page.getByRole('region', { name: 'Contract result', exact: true })
      ).toContainText(output.result.value);
      expect(body.operation).toBe('me.evm.read');
      expect(body.input.args).toEqual(['0x2222222222222222222222222222222222222222']);
      expect(body.input.abi).toHaveLength(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
        false
      );
      await page.screenshot({ path: `test-results/contract-reader-${width}.png`, fullPage: true });
      await page.getByRole('button', { name: 'Save as Test', exact: true }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByLabel('Test name', { exact: true }).fill(name);
      await expect(dialog.getByRole('textbox', { name: /^Expected value/ })).toHaveValue(
        JSON.stringify(output.result.value)
      );
      const saved = page.waitForResponse(
        (response) =>
          response.url().endsWith('/api/tests') && response.request().method() === 'POST'
      );
      await dialog.getByRole('button', { name: 'Save test', exact: true }).click();
      id = (await (await saved).json()).id;
      await expect(dialog).not.toBeVisible();
      await page.locator('.sidebar nav button').nth(1).click();
      await page.getByRole('button', { name: new RegExp(name) }).click();
      await page.getByRole('button', { name: 'Run test', exact: true }).click();
      await expect(page.getByText('Assertion passed.', { exact: true })).toBeVisible();
      const portable = await (await request.get(`/api/tests/${id}/export`)).json();
      expect(portable.test.networkId).toBe('me-evm-400');
      expect(portable.test.steps[0].input.method).toBe('balanceOf(address)');
      await page.reload();
      await page.locator('.sidebar nav button').nth(1).click();
      await page.getByRole('button', { name: new RegExp(name) }).click();
      await expect(page.getByRole('textbox', { name: /^Expected value/ })).toHaveValue(
        JSON.stringify(output.result.value)
      );
    } finally {
      if (id) await request.delete(`/api/tests/${id}`);
    }
  });
}

test('contract reader: five languages fit a 320px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/#/advanced');
  await page
    .locator('.workspace-mode')
    .getByRole('button', { name: 'Read a contract', exact: true })
    .click();
  await page.getByRole('button', { name: 'Use ERC20 read methods', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Read method', exact: true })
    .selectOption('balanceOf(address)');
  for (const code of ['en', 'zh-CN', 'pt', 'es', 'de']) {
    await page.locator('.language-control select').selectOption(code);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), code).toBe(
      false
    );
  }
  await page.locator('.language-control select').selectOption('zh-CN');
  await page.screenshot({ path: 'test-results/contract-reader-small-zh.png', fullPage: true });
});
