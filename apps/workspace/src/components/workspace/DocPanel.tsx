import React, { useRef, useEffect, useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import {
  X,
  Loader2,
  Copy,
  GripVertical,
  Download,
  FileText
} from 'lucide-react';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { MarkdownRenderer } from '@/components/ui/feedback/markdown-renderer';
import { DocumentRenderer } from '@/components/workspace/DocumentRenderer';
import { useUIStore, useChatStore } from '@/stores';
import { vaultApi, getApiBaseUrl } from '@/lib/api';

// MIME types for Office documents that mammoth can convert
const DOCX_MIME_TYPES = [
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/msword', // .doc (limited support)
];

// MIME types for Excel spreadsheets
const XLSX_MIME_TYPES = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
  'application/vnd.ms-excel', // .xls
  'text/csv', // .csv (also handled as text, but we render as table)
];

// MIME types for PowerPoint presentations (rendered via DocumentRenderer's
// download prompt — no inline pptx renderer available client-side)
const PPTX_MIME_TYPES = [
  'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
  'application/vnd.ms-powerpoint', // .ppt
];

interface DocPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Resolve a possibly-relative API URL to an absolute one */
function resolveApiUrl(url: string): string {
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const base = getApiBaseUrl();
  // Strip /v1 prefix if the base already includes it
  if (url.startsWith('/v1/') && base.endsWith('/v1')) return `${base}${url.slice(3)}`;
  return `${base}${url}`;
}

const DocPanel: React.FC<DocPanelProps> = ({ isOpen, onClose }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const resizeFrameRef = useRef<number | null>(null);
  const pendingPanelWidthRef = useRef(50);
  const [copied, setCopied] = useState(false);
  const [panelWidth, setPanelWidth] = useState(50); // percentage
  const [isDragging, setIsDragging] = useState(false);
  
  // Vault preview state
  const [vaultPreviewContent, setVaultPreviewContent] = useState<string | null>(null);
  const [vaultPreviewHtml, setVaultPreviewHtml] = useState<string | null>(null);
  const [vaultPreviewLoading, setVaultPreviewLoading] = useState(false);
  const [vaultPreviewError, setVaultPreviewError] = useState<string | null>(null);
  const [vaultPreviewUrl, setVaultPreviewUrl] = useState<string | null>(null);
  const [docxBlob, setDocxBlob] = useState<Blob | null>(null);
  const [pptxBlob, setPptxBlob] = useState<Blob | null>(null);
  const docxContainerRef = useRef<HTMLDivElement>(null);
  
  // Spreadsheet preview state
  const [spreadsheetData, setSpreadsheetData] = useState<{
    sheets: { name: string; headers: string[]; rows: (string | number | null)[][]; colCount: number }[];
    activeSheet: number;
  } | null>(null);
  
  // Get doc panel state from UI store
  const docPanelContent = useUIStore(state => state.workspaceUI.docPanelContent);
  const selectedDocument = useUIStore(state => state.workspaceUI.selectedDocument);
  const setDocPanelWidth = useUIStore(state => state.setDocPanelWidth);
  const setDocPanelDragging = useUIStore(state => state.setDocPanelDragging);
  const showCitationPanel = useUIStore(state => state.workspaceUI.showCitationPanel);
  const showSidebarWithPanels = useUIStore(state => state.workspaceUI.showSidebarWithPanels);
  
  // Get streaming artifact state from chat store
  const artifacts = useChatStore(state => state.streaming.artifacts);
  // Prefer streaming artifact; fall back to the most recent completed artifact matching the open doc
  const currentStreamingArtifact = artifacts.find(a => a.isStreaming)
    ?? (selectedDocument?.artifact_id ? artifacts.find(a => a.artifact_id === selectedDocument.artifact_id) : null)
    ?? (artifacts.length > 0 ? artifacts[artifacts.length - 1] : null);
  
  // Determine mode
  const isVaultPreview = selectedDocument?.source === 'vault';

  // Sync local panelWidth to store so WorkspaceLayout can compute marginRight
  useEffect(() => {
    if (isOpen) {
      setDocPanelWidth?.(panelWidth);
    }
  }, [isOpen, panelWidth, setDocPanelWidth]);
  
  // Sidebar offset when collapsed sidebar is shown with panels (56px)
  const sidebarOffset = showSidebarWithPanels ? 56 : 0;

  // Calculate effective width - if citation panel is also open, take 37.5%
  const effectiveWidth = showCitationPanel ? 37.5 : panelWidth;
  const canResize = !showCitationPanel; // Disable resize when both panels open

  // Handle resize drag
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDocPanelDragging(true);
  }, [setDocPanelDragging]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const windowWidth = window.innerWidth;
      const newWidth = ((windowWidth - e.clientX) / windowWidth) * 100;
      // Clamp between 30% and 80%
      pendingPanelWidthRef.current = Math.min(80, Math.max(30, newWidth));
      if (resizeFrameRef.current !== null) return;
      resizeFrameRef.current = window.requestAnimationFrame(() => {
        resizeFrameRef.current = null;
        setPanelWidth(pendingPanelWidthRef.current);
        setDocPanelWidth?.(pendingPanelWidthRef.current);
      });
    };

    const handleMouseUp = () => {
      if (resizeFrameRef.current !== null) {
        window.cancelAnimationFrame(resizeFrameRef.current);
        resizeFrameRef.current = null;
      }
      setPanelWidth(pendingPanelWidthRef.current);
      setDocPanelWidth?.(pendingPanelWidthRef.current);
      setIsDragging(false);
      setDocPanelDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      if (resizeFrameRef.current !== null) {
        window.cancelAnimationFrame(resizeFrameRef.current);
        resizeFrameRef.current = null;
      }
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, setDocPanelDragging, setDocPanelWidth]);

  const copyContent = useCallback(() => {
    if (docPanelContent) {
      navigator.clipboard.writeText(docPanelContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [docPanelContent]);

  // Fetch vault file content when previewing a vault file
  useEffect(() => {
    if (!isOpen || !isVaultPreview || !selectedDocument?.fileId) {
      setVaultPreviewContent(null);
      setVaultPreviewHtml(null);
      setDocxBlob(null);
      setPptxBlob(null);
      setSpreadsheetData(null);
      setVaultPreviewError(null);
      setVaultPreviewLoading(false);
      if (vaultPreviewUrl) {
        URL.revokeObjectURL(vaultPreviewUrl);
        setVaultPreviewUrl(null);
      }
      return;
    }

    let cancelled = false;
    const fileId = selectedDocument.fileId;
    const mimeType = selectedDocument.mimeType || 'application/octet-stream';

    setVaultPreviewLoading(true);
    setVaultPreviewError(null);
    setVaultPreviewContent(null);
    setVaultPreviewHtml(null);
    setDocxBlob(null);
    setPptxBlob(null);
    setSpreadsheetData(null);

    vaultApi.downloadFile(fileId)
      .then(async (blob) => {
        if (cancelled) return;

        // For text-based files, read as text
        if (mimeType.startsWith('text/') || ['application/json', 'application/xml', 'application/javascript'].includes(mimeType)) {
          const text = await blob.text();
          setVaultPreviewContent(text);
        }
        // For Word documents (.docx), store blob for docx-preview rendering
        else if (DOCX_MIME_TYPES.includes(mimeType)) {
          setDocxBlob(blob);
        }
        // For PowerPoint (.pptx), store blob — rendered via DocumentRenderer
        else if (PPTX_MIME_TYPES.includes(mimeType)) {
          setPptxBlob(blob);
        }
        // For Excel spreadsheets (.xlsx, .xls, .csv), parse into structured data
        else if (XLSX_MIME_TYPES.includes(mimeType)) {
          const arrayBuffer = await blob.arrayBuffer();
          // SheetJS is large and only needed for spreadsheet previews. Load it
          // on demand so normal workspace and panel interactions do not parse
          // the module on startup.
          const XLSX = await import('xlsx');
          if (cancelled) return;
          // Let the panel paint before any synchronous workbook parsing begins.
          await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
          if (cancelled) return;
          const workbook = XLSX.read(arrayBuffer, { type: 'array' });
          const sheets = workbook.SheetNames.map((name) => {
            const sheet = workbook.Sheets[name];
            const jsonRows = XLSX.utils.sheet_to_json<(string | number | null)[]>(sheet, { header: 1, defval: '' });
            // First row as headers, rest as data
            const headers = (jsonRows[0] || []).map((h) => String(h ?? ''));
            const rows = jsonRows.slice(1);
            const colCount = Math.max(headers.length, ...rows.map((r) => r.length), 1);
            // Pad headers and rows to colCount
            while (headers.length < colCount) headers.push('');
            const paddedRows = rows.map((r) => {
              const row = [...r];
              while (row.length < colCount) row.push('');
              return row;
            });
            return { name, headers, rows: paddedRows, colCount };
          });
          setSpreadsheetData({ sheets, activeSheet: 0 });
        }
        // For images, PDFs — create an object URL
        else if (mimeType.startsWith('image/') || mimeType === 'application/pdf') {
          const url = URL.createObjectURL(blob);
          setVaultPreviewUrl(url);
        }
        // Unsupported type
        else {
          setVaultPreviewContent(null);
          setVaultPreviewError('Preview not available for this file type. Download the file to view it.');
        }
        setVaultPreviewLoading(false);
      })
      .catch(async (err) => {
        if (cancelled) return;
        setVaultPreviewLoading(false);

        // The Axios interceptor transforms errors into ApiError instances
        // with { message, status, code } — the original response.data is lost.
        const status = err?.status ?? err?.response?.status;
        const detail = err?.message || '';

        if (status === 404) {
          setVaultPreviewError('File content not found. The file may not have been fully uploaded.');
        } else {
          setVaultPreviewError(`Failed to load file preview: ${detail || 'Unknown error'}`);
        }
      });

    return () => {
      cancelled = true;
      if (vaultPreviewUrl) {
        URL.revokeObjectURL(vaultPreviewUrl);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isVaultPreview, selectedDocument?.fileId]);

  // Fetch artifact content when opening a non-vault artifact with no content
  const [artifactLoading, setArtifactLoading] = useState(false);
  const [artifactBlob, setArtifactBlob] = useState<Blob | null>(null);
  useEffect(() => {
    if (!isOpen || isVaultPreview || !selectedDocument?.artifact_id) return;
    // If we already have content from streaming or store, skip
    if (docPanelContent) return;
    // If actively streaming this artifact, skip — content comes from the stream
    if (currentStreamingArtifact?.isStreaming) return;

    let cancelled = false;
    setArtifactLoading(true);

    import('@/lib/api/artifacts').then(({ artifactsApi }) => {
      if (cancelled) return;
      // v4 April 2026: use /view endpoint for inline rendering.
      // For binary formats (docx, xlsx, pdf), store the raw blob and use
      // DocumentRenderer. Only decode to text for text-based formats.
      // PPTX is intentionally excluded — it's rendered via Office Online
      // using the signed download_url, no blob needed.
      const fmt = (selectedDocument.format || '').toLowerCase();
      if (fmt === 'pptx' || fmt === 'ppt') {
        setArtifactLoading(false);
        return;
      }
      const isBinary = ['docx', 'doc', 'xlsx', 'xls', 'pdf'].includes(fmt);

      artifactsApi.getViewBlob(selectedDocument.artifact_id).then(async (blob) => {
        if (cancelled) return;
        if (isBinary) {
          // Store blob for DocumentRenderer — do NOT call blob.text() on binary
          setArtifactBlob(blob);
        } else {
          // Text-based formats: decode and store as string for markdown rendering
          const text = await blob.text();
          useUIStore.getState().setDocPanelContent(text);
        }
        setArtifactLoading(false);
      }).catch(() => {
        if (cancelled) return;
        setArtifactLoading(false);
        // If download fails, try to use the artifact content from the streaming state
        const streamingArtifacts = useChatStore.getState().streaming.artifacts;
        const match = streamingArtifacts.find(a => a.artifact_id === selectedDocument.artifact_id);
        if (match?.content) {
          useUIStore.getState().setDocPanelContent(match.content);
        }
      });
    });

    return () => { cancelled = true; };
  }, [isOpen, isVaultPreview, selectedDocument?.artifact_id, selectedDocument?.format, docPanelContent, currentStreamingArtifact?.isStreaming]);

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (vaultPreviewUrl) {
        URL.revokeObjectURL(vaultPreviewUrl);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Render docx blob using docx-preview — full Word-document fidelity:
  // each page renders as its own paper-sized card with the document's real
  // margins, headers, footers, page numbers, and Word's last-rendered page
  // breaks. Pages stack vertically with a desk-coloured gap between them,
  // mirroring how Word / Google Docs paginate.
  //
  // Fit-to-width: pages keep their native paper width inside the document
  // model (so line breaks, tables, and absolute-positioned shapes stay
  // pixel-accurate), but if the panel is narrower than that width we apply
  // CSS `zoom` to scale the entire page down. We use `zoom` (not
  // `transform: scale`) because zoom actually changes the layout box, so
  // the page occupies its scaled dimensions in the flex column instead of
  // its natural ones — no clipped overflow on the left, no wasted vertical
  // space below scaled pages. ResizeObserver re-fits when the user drags
  // the panel wider or narrower.
  useEffect(() => {
    if (!docxBlob || !docxContainerRef.current) return;
    const host = docxContainerRef.current;

    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    let pageNaturalWidthPx = 0;

    const UNIT_TO_PX: Record<string, number> = {
      in: 96,
      mm: 3.7795275591,
      cm: 37.795275591,
      pt: 1.3333333333,
      px: 1,
    };

    const fitToWidth = () => {
      const firstPage = host.querySelector(
        '.docx-wrapper > section.docx, .docx-wrapper > .docx',
      ) as HTMLElement | null;
      if (!firstPage) return;

      // Cache the natural (unscaled) page width on first call. docx-preview
      // sets the page's CSS `width` inline from the document's pageSetup
      // (e.g. "8.27in", "210mm", "816px") — parsing that is more reliable
      // than measuring offsetWidth, since offsetWidth already reflects the
      // current zoom and would feedback-loop.
      if (!pageNaturalWidthPx) {
        const m = firstPage.style.width.match(/^([\d.]+)(in|mm|cm|pt|px)?$/);
        if (m) {
          const v = parseFloat(m[1]);
          const unit = m[2] || 'px';
          pageNaturalWidthPx = v * (UNIT_TO_PX[unit] ?? 1);
        }
        if (!pageNaturalWidthPx) {
          // Fall back to measuring at zoom = 1
          host.style.setProperty('--docx-fit-zoom', '1');
          pageNaturalWidthPx = firstPage.offsetWidth;
        }
      }

      // Wrapper has 1.5rem (= 24px) padding on each side; subtract both.
      const wrapperPaddingPx = 24 * 2;
      const available = host.clientWidth - wrapperPaddingPx;
      if (available <= 0 || pageNaturalWidthPx <= 0) return;

      // Cap at 1 — never zoom in past the doc's native size.
      const zoom = Math.min(1, available / pageNaturalWidthPx);
      host.style.setProperty('--docx-fit-zoom', String(zoom));
    };

    import('docx-preview')
      .then(({ renderAsync }) => {
        if (cancelled) return null;
        host.innerHTML = '';
        return renderAsync(docxBlob, host, undefined, {
          className: 'docx',
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          ignoreFonts: false,
          breakPages: true,
          ignoreLastRenderedPageBreak: false,
          experimental: true,
          trimXmlDeclaration: true,
          useBase64URL: true,
          renderHeaders: true,
          renderFooters: true,
          renderFootnotes: true,
          renderEndnotes: true,
          renderChanges: false,
        });
      })
      .then(() => {
        if (cancelled) return;
        // Initial fit after the first render completes.
        fitToWidth();
        // Re-fit when the user drags the panel wider/narrower.
        resizeObserver = new ResizeObserver(fitToWidth);
        resizeObserver.observe(host);
      })
      .catch(() => {
        if (!cancelled) {
          setDocxBlob(null);
          setVaultPreviewError('Failed to render Word document. Try downloading the file instead.');
        }
      });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
    };
  }, [docxBlob]);


  // Highlight cited text and scroll to it when opened from a citation click
  useEffect(() => {
    const highlightText = selectedDocument?.highlightText;
    if (!isOpen || !highlightText || !contentRef.current) return;

    // Wait for content to render
    const timer = setTimeout(() => {
      const container = contentRef.current;
      if (!container) return;

      // Walk text nodes to find the highlighted passage
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      let node: Text | null;
      while ((node = walker.nextNode() as Text | null)) {
        const idx = node.textContent?.indexOf(highlightText.slice(0, 80)) ?? -1;
        if (idx >= 0) {
          // Wrap the matched text in a highlight <mark>
          const range = document.createRange();
          range.setStart(node, idx);
          range.setEnd(node, Math.min(idx + highlightText.length, node.textContent?.length ?? 0));

          const mark = document.createElement('mark');
          mark.className = 'bg-yellow-200 dark:bg-yellow-800/50 transition-colors duration-[2000ms] rounded-sm px-0.5';
          range.surroundContents(mark);

          // Scroll to the highlight
          mark.scrollIntoView({ behavior: 'smooth', block: 'center' });

          // Fade highlight after 3 seconds
          setTimeout(() => {
            mark.classList.replace('bg-yellow-200', 'bg-transparent');
            mark.classList.replace('dark:bg-yellow-800/50', 'dark:bg-transparent');
          }, 3000);

          break;
        }
      }
    }, 500); // Wait for content to load/render

    return () => clearTimeout(timer);
  }, [isOpen, selectedDocument?.highlightText]);

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 16 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: `calc(${effectiveWidth}% - ${sidebarOffset}px)`,
            right: showCitationPanel ? `calc(min(480px, 100vw) - ${sidebarOffset / 2}px)` : 0
          }}
          className={`fixed top-[52px] h-[calc(100%-52px)] flex flex-col z-40 bg-muted/30 ${isDragging ? 'select-none' : ''}`}
        >
          {/* Resize Handle - only show when citation panel is not open */}
          {canResize && (
            <div
              onMouseDown={handleMouseDown}
              className={`absolute left-0 top-0 h-full w-1 cursor-ew-resize group flex items-center justify-center transition-colors hover:bg-accent ${isDragging ? 'bg-accent' : 'bg-transparent'}`}
            >
              <div className={`absolute left-0 w-4 h-12 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity ${isDragging ? 'opacity-100' : ''}`}>
                <GripVertical className="w-3 h-3 text-muted-foreground" />
              </div>
            </div>
          )}

          {/* Header with document title */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2 min-w-0">
              {selectedDocument && (
                <>
                  <span className="text-sm font-normal text-foreground truncate">
                    {selectedDocument.title}
                  </span>
                  {/* Download button for vault files */}
                  {isVaultPreview && selectedDocument.fileId && (
                    <button
                      onClick={async () => {
                        try {
                          const blob = await vaultApi.downloadFile(selectedDocument.fileId!);
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = selectedDocument.title;
                          a.click();
                          URL.revokeObjectURL(url);
                        } catch {
                          // Download not available
                        }
                      }}
                      className="ui-control-copy ml-2 p-1 rounded hover:bg-accent transition-colors"
                    >
                      <Download className="w-4 h-4 text-muted-foreground" />
                    </button>
                  )}
                  {/* Download button for artifacts */}
                  {!isVaultPreview && currentStreamingArtifact?.download_url && (
                    <a
                      href={resolveApiUrl(currentStreamingArtifact.download_url)}
                      download
                      className="ml-2 p-1 rounded hover:bg-muted transition-colors"
                    >
                      <Download className="w-4 h-4 text-muted-foreground" />
                    </a>
                  )}
                </>
              )}
            </div>
            <button
              onClick={onClose}
              className="ui-control-copy p-1.5 rounded transition-colors hover:bg-accent flex-shrink-0"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          {/* Copy button bar - hide for vault preview and when both panels are open */}
          {!isVaultPreview && !showCitationPanel && (
            <div className="flex items-center justify-end px-4 py-2">
              <Tooltip content={copied ? "Copied!" : "Copy content"} position="top">
                <button
                  onClick={copyContent}
                  className="ui-control-copy p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          )}

          {/* Content Area */}
          <div className={`flex-1 overflow-y-auto ${docxBlob ? '' : 'px-4 pb-4'}`} ref={contentRef}>
            {/* Docx preview — Word-style page rendering. The .docx-host class
                becomes the scroll container (set in index.css); docx-preview
                emits its own .docx-wrapper inside, with each page as a
                paper-coloured card. The library's own <style> block draws
                the page chrome (background, shadow, gap) — we only adjust
                the wrapper to match our desk palette. Pages keep their
                native paper width; if the panel is narrower than a page
                the host scrolls horizontally rather than reflowing. */}
            {isVaultPreview && docxBlob && !vaultPreviewLoading && (
              <div ref={docxContainerRef} className="docx-host h-full" />
            )}

            {/* All other content — wrapped in card with padding */}
            {!(isVaultPreview && docxBlob && !vaultPreviewLoading) && (
            <div className="min-h-full bg-card">
              <div className="p-6">
                {isVaultPreview ? (
                  /* Vault File Preview — read-only */
                  <>
                    {vaultPreviewLoading && (
                      <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-normal tracking-[-0.025em]">Loading preview...</span>
                      </div>
                    )}

                    {vaultPreviewError && (
                      <div className="flex flex-col items-center gap-4 py-12 text-center">
                        <FileText className="w-10 h-10 text-muted-foreground" />
                        <div className="space-y-1">
                          <p className="text-sm font-normal tracking-[-0.025em] text-foreground">{selectedDocument?.title}</p>
                          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{selectedDocument?.mimeType || 'Unknown type'}</p>
                        </div>
                        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground max-w-sm">
                          {vaultPreviewError}
                        </p>
                      </div>
                    )}

                    {/* Text content preview */}
                    {vaultPreviewContent && !vaultPreviewLoading && (
                      <pre className="text-sm font-normal leading-relaxed whitespace-pre-wrap break-words text-foreground font-mono">
                        {vaultPreviewContent}
                      </pre>
                    )}

                    {/* Spreadsheet preview */}
                    {spreadsheetData && !vaultPreviewLoading && (() => {
                      const sheet = spreadsheetData.sheets[spreadsheetData.activeSheet];
                      if (!sheet) return null;
                      const colLetter = (i: number) => {
                        let s = '';
                        let n = i;
                        while (n >= 0) { s = String.fromCharCode(65 + (n % 26)) + s; n = Math.floor(n / 26) - 1; }
                        return s;
                      };
                      return (
                        <div className="flex flex-col -mx-6 -mb-6 bg-white" style={{ height: 'calc(100vh - 140px)' }}>
                          {/* Formula bar */}
                          <div className="flex items-center border-b border-[#d4d4d4] bg-[#f3f3f3] flex-shrink-0">
                            <div className="px-2 py-1 border-r border-[#d4d4d4] min-w-[60px]">
                              <span className="text-[11px] text-[#333]">A1</span>
                            </div>
                            <div className="px-2 py-1 flex-1">
                              <span className="text-[11px] text-[#333] italic">
                                {sheet.headers[0] || ''}
                              </span>
                            </div>
                          </div>

                          {/* Spreadsheet grid */}
                          <div className="overflow-auto flex-1 min-h-0 bg-white">
                            <table className="border-collapse w-max min-w-full">
                              <thead className="sticky top-0 z-10">
                                <tr>
                                  {/* Empty corner cell */}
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
                                {/* Row 1 — header data row */}
                                <tr>
                                  <td className="bg-[#e6e6e6] border border-[#c0c0c0] px-1 py-[3px] text-[11px] font-normal text-[#333] text-center sticky left-0 z-20 border-r-[2px] border-r-[#b0b0b0]">1</td>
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
                                    {/* Row number */}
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

                          {/* Sheet tabs — Excel style */}
                          {spreadsheetData.sheets.length > 1 && (
                            <div className="flex items-center border-t border-[#c0c0c0] bg-[#e6e6e6] flex-shrink-0">
                              {spreadsheetData.sheets.map((s, idx) => (
                                <button
                                  key={s.name}
                                  onClick={() => setSpreadsheetData(prev => prev ? { ...prev, activeSheet: idx } : null)}
                                  className={`ui-control-copy px-3 py-1  border-r border-[#c0c0c0] transition-colors ${
                                    idx === spreadsheetData.activeSheet
                                      ? 'bg-white   border-t-2 border-t-[#217346]'
                                      : 'bg-[#e6e6e6]  hover:bg-[#d9d9d9]'
                                  }`}
                                >
                                  {s.name}
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Status bar — Excel style */}
                          <div className="flex items-center justify-between px-3 py-1 border-t border-[#c0c0c0] bg-[#217346] flex-shrink-0">
                            <span className="text-[11px] text-white/80">{sheet.rows.length} rows × {sheet.colCount} columns</span>
                            <span className="text-[11px] text-white/80">
                              {spreadsheetData.sheets.length > 1 ? `Sheet ${spreadsheetData.activeSheet + 1} of ${spreadsheetData.sheets.length}` : ''}
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Image preview */}
                    {vaultPreviewUrl && selectedDocument?.mimeType?.startsWith('image/') && !vaultPreviewLoading && (
                      <div className="flex items-center justify-center">
                        <img
                          src={vaultPreviewUrl}
                          alt={selectedDocument.title}
                          className="max-w-full max-h-[70vh] object-contain"
                        />
                      </div>
                    )}

                    {/* PDF preview */}
                    {vaultPreviewUrl && selectedDocument?.mimeType === 'application/pdf' && !vaultPreviewLoading && (
                      <iframe
                        src={vaultPreviewUrl}
                        title={selectedDocument.title}
                        className="w-full h-[70vh] border-0"
                      />
                    )}

                    {/* PowerPoint preview — delegate to DocumentRenderer (shows download prompt) */}
                    {pptxBlob && !vaultPreviewLoading && (
                      <DocumentRenderer
                        blob={pptxBlob}
                        format="pptx"
                        mimeType={selectedDocument?.mimeType}
                        title={selectedDocument?.title}
                      />
                    )}

                    {/* File metadata when no content available */}
                    {!vaultPreviewLoading && !vaultPreviewError && !vaultPreviewContent && !vaultPreviewHtml && !docxBlob && !pptxBlob && !spreadsheetData && !vaultPreviewUrl && selectedDocument && (
                      <div className="flex flex-col items-center gap-3 py-12 text-center">
                        <FileText className="w-8 h-8 text-muted-foreground" />
                        <div className="space-y-1">
                          <p className="text-sm font-normal tracking-[-0.025em] text-foreground">{selectedDocument.title}</p>
                          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{selectedDocument.mimeType || 'Unknown type'}</p>
                          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{selectedDocument.format}</p>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  /* Artifact content — format-aware rendering */
                  <>
                    {!docPanelContent && (currentStreamingArtifact?.isStreaming || artifactLoading) && (
                      <div className="flex items-center gap-2 mb-4 text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm tracking-[-0.025em]">
                          {currentStreamingArtifact?.isStreaming ? 'Generating document...' : 'Loading artifact...'}
                        </span>
                      </div>
                    )}

                    {(() => {
                      const fmt = currentStreamingArtifact?.format || selectedDocument?.format || 'markdown';
                      const isBinaryFormat = ['docx', 'xlsx', 'pdf', 'pptx', 'ppt'].includes(fmt);
                      const isComplete = currentStreamingArtifact && !currentStreamingArtifact.isStreaming;
                      const isPptx = fmt === 'pptx' || fmt === 'ppt';

                      // PPTX — Office Online embed via DocumentRenderer. Uses
                      // the signed download_url directly (no blob fetch).
                      if (isPptx && currentStreamingArtifact?.download_url) {
                        return (
                          <DocumentRenderer
                            blob={null}
                            format={fmt}
                            title={selectedDocument?.title || currentStreamingArtifact?.title}
                            publicUrl={resolveApiUrl(currentStreamingArtifact.download_url)}
                          />
                        );
                      }

                      // Binary formats fetched from API: use DocumentRenderer for proper
                      // docx-preview / SheetJS / PDF rendering (NOT blob.text())
                      if (isBinaryFormat && artifactBlob) {
                        return (
                          <DocumentRenderer
                            blob={artifactBlob}
                            format={fmt}
                            title={selectedDocument?.title || currentStreamingArtifact?.title}
                            isLoading={artifactLoading}
                          />
                        );
                      }

                      // Binary formats: show download prompt once complete
                      if (isBinaryFormat && isComplete && currentStreamingArtifact?.download_url) {
                        return (
                          <div className="flex flex-col items-center gap-4 py-16 text-center">
                            <FileText className="w-12 h-12 text-muted-foreground" />
                            <div className="space-y-1">
                              <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
                                {currentStreamingArtifact.title}
                              </p>
                              <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                                {fmt === 'docx' ? 'Word Document' : fmt === 'xlsx' ? 'Excel Spreadsheet' : fmt === 'pptx' || fmt === 'ppt' ? 'PowerPoint Presentation' : 'PDF Document'}
                                {currentStreamingArtifact.size_bytes ? ` · ${currentStreamingArtifact.size_bytes >= 1_048_576 ? `${(currentStreamingArtifact.size_bytes / 1_048_576).toFixed(1)} MB` : currentStreamingArtifact.size_bytes >= 1024 ? `${(currentStreamingArtifact.size_bytes / 1024).toFixed(1)} KB` : `${currentStreamingArtifact.size_bytes} B`}` : ''}
                              </p>
                            </div>
                            <a
                              href={resolveApiUrl(currentStreamingArtifact.download_url)}
                              download
                              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-normal tracking-[-0.025em] rounded-md transition-colors bg-foreground text-background hover:bg-foreground/90"
                            >
                              <Download className="w-4 h-4" />
                              Download {fmt.toUpperCase()}
                            </a>
                          </div>
                        );
                      }

                      // Binary formats still streaming: show progress with Word-like preview
                      if (isBinaryFormat && currentStreamingArtifact?.isStreaming) {
                        return (
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span className="text-sm tracking-[-0.025em]">
                                Generating {fmt === 'docx' ? 'Word document' : fmt === 'xlsx' ? 'Excel spreadsheet' : fmt === 'pptx' || fmt === 'ppt' ? 'PowerPoint presentation' : 'PDF'}...
                              </span>
                            </div>
                            {docPanelContent && (fmt === 'docx' || fmt === 'doc') && (
                              <div className="flex justify-center">
                                <div className="bg-white dark:bg-white w-full max-w-[680px] shadow-sm border border-neutral-200 opacity-70">
                                  <div className="px-16 py-12">
                                    <div className="text-[13px] leading-[1.6] text-neutral-800
                                      [&>h1]:text-[22px] [&>h1]:font-semibold [&>h1]:text-neutral-900 [&>h1]:mb-4 [&>h1]:mt-6
                                      [&>h2]:text-[17px] [&>h2]:font-semibold [&>h2]:text-neutral-900 [&>h2]:mb-3 [&>h2]:mt-5
                                      [&>p]:mb-3 [&>p]:leading-[1.6]
                                      [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-3
                                      [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-3
                                      [&>table]:w-full [&>table]:border-collapse [&>table]:my-4
                                      [&_td]:border [&_td]:border-neutral-300 [&_td]:px-2.5 [&_td]:py-1.5 [&_td]:text-[12px]
                                      [&_th]:border [&_th]:border-neutral-300 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-[12px] [&_th]:font-semibold [&_th]:bg-neutral-50
                                    ">
                                      <MarkdownRenderer content={docPanelContent} />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                            {docPanelContent && (fmt === 'xlsx' || fmt === 'xls' || fmt === 'csv') && (
                              <div className="opacity-70 text-[12px] leading-tight text-neutral-800
                                [&>table]:w-full [&>table]:border-collapse
                                [&_td]:border [&_td]:border-neutral-300 [&_td]:px-2 [&_td]:py-1 [&_td]:text-[11px] [&_td]:bg-white
                                [&_th]:border [&_th]:border-neutral-300 [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-[11px] [&_th]:font-semibold [&_th]:bg-[#217346] [&_th]:text-white
                                [&_tr:nth-child(even)_td]:bg-[#e2efda]
                              ">
                                <MarkdownRenderer content={docPanelContent} />
                              </div>
                            )}
                            {docPanelContent && !['docx', 'doc', 'xlsx', 'xls', 'csv'].includes(fmt) && (
                              <MarkdownRenderer content={docPanelContent} className="min-h-[200px] opacity-60" />
                            )}
                          </div>
                        );
                      }

                      // Text formats — render with format-aware styling
                      if (docPanelContent) {
                        // Word document style — white page with margins, serif headings, page shadow
                        if (fmt === 'docx' || fmt === 'doc') {
                          return (
                            <div className="flex justify-center py-4">
                              <div className="bg-white dark:bg-white w-full max-w-[680px] shadow-[0_1px_3px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.06)] border border-neutral-200">
                                <div className="px-16 py-12">
                                  <div className="
                                    text-[13px] leading-[1.6] text-neutral-800
                                    [&>h1]:text-[22px] [&>h1]:font-semibold [&>h1]:text-neutral-900 [&>h1]:mb-4 [&>h1]:mt-6 [&>h1]:leading-tight [&>h1]:tracking-tight
                                    [&>h2]:text-[17px] [&>h2]:font-semibold [&>h2]:text-neutral-900 [&>h2]:mb-3 [&>h2]:mt-5 [&>h2]:leading-tight
                                    [&>h3]:text-[14px] [&>h3]:font-semibold [&>h3]:text-neutral-900 [&>h3]:mb-2 [&>h3]:mt-4
                                    [&>p]:mb-3 [&>p]:leading-[1.6]
                                    [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-3 [&>ul]:space-y-1
                                    [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-3 [&>ol]:space-y-1
                                    [&>li]:leading-[1.6]
                                    [&>table]:w-full [&>table]:border-collapse [&>table]:my-4
                                    [&_td]:border [&_td]:border-neutral-300 [&_td]:px-2.5 [&_td]:py-1.5 [&_td]:text-[12px]
                                    [&_th]:border [&_th]:border-neutral-300 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-[12px] [&_th]:font-semibold [&_th]:bg-neutral-50 [&_th]:text-left
                                    [&>blockquote]:border-l-[3px] [&>blockquote]:border-neutral-300 [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:text-neutral-600 [&>blockquote]:my-3
                                    [&>hr]:border-neutral-200 [&>hr]:my-6
                                    [&_strong]:font-semibold
                                    [&_code]:bg-neutral-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12px] [&_code]:rounded
                                  ">
                                    <MarkdownRenderer content={docPanelContent} />
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        }

                        // Excel style — green header, grid cells, spreadsheet look
                        if (fmt === 'xlsx' || fmt === 'xls' || fmt === 'csv') {
                          return (
                            <div className="
                              text-[12px] leading-tight text-neutral-800
                              [&>h1]:text-[15px] [&>h1]:font-semibold [&>h1]:mb-3 [&>h1]:text-neutral-900
                              [&>h2]:text-[13px] [&>h2]:font-semibold [&>h2]:mb-2 [&>h2]:text-neutral-900
                              [&>p]:mb-2 [&>p]:text-[12px]
                              [&>table]:w-full [&>table]:border-collapse [&>table]:my-2
                              [&_td]:border [&_td]:border-neutral-300 [&_td]:px-2 [&_td]:py-1 [&_td]:text-[11px] [&_td]:bg-white
                              [&_th]:border [&_th]:border-neutral-300 [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-[11px] [&_th]:font-semibold [&_th]:bg-[#217346] [&_th]:text-white [&_th]:text-left
                              [&_tr:nth-child(even)_td]:bg-[#e2efda]
                            ">
                              <MarkdownRenderer content={docPanelContent} />
                            </div>
                          );
                        }

                        // Default — standard markdown
                        return (
                          <MarkdownRenderer
                            content={docPanelContent}
                            className="min-h-[400px]"
                          />
                        );
                      }

                      return null;
                    })()}
                  </>
                )}
              </div>
            </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DocPanel;
