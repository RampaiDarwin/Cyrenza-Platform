import { expect, test } from '@playwright/test';

test('Deal sharing is a deliberate confirmation, with recovery and removal', async ({ page }) => {
  // Controlled browser responses only. Nothing is seeded or shared in the
  // founder's development account; real permissions are tested in PostgreSQL.
  const failures: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  let active = false;
  let version = 0;
  let stale = true;
  const confirmed: unknown[] = [];
  await page.route('**/api/backend/v1/deals/browser-sharing-deal**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/sharing/colleague')) {
      expect(route.request().method()).toBe('DELETE');
      active = false; version++;
      return route.fulfill({ status: 204 });
    }
    if (url.pathname.endsWith('/sharing')) {
      if (route.request().method() === 'PUT') {
        confirmed.push(route.request().postDataJSON());
        if (stale) return route.fulfill({ status: 409, json: { detail: 'A selected file changed. Reload and review the files before sharing' } });
        active = true; version++;
        return route.fulfill({ json: { user_id: 'colleague', name: 'Casey', version, active, file_ids: ['proposal'], updated_at: '2026-09-14T08:00:00Z' } });
      }
      return route.fulfill({ json: {
        shares: version ? [{ user_id: 'colleague', name: 'Casey', version, active, file_ids: ['proposal'], updated_at: '2026-09-14T08:00:00Z' }] : [],
        colleagues: [{ user_id: 'colleague', name: 'Casey', email: 'casey@example.test' }], more_colleagues: false,
        files: [{ file_id: 'proposal', name: 'Controlled lender proposal.pdf', version: stale ? 1 : 2, basis: (stale ? 'a' : 'b').repeat(64) }],
      } });
    }
    return route.fulfill({ json: { deal: { deal_id: 'browser-sharing-deal', name: 'Controlled Northbank refinancing', deal_type: 'refinance', status: 'active', currency: 'USD' },
      property: null, properties: [], capabilities: { can_share: true, can_attach_files: true, can_bring_deal: true, workspace_role: 'owner' } } });
  });
  await page.goto('/deals/browser-sharing-deal');
  await page.getByRole('button', { name: 'Share Deal', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText(/conversations and other files stay private/)).toBeVisible();
  await dialog.getByRole('button', { name: /Casey.*casey@example.test/ }).click();
  await expect(dialog.getByRole('checkbox')).not.toBeChecked();
  expect(confirmed).toHaveLength(0);
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button', { name: 'Share Deal and selected files' }).click();
  await expect(dialog.getByRole('alert')).toContainText('A selected file changed');
  expect(active).toBe(false);
  stale = false;
  await dialog.getByRole('button', { name: 'Refresh sharing' }).click();
  await dialog.getByRole('button', { name: /Casey.*casey@example.test/ }).click();
  await expect(dialog.getByText('Version 2')).toBeVisible();
  await dialog.getByRole('checkbox').check();
  await page.screenshot({ path: 'test-results/deal-sharing-confirmation.png' });
  await dialog.getByRole('button', { name: 'Share Deal and selected files' }).click();
  await expect(dialog.getByRole('status')).toHaveText('Deal shared. Conversations remain private.');
  expect(confirmed).toEqual([
    { user_id: 'colleague', expected_version: 0, files: [{ file_id: 'proposal', basis: 'a'.repeat(64) }] },
    { user_id: 'colleague', expected_version: 0, files: [{ file_id: 'proposal', basis: 'b'.repeat(64) }] },
  ]);
  await dialog.getByRole('button', { name: 'Remove access for Casey' }).click();
  await expect(dialog.getByRole('status')).toHaveText('Access removed.');
  await expect(dialog.getByRole('button', { name: 'Remove access for Casey' })).toHaveCount(0);
  expect(active).toBe(false);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(failures).toEqual([]);
});
