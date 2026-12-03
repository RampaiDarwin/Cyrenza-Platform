import { expect, test, type APIRequestContext } from '@playwright/test';

type ApiRequest = APIRequestContext;

async function api<T>(request: ApiRequest, path: string): Promise<T> {
  const response = await request.get(`/api/backend/v1${path}`);
  if (!response.ok()) throw new Error(`GET ${path}: ${await response.text()}`);
  return response.json() as Promise<T>;
}

test('Tabular is a populated Assistant result, not user-operated spreadsheet software', async ({ page, request }) => {
  const workspaces = await api<Array<{ workspace_id: string; name: string }>>(request, '/workspaces');
  expect(workspaces.length).toBeGreaterThan(0);
  const workspace = workspaces.find((item) => item.name === 'Cyrenza Development — Full Product')
    ?? workspaces[0];
  const tables = await api<{ items: Array<{ id: string; title: string }> }>(
    request,
    `/tabular?workspace_id=${encodeURIComponent(workspace.workspace_id)}&limit=50`,
  );
  expect(tables.items.length).toBeGreaterThan(0);
  const table = tables.items[0];

  await page.goto(`/tabular/${table.id}`);
  await expect(page.getByRole('table', { name: table.title })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Assistant' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add row' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Add column' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Run/i })).toHaveCount(0);
  await expect(page.getByText('Professional Work', { exact: true })).toHaveCount(0);

  await page.getByRole('button', { name: 'Assistant' }).click();
  await expect(page.getByLabel('Close Cyrenza')).toBeVisible();
});
