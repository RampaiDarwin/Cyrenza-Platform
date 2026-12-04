import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/deals`);
  if (!page.url().startsWith(baseURL!)) throw new Error('The saved Auth0 session is missing or expired.');
});

test('the workspace exposes only the four settled product entries', async ({ page, baseURL }) => {
  const entries = [
    ['/home', 'New instruction'],
    ['/deals', 'Deals'],
    ['/vault', 'Vault'],
    ['/firm-intelligence', 'Firm Intelligence'],
  ] as const;
  for (const [path, label] of entries) {
    await page.goto(`${baseURL}${path}`);
    await expect(page).toHaveURL(new RegExp(`${path.replace('/', '\\/')}(?:[?#]|$)`));
    await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  }
  await expect(page.getByText('Professional Work', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Brief', { exact: true })).toHaveCount(0);
});

test('Deals is a quiet index that opens the Assistant in Deal context', async ({ page }) => {
  const dealsTable = page.getByRole('table', { name: 'Deals' });
  await expect(dealsTable).toBeVisible();
  await expect(dealsTable.getByRole('columnheader').allTextContents()).resolves.toEqual([
    'Deal',
    'Property or matter',
    'Deal type',
  ]);
  await expect(page.getByText('Stage', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Critical date', { exact: true })).toHaveCount(0);

  const firstDeal = dealsTable.getByRole('row').nth(1).getByRole('button').first();
  await firstDeal.click();
  await expect(page).toHaveURL(/\/deals\/[^/?]+$/);
  const dealScreen = page.locator('[data-workspace-screen="deals"]:not([aria-hidden="true"])');
  await expect(page.getByRole('button', { name: 'Select a Deal' })).toHaveCount(0);
  await expect(dealScreen.getByPlaceholder('Give Cyrenza an instruction…')).toBeVisible();
  await expect(page.getByText('Overview', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Deal Room', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Decisions', { exact: true })).toHaveCount(0);
});

test('historical manual Deal links open the same Assistant', async ({ page }) => {
  await page.goto('/deals/new?mode=manual');
  await expect(page.getByRole('heading', { name: 'Bring a Deal to Cyrenza' })).toBeVisible();
  await expect(page.getByPlaceholder('Bring the Deal context and tell the Assistant what you need…')).toBeVisible();
  await expect(page.getByRole('form', { name: 'Bring a Deal to Cyrenza' })).toHaveCount(0);
});

test('Bring a Deal defaults to the Assistant, not a setup workflow', async ({ page }) => {
  await page.goto('/deals/new');
  await expect(page.getByRole('heading', { name: 'Bring a Deal to Cyrenza' })).toBeVisible();
  await expect(page.getByPlaceholder('Bring the Deal context and tell the Assistant what you need…')).toBeVisible();
  await expect(page.getByText('Commercial stage', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Owner', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Amount', { exact: true })).toHaveCount(0);
});
