import { expect, test } from '@playwright/test';

for (const bound of [false, true]) {
  test(`controlled Home promotion: ${bound ? 'selected Collection' : 'explicit none'} keeps the saved response and reload identity`, async ({ page, baseURL }) => {
    test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
    const workspaceId = '2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc';
    const collectionId = bound ? 'controlled-home-collection' : null;
    const conversationId = `controlled-home-${bound ? 'bound' : 'none'}`;
    let sent = false;
    let sends = 0;
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/api/backend/**', route => {
      const request = route.request(); const path = new URL(request.url()).pathname;
      if (path.endsWith('/v1/collections/selection')) return route.fulfill({ json: { collection_id: collectionId, source: bound ? 'recent_activity' : 'explicit_none' } });
      if (path.endsWith('/v1/collections')) return route.fulfill({ json: bound ? [{ id: collectionId, name: 'CONTROLLED HOME COLLECTION', workspace_id: workspaceId, deal_id: null, archived_at: null }] : [] });
      if (path.endsWith(`/v1/collections/${collectionId}`)) return route.fulfill({ json: { id: collectionId, name: 'CONTROLLED HOME COLLECTION', workspace_id: workspaceId, deal_id: null, archived_at: null } });
      if (path.endsWith('/v1/conversations')) return route.fulfill({ json: sent ? [{ conversation_id: conversationId, collection_id: collectionId, title: 'CONTROLLED HOME RESPONSE', message_count: 2,
        created_at: '2026-09-28T00:00:00Z', updated_at: '2026-09-28T00:00:01Z' }] : [] });
      if (path.endsWith(`/v1/conversations/${conversationId}/artifacts`)) return route.fulfill({ json: [] });
      if (path.endsWith(`/v1/conversations/${conversationId}`)) return route.fulfill({ json: { conversation_id: conversationId, collection_id: collectionId,
        title: 'CONTROLLED HOME RESPONSE', total_messages: 2, pending_user_action: null, messages: [
          { message_id: 'controlled-home-user', role: 'user', content: 'CONTROLLED HOME INSTRUCTION', created_at: '2026-09-28T00:00:00Z' },
          { message_id: 'controlled-home-answer', role: 'assistant', content: 'CONTROLLED HOME ANSWER REMAINS VISIBLE.', created_at: '2026-09-28T00:00:01Z' },
        ] } });
      if (path.endsWith('/v1/chat/completions') && request.method() === 'POST') {
        sends++; sent = true;
        const body = request.postDataJSON();
        expect(body.conversation_id).toBeUndefined();
        expect(body.collection_id ?? null).toBe(collectionId);
        const frame = (name: string, data: object, id: number) => `event: ${name}\nid: ${id}\ndata: ${JSON.stringify({ stream_id: 'controlled-home-stream', ...data })}\n\n`;
        return route.fulfill({ contentType: 'text/event-stream', body:
          frame('message_start', { message: { id: 'controlled-home-answer', role: 'assistant', conversation_id: conversationId } }, 1)
          + frame('text_delta', { text: 'CONTROLLED HOME ANSWER REMAINS VISIBLE.' }, 2)
          + frame('message_stop', { stop_reason: 'end_turn' }, 3) });
      }
      if (!['GET', 'HEAD'].includes(request.method())) throw new Error(`Unintercepted write ${request.method()} ${path}`);
      return route.continue();
    });
    await page.goto('/home');
    await page.getByPlaceholder('Give Cyrenza an instruction…').fill('CONTROLLED HOME INSTRUCTION');
    await page.getByRole('button', { name: 'Send message', exact: true }).click();
    await expect(page.getByText('CONTROLLED HOME ANSWER REMAINS VISIBLE.', { exact: true })).toBeVisible();
    await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
    await expect(page).toHaveURL(`/home?conversation=${conversationId}`);
    await page.reload();
    await expect(page.getByText('CONTROLLED HOME ANSWER REMAINS VISIBLE.', { exact: true })).toBeVisible();
    await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
    expect(sends).toBe(1);
    expect(errors).toEqual([]);
  });
}

test('controlled Collection selection: recent fallback, explicit none, and fresh instruction', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
  const workspaceId = '2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc';
  const recent = { id: 'fixture-recent', name: 'Recent Collection', workspace_id: workspaceId, deal_id: null, archived_at: null };
  const older = { id: 'fixture-older', name: 'Older Collection', workspace_id: workspaceId, deal_id: null, archived_at: null };
  let selected: string | null = recent.id;
  let explicitNone = false;
  const writes: Array<{ method: string; path: string; body?: unknown }> = [];
  await page.route('**/api/backend/**', route => {
    const request = route.request(); const url = new URL(request.url()); const path = url.pathname;
    if (path.endsWith('/v1/collections/selection')) {
      if (request.method() === 'PUT') {
        const body = request.postDataJSON();
        writes.push({ method: 'PUT', path, body });
        expect(body.workspace_id).toBe(workspaceId);
        expect(Object.hasOwn(body, 'collection_id')).toBe(true);
        selected = body.collection_id; explicitNone = selected === null;
      }
      return route.fulfill({ json: { collection_id: selected, source: explicitNone ? 'explicit_none' : 'recent_activity' } });
    }
    if (path.endsWith('/v1/collections')) return route.fulfill({ json: [recent, older] });
    if (path.endsWith(`/v1/collections/${recent.id}`)) return route.fulfill({ json: recent });
    if (path.endsWith(`/v1/collections/${older.id}`)) return route.fulfill({ json: older });
    if (path.endsWith('/v1/conversations')) return route.fulfill({ json: [{ conversation_id: 'saved-older', collection_id: recent.id, title: 'Saved older instruction',
      message_count: 2, created_at: '2026-09-20T00:00:00Z', updated_at: '2026-09-20T00:00:00Z' }] });
    if (path.endsWith('/v1/chat/completions') && request.method() === 'POST') {
      writes.push({ method: 'POST', path, body: request.postDataJSON() });
      const stream = (name: string, data: object, id: number) => `event: ${name}\nid: ${id}\ndata: ${JSON.stringify({ stream_id: 'controlled-selection-stream', ...data })}\n\n`;
      return route.fulfill({ status: 200, contentType: 'text/event-stream', body:
        stream('message_start', { message: { id: 'controlled-selection-answer', role: 'assistant', conversation_id: 'controlled-selection-sent' } }, 1)
        + stream('text_delta', { text: 'CONTROLLED SELECTION ANSWER.' }, 2)
        + stream('message_stop', { stop_reason: 'end_turn' }, 3) });
    }
    if (!['GET', 'HEAD'].includes(request.method())) throw new Error(`Unintercepted write ${request.method()} ${path}`);
    return route.continue();
  });
  await page.goto('/home');
  await expect(page.getByPlaceholder('Give Cyrenza an instruction…')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Collection for new instruction' })).toContainText(recent.name);
  await expect(page.getByText('Saved older instruction', { exact: true }).first()).toBeVisible();
  await expect(page.getByPlaceholder('Continue conversation...')).toHaveCount(0);
  await page.getByRole('button', { name: 'Collection for new instruction' }).click();
  const selectorMenu = page.getByRole('menu');
  await expect(selectorMenu).toHaveCSS('animation-name', 'none');
  const selectorAnchor = (await page.getByRole('button', { name: 'Collection for new instruction' }).boundingBox())!;
  const selectorBounds = (await selectorMenu.boundingBox())!;
  expect(selectorBounds.y).toBeGreaterThanOrEqual(selectorAnchor.y + selectorAnchor.height);
  await page.screenshot({ path: testInfo.outputPath('collection-selector-after.png') });
  await page.getByRole('menuitem', { name: 'No Collection', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Collection for new instruction' })).toContainText('No Collection');
  expect(writes.at(-1)?.body).toEqual({ workspace_id: workspaceId, collection_id: null });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Collection for new instruction' })).toContainText('No Collection');
  await page.getByRole('button', { name: 'Collection for new instruction' }).click();
  await page.getByRole('menuitem', { name: recent.name, exact: true }).click();
  await expect(page).toHaveURL(`/collections/${recent.id}`);
  await expect(page.getByPlaceholder('Give Cyrenza an instruction…')).toBeVisible();
  await expect(page.getByPlaceholder('Continue conversation...')).toHaveCount(0);
  expect(writes.at(-1)?.body).toEqual({ workspace_id: workspaceId, collection_id: recent.id });
  await page.getByRole('navigation').getByRole('button', { name: 'New instruction', exact: true }).click();
  await expect(page).toHaveURL(`/collections/${recent.id}`);
  await expect(page.getByPlaceholder('Give Cyrenza an instruction…')).toBeVisible();
  expect(writes).toHaveLength(2);
  await page.getByPlaceholder('Give Cyrenza an instruction…').fill('CONTROLLED SELECTION REQUEST');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect.poll(() => writes.length).toBe(3);
  expect(writes[2]?.body).toMatchObject({ collection_id: recent.id });
  expect((writes[2]?.body as { conversation_id?: string })?.conversation_id).not.toBe('saved-older');
});

test('controlled Collection management: rename, archive, restore, and empty-only delete', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
  const workspaceId = '2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc';
  const populated = { id: 'fixture-populated', name: 'Populated Collection', workspace_id: workspaceId, deal_id: null, archived_at: null as string | null };
  const empty = { id: 'fixture-empty', name: 'Empty Collection', workspace_id: workspaceId, deal_id: null, archived_at: null };
  const writes: string[] = [];
  let emptyDeleted = false;
  await page.route('**/api/backend/**', route => {
    const request = route.request(); const url = new URL(request.url()); const path = url.pathname;
    if (path.endsWith('/v1/collections/selection')) return route.fulfill({ json: { collection_id: null, source: 'explicit_none' } });
    if (path.endsWith('/v1/collections')) return route.fulfill({ json: [populated, ...(!emptyDeleted ? [empty] : [])].filter((item) => url.searchParams.get('include_archived') === 'true' || !item.archived_at) });
    if (path.endsWith(`/v1/collections/${populated.id}`)) {
      if (request.method() === 'PATCH') { populated.name = request.postDataJSON().name; writes.push('rename'); }
      if (request.method() === 'DELETE') throw new Error('A populated Collection must not be deleted.');
      return route.fulfill({ json: populated });
    }
    if (path.endsWith(`/v1/collections/${populated.id}/archive`)) { populated.archived_at = '2026-09-28T00:00:00Z'; writes.push('archive'); return route.fulfill({ json: populated }); }
    if (path.endsWith(`/v1/collections/${populated.id}/restore`)) { populated.archived_at = null; writes.push('restore'); return route.fulfill({ json: populated }); }
    if (path.endsWith(`/v1/collections/${populated.id}/files`)) return route.fulfill({ json: { files: [{ file_id: 'retained-source', filename: 'Retained.txt', version: 1, status: 'ready', is_latest: true }], unavailable_material: false } });
    if (path.endsWith(`/v1/collections/${empty.id}/files`)) return route.fulfill({ json: { files: [], unavailable_material: false } });
    if (path.endsWith(`/v1/collections/${empty.id}`) && request.method() === 'DELETE') { emptyDeleted = true; writes.push('delete-empty'); return route.fulfill({ status: 204 }); }
    if (path.endsWith('/v1/conversations')) return route.fulfill({ json: url.searchParams.get('collection_id') === populated.id ? [{ conversation_id: 'retained-conversation', collection_id: populated.id,
      title: 'Retained work', message_count: 2, created_at: '2026-09-20T00:00:00Z', updated_at: '2026-09-20T00:00:00Z' }] : [] });
    if (!['GET', 'HEAD'].includes(request.method())) throw new Error(`Unintercepted write ${request.method()} ${path}`);
    return route.continue();
  });
  await page.goto('/home');
  const section = page.getByRole('region', { name: 'Collections', exact: true });
  await section.getByRole('button', { name: `Manage ${populated.name}` }).click();
  await expect(page.getByRole('menu')).toHaveCSS('animation-name', 'none');
  await expect(page.getByRole('menuitem', { name: 'Delete if empty' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('collection-menu-after.png') });
  await page.getByRole('menuitem', { name: 'Delete if empty' }).click();
  await expect(section.getByRole('alert')).toContainText('Archive it instead');
  expect(writes).toEqual([]);
  await section.getByRole('button', { name: `Manage ${populated.name}` }).click();
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  const renameDialog = page.getByRole('dialog', { name: 'Rename Collection' });
  expect((await renameDialog.boundingBox())!.width).toBeGreaterThanOrEqual(480);
  await expect(renameDialog.getByRole('heading', { name: 'Rename Collection' })).toHaveCSS('font-size', '16px');
  await page.screenshot({ path: testInfo.outputPath('rename-menu-after.png') });
  await page.getByRole('dialog', { name: 'Rename Collection' }).getByLabel('Collection name').fill('Renamed Collection');
  await page.getByRole('dialog', { name: 'Rename Collection' }).getByRole('button', { name: 'Save name' }).click();
  await expect(section.getByRole('button', { name: 'Renamed Collection', exact: true })).toBeVisible();
  await section.getByRole('button', { name: 'Manage Renamed Collection' }).click();
  await page.getByRole('menuitem', { name: 'Archive' }).click();
  await expect(section.getByRole('button', { name: 'Renamed Collection', exact: true })).toHaveCount(0);
  await section.getByRole('button', { name: 'Collections menu' }).click();
  await page.getByRole('menuitem', { name: 'Archived Collections' }).click();
  const archived = page.getByRole('dialog', { name: 'Archived Collections' });
  expect((await archived.boundingBox())!.width).toBeGreaterThanOrEqual(480);
  await page.screenshot({ path: testInfo.outputPath('archived-menu-after.png') });
  await expect(archived).toContainText('Renamed Collection');
  await archived.getByRole('button', { name: 'Restore' }).click();
  await archived.getByRole('button', { name: 'Close' }).click();
  await expect(section.getByRole('button', { name: 'Renamed Collection', exact: true })).toBeVisible();
  await section.getByRole('button', { name: `Manage ${empty.name}` }).click();
  await page.getByRole('menuitem', { name: 'Delete if empty' }).click();
  const removal = page.getByRole('dialog', { name: 'Delete empty Collection' });
  await expect(removal).toContainText(empty.name);
  await removal.getByRole('button', { name: 'Delete Collection' }).click();
  await expect(section.getByRole('button', { name: empty.name, exact: true })).toHaveCount(0);
  expect(writes).toEqual(['rename', 'archive', 'restore', 'delete-empty']);
});

test('controlled dark menu presentation stays compact', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.route('**/api/backend/**', route => {
    if (!['GET', 'HEAD'].includes(route.request().method())) throw new Error('Unexpected fixture write');
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/v1/collections/selection')) return route.fulfill({ json: { collection_id: null, source: 'none' } });
    if (url.pathname.endsWith('/v1/collections')) return route.fulfill({ json: [{ id: 'controlled-menu-dark', name: 'Controlled Collection',
      workspace_id: '2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc', deal_id: null, archived_at: null }] });
    if (url.pathname.endsWith('/v1/conversations')) return route.fulfill({ json: [] });
    return route.continue();
  });
  await page.goto('/home');
  const section = page.getByRole('region', { name: 'Collections', exact: true });
  await section.getByRole('button', { name: 'Manage Controlled Collection' }).click();
  await expect(page.getByRole('menu')).toHaveCSS('animation-name', 'none');
  await page.screenshot({ path: testInfo.outputPath('collection-menu-dark.png') });
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  const editor = page.getByRole('dialog', { name: 'Rename Collection' });
  expect((await editor.boundingBox())!.width).toBeGreaterThanOrEqual(480);
  await page.screenshot({ path: testInfo.outputPath('rename-menu-dark.png') });
});
