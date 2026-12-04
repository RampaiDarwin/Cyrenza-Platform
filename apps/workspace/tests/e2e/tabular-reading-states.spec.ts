import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1280, height: 800 } });

test('controlled wide multi-page table preserves scroll and selection through committed updates', async ({ page, baseURL }, testInfo) => {
  test.skip(new URL(baseURL!).port !== '3003', 'Use the isolated release frontend.');
  const workspace = '647f944e-4ad4-4c9b-8992-252ed15a2987';
  const id = 'controlled-wide-table';
  let revised = false;
  const offsets: number[] = [];
  await page.addInitScript((id) => {
    const original = window.fetch.bind(window);
    let current: ReadableStreamDefaultController<Uint8Array> | undefined;
    Object.assign(window, { __readingUpdate: () => current?.enqueue(new TextEncoder().encode(`event: tabular_changed\ndata: {"tabular_id":"${id}"}\n\n`)) });
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (!url.endsWith(`/tabular/${id}/updates`)) return original(input, init);
      return Promise.resolve(new Response(new ReadableStream<Uint8Array>({ start(controller) {
        current = controller;
        controller.enqueue(new TextEncoder().encode(`event: tabular_changed\ndata: {"tabular_id":"${id}"}\n\n`));
        init?.signal?.addEventListener('abort', () => { try { controller.close(); } catch { /* closed */ } });
      } }), { headers: { 'Content-Type': 'text/event-stream' } }));
    };
  }, id);
  const longValue = 'A retained source passage with the full property description and conditions that remain readable when inspected, including the final words: exact retained condition.';
  const columns = [{ id: 'date', label: 'Stated expiry', data_type: 'date' }, { id: 'cost', label: 'Cost', data_type: 'currency', format_config: { currency: 'USD' } },
    { id: 'area', label: 'Area', data_type: 'area', format_config: { unit: 'SF' } }, { id: 'missing', label: 'Unconfirmed fee', data_type: 'currency', format_config: { currency: 'USD' } },
    { id: 'terms', label: 'Recorded terms', data_type: 'text' }, ...Array.from({ length: 6 }, (_, n) => ({ id: `field-${n}`, label: `Recorded field ${n}`, data_type: 'number' }))];
  await page.route('**/api/backend/**', (route) => {
    const request = route.request(); const url = new URL(request.url()); const path = url.pathname;
    if (!['GET', 'HEAD'].includes(request.method())) throw new Error('Table reading cannot mutate fixture work.');
    if (path.endsWith('/conversations') || path.endsWith('/collections')) return route.fulfill({ json: [] });
    if (path.endsWith('/collections/selection')) return route.fulfill({ json: { collection_id: null, source: 'explicit_none' } });
    const summary = { id, workspace_id: workspace, title: 'CONTROLLED multi-page reading', row_subject_type: 'proposal', subject_label: 'Proposal', status: 'completed', version: revised ? 2 : 1 };
    if (path.endsWith(`/tabular/${id}`)) return route.fulfill({ json: summary });
    if (path.endsWith(`/tabular/${id}/grid`)) {
      const offset = Number(url.searchParams.get('offset') || 0); offsets.push(offset);
      const rows = Array.from({ length: offset ? 80 : 100 }, (_, n) => ({ id: `proposal-${offset + n}`, label: `Controlled proposal ${offset + n + 1}` }));
      return route.fulfill({ json: { tabular: summary, columns, rows, total_rows: 180, offset, limit: 100, cells: rows.flatMap((row, n) => columns.map((column) => ({
        id: `${row.id}:${column.id}`, row_id: row.id, column_id: column.id, value: column.id === 'date' ? '2030-01-15' : column.id === 'cost' ? revised ? 120 : 100
          : column.id === 'area' ? 12500 : column.id === 'missing' ? null : column.id === 'terms' ? longValue : n,
        sources: [], is_stale: false, result_kind: 'value', execution_status: 'completed', revision_number: revised ? 2 : 1,
      }))) } });
    }
    return route.continue();
  });
  await page.goto(`/tabular/${id}`);
  await page.getByRole('button', { name: 'Close Cyrenza', exact: true }).click();
  const grid = page.getByRole('table', { name: 'CONTROLLED multi-page reading' });
  await expect(grid.getByRole('button', { name: /15.*2030|2030.*15/ }).first()).toBeVisible();
  await expect(grid.getByRole('button', { name: '12,500 SF', exact: true }).first()).toBeVisible();
  await expect(grid.getByRole('button', { name: 'Not established', exact: true }).first()).toBeVisible();
  await expect(grid.getByRole('button', { name: 'USD 0.00', exact: true })).toHaveCount(0);
  await grid.getByRole('button', { name: longValue, exact: true }).first().click();
  const inspection = page.getByRole('region', { name: 'Selected cell details' });
  await expect(inspection).toContainText('exact retained condition.');
  await inspection.getByRole('button', { name: 'Close', exact: true }).click();
  const scroll = grid.locator('..');
  await scroll.evaluate((element) => { element.scrollTop = 500; element.scrollLeft = 220; });
  const target = grid.getByRole('row').filter({ hasText: 'Controlled proposal 20' }).getByRole('button', { name: 'USD 100.00', exact: true });
  await target.click();
  await inspection.getByRole('button', { name: 'Close', exact: true }).click();
  const before = await scroll.evaluate((element) => ({ top: element.scrollTop, left: element.scrollLeft }));
  revised = true;
  await page.evaluate(() => (window as unknown as { __readingUpdate: () => void }).__readingUpdate());
  await expect(grid.getByRole('row').filter({ hasText: 'Controlled proposal 20' }).getByRole('button', { name: 'USD 120.00', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const after = await scroll.evaluate((element) => ({ top: element.scrollTop, left: element.scrollLeft }));
  expect(Math.abs(after.top - before.top)).toBeLessThan(2);
  expect(Math.abs(after.left - before.left)).toBeLessThan(2);
  await page.getByRole('navigation', { name: 'Table pages', exact: true }).getByRole('button', { name: 'Next', exact: true }).click();
  await expect(grid).toContainText('Controlled proposal 101');
  expect(offsets).toContain(100);
  await expect(page.getByRole('navigation', { name: 'Table pages', exact: true })).toContainText('101–180 of 180');
  await expect(grid.locator('button[aria-pressed="true"]')).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('wide-table-page-two.png') });
});
