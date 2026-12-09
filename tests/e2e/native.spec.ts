import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('me-workbench.sandbox', '1'));
});


test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
// Exercises the app's native branch with a stub bridge, not an emulator or a real phone.
// HTTP calls go to the existing local test API; no credentials reach an external server.
for (const platform of ['ios', 'android']) {
  test(`${platform}: connect, reject a bad token, query, disconnect, and require login after restart`, async ({
    page,
    request,
  }) => {
    const token = 't'.repeat(40);
    await page.exposeFunction(
      '__nativeRequest',
      async (options: {
        url: string;
        method: string;
        headers: Record<string, string>;
        data?: unknown;
      }) => {
        if (options.headers.Authorization !== `Bearer ${token}`) return { status: 401, data: {} };
        const response = await request.fetch(
          `http://127.0.0.1:5173${new URL(options.url).pathname}`,
          {
            method: options.method,
            data: options.data,
          }
        );
        return { status: response.status(), data: await response.json() };
      }
    );
    await page.addInitScript((name) => {
      const win = window as unknown as Record<string, any>;
      win.CapacitorCustomPlatform = { name };
      win.Capacitor = {
        PluginHeaders: [
          { name: 'CapacitorHttp', methods: [{ name: 'request', rtype: 'promise' }] },
        ],
        nativePromise: (_plugin: string, _method: string, options: unknown) =>
          win.__nativeRequest(options),
      };
      localStorage.setItem('me-workbench.language', 'en');
    }, platform);
    await page.goto('/#/advanced');
    await expect(page.getByRole('heading', { name: 'Connect your workspace' })).toBeVisible();
    await page.getByLabel('Workspace server', { exact: true }).fill('http://workspace.example');
    await page.getByLabel('Workspace access token', { exact: true }).fill(token);
    await page.getByRole('button', { name: 'Connect workspace', exact: true }).tap();
    await expect(page.getByRole('alert')).toContainText('valid HTTPS');
    await page.getByLabel('Workspace server', { exact: true }).fill('https://workspace.example');
    await page.getByLabel('Workspace access token', { exact: true }).fill('x'.repeat(40));
    await page.getByRole('button', { name: 'Connect workspace', exact: true }).tap();
    await expect(page.getByRole('alert')).toContainText('token was rejected');
    await page.getByLabel('Workspace access token', { exact: true }).fill(token);
    await page.getByRole('button', { name: 'Connect workspace', exact: true }).tap();
    await expect(page.getByRole('button', { name: 'Disconnect', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'JSON console', exact: true }).tap();
    await page
      .getByRole('combobox', { name: 'Operation', exact: true })
      .selectOption('counter.get');
    await page.getByRole('button', { name: 'Run operation', exact: true }).tap();
    await expect(page.locator('.response-body')).toContainText('"value"');
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(token);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
      false
    );
    await page.screenshot({ path: `test-results/native-${platform}-workspace.png` });
    await page.getByRole('button', { name: 'Disconnect', exact: true }).tap();
    await expect(page.getByLabel('Workspace access token', { exact: true })).toHaveValue('');
    await page.reload();
    await expect(page.getByLabel('Workspace server', { exact: true })).toHaveValue(
      'https://workspace.example'
    );
    await expect(page.getByLabel('Workspace access token', { exact: true })).toHaveValue('');
    await page.getByRole('combobox', { name: 'Language', exact: true }).selectOption('zh-CN');
    await expect(page.getByRole('heading', { name: '连接你的工作台' })).toBeVisible();
    await page.setViewportSize({ width: 320, height: 740 });
      await expect(page.locator('.native-connect')).toHaveCount(1);
      await expect(page.locator('.native-connect-header')).toHaveCount(1);
      await page.evaluate(() => window.scrollTo(0, 0));
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
      false
    );
    await page.screenshot({ path: `test-results/native-${platform}-connect-zh.png` });
  });
}
