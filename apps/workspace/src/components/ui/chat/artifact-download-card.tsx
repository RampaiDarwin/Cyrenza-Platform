import React, { useCallback, useEffect, useState } from 'react';
import { DownloadSimple as Download, ArrowsOutSimple as Maximize2, DotsThree as MoreHorizontal, ClockCounterClockwise as History, Trash as Trash2, FileText, FileXls as FileSpreadsheet, FileCode } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { artifactsApi, getApiBaseUrl } from '@/lib/api';
import { downloadArtifact } from '@/lib/artifact-download';
import type { ArtifactPreviewResponse } from '@/lib/api/artifacts';
import { useUIStore, useChatStore } from '@/stores';
import { ArtifactFullViewModal } from '@/components/workspace/ArtifactFullViewModal';
import { ArtifactVersionsModal } from '@/components/workspace/ArtifactVersionsModal';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import { ArtifactCitationsDrawer } from '@/components/ui/chat/artifact-citations-drawer';
import { useDeleteArtifact } from '@/hooks/useArtifacts';
import { notify } from '@/lib/notify';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/overlay/dropdown-menu';

interface ArtifactDownloadCardProps {
  artifact_id: string;
  title: string;
  format: string;
  download_url?: string;
  size_bytes?: number;
  className?: string;
}

const FORMAT_LABELS: Record<string, string> = {
  markdown: 'Markdown', html: 'HTML', pdf: 'PDF', docx: 'Word Document',
  xlsx: 'Excel Spreadsheet', json: 'JSON', csv: 'CSV', pptx: 'PowerPoint Presentation',
};
const FORMAT_LOGOS: Record<string, string> = {
  docx: '/Logos/microsoft-word.svg', doc: '/Logos/microsoft-word.svg',
  xlsx: '/Logos/microsoft-excel.svg', xls: '/Logos/microsoft-excel.svg',
  pptx: '/Logos/microsoft-powerpoint.svg', ppt: '/Logos/microsoft-powerpoint.svg', pdf: '/Logos/adobe-acrobat.svg',
};
const THUMBNAIL_FORMATS = new Set(['docx', 'xlsx', 'pdf', 'pptx']);

export function FormatIcon({ format, className }: { format: string; className?: string }) {
  if (FORMAT_LOGOS[format]) return <img src={FORMAT_LOGOS[format]} alt={format} className={cn('h-4 w-4 shrink-0 object-contain', className)} />;
  const Icon = ['xlsx', 'csv'].includes(format) ? FileSpreadsheet : ['html', 'json'].includes(format) ? FileCode : FileText;
  return <Icon className={cn('h-4 w-4 shrink-0 text-muted-foreground', className)} />;
}

function formatSize(bytes: number): string {
  return bytes >= 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : bytes >= 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${bytes} B`;
}

function resolvePreviewUrl(url?: string | null) {
  if (!url) return null;
  if (url.startsWith('/')) return `${getApiBaseUrl()}${url.startsWith('/v1/') ? url.slice(3) : url}`;
  return url;
}

/** A saved Assistant output. Historical filing and private review fields are not actions. */
export const ArtifactDownloadCard: React.FC<ArtifactDownloadCardProps> = ({ artifact_id, title, format, download_url, size_bytes, className }) => {
  const [preview, setPreview] = useState<ArtifactPreviewResponse | null>(null);
  const [isFullViewOpen, setIsFullViewOpen] = useState(false);
  const [isVersionsOpen, setIsVersionsOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const deleteArtifact = useDeleteArtifact();
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  useEffect(() => {
    let cancelled = false;
    setPreview(null);
    void artifactsApi.getPreview(artifact_id).then((value) => { if (!cancelled) setPreview(value); }).catch(() => { /* Optional preview; the saved output remains inspectable. */ });
    return () => { cancelled = true; };
  }, [artifact_id]);
  const handleDownload = useCallback(async () => {
    await downloadArtifact({ artifactId: artifact_id, downloadUrl: download_url, title, format });
  }, [artifact_id, download_url, title, format]);
  const open = () => {
    const chat = useChatStore.getState();
    const matching = chat.streaming.artifacts.find((item) => item.artifact_id === artifact_id);
    const ui = useUIStore.getState().workspaceUI;
    openDocPanel({ artifact_id, type: format, title, format,
      content: matching?.content || (ui.selectedDocument?.artifact_id === artifact_id ? ui.docPanelContent : '') || '',
      sourceConversationId: chat.currentConversationId || undefined });
  };
  const remove = async () => {
    try { await deleteArtifact.mutateAsync(artifact_id); setIsDeleteOpen(false); setIsDeleted(true); }
    catch (cause) { notify.error(cause instanceof Error ? cause.message : 'This saved output could not be removed.'); }
  };
  const hasPreview = preview?.has_preview && preview.preview_url;
  const thumbnail = hasPreview && THUMBNAIL_FORMATS.has(format)
    && (preview.preview_url!.startsWith('data:image') || /\.(png|jpg|jpeg|gif|webp)(\?|$)/i.test(preview.preview_url!));
  const iconButton = 'ui-control-copy shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground';
  if (isDeleted) return null;
  return <div className={cn('group border border-border bg-muted/30 transition-colors hover:bg-muted/60', className)}>
    {hasPreview && <button type="button" title="Open full view" onClick={() => setIsFullViewOpen(true)} className="block w-full overflow-hidden border-b border-border text-left">
      {thumbnail ? <img src={resolvePreviewUrl(preview.preview_url)!} alt={`${title} preview`} loading="lazy" className="max-h-40 w-full object-contain object-top" />
        : <p className="line-clamp-3 whitespace-pre-wrap px-3 py-2.5 text-sm text-muted-foreground">{preview.preview_url}</p>}
    </button>}
    <div className="flex items-center gap-3 px-3 py-2.5">
      <FormatIcon format={format} />
      <div className="min-w-0 flex-1">
        <button type="button" onClick={open} className="ui-control-copy max-w-full truncate text-left text-foreground hover:underline focus-visible:underline focus-visible:outline-none">{title}</button>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground"><span>{FORMAT_LABELS[format] || format.toUpperCase()}</span>
          {size_bytes != null && size_bytes > 0 && <><span aria-hidden="true">·</span><span>{formatSize(size_bytes)}</span></>}
        </p>
      </div>
      <button type="button" title="Full view" className={iconButton} onClick={() => setIsFullViewOpen(true)}><Maximize2 className="h-3.5 w-3.5" /></button>
      <button type="button" title="Download" className={iconButton} onClick={() => { void handleDownload(); }}><Download className="h-3.5 w-3.5" /></button>
      <DropdownMenu><DropdownMenuTrigger asChild><button type="button" title="More" className={iconButton}><MoreHorizontal className="h-3.5 w-3.5" /></button></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onSelect={() => setIsVersionsOpen(true)}><History />Versions</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setIsDeleteOpen(true)} className="text-destructive focus:text-destructive"><Trash2 />Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <ArtifactCitationsDrawer artifactId={artifact_id} />
    <ArtifactFullViewModal artifactId={artifact_id} title={title} format={format} open={isFullViewOpen} onOpenChange={setIsFullViewOpen} onDownload={() => { void handleDownload(); }} />
    <ArtifactVersionsModal artifactId={artifact_id} artifactTitle={title} open={isVersionsOpen} onOpenChange={setIsVersionsOpen} />
    <ConfirmDeleteModal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} onConfirm={remove}
      title="Delete saved output" description="Request removal of this saved output. Required records may be retained." itemName={title} isLoading={deleteArtifact.isPending} closeOnConfirm={false} />
  </div>;
};
