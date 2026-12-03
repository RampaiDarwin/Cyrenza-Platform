import { expect, test } from '@playwright/test';

// Browser-only transport fixture: no model calls, uploads, or saved work.
// Exercise an ordinary pointer gesture while the real response renderer grows.
for (const gesture of ['held click', 'queued reveal click', 'drag away', 'pointer cancellation', 'keyboard'] as const) {
test(`result remains operable during reveal: ${gesture}`, async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3003', 'Isolated rehearsal frontend only.');
  const conversation = 'controlled-reveal-conversation';
  const table = 'controlled-reveal-table';
  const content = 'CONTROLLED INTERACTION FIXTURE.\n\n' + 'The comparison is supported by supplied evidence.\n\n'.repeat(65);
  const writes: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/api/backend/**', route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (!['GET', 'HEAD'].includes(request.method())) {
      writes.push(`${request.method()} ${path}`);
      return route.abort();
    }
    if (path.endsWith('/collections/selection')) return route.fulfill({ json: { collection_id: null, source: 'none' } });
    if (path.endsWith('/collections') || path.endsWith('/conversations')) return route.fulfill({ json: [] });
    if (path.endsWith(`/conversations/${conversation}/artifacts`)) return route.fulfill({ json: [] });
    if (path.endsWith(`/conversations/${conversation}`)) return route.fulfill({ json: {
      conversation_id: conversation, title: 'Controlled reveal', total_messages: 0, messages: [],
    } });
    if (path.includes(`/tabular/${table}`)) {
      const summary = { id: table, title: 'Controlled reveal result', status: 'completed', row_subject_type: 'proposal', subject_label: 'Proposal', version: 1 };
      return route.fulfill({ json: path.endsWith('/grid') ? {
        tabular: summary, columns: [], rows: [], cells: [], total_rows: 0, offset: 0, limit: 100,
      } : summary });
    }
    return route.continue();
  });
  await page.addInitScript(({ content, conversation, table }) => {
    const nativeFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url.endsWith(`/tabular/${table}/updates`)) return Promise.resolve(new Response(new ReadableStream({ start(controller) {
        init?.signal?.addEventListener('abort', () => { try { controller.close(); } catch { /* closed */ } }, { once: true });
      } }), { headers: { 'Content-Type': 'text/event-stream' } }));
      if (!url.endsWith('/chat/completions') || init?.method !== 'POST') return nativeFetch(input, init);
      const body = new ReadableStream<Uint8Array>({ start(controller) {
        const event = (name: string, data: object, id: number) => controller.enqueue(new TextEncoder().encode(
          `event: ${name}\nid: ${id}\ndata: ${JSON.stringify({ stream_id: 'controlled-reveal-stream', ...data })}\n\n`));
        event('message_start', { message: { id: 'controlled-reveal-answer', role: 'assistant', conversation_id: conversation } }, 1);
        setTimeout(() => {
          event('result', { result_id: table, kind: 'presentation', presentation: {
            kind: 'table', title: 'Controlled reveal result', reference: { kind: 'tabular', id: table, title: 'Controlled reveal result' },
          } }, 2);
          event('text_delta', { text: 'Controlled comparison.' }, 3);
          Object.assign(window, { __continueReveal: () => {
            event('text_delta', { text: '\n\n' + content }, 4);
            event('message_stop', { stop_reason: 'end_turn' }, 5);
            controller.close();
          } });
        }, 300);
      } });
      return Promise.resolve(new Response(body, { headers: { 'Content-Type': 'text/event-stream' } }));
    };
  }, { content, conversation, table });
  await page.goto('/home');
  await page.getByPlaceholder('Give Cyrenza an instruction…', { exact: true }).fill('CONTROLLED POINTER FIXTURE — not sent to backend.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  const revealing = page.locator('[data-response-revealing="true"]');
  await expect(page.locator('.streaming-text')).toContainText('Controlled comparison.');
  await expect(revealing).toHaveCount(0);
  const button = page.getByRole('button', { name: 'Open table', exact: true });
  await expect(button).toBeVisible();
  await page.evaluate(() => {
    const events: unknown[] = [];
    Object.assign(window, { __pointerEvidence: events });
    for (const kind of ['pointerdown', 'pointerup', 'click']) document.addEventListener(kind, event => {
      events.push({ kind, target: (event.target as HTMLElement).outerHTML.slice(0, 200),
        primary: (event as PointerEvent).isPrimary, y: (event as PointerEvent).clientY,
        length: document.querySelector('[data-response-revealing]')?.textContent?.length });
    }, true);
  });
  if (gesture === 'keyboard') {
    await page.evaluate(() => (window as unknown as { __continueReveal: () => void }).__continueReveal());
    await expect(revealing).toBeVisible();
    await button.focus();
    await page.keyboard.press('Enter');
  } else if (gesture === 'queued reveal click') {
    await page.evaluate(() => (window as unknown as { __continueReveal: () => void }).__continueReveal());
    await expect(revealing).toBeVisible();
    await button.hover();
    const hoveredText = await page.locator('.streaming-text').innerText();
    await page.waitForTimeout(400);
    expect(await page.locator('.streaming-text').innerText()).toBe(hoveredText);
    await button.click({ delay: 400 });
  } else {
    const box = await button.boundingBox();
    expect(box).toBeTruthy();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    const heldText = await page.locator('.streaming-text').innerText();
    // A new delta and terminal frame arrive during the real pointer gesture.
    await page.evaluate(() => (window as unknown as { __continueReveal: () => void }).__continueReveal());
    await expect(revealing).toBeVisible();
    await page.waitForTimeout(400);
    expect(await page.locator('.streaming-text').innerText()).toBe(heldText);
    const heldBox = await button.boundingBox();
    expect(heldBox!.y).toBeCloseTo(box!.y, 0);
    if (gesture === 'drag away') await page.mouse.move(10, 10);
    if (gesture === 'pointer cancellation') {
      // Synthetic cancellation tests listener cleanup, not the browser's
      // native cancellation of mouse-up. Prove resume before moving away,
      // then release outside so we do not synthesize an unrelated real click.
      await button.dispatchEvent('pointercancel', { pointerId: 1, isPrimary: true });
      await expect.poll(() => page.locator('.streaming-text').innerText()).not.toBe(heldText);
      await page.mouse.move(10, 10);
    }
    await page.mouse.up();
    if (gesture !== 'held click') {
      await expect(page).toHaveURL(new RegExp(`/home\\?conversation=${conversation}`));
      await expect.poll(() => page.locator('.streaming-text').innerText()).not.toBe(heldText);
      await button.focus();
      await page.keyboard.press('Enter');
    }
  }
  await testInfo.attach('pointer-events', { body: JSON.stringify(await page.evaluate(() =>
    (window as unknown as { __pointerEvidence: unknown[] }).__pointerEvidence)), contentType: 'application/json' });
  await expect(page).toHaveURL(new RegExp(`/tabular/${table}\\?`));
  expect(new URL(page.url()).searchParams.get('conversation')).toBe(conversation);
  expect(new URL(page.url()).searchParams.get('return_to')).toBe(`/home?conversation=${conversation}`);
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
  await testInfo.attach('controlled-interaction', { body: JSON.stringify({ source_kind: 'controlled UI fixture', model_calls: 0, writes, errors }), contentType: 'application/json' });
});
}
