import { expect, test } from '@playwright/test';

test('controlled Collection journey: sidebar folder, nested conversations, material and one Assistant', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend on port 3002.');
  const workspaceId = '2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc';
  const collection = { id: 'controlled-collection', name: 'CONTROLLED COLLECTION FIXTURE', workspace_id: workspaceId, deal_id: null };
  const conversation = { conversation_id: 'controlled-collection-conversation', collection_id: collection.id, deal_id: null,
    title: 'CONTROLLED COLLECTION INSTRUCTION', message_count: 2, created_at: '2026-09-27T00:00:00Z', updated_at: '2026-09-27T00:00:00Z' };
  const file = { file_id: 'controlled-collection-file', filename: 'Controlled material.txt', version: 1, is_latest: true, status: 'ready' };
  let created = false;
  let firstCreateFails = true;
  let fileUploaded = false;
  let conversationSaved = false;
  let selectedId: string | null = null;
  const writes: Array<{ path: string; method: string; body?: unknown }> = [];
  const unexpected: string[] = [];
  await page.addInitScript(() => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (!url.endsWith('/tabular/controlled-table/updates')) return originalFetch(input, init);
      const stream = new ReadableStream<Uint8Array>({ start(controller) {
        controller.enqueue(new TextEncoder().encode('event: tabular_changed\nid: fixture:1\ndata: {"tabular_id":"controlled-table"}\n\n'));
        init?.signal?.addEventListener('abort', () => { try { controller.close(); } catch { /* cancelled */ } }, { once: true });
      } });
      return Promise.resolve(new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } }));
    };
  });
  await page.route('**/api/backend/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    if (path.endsWith('/v1/collections/selection')) {
      if (request.method() === 'PUT') {
        const body = request.postDataJSON();
        writes.push({ path, method: request.method(), body });
        selectedId = body.collection_id;
      }
      return route.fulfill({ json: { collection_id: selectedId, source: selectedId ? 'last_selected' : 'none' } });
    }
    if (path.endsWith('/v1/collections') && request.method() === 'POST') {
      writes.push({ path, method: request.method(), body: request.postDataJSON() });
      if (firstCreateFails) { firstCreateFails = false; return route.fulfill({ status: 503, json: { detail: 'Controlled creation failure' } }); }
      created = true;
      return route.fulfill({ status: 201, json: collection });
    }
    if (path.endsWith('/v1/collections')) return route.fulfill({ json: created ? [collection] : [] });
    if (path.endsWith(`/v1/collections/${collection.id}`)) return route.fulfill({ json: collection });
    if (path.endsWith(`/v1/collections/${collection.id}/files`)) return route.fulfill({ json: { files: fileUploaded ? [file] : [], unavailable_material: false } });
    if (path.endsWith(`/v1/collections/${collection.id}/results`)) return route.fulfill({ json: [{
      conversation_id: conversation.conversation_id, conversation_title: conversation.title, message_id: 'controlled-message',
      result: { result_id: 'controlled-table-result', kind: 'presentation', presentation: {
        kind: 'table', title: 'Controlled comparison', reference: { kind: 'tabular', id: 'controlled-table', title: 'Controlled comparison' },
      } },
    }] });
    if (path.endsWith('/v1/conversations')) return route.fulfill({ json: conversationSaved ? [conversation] : [] });
    if (path.endsWith(`/v1/conversations/${conversation.conversation_id}/artifacts`)) return route.fulfill({ json: [] });
    if (path.endsWith(`/v1/conversations/${conversation.conversation_id}`)) return route.fulfill({ json: {
      ...conversation, total_messages: 2, pending_user_action: null, messages: [
        { message_id: 'controlled-user', role: 'user', content: 'Review these terms.', created_at: '2026-09-27T00:00:00Z' },
        { message_id: 'controlled-answer', role: 'assistant', content: 'CONTROLLED COLLECTION ANSWER.', created_at: '2026-09-27T00:00:01Z' },
      ],
    } });
    if (path.endsWith('/v1/vault/upload') && request.method() === 'POST') {
      writes.push({ path, method: request.method() });
      expect(url.searchParams.get('collection_id')).toBe(collection.id);
      expect(url.searchParams.get('workspace_id')).toBe(workspaceId);
      fileUploaded = true;
      return route.fulfill({ json: { file_id: file.file_id, filename: file.filename, status: 'ready', size_bytes: 26 } });
    }
    if (path.endsWith(`/v1/vault/files/${file.file_id}/download`)) return route.fulfill({ status: 200, contentType: 'text/plain', body: 'CONTROLLED COLLECTION FILE ONLY' });
    if (path.endsWith(`/v1/vault/files/${file.file_id}`)) return route.fulfill({ json: {
      file_id: file.file_id, filename: file.filename, name: file.filename, mime_type: 'text/plain', size_bytes: 31,
      status: 'ready', version: 1, is_latest: true, workspace_id: workspaceId,
    } });
    if (path.endsWith('/v1/tabular/controlled-table/grid') || path.endsWith('/v1/tabular/controlled-table/grid/query')) return route.fulfill({ json: {
      tabular: { id: 'controlled-table', workspace_id: workspaceId, title: 'Controlled comparison', subject_label: 'Proposal', row_subject_type: 'loan_proposal', status: 'completed', version: 1 },
      columns: [{ id: 'cost', label: 'Recorded cost', data_type: 'currency', format_config: { currency: 'USD' } }],
      rows: [{ id: 'proposal', label: 'Controlled proposal' }],
      cells: [{ id: 'cost-cell', row_id: 'proposal', column_id: 'cost', value: 100, display_value: 'US$100', result_kind: 'fact', execution_status: 'completed', revision_number: 1, sources: [] }],
      total_rows: 1, offset: 0, limit: 100,
    } });
    if (path.endsWith('/v1/tabular/controlled-table')) return route.fulfill({ json: {
      id: 'controlled-table', workspace_id: workspaceId, title: 'Controlled comparison', subject_label: 'Proposal', row_subject_type: 'loan_proposal', status: 'completed', version: 1,
    } });
    if (!['GET', 'HEAD'].includes(request.method())) { unexpected.push(`${request.method()} ${path}`); return route.abort(); }
    return route.continue();
  });

  await page.goto('/home');
  const collectionSection = page.getByRole('region', { name: 'Collections', exact: true });
  await expect(collectionSection).toBeVisible();
  await expect(collectionSection.getByText('Collections', { exact: true })).toBeVisible();
  await expect(page.getByRole('navigation').getByRole('button', { name: 'Collections', exact: true })).toHaveCount(0);
  await expect(page.getByRole('navigation').getByRole('button', { name: 'Firm Intelligence', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Deals', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Vault', exact: true })).toHaveCount(0);
  await expect(collectionSection.getByRole('listitem')).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('empty-sidebar.png') });
  await page.getByRole('button', { name: 'Demo Professional', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Firm Intelligence', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Firm Intelligence', exact: true }).click();
  await expect(page).toHaveURL('/firm-intelligence');
  await page.goto('/home');
  await expect(collectionSection.getByRole('button', { name: 'New Collection', exact: true })).toHaveCSS('opacity', '0');
  await collectionSection.getByText('Collections', { exact: true }).hover();
  await expect(collectionSection.getByRole('button', { name: 'New Collection', exact: true })).toHaveCSS('opacity', '1');
  await collectionSection.getByRole('button', { name: 'New Collection', exact: true }).click();
  const creation = page.getByRole('dialog', { name: 'New Collection', exact: true });
  await expect(creation.getByRole('combobox')).toHaveCount(0);
  await creation.getByLabel('Name', { exact: true }).fill(collection.name);
  await creation.getByRole('button', { name: 'Create Collection', exact: true }).click();
  await expect(creation.getByRole('alert')).toBeVisible();
  await expect(creation.getByLabel('Name', { exact: true })).toHaveValue(collection.name);
  await creation.getByRole('button', { name: 'Create Collection', exact: true }).click();
  await expect(page).toHaveURL(`/collections/${collection.id}`);
  await expect(page.getByRole('banner')).toContainText(collection.name);
  const collectionTitleBox = (await page.getByRole('banner').getByText(collection.name, { exact: true }).boundingBox())!;
  const collectionToggleBox = (await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).boundingBox())!;
  expect(Math.abs(collectionTitleBox.y + collectionTitleBox.height / 2 - collectionToggleBox.y - collectionToggleBox.height / 2)).toBeLessThan(0.5);
  await expect(collectionSection.getByRole('button', { name: collection.name, exact: true })).toHaveAttribute('aria-expanded', 'true');
  await expect(collectionSection.getByRole('button', { name: `New instruction in ${collection.name}`, exact: true })).toHaveCount(0);
  await expect(collectionSection.getByText('No instructions', { exact: true })).toBeVisible();
  await expect(page.getByPlaceholder('Give Cyrenza an instruction…')).toBeVisible();
  const instructionButton = page.getByRole('navigation').getByRole('button', { name: 'New instruction', exact: true });
  const instructionIcon = await instructionButton.locator('svg').boundingBox();
  const collectionIcon = await collectionSection.getByRole('button', { name: collection.name, exact: true }).locator('svg').boundingBox();
  expect(instructionIcon).not.toBeNull();
  expect(collectionIcon).not.toBeNull();
  expect(Math.abs(instructionIcon!.x - collectionIcon!.x)).toBeLessThan(1);
  const itemFont = await instructionButton.locator('span').last().evaluate((element) => getComputedStyle(element).fontSize);
  const labelFont = await collectionSection.getByText('Collections', { exact: true }).evaluate((element) => getComputedStyle(element).fontSize);
  expect(labelFont).toBe(itemFont);
  await page.getByRole('navigation').getByRole('button', { name: 'New instruction', exact: true }).click();
  await expect(page).toHaveURL(`/collections/${collection.id}`);
  await expect(page.getByRole('banner')).toContainText(collection.name);
  expect(writes[0]?.body).toEqual({ workspace_id: workspaceId, name: collection.name });

  await collectionSection.getByRole('button', { name: `Manage ${collection.name}`, exact: true }).click();
  await page.getByRole('menuitem', { name: 'Files and results', exact: true }).click();
  const material = page.getByRole('dialog', { name: 'Files and results', exact: true });
  expect((await material.boundingBox())!.width).toBeGreaterThanOrEqual(700);
  await expect(material).toContainText('No files have been added yet.');
  await expect(material.getByRole('tab')).toHaveCount(0);
  await expect(material.getByRole('button', { name: /Add files|Add folder|Add existing/ })).toHaveCount(0);
  await material.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByLabel('Upload instruction files', { exact: true }).setInputFiles({ name: file.filename, mimeType: 'text/plain', buffer: Buffer.from('CONTROLLED COLLECTION FILE ONLY') });
  await collectionSection.getByRole('button', { name: `Manage ${collection.name}`, exact: true }).click();
  await page.getByRole('menuitem', { name: 'Files and results', exact: true }).click();
  await expect(material.getByRole('region', { name: 'Collection files' })).toContainText(file.filename);
  await expect(material).toContainText('Version 1');
  await page.screenshot({ path: testInfo.outputPath('collection-material.png') });
  await material.getByRole('button', { name: file.filename, exact: true }).click();
  const source = page.getByRole('dialog', { name: `Document preview: ${file.filename}`, exact: true });
  await expect(source).toContainText('CONTROLLED COLLECTION FILE ONLY');
  await source.getByRole('button', { name: 'Close document preview' }).click();
  await collectionSection.getByRole('button', { name: `Manage ${collection.name}`, exact: true }).click();
  await page.getByRole('menuitem', { name: 'Files and results', exact: true }).click();
  await expect(material.getByText('Controlled comparison')).toBeVisible();
  await material.getByRole('button', { name: 'Open Controlled comparison', exact: true }).click();
  await expect(page).toHaveURL(/\/tabular\/controlled-table\?/);
  await expect(page.getByRole('table', { name: 'Controlled comparison', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Expand sidebar', exact: true })).toBeVisible();
  const tableTitleBox = (await page.locator('[data-workspace-screen="tabular"]').getByText('Controlled comparison', { exact: true }).first().boundingBox())!;
  const tableToggleBox = (await page.getByRole('button', { name: 'Expand sidebar', exact: true }).boundingBox())!;
  expect(Math.abs(tableTitleBox.y + tableTitleBox.height / 2 - tableToggleBox.y - tableToggleBox.height / 2)).toBeLessThan(0.5);
  await page.getByRole('button', { name: 'Expand sidebar', exact: true }).click();
  await expect(page.locator('[data-workspace-sidebar]')).toHaveCSS('width', '280px');
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click();
  await expect(page.locator('[data-workspace-sidebar]')).toHaveCSS('width', '0px');
  await page.goto(`/collections/${collection.id}`);

  conversationSaved = true;
  await page.goto(`/collections/${collection.id}?conversation=${conversation.conversation_id}`);
  await expect(page.getByText('CONTROLLED COLLECTION ANSWER.')).toBeVisible();
  await expect(page.getByRole('banner')).toContainText(collection.name);
  await page.reload();
  await expect(page.getByText('CONTROLLED COLLECTION ANSWER.')).toBeVisible();
  await expect(collectionSection.getByRole('button', { name: conversation.title, exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'New instruction', exact: true }).click();
  const recents = page.getByRole('region', { name: 'Recents', exact: true });
  await recents.getByRole('button', { name: conversation.title, exact: true }).click();
  await expect(page).toHaveURL(`/collections/${collection.id}?conversation=${conversation.conversation_id}`);
  await page.goto('/collections');
  await expect(page).toHaveURL('/home');
  expect(unexpected).toEqual([]);
  expect(writes.map(item => item.path)).toEqual(['/api/backend/v1/collections', '/api/backend/v1/collections', '/api/backend/v1/collections/selection', '/api/backend/v1/vault/upload']);
  expect(writes[2]?.body).toEqual({ workspace_id: workspaceId, collection_id: collection.id });
});

test('controlled access loss: a Collection link withholds its Assistant and material', async ({ page, baseURL }) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend on port 3002.');
  const unexpected: string[] = [];
  await page.route('**/api/backend/**', route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/v1/collections/selection')) return route.fulfill({ json: { collection_id: null, source: 'none' } });
    if (!['GET', 'HEAD'].includes(request.method())) { unexpected.push(`${request.method()} ${path}`); return route.abort(); }
    if (path.endsWith('/v1/collections/controlled-inaccessible')) return route.fulfill({ status: 403, json: { detail: 'Controlled access denial' } });
    if (path.endsWith('/v1/conversations')) return route.fulfill({ json: [{ conversation_id: 'unrelated', collection_id: 'other', title: 'UNRELATED FIXTURE', message_count: 2,
      created_at: '2026-09-27T00:00:00Z', updated_at: '2026-09-27T00:00:00Z' }] });
    return route.continue();
  });
  await page.goto('/collections/controlled-inaccessible?conversation=unrelated');
  await expect(page.getByText('Collection unavailable', { exact: true })).toBeVisible();
  await expect(page.locator('[data-workspace-screen="session"]').getByText('UNRELATED FIXTURE', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Files and results', exact: true })).toHaveCount(0);
  await expect(page.getByPlaceholder('Continue conversation...')).toHaveCount(0);
  expect(unexpected).toEqual([]);
});

test('controlled mobile layout: a Collection folder exposes its nested conversations', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend on port 3002.');
  await page.setViewportSize({ width: 390, height: 844 });
  const workspaceId = '2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc';
  const collection = { id: 'controlled-mobile', name: 'CONTROLLED MOBILE COLLECTION', workspace_id: workspaceId, deal_id: null };
  const conversation = { conversation_id: 'controlled-mobile-conversation', collection_id: collection.id, title: 'Nested mobile instruction', message_count: 2,
    created_at: '2026-09-27T00:00:00Z', updated_at: '2026-09-27T00:00:00Z' };
  await page.route('**/api/backend/**', route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/v1/collections/selection')) return route.fulfill({ json: { collection_id: request.method() === 'PUT' ? collection.id : null, source: 'last_selected' } });
    if (!['GET', 'HEAD'].includes(request.method())) return route.abort();
    if (path.endsWith('/v1/collections')) return route.fulfill({ json: [collection] });
    if (path.endsWith(`/v1/collections/${collection.id}`)) return route.fulfill({ json: collection });
    if (path.endsWith('/v1/conversations')) return route.fulfill({ json: [conversation] });
    if (path.endsWith(`/v1/conversations/${conversation.conversation_id}/artifacts`)) return route.fulfill({ json: [] });
    if (path.endsWith(`/v1/conversations/${conversation.conversation_id}`)) return route.fulfill({ json: {
      ...conversation, total_messages: 2, pending_user_action: null, messages: [
        { message_id: 'mobile-user', role: 'user', content: 'Review the file.', created_at: '2026-09-27T00:00:00Z' },
        { message_id: 'mobile-answer', role: 'assistant', content: 'CONTROLLED MOBILE ANSWER.', created_at: '2026-09-27T00:00:01Z' },
      ],
    } });
    return route.continue();
  });
  await page.goto('/home');
  await page.getByRole('button', { name: 'Expand sidebar', exact: true }).click();
  const section = page.getByRole('region', { name: 'Collections', exact: true });
  await expect(section.getByText('Collections', { exact: true })).toBeVisible();
  await section.getByRole('button', { name: collection.name, exact: true }).click();
  await expect(page).toHaveURL(`/collections/${collection.id}`);
  await page.getByRole('button', { name: 'Expand sidebar', exact: true }).click();
  await expect(section.getByRole('button', { name: collection.name, exact: true })).toHaveAttribute('aria-expanded', 'true');
  await expect(section.getByRole('button', { name: conversation.title, exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('mobile-folder.png') });
  await section.getByRole('button', { name: conversation.title, exact: true }).click();
  await expect(page).toHaveURL(`/collections/${collection.id}?conversation=${conversation.conversation_id}`);
  await expect(page.getByText('CONTROLLED MOBILE ANSWER.')).toBeVisible();
});
