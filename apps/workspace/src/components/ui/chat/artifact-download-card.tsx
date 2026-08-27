import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Download,
  Maximize2,
  MoreHorizontal,
  History,
  Trash2,
  FileText,
  FileSpreadsheet,
  FileCode,
  AlertTriangle,
  GitCompare,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ListChecks,
  ChevronDown,
  Archive,
  BriefcaseBusiness,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { artifactsApi, getApiBaseUrl } from '@/lib/api';
import { downloadArtifact } from '@/lib/artifact-download';
import type { ArtifactPreviewResponse } from '@/lib/api/artifacts';
import type { ArtifactSynthesis } from '@/lib/api/types';
import { useUIStore, useChatStore } from '@/stores';
import { ArtifactFullViewModal } from '@/components/workspace/ArtifactFullViewModal';
import { ArtifactVersionsModal } from '@/components/workspace/ArtifactVersionsModal';
import { ArtifactRevisionsDiffModal } from '@/components/workspace/ArtifactRevisionsDiffModal';
import { ArtifactPromotionDialog } from '@/components/workspace/ArtifactPromotionDialog';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import { ArtifactCitationsDrawer } from '@/components/ui/chat/artifact-citations-drawer';
import { useDeleteArtifact } from '@/hooks/useArtifacts';
import { notify } from '@/lib/notify';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';

interface ArtifactDownloadCardProps {
  artifact_id: string;
  title: string;
  format: string;
  download_url?: string;
  size_bytes?: number;
  material_state?: 'conversation_working_material' | 'authoritative_deal_work';
  fallback?: boolean;
  className?: string;
  /**
   * Production and review metadata attached to the governed artifact result.
   */
  synthesis?: ArtifactSynthesis;
}

const FORMAT_LABELS: Record<string, string> = {
  markdown: 'Markdown',
  html: 'HTML',
  pdf: 'PDF',
  docx: 'Word Document',
  xlsx: 'Excel Spreadsheet',
  json: 'JSON',
  csv: 'CSV',
  pptx: 'PowerPoint Presentation',
};

/** Formats where `preview_url` is a PNG thumbnail URL (vs. a text snippet) */
const THUMBNAIL_FORMATS = new Set(['docx', 'xlsx', 'pdf', 'pptx']);

const FORMAT_COLORS: Record<string, string> = {
  docx: 'text-blue-500',
  xlsx: 'text-green-600',
  pdf: 'text-red-500',
  csv: 'text-green-600',
  html: 'text-orange-500',
  json: 'text-yellow-600',
  pptx: 'text-orange-600',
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

export function FormatIcon({ format, className }: { format: string; className?: string }) {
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
 * Resolve a preview_url coming from the backend. It can be:
 *   - already-absolute http(s) URL → use as-is
 *   - API-relative path like `/v1/artifacts/{id}/preview.png` → prepend API base
 *   - a text snippet (no leading slash, contains spaces, etc.) → leave alone so
 *     the caller can render it as text
 */
function resolvePreviewUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) {
    const base = getApiBaseUrl();
    return `${base}${url.startsWith('/v1/') ? url.slice(3) : url}`;
  }
  return url;
}

/**
 * Download card for files returned by governed professional production.
 * Handles binary formats (DOCX, XLSX, PDF) via proper browser download,
 * and text formats (markdown, HTML, JSON) via direct link.
 */
export const ArtifactDownloadCard: React.FC<ArtifactDownloadCardProps> = ({
  artifact_id,
  title,
  format,
  download_url,
  size_bytes,
  material_state,
  fallback,
  className,
  synthesis,
}) => {
  const formatLabel = FORMAT_LABELS[format] || format.toUpperCase();
  const materialLabel = material_state === 'conversation_working_material'
    ? 'Working material'
    : material_state === 'authoritative_deal_work'
      ? 'Deal work'
      : null;
  const canPromoteWorkingMaterial = material_state === 'conversation_working_material';
  // Product audit (2026-06-07) — quality / conviction / specificity scores
  // no longer badge the deliverable (eval internals, not partner-facing).
  const [preview, setPreview] = useState<ArtifactPreviewResponse | null>(null);
  const [isFullViewOpen, setIsFullViewOpen] = useState(false);
  const [isVersionsOpen, setIsVersionsOpen] = useState(false);
  const [isDiffOpen, setIsDiffOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPromotionOpen, setIsPromotionOpen] = useState(false);
  const [isSavingToVault, setIsSavingToVault] = useState(false);
  const [isSavedToVault, setIsSavedToVault] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const [suggestionDismissed, setSuggestionDismissed] = useState(false);
  const deleteArtifact = useDeleteArtifact();
  const sendMessage = useChatStore((s) => s.sendMessage);

  // v4 late-April 2026 (Tranche 12) — reviewer outcome + format advisor.
  const reviewIssues = synthesis?.review_issues ?? [];
  // A finished deliverable ships silently; only a genuine BLOCKING issue
  // earns one quiet, human-worded line.
  const hasBlockingIssue = reviewIssues.some((i) => i.severity === 'blocking');
  const formatSuggestion = synthesis?.format_suggestion;
  const version = synthesis?.version ?? 1;
  const hasRevisions = version > 1;
  const showFormatBanner = !!formatSuggestion && !suggestionDismissed;

  // Phase 3 (2026-06-10) — trust surfaces. The review verdict and the gate's
  // quality notes are honesty features: surfaced on the card, not hidden.
  // (`passed` and `reviewed` are the same verdict on different wire versions.)
  const reviewStatus = synthesis?.review_status;
  const reviewBadge = useMemo(() => {
    if (!reviewStatus) return null;
    switch (reviewStatus) {
      case 'passed':
      case 'reviewed':
        return {
          Icon: ShieldCheck,
          label: 'Reviewed',
          className: 'text-emerald-600 dark:text-emerald-500',
          title: 'Reviewed before delivery.',
        };
      case 'failed':
        return {
          Icon: ShieldAlert,
          label: 'Review failed',
          className: 'text-red-600 dark:text-red-400',
          title: 'Review raised issues — see the notes.',
        };
      case 'not_reviewed':
      default:
        return {
          Icon: Shield,
          label: 'Not reviewed',
          className: 'text-muted-foreground',
          title: 'The review pass did not run on this artifact.',
        };
    }
  }, [reviewStatus]);
  const qualityNotes = synthesis?.quality_notes ?? [];
  const [notesOpen, setNotesOpen] = useState(false);

  const handleReRender = useCallback(() => {
    if (!formatSuggestion) return;
    void sendMessage({
      content: `Re-render the "${title}" artifact as ${formatSuggestion.to}.`,
    });
    setSuggestionDismissed(true);
  }, [formatSuggestion, sendMessage, title]);

  // Fetch the preview thumbnail/snippet on mount. Failures are silent — the
  // card still renders with the format icon as a fallback.
  useEffect(() => {
    let cancelled = false;
    artifactsApi
      .getPreview(artifact_id)
      .then((res) => {
        if (!cancelled) setPreview(res);
      })
      .catch(() => {
        // Preview is nice-to-have; don't surface errors in the chat stream.
      });
    return () => {
      cancelled = true;
    };
  }, [artifact_id]);

  const handleDownload = useCallback(async (e?: React.MouseEvent) => {
    e?.preventDefault();
    await downloadArtifact({ artifactId: artifact_id, downloadUrl: download_url, title, format });
  }, [artifact_id, download_url, title, format]);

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

  const handleDelete = useCallback(async () => {
    try {
      await deleteArtifact.mutateAsync(artifact_id);
      notify.success('Artifact moved to trash. Permanently deleted in 30 days.');
      setIsDeleted(true);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete artifact.',
      );
    }
  }, [deleteArtifact, artifact_id]);

  const handleSaveToVault = useCallback(async () => {
    setIsSavingToVault(true);
    try {
      const result = await artifactsApi.saveToVault(artifact_id);
      setIsSavedToVault(true);
      notify.success(
        result.already_saved
          ? 'Already saved in Vault.'
          : 'Saved to Vault. Document processing has started.',
      );
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Could not save this document to Vault.');
    } finally {
      setIsSavingToVault(false);
    }
  }, [artifact_id]);

  // Compute thumbnail preview — either an image URL or a short text snippet
  const hasPreview = !!preview && preview.has_preview && !!preview.preview_url;
  const previewIsThumbnail =
    hasPreview &&
    THUMBNAIL_FORMATS.has(format) &&
    // 2026-06-07: the preview endpoint inlines the page image as a base64
    // data URL (the stored vault-download URL 404s for non-file artifacts).
    (preview!.preview_url!.startsWith('data:image') ||
      preview!.preview_url!.match(/\.(png|jpg|jpeg|gif|webp)(\?|$)/i) != null);
  const resolvedThumbnailUrl = previewIsThumbnail
    ? resolvePreviewUrl(preview!.preview_url)
    : null;
  const previewSnippet =
    hasPreview && !previewIsThumbnail ? preview!.preview_url : null;

  // After a successful soft-delete, hide the card so the UI no longer points
  // at a trashed artifact. The backend still serves the download for 30 days
  // but the chat stream shouldn't keep offering it.
  if (isDeleted) return null;

  return (
    <div
      className={cn(
        'border border-border bg-muted/30 hover:bg-muted/60 transition-colors group',
        className,
      )}
    >
      {/* v4 late-April 2026 — format advisor banner */}
      {showFormatBanner && formatSuggestion && (
        <div className="flex items-start gap-2.5 px-3 py-2 bg-blue-500/5 border-b border-blue-500/20">
          <RefreshCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-normal tracking-[-0.025em] text-foreground">
              Re-render as{' '}
              <span className="font-medium">
                {(FORMAT_LABELS[formatSuggestion.to] || formatSuggestion.to.toUpperCase())}
              </span>
              ?
            </p>
            <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
              {formatSuggestion.reason}
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleReRender();
            }}
            className="ui-control-copy    text-blue-600 dark:text-blue-400 hover:underline flex-shrink-0 px-2 py-1"
          >
            Re-render
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSuggestionDismissed(true);
            }}
            className="ui-control-copy    text-muted-foreground hover:text-foreground flex-shrink-0 px-1 py-1"
            title="Dismiss"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Eval internals (scores, issue lists) stay off the card per the
          2026-06-07 audit; the Phase 3 trust surfaces (review badge, quality
          notes, citations) are deliberately ON it — different audience: those
          are the honesty features a partner relies on. A blocking issue still
          earns this one quiet, human-worded line. */}
      {hasBlockingIssue && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/5 border-b border-amber-500/15">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
          <p className="text-[11px] font-normal tracking-[-0.025em] text-amber-700 dark:text-amber-400">
            Draft — worth a second look before sending.
          </p>
        </div>
      )}

      {/* Thumbnail band — only when the backend returned a real image preview */}
      {resolvedThumbnailUrl && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setIsFullViewOpen(true);
          }}
          className="ui-control-copy block w-full bg-background/60 border-b border-border overflow-hidden"
          title="Open full view"
        >
          <img
            src={resolvedThumbnailUrl}
            alt={`${title} preview`}
            className="w-full max-h-[160px] object-contain object-top"
            loading="lazy"
          />
        </button>
      )}

      {/* Text snippet band — for markdown/html/text previews */}
      {previewSnippet && !resolvedThumbnailUrl && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setIsFullViewOpen(true);
          }}
          className="ui-control-copy block w-full text-left px-3 pt-2.5 pb-2 border-b border-border"
          title="Open full view"
        >
          <p className="   text-muted-foreground line-clamp-3 whitespace-pre-wrap ">
            {previewSnippet}
          </p>
        </button>
      )}

      <div
        onClick={handleClick}
        className="flex items-center gap-3 px-3 py-2.5 cursor-pointer"
      >
        <span>
          <FormatIcon format={format} />
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
              {title}
            </p>
          </div>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground flex items-center gap-1.5">
            {materialLabel && (
              <>
                <span>{materialLabel}</span>
                <span className="opacity-40">·</span>
              </>
            )}
            <span>{formatLabel}</span>
            {size_bytes != null && size_bytes > 0 && (
              <>
                <span className="opacity-40">·</span>
                <span>{formatSize(size_bytes)}</span>
              </>
            )}
            {synthesis?.word_count != null && synthesis.word_count > 0 && (
              <>
                <span className="opacity-40">·</span>
                <span>{synthesis.word_count.toLocaleString()} words</span>
              </>
            )}
            {reviewBadge && (
              <>
                <span className="opacity-40">·</span>
                <span
                  title={reviewBadge.title}
                  className={cn('inline-flex items-center gap-1', reviewBadge.className)}
                >
                  <reviewBadge.Icon className="w-3 h-3 flex-shrink-0" />
                  {reviewBadge.label}
                </span>
              </>
            )}
          </p>
          {fallback && (
            <p className="text-xs font-normal tracking-[-0.025em] text-amber-500 flex items-center gap-1 mt-0.5">
              <AlertTriangle className="w-3 h-3" />
              File generation fell back to markdown
            </p>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsFullViewOpen(true);
          }}
          className="ui-control-copy p-1 text-muted-foreground/50 hover:text-foreground transition-colors flex-shrink-0"
          title="Full view"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDownload(e);
          }}
          className="ui-control-copy p-1 text-muted-foreground/50 hover:text-foreground transition-colors flex-shrink-0"
          title="Download"
        >
          <Download className="w-3.5 h-3.5" />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              onClick={(e) => e.stopPropagation()}
              className="ui-control-copy p-1 text-muted-foreground/50 hover:text-foreground transition-colors flex-shrink-0"
              title="More"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {canPromoteWorkingMaterial && (
              <>
                <DropdownMenuItem
                  disabled={isSavingToVault || isSavedToVault}
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleSaveToVault();
                  }}
                >
                  <Archive className="w-3.5 h-3.5 mr-2" />
                  {isSavedToVault ? 'Saved to Vault' : isSavingToVault ? 'Saving…' : 'Save to Vault'}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPromotionOpen(true);
                  }}
                >
                  <BriefcaseBusiness className="w-3.5 h-3.5 mr-2" />
                  Continue in a Deal
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                setIsVersionsOpen(true);
              }}
              className="  "
            >
              <History className="w-3.5 h-3.5 mr-2" />
              Versions
            </DropdownMenuItem>
            {hasRevisions && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setIsDiffOpen(true);
                }}
                className="  "
              >
                <GitCompare className="w-3.5 h-3.5 mr-2" />
                View changes
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                setIsDeleteOpen(true);
              }}
              className="   text-red-600 focus:text-red-600"
            >
              <Trash2 className="w-3.5 h-3.5 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Phase 3 (2026-06-10) — gate caveats, collapsed by default. Honest
          surface: the reviewer's caveats travel with the deliverable. */}
      {qualityNotes.length > 0 && (
        <div className="border-t border-border">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setNotesOpen((v) => !v);
            }}
            aria-expanded={notesOpen}
            className="ui-control-copy w-full flex items-center gap-2 px-3 py-2    text-muted-foreground hover:text-foreground transition-colors"
          >
            <ListChecks className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Quality notes ({qualityNotes.length})</span>
            <ChevronDown
              className={cn(
                'w-3.5 h-3.5 ml-auto flex-shrink-0 transition-transform duration-200',
                notesOpen && 'rotate-180',
              )}
            />
          </button>
          {notesOpen && (
            <ul className="px-3 pb-2.5 space-y-1.5 border-t border-border/60 pt-2">
              {qualityNotes.map((note, i) => (
                <li
                  key={i}
                  className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground leading-relaxed pl-3 relative before:content-['–'] before:absolute before:left-0 before:text-muted-foreground/60"
                >
                  {note}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Phase 3 (2026-06-10) — the citation viewer. Renders only when the
          provenance register exists and is non-empty. */}
      <ArtifactCitationsDrawer artifactId={artifact_id} />

      <ArtifactFullViewModal
        artifactId={artifact_id}
        title={title}
        format={format}
        open={isFullViewOpen}
        onOpenChange={setIsFullViewOpen}
        publicUrl={download_url}
        onDownload={() => handleDownload()}
      />

      <ArtifactVersionsModal
        artifactId={artifact_id}
        artifactTitle={title}
        open={isVersionsOpen}
        onOpenChange={setIsVersionsOpen}
      />

      <ArtifactRevisionsDiffModal
        artifactId={artifact_id}
        artifactTitle={title}
        open={isDiffOpen}
        onOpenChange={setIsDiffOpen}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete work product"
        description="This work product will be moved to trash and permanently deleted after 30 days."
        itemName={title}
        isLoading={deleteArtifact.isPending}
      />

      <ArtifactPromotionDialog
        artifactId={artifact_id}
        artifactTitle={title}
        open={isPromotionOpen}
        onOpenChange={setIsPromotionOpen}
      />
    </div>
  );
};
