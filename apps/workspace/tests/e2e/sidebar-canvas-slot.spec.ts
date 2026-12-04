import { expect, test, type Page } from '@playwright/test';

async function controlledSidebar(page: Page, theme: 'light' | 'dark') {
  await page.addInitScript((selectedTheme) => {
    localStorage.setItem('theme', selectedTheme);
    if (!localStorage.getItem('cyrenza-ui')) localStorage.setItem('cyrenza-ui', JSON.stringify({
      state: { theme: selectedTheme, sidebar: { isCollapsed: false, width: 280 } }, version: 0,
    }));
  }, theme);
  await page.route('**/api/backend/**', async route => {
    const request = route.request();
    if (!['GET', 'HEAD'].includes(request.method())) throw new Error(`Unexpected fixture write: ${request.method()}`);
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/conversations') || path.endsWith('/collections')) return route.fulfill({ json: [] });
    if (path.endsWith('/users/me')) return route.fulfill({ json: {
      user_id: 'controlled-sidebar-profile', email: 'controlled-ui@example.test', role: 'owner',
      profile: { first_name: 'CONTROLLED', last_name: 'UI FIXTURE' }, preferences: { theme },
    } });
    return route.continue();
  });
}

for (const theme of ['light', 'dark'] as const) {
  test(`controlled ${theme} shell: the toggle stays at its closed-state position while the sidebar opens`, async ({ page, baseURL }, testInfo) => {
    test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
    await page.setViewportSize({ width: 1600, height: 1000 });
    await controlledSidebar(page, theme);
    await page.goto('/home');
    const sidebar = page.locator('[data-workspace-sidebar]');
    const canvas = page.locator('.workspace-canvas');
    const slot = page.locator('.workspace-sidebar-toggle');
    await expect(slot.getByRole('button', { name: 'Collapse sidebar', exact: true })).toBeVisible();
    await expect(sidebar).toHaveCSS('width', '280px');
    await expect(sidebar.getByRole('button', { name: /sidebar/, exact: false })).toHaveCount(0);
    const openSlotBox = (await slot.boundingBox())!;
    expect(openSlotBox.x).toBe(9);
    expect(openSlotBox.y).toBe(14);
    const sidebarBox = (await sidebar.boundingBox())!;
    const logoBox = (await sidebar.locator('[data-workspace-firm-logo]').boundingBox())!;
    expect(logoBox.x).toBeGreaterThan(sidebarBox.x + sidebarBox.width / 2);
    expect(logoBox.x + logoBox.width).toBeLessThanOrEqual(sidebarBox.x + sidebarBox.width);
    await page.screenshot({ path: testInfo.outputPath('sidebar-open.png') });
    await page.screenshot({ path: testInfo.outputPath('header-closeup.png'), clip: {
      x: 0, y: 6, width: 520, height: 80,
    } });

    await slot.getByRole('button', { name: 'Collapse sidebar', exact: true }).click();
    await expect(sidebar).toHaveCSS('width', '0px');
    await expect(sidebar).toHaveAttribute('inert', '');
    await expect(page.getByRole('navigation')).toHaveCount(0);
    await expect(slot.getByRole('button', { name: 'Expand sidebar', exact: true })).toBeVisible();
    await expect.poll(async () => Math.round((await canvas.boundingBox())!.x)).toBe(6);
    await expect.poll(async () => Math.round((await canvas.boundingBox())!.width)).toBe(1588);
    const canvasBox = (await canvas.boundingBox())!;
    const slotBox = (await slot.boundingBox())!;
    expect(Math.round(slotBox.x - canvasBox.x)).toBe(3);
    expect(Math.round(slotBox.y - canvasBox.y)).toBe(8);
    expect(slotBox.width).toBe(40);
    expect(slotBox.height).toBe(40);
    expect(slotBox.x).toBe(openSlotBox.x);
    expect(slotBox.y).toBe(openSlotBox.y);
    const toggleBox = (await slot.getByRole('button', { name: 'Expand sidebar', exact: true }).boundingBox())!;
    const titleBox = (await page.getByRole('banner').getByRole('button', { name: 'New instruction', exact: true }).boundingBox())!;
    const iconBox = (await slot.locator('svg').boundingBox())!;
    expect(titleBox.x - iconBox.x - iconBox.width).toBe(12);
    expect(Math.abs(titleBox.y + titleBox.height / 2 - toggleBox.y - toggleBox.height / 2)).toBeLessThan(0.5);
    await expect(slot).toHaveCSS('box-shadow', 'none');
    await expect(canvas).toHaveCSS('mask-image', 'none');
    await expect(canvas).toHaveCSS('border-width', '1px');
    await expect(page.locator('.workspace-sidebar-pocket-contour')).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath('sidebar-hidden.png') });
    await page.reload();
    await expect(slot.getByRole('button', { name: 'Expand sidebar', exact: true })).toBeVisible();
    await expect(sidebar).toHaveCSS('width', '0px');
    await page.keyboard.press('Meta+Backslash');
    await expect(slot.getByRole('button', { name: 'Collapse sidebar', exact: true })).toBeVisible();
    await expect(sidebar).toHaveCSS('width', '280px');
    await page.goto('/settings');
    await expect(page.getByRole('tablist', { name: 'Settings sections' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Account settings' })).toBeVisible();
    await expect(slot.getByRole('button', { name: 'Collapse sidebar', exact: true })).toBeVisible();
  });
}

test('controlled mobile shell: the toggle stays at the far left while the panel slides without squeezing content', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
  await page.setViewportSize({ width: 390, height: 844 });
  await controlledSidebar(page, 'light');
  await page.goto('/home');
  const canvas = page.locator('.workspace-canvas');
  const sidebar = page.locator('[data-workspace-sidebar]');
  const slot = page.locator('.workspace-sidebar-toggle');
  await expect(slot.getByRole('button', { name: 'Expand sidebar', exact: true })).toBeVisible();
  await expect(sidebar).toHaveCSS('width', '0px');
  const initialWidth = (await canvas.boundingBox())!.width;
  await slot.getByRole('button', { name: 'Expand sidebar', exact: true }).click();
  await expect(sidebar).toHaveCSS('width', '280px');
  await expect(slot.getByRole('button', { name: 'Collapse sidebar', exact: true })).toBeVisible();
  expect((await canvas.boundingBox())!.width).toBe(initialWidth);
  const toggle = (await slot.boundingBox())!;
  expect(toggle.x).toBe(9);
  expect(toggle.y).toBe(14);
  expect(toggle.x + toggle.width).toBeLessThanOrEqual(390);
  await page.screenshot({ path: testInfo.outputPath('mobile-drawer.png') });
  await page.setViewportSize({ width: 320, height: 844 });
  await expect(sidebar).toHaveCSS('width', '256px');
  const narrowToggle = (await slot.boundingBox())!;
  expect(narrowToggle.x + narrowToggle.width).toBeLessThanOrEqual(314);
  await slot.getByRole('button', { name: 'Collapse sidebar', exact: true }).click();
  await expect(sidebar).toHaveCSS('width', '0px');
  await expect(slot.getByRole('button', { name: 'Expand sidebar', exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('mobile-hidden.png') });
  await page.goto('/settings');
  await expect(page.getByRole('region', { name: 'Account settings' })).toBeVisible();
  const tabs = (await page.getByRole('tablist', { name: 'Settings sections' }).boundingBox())!;
  const closedToggle = (await slot.boundingBox())!;
  expect(tabs.x).toBeGreaterThan(closedToggle.x + closedToggle.width);
});
