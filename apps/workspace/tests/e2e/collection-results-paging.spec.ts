import { expect, test } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';

// Read-only check against already retained isolated assignment evidence. No
// source uploads, new accounts, conversations, assignments or model calls.
test('retained Collection work uses current result pages and still opens in its conversation', async ({ page, request, baseURL }, testInfo) => {
  const source = process.env.CYRENZA_RESULTS_OBSERVATION;
  test.skip(!source || new URL(baseURL!).port !== '3003' || process.env.CYRENZA_E2E_LOCAL_AUTH !== '1',
    'Explicit retained isolated assessment only.');
  const observation = JSON.parse(readFileSync(source!, 'utf8'));
  const root = '/api/backend/v1';
  const errors: string[] = [];
  const writes: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', req => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method()) && req.url().includes('/api/backend/')) {
      writes.push(`${req.method()} ${new URL(req.url()).pathname}`);
    }
  });
  const collectionId = observation.collection_id;
  const conversationId = observation.initial.conversation.conversation_id;
  const get = async (path: string) => {
    const response = await request.get(`${root}${path}`);
    expect(response.ok(), await response.text()).toBe(true);
    return response.json();
  };
  const accounts = await get('/workspaces');
  expect(accounts.map((account: { workspace_id: string }) => account.workspace_id))
    .toEqual([process.env.CYRENZA_RELEASE_PRIVATE_ACCOUNT]);
  const collection = await get(`/collections/${collectionId}`);
  const baseline = await get(`/collections/${collectionId}/results?limit=100`);
  expect(baseline.next_cursor).toBeNull();
  expect(baseline.items.length).toBeGreaterThan(1);
  const paged: Array<{ message_id: string; result: { result_id: string } }> = [];
  const cursors = new Set<string>();
  let cursor: string | null = null;
  for (let index = 0; index < 100; index += 1) {
    const current = await get(`/collections/${collectionId}/results?limit=1${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
    expect(current.items.length).toBeLessThanOrEqual(1);
    paged.push(...current.items);
    cursor = current.next_cursor;
    if (!cursor) break;
    expect(cursors.has(cursor)).toBe(false);
    cursors.add(cursor);
  }
  expect(cursor).toBeNull();
  const identity = (item: { message_id: string; result: { result_id: string } }) => `${item.message_id}:${item.result.result_id}`;
  expect(paged.map(identity)).toEqual(baseline.items.map(identity));
  await page.goto(`/collections/${collectionId}?conversation=${conversationId}`);
  await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
  await page.getByRole('button', { name: `Manage ${collection.name}`, exact: true }).click();
  await page.getByRole('menuitem', { name: 'Files and results', exact: true }).click();
  const material = page.getByRole('dialog', { name: 'Files and results', exact: true });
  await expect(material).toBeVisible();
  const title = observation.corrected.document.title;
  await material.getByRole('button', { name: `Open ${title}`, exact: true }).click();
  const preview = page.getByRole('dialog', { name: `Document preview: ${title}`, exact: true });
  await expect(preview.locator('canvas').first()).toBeVisible({ timeout: 45_000 });
  await preview.getByRole('button', { name: 'Close document preview', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`conversation=${observation.corrected.conversation.conversation_id}`));
  await page.reload();
  await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
  expect(errors).toEqual([]);
  expect(writes).toEqual([]);
  writeFileSync(testInfo.outputPath('retained-result-pages.json'), JSON.stringify({
    source_observation: source, collection_id: collectionId, results_read: paged.length,
    one_result_pages_match_full_page: true, page_errors: errors, production_writes: writes,
    retained_document_opened: true, conversation_restored: true,
    boundary: 'API paging and existing first-page inspector; older-work UI loading remains FE composition.',
  }, null, 2));
});
