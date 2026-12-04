'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { vaultApi } from '@/lib/api';
import { ApiError } from '@/lib/api/errors';
import { sourceLocationLabel, validCellRange, type SourceLocation } from '@/lib/source-location';
import { DocumentRenderer } from './DocumentRenderer';

const CitedPdfPage = dynamic(() => import('./CitedPdfPage'), { ssr: false });
type WorkbookPreview = { sheet: string; rows: { number: number; cells: { address: string; value: string; cited: boolean }[] }[] };
type Preview = { blob: Blob; mime: string; bytes?: Uint8Array; text?: string; workbook?: WorkbookPreview; fallback?: string };

/** Uses authenticated file reads, never a public embed or invented source URL. */
export function CitedSourcePreview({ fileId, title, location }: { fileId: string; title: string; location: SourceLocation }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const targetRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    setPreview(null);
    setError(null);
    async function load() {
      const metadata = await vaultApi.getFile(fileId);
      if (metadata.id && metadata.id !== fileId) throw new Error('The source identity could not be verified.');
      const blob = await vaultApi.downloadFile(fileId);
      const mime = metadata.mime_type || blob.type;
      const result: Preview = { blob, mime };
      // Each retained version has its own file ID. Verify the requested ID's
      // metadata, not the latest member of its replacement chain.
      const version = metadata.version;
      if (location.version && version !== location.version) {
        result.fallback = `Only the available file can be opened. Cited version ${location.version} could not be verified; its location may have changed.`;
      } else if (mime === 'application/pdf' && location.page) {
        result.bytes = new Uint8Array(await blob.arrayBuffer());
      } else if (/spreadsheet|excel|csv/.test(mime) && location.sheet) {
        const XLSX = await import('xlsx');
        const workbook = XLSX.read(await blob.arrayBuffer(), { type: 'array' });
        const sheet = workbook.Sheets[location.sheet];
        const used = sheet?.['!ref'] ? XLSX.utils.decode_range(sheet['!ref']) : null;
        const hasRange = validCellRange(location.range);
        const range = hasRange ? XLSX.utils.decode_range(location.range!.replace(/\$/g, '').toUpperCase()) : used;
        if (location.range && !hasRange) result.fallback = 'The cited cell range could not be verified. Showing the cited sheet instead.';
        if (!sheet || !used || !range || range.s.r > range.e.r || range.s.c > range.e.c || range.e.r > used.e.r || range.e.c > used.e.c) {
          result.fallback = 'Only the file can be opened. The cited sheet or range was not found in this version.';
        } else {
          // Show the exact cited cells with a little surrounding evidence,
          // retaining original row numbers and cell addresses, including blanks.
          const rows: WorkbookPreview['rows'] = [];
          const lastRow = Math.min(range.e.r + (hasRange ? 2 : 0), used.e.r, range.s.r + 199);
          const lastColumn = Math.min(range.e.c + (hasRange ? 1 : 0), used.e.c, range.s.c + 49);
          for (let r = Math.max(0, range.s.r - (hasRange ? 2 : 0)); r <= lastRow; r++) {
            const cells: WorkbookPreview['rows'][number]['cells'] = [];
            for (let c = Math.max(0, range.s.c - (hasRange ? 1 : 0)); c <= lastColumn; c++) {
              const address = XLSX.utils.encode_cell({ r, c });
              cells.push({ address, value: sheet[address] ? XLSX.utils.format_cell(sheet[address]) : '', cited: Boolean(hasRange && r >= range.s.r && r <= range.e.r && c >= range.s.c && c <= range.e.c) });
            }
            rows.push({ number: r + 1, cells });
          }
          result.workbook = { sheet: location.sheet, rows };
          if (lastRow < range.e.r || lastColumn < range.e.c) result.fallback = hasRange
            ? 'Showing the start of the cited range (up to 200 rows and 50 columns). Download the file to inspect the full range.'
            : 'Showing the start of the cited sheet (up to 200 rows and 50 columns). Download the file to inspect the full sheet.';
        }
      } else if (mime.startsWith('text/') && !/html|csv/.test(mime) && location.quote) {
        const text = await blob.text();
        if (text.includes(location.quote)) result.text = text;
        else result.fallback = 'Only the file can be opened. The quoted passage was not found in this version.';
      } else if (location.page || location.sheet || location.range || location.quote) {
        result.fallback = 'Only the file can be opened. An exact location is not available in this preview.';
      }
      if (!disposed) setPreview(result);
    }
    void load().catch((cause) => {
      if (disposed) return;
      setPreview(null);
      setError(cause instanceof ApiError && [401, 403, 404, 410].includes(cause.status || 0)
        ? 'This source is no longer available to you. No file content is shown.'
        : 'The source could not be opened. Your table and conversation have been kept. Try again.');
    });
    return () => { disposed = true; };
  }, [fileId, location, attempt]);
  useEffect(() => {
    const target = targetRef.current?.querySelector('mark, [data-cited="true"]');
    if (target && 'scrollIntoView' in target) target.scrollIntoView({ block: 'center', inline: 'center' });
  }, [preview]);
  if (error) return <div role="alert" className="space-y-3 py-4 text-sm"><p>{error}</p><button type="button" className="underline" onClick={() => setAttempt(a => a + 1)}>Try again</button></div>;
  if (!preview) return <p role="status" className="py-4 text-sm text-muted-foreground">Opening source…</p>;
  const quoteStart = preview.text?.indexOf(location.quote || '') ?? -1;
  return <div className="space-y-3 py-4" ref={targetRef}>
    <p className="text-xs text-muted-foreground">{sourceLocationLabel(location) || 'Cited source'}{location.version ? ` · Version ${location.version}` : ''}</p>
    {preview.fallback && <p role="status" className="border-l-2 border-border pl-3 text-sm">{preview.fallback}</p>}
    {preview.bytes && location.page ? <CitedPdfPage bytes={preview.bytes} page={location.page} />
      : preview.workbook ? <div className="overflow-auto"><table aria-label={`Source: ${preview.workbook.sheet}`} className="w-full border-collapse text-sm"><tbody>{preview.workbook.rows.map(row => <tr key={row.number}><th className="border border-border px-2 text-muted-foreground">{row.number}</th>{row.cells.map(cell => <td key={cell.address} data-cited={cell.cited} aria-label={cell.address} className={`whitespace-pre-wrap border border-border px-3 py-2 ${cell.cited ? 'bg-amber-100 text-black dark:bg-amber-950 dark:text-foreground' : ''}`}><span className="block text-[10px] text-muted-foreground">{cell.address}</span>{cell.value || '—'}</td>)}</tr>)}</tbody></table></div>
      : preview.text !== undefined && quoteStart >= 0 ? <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{preview.text.slice(0, quoteStart)}<mark>{location.quote}</mark>{preview.text.slice(quoteStart + location.quote!.length)}</pre>
      : <DocumentRenderer blob={preview.blob} mimeType={preview.mime} title={title} />}
  </div>;
}
