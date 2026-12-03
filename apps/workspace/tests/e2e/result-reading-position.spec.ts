import { expect, test } from '@playwright/test';

test('controlled result navigation preserves draft, reading position and selected table cell', async ({ page, request, baseURL }) => {
  test.skip(new URL(baseURL!).port !== '3003', 'Use the isolated release frontend.');
  const accounts = await (await request.get('/api/backend/v1/workspaces')).json();
  const workspace = accounts[0].workspace_id;
  expect(workspace).toBe('647f944e-4ad4-4c9b-8992-252ed15a2987');
  const conversation = 'reading-position-fixture';
  const table = 'reading-table-fixture';
  const messages = Array.from({ length: 16 }, (_, index) => ({
    message_id: `reading-${index}`, role: index % 2 ? 'user' : 'assistant', created_at: '2026-10-14T08:00:00Z',
    content: index === 0 ? 'CONTROLLED: Saved comparison.' : Array(8).fill(`CONTROLLED reading paragraph ${index}.`).join('\n\n'),
    results: index === 0 ? [{ result_id: table, kind: 'presentation', presentation: { kind: 'table', title: 'Reading comparison', reference: { kind: 'tabular', id: table, title: 'Reading comparison' } } }] : [],
  }));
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
    const path = new URL(route.request().url()).pathname;
    if (!['GET', 'HEAD'].includes(route.request().method())) throw new Error('Reading fixture must not write work.');
    if (path.endsWith('/collections/selection')) return route.fulfill({ json: { collection_id: null, source: 'explicit_none' } });
    if (path.endsWith('/collections') || path.endsWith('/conversations') || path.endsWith(`/conversations/${conversation}/artifacts`)) return route.fulfill({ json: [] });
    if (path.endsWith(`/conversations/${conversation}`)) return route.fulfill({ json: { conversation_id: conversation, collection_id: null, tabular_id: table, total_messages: messages.length, pending_user_action: null, messages } });
    const summary = { id: table, workspace_id: workspace, title: 'Reading comparison', subject_label: 'Proposal', row_subject_type: 'proposal', status: 'completed' };
    if (path.endsWith(`/tabular/${table}`)) return route.fulfill({ json: summary });
    if (path.endsWith(`/tabular/${table}/grid`)) return route.fulfill({ json: { tabular: summary, total_rows: 1, offset: 0, limit: 100,
      columns: [{ id: 'cost', label: 'Cost', data_type: 'number' }], rows: [{ id: 'proposal', label: 'Controlled proposal' }],
      cells: [{ id: 'selected-cost', row_id: 'proposal', column_id: 'cost', value: 120, execution_status: 'completed', is_stale: false, result_kind: 'value', sources: [] }] } });
    return route.continue();
  });
  await page.goto(`/home?conversation=${conversation}`);
  const rail = page.locator('[data-workspace-screen="session"]');
  await rail.getByPlaceholder('Continue conversation...').fill('CONTROLLED unsent follow-up');
  const scroll = rail.locator('[data-conversation-scroll]');
  await expect(rail.getByRole('button', { name: 'Open table', exact: true })).toBeAttached();
  await scroll.evaluate((element) => {
    element.dispatchEvent(new WheelEvent('wheel', { deltaY: -120, bubbles: true }));
    element.scrollTop = 20;
  });
  const before = await scroll.evaluate((element) => element.scrollTop);
  await rail.getByRole('button', { name: 'Open table', exact: true }).click();
  const grid = page.getByRole('table', { name: 'Reading comparison' });
  await grid.getByRole('button', { name: '120', exact: true }).click();
  await expect(grid.getByRole('button', { name: '120', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Back to conversation', exact: true }).click();
  await expect(rail.getByPlaceholder('Continue conversation...')).toHaveValue('CONTROLLED unsent follow-up');
  await expect.poll(async () => Math.abs(await scroll.evaluate((element) => element.scrollTop) - before)).toBeLessThan(2);
  await rail.getByRole('button', { name: 'Open table', exact: true }).click();
  await expect(grid.getByRole('button', { name: '120', exact: true })).toHaveAttribute('aria-pressed', 'true');
});
