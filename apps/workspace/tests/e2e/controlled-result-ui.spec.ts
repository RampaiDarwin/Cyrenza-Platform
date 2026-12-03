import { expect, test } from '@playwright/test';
import * as XLSX from 'xlsx';

function controlledPdf(): Buffer {
  const content = ['Fixture page one', 'Debt yield 7.5%'].map(line => `BT /F1 18 Tf 72 700 Td (${line}) Tj ET`);
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 7 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${content[0].length} >>\nstream\n${content[0]}\nendstream`,
    `<< /Length ${content[1].length} >>\nstream\n${content[1]}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((body, index) => { offsets.push(Buffer.byteLength(pdf)); pdf += `${index + 1} 0 obj\n${body}\nendobj\n`; });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(offset => { pdf += `${String(offset).padStart(10, '0')} 00000 n \n`; });
  pdf += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf);
}

// Presentation fixture only. This route has no authenticated workspace layout,
// and every source request is fulfilled in this browser process. It is not a
// live Assistant, Standard, storage, or access-control acceptance journey.
test('controlled UI fixture: source, correction, interruption, and access states', async ({ page }) => {
  const unexpectedRequests: string[] = [];
  let currentEvidence = '8.2%';
  let sourceStorageFails = false;
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['Item', 'Value'], ['NOI', 'Net operating income 2.5m']]), 'Terms');
  const workbookBytes = Buffer.from(XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer);
  await page.route('**/api/backend/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (request.method() !== 'GET') {
      unexpectedRequests.push(`${request.method()} ${path}`);
      return route.abort();
    }
    if (path.endsWith('/vault/files/fixture-source')) {
      return route.fulfill({ json: { file_id: 'fixture-source', filename: 'Controlled term sheet.txt', mime_type: 'text/plain', size_bytes: 50 } });
    }
    if (path.endsWith('/vault/files/fixture-source/download')) {
      if (sourceStorageFails) return route.fulfill({ status: 503, json: { detail: 'Controlled storage failure' } });
      return route.fulfill({ status: 200, contentType: 'text/plain', body: `CONTROLLED FIXTURE ONLY\nDebt yield: ${currentEvidence}\n` });
    }
    if (path.endsWith('/vault/files/fixture-sheet')) {
      return route.fulfill({ json: { file_id: 'fixture-sheet', filename: 'Controlled workbook.xlsx', mime_type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' } });
    }
    if (path.endsWith('/vault/files/fixture-sheet/download')) {
      return route.fulfill({ status: 200, contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', body: workbookBytes });
    }
    if (path.endsWith('/vault/files/fixture-pdf')) {
      return route.fulfill({ json: { file_id: 'fixture-pdf', filename: 'Controlled proposal.pdf', mime_type: 'application/pdf' } });
    }
    if (path.endsWith('/vault/files/fixture-pdf/download')) {
      return route.fulfill({ status: 200, contentType: 'application/pdf', body: controlledPdf() });
    }
    unexpectedRequests.push(`${request.method()} ${path}`);
    return route.abort();
  });

  await page.goto('/dev-ui-fixture');
  await expect(page.getByText('Synthetic values. No account or backend data.')).toBeVisible();
  const prose = page.getByRole('region', { name: 'Controlled Assistant response' });
  await expect(prose).toContainText('The supplied term sheet supports a debt yield');
  await prose.getByRole('button', { name: '1', exact: true }).click();
  const source = page.getByRole('dialog', { name: 'Document preview: Controlled term sheet.txt' });
  await expect(source.locator('mark')).toHaveText('Debt yield: 8.2%');
  await source.getByRole('button', { name: 'Close document preview' }).click();
  await expect(source).toHaveCount(0);
  sourceStorageFails = true;
  await prose.getByRole('button', { name: '1', exact: true }).click();
  await expect(source.getByRole('alert')).toContainText('could not be opened');
  sourceStorageFails = false;
  await source.getByRole('button', { name: 'Try again' }).click();
  await expect(source.locator('mark')).toHaveText('Debt yield: 8.2%');
  await prose.getByRole('button', { name: 'Open controlled result document' }).click();
  const resultDocument = page.getByRole('dialog', { name: 'Controlled result document' });
  await expect(resultDocument).toContainText('Harbor debt yield: 8.2%');
  await resultDocument.getByRole('button', { name: 'Close document' }).click();
  const table = page.getByRole('table', { name: 'Controlled lender comparison' });
  await expect(table).toBeVisible();
  await table.getByRole('button', { name: '8.2%' }).click();
  await expect(page.getByRole('region', { name: 'Selected cell details' })).toContainText('Debt yield is net operating income');
  await page.getByRole('button', { name: 'Controlled term sheet.txt', exact: true }).click();
  await expect(source.locator('mark')).toHaveText('Debt yield: 8.2%');

  await table.getByRole('button', { name: 'Term sheet', exact: true }).click();
  await page.getByRole('button', { name: 'Controlled workbook.xlsx', exact: true }).click();
  await expect(page.getByRole('table', { name: 'Source: Terms' }).locator('[aria-label="B2"]')).toHaveAttribute('data-cited', 'true');
  await table.getByRole('button', { name: '7.5%', exact: true }).click();
  await page.getByRole('button', { name: 'Controlled proposal.pdf', exact: true }).click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await table.getByRole('button', { name: '8.2%', exact: true }).click();

  currentEvidence = '8.8%';
  await page.getByRole('button', { name: 'revised', exact: true }).click();
  await expect(table.getByRole('button', { name: '8.8%' })).toBeVisible();
  await expect(table.getByRole('button', { name: '8.8%' })).toHaveAttribute('aria-pressed', 'true');
  await table.getByRole('button', { name: '8.8%' }).click();
  await page.getByRole('button', { name: 'Controlled term sheet.txt', exact: true }).click();
  await expect(source.locator('mark')).toHaveText('Debt yield: 8.8%');

  await page.getByRole('button', { name: 'stale', exact: true }).click();
  await expect(table.getByText('Out of date')).toBeVisible();
  await page.getByRole('button', { name: 'missing', exact: true }).click();
  await expect(table.getByRole('button', { name: 'Not established', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'failed', exact: true }).click();
  await expect(table.getByRole('button', { name: /Unavailable/ })).toBeVisible();

  await page.getByRole('button', { name: 'interrupted', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Showing the last retrieved values');
  await expect(table).toBeVisible();
  await page.getByRole('button', { name: 'revoked', exact: true }).click();
  await expect(page.getByText('Tabular unavailable')).toBeVisible();
  await expect(table).toHaveCount(0);
  await expect(source).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Tabular unavailable')).toBeVisible();
  expect(unexpectedRequests).toEqual([]);
});
