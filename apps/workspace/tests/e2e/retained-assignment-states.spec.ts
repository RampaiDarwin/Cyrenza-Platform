import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('actual retained incomplete response stays incomplete with its saved PDF inspectable', async ({ page, baseURL }, testInfo) => {
  const path = process.env.CYRENZA_INCOMPLETE_OBSERVATION;
  test.skip(!path || new URL(baseURL!).port !== '3003', 'Explicit retained isolated assignment only.');
  const observation = JSON.parse(readFileSync(path!, 'utf8'));
  const { conversation, document } = observation.initial;
  const assistant = conversation.messages.filter((message: { role: string }) => message.role === 'assistant').at(-1);
  expect(assistant.metadata.stop_reason).toBe('error');
  const writes: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => { if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method()) && request.url().includes('/api/backend/')) writes.push(request.url()); });
  await page.goto(`/collections/${observation.collection_id}?conversation=${conversation.conversation_id}`);
  const rail = page.locator('[data-workspace-screen="session"]');
  await expect(rail.getByText(/Stopped after/)).toBeVisible();
  await expect(rail.getByText('The response did not finish. Any saved result remains available to inspect.', { exact: true })).toBeVisible();
  await rail.getByRole('button', { name: document.title, exact: true }).click();
  const viewer = page.getByRole('dialog', { name: `Document preview: ${document.title}`, exact: true });
  await expect(viewer.locator('canvas').first()).toBeVisible({ timeout: 45000 });
  await page.screenshot({ path: testInfo.outputPath('incomplete-with-saved-output.png') });
  await viewer.getByRole('button', { name: 'Close document preview', exact: true }).click();
  await page.reload();
  await expect(rail.getByText(/Stopped after/)).toBeVisible();
  await expect(rail.getByText('The response did not finish. Any saved result remains available to inspect.', { exact: true })).toBeVisible();
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
});

test('actual retained table reconnects after browser network loss without new production', async ({ page, request, baseURL }, testInfo) => {
  const path = process.env.CYRENZA_CURRENT_OBSERVATION;
  test.skip(!path || new URL(baseURL!).port !== '3003', 'Explicit retained isolated assignment only.');
  const observation = JSON.parse(readFileSync(path!, 'utf8'));
  const current = observation.revised;
  const conversation = current.conversation.conversation_id;
  const table = current.grid.tabular.id;
  const source = current.grid.cells.find((cell: { sources: unknown[]; value: unknown }) => cell.sources.length > 0 && cell.value != null);
  const accounts = await (await request.get('/api/backend/v1/workspaces')).json();
  expect(accounts.map((account: { workspace_id: string }) => account.workspace_id)).toEqual(['647f944e-4ad4-4c9b-8992-252ed15a2987']);
  const errors: string[] = [];
  const writes: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => { if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method()) && request.url().includes('/api/backend/')) writes.push(request.url()); });
  const returnTo = `/collections/${observation.collection_id}?conversation=${conversation}`;
  await page.goto(`/tabular/${table}?${new URLSearchParams({ conversation, collection: observation.collection_id, return_to: returnTo })}`);
  const grid = page.getByRole('table', { name: current.grid.tabular.title, exact: true });
  await expect(grid).toBeVisible();
  const assistant = page.getByRole('complementary', { name: 'Cyrenza assistant', exact: true });
  await assistant.getByPlaceholder('Continue conversation...').fill('Unsent retained-work question');
  await page.context().setOffline(true);
  try {
    await expect(page.locator('[data-workspace-screen="tabular"]').getByRole('status')).toContainText('Updates are interrupted');
    await expect(grid).toBeVisible();
  } finally { await page.context().setOffline(false); }
  await expect(page.locator('[data-workspace-screen="tabular"]').getByRole('status')).toHaveCount(0, { timeout: 20000 });
  await expect(grid).toBeVisible();
  await expect(assistant.getByPlaceholder('Continue conversation...')).toHaveValue('Unsent retained-work question');
  expect(source).toBeTruthy();
  await page.screenshot({ path: testInfo.outputPath('retained-table-reconnected.png') });
  await page.getByRole('button', { name: 'Back to conversation', exact: true }).click();
  await expect(page).toHaveURL(returnTo);
  await expect(page.locator('[data-workspace-screen="session"]').getByPlaceholder('Continue conversation...')).toHaveValue('Unsent retained-work question');
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
});
