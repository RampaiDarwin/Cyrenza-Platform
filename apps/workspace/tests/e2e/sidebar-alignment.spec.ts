import { expect, test } from '@playwright/test';

test('controlled sidebar alignment: shared icon column and readable text baseline', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'light');
    localStorage.setItem('cyrenza-ui', JSON.stringify({ state: { sidebar: { isCollapsed: false, width: 280 } }, version: 0 }));
  });
  await page.route('**/api/backend/**', route => {
    const request = route.request();
    if (!['GET', 'HEAD'].includes(request.method())) throw new Error(`Unexpected fixture write: ${request.method()}`);
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/collections')) return route.fulfill({ json: [{ id: 'alignment-collection', name: 'CONTROLLED Collection',
      workspace_id: '2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc', deal_id: null }] });
    if (path.endsWith('/conversations')) return route.fulfill({ json: [{ conversation_id: 'alignment-history', title: 'CONTROLLED Instruction',
      message_count: 2, created_at: '2026-09-27T00:00:00Z', updated_at: '2026-09-27T00:00:00Z' }] });
    return route.continue();
  });
  await page.goto('/home');
  const navigation = page.getByRole('navigation').getByRole('button', { name: 'New instruction', exact: true });
  await expect(navigation).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const measurements = await page.evaluate(() => {
    const read = (element: Element) => {
      const style = getComputedStyle(element);
      const rectangle = element.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(element);
      const textRectangle = range.getBoundingClientRect();
      const canvas = document.createElement('canvas').getContext('2d')!;
      canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const metrics = canvas.measureText(element.textContent || '');
      return { text: element.textContent, rect: rectangle.toJSON(), textRect: textRectangle.toJSON(),
        actualAscent: metrics.actualBoundingBoxAscent, actualDescent: metrics.actualBoundingBoxDescent,
        fontAscent: metrics.fontBoundingBoxAscent, fontDescent: metrics.fontBoundingBoxDescent };
    };
    return {
      nav: read(document.querySelector('nav button > span')!),
      navIcon: document.querySelector('nav button svg')!.getBoundingClientRect().toJSON(),
      header: read(document.querySelector('header button')!),
      toggle: document.querySelector('.workspace-sidebar-toggle svg')!.getBoundingClientRect().toJSON(),
      collection: read(document.querySelector('[aria-label="CONTROLLED Collection"] > span:last-child')!),
      collectionIcon: document.querySelector('[aria-label="CONTROLLED Collection"] svg')!.getBoundingClientRect().toJSON(),
    };
  });
  expect(measurements.toggle.x).toBe(measurements.navIcon.x);
  expect(measurements.collectionIcon.x).toBe(measurements.navIcon.x);
  const collectionLabel = page.getByRole('region', { name: 'Collections' }).getByText('Collections', { exact: true });
  const collectionAction = page.getByRole('button', { name: 'New Collection', exact: true });
  const labelBox = (await collectionLabel.boundingBox())!;
  const actionBox = (await collectionAction.boundingBox())!;
  expect(Math.abs(labelBox.y + labelBox.height / 2 - actionBox.y - actionBox.height / 2)).toBeLessThan(0.5);
  const recents = page.getByRole('region', { name: 'Recents', exact: true });
  const recentLabelBox = (await recents.getByText('Recents', { exact: true }).boundingBox())!;
  const recentMenuBox = (await recents.getByRole('button', { name: 'Recents menu', exact: true }).boundingBox())!;
  expect(Math.abs(recentLabelBox.y + recentLabelBox.height / 2 - recentMenuBox.y - recentMenuBox.height / 2)).toBeLessThan(0.5);
  await testInfo.attach('rendered-alignment-metrics.json', { body: Buffer.from(JSON.stringify(measurements)), contentType: 'application/json' });
  await page.screenshot({ path: testInfo.outputPath('alignment-closeup.png'), clip: { x: 0, y: 10, width: 520, height: 310 } });
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click();
  const headerText = page.getByRole('banner').getByRole('button', { name: 'New instruction', exact: true });
  const icon = page.locator('.workspace-sidebar-toggle svg');
  await expect.poll(async () => {
    const textBox = (await headerText.boundingBox())!;
    const iconBox = (await icon.boundingBox())!;
    return textBox.x - iconBox.x - iconBox.width;
  }).toBe(12);
  await page.screenshot({ path: testInfo.outputPath('collapsed-header-closeup.png'), clip: { x: 0, y: 6, width: 260, height: 80 } });
});
