import { expect, test } from '@playwright/test';

test('shared-space setup is absent from the workspace and its old routes', async ({ page, request }) => {
  // Read-only inspection plus empty requests to retired routes. Empty payloads
  // cannot create workspaces or members even against an accidentally old server.
  const response = await request.get('/api/backend/v1/workspaces');
  expect(response.ok()).toBeTruthy();
  const contexts = await response.json();
  expect(contexts).toHaveLength(1);
  expect(contexts[0].is_personal).toBe(true);
  expect(contexts[0]).not.toHaveProperty('member_count');
  const id = contexts[0].workspace_id;
  for (const [method, path] of [
    ['POST', '/workspaces'], ['PATCH', `/workspaces/${id}`],
    ['GET', `/workspaces/${id}/members`], ['POST', `/workspaces/${id}/members`],
    ['POST', `/workspaces/${id}/archive`], ['POST', `/workspaces/${id}/transfer-ownership`],
  ]) {
    const retired = await request.fetch('/api/backend/v1' + path, { method, ...(method === 'GET' ? {} : { data: {} }) });
    expect([404, 405]).toContain(retired.status());
  }
  await page.goto('/home');
  await expect(page.getByRole('button', { name: 'New instruction', exact: true }).first()).toBeVisible();
  await expect(page.getByRole('region', { name: 'Spaces', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'New shared space', exact: true })).toHaveCount(0);
  await page.goto('/settings');
  await expect(page.getByRole('tab')).toHaveText(['Account', 'Connected sources']);
  const retiredSettings = await request.get('/settings/workspaces');
  expect(retiredSettings.status()).toBe(404);
});
