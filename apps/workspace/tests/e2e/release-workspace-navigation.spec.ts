import { expect, test } from '@playwright/test';

// Replaces the retired Deal-register/old-demo assertions. Actual assignment,
// failure/revocation, pending recovery and retained-result tests remain separate.
test('isolated release navigation keeps Collections in the sidebar and firm controls in the account menu', async ({ page, request, baseURL }) => {
  test.skip(new URL(baseURL!).port !== '3003', 'Use the provisioned isolated release account.');
  const accounts = await (await request.get('/api/backend/v1/workspaces')).json();
  expect(accounts.map((account: { workspace_id: string }) => account.workspace_id)).toEqual(['647f944e-4ad4-4c9b-8992-252ed15a2987']);
  const writes: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => { if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method()) && request.url().includes('/api/backend/')) writes.push(request.url()); });
  await page.goto('/home');
  const navigation = page.getByRole('navigation');
  await expect(navigation.getByRole('button', { name: 'New instruction', exact: true })).toBeVisible();
  await expect(navigation.getByRole('button')).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'Collections', exact: true })).toBeVisible();
  await expect(page.getByPlaceholder('Give Cyrenza an instruction…')).toBeVisible();
  for (const legacy of ['/collections', '/deals', '/vault']) {
    await page.goto(legacy);
    await expect(page).toHaveURL('/home');
    await expect(page.getByPlaceholder('Give Cyrenza an instruction…')).toBeVisible();
  }
  await page.locator('[data-workspace-sidebar]').getByRole('button').last().click();
  await expect(page.getByRole('button', { name: 'Firm Intelligence', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Firm access', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Spaces', exact: true })).toHaveCount(0);
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
});
