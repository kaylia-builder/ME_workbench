import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('me-workbench.sandbox', '1'));
});


test('five languages persist, translate dialogs, preserve JSON and run tests', async ({ page, request }) => {
  const fixtureName = `Language check ${Date.now()}`;
  const fixture = await (
    await request.post('/api/tests', {
      data: {
        name: fixtureName,
        operation: 'me.status',
        input: {},
        assertion: { path: 'result.network', operator: 'equals', expected: 'mechain_400-1' },
      },
    })
  ).json();
  await page.goto('/#/advanced');
  await page.getByRole('button', { name: 'counter.get', exact: true }).click();
  const variants = [
    {
      code: 'en',
      heading: 'Advanced',
      language: 'Language',
      guide: 'Quick guide',
      run: 'Run operation',
    },
    { code: 'zh-CN', heading: '高级', language: '语言', guide: '快速指南', run: '执行操作' },
    {
      code: 'pt',
      heading: 'Avançado',
      language: 'Idioma',
      guide: 'Guia rápido',
      run: 'Executar operação',
    },
    {
      code: 'es',
      heading: 'Avanzado',
      language: 'Idioma',
      guide: 'Guía rápida',
      run: 'Ejecutar operación',
    },
    {
      code: 'de',
      heading: 'Erweitert',
      language: 'Sprache',
      guide: 'Kurzanleitung',
      run: 'Operation ausführen',
    },
  ];
  for (const variant of variants) {
    await page.locator('.language-control select').selectOption(variant.code);
    await expect(page.locator('html')).toHaveAttribute('lang', variant.code);
    await expect(page.getByRole('heading', { name: variant.heading, exact: true })).toBeVisible();
    await page.getByRole('button', { name: variant.run, exact: false }).click();
    await expect(page.locator('.response-body')).toContainText('"result"');
    await expect(page.locator('.response-body')).toContainText('"environment": "local-demo"');
    await page.locator('.response-bottom button').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: variant.guide, exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.reload();
    await page.getByRole('button', { name: 'counter.get', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', variant.code);
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 960 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        `${variant.code} overflows at ${width}`
      ).toBe(false);
      await page.locator('.sidebar nav button').nth(1).click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        `${variant.code} test page overflows at ${width}`
      ).toBe(false);
      await page.locator('.sidebar nav button').first().click();
    }
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/#/advanced');
    await page.getByRole('button', { name: 'counter.get', exact: true }).click();
  }
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  );
  await page.screenshot({ path: 'test-results/german-workbench.png', fullPage: true });
  await page.locator('.language-control select').selectOption('zh-CN');
  await page.getByRole('button', { name: /^测试/ }).click();
  await page.getByRole('button', { name: new RegExp(fixtureName) }).click();
  await page.getByRole('button', { name: '运行测试', exact: true }).click();
  await expect(page.locator('.report-section')).toContainText('实际值');
  await page.screenshot({ path: 'test-results/chinese-tests.png', fullPage: true });
  await request.delete(`/api/tests/${fixture.id}`);
});
