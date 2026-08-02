/**
 * IngestionDLQSection (v4 April 2026 — Vault Tranche 2 + 3)
 *
 * Admin-only view combining two related ingestion-health surfaces:
 *   1. Embedding budget widget (top) — daily token cap for embeddings.
 *      Backend ships in observe-only mode; flips to enforced via the
 *      `vault_embedding_budget_enforced` tenant feature flag.
 *   2. Dead-letter queue table — files whose indexing retries have been
 *      exhausted. Admin can re-queue any row.
 *
 * Visual language mirrors sibling admin sections (LearningSection,
 * FeatureFlagsSection, ArtifactTemplatesSection).
 */

'use client';

import { useEffect, useState } from 'react';
import {
  Loader2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useIngestionDLQ,
  useRetryIngestion,
  useEmbeddingBudget,
} from '@/hooks/useAdmin';
import type { IngestionDLQRow } from '@/lib/api/admin';

// =============================================================================
// HELPERS
// =============================================================================

function formatDate(iso: string | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const now = Date.now();
  const diff = now - d.getTime();
  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString();
}

function formatTokens(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(2)}M`;
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(1)}K`;
  return `${tokens}`;
}

function formatCountdown(resetsAt: string): string {
  const d = new Date(resetsAt);
  if (Number.isNaN(d.getTime())) return '—';
  const diff = d.getTime() - Date.now();
  if (diff <= 0) return 'now';
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  if (hours > 0) return `in ${hours}h ${minutes}m`;
  return `in ${minutes}m`;
}

function statusPillFor(status: IngestionDLQRow['status']): { label: string; tone: string } {
  switch (status) {
    case 'dead_letter':
      return {
        label: 'Dead letter',
        tone: 'border-red-200 bg-red-50 text-red-600 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-400',
      };
    case 'failed':
      return {
        label: 'Failed',
        tone: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-400',
      };
    case 'processing':
      return {
        label: 'Processing',
        tone: 'border-border bg-muted text-muted-foreground',
      };
    default:
      return {
        label: status,
        tone: 'border-border bg-muted text-muted-foreground',
      };
  }
}

// =============================================================================
// EMBEDDING BUDGET WIDGET
// =============================================================================

function EmbeddingBudgetCard() {
  const { data: budget, isLoading, error } = useEmbeddingBudget();

  if (isLoading && !budget) {
    return (
      <div className="p-6 border bg-card border-border flex items-center gap-3">
        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
        <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
          Loading embedding budget…
        </span>
      </div>
    );
  }

  if (error || !budget) {
    return (
      <div className="p-6 border bg-card border-border">
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground text-center">
          Embedding budget unavailable.
        </p>
      </div>
    );
  }

  const { used_tokens, cap_tokens, remaining_tokens, resets_at, enforced, window } = budget;
  const usedPct = cap_tokens > 0 ? Math.min(100, (used_tokens / cap_tokens) * 100) : 0;
  const remainingPct = 100 - usedPct;

  return (
    <div className="p-6 border bg-card border-border space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Embedding budget ({window === 'daily' ? 'today' : 'this hour'})
          </p>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
            Token cap for vault embedding operations. Resets {formatCountdown(resets_at)}.
          </p>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 px-2 py-1 text-[10px] font-normal tracking-[-0.025em] rounded border flex-shrink-0',
            enforced
              ? 'border-red-200 bg-red-50 text-red-600 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-400'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-400',
          )}
        >
          <span className={cn('w-1.5 h-1.5 rounded-full', enforced ? 'bg-red-500' : 'bg-emerald-500')} />
          {enforced ? 'Enforced' : 'Observe-only'}
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="text-lg font-normal tracking-[-0.025em] text-foreground tabular-nums">
            {formatTokens(used_tokens)}
          </span>
          <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            / {formatTokens(cap_tokens)} tokens used
          </span>
        </div>
        <span className="text-xs font-mono tracking-[-0.025em] text-muted-foreground tabular-nums">
          {formatTokens(remaining_tokens)} remaining ({remainingPct.toFixed(1)}%)
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full bg-border overflow-hidden rounded-full">
        <div
          className={cn(
            'h-full transition-[width] duration-300 ease-out',
            usedPct > 90 ? 'bg-red-500' : usedPct > 70 ? 'bg-amber-500' : 'bg-foreground/60',
          )}
          style={{ width: `${usedPct}%` }}
        />
      </div>

      {enforced && (
        <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground">
          Bulk operations will be rejected when over cap (HTTP 429).
        </p>
      )}
    </div>
  );
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function IngestionDLQSection() {
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [accumulated, setAccumulated] = useState<IngestionDLQRow[]>([]);
  const { data: page, isLoading, error, isFetching } = useIngestionDLQ(cursor);
  const retryMutation = useRetryIngestion();

  // Accumulate pages so "Load more" appends rather than replacing.
  // On initial page (no cursor): seed the accumulator. On subsequent pages
  // (cursor set): append the new items. We dedupe on pending_id so a
  // duplicate render doesn't stack.
  useEffect(() => {
    if (!page) return;
    setAccumulated((prev) => {
      if (!cursor) return page.items;
      const existing = new Set(prev.map((r) => r.pending_id));
      const fresh = page.items.filter((r) => !existing.has(r.pending_id));
      return fresh.length > 0 ? [...prev, ...fresh] : prev;
    });
  }, [page, cursor]);

  const handleLoadMore = () => {
    if (!page?.next_cursor) return;
    setCursor(page.next_cursor);
  };

  const rows = accumulated;
  const hasMore = page?.has_more ?? false;

  return (
    <div className="space-y-1">
      {/* ============================================================= */}
      {/* HEADER                                                         */}
      {/* ============================================================= */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Ingestion Queue
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            Files whose indexing exhausted retries, plus the tenant's embedding token budget.
          </p>
        </div>
      </div>

      {/* ============================================================= */}
      {/* EMBEDDING BUDGET                                               */}
      {/* ============================================================= */}
      <div className="pt-4">
        <EmbeddingBudgetCard />
      </div>

      {/* ============================================================= */}
      {/* DEAD-LETTER QUEUE                                              */}
      {/* ============================================================= */}
      <div className="pt-6">
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
          Stuck ingestions
        </p>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-4">
          {rows.length} file{rows.length === 1 ? '' : 's'} in the dead-letter queue
        </p>

        {isLoading && accumulated.length === 0 && (
          <div className="p-6 border bg-card border-border flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        )}

        {error && (
          <div className="p-6 border bg-card border-border">
            <p className="text-xs font-normal tracking-[-0.025em] text-red-500 text-center">
              Failed to load ingestion queue.
            </p>
          </div>
        )}

        {!isLoading && !error && rows.length === 0 && (
          <div className="p-6 border bg-card border-border flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              No stuck ingestions.
            </p>
          </div>
        )}

        {!isLoading && !error && rows.length > 0 && (
          <div className="border bg-card border-border overflow-hidden">
            {/* Header row */}
            <div className="grid grid-cols-[1.8fr_0.8fr_0.5fr_0.5fr_2fr_0.8fr_0.7fr] gap-4 px-6 py-3 border-b border-border bg-muted/40 text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              <span>Filename</span>
              <span>Doc type</span>
              <span>Status</span>
              <span>Attempts</span>
              <span>Last error</span>
              <span>Failed</span>
              <span className="text-right">Retry</span>
            </div>

            {rows.map((row) => {
              const pill = statusPillFor(row.status);
              return (
                <div
                  key={row.pending_id}
                  className="grid grid-cols-[1.8fr_0.8fr_0.5fr_0.5fr_2fr_0.8fr_0.7fr] gap-4 px-6 py-4 border-b border-border last:border-b-0 items-start"
                >
                  <p className="text-xs font-normal tracking-[-0.025em] text-foreground truncate" title={row.filename}>
                    {row.filename}
                  </p>
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
                    {row.document_type ?? '—'}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.025em] rounded border w-fit',
                      pill.tone,
                    )}
                  >
                    {pill.label}
                  </span>
                  <span className="text-xs font-mono tracking-[-0.025em] text-muted-foreground tabular-nums">
                    {row.attempts}
                  </span>
                  <p
                    className="text-xs font-normal tracking-[-0.025em] text-muted-foreground line-clamp-2"
                    title={row.last_error || undefined}
                  >
                    {row.last_error ?? '—'}
                  </p>
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    {formatDate(row.completed_at ?? row.created_at)}
                  </span>
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => retryMutation.mutate(row.pending_id)}
                      disabled={retryMutation.isPending || row.status === 'processing'}
                      className={cn(
                        'px-2.5 py-1 text-[11px] font-normal tracking-[-0.025em] rounded-md inline-flex items-center gap-1 border border-border text-muted-foreground hover:text-foreground',
                        (retryMutation.isPending || row.status === 'processing') && 'opacity-50 cursor-not-allowed',
                      )}
                    >
                      {retryMutation.isPending ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3 h-3" />
                      )}
                      Retry
                    </button>
                  </div>
                </div>
              );
            })}

            {hasMore && (
              <div className="px-6 py-3 flex justify-center border-t border-border">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={isFetching}
                  className={cn(
                    'px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground border border-border rounded-md inline-flex items-center gap-1.5',
                    isFetching && 'opacity-50 cursor-not-allowed',
                  )}
                >
                  {isFetching && <Loader2 className="w-3 h-3 animate-spin" />}
                  Load more
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
