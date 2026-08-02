/**
 * LearningSection (v4 April 2026 — Phase 6)
 *
 * Admin-only human-in-the-loop review surface for the learning pipeline.
 * Two tables stacked vertically:
 *   1. Pending refinements — proposed agent deltas awaiting approval.
 *      Row click opens `RevisionReviewModal` with the full delta, shadow
 *      pairs, judge scores, and source edits.
 *   2. Active routing thresholds — learned model-routing overrides
 *      currently live. Rollback returns to the baseline.
 *
 * Visual language mirrors sibling admin sections (ArtifactTemplatesSection,
 * PeopleSection, IndustriesAgentsSection):
 *   - `space-y-1` outer stack, `p-6 border bg-card border-border` cards
 *   - `text-sm font-normal tracking-[-0.025em]` labels
 *   - Inline motion confirmation modals
 *   - Toasts come from the `notify` facade inside the mutation hooks
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Loader2,
  Sparkles,
  RefreshCw,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useLearningPending,
  useRoutingThresholds,
  useApproveRevision,
  useRejectRevision,
  useRollbackRoutingThreshold,
} from '@/hooks/useAdmin';
import type {
  LearningRevision,
  RoutingThreshold,
} from '@/lib/api/admin';
import { RevisionReviewModal } from '../modals/RevisionReviewModal';

// =============================================================================
// HELPERS
// =============================================================================

function formatDate(iso: string | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const now = Date.now();
  const diff = now - d.getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return 'today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  return d.toLocaleDateString();
}

function formatDelta(delta: number | undefined): string {
  if (delta == null) return '—';
  const sign = delta > 0 ? '+' : '';
  return `${sign}${delta.toFixed(2)}`;
}

function formatExpires(iso: string | undefined): string {
  if (!iso) return 'never';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'never';
  const now = Date.now();
  const diff = d.getTime() - now;
  if (diff < 0) return 'expired';
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return 'today';
  if (days === 1) return 'in 1 day';
  if (days < 30) return `in ${days} days`;
  return d.toLocaleDateString();
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function LearningSection() {
  const {
    data: pending,
    isLoading: isPendingLoading,
    error: pendingError,
  } = useLearningPending();
  const {
    data: thresholds,
    isLoading: isThresholdsLoading,
    error: thresholdsError,
  } = useRoutingThresholds();

  const approveRevision = useApproveRevision();
  const rejectRevision = useRejectRevision();
  const rollbackThreshold = useRollbackRoutingThreshold();

  // Review modal
  const [reviewTarget, setReviewTarget] = useState<LearningRevision | null>(null);

  // Inline confirmation for threshold rollback
  const [rollbackTarget, setRollbackTarget] = useState<RoutingThreshold | null>(null);

  const handleApproveInline = async (rev: LearningRevision) => {
    await approveRevision.mutateAsync(rev.id).catch(() => { /* notify handled in hook */ });
  };

  const handleRejectInline = async (rev: LearningRevision) => {
    await rejectRevision
      .mutateAsync({ id: rev.id })
      .catch(() => { /* notify handled in hook */ });
  };

  const handleConfirmRollback = async () => {
    if (!rollbackTarget) return;
    await rollbackThreshold
      .mutateAsync(rollbackTarget.id)
      .catch(() => { /* notify handled in hook */ });
    setRollbackTarget(null);
  };

  const pendingList = pending ?? [];
  const thresholdsList = thresholds ?? [];

  const actionInFlight =
    approveRevision.isPending || rejectRevision.isPending;

  return (
    <div className="space-y-1">
      {/* ================================================================= */}
      {/* HEADER */}
      {/* ================================================================= */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Learning
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            Review proposed agent refinements and learned routing thresholds before they reach production.
          </p>
        </div>
      </div>

      {/* ================================================================= */}
      {/* PENDING REFINEMENTS */}
      {/* ================================================================= */}
      <div className="pt-6">
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
          Pending refinements
        </p>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-4">
          {pendingList.length} awaiting review
        </p>

        {isPendingLoading && !pending && (
          <div className="p-6 border bg-card border-border flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        )}

        {pendingError && (
          <div className="p-6 border bg-card border-border">
            <p className="text-xs font-normal tracking-[-0.025em] text-red-500 text-center">
              Failed to load pending refinements.
            </p>
          </div>
        )}

        {!isPendingLoading && !pendingError && pendingList.length === 0 && (
          <div className="p-6 border bg-card border-border">
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground text-center">
              No pending refinements.
            </p>
          </div>
        )}

        {!isPendingLoading && pendingList.length > 0 && (
          <div className="border bg-card border-border overflow-hidden">
            {/* Header row */}
            <div className="grid grid-cols-[1.3fr_0.7fr_2fr_0.9fr_0.7fr_0.9fr] gap-4 px-6 py-3 border-b border-border bg-muted/40 text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              <span>Agent</span>
              <span>Source</span>
              <span>Delta</span>
              <span>Shadow</span>
              <span>Avg Δ</span>
              <span className="text-right">Actions</span>
            </div>

            {pendingList.map((rev) => {
              const shadowLabel =
                rev.shadow_wins != null && rev.shadow_total != null
                  ? `${rev.shadow_wins}/${rev.shadow_total}`
                  : '—';
              return (
                <button
                  key={rev.id}
                  type="button"
                  onClick={() => setReviewTarget(rev)}
                  className="w-full grid grid-cols-[1.3fr_0.7fr_2fr_0.9fr_0.7fr_0.9fr] gap-4 px-6 py-4 border-b border-border last:border-b-0 text-left hover:bg-muted/30 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                      {rev.agent_name || rev.agent_id}
                    </p>
                    <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
                      {formatDate(rev.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {rev.source_edit_count} edit{rev.source_edit_count === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="min-w-0 flex items-center">
                    <p className="text-xs font-normal tracking-[-0.025em] text-foreground line-clamp-2">
                      {rev.delta_preview || rev.delta_full || '—'}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <span className="text-xs font-mono tracking-[-0.025em] text-muted-foreground tabular-nums">
                      {shadowLabel}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span
                      className={cn(
                        'text-xs font-mono tracking-[-0.025em] tabular-nums',
                        rev.avg_score_delta == null && 'text-muted-foreground',
                        (rev.avg_score_delta ?? 0) > 0 && 'text-emerald-600 dark:text-emerald-400',
                        (rev.avg_score_delta ?? 0) < 0 && 'text-red-500',
                      )}
                    >
                      {formatDelta(rev.avg_score_delta)}
                    </span>
                  </div>
                  <div
                    className="flex items-center justify-end gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => handleApproveInline(rev)}
                      disabled={actionInFlight}
                      className={cn(
                        'px-2.5 py-1 text-[11px] font-normal tracking-[-0.025em] rounded-md inline-flex items-center gap-1 bg-foreground text-background hover:bg-foreground/90',
                        actionInFlight && 'opacity-50 cursor-not-allowed',
                      )}
                    >
                      <Check className="w-3 h-3" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectInline(rev)}
                      disabled={actionInFlight}
                      className={cn(
                        'px-2.5 py-1 text-[11px] font-normal tracking-[-0.025em] rounded-md inline-flex items-center gap-1 border border-border text-muted-foreground hover:text-foreground',
                        actionInFlight && 'opacity-50 cursor-not-allowed',
                      )}
                    >
                      <X className="w-3 h-3" />
                      Reject
                    </button>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* ACTIVE ROUTING THRESHOLDS */}
      {/* ================================================================= */}
      <div className="pt-8">
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
          Active routing thresholds
        </p>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-4">
          {thresholdsList.length} learned override{thresholdsList.length === 1 ? '' : 's'} live in production
        </p>

        {isThresholdsLoading && !thresholds && (
          <div className="p-6 border bg-card border-border flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        )}

        {thresholdsError && (
          <div className="p-6 border bg-card border-border">
            <p className="text-xs font-normal tracking-[-0.025em] text-red-500 text-center">
              Failed to load routing thresholds.
            </p>
          </div>
        )}

        {!isThresholdsLoading && !thresholdsError && thresholdsList.length === 0 && (
          <div className="p-6 border bg-card border-border">
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground text-center">
              No active routing thresholds.
            </p>
          </div>
        )}

        {!isThresholdsLoading && thresholdsList.length > 0 && (
          <div className="border bg-card border-border overflow-hidden">
            {/* Header row */}
            <div className="grid grid-cols-[1.6fr_0.9fr_0.9fr_0.6fr_0.8fr_0.6fr] gap-4 px-6 py-3 border-b border-border bg-muted/40 text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              <span>Route</span>
              <span>Industry</span>
              <span>Overrides</span>
              <span>Δ</span>
              <span>Expires</span>
              <span className="text-right">Action</span>
            </div>

            {thresholdsList.map((threshold) => {
              const overrideCount = threshold.overrides
                ? Object.keys(threshold.overrides).length
                : 0;
              return (
                <div
                  key={threshold.id}
                  className="grid grid-cols-[1.6fr_0.9fr_0.9fr_0.6fr_0.8fr_0.6fr] gap-4 px-6 py-4 border-b border-border last:border-b-0 items-center"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-normal tracking-[-0.025em] text-foreground truncate">
                      {threshold.from_model}
                    </span>
                    <ArrowRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    <span className="text-xs font-normal tracking-[-0.025em] text-foreground truncate">
                      {threshold.to_model}
                    </span>
                  </div>
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    {threshold.industry || '—'}
                  </span>
                  <span
                    className="text-xs font-normal tracking-[-0.025em] text-muted-foreground"
                    title={
                      overrideCount > 0 && threshold.overrides
                        ? JSON.stringify(threshold.overrides, null, 2)
                        : undefined
                    }
                  >
                    {overrideCount === 0
                      ? 'none'
                      : `${overrideCount} override${overrideCount === 1 ? '' : 's'}`}
                  </span>
                  <span
                    className={cn(
                      'text-xs font-mono tracking-[-0.025em] tabular-nums',
                      threshold.delta > 0 && 'text-emerald-600 dark:text-emerald-400',
                      threshold.delta < 0 && 'text-red-500',
                      threshold.delta === 0 && 'text-muted-foreground',
                    )}
                  >
                    {formatDelta(threshold.delta)}
                  </span>
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    {formatExpires(threshold.expires_at)}
                  </span>
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => setRollbackTarget(threshold)}
                      disabled={rollbackThreshold.isPending}
                      className={cn(
                        'px-2.5 py-1 text-[11px] font-normal tracking-[-0.025em] rounded-md inline-flex items-center gap-1 border border-border text-muted-foreground hover:text-foreground',
                        rollbackThreshold.isPending && 'opacity-50 cursor-not-allowed',
                      )}
                    >
                      <RefreshCw className="w-3 h-3" />
                      Rollback
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* REVIEW MODAL */}
      {/* ================================================================= */}
      {reviewTarget && (
        <RevisionReviewModal
          revision={reviewTarget}
          open={!!reviewTarget}
          onOpenChange={(next) => {
            if (!next) setReviewTarget(null);
          }}
        />
      )}

      {/* ================================================================= */}
      {/* ROLLBACK CONFIRMATION (inline motion modal) */}
      {/* ================================================================= */}
      <AnimatePresence>
        {rollbackTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
            onClick={() => !rollbackThreshold.isPending && setRollbackTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-6 border bg-card border-border w-full max-w-sm space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h4 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                Roll back this learned threshold?
              </h4>
              <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Requests will return to the baseline routing for{' '}
                <span className="text-foreground">{rollbackTarget.from_model}</span>
                {' → '}
                <span className="text-foreground">{rollbackTarget.to_model}</span>.
                Shadow data is preserved.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setRollbackTarget(null)}
                  disabled={rollbackThreshold.isPending}
                  className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground border border-border rounded-md disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmRollback}
                  disabled={rollbackThreshold.isPending}
                  className={cn(
                    'px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md inline-flex items-center gap-1.5',
                    rollbackThreshold.isPending && 'opacity-50 cursor-not-allowed',
                  )}
                >
                  {rollbackThreshold.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                  Roll back
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
