import React, { useRef, useEffect, useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { CircleNotch as Loader2, Copy, DownloadSimple as Download, FileText, SidebarSimple as PanelRight } from '@phosphor-icons/react';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { MarkdownRenderer } from '@/components/ui/feedback/markdown-renderer';
import { DocumentRenderer } from '@/components/workspace/DocumentRenderer';
import { CitedSourcePreview } from './CitedSourcePreview';
import dynamic from 'next/dynamic';

const PdfDocumentPreview = dynamic(() => import('./CitedPdfPage'), { ssr: false });
import { Button } from '@/components/ui/primitives/button';
import { useUIStore, useChatStore, useAuthStore, useWorkspacesStore } from '@/stores';
import { vaultApi, getApiBaseUrl } from '@/lib/api';
import { artifactsApi } from '@/lib/api/artifacts';
import { ApiError } from '@/lib/api/errors';
import { formatProductDate, productFieldLabel } from '@/lib/product-language';
import { notify } from '@/lib/notify';
import { downloadArtifact } from '@/lib/artifact-download';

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
  docked?: boolean;
}

/** Resolve a possibly-relative API URL to an absolute one */
function resolveApiUrl(url: string): string {
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const base = getApiBaseUrl();
  // Strip /v1 prefix if the base already includes it
  if (url.startsWith('/v1/') && base.endsWith('/v1')) return `${base}${url.slice(3)}`;
  return `${base}${url}`;
}

const DocPanel: React.FC<DocPanelProps> = ({ isOpen, onClose, docked = true }) => {
  const panelRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const resizeFrameRef = useRef<number | null>(null);
  const pendingPanelWidthRef = useRef(440);
  const resizeOriginRef = useRef({ x: 0, width: 440, maxWidth: 960 });
  const [copied, setCopied] = useState(false);
  const [panelWidth, setPanelWidth] = useState(440);
  const [isDragging, setIsDragging] = useState(false);
  
  // Vault preview state
  const [vaultPreviewContent, setVaultPreviewContent] = useState<string | null>(null);
  const [vaultPreviewHtml, setVaultPreviewHtml] = useState<string | null>(null);
  const [vaultPreviewPending, setVaultPreviewLoading] = useState(false);
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);
  const [vaultPreviewError, setVaultPreviewError] = useState<string | null>(null);
  const [vaultPreviewUrl, setVaultPreviewUrl] = useState<string | null>(null);
  const [vaultPdfBytes, setVaultPdfBytes] = useState<Uint8Array | null>(null);
  const [vaultPreviewMimeType, setVaultPreviewMimeType] = useState('');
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
  const setSelectedDocument = useUIStore(state => state.setSelectedDocument);
  const setDocPanelWidth = useUIStore(state => state.setDocPanelWidth);
  const setDocPanelDragging = useUIStore(state => state.setDocPanelDragging);
  const showCitationPanel = useUIStore(state => state.workspaceUI.showCitationPanel);
  
  // Get streaming artifact state from chat store
  const artifacts = useChatStore(state => state.streaming.artifacts);
  // Another returned result must never replace the document being inspected.
  const currentStreamingArtifact = selectedDocument?.artifact_id
    ? artifacts.find(a => a.artifact_id === selectedDocument.artifact_id)
    : null;
  
  // Determine mode
  const isVaultPreview = selectedDocument?.source === 'vault';
  const showingDetails = isVaultPreview && selectedDocument.view === 'details';
  const vaultPreviewLoading = vaultPreviewPending || previewFileId !== selectedDocument?.fileId;
  const workspaceId = useAuthStore(state => state.currentWorkspaceId);
  const currentUser = useAuthStore(state => state.user);
  const currentWorkspace = useWorkspacesStore(state => workspaceId ? state.workspaces.get(workspaceId) : null);
  const queryClient = useQueryClient();
  const artifactDetailQuery = useQuery({
    queryKey: ['artifacts', 'viewer-detail', workspaceId, selectedDocument?.artifact_id],
    queryFn: () => artifactsApi.get(selectedDocument!.artifact_id),
    enabled: Boolean(isOpen && !isVaultPreview && selectedDocument?.artifact_id && !currentStreamingArtifact?.isStreaming),
    retry: false, staleTime: 0,
  });
  const artifactReadable = Boolean(isOpen && !isVaultPreview && artifactDetailQuery.data && !artifactDetailQuery.isError && !artifactDetailQuery.isFetching);
  const fileDetailQuery = useQuery({
    queryKey: ['vault', 'file-detail', workspaceId, selectedDocument?.fileId],
    enabled: isOpen && showingDetails && !!selectedDocument?.fileId,
    queryFn: async () => ({
      file: await vaultApi.getFile(selectedDocument!.fileId!),
      versions: await vaultApi.listVersions(selectedDocument!.fileId!),
    }),
  });
  const detailFile = fileDetailQuery.data?.file;
  const detailMimeType = detailFile?.mime_type || selectedDocument?.mimeType || 'Unknown';
  const canRetryEvidence = Boolean(
    currentUser?.roles?.some((role) => ['owner', 'admin', 'super_admin'].includes(role))
    || ['owner', 'admin'].includes(currentWorkspace?.user_role || ''),
  );
  const [retryingEvidence, setRetryingEvidence] = useState(false);
  const retryEvidence = async () => {
    if (!selectedDocument?.fileId || retryingEvidence) return;
    setRetryingEvidence(true);
    try {
      await vaultApi.reindexFile(selectedDocument.fileId);
      await queryClient.invalidateQueries({ queryKey: ['vault'] });
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Evidence processing could not be restarted.');
    } finally {
      setRetryingEvidence(false);
    }
  };

  // Keep the existing width preference for callers that inspect panel state.
  useEffect(() => {
    if (isOpen) {
      setDocPanelWidth((panelWidth / window.innerWidth) * 100);
    }
  }, [isOpen, panelWidth, setDocPanelWidth]);
  
  // When a source panel is also open, preserve the established narrower split.
  const effectiveWidth = showCitationPanel ? 440 : panelWidth;
  const canResize = docked && !showCitationPanel;

  // Handle resize drag
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const actualWidth = panelRef.current?.getBoundingClientRect().width || panelWidth;
    const availableWidth = (panelRef.current?.parentElement?.clientWidth || window.innerWidth) - 20;
    resizeOriginRef.current = {
      x: e.clientX,
      width: actualWidth,
      maxWidth: Math.min(960, availableWidth - Math.min(384, availableWidth * 0.45) - 10),
    };
    pendingPanelWidthRef.current = actualWidth;
    setIsDragging(true);
    setDocPanelDragging(true);
  }, [panelWidth, setDocPanelDragging]);

  useEffect(() => {
    if (!isDragging || !isOpen || !canResize) {
      if (isDragging) setIsDragging(false);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const { x, width, maxWidth } = resizeOriginRef.current;
      pendingPanelWidthRef.current = Math.min(maxWidth, Math.max(Math.min(360, maxWidth), width + x - e.clientX));
      if (resizeFrameRef.current !== null) return;
      resizeFrameRef.current = window.requestAnimationFrame(() => {
        resizeFrameRef.current = null;
        setPanelWidth(pendingPanelWidthRef.current);
      });
    };

    const handleMouseUp = () => {
      if (resizeFrameRef.current !== null) {
        window.cancelAnimationFrame(resizeFrameRef.current);
        resizeFrameRef.current = null;
      }
      setPanelWidth(pendingPanelWidthRef.current);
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
      setDocPanelDragging(false);
    };
  }, [canResize, isDragging, isOpen, setDocPanelDragging]);

  useEffect(() => {
    if (!isOpen || showCitationPanel) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose, showCitationPanel]);

  const copyContent = useCallback(() => {
    if (docPanelContent) {
      navigator.clipboard.writeText(docPanelContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [docPanelContent]);

  // Fetch vault file content when previewing a vault file
  useEffect(() => {
    if (!isOpen || !isVaultPreview || !selectedDocument?.fileId || selectedDocument.sourceLocation) {
      setPreviewFileId(null);
      setVaultPreviewContent(null);
      setVaultPreviewHtml(null);
      setDocxBlob(null);
      setPptxBlob(null);
      setSpreadsheetData(null);
      setVaultPreviewError(null);
      setVaultPreviewLoading(false);
      setVaultPreviewUrl(null);
      setVaultPdfBytes(null);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;
    const fileId = selectedDocument.fileId;
    const requestedMimeType = selectedDocument.mimeType;

    setPreviewFileId(fileId);
    setVaultPreviewLoading(true);
    setVaultPreviewUrl(null);
    setVaultPdfBytes(null);
    setVaultPreviewError(null);
    setVaultPreviewContent(null);
    setVaultPreviewHtml(null);
    setDocxBlob(null);
    setPptxBlob(null);
    setSpreadsheetData(null);

    vaultApi.downloadFile(fileId)
      .then(async (blob) => {
        if (cancelled) return;
        const mimeType = requestedMimeType || (await vaultApi.getFile(fileId)).mime_type;
        if (cancelled) return;
        setVaultPreviewMimeType(mimeType);

        // For text-based files, read as text
        if ((mimeType.startsWith('text/') && !XLSX_MIME_TYPES.includes(mimeType)) || ['application/json', 'application/xml', 'application/javascript'].includes(mimeType)) {
          const text = await blob.text();
          if (cancelled) return;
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
        else if (mimeType === 'application/pdf') {
          const bytes = new Uint8Array(await blob.arrayBuffer());
          if (!cancelled) setVaultPdfBytes(bytes);
        }
        // Images — create an object URL
        else if (mimeType.startsWith('image/')) {
          objectUrl = URL.createObjectURL(blob);
          setVaultPreviewUrl(objectUrl);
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
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, isVaultPreview, selectedDocument?.fileId, selectedDocument?.mimeType, selectedDocument?.sourceLocation, workspaceId]);

  // A saved result (including a returned older document) rechecks metadata
  // before displaying inline text, bytes, embeds or download controls.
  const [artifactLoading, setArtifactLoading] = useState(false);
  const [artifactBlob, setArtifactBlob] = useState<Blob | null>(null);
  const [artifactError, setArtifactError] = useState<string | null>(null);
  const [artifactLoadedFor, setArtifactLoadedFor] = useState<string | null>(null);
  useEffect(() => {
    setArtifactBlob(null); setArtifactLoadedFor(null); setArtifactError(null);
    if (!isOpen || isVaultPreview || !selectedDocument?.artifact_id || !artifactReadable) { setArtifactLoading(false); return; }
    const id = selectedDocument.artifact_id;
    if (docPanelContent) { setArtifactLoadedFor(id); setArtifactLoading(false); return; }
    let cancelled = false;
    setArtifactLoading(true);
    const fmt = (selectedDocument.format || '').toLowerCase();
    const isBinary = ['docx', 'doc', 'xlsx', 'xls', 'pdf', 'pptx', 'ppt'].includes(fmt);
    void artifactsApi.getViewBlob(id).then(async (blob) => {
      if (cancelled) return;
      if (isBinary) setArtifactBlob(blob);
      else {
        const text = await blob.text();
        if (cancelled) return;
        useUIStore.getState().setDocPanelContent(text);
      }
      setArtifactLoadedFor(id); setArtifactLoading(false);
    }).catch((cause) => {
      if (cancelled) return;
      setArtifactLoading(false);
      setArtifactError(cause instanceof ApiError && [401, 403, 404, 410].includes(cause.status ?? 0)
        ? 'This document is no longer available to you.' : 'This document could not be loaded.');
    });
    return () => { cancelled = true; };
  }, [isOpen, isVaultPreview, selectedDocument?.artifact_id, selectedDocument?.format, docPanelContent, artifactReadable]);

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
        <motion.aside
          ref={panelRef}
          role="dialog"
          aria-label={selectedDocument?.title ? `Document preview: ${selectedDocument.title}` : 'Document preview'}
          initial={docked
            ? { opacity: 0, x: 12, width: 0, minWidth: 0, marginLeft: 0, borderWidth: 0 }
            : { opacity: 0, x: 12 }}
          animate={docked
            ? { opacity: 1, x: 0, width: effectiveWidth, minWidth: 0, marginLeft: 10, borderWidth: 1 }
            : { opacity: 1, x: 0 }}
          exit={docked
            ? { opacity: 0, x: 12, width: 0, minWidth: 0, marginLeft: 0, borderWidth: 0 }
            : { opacity: 0, x: 12 }}
          transition={isDragging
            ? { duration: 0 }
            : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={`workspace-sidepeek ${docked ? 'workspace-sidepeek--docked' : 'workspace-sidepeek--floating'} ${isDragging ? 'select-none' : ''}`}
        >
          {/* Resize Handle - only show when citation panel is not open */}
          {canResize && (
            <div
              onMouseDown={handleMouseDown}
              aria-hidden="true"
              className="group absolute inset-y-0 left-0 z-10 w-3 cursor-ew-resize"
            >
              <div className={`absolute inset-y-0 left-0 w-px transition-colors ${isDragging ? 'bg-muted-foreground' : 'group-hover:bg-muted-foreground/60'}`} />
            </div>
          )}

          {/* Header with document title */}
          <div className="workspace-sidepeek-header">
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
                        } catch (error) {
                          notify.error(error instanceof Error ? error.message : 'Download failed');
                        }
                      }}
                      className="ui-control-copy workspace-sidepeek-control"
                      aria-label={`Download ${selectedDocument.title}`}
                    >
                      <Download className="w-4 h-4 text-muted-foreground" />
                    </button>
                  )}
                  {/* Download button for artifacts */}
                  {!isVaultPreview && artifactReadable && !artifactError && (
                    <button type="button"
                      onClick={() => { void downloadArtifact({ artifactId: selectedDocument.artifact_id, title: selectedDocument.title, format: selectedDocument.format }); }}
                      className="ui-control-copy workspace-sidepeek-control"
                      aria-label={`Download ${selectedDocument.title}`}
                    >
                      <Download className="w-4 h-4 text-muted-foreground" />
                    </button>
                  )}
                </>
              )}
            </div>
            {isVaultPreview && selectedDocument && (
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto h-8 shrink-0"
                onClick={() => setSelectedDocument({ ...selectedDocument, view: showingDetails ? 'preview' : 'details' })}
              >
                {showingDetails ? 'Open preview' : 'File details'}
              </Button>
            )}
            <button
              onClick={onClose}
              className="ui-control-copy workspace-sidepeek-control"
              aria-label="Close document preview"
            >
              <PanelRight mirrored className="h-4 w-4" />
            </button>
          </div>

          {/* Copy button bar - hide for vault preview and when both panels are open */}
          {!isVaultPreview && artifactReadable && !artifactError && !showCitationPanel && (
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
          {showingDetails && (
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
            {fileDetailQuery.isLoading ? <p className="mt-8 text-sm text-muted-foreground">Loading file details…</p> : fileDetailQuery.error ? <p role="alert" className="mt-8 text-sm text-destructive">File details could not be loaded.</p> : fileDetailQuery.data && detailFile && <div className="mt-8 space-y-8">
              <section><h3 className="mb-3 text-sm text-foreground">File information</h3><dl className="grid gap-x-8 gap-y-4 border-y border-border py-4 sm:grid-cols-2"><VaultFact label="Format" value={detailMimeType.split('/').pop()?.toUpperCase() || detailMimeType} /><VaultFact label="Folder" value={detailFile.folder || 'Vault root'} /><VaultFact label="Size" value={formatSize(detailFile.size)} /><VaultFact label="Updated" value={formatProductDate(detailFile.updated_at)} /><VaultFact label="Versions" value={String(fileDetailQuery.data.versions.length)} /></dl></section>
              {(detailFile.processing_issue || detailFile.error_message) && <section>
                <h3 className="mb-3 text-sm text-foreground">Cyrenza needs your attention</h3>
                <div className="space-y-3 border-y border-border py-4">
                  <p className="text-sm text-foreground">{detailFile.processing_issue?.message || detailFile.error_message}</p>
                  {detailFile.processing_issue?.recovery === 'replace' && <p className="text-xs text-muted-foreground">Replace this file with a copy that does not contain the unsupported or unsafe content.</p>}
                  {detailFile.processing_issue?.recovery === 'contact_support' && <p className="text-xs text-muted-foreground">Contact support with this file name and its processing issue code: {detailFile.processing_issue.code}.</p>}
                  {detailFile.processing_issue?.recovery === 'retry' && canRetryEvidence && (
                    <Button variant="secondary" size="sm" className="h-8" disabled={retryingEvidence} onClick={() => void retryEvidence()}>
                      {retryingEvidence ? 'Retrying…' : 'Retry processing'}
                    </Button>
                  )}
                  {detailFile.processing_issue?.recovery === 'retry' && !canRetryEvidence && <p className="text-xs text-muted-foreground">A workspace owner or administrator can retry processing.</p>}
                </div>
              </section>}
              <EvidenceVersions versions={fileDetailQuery.data.versions as unknown as Record<string, unknown>[]} />
              <section><h3 className="mb-3 text-sm text-foreground">Access</h3><dl className="grid gap-x-8 gap-y-4 border-y border-border py-4 sm:grid-cols-2"><VaultFact label="Workspace" value={currentWorkspace?.name || 'Current workspace'} /><VaultFact label="Access" value={productFieldLabel(detailFile.access_level)} /><VaultFact label="Available to" value={detailFile.allowed_users?.length ? `${detailFile.allowed_users.length} selected members` : detailFile.access_level === 'workspace' || !detailFile.access_level ? 'All workspace members' : 'Owner and administrators'} /></dl></section>
            </div>}
            </div>
          )}
          {isVaultPreview && selectedDocument?.sourceLocation && selectedDocument.fileId && !showingDetails ? (
            <div className="min-h-0 flex-1 overflow-auto px-4 pb-4">
              <CitedSourcePreview key={`${workspaceId}:${selectedDocument.fileId}:${JSON.stringify(selectedDocument.sourceLocation)}`}
                fileId={selectedDocument.fileId} title={selectedDocument.title} location={selectedDocument.sourceLocation} />
            </div>
          ) : <div hidden={showingDetails} className={`min-h-0 flex-1 overflow-y-auto ${docxBlob ? '' : 'px-4 pb-4'}`} ref={contentRef}>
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
            <div className="min-h-full">
              <div>
                {isVaultPreview ? (
                  /* Vault File Preview — read-only */
                  <>
                    {vaultPreviewLoading && (
                      <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-normal tracking-[-0.025em]">Loading preview...</span>
                      </div>
                    )}

                    {vaultPreviewError && !vaultPreviewLoading && (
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
                        <div className="flex flex-col bg-white" style={{ height: 'calc(100vh - 140px)' }}>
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
                    {vaultPreviewUrl && vaultPreviewMimeType.startsWith('image/') && !vaultPreviewLoading && (
                      <div className="flex items-center justify-center">
                        <img
                          src={vaultPreviewUrl}
                          alt={selectedDocument?.title || 'Document preview'}
                          className="max-w-full max-h-[70vh] object-contain"
                        />
                      </div>
                    )}

                    {/* PDF preview */}
                    {vaultPdfBytes && vaultPreviewMimeType === 'application/pdf' && !vaultPreviewLoading && (
                      <PdfDocumentPreview bytes={vaultPdfBytes} />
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
                    {!vaultPreviewLoading && !vaultPreviewError && !vaultPreviewContent && !vaultPreviewHtml && !docxBlob && !pptxBlob && !spreadsheetData && !vaultPreviewUrl && !vaultPdfBytes && selectedDocument && (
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
                    {artifactReadable && artifactDetailQuery.data?.metadata?.is_stale === true && <p role="status" className="mb-4 text-sm text-muted-foreground">
                      Out of date. A source used for this document has changed. This is the preserved earlier version; ask the Assistant to update it before relying on it.
                    </p>}
                    {artifactDetailQuery.isError && <p role="alert" className="py-6 text-sm text-muted-foreground">{artifactDetailQuery.error instanceof ApiError && [401, 403, 404, 410].includes(artifactDetailQuery.error.status ?? 0)
                      ? 'This document is no longer available to you.' : 'This document could not be checked. Try reopening it.'}</p>}
                    {artifactError && <p role="alert" className="py-6 text-sm text-muted-foreground">{artifactError}</p>}
                    {!artifactReadable && !artifactDetailQuery.isError && <p role="status" className="py-6 text-sm text-muted-foreground">Loading document…</p>}
                    {!docPanelContent && (currentStreamingArtifact?.isStreaming || artifactLoading) && (
                      <div className="flex items-center gap-2 mb-4 text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm tracking-[-0.025em]">
                          Opening document…
                        </span>
                      </div>
                    )}

                    {(() => {
                      if (!artifactReadable || artifactError || artifactLoadedFor !== selectedDocument?.artifact_id) return null;
                      const fmt = currentStreamingArtifact?.format || selectedDocument?.format || 'markdown';
                      const isBinaryFormat = ['docx', 'xlsx', 'pdf', 'pptx', 'ppt'].includes(fmt);
                      const isComplete = currentStreamingArtifact && !currentStreamingArtifact.isStreaming;
                      const isPptx = fmt === 'pptx' || fmt === 'ppt';

                      // PPTX — Office Online embed via DocumentRenderer. Uses
                      // the signed download_url directly (no blob fetch).
                      if (isPptx && artifactBlob) {
                        return (
                          <DocumentRenderer
                            blob={artifactBlob}
                            format={fmt}
                            title={selectedDocument?.title || currentStreamingArtifact?.title}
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
          </div>}
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default DocPanel;

function VaultFact({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-sm text-foreground">{value}</dd></div>; }

function EvidenceVersions({ versions }: { versions: Record<string, unknown>[] }) {
  if (versions.length === 0) return null;
  return <section><h3 className="mb-3 text-sm text-foreground">Versions</h3><div className="divide-y divide-border border-y border-border">{versions.map((record, index) => <div key={String(record.file_id ?? index)} className="flex items-start justify-between gap-5 py-3"><div><p className="text-sm text-foreground">v{String(record.version ?? index + 1)}{record.is_latest ? ' · Current' : ''}</p><p className="mt-1 text-xs text-muted-foreground">{formatProductDate(safeText(record.created_at))}</p></div><p className="text-xs text-muted-foreground">{typeof record.size_bytes === 'number' ? formatSize(record.size_bytes) : '—'}</p></div>)}</div></section>;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function recordValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.map(recordValue).join(' · ');
  if (typeof value === 'object') return recordSummary(value as Record<string, unknown>);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

function safeText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function recordSummary(record: Record<string, unknown>): string {
  return Object.entries(record).map(([key, value]) => `${productFieldLabel(key)}: ${recordValue(value)}`).join(' · ');
}
