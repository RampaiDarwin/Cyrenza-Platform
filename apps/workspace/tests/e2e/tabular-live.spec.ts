import { expect, test } from '@playwright/test';

test('live table refresh, reconnect, selection continuity and revocation', async ({ page, request }) => {
  // Controlled browser responses only: no demo user, table or conversation is
  // written to the development database. PostgreSQL delivery is tested in BE.
  const contexts = await request.get('/api/backend/v1/workspaces');
  expect(contexts.ok()).toBeTruthy();
  const workspaceId = (await contexts.json())[0].workspace_id;
  const failures: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  const tableId = 'browser-live-table';
  let value = '8.2%';
  let gridReads = 0;
  let conversationReads = 0;
  await page.addInitScript(() => {
    const actualFetch = window.fetch.bind(window);
    let stream: ReadableStreamDefaultController<Uint8Array> | undefined;
    let sequence = 0;
    const control = {
      opened: 0, closed: 0,
      emit(event: string, data: unknown) {
        stream?.enqueue(new TextEncoder().encode(`event: ${event}\nid: ${control.opened}:${++sequence}\ndata: ${JSON.stringify(data)}\n\n`));
      },
      disconnect() { stream?.close(); stream = undefined; },
    };
    Object.assign(window, { __tabularWire: control });
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (!url.endsWith('/tabular/browser-live-table/updates')) return actualFetch(input, init);
      control.opened++;
      let own: ReadableStreamDefaultController<Uint8Array>;
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          own = stream = controller;
          control.emit('tabular_changed', { tabular_id: 'browser-live-table' });
          init?.signal?.addEventListener('abort', () => {
            control.closed++;
            try { own.close(); } catch { /* reader cancellation already closed it */ }
            if (stream === own) stream = undefined;
          }, { once: true });
        },
        cancel() { if (stream === own) stream = undefined; },
      });
      return Promise.resolve(new Response(body, { headers: { 'content-type': 'text/event-stream' } }));
    };
  });
  const table = { id: tableId, workspace_id: workspaceId, title: 'Controlled lender comparison',
    row_subject_type: 'loan_proposal', subject_label: 'Loan proposal', deal_id: null,
    version: 1, status: 'running', updated_at: '2026-09-21T06:00:00Z' };
  await page.route('**/api/backend/v1/tabular/browser-live-table**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.includes('/grid')) {
      gridReads++;
      return route.fulfill({ json: {
        tabular: table, columns: [{ id: 'yield', label: 'Debt yield', data_type: 'percent', format_config: {} }],
        rows: [{ id: 'lender', label: 'Controlled lender' }],
        cells: [{ id: 'yield-cell', row_id: 'lender', column_id: 'yield', value: 0.082, display_value: value,
          result_kind: 'calculation', execution_status: 'completed', revision_number: 1, sources: [],
          basis: 'Recorded source-connected calculation.' }], total_rows: 1, offset: 0, limit: 100,
      } });
    }
    return route.fulfill({ json: table });
  });
  await page.route('**/api/backend/v1/conversations?**', async (route) => {
    if (route.request().url().includes('tabular_id=')) conversationReads++;
    return route.fulfill({ json: [{ conversation_id: 'browser-live-conversation', title: 'Controlled discussion',
      tabular_id: tableId, deal_id: null, message_count: 1, created_at: '2026-09-21T06:00:00Z', updated_at: '2026-09-21T06:00:00Z' }] });
  });
  await page.route('**/api/backend/v1/conversations/browser-live-conversation**', async (route) => {
    if (route.request().url().endsWith('/artifacts')) return route.fulfill({ json: [] });
    return route.fulfill({ json: { conversation_id: 'browser-live-conversation', tabular_id: tableId,
      messages: [{ message_id: 'browser-answer', role: 'assistant', content: 'The established comparison remains in this conversation.', results: [], created_at: '2026-09-21T06:00:00Z' }],
      total_messages: 1, pending_user_action: null } });
  });
  await page.goto('/tabular/' + tableId);
  await expect(page.getByRole('button', { name: '8.2%', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '8.2%', exact: true }).click();
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  await expect(page.getByRole('complementary', { name: 'Cyrenza assistant' }).getByText('The established comparison remains in this conversation.')).toBeVisible();
  const conversationsBefore = conversationReads;
  value = '8.8%';
  await page.evaluate(() => (window as unknown as { __tabularWire: { emit: (kind: string, data: unknown) => void } }).__tabularWire.emit('tabular_changed', { tabular_id: 'browser-live-table' }));
  await expect(page.getByRole('button', { name: '8.8%', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '8.8%', exact: true })).toHaveAttribute('aria-pressed', 'true');
  // Opening the Assistant dismisses the compact inspector, while the cell
  // stays selected. Reopen it to inspect the newly committed value's basis.
  await page.getByRole('button', { name: '8.8%', exact: true }).click();
  await expect(page.getByText('Recorded source-connected calculation.')).toBeVisible();
  expect(conversationReads).toBe(conversationsBefore);

  // More than both former polling intervals: an idle live connection does not
  // continually reread the grid, even though the table status is "running".
  await page.waitForTimeout(150);
  const reads = gridReads;
  await page.waitForTimeout(3500);
  expect(gridReads).toBe(reads);
  value = '9.1%';
  await page.evaluate(() => (window as unknown as { __tabularWire: { disconnect: () => void } }).__tabularWire.disconnect());
  await expect(page.getByRole('button', { name: '9.1%', exact: true })).toBeVisible();
  expect(conversationReads).toBe(conversationsBefore);
  await page.evaluate(() => (window as unknown as { __tabularWire: { emit: (kind: string, data: unknown) => void } }).__tabularWire.emit('stream_error', {
    error_code: 'ACCESS_REVOKED', error_message: 'Unavailable', recoverable: false,
  }));
  await expect(page.getByText('Tabular unavailable', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '9.1%', exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Assistant activity')).toHaveCount(0);
  expect(failures).toEqual([]);
});
