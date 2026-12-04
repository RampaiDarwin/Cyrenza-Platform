import { expect, test } from '@playwright/test';

test('controlled fixtures: tooltip icons pin, rename, archive, undo and restore without opening the conversation', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
  let title = 'CONTROLLED ACTIONS FIXTURE';
  let pinned = false;
  let archived = false;
  let failPin = false;
  let failRename = true;
  const unexpected: string[] = [];
  const pinWrites: unknown[] = [];
  const summary = () => ({ conversation_id: 'recents-actions-fixture', title, is_pinned: pinned, is_archived: archived,
    message_count: 2, created_at: '2026-09-20T00:00:00Z', updated_at: '2026-09-20T00:00:00Z' });
  await page.route('**/api/backend/**', route => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    if (path.endsWith('/conversations/recents-actions-fixture/pin')) {
      expect(request.method()).toBe('PUT');
      pinWrites.push(request.postDataJSON());
      if (failPin) return route.fulfill({ status: 503, json: { error: { code: 'UNAVAILABLE', message: 'Controlled pin failure' } } });
      pinned = request.postDataJSON().is_pinned;
      return route.fulfill({ json: { conversation_id: 'recents-actions-fixture', is_pinned: pinned } });
    }
    if (path.endsWith('/conversations/recents-actions-fixture/title')) {
      expect(request.method()).toBe('PUT');
      if (failRename) return route.fulfill({ status: 503, json: { error: { code: 'UNAVAILABLE', message: 'Controlled rename failure' } } });
      title = request.postDataJSON().title;
      return route.fulfill({ json: { conversation_id: 'recents-actions-fixture', title } });
    }
    if (path.endsWith('/conversations/recents-actions-fixture/restore')) {
      expect(request.method()).toBe('POST'); archived = false;
      return route.fulfill({ status: 204 });
    }
    if (path.endsWith('/conversations/recents-actions-fixture') && request.method() === 'DELETE') {
      archived = true; return route.fulfill({ status: 204 });
    }
    if (path.endsWith('/conversations')) {
      const old = archived && url.searchParams.get('include_archived') !== 'true' ? [] : [summary()];
      return route.fulfill({ json: { conversations: [...old, { conversation_id: 'newer-fixture', title: 'NEWER CONTROLLED FIXTURE',
        message_count: 2, created_at: '2026-09-27T00:00:00Z', updated_at: '2026-09-27T00:00:00Z' }], total: old.length + 1 } });
    }
    if (!['GET', 'HEAD'].includes(request.method())) { unexpected.push(request.url()); return route.abort(); }
    return route.continue();
  });
  await page.goto('/home');
  if (await page.getByRole('button', { name: 'Expand sidebar', exact: true }).isVisible()) await page.getByRole('button', { name: 'Expand sidebar', exact: true }).click();
  const recents = page.getByRole('region', { name: 'Recents', exact: true });
  const pin = () => recents.getByRole('button', { name: `Pin ${title}`, exact: true });
  const row = () => recents.locator('li').filter({ has: page.getByRole('button', { name: title, exact: true }) });
  await expect(pin()).toBeVisible();
  await page.getByRole('heading', { name: /Good (morning|afternoon|evening)/ }).hover();
  await expect(row().locator('.recents-conversation-actions')).toHaveCSS('opacity', '0');
  await expect(row().locator('.recents-conversation-actions')).toHaveCSS('pointer-events', 'none');
  await row().hover();
  await expect(row().locator('.recents-conversation-actions')).toHaveCSS('opacity', '1');
  await pin().hover();
  const tooltip = page.getByRole('tooltip', { name: 'Pin conversation', exact: true });
  await expect(tooltip).toBeVisible();
  const anchor = await pin().boundingBox();
  const label = await tooltip.boundingBox();
  expect(Math.abs(anchor!.y - label!.y - label!.height - 8)).toBeLessThanOrEqual(1);
  expect(Math.abs(anchor!.x + anchor!.width / 2 - label!.x - label!.width / 2)).toBeLessThanOrEqual(1);
  await page.screenshot({ path: testInfo.outputPath('recents-action-icons.png') });
  await page.getByRole('heading', { name: /Good (morning|afternoon|evening)/ }).hover();
  await expect(row().locator('.recents-conversation-actions')).toHaveCSS('opacity', '0');
  // The hover-only actions still carry names for keyboard/screen-reader use.
  await expect(pin()).toHaveAttribute('aria-label', `Pin ${title}`);
  await row().hover();
  await pin().click();
  await expect(recents.getByRole('button', { name: `Unpin ${title}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(recents.locator('li').first().getByRole('button', { name: title, exact: true })).toBeVisible();
  await page.reload();
  await row().hover();
  await recents.getByRole('button', { name: `Unpin ${title}`, exact: true }).click();
  await expect(pin()).toHaveAttribute('aria-pressed', 'false');
  failPin = true;
  await row().hover();
  await pin().click();
  await expect(page.getByText('Controlled pin failure', { exact: true })).toBeVisible();
  await expect(pin()).toHaveAttribute('aria-pressed', 'false');
  failPin = false;
  expect(pinWrites).toEqual([{ is_pinned: true }, { is_pinned: false }, { is_pinned: true }]);
  await expect(page).toHaveURL(/\/home$/);

  await row().hover();
  await recents.getByRole('button', { name: `Rename ${title}`, exact: true }).click();
  const rename = page.getByRole('dialog', { name: 'Rename conversation', exact: true });
  await rename.getByLabel('Conversation name', { exact: true }).fill('RENAMED CONTROLLED FIXTURE');
  await rename.getByRole('button', { name: 'Save name', exact: true }).click();
  await expect(rename.getByRole('alert')).toContainText('Controlled rename failure');
  failRename = false;
  await rename.getByRole('button', { name: 'Save name', exact: true }).click();
  await expect(rename).toHaveCount(0);
  await expect(pin()).toBeVisible();

  await row().hover();
  await recents.getByRole('button', { name: `Archive ${title}`, exact: true }).click();
  await expect(pin()).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(pin()).toBeVisible();
  await row().hover();
  await recents.getByRole('button', { name: `Archive ${title}`, exact: true }).click();
  await expect(pin()).toHaveCount(0);
  await recents.getByRole('button', { name: 'Recents menu', exact: true }).click();
  await page.getByRole('menuitem', { name: 'View history', exact: true }).click();
  const historyRow = page.getByRole('table', { name: 'History', exact: true }).getByRole('row').filter({ hasText: title });
  await expect(historyRow.getByText('Archived', { exact: true })).toBeVisible();
  await historyRow.hover();
  await historyRow.getByRole('button', { name: `Actions for ${title}`, exact: true }).click();
  await page.getByRole('menuitem', { name: 'Restore conversation', exact: true }).click();
  await expect(historyRow.getByText('Archived', { exact: true })).toHaveCount(0);
  await expect(pin()).toBeVisible();
  expect(unexpected).toEqual([]);
});
