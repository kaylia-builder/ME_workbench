import { expect, test } from '@playwright/test';

test('activity report keeps its route across reload and back navigation', async ({
  page,
  request,
}) => {
  const created = await request.post('http://127.0.0.1:3001/api/tests', {
    data: {
      name: 'Routing check',
      operation: 'counter.get',
      input: {},
      assertion: { path: 'result.value', operator: 'equals', expected: 7 },
    },
  });
  expect(created.ok()).toBeTruthy();
  const id = (await created.json()).id;
  const run = await request.post(`http://127.0.0.1:3001/api/tests/${id}/run`);
  expect(run.ok()).toBeTruthy();
  const runId = (await run.json()).id;

  await page.goto('/#/activity');
  await page.locator('.activity-row').first().click();
  await expect(page).toHaveURL(new RegExp(`#/runs/${runId}`));

  await page.reload();
  await expect(page.locator('.run-report')).toBeVisible();
  await expect(page.locator('.run-report h2')).toHaveText('Routing check');

  await page.getByRole('button', { name: /Back to history/ }).click();
  await expect(page).toHaveURL(/#\/activity$/);
  await expect(page.locator('.activity-row').first()).toBeVisible();

  await request.delete(`http://127.0.0.1:3001/api/tests/${id}`);
});
