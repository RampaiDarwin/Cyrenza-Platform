import { expect, test } from '@playwright/test';

test('controlled fixture: history is inside Recents and remains available after reopening the hidden sidebar', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
  let hasConversation = true;
  const mutations: string[] = [];
  await page.route('**/api/backend/**', route => {
    const request = route.request();
    if (!['GET', 'HEAD'].includes(request.method())) { mutations.push(request.url()); return route.abort(); }
    if (new URL(request.url()).pathname.endsWith('/conversations')) return route.fulfill({ json: {
      conversations: hasConversation ? [{ conversation_id: 'recents-menu-fixture', title: 'CONTROLLED RECENTS FIXTURE', message_count: 2,
        created_at: '2026-09-27T00:00:00Z', updated_at: '2026-09-27T00:00:00Z' }] : [], total: hasConversation ? 1 : 0,
    } });
    return route.continue();
  });
  await page.goto('/home');
  if (await page.getByRole('button', { name: 'Expand sidebar', exact: true }).isVisible()) await page.getByRole('button', { name: 'Expand sidebar', exact: true }).click();
  const recents = page.getByRole('region', { name: 'Recents', exact: true });
  await expect(recents).toContainText('CONTROLLED RECENTS FIXTURE');
  await expect(page.getByRole('button', { name: 'View history', exact: true })).toHaveCount(0);
  await expect(page.getByRole('menuitem', { name: 'View history', exact: true })).toHaveCount(0);
  await recents.getByRole('button', { name: 'Recents menu', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: 'View history', exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('recents-menu.png') });
  await page.getByRole('heading', { name: /Good (morning|afternoon|evening)/ }).click();
  await expect(page.getByRole('menuitem', { name: 'View history', exact: true })).toHaveCount(0);
  const trigger = recents.getByRole('button', { name: 'Recents menu', exact: true });
  await expect(trigger).not.toBeFocused();
  await expect(trigger).toHaveCSS('outline-style', 'none');
  // Keyboard dismissal still restores a visible focus cue.
  await trigger.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'View history', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  expect(await trigger.evaluate(element => element.matches(':focus-visible'))).toBe(true);
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Expand sidebar', exact: true })).toBeVisible();
  await expect(recents).not.toBeVisible();
  await page.getByRole('button', { name: 'Expand sidebar', exact: true }).click();
  await recents.getByRole('button', { name: 'Recents menu', exact: true }).click();
  await page.getByRole('menuitem', { name: 'View history', exact: true }).click();
  await expect(page).toHaveURL(/\/history$/);
  await expect(page.getByRole('textbox', { name: 'Find in history', exact: true })).toBeVisible();
  hasConversation = false;
  await page.reload();
  await expect(recents).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Recents menu', exact: true })).toHaveCount(0);
  expect(mutations).toEqual([]);
});
