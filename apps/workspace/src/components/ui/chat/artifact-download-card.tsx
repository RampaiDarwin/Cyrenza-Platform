import React, { useCallback } from 'react';
import { Download, FileText, FileSpreadsheet, FileType, FileCode, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getApiBaseUrl } from '@/lib/api';
import { useUIStore, useChatStore } from '@/stores';

interface ArtifactDownloadCardProps {
  artifact_id: string;
  title: string;
  format: string;
  download_url?: string;
  size_bytes?: number;
  fallback?: boolean;
  className?: string;
}

const FORMAT_LABELS: Record<string, string> = {
  markdown: 'Markdown',
  html: 'HTML',
  pdf: 'PDF',
  docx: 'Word Document',
  xlsx: 'Excel Spreadsheet',
  json: 'JSON',
  csv: 'CSV',
};

/** Formats that are real binary files requiring browser download */
const BINARY_FORMATS = new Set(['docx', 'xlsx', 'pdf']);

const FORMAT_COLORS: Record<string, string> = {
  docx: 'text-blue-500',
  xlsx: 'text-green-600',
  pdf: 'text-red-500',
  csv: 'text-green-600',
  html: 'text-orange-500',
  json: 'text-yellow-600',
  markdown: 'text-muted-foreground',
};

const FORMAT_LOGOS: Record<string, string> = {
  docx: '/Logos/microsoft-word.svg',
  doc: '/Logos/microsoft-word.svg',
  xlsx: '/Logos/microsoft-excel.svg',
  xls: '/Logos/microsoft-excel.svg',
  pptx: '/Logos/microsoft-powerpoint.svg',
  ppt: '/Logos/microsoft-powerpoint.svg',
  pdf: '/Logos/adobe-acrobat.svg',
};

function FormatIcon({ format, className }: { format: string; className?: string }) {
  const logo = FORMAT_LOGOS[format];
  if (logo) {
    return <img src={logo} alt={format} className={cn('w-4 h-4 flex-shrink-0 object-contain', className)} />;
  }

  const color = FORMAT_COLORS[format] || 'text-muted-foreground';
  const cls = cn('w-4 h-4 flex-shrink-0', color, className);

  switch (format) {
    case 'xlsx':
    case 'csv':
      return <FileSpreadsheet className={cls} />;
    case 'html':
    case 'json':
      return <FileCode className={cls} />;
    default:
      return <FileText className={cls} />;
  }
}

function formatSize(bytes: number): string {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

/**
 * Download card for artifacts created by the create_artifact tool.
 * Handles binary formats (DOCX, XLSX, PDF) via proper browser download,
 * and text formats (markdown, HTML, JSON) via direct link.
 */
export const ArtifactDownloadCard: React.FC<ArtifactDownloadCardProps> = ({
  artifact_id,
  title,
  format,
  download_url,
  size_bytes,
  fallback,
  className,
}) => {
  const formatLabel = FORMAT_LABELS[format] || format.toUpperCase();
  const isBinary = BINARY_FORMATS.has(format);

  // Resolve download URL — backend sends relative paths like "/v1/artifacts/{id}/download"
  // which the browser would resolve against the frontend origin (wrong).
  // Prepend the API base URL for relative paths.
  const resolveUrl = (url: string | undefined, fallbackPath: string): string => {
    if (!url) return `${getApiBaseUrl()}${fallbackPath}`;
    // Already absolute
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    // Relative — prepend API base
    return `${getApiBaseUrl()}${url.startsWith('/v1/') ? url.slice(3) : url}`;
  };

  const resolvedDownloadUrl = resolveUrl(download_url, `/artifacts/${artifact_id}/download`);

  const handleDownload = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault();

    try {
      const res = await fetch(resolvedDownloadUrl, { credentials: 'include' });
      if (!res.ok) throw new Error('Download failed');
      const meta = await res.json();

      // Step 2: meta.download_url is the token URL (e.g. /v1/artifacts/{id}/content?token=abc)
      const contentUrl = meta.download_url
        ? resolveUrl(meta.download_url, `/artifacts/${artifact_id}/content`)
        : resolvedDownloadUrl;
      const link = document.createElement('a');
      link.href = contentUrl;
      link.download = meta.filename || `${title}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      const contentUrl = resolveUrl(download_url, `/artifacts/${artifact_id}/content?format=${format}`);
      window.open(contentUrl, '_blank');
    }
  }, [artifact_id, download_url, resolvedDownloadUrl, title, format]);

  const openDocPanel = useUIStore((s) => s.openDocPanel);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    // Try to get content from streaming state or existing docPanelContent
    const streamingArtifacts = useChatStore.getState().streaming.artifacts;
    const match = streamingArtifacts.find(a => a.artifact_id === artifact_id);
    const existingContent = useUIStore.getState().workspaceUI.docPanelContent;
    const content = match?.content || existingContent || '';

    openDocPanel({
      artifact_id,
      type: format,
      title,
      content,
      format: format === 'markdown' ? 'markdown' : format,
    });
  }, [artifact_id, format, title, openDocPanel]);

  return (
    <div
      onClick={handleClick}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 border border-border bg-muted/30 hover:bg-muted/60 transition-colors group cursor-pointer',
        className,
      )}
    >
      <FormatIcon format={format} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-normal tracking-[-0.07em] text-foreground truncate">
          {title}
        </p>
        <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground flex items-center gap-1.5">
          <span>{formatLabel}</span>
          {size_bytes != null && size_bytes > 0 && (
            <>
              <span className="opacity-40">·</span>
              <span>{formatSize(size_bytes)}</span>
            </>
          )}
        </p>
        {fallback && (
          <p className="text-xs font-normal tracking-[-0.07em] text-amber-500 flex items-center gap-1 mt-0.5">
            <AlertTriangle className="w-3 h-3" />
            File generation fell back to markdown
          </p>
        )}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleDownload(e);
        }}
        className="p-1 text-muted-foreground/50 hover:text-foreground transition-colors flex-shrink-0"
        title="Download"
      >
        <Download className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
