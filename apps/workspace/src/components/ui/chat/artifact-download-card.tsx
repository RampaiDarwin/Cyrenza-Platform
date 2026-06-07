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
  Sparkles,
  Info,
  GitCompare,
  RefreshCw,
  CheckCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getApiBaseUrl, artifactsApi } from '@/lib/api';
import type { ArtifactPreviewResponse } from '@/lib/api/artifacts';
import type { ArtifactSynthesis } from '@/lib/api/types';
import { useUIStore, useChatStore } from '@/stores';
import { ArtifactFullViewModal } from '@/components/workspace/ArtifactFullViewModal';
import { ArtifactVersionsModal } from '@/components/workspace/ArtifactVersionsModal';
import { ArtifactRevisionsDiffModal } from '@/components/workspace/ArtifactRevisionsDiffModal';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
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
  fallback?: boolean;
  className?: string;
  /**
   * v4 April 2026 — synthesis metadata from the create_artifact tool result.
   * When present, the card shows a word count and a "Board‑ready" / "Review
   * before sending" quality badge based on `quality_score`.
   */
  synthesis?: ArtifactSynthesis;
}

/**
 * Maps a synthesis quality_score (0..1) to a badge label + tone. Returns null
 * for mid‑range scores so we don't spam the UI — only strong signals get a
 * badge.
 */
function qualityBadgeFor(score: number | undefined): { label: string; tone: 'positive' | 'warning' } | null {
  if (score == null) return null;
  if (score >= 0.85) return { label: 'Board‑ready', tone: 'positive' };
  if (score < 0.7) return { label: 'Review before sending', tone: 'warning' };
  return null;
}

type ScoreTone = 'positive' | 'warning' | 'negative';

function scoreTone(score: number | undefined): ScoreTone | null {
  if (score == null) return null;
  if (score >= 8) return 'positive';
  if (score >= 5) return 'warning';
  return 'negative';
}

function convictionBadgeFor(
  score: number | undefined,
): { label: string; tone: ScoreTone } | null {
  const tone = scoreTone(score);
  if (!tone) return null;
  return { label: `Conviction ${score!.toFixed(1)}`, tone };
}

function specificityBadgeFor(
  score: number | undefined,
): { label: string; tone: ScoreTone } | null {
  const tone = scoreTone(score);
  if (!tone) return null;
  return { label: `Specificity ${score!.toFixed(1)}`, tone };
}

const SCORE_TONE_CLASSES: Record<ScoreTone, string> = {
  positive:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-400',
  warning:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-400',
  negative:
    'border-red-200 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-400',
};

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

/**
 * Build a safe download filename from an artifact title when the backend
 * didn't supply `meta.filename`. Browsers misinterpret special characters
 * in `<a download="…">` (slashes split into a path, colons confuse Windows,
 * etc.), so we strip the path-unsafe set, collapse whitespace to underscores,
 * and clamp to 200 chars.
 */
function safeFilename(title: string, format: string): string {
  const slug = title
    .replace(/[/\\:?*"<>|]/g, '-')
    .replace(/\s+/g, '_')
    .slice(0, 200);
  return `${slug}.${format}`;
}

/**
 * Strip the `reviewer_` / `system-reviewer-` prefix from a reviewer agent_id
 * and humanise the rest. `reviewer_finance_credit` → "Finance Credit".
 */
function humaniseReviewer(agentId: string): string {
  return agentId
    .replace(/^system-reviewer-/i, '')
    .replace(/^reviewer[-_]/i, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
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
  synthesis,
}) => {
  const formatLabel = FORMAT_LABELS[format] || format.toUpperCase();
  const qualityBadge = qualityBadgeFor(synthesis?.quality_score);
  const convictionBadge = convictionBadgeFor(synthesis?.conviction_score);
  const specificityBadge = specificityBadgeFor(synthesis?.specificity_score);
  const synthesizedByTitle = useMemo(() => {
    if (!synthesis?.model) return undefined;
    const parts = [`Synthesized by ${synthesis.model}`];
    const input = synthesis.synthesis_input_tokens;
    const output = synthesis.synthesis_output_tokens;
    if (input != null || output != null) {
      const tokenStr = `${(input ?? 0).toLocaleString()} + ${(output ?? 0).toLocaleString()} tokens`;
      parts.push(tokenStr);
    }
    return parts.join(' · ');
  }, [synthesis?.model, synthesis?.synthesis_input_tokens, synthesis?.synthesis_output_tokens]);
  const [preview, setPreview] = useState<ArtifactPreviewResponse | null>(null);
  const [isFullViewOpen, setIsFullViewOpen] = useState(false);
  const [isVersionsOpen, setIsVersionsOpen] = useState(false);
  const [isDiffOpen, setIsDiffOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const [suggestionDismissed, setSuggestionDismissed] = useState(false);
  const deleteArtifact = useDeleteArtifact();
  const sendMessage = useChatStore((s) => s.sendMessage);

  // v4 late-April 2026 (Tranche 12) — reviewer outcome + format advisor.
  const reviewStatus = synthesis?.review_status;
  const reviewIssues = synthesis?.review_issues ?? [];
  const formatSuggestion = synthesis?.format_suggestion;
  const version = synthesis?.version ?? 1;
  const hasRevisions = version > 1;
  const showFormatBanner = !!formatSuggestion && !suggestionDismissed;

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

  const handleDownload = useCallback(async (e?: React.MouseEvent) => {
    e?.preventDefault();

    // First attempt — the cached signed URL on the artifact. If the URL has
    // expired (signed URLs are short-lived; archived conversations come back
    // weeks later), the backend returns 403. We mint a fresh URL via
    // `GET /v1/artifacts/{id}/signed-url` and retry once before giving up.
    // 404 still collapses to the same access-denied toast — we don't leak
    // file existence per Tranche 2 backend policy.
    let res: Response;
    try {
      res = await fetch(resolvedDownloadUrl, { credentials: 'include' });
      if (res.status === 403) {
        try {
          const fresh = await artifactsApi.signedUrl(artifact_id);
          const refreshed = resolveUrl(
            fresh.download_url,
            `/artifacts/${artifact_id}/download`,
          );
          res = await fetch(refreshed, { credentials: 'include' });
          if (res.status === 403 || res.status === 404) {
            notify.error('You do not have access to this file.');
            return;
          }
        } catch {
          notify.error('You do not have access to this file.');
          return;
        }
      } else if (res.status === 404) {
        notify.error('You do not have access to this file.');
        return;
      }
      if (!res.ok) throw new Error('Download failed');
      const meta = await res.json();

      // Step 2: meta.download_url is the token URL (e.g. /v1/artifacts/{id}/content?token=abc)
      const contentUrl = meta.download_url
        ? resolveUrl(meta.download_url, `/artifacts/${artifact_id}/content`)
        : resolvedDownloadUrl;
      const link = document.createElement('a');
      link.href = contentUrl;
      link.download = meta.filename || safeFilename(title, format);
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
            <p className="text-xs font-normal tracking-[-0.07em] text-foreground">
              Re-render as{' '}
              <span className="font-medium">
                {(FORMAT_LABELS[formatSuggestion.to] || formatSuggestion.to.toUpperCase())}
              </span>
              ?
            </p>
            <p className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground mt-0.5">
              {formatSuggestion.reason}
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleReRender();
            }}
            className="text-[11px] font-medium tracking-[-0.07em] text-blue-600 dark:text-blue-400 hover:underline flex-shrink-0 px-2 py-1"
          >
            Re-render
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSuggestionDismissed(true);
            }}
            className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground flex-shrink-0 px-1 py-1"
            title="Dismiss"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* v4 late-April 2026 — reviewer outcome banner */}
      {reviewStatus === 'failed' && (
        <div className="flex items-start gap-2.5 px-3 py-2 bg-red-500/5 border-b border-red-500/20">
          <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium tracking-[-0.07em] text-red-700 dark:text-red-400">
              Review failed — {reviewIssues.length}{' '}
              {reviewIssues.length === 1 ? 'issue' : 'issues'}
            </p>
            {reviewIssues.length > 0 && (
              <ul className="mt-1 space-y-0.5">
                {reviewIssues.slice(0, 3).map((issue, i) => (
                  <li
                    key={i}
                    className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground"
                  >
                    <span
                      className={cn(
                        'mr-1 text-[10px] uppercase',
                        issue.severity === 'blocking' && 'text-red-600',
                        issue.severity === 'major' && 'text-amber-600',
                        issue.severity === 'minor' && 'text-muted-foreground/70',
                      )}
                    >
                      {issue.severity}
                    </span>
                    {issue.message}
                  </li>
                ))}
                {reviewIssues.length > 3 && (
                  <li className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground/70">
                    +{reviewIssues.length - 3} more
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      )}
      {reviewStatus === 'not_reviewed' && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/40 border-b border-border">
          <Info className="w-3 h-3 text-muted-foreground flex-shrink-0" />
          <p className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground">
            Shipped without reviewer confirmation.
          </p>
        </div>
      )}
      {/* v4 May 2026 — pass status was previously silent; the reviewer is
          Cyrenza's quality moat, so a clean pass should be visible.
          Subtle line: green check + "Reviewed by …" in muted weight.
          `reviewed_by_agent` is the agent_id (e.g. `reviewer_finance_credit`);
          we strip the `reviewer_` / `system-reviewer-` prefix and humanise
          the underscores so the user sees a name, not an identifier. */}
      {reviewStatus === 'passed' && (
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/5 border-b border-emerald-500/10">
          <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <p className="text-[11px] font-normal tracking-[-0.07em] text-emerald-700 dark:text-emerald-400">
            Reviewed{synthesis?.reviewed_by_agent ? ` by ${humaniseReviewer(synthesis.reviewed_by_agent)}` : ''} · 0 issues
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
          className="block w-full bg-background/60 border-b border-border overflow-hidden"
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
          className="block w-full text-left px-3 pt-2.5 pb-2 border-b border-border"
          title="Open full view"
        >
          <p className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground line-clamp-3 whitespace-pre-wrap leading-relaxed">
            {previewSnippet}
          </p>
        </button>
      )}

      <div
        onClick={handleClick}
        className="flex items-center gap-3 px-3 py-2.5 cursor-pointer"
      >
        <span title={synthesizedByTitle}>
          <FormatIcon format={format} />
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <p className="text-sm font-normal tracking-[-0.07em] text-foreground truncate">
              {title}
            </p>
            {qualityBadge && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.07em] rounded border flex-shrink-0',
                  qualityBadge.tone === 'positive'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-400'
                    : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-400',
                )}
                title={`Quality score ${(synthesis?.quality_score ?? 0).toFixed(2)}${synthesis?.model ? ` · ${synthesis.model}` : ''}`}
              >
                {qualityBadge.tone === 'positive' && <Sparkles className="w-3 h-3" />}
                {qualityBadge.label}
              </span>
            )}
            {convictionBadge && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.07em] rounded border flex-shrink-0',
                  SCORE_TONE_CLASSES[convictionBadge.tone],
                )}
                title={
                  synthesis?.conviction_rationale ??
                  `Conviction score ${(synthesis?.conviction_score ?? 0).toFixed(1)} / 10`
                }
              >
                {convictionBadge.label}
              </span>
            )}
            {specificityBadge && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.07em] rounded border flex-shrink-0',
                  SCORE_TONE_CLASSES[specificityBadge.tone],
                )}
                title={
                  synthesis?.specificity_rationale ??
                  `Specificity score ${(synthesis?.specificity_score ?? 0).toFixed(1)} / 10`
                }
              >
                {specificityBadge.label}
              </span>
            )}
          </div>
          <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground flex items-center gap-1.5">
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
            {/* v4 May 2026 — synthesis retry signal. A clean first pass is
                the default; >=1 means earlier attempts failed and synthesis
                escalated tiers before the artifact landed. Quiet badge so
                the surface stays calm when there's nothing to flag. */}
            {synthesis?.retry_count != null && synthesis.retry_count >= 1 && (
              <>
                <span className="opacity-40">·</span>
                <span
                  className="text-amber-600 dark:text-amber-400"
                  title="Synthesis retried before passing review"
                >
                  × {synthesis.retry_count}{' '}
                  {synthesis.retry_count === 1 ? 'retry' : 'retries'}
                </span>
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
            setIsFullViewOpen(true);
          }}
          className="p-1 text-muted-foreground/50 hover:text-foreground transition-colors flex-shrink-0"
          title="Full view"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              onClick={(e) => e.stopPropagation()}
              className="p-1 text-muted-foreground/50 hover:text-foreground transition-colors flex-shrink-0"
              title="More"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                setIsVersionsOpen(true);
              }}
              className="text-xs font-normal tracking-[-0.07em]"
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
                className="text-xs font-normal tracking-[-0.07em]"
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
              className="text-xs font-normal tracking-[-0.07em] text-red-600 focus:text-red-600"
            >
              <Trash2 className="w-3.5 h-3.5 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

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
        title="Delete artifact"
        description="This artifact will be moved to trash and permanently deleted after 30 days."
        itemName={title}
        isLoading={deleteArtifact.isPending}
      />
    </div>
  );
};
