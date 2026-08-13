import { expect, test as setup, type BrowserContext, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const preparerAuthFile = path.resolve('.auth/cyrenza-user.json');
const approverAuthFile = path.resolve('.auth/cyrenza-approver.json');

async function captureSession(
  page: Page,
  context: BrowserContext,
  baseURL: string | undefined,
  authFile: string,
) {
  if (process.env.CYRENZA_E2E_CAPTURE_AUTH !== '1') {
    throw new Error(
      'Set CYRENZA_E2E_CAPTURE_AUTH=1 when intentionally refreshing the local Auth0 session.',
    );
  }

  await page.goto(`${baseURL}/deals`);
  await page.waitForURL((url) => (
    url.origin === new URL(baseURL!).origin && url.pathname === '/deals'
  ), { timeout: 180_000 });
  await expect(page.getByText('Active transactions, underwriting progress, and decision records.')).toBeVisible();
  await mkdir(path.dirname(authFile), { recursive: true });
  await context.storageState({ path: authFile });
}

setup('capture a real Cyrenza Auth0 session', async ({ page, context, baseURL }, testInfo) => {
  const authFile = testInfo.project.name === 'approver-auth-setup'
    ? approverAuthFile
    : preparerAuthFile;
  await captureSession(page, context, baseURL, authFile);
});
