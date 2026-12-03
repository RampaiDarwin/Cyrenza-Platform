import { expect, test } from '@playwright/test';

// All work and effects are controlled browser fixtures. Nothing is written to
// the isolated demo database and no model quality is inferred from this test.
test('controlled revision: rejected admission, same table, preserved documents and revoked inspection', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use the isolated demo frontend.');
  const workspace = '2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc';
  const collection = 'controlled-revision';
  const conversation = 'controlled-revision-conversation';
  const table = 'controlled-revision-table';
  let turn = 0;
  let revision = 1;
  let revoked = false;
  const documents = ['controlled-original-note', 'controlled-revised-note'];
  const downloadIds: string[] = [];
  const messages: object[] = [
    { message_id: 'original-user', role: 'user', content: 'CONTROLLED: Compare the lender proposals.', created_at: '2026-10-03T08:00:00Z' },
    { message_id: 'original-answer', role: 'assistant', content: 'The original comparison and recommendation are saved.', created_at: '2026-10-03T08:00:01Z', results: [] },
  ];
  const documentResult = (index: number) => ({ result_id: documents[index], kind: 'document', document: {
    artifact_id: documents[index], title: index === 0 ? 'Original recommendation' : 'Revised recommendation', format: 'txt',
    download_url: `/v1/artifacts/${documents[index]}/download`, actions: [],
  } });
  const tableResult = { result_id: table, kind: 'presentation', presentation: { kind: 'table', title: 'Controlled lender comparison',
    reference: { kind: 'tabular', id: table, title: 'Controlled lender comparison' } } };
  Object.assign(messages[1], { results: [documentResult(0), tableResult] });
  await page.addInitScript((id) => {
    const original = window.fetch.bind(window);
    let active: ReadableStreamDefaultController<Uint8Array> | undefined;
    Object.assign(window, { __revisionSignal: (revoke: boolean) => active?.enqueue(new TextEncoder().encode(revoke
      ? 'event: stream_error\ndata: {"error_code":"ACCESS_REVOKED","error_message":"Controlled access loss","recoverable":false,"partial_content":false}\n\n'
      : `event: tabular_changed\ndata: {"tabular_id":"${id}"}\n\n`)) });
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (!url.endsWith(`/tabular/${id}/updates`)) return original(input, init);
      return Promise.resolve(new Response(new ReadableStream<Uint8Array>({ start(controller) {
        active = controller;
        controller.enqueue(new TextEncoder().encode(`event: tabular_changed\ndata: {"tabular_id":"${id}"}\n\n`));
        init?.signal?.addEventListener('abort', () => { if (active === controller) active = undefined; try { controller.close(); } catch { /* closed */ } });
      } }), { headers: { 'Content-Type': 'text/event-stream' } }));
    };
  }, table);
  await page.route('**/api/backend/**', async (route) => {
    const request = route.request(); const url = new URL(request.url()); const path = url.pathname;
    const denied = () => route.fulfill({ status: 403, json: { detail: 'Controlled access loss' } });
    if (path.endsWith('/collections/selection')) return route.fulfill({ json: { collection_id: collection, source: 'last_selected' } });
    if (path.endsWith('/collections')) return route.fulfill({ json: [{ id: collection, name: 'CONTROLLED REVISION FIXTURE', workspace_id: workspace, deal_id: null }] });
    if (path.endsWith(`/collections/${collection}`)) return route.fulfill({ json: { id: collection, name: 'CONTROLLED REVISION FIXTURE', workspace_id: workspace, deal_id: null } });
    if (path.endsWith('/conversations')) return route.fulfill({ json: [{ conversation_id: conversation, collection_id: collection, title: 'Controlled revision', message_count: messages.length, tabular_id: table }] });
    if (path.endsWith(`/conversations/${conversation}/artifacts`)) return route.fulfill({ json: [] });
    if (path.endsWith(`/conversations/${conversation}`)) return revoked ? denied() : route.fulfill({ json: {
      conversation_id: conversation, collection_id: collection, tabular_id: table, title: 'Controlled revision', total_messages: messages.length, pending_user_action: null, messages,
    } });
    if (path.includes('/artifacts/')) {
      const id = path.split('/artifacts/')[1].split('/')[0];
      expect(documents).toContain(id);
      if (revoked) return denied();
      if (path.endsWith('/preview')) return route.fulfill({ json: { artifact_id: id, has_preview: false } });
      if (path.endsWith('/view') || path.endsWith('/download')) {
        if (path.endsWith('/download')) downloadIds.push(id);
        return route.fulfill({ contentType: 'text/plain', body: id === documents[0] ? 'CONTROLLED ORIGINAL DOCUMENT: cost 100.' : 'CONTROLLED REVISED DOCUMENT: cost 120.' });
      }
      return route.fulfill({ json: { artifact_id: id, title: id === documents[0] ? 'Original recommendation' : 'Revised recommendation', format: 'txt', version: 1,
        metadata: { is_stale: id === documents[0] && revision === 2 } } });
    }
    if (path.includes('/vault/files/controlled-source')) {
      if (revoked) return denied();
      const old = path.includes('controlled-source-v1');
      if (path.endsWith('/download')) return route.fulfill({ contentType: 'text/plain', body: old ? 'CONTROLLED EVIDENCE\nRecorded cost: 100.' : 'CONTROLLED EVIDENCE\nRecorded cost: 120.' });
      return route.fulfill({ json: { file_id: old ? 'controlled-source-v1' : 'controlled-source-v2', filename: 'Proposal.txt', mime_type: 'text/plain', version: old ? 1 : 2, is_latest: !old } });
    }
    const summary = { id: table, workspace_id: workspace, title: 'Controlled lender comparison', row_subject_type: 'proposal', subject_label: 'Proposal', status: 'completed', version: revision };
    if (path.endsWith(`/tabular/${table}`)) return revoked ? denied() : route.fulfill({ json: summary });
    if (path.endsWith(`/tabular/${table}/grid`)) return revoked ? denied() : route.fulfill({ json: {
      tabular: summary, columns: [{ id: 'cost', key: 'cost', label: 'Recorded cost', data_type: 'currency', format_config: { currency: 'USD' } }],
      rows: [{ id: 'stable-proposal', label: 'Controlled lender' }], total_rows: 1, offset: 0, limit: 100,
      cells: [{ id: 'stable-cell', row_id: 'stable-proposal', column_id: 'cost', value: revision === 1 ? 100 : 120, result_kind: 'value', execution_status: 'completed', is_stale: false, revision_number: revision,
        basis: 'Recorded in the supplied proposal.', sources: [{ id: 'source', label: 'Proposal', filename: 'Proposal.txt', vault_file_id: `controlled-source-v${revision}`, vault_file_version: revision, quoted_text: `Recorded cost: ${revision === 1 ? 100 : 120}.` }] }],
    } });
    if (path.endsWith('/chat/completions') && request.method() === 'POST') {
      const body = request.postDataJSON();
      expect(body.conversation_id).toBe(conversation);
      expect(body.collection_id).toBe(collection);
      expect(body.vault_file_ids).toBeUndefined();
      expect(body.inline_files).toBeUndefined();
      turn++;
      const text = turn === 1 ? 'The replacement source was rejected. The earlier evidence and comparison remain unchanged.' : 'The comparison is updated and a separate revised recommendation is saved.';
      const frame = (name: string, data: object) => `event: ${name}\ndata: ${JSON.stringify({ stream_id: `controlled-revision-${turn}`, ...data })}\n\n`;
      const results = turn === 1 ? [] : [tableResult, documentResult(1)];
      if (turn === 2) revision = 2;
      messages.push({ message_id: `user-${turn}`, role: 'user', content: body.message || body.content, created_at: '2026-10-03T08:01:00Z' },
        { message_id: `answer-${turn}`, role: 'assistant', content: text, results, created_at: '2026-10-03T08:01:01Z', metadata: { stop_reason: turn === 1 ? 'error' : 'end_turn', ...(turn === 1 ? { partial: true, error: 'Source revision rejected.' } : {}) } });
      return route.fulfill({ contentType: 'text/event-stream', body:
        frame('message_start', { message: { id: `answer-${turn}`, role: 'assistant', conversation_id: conversation } })
        + frame('text_delta', { text }) + results.map((result) => frame('result', result)).join('')
        + frame('message_stop', { stop_reason: turn === 1 ? 'error' : 'end_turn' }) });
    }
    if (!['GET', 'HEAD'].includes(request.method())) throw new Error(`Unexpected write: ${request.method()} ${path}`);
    return route.continue();
  });
  await page.goto(`/collections/${collection}?conversation=${conversation}`);
  const rail = page.locator('[data-workspace-screen="session"]');
  await rail.getByRole('button', { name: 'Original recommendation', exact: true }).click();
  const oldDocument = page.getByRole('dialog', { name: 'Document preview: Original recommendation' });
  await expect(oldDocument).toContainText('CONTROLLED ORIGINAL DOCUMENT: cost 100.');
  const input = page.getByPlaceholder('Continue conversation...');
  await input.fill('CONTROLLED: Use the replacement proposal.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(rail).toContainText('The replacement source was rejected.');
  await expect(rail.getByText('Stopped after', { exact: false })).toBeVisible();
  await expect(oldDocument).toContainText('CONTROLLED ORIGINAL DOCUMENT: cost 100.');
  await expect(rail.getByRole('button', { name: 'Revised recommendation', exact: true })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Workspace notifications alt+T' })).not.toContainText(/success|updated|saved/i);
  expect(revision).toBe(1);
  await oldDocument.getByRole('button', { name: 'Close document preview' }).click();
  await rail.getByRole('button', { name: 'Open table', exact: true }).click();
  const unchanged = page.getByRole('table', { name: 'Controlled lender comparison' });
  await expect(unchanged.getByRole('button', { name: 'USD 100.00', exact: true })).toBeVisible();
  await unchanged.getByRole('button', { name: 'USD 100.00', exact: true }).click();
  await page.getByRole('button', { name: 'Proposal.txt', exact: true }).click();
  const retainedSource = page.getByRole('dialog', { name: 'Document preview: Proposal.txt' });
  await expect(retainedSource.locator('mark')).toHaveText('Recorded cost: 100.');
  await retainedSource.getByRole('button', { name: 'Close document preview' }).click();
  await page.getByRole('button', { name: 'Back to conversation', exact: true }).click();
  await rail.getByRole('button', { name: 'Original recommendation', exact: true }).click();
  await input.fill('CONTROLLED: Use the corrected, admitted proposal.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(rail.getByRole('button', { name: 'Revised recommendation', exact: true })).toBeVisible();
  await expect(oldDocument).toBeVisible();
  await expect(oldDocument).toContainText('CONTROLLED ORIGINAL DOCUMENT: cost 100.');
  await oldDocument.getByRole('button', { name: 'Close document preview' }).click();
  await rail.getByRole('button', { name: 'Original recommendation', exact: true }).click();
  await expect(oldDocument.getByRole('status')).toContainText('Out of date');
  await expect(oldDocument).toContainText('CONTROLLED ORIGINAL DOCUMENT: cost 100.');
  await oldDocument.getByRole('button', { name: 'Download Original recommendation', exact: true }).click();
  await expect.poll(() => downloadIds.at(-1)).toBe(documents[0]);
  await oldDocument.getByRole('button', { name: 'Close document preview' }).click();
  await rail.getByRole('button', { name: 'Open table', exact: true }).last().click();
  const grid = page.getByRole('table', { name: 'Controlled lender comparison' });
  await expect(grid.getByRole('button', { name: 'USD 120.00', exact: true })).toBeVisible();
  expect(new URL(page.url()).pathname).toBe(`/tabular/${table}`);
  expect(new URL(page.url()).searchParams.get('conversation')).toBe(conversation);
  await grid.getByRole('button', { name: 'USD 120.00', exact: true }).click();
  await page.getByRole('button', { name: 'Proposal.txt', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Document preview: Proposal.txt' });
  await expect(source.locator('mark')).toHaveText('Recorded cost: 120.');
  await page.screenshot({ path: testInfo.outputPath('revised-table-exact-source.png') });
  await page.reload();
  await expect(grid.getByRole('button', { name: 'USD 120.00', exact: true })).toBeVisible();
  revoked = true;
  await page.evaluate(() => (window as unknown as { __revisionSignal: (revoke: boolean) => void }).__revisionSignal(true));
  await expect(page.getByText('Tabular unavailable')).toBeVisible();
  await expect(grid).toHaveCount(0);
  await page.reload();
  await expect(grid).toHaveCount(0);
  await expect(page.getByText('CONTROLLED ORIGINAL DOCUMENT: cost 100.')).toHaveCount(0);
  expect(turn).toBe(2);
});

test('controlled storage failure retains the table without inventing a saved document', async ({ page, baseURL }) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use the isolated demo frontend.');
  const workspace = '2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc';
  const conversation = 'controlled-storage-conversation';
  const table = 'controlled-storage-table';
  const result = { result_id: table, kind: 'presentation', presentation: { kind: 'table', title: 'Preserved comparison', reference: { kind: 'tabular', id: table, title: 'Preserved comparison' } } };
  const explanation = 'The comparison is available. The recommendation document could not be saved because storage is unavailable.';
  let sends = 0;
  await page.addInitScript((id) => {
    const original = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (!url.endsWith(`/tabular/${id}/updates`)) return original(input, init);
      return Promise.resolve(new Response(new ReadableStream<Uint8Array>({ start(controller) {
        controller.enqueue(new TextEncoder().encode(`event: tabular_changed\ndata: {"tabular_id":"${id}"}\n\n`));
        init?.signal?.addEventListener('abort', () => { try { controller.close(); } catch { /* closed */ } });
      } }), { headers: { 'Content-Type': 'text/event-stream' } }));
    };
  }, table);
  await page.route('**/api/backend/**', (route) => {
    const request = route.request(); const path = new URL(request.url()).pathname;
    if (path.endsWith('/collections/selection')) return route.fulfill({ json: { collection_id: null, source: 'explicit_none' } });
    if (path.endsWith('/collections') || path.endsWith('/conversations') || path.endsWith(`/conversations/${conversation}/artifacts`)) return route.fulfill({ json: [] });
    if (path.endsWith(`/conversations/${conversation}`)) return route.fulfill({ json: { conversation_id: conversation, tabular_id: table, total_messages: 1, pending_user_action: null,
      messages: [{ message_id: 'storage-answer', role: 'assistant', content: explanation, results: [result], created_at: '2026-10-03T08:00:00Z', metadata: { stop_reason: 'error', partial: true } }] } });
    const summary = { id: table, workspace_id: workspace, title: 'Preserved comparison', subject_label: 'Proposal', row_subject_type: 'proposal', status: 'completed' };
    if (path.endsWith(`/tabular/${table}`)) return route.fulfill({ json: summary });
    if (path.endsWith(`/tabular/${table}/grid`)) return route.fulfill({ json: { tabular: summary, columns: [{ id: 'rate', label: 'Rate', data_type: 'percentage' }],
      rows: [{ id: 'proposal', label: 'Controlled proposal' }], cells: [{ id: 'retained-rate', row_id: 'proposal', column_id: 'rate', value: 0.06, display_value: '6.00%', is_stale: false, result_kind: 'value', execution_status: 'completed', sources: [] }], total_rows: 1, offset: 0, limit: 100 } });
    if (path.endsWith('/chat/completions') && request.method() === 'POST') {
      sends++;
      const frame = (name: string, data: object) => `event: ${name}\ndata: ${JSON.stringify({ stream_id: 'controlled-storage-stream', ...data })}\n\n`;
      return route.fulfill({ contentType: 'text/event-stream', body: frame('message_start', { message: { id: 'storage-answer', role: 'assistant', conversation_id: conversation } })
        + frame('result', result) + frame('text_delta', { text: explanation }) + frame('message_stop', { stop_reason: 'error' }) });
    }
    if (!['GET', 'HEAD'].includes(request.method())) throw new Error('Unexpected fixture write');
    return route.continue();
  });
  await page.goto('/home');
  await page.getByPlaceholder('Give Cyrenza an instruction…').fill('CONTROLLED: Compare and save a recommendation.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  const rail = page.locator('[data-workspace-screen="session"]');
  await expect(rail).toContainText(explanation);
  await expect(rail.getByRole('button', { name: 'Full view', exact: true })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Workspace notifications alt+T' })).not.toContainText(/success|saved/i);
  await rail.getByRole('button', { name: 'Open table', exact: true }).click();
  await expect(page.getByRole('table', { name: 'Preserved comparison' }).getByRole('button', { name: '6.00%', exact: true })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Cyrenza assistant' })).toContainText(explanation);
  await page.reload();
  await expect(page.getByRole('table', { name: 'Preserved comparison' })).toBeVisible();
  expect(sends).toBe(1);
});
