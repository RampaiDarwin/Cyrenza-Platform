/**
 * ArtifactSynthesisPlaceholder — inline placeholder while a deliverable is
 * being synthesized.
 *
 * Phase H artifact-rendering fix (2026-05): until this component existed,
 * the chat surface showed nothing during the 30–90s synthesis window.
 * The DocPanel side panel was streaming content, but the main thread
 * looked stalled. This card renders the format icon + title + a single
 * "Synthesizing — usually takes 30–90 seconds" line, giving the user a
 * visible anchor where the finished `ArtifactDownloadCard` will swap in.
 *
 * The chat input's spinner already covers the running tool indicator —
 * this card intentionally skips its own spinner to avoid duplication.
 */

import React from 'react';
import { FileText, FileXls as FileSpreadsheet, FileCode } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

const FORMAT_LABELS: Record<string, string> = {
  docx: 'DOCX',
  xlsx: 'XLSX',
  pdf: 'PDF',
  pptx: 'PPTX',
  md: 'MD',
  markdown: 'Markdown',
  html: 'HTML',
  json: 'JSON',
};

function FormatIcon({ format, className }: { format: string; className?: string }) {
  const f = format?.toLowerCase();
  if (f === 'xlsx' || f === 'csv') {
    return <FileSpreadsheet className={cn('text-emerald-600/70 dark:text-emerald-400/70', className)} />;
  }
  if (f === 'json' || f === 'html' || f === 'md' || f === 'markdown') {
    return <FileCode className={cn('text-muted-foreground', className)} />;
  }
  return <FileText className={cn('text-muted-foreground', className)} />;
}

export interface ArtifactSynthesisPlaceholderProps {
  title: string;
  format: string;
  /** Optional artifact_type — kept on the wire for future polish. */
  artifactType?: string;
  className?: string;
}

export const ArtifactSynthesisPlaceholder: React.FC<ArtifactSynthesisPlaceholderProps> =
  React.memo(({ title, format, className }) => {
    const label = FORMAT_LABELS[format?.toLowerCase()] ?? format?.toUpperCase();
    return (
      <div
        className={cn(
          'flex items-center gap-3 border border-border/40 bg-card px-4 py-3 animate-[fadeSlideIn_280ms_cubic-bezier(0.16,1,0.3,1)]',
          className,
        )}
        aria-live="polite"
        aria-busy="true"
        role="status"
      >
        {/* Format icon — same shape as ArtifactDownloadCard so the eventual
            swap is positionally stable. */}
        <FormatIcon format={format} className="w-5 h-5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
            {title}
          </p>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground flex items-center gap-1.5">
            <span>{label}</span>
            <span className="opacity-40">·</span>
            <span className="animate-shimmer">
              Synthesizing — usually takes 30–90 seconds
            </span>
          </p>
        </div>
      </div>
    );
  });

ArtifactSynthesisPlaceholder.displayName = 'ArtifactSynthesisPlaceholder';

export default ArtifactSynthesisPlaceholder;
