/**
 * ArtifactRevisionsDiffModal
 *
 * v4 late-April 2026 (Tranche 12) — surfaces what the synthesis retry pass
 * fixed across revisions. Backed by GET /v1/artifacts/{id}/revisions-diff.
 * Mirrors the ArtifactVersionsModal layout so the two feel like siblings.
 */

import React from 'react';
import { ArrowRight, Loader2, TrendingDown, TrendingUp } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/overlay/dotted-dialog';
import { useArtifactRevisionsDiff } from '@/hooks/useArtifacts';
import type { ArtifactRevisionDiff } from '@/lib/api/types';

export interface ArtifactRevisionsDiffModalProps {
  artifactId: string;
  artifactTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatBytesDelta(delta: number): string {
  if (delta === 0) return '±0 B';
  const sign = delta > 0 ? '+' : '−';
  const abs = Math.abs(delta);
  if (abs >= 1_048_576) return `${sign}${(abs / 1_048_576).toFixed(1)} MB`;
  if (abs >= 1024) return `${sign}${(abs / 1024).toFixed(1)} KB`;
  return `${sign}${abs} B`;
}

function DiffRow({ diff, index }: { diff: ArtifactRevisionDiff; index: number }) {
  const qualityUp = diff.quality_score_delta > 0;
  const qualityDown = diff.quality_score_delta < 0;
  const issuesDown = diff.review_issue_count_delta < 0;
  const issuesUp = diff.review_issue_count_delta > 0;

  return (
    <li className="flex items-start gap-3 px-4 py-3 hover:bg-muted/40 transition-colors">
      <span className="inline-flex items-center justify-center min-w-[28px] h-[20px] px-1.5 text-[10px] font-semibold tracking-[-0.025em] text-foreground bg-muted flex-shrink-0">
        v{index + 1}
      </span>
      <div className="flex-1 min-w-0 space-y-1.5">
        {diff.review_status_transition && (
          <div className="flex items-center gap-1.5 text-xs font-normal tracking-[-0.025em] text-foreground">
            <span className="text-muted-foreground">Review</span>
            <ArrowRight className="w-3 h-3 text-muted-foreground/60" />
            <span>{diff.review_status_transition}</span>
          </div>
        )}
        <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] tracking-[-0.025em] text-muted-foreground">
          <span className="flex items-center gap-1">
            Quality
            {qualityUp && <TrendingUp className="w-3 h-3 text-emerald-600" />}
            {qualityDown && <TrendingDown className="w-3 h-3 text-red-500" />}
            <span
              className={
                qualityUp
                  ? 'text-emerald-600'
                  : qualityDown
                  ? 'text-red-500'
                  : ''
              }
            >
              {diff.quality_score_delta > 0 ? '+' : ''}
              {diff.quality_score_delta.toFixed(2)}
            </span>
          </span>
          <span className="flex items-center gap-1">
            Issues
            <span
              className={
                issuesDown
                  ? 'text-emerald-600'
                  : issuesUp
                  ? 'text-red-500'
                  : ''
              }
            >
              {diff.review_issue_count_delta > 0 ? '+' : ''}
              {diff.review_issue_count_delta}
            </span>
          </span>
          <span>Size {formatBytesDelta(diff.size_bytes_delta)}</span>
          {diff.title_changed && (
            <span className="text-amber-600">Title changed</span>
          )}
        </div>
      </div>
    </li>
  );
}

export function ArtifactRevisionsDiffModal({
  artifactId,
  artifactTitle,
  open,
  onOpenChange,
}: ArtifactRevisionsDiffModalProps) {
  const { data: diffs, isLoading, error } = useArtifactRevisionsDiff(
    artifactId,
    open,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-4 py-3 border-b border-border">
          <DialogTitle className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
            Revision changes — {artifactTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto">
          {isLoading && (
            <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-xs font-normal tracking-[-0.025em]">
                Loading changes…
              </span>
            </div>
          )}
          {error && (
            <p className="px-4 py-6 text-center text-xs font-normal tracking-[-0.025em] text-red-500">
              Failed to load revision changes.
            </p>
          )}
          {!isLoading && !error && diffs && diffs.length === 0 && (
            <p className="px-4 py-6 text-center text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              No retry passes recorded.
            </p>
          )}
          {!isLoading && diffs && diffs.length > 0 && (
            <ul className="divide-y divide-border">
              {diffs.map((diff, i) => (
                <DiffRow key={i} diff={diff} index={i} />
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ArtifactRevisionsDiffModal;
