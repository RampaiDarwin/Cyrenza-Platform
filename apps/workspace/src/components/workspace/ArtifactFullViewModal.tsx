/**
 * ArtifactFullViewModal
 *
 * 90vw/90vh Radix dialog wrapping [DocumentRenderer] for full-size artifact
 * previews. Fetches the binary via the v4 April 2026 `/v1/artifacts/{id}/view`
 * inline endpoint and hands the Blob to the renderer, which picks the right
 * client-side path (PDF iframe, docx-preview, SheetJS, markdown, etc).
 *
 * Used from [ArtifactDownloadCard]'s "Full view" button and anywhere else a
 * large preview is needed without leaving the chat.
 */

import React, { useEffect, useState } from 'react';
import { DownloadSimple as Download } from '@phosphor-icons/react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/overlay/dotted-dialog';
import { DocumentRenderer } from '@/components/workspace/DocumentRenderer';
import { artifactsApi } from '@/lib/api';
import { ApiError } from '@/lib/api/errors';

export interface ArtifactFullViewModalProps {
  artifactId: string;
  title: string;
  format: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Optional pre-loaded content — skips the /view fetch for text artifacts we already have. */
  inlineContent?: string | null;
  /**
   * Signed public URL for the artifact. Required for pptx rendering (Office
   * Online embed); optional for other formats (skips /view fetch when present
   * and publicly reachable, though currently only used by pptx).
   */
  publicUrl?: string | null;
  /** Called when the user clicks the Download button. */
  onDownload?: () => void;
}

export function ArtifactFullViewModal({
  artifactId,
  title,
  format,
  open,
  onOpenChange,
  inlineContent,
  onDownload,
}: ArtifactFullViewModalProps) {
  const [blob, setBlob] = useState<Blob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setBlob(null);
    setLoadedFor(null);
    setIsStale(false);

    // Even cached text or an embed must recheck access and currentness when
    // opened. Historical bytes remain inspectable, but never look current
    // merely because their source changed after the original download.
    artifactsApi
      .get(artifactId)
      .then(async (metadata) => {
        if (cancelled) return;
        setIsStale(metadata.metadata?.is_stale === true);
        let content: Blob | null = null;
        if (inlineContent != null) {
            const mime = format === 'json' ? 'application/json'
              : format === 'html' ? 'text/html'
              : format === 'markdown' || format === 'md' ? 'text/markdown'
              : 'text/plain';
            content = new Blob([inlineContent], { type: mime });
        } else {
            content = await artifactsApi.getViewBlob(artifactId);
        }
        if (!cancelled) {
          setBlob(content);
          setLoadedFor(artifactId);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError && (err.status === 403 || err.status === 404)
              ? 'This document is no longer available to you.'
              : err instanceof Error
              ? err.message
              : 'Failed to load artifact for preview.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [artifactId, open, inlineContent, format]);

  // Clear state when the modal closes so the next open re-fetches cleanly
  useEffect(() => {
    if (!open) {
      setBlob(null);
      setError(null);
      setIsLoading(false);
      setLoadedFor(null);
      setIsStale(false);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[90vw] w-[90vw] h-[90vh] p-0 gap-0 flex flex-col overflow-hidden"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader className="flex-row items-center justify-between gap-3 px-4 py-3 border-b border-border flex-shrink-0 space-y-0">
          <DialogTitle className="text-sm font-normal tracking-[-0.025em] text-foreground truncate max-w-[60vw]">
            {title}
          </DialogTitle>
          {onDownload && loadedFor === artifactId && !error && (
            <button
              type="button"
              onClick={onDownload}
              className="ui-control-copy mr-8 inline-flex items-center gap-1.5 px-2.5 py-1    text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded transition-colors"
              title="Download"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          )}
        </DialogHeader>
        {loadedFor === artifactId && isStale && (
          <p role="status" className="px-4 py-2 text-sm text-muted-foreground border-b border-border">
            Out of date. A source used for this document has changed. This is the preserved earlier version;
            ask the Assistant to update the work before relying on it.
          </p>
        )}
        <div className="flex-1 min-h-0 overflow-auto bg-background">
          <DocumentRenderer
            blob={loadedFor === artifactId ? blob : null}
            format={format}
            title={title}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ArtifactFullViewModal;
