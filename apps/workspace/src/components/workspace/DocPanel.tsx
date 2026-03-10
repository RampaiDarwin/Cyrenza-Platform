import React, { useRef, useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  ExternalLink,
  Loader2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Copy,
  Undo2,
  Redo2,
  GripVertical,
  ChevronDown,
  Download,
  FileText
} from 'lucide-react';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { useUIStore, useChatStore } from '@/stores';
import { vaultApi } from '@/lib/api';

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

interface DocPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const DocPanel: React.FC<DocPanelProps> = ({ isOpen, onClose }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [panelWidth, setPanelWidth] = useState(50); // percentage
  const [isDragging, setIsDragging] = useState(false);
  const [showHeadingMenu, setShowHeadingMenu] = useState(false);
  const [currentHeading, setCurrentHeading] = useState('Paragraph');
  
  // Vault preview state
  const [vaultPreviewContent, setVaultPreviewContent] = useState<string | null>(null);
  const [vaultPreviewHtml, setVaultPreviewHtml] = useState<string | null>(null);
  const [vaultPreviewLoading, setVaultPreviewLoading] = useState(false);
  const [vaultPreviewError, setVaultPreviewError] = useState<string | null>(null);
  const [vaultPreviewUrl, setVaultPreviewUrl] = useState<string | null>(null);
  
  // Spreadsheet preview state
  const [spreadsheetData, setSpreadsheetData] = useState<{
    sheets: { name: string; headers: string[]; rows: (string | number | null)[][]; colCount: number }[];
    activeSheet: number;
  } | null>(null);
  
  // Get doc panel state from UI store
  const docPanelContent = useUIStore(state => state.workspaceUI.docPanelContent);
  const selectedDocument = useUIStore(state => state.workspaceUI.selectedDocument);
  const updateDocPanelContent = useUIStore(state => state.updateDocPanelContent);
  const setDocPanelWidth = useUIStore(state => state.setDocPanelWidth);
  const setDocPanelDragging = useUIStore(state => state.setDocPanelDragging);
  const showCitationPanel = useUIStore(state => state.workspaceUI.showCitationPanel);
  const showSidebarWithPanels = useUIStore(state => state.workspaceUI.showSidebarWithPanels);
  
  // Get streaming artifact state from chat store
  const streamingArtifactId = useChatStore(state => state.streaming.streamingArtifactId);
  const artifacts = useChatStore(state => state.streaming.artifacts);
  const currentStreamingArtifact = streamingArtifactId 
    ? artifacts.find(a => a.artifact_id === streamingArtifactId) 
    : null;
  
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
      const clampedWidth = Math.min(80, Math.max(30, newWidth));
      setPanelWidth(clampedWidth);
      setDocPanelWidth?.(clampedWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setDocPanelDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, setDocPanelWidth]);

  // Text formatting functions
  const formatText = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value);
    contentRef.current?.focus();
  }, []);

  const insertLink = useCallback(() => {
    const url = prompt('Enter URL:');
    if (url) {
      formatText('createLink', url);
    }
  }, [formatText]);

  const headingOptions = [
    { value: 'Paragraph', label: 'Paragraph' },
    { value: 'H1', label: 'Heading 1' },
    { value: 'H2', label: 'Heading 2' },
    { value: 'H3', label: 'Heading 3' }
  ];

  const formatHeading = useCallback((heading: string) => {
    const tag = heading === 'Paragraph' ? 'p' : heading.toLowerCase();
    formatText('formatBlock', tag);
    setCurrentHeading(heading);
    setShowHeadingMenu(false);
  }, [formatText]);

  const getCurrentHeadingLabel = () => {
    const option = headingOptions.find(h => h.value === currentHeading);
    return option?.label || 'Paragraph';
  };

  const copyContent = useCallback(() => {
    if (contentRef.current) {
      const text = contentRef.current.innerText;
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, []);

  // Handle content changes
  const handleContentChange = useCallback(() => {
    if (contentRef.current) {
      updateDocPanelContent(contentRef.current.innerHTML);
    }
  }, [updateDocPanelContent]);

  // Set initial content when panel opens
  useEffect(() => {
    if (isOpen && contentRef.current && docPanelContent && !isVaultPreview) {
      contentRef.current.innerHTML = docPanelContent;
    }
  }, [isOpen, docPanelContent, isVaultPreview]);

  // Fetch vault file content when previewing a vault file
  useEffect(() => {
    if (!isOpen || !isVaultPreview || !selectedDocument?.fileId) {
      setVaultPreviewContent(null);
      setVaultPreviewHtml(null);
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
    setSpreadsheetData(null);

    vaultApi.downloadFile(fileId)
      .then(async (blob) => {
        if (cancelled) return;

        // For text-based files, read as text
        if (mimeType.startsWith('text/') || ['application/json', 'application/xml', 'application/javascript'].includes(mimeType)) {
          const text = await blob.text();
          setVaultPreviewContent(text);
        }
        // For Word documents (.docx), convert to HTML with mammoth
        else if (DOCX_MIME_TYPES.includes(mimeType)) {
          const arrayBuffer = await blob.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer });
          setVaultPreviewHtml(result.value);
        }
        // For Excel spreadsheets (.xlsx, .xls, .csv), parse into structured data
        else if (XLSX_MIME_TYPES.includes(mimeType)) {
          const arrayBuffer = await blob.arrayBuffer();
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

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (vaultPreviewUrl) {
        URL.revokeObjectURL(vaultPreviewUrl);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close heading menu on outside click
  useEffect(() => {
    const handleClickOutside = () => {
      if (showHeadingMenu) {
        setShowHeadingMenu(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showHeadingMenu]);

  // Toolbar button component
  const ToolbarButton: React.FC<{
    onClick: () => void;
    icon: React.ReactNode;
    title: string;
    isActive?: boolean;
  }> = ({ onClick, icon, title, isActive }) => (
    <Tooltip content={title} position="top">
      <button
        onClick={onClick}
        className={`p-1.5 transition-colors ${
          isActive 
            ? 'text-foreground'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        {icon}
      </button>
    </Tooltip>
  );

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <motion.div
          ref={panelRef}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{
            duration: 0.5,
            ease: 'easeOut'
          }}
          style={{ 
            width: `calc(${effectiveWidth}% - ${sidebarOffset}px)`, 
            right: showCitationPanel ? `calc(37.5% - ${sidebarOffset / 2}px)` : 0
          }}
          className={`fixed top-12 h-[calc(100%-48px)] flex flex-col z-40 bg-muted ${isDragging ? 'select-none' : ''}`}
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
                  {isVaultPreview ? (
                    <div className="px-2 py-0.5 rounded text-xs font-normal tracking-tighter flex-shrink-0 bg-muted text-muted-foreground">
                      {selectedDocument.type}
                    </div>
                  ) : (
                    <div className="px-2 py-0.5 rounded text-xs font-normal tracking-tighter flex-shrink-0 bg-muted text-muted-foreground">
                      {selectedDocument.type}
                    </div>
                  )}
                  <span className="text-sm font-medium text-foreground truncate">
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
                      className="ml-2 p-1 rounded hover:bg-accent transition-colors"
                    >
                      <Download className="w-4 h-4 text-muted-foreground" />
                    </button>
                  )}
                  {/* Download button for artifacts */}
                  {!isVaultPreview && currentStreamingArtifact?.download_url && (
                    <a 
                      href={currentStreamingArtifact.download_url}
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
              className="p-1.5 rounded transition-colors hover:bg-accent flex-shrink-0"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          {/* Toolbar - hide for vault preview and when both panels are open */}
          {!isVaultPreview && !showCitationPanel && (
            <div className="flex items-center justify-center px-4 py-2 mx-4 rounded bg-card">
              <div className="flex items-center gap-1">
              
              {/* Heading Dropdown */}
              <div className="relative" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                <button
                  onClick={() => setShowHeadingMenu(!showHeadingMenu)}
                  className="flex items-center gap-1 px-2 py-1 text-sm font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground"
                >
                  <span className="font-medium">{getCurrentHeadingLabel()}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${showHeadingMenu ? 'rotate-180' : ''}`} />
                </button>
                {showHeadingMenu && (
                  <div className="absolute top-full left-0 mt-1 w-32 py-1 border rounded-lg shadow-lg z-50 bg-popover border-border">
                    {headingOptions.map((heading) => (
                      <button
                        key={heading.value}
                        onClick={() => formatHeading(heading.value)}
                        className={`w-full px-3 py-1.5 text-left text-sm font-normal tracking-tighter transition-colors hover:bg-accent ${
                          currentHeading === heading.value ? 'text-foreground font-medium' : 'text-muted-foreground'
                        }`}
                      >
                        {heading.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="w-px h-5 mx-1.5 bg-border" />

              <ToolbarButton
                onClick={() => formatText('bold')}
                icon={<Bold className="w-4 h-4" />}
                title="Bold (⌘B)"
              />
              <ToolbarButton
                onClick={() => formatText('italic')}
                icon={<Italic className="w-4 h-4" />}
                title="Italic (⌘I)"
              />
              <ToolbarButton
                onClick={() => formatText('underline')}
                icon={<Underline className="w-4 h-4" />}
                title="Underline (⌘U)"
              />
              <ToolbarButton
                onClick={() => formatText('strikeThrough')}
                icon={<Strikethrough className="w-4 h-4" />}
                title="Strikethrough"
              />

              <div className="w-px h-5 mx-1.5 bg-border" />

              <ToolbarButton
                onClick={() => formatText('justifyLeft')}
                icon={<AlignLeft className="w-4 h-4" />}
                title="Align Left"
              />
              <ToolbarButton
                onClick={() => formatText('justifyCenter')}
                icon={<AlignCenter className="w-4 h-4" />}
                title="Align Center"
              />
              <ToolbarButton
                onClick={() => formatText('justifyRight')}
                icon={<AlignRight className="w-4 h-4" />}
                title="Align Right"
              />

              <div className="w-px h-5 mx-1.5 bg-border" />

              <ToolbarButton
                onClick={() => formatText('insertUnorderedList')}
                icon={<List className="w-4 h-4" />}
                title="Bullet List"
              />
              <ToolbarButton
                onClick={() => formatText('insertOrderedList')}
                icon={<ListOrdered className="w-4 h-4" />}
                title="Numbered List"
              />
              <ToolbarButton
                onClick={insertLink}
                icon={<ExternalLink className="w-4 h-4" />}
                title="Insert Link"
              />

              <div className="w-px h-5 mx-1.5 bg-border" />

              <ToolbarButton
                onClick={copyContent}
                icon={<Copy className="w-4 h-4" />}
                title={copied ? "Copied!" : "Copy content"}
              />

              <div className="w-px h-5 mx-1.5 bg-border" />

              <ToolbarButton
                onClick={() => formatText('undo')}
                icon={<Undo2 className="w-4 h-4" />}
                title="Undo (⌘Z)"
              />
              <ToolbarButton
                onClick={() => formatText('redo')}
                icon={<Redo2 className="w-4 h-4" />}
                title="Redo (⌘⇧Z)"
              />
              </div>
            </div>
          )}

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <div className="min-h-full bg-card">
              <div className="p-6">
                {isVaultPreview ? (
                  /* Vault File Preview — read-only */
                  <>
                    {vaultPreviewLoading && (
                      <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-normal tracking-tighter">Loading preview...</span>
                      </div>
                    )}

                    {vaultPreviewError && (
                      <div className="flex flex-col items-center gap-4 py-12 text-center">
                        <FileText className="w-10 h-10 text-muted-foreground" />
                        <div className="space-y-1">
                          <p className="text-sm font-normal tracking-tighter text-foreground">{selectedDocument?.title}</p>
                          <p className="text-xs font-normal tracking-tighter text-muted-foreground">{selectedDocument?.mimeType || 'Unknown type'}</p>
                        </div>
                        <p className="text-xs font-normal tracking-tighter text-muted-foreground max-w-sm">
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

                    {/* Word document (HTML) preview */}
                    {vaultPreviewHtml && !vaultPreviewLoading && !spreadsheetData && (
                      <div
                        className="text-sm leading-relaxed text-foreground prose prose-sm max-w-none
                          [&>h1]:text-lg [&>h1]:font-medium [&>h1]:mt-4 [&>h1]:mb-2
                          [&>h2]:text-base [&>h2]:font-medium [&>h2]:mt-3 [&>h2]:mb-2
                          [&>h3]:text-sm [&>h3]:font-medium [&>h3]:mt-2 [&>h3]:mb-1
                          [&>p]:mb-2 [&>p]:leading-relaxed
                          [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-2
                          [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-2
                          [&>li]:mb-1
                          [&>table]:w-full [&>table]:border-collapse [&>table]:my-3
                          [&_td]:border [&_td]:border-border [&_td]:px-2 [&_td]:py-1 [&_td]:text-xs
                          [&_th]:border [&_th]:border-border [&_th]:px-2 [&_th]:py-1 [&_th]:text-xs [&_th]:font-medium [&_th]:bg-muted
                          [&>blockquote]:border-l-2 [&>blockquote]:border-border [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:text-muted-foreground
                        "
                        dangerouslySetInnerHTML={{ __html: vaultPreviewHtml }}
                      />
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
                        <div className="flex flex-col -mx-6 -mb-6" style={{ height: 'calc(100vh - 140px)' }}>
                          {/* Sheet tabs */}
                          {spreadsheetData.sheets.length > 1 && (
                            <div className="flex items-center gap-0 border-b border-border px-2 bg-muted/30 flex-shrink-0">
                              {spreadsheetData.sheets.map((s, idx) => (
                                <button
                                  key={s.name}
                                  onClick={() => setSpreadsheetData(prev => prev ? { ...prev, activeSheet: idx } : null)}
                                  className={`px-3 py-1.5 text-[11px] font-normal tracking-tighter border-b-2 transition-colors ${
                                    idx === spreadsheetData.activeSheet
                                      ? 'border-foreground text-foreground bg-background'
                                      : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                  }`}
                                >
                                  {s.name}
                                </button>
                              ))}
                            </div>
                          )}
                          {/* Spreadsheet grid */}
                          <div className="overflow-auto flex-1 min-h-0">
                            <table className="border-collapse w-max min-w-full">
                              <thead className="sticky top-0 z-10">
                                <tr>
                                  <th className="w-10 min-w-[40px] bg-muted border border-border px-1 py-1 text-[10px] font-normal text-muted-foreground text-center sticky left-0 z-20" />
                                  {sheet.headers.map((_, ci) => (
                                    <th
                                      key={ci}
                                      className="bg-muted border border-border px-1 py-1 text-[10px] font-medium text-muted-foreground text-center min-w-[80px] tracking-wider"
                                    >
                                      {colLetter(ci)}
                                    </th>
                                  ))}
                                </tr>
                                <tr>
                                  <td className="bg-muted border border-border px-1 py-1 text-[10px] font-normal text-muted-foreground text-center sticky left-0 z-20">1</td>
                                  {sheet.headers.map((h, ci) => (
                                    <td
                                      key={ci}
                                      className="bg-muted/60 border border-border px-2 py-1.5 text-[11px] font-medium text-foreground truncate max-w-[200px]"
                                      title={String(h)}
                                    >
                                      {h}
                                    </td>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {sheet.rows.map((row, ri) => (
                                  <tr key={ri} className={ri % 2 === 0 ? 'bg-background' : 'bg-muted/20'}>
                                    <td className="bg-muted border border-border px-1 py-1 text-[10px] font-normal text-muted-foreground text-center sticky left-0 z-[5]">
                                      {ri + 2}
                                    </td>
                                    {row.map((cell, ci) => (
                                      <td
                                        key={ci}
                                        className={`border border-border px-2 py-1 text-[11px] font-normal truncate max-w-[200px] ${
                                          typeof cell === 'number' ? 'text-right tabular-nums text-foreground' : 'text-left text-foreground'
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
                          {/* Status bar */}
                          <div className="flex items-center justify-between px-3 py-1.5 border-t border-border bg-muted/30 flex-shrink-0 text-[10px] text-muted-foreground tracking-tighter">
                            <span>{sheet.rows.length} rows, {sheet.colCount} columns</span>
                            <span>{spreadsheetData.sheets.length > 1 ? `Sheet ${spreadsheetData.activeSheet + 1} of ${spreadsheetData.sheets.length}` : ''}</span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Image preview */}
                    {vaultPreviewUrl && selectedDocument?.mimeType?.startsWith('image/') && !vaultPreviewLoading && (
                      <div className="flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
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

                    {/* File metadata when no content available */}
                    {!vaultPreviewLoading && !vaultPreviewError && !vaultPreviewContent && !vaultPreviewHtml && !spreadsheetData && !vaultPreviewUrl && selectedDocument && (
                      <div className="flex flex-col items-center gap-3 py-12 text-center">
                        <FileText className="w-8 h-8 text-muted-foreground" />
                        <div className="space-y-1">
                          <p className="text-sm font-normal tracking-tighter text-foreground">{selectedDocument.title}</p>
                          <p className="text-xs font-normal tracking-tighter text-muted-foreground">{selectedDocument.mimeType || 'Unknown type'}</p>
                          <p className="text-xs font-normal tracking-tighter text-muted-foreground">{selectedDocument.format}</p>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  /* Artifact Editor — editable */
                  <>
                    {!docPanelContent && (
                      <div className="flex items-center gap-2 mb-4 text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Loading document...</span>
                      </div>
                    )}
                    
                    <div
                      ref={contentRef}
                      contentEditable
                      suppressContentEditableWarning
                      onInput={handleContentChange}
                      data-placeholder="Start typing..."
                      className="min-h-[400px] outline-none prose prose-sm max-w-none
                        text-foreground
                        empty:before:text-muted-foreground
                        empty:before:content-[attr(data-placeholder)] empty:before:pointer-events-none
                        [&>h1]:text-foreground [&>h2]:text-foreground [&>h3]:text-foreground
                        [&>h1]:text-xl [&>h1]:font-medium [&>h1]:mt-4 [&>h1]:mb-2
                        [&>h2]:text-lg [&>h2]:font-medium [&>h2]:mt-3 [&>h2]:mb-2
                        [&>h3]:text-base [&>h3]:font-medium [&>h3]:mt-2 [&>h3]:mb-1
                        [&>p]:mb-2 [&>p]:leading-relaxed
                        [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-2
                        [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-2
                        [&>li]:mb-1
                        [&>blockquote]:border-border [&>blockquote]:text-muted-foreground
                        [&>blockquote]:border-l-2 [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:my-2
                        [&>a]:text-foreground [&>a]:underline
                      "
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DocPanel;
