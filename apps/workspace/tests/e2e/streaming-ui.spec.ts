import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
test.describe(`Streaming UI in ${theme}`, () => {
test.use({ colorScheme: theme });

test('controlled streaming fixture: visible gradual prose and consistent composer', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend on port 3002.');
  const content = 'CONTROLLED STREAMING UI FIXTURE.\n\n' + 'The comparison uses the supplied interest and fees for the stated term. '.repeat(40);
  const mutations: string[] = [];
  await page.route('**/api/backend/**', route => {
    if (!['GET', 'HEAD'].includes(route.request().method())) {
      mutations.push(route.request().url());
      return route.abort();
    }
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/conversations/streaming-ui-fixture/artifacts')) return route.fulfill({ json: [] });
    if (path.endsWith('/conversations/streaming-ui-fixture')) return route.fulfill({ json: {
      conversation_id: 'streaming-ui-fixture', title: 'CONTROLLED UI FIXTURE', total_messages: 0, messages: [],
    } });
    return route.continue();
  });
  await page.addInitScript((response) => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (!url.endsWith('/chat/completions') || init?.method !== 'POST') return originalFetch(input, init);
      const encoder = new TextEncoder();
      const body = new ReadableStream<Uint8Array>({ start(controller) {
        const event = (name: string, data: object, id: number) => controller.enqueue(encoder.encode(`event: ${name}\nid: ${id}\ndata: ${JSON.stringify({ stream_id: 'controlled-ui-stream', ...data })}\n\n`));
        event('message_start', { message: { id: 'controlled-ui-answer', role: 'assistant', conversation_id: 'streaming-ui-fixture' } }, 1);
        const timer = setTimeout(() => {
          // One large delivery plus completion deliberately exercises both
          // old paths that dumped the whole response into the UI.
          event('text_delta', { text: response }, 2);
          event('message_stop', { stop_reason: 'end_turn', metadata: { duration_ms: 700 } }, 3);
          controller.close();
        }, 700);
        init.signal?.addEventListener('abort', () => { clearTimeout(timer); try { controller.close(); } catch { /* completed */ } }, { once: true });
      } });
      return Promise.resolve(new Response(body, { headers: { 'Content-Type': 'text/event-stream' } }));
    };
  }, content);

  await page.goto('/home');
  const initial = page.getByPlaceholder('Give Cyrenza an instruction…', { exact: true });
  await expect(initial).toBeVisible();
  const initialStyle = await initial.evaluate(input => ({ font: getComputedStyle(input).fontSize,
    radius: getComputedStyle(input.closest('.conversation-composer')!).borderRadius,
    width: input.closest('.conversation-composer')!.getBoundingClientRect().width }));
  expect(initialStyle.radius).toBe('16px');
  await initial.fill('CONTROLLED UI FIXTURE — no backend instruction is sent.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(page.getByText('Thinking', { exact: true })).toBeVisible();
  const shimmer = await page.getByText('Thinking', { exact: true }).evaluate(label => ({
    duration: getComputedStyle(label).animationDuration, weight: getComputedStyle(label).fontWeight,
    size: getComputedStyle(label).fontSize,
    inheritedFamily: getComputedStyle(label).fontFamily === getComputedStyle(label.parentElement!).fontFamily,
    inheritedTracking: getComputedStyle(label).letterSpacing === getComputedStyle(label.parentElement!).letterSpacing,
  }));
  expect(shimmer).toEqual({ duration: '3.8s', weight: '400', size: '14px', inheritedFamily: true, inheritedTracking: true });
  await page.screenshot({ path: testInfo.outputPath('thinking.png') });
  await expect(page.getByRole('img', { name: 'Cyrenza', exact: true })).toHaveCount(0);

  const followUp = page.getByPlaceholder('Continue conversation...', { exact: true });
  const followUpStyle = await followUp.evaluate(input => ({ font: getComputedStyle(input).fontSize,
    radius: getComputedStyle(input.closest('.conversation-composer')!).borderRadius,
    width: input.closest('.conversation-composer')!.getBoundingClientRect().width }));
  expect(followUpStyle).toEqual(initialStyle);
  const bubble = page.locator('.conversation-bubble');
  expect(await bubble.evaluate(element => ({ radius: getComputedStyle(element).borderRadius,
    border: getComputedStyle(element).borderWidth }))).toEqual({ radius: initialStyle.radius, border: '0px' });

  const response = page.locator('[data-response-revealing="true"]');
  await expect(response).toBeVisible();
  const visible = response.locator('.streaming-text');
  await expect(visible).toBeVisible();
  expect(await visible.evaluate(element => element.closest('details') === null)).toBe(true);
  const firstLength = (await visible.innerText()).length;
  await page.waitForTimeout(250);
  const nextLength = (await visible.innerText()).length;
  expect(nextLength).toBeGreaterThan(firstLength);
  expect(nextLength - firstLength).toBeLessThan(160);
  expect(nextLength).toBeLessThan(content.length / 2);
  await page.screenshot({ path: testInfo.outputPath('stream-in-progress.png') });
  // The backend turn has ended, but the queued display remains gradual.
  await expect(page.getByRole('button', { name: 'Stop generating' })).toHaveCount(0);
  await expect(page.locator('[data-response-revealing="true"]')).toHaveCount(0, { timeout: 45_000 });
  await expect(page.locator('.streaming-text')).toContainText('The comparison uses the supplied interest and fees');
  await expect.poll(() => page.locator('[data-workspace-screen="session"]').evaluate(screen => {
    const scroll = screen.querySelector('.overflow-y-auto')!;
    return Math.round(scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight);
  })).toBeLessThanOrEqual(2);
  await page.screenshot({ path: testInfo.outputPath('completed.png') });
  // Focus, growth and viewport changes must not change either surface's shape.
  await followUp.fill('CONTROLLED UI FIXTURE\nSecond line\nThird line');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 950 });
    expect(await page.locator('.conversation-composer, .conversation-bubble').evaluateAll(elements =>
      elements.map(element => getComputedStyle(element).borderRadius))).toEqual(['16px', '16px']);
  }
  await followUp.blur();
  // Simulate the token being absent during stylesheet replacement: the
  // component's radius fallback still preserves both visible surfaces.
  await page.evaluate(() => document.documentElement.style.setProperty('--conversation-radius', 'initial'));
  expect(await page.locator('.conversation-composer, .conversation-bubble').evaluateAll(elements =>
    elements.map(element => getComputedStyle(element).borderRadius))).toEqual(['16px', '16px']);
  await page.evaluate(() => document.documentElement.style.removeProperty('--conversation-radius'));
  await page.reload();
  await expect(page.locator('.conversation-composer')).toHaveCSS('border-radius', '16px');
  expect(mutations).toEqual([]);
});
});
}
