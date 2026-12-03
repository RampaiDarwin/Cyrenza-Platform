import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CitedSourcePreview } from '@/components/workspace/CitedSourcePreview';
import { ApiError } from '@/lib/api/errors';
import { validCellRange } from '@/lib/source-location';
import * as XLSX from 'xlsx';

const mocks = vi.hoisted(() => ({ file: vi.fn(), download: vi.fn(), versions: vi.fn() }));
vi.mock('@/lib/api', () => ({ vaultApi: { getFile: mocks.file, downloadFile: mocks.download, listVersions: mocks.versions } }));
vi.mock('@/components/workspace/DocumentRenderer', () => ({ DocumentRenderer: () => <p>Available file preview</p> }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.file.mockResolvedValue({ mime_type: 'text/plain', version: 2 });
  mocks.download.mockResolvedValue({ text: async () => 'Offer terms\nDebt yield: 8.2%\nMaturity: five years' });
  mocks.versions.mockResolvedValue([]);
});
afterEach(cleanup);

it('opens and marks the exact quoted passage when it is present', async () => {
  render(<CitedSourcePreview fileId="controlled-file" title="Controlled terms" location={{ quote: 'Debt yield: 8.2%' }} />);
  expect(await screen.findByText('Debt yield: 8.2%')).toHaveProperty('tagName', 'MARK');
  expect(mocks.download).toHaveBeenCalledWith('controlled-file');
});

it('does not present current bytes as a cited older version', async () => {
  mocks.versions.mockResolvedValue([{ version: 3, is_latest: true, file_id: 'controlled-file' }]);
  mocks.file.mockResolvedValue({ mime_type: 'text/plain', version: 3 });
  render(<CitedSourcePreview fileId="controlled-file" title="Controlled terms" location={{ version: 2, quote: 'Debt yield: 8.2%' }} />);
  expect(await screen.findByText(/Cited version 2 could not be verified/)).toBeVisible();
  expect(screen.queryByText('Debt yield: 8.2%')).not.toBeInTheDocument();
  expect(screen.getByText('Available file preview')).toBeVisible();
});

it('opens the exact retained older file even when its replacement is newer', async () => {
  mocks.file.mockResolvedValue({ mime_type: 'text/plain', version: 2, is_latest: false });
  mocks.versions.mockResolvedValue([{ version: 3, is_latest: true, file_id: 'newer-file' }]);
  render(<CitedSourcePreview fileId="retained-file-v2" title="Controlled terms" location={{ version: 2, quote: 'Debt yield: 8.2%' }} />);
  expect(await screen.findByText('Debt yield: 8.2%')).toHaveProperty('tagName', 'MARK');
  expect(mocks.download).toHaveBeenCalledWith('retained-file-v2');
  expect(mocks.versions).not.toHaveBeenCalled();
});

it('clears source content after access is revoked', async () => {
  const { rerender } = render(<CitedSourcePreview fileId="controlled-file" title="Controlled terms" location={{ quote: 'Debt yield: 8.2%' }} />);
  await screen.findByText('Debt yield: 8.2%');
  mocks.file.mockRejectedValue(new ApiError('Denied', 'E4000', 403));
  rerender(<CitedSourcePreview fileId="controlled-file" title="Controlled terms" location={{ quote: 'Revised basis' }} />);
  expect(await screen.findByRole('alert')).toHaveTextContent('no longer available');
  await waitFor(() => expect(screen.queryByText('Debt yield: 8.2%')).not.toBeInTheDocument());
});

it('opens a cited sheet and highlights the exact cell range', async () => {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
    ['Item', 'Value'], ['Debt yield', '8.2%'], ['Term', 'Five years'],
  ]), 'Terms');
  const bytes = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  mocks.file.mockResolvedValue({ mime_type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  mocks.download.mockResolvedValue({ arrayBuffer: async () => bytes });
  render(<CitedSourcePreview fileId="controlled-file" title="Controlled workbook" location={{ sheet: 'Terms', range: 'B2' }} />);
  const table = await screen.findByRole('table', { name: 'Source: Terms' });
  expect(table.querySelector('[aria-label="B2"]')).toHaveAttribute('data-cited', 'true');
  expect(table.querySelector('[aria-label="B2"]')).toHaveTextContent('8.2%');
  expect(table.querySelector('[aria-label="A2"]')).toHaveAttribute('data-cited', 'false');
});

it('keeps the table when source storage fails and offers a retry', async () => {
  mocks.download.mockRejectedValue(new ApiError('Storage failed', 'E1002', 503));
  render(<CitedSourcePreview fileId="controlled-file" title="Controlled terms" location={{ quote: 'Debt yield: 8.2%' }} />);
  expect(await screen.findByRole('alert')).toHaveTextContent('could not be opened');
  expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
  expect(screen.queryByText('Debt yield: 8.2%')).not.toBeInTheDocument();
});

it('only accepts specific A1 cell addresses and ranges', () => {
  expect(validCellRange('B3:C8')).toBe(true);
  expect(validCellRange('$AA$12')).toBe(true);
  expect(validCellRange('B0:C8')).toBe(false);
  expect(validCellRange('A1:__proto__')).toBe(false);
});
