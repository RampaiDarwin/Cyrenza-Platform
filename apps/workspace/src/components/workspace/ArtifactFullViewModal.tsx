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
import { Download } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/overlay/dotted-dialog';
import { DocumentRenderer } from '@/components/workspace/DocumentRenderer';
import { artifactsApi } from '@/lib/api';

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
  publicUrl,
  onDownload,
}: ArtifactFullViewModalProps) {
  const [blob, setBlob] = useState<Blob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPptx = format === 'pptx' || format === 'ppt';
  const useOfficeEmbed = isPptx && !!publicUrl;

  useEffect(() => {
    if (!open) return;

    // PPTX with a signed URL — Office Online embed handles the bytes directly;
    // skip the /view fetch entirely.
    if (useOfficeEmbed) {
      setBlob(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    // If we already have inline text content, skip the fetch and render it
    // through DocumentRenderer by wrapping in a Blob with an appropriate MIME.
    if (inlineContent != null) {
      const mime =
        format === 'json'
          ? 'application/json'
          : format === 'html'
          ? 'text/html'
          : format === 'markdown' || format === 'md'
          ? 'text/markdown'
          : 'text/plain';
      setBlob(new Blob([inlineContent], { type: mime }));
      setError(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setBlob(null);

    artifactsApi
      .getViewBlob(artifactId)
      .then((b) => {
        if (!cancelled) setBlob(b);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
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
  }, [artifactId, open, inlineContent, format, useOfficeEmbed]);

  // Clear state when the modal closes so the next open re-fetches cleanly
  useEffect(() => {
    if (!open) {
      setBlob(null);
      setError(null);
      setIsLoading(false);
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
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className="mr-8 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded transition-colors"
              title="Download"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          )}
        </DialogHeader>
        <div className="flex-1 min-h-0 overflow-auto bg-background">
          <DocumentRenderer
            blob={blob}
            format={format}
            title={title}
            isLoading={isLoading}
            error={error}
            publicUrl={publicUrl}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ArtifactFullViewModal;
