import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`controlled ${theme} account and attachment menus retain their size and share readable rows`, async ({ page, baseURL }, testInfo) => {
    test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
    await page.emulateMedia({ colorScheme: theme });
    await page.route('**/api/backend/**', (route) => {
      if (!['GET', 'HEAD'].includes(route.request().method())) throw new Error('Unexpected menu test write');
      return route.continue();
    });

    await page.goto('/home');
    const account = page.getByRole('button', { name: 'Demo Professional', exact: true });
    await account.click();
    const settings = page.getByRole('button', { name: 'Settings', exact: true });
    await expect(settings).toBeVisible();
    await expect(settings).toHaveCSS('font-size', '14px');
    expect((await settings.boundingBox())!.height).toBeGreaterThanOrEqual(32);
    const profileMenu = page.locator('.dropdown-reveal').filter({ has: settings });
    expect((await profileMenu.boundingBox())!.width).toBe(256);
    await page.screenshot({ path: testInfo.outputPath('account-menu.png') });
    await account.click();

    const attach = page.getByRole('button', { name: 'Attach files', exact: true });
    await attach.focus();
    await page.keyboard.press('Enter');
    const attachMenu = page.getByRole('menu', { name: 'Attach files' });
    const upload = attachMenu.getByRole('menuitem', { name: 'Upload file' });
    await expect(upload).toBeVisible();
    await expect(upload).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(attachMenu.getByRole('menuitem', { name: 'Upload folder', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(attachMenu).toHaveCount(0);
    await expect(attach).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(upload).toHaveCSS('font-size', '14px');
    expect((await attachMenu.boundingBox())!.width).toBe(256);
    expect((await upload.boundingBox())!.height).toBeGreaterThanOrEqual(32);
    await page.screenshot({ path: testInfo.outputPath('attach-menu.png') });

  });
}
