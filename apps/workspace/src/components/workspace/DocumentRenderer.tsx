/**
 * DocumentRenderer
 *
 * Self-contained client-side document renderer for Cyrenza artifacts and
 * vault files. Given a Blob + format/MIME, it chooses the appropriate
 * rendering path:
 *   - PDF/image  → object URL in an <iframe> / <img>
 *   - DOCX       → docx-preview (dynamic import)
 *   - XLSX/CSV   → SheetJS + styled HTML table grid
 *   - Text/MD    → <MarkdownRenderer>
 *   - JSON       → pretty-printed <pre>
 *
 * Used by [ArtifactFullViewModal] for the 90vw/90vh modal view. DocPanel
 * still owns its internal rendering for now; a follow-up pass can migrate
 * it to use this component too to fully remove duplication.
 */

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { CircleNotch as Loader2, FileText, DownloadSimple as Download } from '@phosphor-icons/react';
import * as XLSX from 'xlsx';
import { MarkdownRenderer } from '@/components/ui/feedback/markdown-renderer';
import DOMPurify from 'dompurify';

const PdfDocumentPreview = dynamic(() => import('./CitedPdfPage'), { ssr: false });

const DOCX_MIME_TYPES = [
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
];

const PPTX_MIME_TYPES = [
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-powerpoint',
];

const XLSX_MIME_TYPES = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/csv',
];

/**
 * Modern typography overrides for docx-preview output. docx-preview emits the
 * document's own fonts/sizes (Calibri/Times, tight spacing) which read as
 * dated. These selectors retypeset the rendered document in a contemporary
 * system stack with a clear heading hierarchy, comfortable measure, and clean
 * table styling — a 2026 work-product look. Scoped to `.docx-modern` so it
 * never leaks into the rest of the app.
 */
const DOCX_MODERN_CSS = `
.docx-modern {
  color: #1c1c20;
  font-size: 16px;
  line-height: 1.75;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
.docx-modern, .docx-modern span, .docx-modern p, .docx-modern li,
.docx-modern td, .docx-modern th, .docx-modern div, .docx-modern a {
  font-family: var(--font-sans) !important;
}
.docx-modern > :first-child { margin-top: 0 !important; }
.docx-modern p, .docx-modern li {
  font-size: 16px !important;
  line-height: 1.75 !important;
  color: #2a2a30 !important;
  margin: 0 0 0.95em !important;
}
.docx-modern h1, .docx-modern h2, .docx-modern h3, .docx-modern h4,
.docx-modern h1 *, .docx-modern h2 *, .docx-modern h3 *, .docx-modern h4 * {
  color: #0a0a0d !important;
  font-weight: 640 !important;
  letter-spacing: -0.018em !important;
}
.docx-modern h1 { font-size: 29px !important; line-height: 1.2 !important; font-weight: 680 !important; margin: 0 0 0.7em !important; }
.docx-modern h2 { font-size: 20px !important; line-height: 1.3 !important; margin: 1.9em 0 0.55em !important; padding-bottom: 0.3em !important; border-bottom: 1px solid #ededf0 !important; }
.docx-modern h3 { font-size: 16px !important; line-height: 1.4 !important; margin: 1.5em 0 0.35em !important; }
.docx-modern h4 { font-size: 12.5px !important; text-transform: uppercase !important; letter-spacing: 0.05em !important; color: #71717a !important; margin: 1.4em 0 0.4em !important; }
.docx-modern table {
  border-collapse: separate !important;
  border-spacing: 0 !important;
  width: 100% !important;
  margin: 1.4em 0 1.6em !important;
  font-size: 14px !important;
  border: 1px solid #e7e7ea !important;
  border-radius: 8px !important;
  overflow: hidden !important;
}
.docx-modern td, .docx-modern th {
  border-bottom: 1px solid #eeeef1 !important;
  border-right: 1px solid #eeeef1 !important;
  padding: 9px 13px !important;
  text-align: left !important;
  vertical-align: top !important;
  line-height: 1.55 !important;
}
.docx-modern tr td:last-child, .docx-modern tr th:last-child { border-right: 0 !important; }
.docx-modern tr:last-child td { border-bottom: 0 !important; }
.docx-modern th, .docx-modern thead td, .docx-modern tr:first-child td {
  background: #fafafa !important;
  font-weight: 600 !important;
  color: #18181b !important;
  border-bottom: 1px solid #e2e2e6 !important;
}
.docx-modern strong, .docx-modern b { font-weight: 640 !important; color: #0a0a0d !important; }
.docx-modern a { color: #2563eb !important; text-decoration: none !important; }
.docx-modern a:hover { text-decoration: underline !important; }
.docx-modern hr { border: 0 !important; border-top: 1px solid #ededf0 !important; margin: 2em 0 !important; }
.docx-modern ul, .docx-modern ol { margin: 0 0 1em !important; padding-left: 1.45em !important; }
.docx-modern li { margin: 0 0 0.35em !important; }
.docx-modern blockquote {
  margin: 1.2em 0 !important;
  padding: 0.15em 0 0.15em 1.1em !important;
  border-left: 3px solid #d4d4d8 !important;
  color: #52525b !important;
}
`;

interface SpreadsheetSheet {
  name: string;
  headers: string[];
  rows: (string | number | null)[][];
  colCount: number;
}

export interface DocumentRendererProps {
  /** Raw document bytes. Fetch from artifactsApi.getViewBlob() or vaultApi.downloadFile(). */
  blob: Blob | null;
  /** Artifact `format` field (markdown, html, json, pdf, docx, xlsx, txt...) or null if unknown. */
  format?: string | null;
  /** MIME type — used to choose the rendering path when `format` is missing. */
  mimeType?: string | null;
  /** Display title (used in error/loading states). */
  title?: string;
  /** Show a loading spinner (overrides blob-driven states). */
  isLoading?: boolean;
  /** Error message — rendered in place of the body. */
  error?: string | null;
  className?: string;
  /**
   * Publicly-reachable signed URL for the file. Required for pptx rendering
   * via Office Online embed (no client-side pptx library produces acceptable
   * fidelity for complex decks). Ignored for other formats.
   */
  publicUrl?: string | null;
}

/**
 * Guess the MIME type from a format string when a caller only knows one.
 */
function formatToMime(format?: string | null): string | null {
  if (!format) return null;
  const f = format.toLowerCase();
  if (f === 'pdf') return 'application/pdf';
  if (f === 'docx' || f === 'doc')
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (f === 'xlsx' || f === 'xls')
    return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (f === 'csv') return 'text/csv';
  if (f === 'json') return 'application/json';
  if (f === 'html') return 'text/html';
  if (f === 'markdown' || f === 'md') return 'text/markdown';
  if (f === 'txt' || f === 'plain') return 'text/plain';
  if (f === 'pptx' || f === 'ppt')
    return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  return null;
}

export function DocumentRenderer({
  blob,
  format,
  mimeType,
  title,
  isLoading,
  error,
  className,
  publicUrl,
}: DocumentRendererProps) {
  const [textContent, setTextContent] = useState<string | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [docxBlob, setDocxBlob] = useState<Blob | null>(null);
  const [spreadsheet, setSpreadsheet] = useState<{
    sheets: SpreadsheetSheet[];
    activeSheet: number;
  } | null>(null);
  const [pptxBlob, setPptxBlob] = useState<Blob | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const docxContainerRef = useRef<HTMLDivElement>(null);

  // Decide the effective MIME for rendering
  const effectiveMime = mimeType || formatToMime(format);

  // --------- Parse blob on change ---------
  useEffect(() => {
    if (!blob) {
      setTextContent(null);
      setPdfBytes(null);
      setDocxBlob(null);
      setPptxBlob(null);
      setSpreadsheet(null);
      setLocalError(null);
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        setObjectUrl(null);
      }
      return;
    }

    let cancelled = false;
    setIsParsing(true);
    setLocalError(null);
    setTextContent(null);
    setPdfBytes(null);
    setDocxBlob(null);
    setPptxBlob(null);
    setSpreadsheet(null);

    (async () => {
      try {
        const mime = effectiveMime || 'application/octet-stream';

        // PDF.js receives the bytes directly. Worker fetches of blob URLs can
        // fail in embedded browser contexts even when the file is authorized.
        if (mime === 'application/pdf') {
          const bytes = new Uint8Array(await blob.arrayBuffer());
          if (!cancelled) setPdfBytes(bytes);
        }
        // Images retain their ordinary object URL.
        else if (mime.startsWith('image/')) {
          const url = URL.createObjectURL(blob);
          if (cancelled) {
            URL.revokeObjectURL(url);
          } else {
            setObjectUrl(url);
          }
        }
        // DOCX — defer to docx-preview effect
        else if (DOCX_MIME_TYPES.includes(mime)) {
          if (!cancelled) setDocxBlob(blob);
        }
        // PPTX — no inline renderer; store blob for download prompt
        else if (PPTX_MIME_TYPES.includes(mime)) {
          if (!cancelled) setPptxBlob(blob);
        }
        // XLSX / CSV — parse with SheetJS
        else if (XLSX_MIME_TYPES.includes(mime)) {
          const arrayBuffer = await blob.arrayBuffer();
          if (cancelled) return;
          const workbook = XLSX.read(arrayBuffer, { type: 'array' });
          const sheets: SpreadsheetSheet[] = workbook.SheetNames.map((name) => {
            const sheet = workbook.Sheets[name];
            const jsonRows = XLSX.utils.sheet_to_json<(string | number | null)[]>(
              sheet,
              { header: 1, defval: '' },
            );
            const headers = (jsonRows[0] || []).map((h) => String(h ?? ''));
            const rows = jsonRows.slice(1);
            const colCount = Math.max(headers.length, ...rows.map((r) => r.length), 1);
            while (headers.length < colCount) headers.push('');
            const paddedRows = rows.map((r) => {
              const row = [...r];
              while (row.length < colCount) row.push('');
              return row;
            });
            return { name, headers, rows: paddedRows, colCount };
          });
          if (!cancelled) setSpreadsheet({ sheets, activeSheet: 0 });
        }
        // Text-like (markdown, json, plain, html, csv-as-text, etc.)
        else {
          const text = await blob.text();
          if (!cancelled) setTextContent(text);
        }
      } catch (err) {
        if (!cancelled) {
          setLocalError(
            err instanceof Error ? err.message : 'Failed to parse document for preview.',
          );
        }
      } finally {
        if (!cancelled) setIsParsing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // objectUrl intentionally excluded — it's a side effect of this effect,
    // cleanup happens in the dedicated unmount effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blob, effectiveMime]);

  // Revoke object URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Render docx-preview into the container when a docxBlob is present
  useEffect(() => {
    if (!docxBlob || !docxContainerRef.current) return;
    let cancelled = false;

    import('docx-preview').then(({ renderAsync }) => {
      if (cancelled || !docxContainerRef.current) return;
      docxContainerRef.current.innerHTML = '';
      renderAsync(docxBlob, docxContainerRef.current, undefined, {
        className: 'docx-preview',
        inWrapper: false,
        ignoreWidth: true,
        ignoreHeight: true,
        ignoreFonts: false,
        breakPages: false,
        ignoreLastRenderedPageBreak: true,
        experimental: true,
        trimXmlDeclaration: true,
        useBase64URL: true,
        // P6.8 — render foot/endnotes so the modal isn't lower-fidelity than the
        // DocPanel side view (citations in work-product docs live in notes). We
        // keep the modern single-column reflow (DOCX_MODERN_CSS) rather than
        // DocPanel's paginated page-chrome — the reskin is deliberate — but the
        // substantive note content now renders here too.
        renderFootnotes: true,
        renderEndnotes: true,
      }).catch(() => {
        if (!cancelled) {
          setDocxBlob(null);
          setLocalError('Failed to render Word document. Try downloading the file instead.');
        }
      });
    });

    return () => {
      cancelled = true;
    };
  }, [docxBlob]);

  // --------- Render ---------
  const displayError = error ?? localError;
  const loading = isLoading || isParsing;

  // PPTX with a signed public URL — use Office Online embed. This branch is
  // checked before `loading` because we don't need the blob at all; the
  // iframe fetches directly from the signed URL.
  const pptxMime =
    mimeType ||
    (format && (format.toLowerCase() === 'pptx' || format.toLowerCase() === 'ppt')
      ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      : null);
  if (publicUrl && pptxMime && PPTX_MIME_TYPES.includes(pptxMime)) {
    const embedSrc = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(publicUrl)}`;
    return (
      <iframe
        src={embedSrc}
        title={title || 'PowerPoint preview'}
        className={`w-full h-full min-h-[70vh] border-0 bg-muted ${className ?? ''}`}
        allow="fullscreen"
      />
    );
  }

  if (displayError) {
    return (
      <div className={`flex flex-col items-center justify-center gap-3 py-12 text-center ${className ?? ''}`}>
        <FileText className="w-10 h-10 text-muted-foreground" />
        {title && (
          <p className="text-sm font-normal tracking-[-0.025em] text-foreground">{title}</p>
        )}
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground max-w-sm">
          {displayError}
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center gap-2 py-12 text-muted-foreground ${className ?? ''}`}>
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm font-normal tracking-[-0.025em]">Loading document…</span>
      </div>
    );
  }

  // DOCX — modern "paper on canvas" viewer. docx-preview renders the doc's
  // own (often dated) fonts; DOCX_MODERN_CSS overrides typography + tables to
  // a clean, contemporary system stack so the document reads like a 2026
  // work product, not a 1998 print-out.
  if (docxBlob) {
    return (
      <div className={`px-4 py-10 sm:px-8 bg-muted min-h-full ${className ?? ''}`}>
        <style>{DOCX_MODERN_CSS}</style>
        <div className="mx-auto w-full max-w-[800px] bg-white rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_40px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] overflow-hidden">
          <div ref={docxContainerRef} className="docx-modern px-12 py-12 sm:px-16 sm:py-16" />
        </div>
      </div>
    );
  }

  // PPTX without a public URL (e.g. vault file behind auth) — download prompt.
  if (pptxBlob) {
    const handlePptxDownload = () => {
      const url = URL.createObjectURL(pptxBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title || 'presentation'}.pptx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };
    return (
      <div className={`flex flex-col items-center justify-center gap-4 py-16 ${className ?? ''}`}>
        <div className="w-16 h-16 rounded-2xl bg-orange-50 dark:bg-orange-950/30 flex items-center justify-center">
          <img src="/Logos/microsoft-powerpoint.svg" alt="PowerPoint" className="w-8 h-8" />
        </div>
        <div className="text-center space-y-1">
          <p className="text-sm font-medium text-foreground">{title || 'PowerPoint Presentation'}</p>
          <p className="text-xs text-muted-foreground">
            PowerPoint files can&apos;t be previewed inline here
          </p>
        </div>
        <button
          onClick={handlePptxDownload}
          className="ui-control-copy inline-flex items-center gap-2 px-4 py-2   rounded-lg bg-orange-600 text-white hover:bg-orange-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          Download to view
        </button>
      </div>
    );
  }

  // PDF — render in the workspace so signed/blob sources remain inspectable.
  if (pdfBytes && effectiveMime === 'application/pdf') {
    return (
      <div className={`mx-auto w-full max-w-3xl p-4 ${className ?? ''}`}>
        <PdfDocumentPreview bytes={pdfBytes} />
      </div>
    );
  }

  // Image
  if (objectUrl && effectiveMime?.startsWith('image/')) {
    return (
      <div className={`flex items-center justify-center p-6 ${className ?? ''}`}>
        <img
          src={objectUrl}
          alt={title || 'Preview'}
          className="max-w-full max-h-[80vh] object-contain"
        />
      </div>
    );
  }

  // Spreadsheet
  if (spreadsheet) {
    const sheet = spreadsheet.sheets[spreadsheet.activeSheet];
    if (!sheet) return null;
    const colLetter = (i: number) => {
      let s = '';
      let n = i;
      while (n >= 0) {
        s = String.fromCharCode(65 + (n % 26)) + s;
        n = Math.floor(n / 26) - 1;
      }
      return s;
    };
    return (
      <div className={`flex flex-col bg-white h-full ${className ?? ''}`}>
        <div className="overflow-auto flex-1 min-h-0">
          <table className="border-collapse w-max min-w-full">
            <thead className="sticky top-0 z-10">
              <tr>
                <th className="w-[46px] min-w-[46px] bg-[#e6e6e6] border border-[#c0c0c0] px-1 py-[3px] text-[11px] font-normal text-[#333] text-center sticky left-0 z-20" />
                {sheet.headers.map((_, ci) => (
                  <th
                    key={ci}
                    className="bg-[#e6e6e6] border-b border-r border-[#c0c0c0] px-1 py-[3px] text-[11px] font-normal text-[#333] text-center min-w-[64px]"
                  >
                    {colLetter(ci)}
                  </th>
                ))}
              </tr>
              <tr>
                <td className="bg-[#e6e6e6] border border-[#c0c0c0] px-1 py-[3px] text-[11px] font-normal text-[#333] text-center sticky left-0 z-20 border-r-[2px] border-r-[#b0b0b0]">
                  1
                </td>
                {sheet.headers.map((h, ci) => (
                  <td
                    key={ci}
                    className="bg-white border-b border-r border-[#d4d4d4] px-[5px] py-[3px] text-[11px] font-bold text-[#333] truncate max-w-[300px]"
                    title={String(h)}
                  >
                    {h}
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              {sheet.rows.map((row, ri) => (
                <tr key={ri}>
                  <td className="bg-[#e6e6e6] border-b border-r border-[#c0c0c0] px-1 py-[3px] text-[11px] font-normal text-[#333] text-center sticky left-0 z-[5] border-r-[2px] border-r-[#b0b0b0]">
                    {ri + 2}
                  </td>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`bg-white border-b border-r border-[#d4d4d4] px-[5px] py-[3px] text-[11px] font-normal truncate max-w-[300px] ${
                        typeof cell === 'number' ? 'text-right tabular-nums text-[#333]' : 'text-left text-[#333]'
                      }`}
                      title={cell != null ? String(cell) : ''}
                    >
                      {cell != null ? String(cell) : ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {spreadsheet.sheets.length > 1 && (
          <div className="flex items-center border-t border-[#c0c0c0] bg-[#e6e6e6] flex-shrink-0">
            {spreadsheet.sheets.map((s, idx) => (
              <button
                key={s.name}
                onClick={() =>
                  setSpreadsheet((prev) => (prev ? { ...prev, activeSheet: idx } : null))
                }
                className={`ui-control-copy px-3 py-1  border-r border-[#c0c0c0] transition-colors ${
                  idx === spreadsheet.activeSheet
                    ? 'bg-white   border-t-2 border-t-[#217346]'
                    : 'bg-[#e6e6e6]  hover:bg-[#d9d9d9]'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between px-3 py-1 border-t border-[#c0c0c0] bg-[#217346] flex-shrink-0">
          <span className="text-[11px] text-white/80">
            {sheet.rows.length} rows × {sheet.colCount} columns
          </span>
        </div>
      </div>
    );
  }

  // Text-based formats
  if (textContent != null) {
    const f = (format ?? '').toLowerCase();

    if (f === 'json') {
      let pretty = textContent;
      try {
        pretty = JSON.stringify(JSON.parse(textContent), null, 2);
      } catch {
        // Not valid JSON — fall back to raw
      }
      return (
        <pre className={`text-xs font-mono leading-relaxed whitespace-pre-wrap break-words p-6 ${className ?? ''}`}>
          {pretty}
        </pre>
      );
    }

    if (f === 'html') {
      // Artifact HTML can include content derived from user-uploaded / connector
      // -synced source text, so sanitize before injecting (stored-XSS defense).
      // DOMPurify needs a DOM — guard for SSR; this branch only renders after a
      // client-side fetch anyway.
      const safeHtml = typeof window !== 'undefined' ? DOMPurify.sanitize(textContent) : '';
      return (
        <div
          className={`prose dark:prose-invert max-w-none p-6 ${className ?? ''}`}
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      );
    }

    if (f === 'txt' || f === 'plain') {
      return (
        <pre className={`text-sm font-normal leading-relaxed whitespace-pre-wrap break-words p-6 ${className ?? ''}`}>
          {textContent}
        </pre>
      );
    }

    // Default — treat as markdown
    return (
      <div className={`p-6 ${className ?? ''}`}>
        <MarkdownRenderer content={textContent} />
      </div>
    );
  }

  // Nothing to render
  return (
    <div className={`flex flex-col items-center gap-3 py-12 text-center ${className ?? ''}`}>
      <FileText className="w-8 h-8 text-muted-foreground" />
      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
        {title || 'No preview available.'}
      </p>
    </div>
  );
}

export default DocumentRenderer;
