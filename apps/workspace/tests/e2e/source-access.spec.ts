import { expect, test } from '@playwright/test';

test('a replacement makes independent results stale and a wall blocks reopening them', async ({ page, request }) => {
  test.setTimeout(120_000);
  const root = '/api/backend/v1';
  const spaces = await (await request.get(root + '/workspaces')).json();
  const workspace = spaces.find((item: { name: string }) => item.name === 'Cyrenza Development — Full Product');
  expect(workspace).toBeTruthy();
  const conversations = await (await request.get(`${root}/conversations?workspace_id=${workspace.workspace_id}`)).json();
  const conversation = conversations.find((item: { title: string }) => item.title === 'Synthetic source replacement acceptance');
  expect(conversation, 'Run the explicitly labelled UI acceptance seeder').toBeTruthy();
  const tableId = conversation.tabular_id;
  await page.goto('/tabular/' + tableId);
  await expect(page.getByRole('table', { name: conversation.title })).toBeVisible();
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  const assistant = page.getByRole('complementary', { name: 'Cyrenza assistant' });
  await expect(assistant.getByText('Synthetic source amount: USD 100.', { exact: true })).toBeVisible();
  const upload = await request.post(`${root}/vault/upload?workspace_id=${workspace.workspace_id}`, {
    multipart: { file: { name: 'Synthetic source replacement.txt', mimeType: 'text/plain', buffer: Buffer.from(`SYNTHETIC ACCEPTANCE ONLY\nOffered amount: USD 200\nRevision: ${Date.now()}\n`) } },
  });
  expect(upload.ok(), await upload.text()).toBeTruthy();
  await expect(page.getByRole('table', { name: conversation.title }).getByText('Out of date', { exact: true })).toBeVisible({ timeout: 60_000 });
  await page.reload();
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  await expect(assistant.getByText('This response is out of date.', { exact: true })).toBeVisible();
  await expect(assistant.getByText('Synthetic source amount: USD 100.', { exact: true })).toBeVisible();
  let wallId: string | undefined;
  try {
    // Only the test-owned synthetic subject is restricted. No real Deal,
    // file, user membership or existing wall is changed.
    const wall = await request.post(root + '/admin/walls', { data: {
      name: 'Synthetic revocation acceptance ' + Date.now(), entity_type: 'property',
      side_a_user_ids: ['dev-user'], side_a_entity_ids: ['synthetic-safe-subject'],
      side_b_user_ids: ['synthetic-other-party'], side_b_entity_ids: ['synthetic-revocation-subject'], active: true,
    } });
    expect(wall.ok(), await wall.text()).toBeTruthy();
    wallId = (await wall.json()).id;
    await expect(page.getByText('Tabular unavailable', { exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(assistant.getByText('Synthetic source amount: USD 100.', { exact: true })).toHaveCount(0);
    await expect(assistant.getByRole('alert')).toContainText('no longer available');
    const denied = await request.get(root + '/conversations/' + conversation.conversation_id);
    expect(denied.status()).toBe(404);
    const listed = await request.get(`${root}/conversations?workspace_id=${workspace.workspace_id}`);
    expect(await listed.text()).not.toContain(conversation.title);
  } finally {
    if (wallId) {
      const restored = await request.post(`${root}/admin/walls/${wallId}/toggle`, { data: { active: false } });
      expect(restored.ok(), await restored.text()).toBeTruthy();
    }
  }
  await page.reload();
  await expect(page.getByRole('table', { name: conversation.title })).toBeVisible();
});
