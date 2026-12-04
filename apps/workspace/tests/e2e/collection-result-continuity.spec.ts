import { expect, test } from '@playwright/test';

test('controlled continuity: a fresh Collection instruction returns the original table/document and retains currentness on reload', async ({ page, baseURL }) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
  const workspaceId = '2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc';
  const collectionId = 'controlled-continuity';
  const conversationId = 'controlled-fresh-continuity';
  const tableId = 'controlled-original-table';
  const documentId = 'controlled-original-document';
  const document = { artifact_id: documentId, title: 'Earlier saved note', format: 'txt', filename: 'Earlier saved note.txt',
    download_url: `/v1/artifacts/${documentId}/download`, actions: [] };
  const presentation = { kind: 'table', title: 'Earlier comparison', reference: { kind: 'tabular', id: tableId, title: 'Earlier comparison' } };
  const results = [
    { result_id: documentId, kind: 'document', document },
    { result_id: tableId, kind: 'presentation', presentation },
  ];
  let denied = false;
  let viewReads = 0;
  let sends = 0;
  const requestedArtifactIds: string[] = [];
  await page.addInitScript((id) => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (!url.endsWith(`/tabular/${id}/updates`)) return originalFetch(input, init);
      return Promise.resolve(new Response(new ReadableStream<Uint8Array>({ start(controller) {
        controller.enqueue(new TextEncoder().encode(`event: tabular_changed\nid: controlled:1\ndata: {"tabular_id":"${id}"}\n\n`));
        init?.signal?.addEventListener('abort', () => { try { controller.close(); } catch { /* already closed */ } }, { once: true });
      } }), { headers: { 'Content-Type': 'text/event-stream' } }));
    };
  }, tableId);
  await page.route('**/api/backend/**', route => {
    const request = route.request(); const path = new URL(request.url()).pathname;
    if (path.endsWith('/v1/collections/selection')) return route.fulfill({ json: { collection_id: collectionId, source: 'last_selected' } });
    if (path.endsWith('/v1/collections')) return route.fulfill({ json: [{ id: collectionId, name: 'CONTROLLED CONTINUITY COLLECTION', workspace_id: workspaceId, deal_id: null, archived_at: null }] });
    if (path.endsWith(`/v1/collections/${collectionId}`)) return route.fulfill({ json: { id: collectionId, name: 'CONTROLLED CONTINUITY COLLECTION', workspace_id: workspaceId, deal_id: null, archived_at: null } });
    if (path.endsWith('/v1/conversations')) return route.fulfill({ json: [] });
    if (path.endsWith(`/v1/conversations/${conversationId}/artifacts`)) return route.fulfill({ json: [] });
    if (path.endsWith(`/v1/conversations/${conversationId}`)) return route.fulfill({ json: { conversation_id: conversationId, collection_id: collectionId,
      tabular_id: tableId, title: 'Return earlier saved work', total_messages: 2, pending_user_action: null, messages: [
        { message_id: 'controlled-continuity-user', role: 'user', content: 'Return the earlier comparison and note.', created_at: '2026-09-28T00:00:00Z' },
        { message_id: 'controlled-continuity-answer', role: 'assistant', content: 'Here are the earlier saved results. The document is out of date.', results, created_at: '2026-09-28T00:00:01Z' },
      ] } });
    if (path.startsWith('/api/backend/v1/artifacts/')) {
      const id = path.split('/')[5]; requestedArtifactIds.push(id);
      expect(id).toBe(documentId);
      if (path.endsWith('/preview')) return route.fulfill({ json: { artifact_id: documentId, has_preview: false } });
      if (denied) return route.fulfill({ status: 404, json: { detail: 'Controlled source revocation' } });
      if (path.endsWith('/view')) { viewReads++; return route.fulfill({ contentType: 'text/plain', body: 'CONTROLLED PRESERVED DOCUMENT VERSION 3.' }); }
      return route.fulfill({ json: { ...document, version: 3, metadata: { is_stale: true, version: 3 } } });
    }
    if (path.endsWith(`/v1/tabular/${tableId}/grid`)) return route.fulfill({ json: {
      tabular: { id: tableId, workspace_id: workspaceId, title: 'Earlier comparison', subject_label: 'Proposal', row_subject_type: 'proposal', status: 'completed', version: 4 },
      columns: [{ id: 'cost', label: 'Cost', data_type: 'currency', format_config: { currency: 'USD' } }], rows: [{ id: 'proposal', label: 'Controlled proposal' }],
      cells: [{ id: 'cost-cell', row_id: 'proposal', column_id: 'cost', value: 100, is_stale: true, result_kind: 'fact', execution_status: 'completed', revision_number: 4, sources: [] }],
      total_rows: 1, offset: 0, limit: 100,
    } });
    if (path.endsWith(`/v1/tabular/${tableId}`)) return route.fulfill({ json: { id: tableId, workspace_id: workspaceId, title: 'Earlier comparison', subject_label: 'Proposal', row_subject_type: 'proposal', status: 'completed', version: 4 } });
    if (path.endsWith('/v1/chat/completions') && request.method() === 'POST') {
      sends++;
      const body = request.postDataJSON();
      expect(body.collection_id).toBe(collectionId);
      expect(body.conversation_id).toBeUndefined();
      expect(body.vault_file_ids).toBeUndefined();
      expect(body.inline_files).toBeUndefined();
      const frame = (name: string, data: object, id: number) => `event: ${name}\nid: ${id}\ndata: ${JSON.stringify({ stream_id: 'controlled-continuity-stream', ...data })}\n\n`;
      return route.fulfill({ contentType: 'text/event-stream', body:
        frame('message_start', { message: { id: 'controlled-continuity-answer', role: 'assistant', conversation_id: conversationId } }, 1)
        + frame('result', results[0], 2) + frame('result', results[1], 3)
        + frame('text_delta', { text: 'Here are the earlier saved results. The document is out of date.' }, 4)
        + frame('message_stop', { stop_reason: 'end_turn' }, 5) });
    }
    if (!['GET', 'HEAD'].includes(request.method())) throw new Error(`Unintercepted write ${request.method()} ${path}`);
    return route.continue();
  });
  await page.goto('/home');
  await page.getByPlaceholder('Give Cyrenza an instruction…').fill('Return the earlier comparison and note.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(page.locator('[data-workspace-screen="session"]').getByText('Earlier saved note', { exact: true })).toBeVisible();
  const liveViewer = page.getByRole('dialog', { name: 'Document preview: Earlier saved note' });
  await expect(liveViewer.getByRole('status')).toContainText('Out of date.');
  await expect(liveViewer).toContainText('CONTROLLED PRESERVED DOCUMENT VERSION 3.');
  await liveViewer.getByRole('button', { name: 'Close document preview' }).click();
  await expect(page.getByRole('button', { name: 'Open table', exact: true })).toBeVisible();
  await page.locator('[data-workspace-screen="session"]').getByTitle('Full view', { exact: true }).click();
  const viewer = page.getByRole('dialog');
  await expect(viewer).toContainText('CONTROLLED PRESERVED DOCUMENT VERSION 3.');
  await expect(viewer.getByRole('status')).toContainText('Out of date.');
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.locator('[data-workspace-screen="session"]').getByText('Earlier saved note', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Open table', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/tabular/${tableId}\\?`));
  expect(new URL(page.url()).searchParams.get('conversation')).toBe(conversationId);
  expect(new URL(page.url()).searchParams.get('collection')).toBe(collectionId);
  await expect(page.getByRole('table', { name: 'Earlier comparison', exact: true })).toBeVisible();
  await expect(page.getByRole('table', { name: 'Earlier comparison', exact: true })).toContainText('Out of date');
  await page.getByRole('button', { name: 'Back to conversation', exact: true }).click();
  await expect(page).toHaveURL(`/home?conversation=${conversationId}`);
  denied = true;
  const before = viewReads;
  await page.locator('[data-workspace-screen="session"]').getByTitle('Full view', { exact: true }).click();
  await expect(viewer).toContainText('This document is no longer available to you.');
  await expect(viewer.getByRole('button', { name: 'Download', exact: true })).toHaveCount(0);
  expect(viewReads).toBe(before);
  expect(requestedArtifactIds.every((id) => id === documentId)).toBe(true);
  expect(sends).toBe(1);
});
