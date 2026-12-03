import { test, expect, type Page } from '@playwright/test';

// CONTROLLED BROWSER FIXTURES ONLY. No Microsoft host/provider, model, account,
// evidence ingestion or database is involved. Every backend request is trapped.
const officeScript = String.raw`
(() => {
  const host = '__FIXTURE_HOST__';
  let itemId = 'fixture-message';
  let section = 'Selected fictional document section';
  let parentId = null;
  let values = [['Subject', 'Actual'], ['Fictional property', 125000]];
  const handlers = [];
  const worksheet = { id: 'fixture-sheet', name: 'Controlled fixture', load() {} };
  const context = { sync: async () => {}, workbook: {
    getSelectedRange: () => ({ worksheet, address: 'Controlled fixture!A1:B2', rowCount: 2, columnCount: 2, load() {},
      get values() { return values; }, set values(next) { values = next; handlers.forEach(fn => fn({})); },
      get formulas() { return values.map(row => row.map(() => '')); }
    }),
    onSelectionChanged: { add(fn) { handlers.push(fn); return { context, remove() {} }; } },
    worksheets: { onChanged: { add(fn) { handlers.push(fn); return { context, remove() {} }; } } }
  } };
  window.__nativeFixtureChange = () => { values[1][1] = 115000; itemId = 'fixture-other-message'; handlers.forEach(fn => fn({})); };
  window.Excel = { run: async (first, second) => (second || first)(context) };
  window.Word = { InsertLocation: { replace: 'replace' }, run: async action => action({ sync: async () => {}, document: {
    getSelection: () => ({ text: section, load() {}, parentContentControlOrNullObject: { isNullObject: parentId === null, id: parentId, load() {} }, insertContentControl: () => { parentId = 42; return { id: 42, load() {} }; } }),
    contentControls: { getById: id => ({ id, text: section, load() {}, getRange: () => ({ insertText: text => { section = text; } }) }) }
  } }) };
  window.Office = { onReady: async () => ({ host }), HostType: { Excel: 'Excel', Word: 'Word', Outlook: 'Outlook' },
    AsyncResultStatus: { Succeeded: 'succeeded' },
    CoercionType: { Text: 'text' }, EventType: { ItemChanged: 'ItemChanged', DocumentSelectionChanged: 'DocumentSelectionChanged' },
    context: { requirements: { isSetSupported: () => true },
      document: { getFilePropertiesAsync: callback => callback({ status: 'succeeded', value: { url: 'https://fixture.invalid/controlled-native.xlsx' } }), addHandlerAsync: (_event, fn, done) => { handlers.push(fn); done({ status: 'succeeded' }); }, removeHandlerAsync() {} },
      mailbox: { get item() { return { itemId, body: { getAsync: (_coercion, done) => done({ status: 'succeeded', value: 'Fictional current message body' }) } }; }, addHandlerAsync: (_event, fn, done) => { handlers.push(fn); done({ status: 'succeeded' }); }, removeHandlerAsync() {} }
    }
  };
})();`;

async function fixture(page: Page, mode: 'ready' | 'rejected' | 'lost-begin' | 'access-lost' | 'approval' | 'held' = 'ready', host: 'excel' | 'word' | 'outlook' = 'excel') {
  let revision = 0;
  let externalVersion = '';
  let state = 'empty';
  let content = { kind: 'grid', values: [['Subject', 'Actual'], ['Fictional property', 125000]], formulas: [['', ''], ['', '']] };
  let beginCalls = 0;
  const requests: Array<{ path: string; body: Record<string, unknown> }> = [];
  const context = () => ({ id: 'fixture-context', host, workspace_id: 'fixture-private', conversation_id: 'fixture-conversation', revision, state, capture_file_id: revision ? 'fixture-capture' : null, content_hash: 'fixture-backend-hash', external_version: externalVersion || null, result: null, capture_authority: 'authenticated_client_snapshot' });
  await page.route('https://appsforoffice.microsoft.com/**', route => route.fulfill({ contentType: 'application/javascript', body: officeScript.replace('__FIXTURE_HOST__', { excel: 'Excel', word: 'Word', outlook: 'Outlook' }[host]) }));
  if (mode === 'held') await page.addInitScript({ content: String.raw`
    (() => {
      const original = window.fetch.bind(window);
      window.__fixtureAdmissionCount = 0;
      window.fetch = (url, options) => {
        if (String(url).endsWith('/v1/chat/completions') && options?.method === 'POST') {
          window.__fixtureAdmissionCount++;
          const encoder = new TextEncoder();
          return Promise.resolve(new Response(new ReadableStream({ start(controller) {
            controller.enqueue(encoder.encode('event: message_start\ndata: {"stream_id":"fixture-held","message":{"id":"fixture-held-answer","role":"assistant","conversation_id":"fixture-conversation"}}\n\nevent: text_delta\ndata: {"stream_id":"fixture-held","text":"Controlled fixture partial response."}\n\n'));
          } }), { headers: { 'content-type': 'text/event-stream', 'x-stream-id': 'fixture-held' } }));
        }
        return original(url, options);
      };
    })();` });
  await page.route('**/api/backend/v1/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace('/api/backend/v1', '');
    const body = request.postDataJSON() as Record<string, unknown> | null || {};
    requests.push({ path, body });
    const json = (value: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(value) });
    if (path === '/users/me') return json({ id: 'controlled-fixture-professional', tenant_id: 'fixture-firm', email: 'fixture@example.invalid', full_name: 'Controlled browser fixture' });
    if (path === '/workspaces') return json([{ workspace_id: 'fixture-private', owner_id: 'controlled-fixture-professional', is_personal: true, is_archived: false }]);
    if (path === '/connectors') return json({ connectors: [{ id: 'fixture-personal-outlook', connector_type: 'outlook', is_active: true, display_name: 'Controlled connection' }] });
    if (path === '/assistant/native/contexts' || path.endsWith('/resolve')) return json(context());
    if (path.endsWith('/captures')) {
      revision++; externalVersion = String(body.external_version); content = body.content as typeof content; state = mode === 'rejected' ? 'rejected' : 'ready';
      return json(context());
    }
    if (path === '/conversations/fixture-conversation') return json({ conversation_id: 'fixture-conversation', messages: [], total_messages: 0 });
    if (path === '/chat/completions/fixture-held/cancel') return json({});
    if (path === '/chat/completions/fixture-held/state') return json({ stream_id: 'fixture-held', conversation_id: 'fixture-conversation', message_id: 'fixture-held-answer', status: 'streaming', content: 'Controlled fixture partial response.', results: [], started_at: '2026-10-25T10:00:00Z', updated_at: '2026-10-25T10:00:00Z' });
    if (path === '/chat/completions/fixture-held/resume') return route.fulfill({ contentType: 'text/event-stream', body: 'event: text_delta\ndata: {"stream_id":"fixture-held","text":"Controlled fixture recovered response."}\n\nevent: message_stop\ndata: {"stream_id":"fixture-held","stop_reason":"end_turn"}\n\n' });
    if (path === '/chat/completions') {
      if (mode === 'access-lost') return json({ detail: 'Controlled fixture access revoked' }, 403);
      const events: Array<[string, Record<string, unknown>]> = [
        ['message_start', { stream_id: 'fixture-stream', message: { id: 'fixture-answer', role: 'assistant', conversation_id: 'fixture-conversation' } }],
        ['text_delta', { stream_id: 'fixture-stream', text: 'Controlled fixture: actual rent is 125,000. The source is the selected range.' }],
        ['result', { stream_id: 'fixture-stream', result_id: 'fixture-table-result', kind: 'presentation', presentation: { kind: 'comparison', title: 'Fictional operating results', reference: { kind: 'tabular', id: 'fixture-table', title: 'Fictional operating results' } } }],
        ['message_stop', { stream_id: 'fixture-stream', stop_reason: 'end_turn' }],
      ];
      if (mode === 'approval') events.splice(3, 0, ['user_action', { stream_id: 'fixture-stream', choice_id: 'fixture-approval', prompt_text: 'Authorize the fictional external action?', options: [{ id: 'allow', label: 'Authorize' }, { id: 'deny', label: 'Do not authorize' }], action_kind: 'approval', reason: 'reserved_authority' }]);
      return route.fulfill({ contentType: 'text/event-stream', headers: { 'x-stream-id': 'fixture-stream' }, body: events.map(([event, data], index) => `id: ${index + 1}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`).join('') });
    }
    if (path.endsWith('/edits')) return json({ id: 'fixture-edit', context_id: 'fixture-context', state: 'planned', base_revision: revision, after_hash: 'fixture-after', verification: 'not_observed', operation: null });
    if (path.endsWith('/begin')) {
      beginCalls++;
      if (mode === 'lost-begin') return route.abort('failed');
      return json({ id: 'fixture-edit', context_id: 'fixture-context', state: 'applying', base_revision: revision, after_hash: 'fixture-after', verification: 'not_observed', operation: { kind: 'replace_table_values', target_id: body.target_id, external_version: externalVersion, before_hash: 'fixture-backend-hash', scope: 'bound_target_only', strings_are_literal: true, after: { ...content, values: [['Subject', 'Actual'], ['Fictional property', 115000]] } } });
    }
    if (path.endsWith('/readback')) {
      const baseRevision = revision;
      revision++; externalVersion = String(body.external_version); content = body.content as typeof content;
      return json({ id: 'fixture-edit', context_id: 'fixture-context', state: mode === 'lost-begin' ? 'conflict' : 'applied', base_revision: baseRevision, after_hash: 'fixture-after', verification: mode === 'lost-begin' ? 'client_readback_conflict' : 'client_readback_matched', operation: null });
    }
    return json({ detail: `Unimplemented controlled fixture request: ${path}` }, 501);
  });
  await page.goto('/native');
  await expect(page.getByRole('button', { name: 'Use current material' })).toBeEnabled();
  await page.evaluate(() => {
    const label = document.createElement('div'); label.textContent = 'CONTROLLED BROWSER FIXTURE — NOT LIVE OFFICE';
    label.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:9999;text-align:center;font:10px sans-serif;background:#ffedb5;color:#222;pointer-events:none';
    document.body.append(label);
  });
  return { requests, beginCalls: () => beginCalls };
}

test('controlled fixture: capture → same Assistant → bounded insertion and read-back', async ({ page }) => {
  await page.setViewportSize({ width: 380, height: 820 });
  const harness = await fixture(page);
  await page.getByRole('button', { name: 'Use current material' }).click();
  await expect(page.getByRole('textbox', { name: 'Instruction', exact: true })).toBeEnabled();
  await page.getByRole('textbox', { name: 'Instruction', exact: true }).fill('Reconcile the fictional operating results');
  await page.getByRole('button', { name: 'Send instruction', exact: true }).click();
  await expect(page.getByText('Controlled fixture: actual rent is 125,000.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Insert in selected range' }).click();
  await expect(page.getByRole('status')).toContainText('Cloud save has not been confirmed');
  expect(harness.beginCalls()).toBe(1);
  const sent = harness.requests.find(request => request.path === '/chat/completions')!.body;
  expect(sent.collection_id).toBeNull(); expect(sent.conversation_id).toBe('fixture-conversation');
  expect(sent.native_contexts).toMatchObject([{ expected_revision: 1, object_id: 'https://fixture.invalid/controlled-native.xlsx', target_id: 'fixture-sheet:A1:B2' }]);
  expect(sent).not.toHaveProperty('deal_id'); expect(sent).not.toHaveProperty('vault_file_ids');
  await expect(page.getByRole('textbox', { name: 'Instruction', exact: true })).toBeEnabled();
  await page.getByRole('textbox', { name: 'Instruction', exact: true }).fill('Explain the fictional variance');
  await page.getByRole('button', { name: 'Send instruction', exact: true }).click();
  await expect.poll(() => harness.requests.filter(item => item.path === '/chat/completions').length).toBe(2);
  expect(harness.requests.filter(item => item.path.endsWith('/captures'))).toHaveLength(1);
  expect(harness.requests.filter(item => item.path === '/chat/completions')[1].body.conversation_id).toBe('fixture-conversation');
  expect(harness.requests.filter(item => item.path === '/chat/completions')[1].body.native_contexts).toMatchObject([{ expected_revision: 2 }]);
  await page.screenshot({ path: '/private/tmp/cyrenza-native-controlled-pane.png' });
});

test('controlled fixture: rejected evidence blocks instruction admission', async ({ page }) => {
  const harness = await fixture(page, 'rejected');
  await page.getByRole('button', { name: 'Use current material' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('rejected');
  await expect(page.getByRole('textbox', { name: 'Instruction', exact: true })).toBeDisabled();
  expect(harness.requests.some(request => request.path === '/chat/completions')).toBe(false);
});

test('controlled fixture: unsaved cell change blocks sending stale context', async ({ page }) => {
  const harness = await fixture(page);
  await page.getByRole('button', { name: 'Use current material' }).click();
  await page.evaluate('window.__nativeFixtureChange()');
  await expect(page.getByRole('status')).toContainText('changed');
  await expect(page.getByRole('textbox', { name: 'Instruction', exact: true })).toBeDisabled();
  expect(harness.requests.some(request => request.path === '/chat/completions')).toBe(false);
});

test('controlled fixture: lost begin is reconciled by read-back, never resent', async ({ page }) => {
  const harness = await fixture(page, 'lost-begin');
  await page.getByRole('button', { name: 'Use current material' }).click();
  await page.getByRole('textbox', { name: 'Instruction', exact: true }).fill('Prepare the fictional comparison');
  await page.getByRole('button', { name: 'Send instruction', exact: true }).click();
  await page.getByRole('button', { name: 'Insert in selected range' }).click();
  await expect(page.getByRole('button', { name: 'Read back previous change' })).toBeVisible();
  await page.getByRole('button', { name: 'Read back previous change' }).click();
  await expect(page.getByRole('status')).toContainText('No write was retried');
  expect(harness.beginCalls()).toBe(1);
});

test('controlled fixture: access loss hides existing work and disables instruction admission', async ({ page }) => {
  await fixture(page, 'access-lost');
  await page.getByRole('button', { name: 'Use current material' }).click();
  await page.getByRole('textbox', { name: 'Instruction', exact: true }).fill('Private fictional instruction');
  await page.getByRole('button', { name: 'Send instruction', exact: true }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('no longer available');
  await expect(page.getByRole('textbox', { name: 'Instruction', exact: true })).toBeDisabled();
  await expect(page.getByText('Private fictional instruction')).toHaveCount(0);
});

test('controlled fixture: genuine authority requests remain visible in the same Assistant', async ({ page }) => {
  await fixture(page, 'approval');
  await page.getByRole('button', { name: 'Use current material' }).click();
  await page.getByRole('textbox', { name: 'Instruction', exact: true }).fill('Prepare the fictional result');
  await page.getByRole('button', { name: 'Send instruction', exact: true }).click();
  await expect(page.getByText('Authorize the fictional external action?', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Do not authorize', exact: false })).toBeVisible();
});

test('controlled fixture: Word captures only a managed selection', async ({ page }) => {
  const harness = await fixture(page, 'ready', 'word');
  await page.getByRole('button', { name: 'Use current material' }).click();
  await expect(page.getByRole('textbox', { name: 'Instruction', exact: true })).toBeEnabled();
  const captured = harness.requests.find(item => item.path.endsWith('/captures'))!.body;
  expect(captured.target_id).toBe('content-control:42');
  expect(captured.content).toEqual({ kind: 'text', text: 'Selected fictional document section' });
});

test('controlled fixture: Outlook changing items clears the prior conversation without cancelling it', async ({ page }) => {
  const harness = await fixture(page, 'ready', 'outlook');
  await page.getByRole('button', { name: 'Use current material' }).click();
  await page.getByRole('textbox', { name: 'Instruction', exact: true }).fill('Summarize the fictional message');
  await page.getByRole('button', { name: 'Send instruction', exact: true }).click();
  await expect(page.getByText('Controlled fixture: actual rent', { exact: false })).toBeVisible();
  await page.evaluate('window.__nativeFixtureChange()');
  await expect(page.getByText('Controlled fixture: actual rent', { exact: false })).toHaveCount(0);
  await expect(page.getByRole('textbox', { name: 'Instruction', exact: true })).toBeDisabled();
  expect(harness.requests.some(item => item.path.endsWith('/cancel'))).toBe(false);
  expect(harness.requests.find(item => item.path.endsWith('/captures'))!.body.content).toEqual({ kind: 'text', text: 'Fictional current message body' });
});

test('controlled fixture: explicit Stop cancels once and preserves partial prose', async ({ page }) => {
  const harness = await fixture(page, 'held');
  await page.getByRole('button', { name: 'Use current material' }).click();
  await page.getByRole('textbox', { name: 'Instruction', exact: true }).fill('Prepare the fictional result');
  await page.getByRole('button', { name: 'Send instruction', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Stop response' })).toBeVisible();
  await page.getByRole('button', { name: 'Stop response' }).click();
  await expect(page.getByRole('status')).toContainText('Response stopped');
  await expect(page.getByText('Controlled fixture partial response.', { exact: false })).toBeVisible();
  expect(harness.requests.filter(item => item.path.endsWith('/cancel'))).toHaveLength(1);
});

test('controlled fixture: reload detaches without cancelling, then replays the same accepted turn', async ({ page }) => {
  const harness = await fixture(page, 'held');
  await page.getByRole('button', { name: 'Use current material' }).click();
  await page.getByRole('textbox', { name: 'Instruction', exact: true }).fill('Prepare the fictional result');
  await page.getByRole('button', { name: 'Send instruction', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Stop response' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Use current material' }).click();
  await expect(page.getByText('Controlled fixture recovered response.', { exact: false })).toBeVisible();
  expect(harness.requests.filter(item => item.path.endsWith('/cancel'))).toHaveLength(0);
  expect(harness.requests.some(item => item.path.endsWith('/fixture-held/resume'))).toBe(true);
  expect(await page.evaluate('window.__fixtureAdmissionCount')).toBe(0);
});

test('native-only framing does not weaken ordinary workspace pages', async ({ request }) => {
  const native = await request.get('/native');
  expect(native.headers()['content-security-policy']).toContain('frame-ancestors');
  expect(native.headers()['content-security-policy']).toContain('https://*.officeapps.live.com');
  expect(native.headers()['x-frame-options']).toBeUndefined();
  const ordinary = await request.get('/', { maxRedirects: 0 });
  expect(ordinary.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(ordinary.headers()['x-frame-options']).toBe('DENY');
  const neighbour = await request.get('/native-not-a-pane', { maxRedirects: 0 });
  expect(neighbour.headers()['x-frame-options']).toBe('DENY');
});
