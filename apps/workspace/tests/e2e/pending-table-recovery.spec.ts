import { expect, test } from '@playwright/test';

test('controlled pending new-table recovery keeps its stream through reload and never resubmits', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3003', 'Use the isolated release frontend.');
  const workspace = '647f944e-4ad4-4c9b-8992-252ed15a2987';
  const conversation = 'controlled-pending-conversation';
  const stream = 'controlled-pending-stream';
  const table = 'controlled-pending-table';
  let completed = false;
  let reads = 0;
  const writes: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const result = { result_id: table, kind: 'presentation', presentation: { kind: 'table', title: 'Recovered comparison', reference: { kind: 'tabular', id: table, title: 'Recovered comparison' } } };
  await page.addInitScript(({ workspace, conversation, stream }) => {
    if (!sessionStorage.getItem('controlled-recovery-started')) {
      sessionStorage.setItem('controlled-recovery-started', 'true');
      localStorage.setItem('cyrenza_active_streams', JSON.stringify({ [workspace]: { workspace_id: workspace, stream_id: stream,
        conversation_id: conversation, message_id: 'controlled-pending-answer', started_at: new Date().toISOString(), user_message: 'CONTROLLED: Compare supplied proposals.' } }));
    }
    const native = window.fetch.bind(window);
    Object.assign(window, { __controlledResumes: 0 });
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (!url.endsWith(`/chat/completions/${stream}/resume`)) return native(input, init);
      (window as unknown as { __controlledResumes: number }).__controlledResumes++;
      return Promise.resolve(new Response(new ReadableStream<Uint8Array>({ start(controller) {
        // The reader is attached while the existing worker remains pending.
        controller.enqueue(new TextEncoder().encode('event: ping\ndata: {"sequence":1}\n\n'));
        init?.signal?.addEventListener('abort', () => { try { controller.close(); } catch { /* reader detached */ } });
      } }), { headers: { 'Content-Type': 'text/event-stream' } }));
    };
  }, { workspace, conversation, stream });
  await page.route('**/api/backend/**', (route) => {
    const request = route.request(); const path = new URL(request.url()).pathname;
    if (!['GET', 'HEAD'].includes(request.method())) { writes.push(`${request.method()} ${path}`); return route.abort(); }
    if (path.endsWith('/collections/selection')) return route.fulfill({ json: { collection_id: null, source: 'explicit_none' } });
    if (path.endsWith('/collections')) return route.fulfill({ json: [] });
    if (path.endsWith('/conversations')) return route.fulfill({ json: [{ conversation_id: conversation, title: 'CONTROLLED pending recovery', message_count: completed ? 2 : 1 }] });
    if (path.endsWith(`/conversations/${conversation}/artifacts`)) return route.fulfill({ json: [] });
    if (path.endsWith(`/conversations/${conversation}`)) return route.fulfill({ json: { conversation_id: conversation, collection_id: null, tabular_id: completed ? table : null, total_messages: completed ? 2 : 1, pending_user_action: null, messages: [
      { message_id: 'controlled-pending-user', role: 'user', content: 'CONTROLLED: Compare supplied proposals.', created_at: '2026-10-14T08:00:00Z' },
      ...(completed ? [{ message_id: 'controlled-pending-answer', role: 'assistant', content: 'CONTROLLED: The saved comparison is available.', results: [result], created_at: '2026-10-14T08:01:00Z', metadata: { stop_reason: 'end_turn', duration_ms: 60000 } }] : []),
    ] } });
    if (path.endsWith(`/chat/completions/${stream}/state`)) {
      reads++;
      return route.fulfill({ json: { stream_id: stream, conversation_id: conversation, message_id: 'controlled-pending-answer', status: completed ? 'completed' : 'streaming',
        content: completed ? 'CONTROLLED: The saved comparison is available.' : '', results: completed ? [result] : [],
        started_at: '2026-10-14T08:00:00Z', updated_at: '2026-10-14T08:01:00Z', final_committed_at: completed ? '2026-10-14T08:01:00Z' : null } });
    }
    return route.continue();
  });
  await page.goto(`/home?conversation=${conversation}`);
  const rail = page.locator('[data-workspace-screen="session"]');
  await expect(rail.getByText('Thinking', { exact: true })).toBeVisible();
  await expect(rail.getByRole('button', { name: 'Stop generating', exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __controlledResumes: number }).__controlledResumes)).toBe(1);
  const pendingReads = reads;
  await expect.poll(() => reads, { timeout: 10000 }).toBeGreaterThan(pendingReads);
  await expect(rail.getByText('Thinking', { exact: true })).toBeVisible();
  await expect(rail.getByText(/Stopped|Worked for/)).toHaveCount(0);
  await page.reload();
  await expect(rail.getByText('Thinking', { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __controlledResumes: number }).__controlledResumes)).toBe(1);
  completed = true;
  await expect(rail).toContainText('CONTROLLED: The saved comparison is available.', { timeout: 15000 });
  await expect(rail.getByRole('button', { name: 'Open table', exact: true })).toBeVisible();
  await expect(rail.getByRole('button', { name: 'Stop generating', exact: true })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('cyrenza_active_streams'))).toBeNull();
  await page.screenshot({ path: testInfo.outputPath('recovered-pending-turn.png') });
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
});
