import { expect, test } from '@playwright/test';

test('personal settings preserve the saved name without workspace setup or a second identity', async ({ page }) => {
  // Browser-controlled profile only. Do not edit the actual account or seed
  // the empty development workspace to prove a settings interaction.
  let firstName = 'Alex';
  const writes: unknown[] = [];
  let deletionFails = false;
  await page.route('**/api/backend/v1/users/me', async (route) => {
    if (route.request().method() === 'PUT') {
      const update = route.request().postDataJSON();
      writes.push(update);
      firstName = update.profile.first_name;
    }
    return route.fulfill({ json: {
      user_id: 'dev-user', tenant_id: 'dev-tenant', role: 'user', status: 'active',
      username: 'legacy-login', email: 'controlled@example.test', email_verified: true,
      profile: { first_name: firstName, last_name: 'Case', timezone: 'UTC' },
      preferences: { theme: 'system' }, created_at: '2026-09-01T00:00:00Z', updated_at: '2026-09-13T00:00:00Z',
    } });
  });
  await page.route('**/api/backend/v1/users/me/deletion-status', async (route) => route.fulfill(
    deletionFails ? { status: 503, json: { error: { code: 'UNAVAILABLE', message: 'Temporarily unavailable' } } }
      : { json: { status: 'active' } },
  ));
  await page.goto('/settings');
  await expect(page.getByRole('region', { name: 'Account settings' })).toBeVisible();
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await expect(page.getByRole('tab')).toHaveText(['Account', 'Connected sources']);
  await page.getByRole('button', { name: 'Edit profile', exact: true }).click();
  await expect(page.getByLabel('First name', { exact: true })).toHaveValue('Alex');
  await expect(page.getByLabel('Username', { exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Email', { exact: true })).toHaveAttribute('readonly');
  await expect(page.getByRole('region', { name: 'Spaces', exact: true })).toHaveCount(0);
  await page.getByLabel('First name', { exact: true }).fill('Morgan');
  await page.getByRole('button', { name: 'Save Profile', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Save Profile', exact: true })).toHaveCount(0);
  expect(writes).toEqual([{ profile: { first_name: 'Morgan', last_name: 'Case' } }]);
  await page.reload();
  await page.getByRole('button', { name: 'Edit profile', exact: true }).click();
  await expect(page.getByLabel('First name', { exact: true })).toHaveValue('Morgan');
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.getByRole('button', { name: 'Edit privacy and data', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Delete my account', exact: true })).toBeVisible();
  deletionFails = true;
  await page.reload();
  await expect(page.getByRole('alert').filter({ hasText: 'Could not check your deletion request' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Delete my account', exact: true })).toHaveCount(0);
  expect(writes).toHaveLength(1);
});
