import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('me-workbench.sandbox', '1'));
});


for (const width of [1440, 390]) {
  test(`import/export at ${width}px: validate, add a copy without running, download and rerun`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    const before = (await (await request.get('/api/workspace')).json()).counter;
    const name = `Portable browser ${width} ${Date.now()}`;
    const ids: string[] = [];
    const definition = {
      format: 'me-workbench-test',
      version: 1,
      test: {
        kind: 'scenario',
        name,
        networkId: 'local-demo',
        steps: [
          {
            id: 'write',
            operation: 'counter.set',
            input: { value: 13 },
            assertion: { path: 'result.value', operator: 'equals', expected: 13 },
          },
          {
            id: 'read',
            operation: 'counter.get',
            input: {},
            assertion: {
              path: 'result.value',
              operator: 'equals',
              expected: { $ref: 'write.result.value' },
            },
          },
        ],
      },
    };
    try {
      await page.goto('/');
      await page.getByRole('button', { name: /^Tests/ }).click();
      await page.getByRole('button', { name: 'Import test', exact: true }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByLabel('Test JSON').fill(JSON.stringify({ ...definition, version: 42 }));
      await dialog.getByRole('button', { name: 'Validate file' }).click();
      await expect(dialog.getByRole('alert')).toContainText('Unsupported test file');
      await expect(dialog.getByRole('button', { name: 'Import as new test' })).toHaveCount(0);
      await dialog.getByLabel('JSON file', { exact: true }).setInputFiles({
        name: 'shared-test.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(definition)),
      });
      await expect(dialog.getByLabel('Test JSON')).toHaveValue(JSON.stringify(definition));
      await dialog.getByRole('button', { name: 'Validate file' }).click();
      await expect(dialog.locator('.import-preview')).toContainText(name);
      await expect(dialog.locator('.import-preview')).toContainText('local-demo');
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
        false
      );
      await page.screenshot({ path: `test-results/import-preview-${width}.png` });
      const imported = page.waitForResponse(
        (response) =>
          response.url().endsWith('/api/tests/import') && response.request().method() === 'POST'
      );
      await dialog.getByRole('button', { name: 'Import as new test' }).click();
      ids.push((await (await imported).json()).id);
      await expect(dialog).not.toBeVisible();
      await expect(page.getByLabel('Scenario name', { exact: true })).toHaveValue(name);
      const state = await (await request.get('/api/workspace')).json();
      expect(state.counter).toBe(before);
      expect(state.runs.some((run: { testId: string }) => run.testId === ids[0])).toBe(false);
      // Export reflects the saved definition, even if the editor has unsaved changes.
      await page.getByLabel('Scenario name', { exact: true }).fill('Unsaved edit');
      const downloadEvent = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Export saved test', exact: true }).click();
      const download = await downloadEvent;
      const exported = JSON.parse(await readFile((await download.path())!, 'utf8'));
      expect(exported).toEqual(definition);
      expect(download.suggestedFilename()).toMatch(/^me-workbench-.*\.json$/);
      await page.getByRole('button', { name: 'Import test', exact: true }).click();
      await dialog.getByLabel('Test JSON').fill(JSON.stringify(exported));
      await dialog.getByRole('button', { name: 'Validate file' }).click();
      const second = page.waitForResponse(
        (response) =>
          response.url().endsWith('/api/tests/import') && response.request().method() === 'POST'
      );
      await dialog.getByRole('button', { name: 'Import as new test' }).click();
      ids.push((await (await second).json()).id);
      await expect(dialog).not.toBeVisible();
      expect(ids[0]).not.toBe(ids[1]);
      await expect(page.getByLabel('Scenario name', { exact: true })).toHaveValue(name);
      await page.getByRole('button', { name: 'Run scenario', exact: true }).click();
      await dialog.getByRole('button', { name: 'Confirm and run', exact: true }).click();
      await expect(page.locator('.scenario-report .step-result.passed')).toHaveCount(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
        false
      );
      await page.reload();
      await page.getByRole('button', { name: /^Tests/ }).click();
      await page
        .getByRole('button', { name: new RegExp(name) })
        .first()
        .click();
      await expect(page.getByLabel('Scenario name', { exact: true })).toHaveValue(name);
    } finally {
      for (const id of ids) await request.delete(`/api/tests/${id}`);
      await request.post('/api/execute', {
        data: { operation: 'counter.set', input: { value: before } },
      });
    }
  });
}
