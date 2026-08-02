/**
 * RevisionReviewModal (v4 April 2026 — Phase 6)
 *
 * Full revision detail for a pending agent refinement. Shows the proposed
 * delta, baseline-vs-shadow output pairs, per-judge rationales, and the
 * source edits that drove the proposal. Admins take the final decision via
 * the Approve / Reject buttons in the footer.
 */

'use client';

import { useCallback, useMemo, useState } from 'react';
import { Loader2, ChevronDown, ChevronRight, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/overlay/dialog';
import {
  useApproveRevision,
  useRejectRevision,
} from '@/hooks/useAdmin';
import type { LearningRevision } from '@/lib/api/admin';

interface RevisionReviewModalProps {
  revision: LearningRevision;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatDate(iso: string | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString();
}

function formatDelta(delta: number | undefined): string {
  if (delta == null) return '—';
  const sign = delta > 0 ? '+' : '';
  return `${sign}${delta.toFixed(3)}`;
}

function WinnerBadge({ winner }: { winner: 'baseline' | 'shadow' | 'tie' }) {
  const label =
    winner === 'shadow' ? 'Shadow wins' : winner === 'baseline' ? 'Baseline wins' : 'Tie';
  const tone =
    winner === 'shadow'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-400'
      : winner === 'baseline'
      ? 'border-red-200 bg-red-50 text-red-600 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-400'
      : 'border-border bg-muted text-muted-foreground';
  return (
    <span
      className={cn(
        'inline-flex items-center px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.025em] rounded border',
        tone,
      )}
    >
      {label}
    </span>
  );
}

export function RevisionReviewModal({
  revision,
  open,
  onOpenChange,
}: RevisionReviewModalProps) {
  const approveRevision = useApproveRevision();
  const rejectRevision = useRejectRevision();

  const [expandedEdits, setExpandedEdits] = useState<Set<string>>(() => new Set());

  const toggleEdit = useCallback((id: string) => {
    setExpandedEdits((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleApprove = useCallback(async () => {
    try {
      await approveRevision.mutateAsync(revision.id);
      onOpenChange(false);
    } catch {
      // notify handled in hook
    }
  }, [approveRevision, revision.id, onOpenChange]);

  const handleReject = useCallback(async () => {
    try {
      await rejectRevision.mutateAsync({ id: revision.id });
      onOpenChange(false);
    } catch {
      // notify handled in hook
    }
  }, [rejectRevision, revision.id, onOpenChange]);

  const shadowLabel = useMemo(() => {
    if (revision.shadow_wins != null && revision.shadow_total != null) {
      return `${revision.shadow_wins}/${revision.shadow_total}`;
    }
    return '—';
  }, [revision.shadow_wins, revision.shadow_total]);

  const inFlight = approveRevision.isPending || rejectRevision.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden border border-border bg-card p-0 gap-0">
        {/* ============================================================= */}
        {/* HEADER                                                         */}
        {/* ============================================================= */}
        <DialogHeader className="px-6 py-5 border-b border-border text-left">
          <DialogTitle className="text-sm font-normal tracking-[-0.025em] text-foreground">
            {revision.agent_name || revision.agent_id}
          </DialogTitle>
          <DialogDescription className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Proposed refinement · created {formatDate(revision.created_at)}
          </DialogDescription>
        </DialogHeader>

        {/* ============================================================= */}
        {/* SCROLLABLE BODY                                                */}
        {/* ============================================================= */}
        <div className="overflow-y-auto px-6 py-5 space-y-6" style={{ maxHeight: 'calc(85vh - 170px)' }}>
          {/* Summary row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground mb-1">
                Source edits
              </p>
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
                {revision.source_edit_count}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground mb-1">
                Shadow wins
              </p>
              <p className="text-sm font-mono tracking-[-0.025em] text-foreground tabular-nums">
                {shadowLabel}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground mb-1">
                Avg score Δ
              </p>
              <p
                className={cn(
                  'text-sm font-mono tracking-[-0.025em] tabular-nums',
                  revision.avg_score_delta == null && 'text-muted-foreground',
                  (revision.avg_score_delta ?? 0) > 0 && 'text-emerald-600 dark:text-emerald-400',
                  (revision.avg_score_delta ?? 0) < 0 && 'text-red-500',
                )}
              >
                {formatDelta(revision.avg_score_delta)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground mb-1">
                Status
              </p>
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground capitalize">
                {revision.status}
              </p>
            </div>
          </div>

          {/* Delta */}
          <section>
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-2">
              Delta
            </p>
            <pre className="p-4 border border-border bg-muted/40 text-[11px] leading-relaxed font-mono text-foreground whitespace-pre-wrap break-words">
              {revision.delta_full || revision.delta_preview || '—'}
            </pre>
          </section>

          {/* Shadow pairs */}
          {revision.shadow_pairs && revision.shadow_pairs.length > 0 && (
            <section>
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-2">
                Baseline vs shadow
              </p>
              <div className="space-y-3">
                {revision.shadow_pairs.map((pair, idx) => (
                  <div key={idx} className="border border-border bg-card">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
                      <span className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                        Pair {idx + 1}
                      </span>
                      <WinnerBadge winner={pair.winner} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
                      <div className="px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground mb-1">
                          Baseline
                        </p>
                        <p className="text-xs font-normal tracking-[-0.025em] text-foreground whitespace-pre-wrap break-words">
                          {pair.baseline || '—'}
                        </p>
                      </div>
                      <div className="px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground mb-1">
                          Shadow
                        </p>
                        <p className="text-xs font-normal tracking-[-0.025em] text-foreground whitespace-pre-wrap break-words">
                          {pair.shadow || '—'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Judge scores */}
          {revision.judge_rationales && revision.judge_rationales.length > 0 && (
            <section>
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-2">
                Judge scores
              </p>
              <div className="border border-border bg-card overflow-hidden">
                <div className="grid grid-cols-[1fr_0.4fr_3fr] gap-4 px-4 py-2 border-b border-border bg-muted/40 text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                  <span>Model</span>
                  <span>Score</span>
                  <span>Rationale</span>
                </div>
                {revision.judge_rationales.map((judge, idx) => (
                  <div
                    key={`${judge.model}-${idx}`}
                    className="grid grid-cols-[1fr_0.4fr_3fr] gap-4 px-4 py-3 border-b border-border last:border-b-0 items-start"
                  >
                    <span className="text-xs font-normal tracking-[-0.025em] text-foreground truncate">
                      {judge.model}
                    </span>
                    <span className="text-xs font-mono tracking-[-0.025em] text-foreground tabular-nums">
                      {judge.score.toFixed(2)}
                    </span>
                    <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground whitespace-pre-wrap break-words">
                      {judge.rationale}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Source edits */}
          {revision.source_edits && revision.source_edits.length > 0 && (
            <section>
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-2">
                Source edits ({revision.source_edits.length})
              </p>
              <div className="border border-border bg-card divide-y divide-border">
                {revision.source_edits.map((edit) => {
                  const isOpen = expandedEdits.has(edit.id);
                  return (
                    <div key={edit.id}>
                      <button
                        type="button"
                        onClick={() => toggleEdit(edit.id)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-muted/30 transition-colors"
                      >
                        {isOpen ? (
                          <ChevronDown className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                        ) : (
                          <ChevronRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                        )}
                        <span className="text-xs font-normal tracking-[-0.025em] text-foreground truncate flex-1">
                          {edit.user_id}
                        </span>
                        <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground flex-shrink-0">
                          {formatDate(edit.edited_at)}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-3 pl-10">
                          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground whitespace-pre-wrap break-words">
                            {edit.snippet}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* ============================================================= */}
        {/* FOOTER                                                         */}
        {/* ============================================================= */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border">
          <button
            type="button"
            onClick={handleReject}
            disabled={inFlight || revision.status !== 'pending'}
            className={cn(
              'px-3 py-1.5 text-xs font-normal tracking-[-0.025em] border border-border rounded-md text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5',
              (inFlight || revision.status !== 'pending') && 'opacity-50 cursor-not-allowed',
            )}
          >
            {rejectRevision.isPending ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <X className="w-3 h-3" />
            )}
            Reject
          </button>
          <button
            type="button"
            onClick={handleApprove}
            disabled={inFlight || revision.status !== 'pending'}
            className={cn(
              'px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md inline-flex items-center gap-1.5',
              (inFlight || revision.status !== 'pending') && 'opacity-50 cursor-not-allowed',
            )}
          >
            {approveRevision.isPending ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Check className="w-3 h-3" />
            )}
            Approve
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
