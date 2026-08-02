/**
 * QuotaCard — 2026-05-11
 *
 * Cost-transparency surface: a small inline card that shows the
 * tenant's current monthly token usage vs the cap, with soft
 * warnings at 80% (warning) and 95% (critical) and an "exceeded"
 * state at 100%.
 *
 * Reads from `/billing/usage` via `billingApi.getUsage()`. Tenants
 * without a quota row see a neutral "unlimited / no quota set"
 * variant.
 *
 * Visual language mirrors `ApprovalCard` / `ChoicePicker` chrome:
 * raw `<div>` + Tailwind, sharp edges, `text-xs font-normal
 * tracking-[-0.025em]` typography.
 *
 * Placement: anywhere a small inline status card fits — settings
 * page, workspace header, or as a sidebar widget. The card is
 * self-contained and fetches its own data on mount.
 */

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, AlertCircle, CheckCircle2, Infinity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { billingApi } from '@/lib/api/billing';

const FIVE_MINUTES = 5 * 60 * 1000;

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

interface QuotaCardProps {
  className?: string;
  /** When true the card renders as a compact one-line status
   *  (used in headers / sidebars). Default false (full card). */
  compact?: boolean;
}

export const QuotaCard: React.FC<QuotaCardProps> = ({ className, compact = false }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['billing', 'usage'],
    queryFn: () => billingApi.getUsage(),
    staleTime: FIVE_MINUTES,
    refetchInterval: FIVE_MINUTES,
  });

  if (isLoading) {
    return (
      <div
        className={cn(
          'border border-neutral-200 dark:border-neutral-800 px-3 py-2',
          'text-xs font-normal tracking-[-0.025em] text-neutral-500',
          className,
        )}
      >
        Loading usage…
      </div>
    );
  }

  if (error || !data) {
    return null;
  }

  const tier = data.usage_tier;

  // No quota configured — render a neutral "unlimited" badge so the
  // card slot doesn't go empty.
  if (tier === 'no_quota') {
    return (
      <div
        className={cn(
          'border border-neutral-200 dark:border-neutral-800 px-3 py-2',
          'flex items-center gap-2',
          'text-xs font-normal tracking-[-0.025em] text-neutral-600 dark:text-neutral-300',
          className,
        )}
      >
        <Infinity className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
        <span>
          {formatTokens(data.total_tokens)} tokens used this month — no quota set
        </span>
      </div>
    );
  }

  const used = data.total_tokens;
  const limit = data.monthly_token_limit;
  const pct = Math.min(100, data.usage_percent);

  const tierStyles: Record<typeof tier, string> = {
    ok: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-400',
    warning: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-300',
    critical: 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-900/40 dark:bg-orange-950/20 dark:text-orange-300',
    exceeded: 'border-red-300 bg-red-50 text-red-800 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300',
  };

  const tierBars: Record<typeof tier, string> = {
    ok: 'bg-emerald-500',
    warning: 'bg-amber-500',
    critical: 'bg-orange-500',
    exceeded: 'bg-red-500',
  };

  const tierMessages: Record<typeof tier, string> = {
    ok: 'Within monthly token budget.',
    warning: '80% of monthly tokens used — consider monitoring.',
    critical: '95% of monthly tokens used — approaching cap.',
    exceeded: 'Monthly token cap reached. New requests may be throttled.',
  };

  const Icon =
    tier === 'ok' ? CheckCircle2 :
    tier === 'warning' ? AlertTriangle :
    AlertCircle;

  if (compact) {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-1.5 px-2 py-1 border',
          'text-[11px] font-normal tracking-[-0.025em]',
          tierStyles[tier],
          className,
        )}
        title={tierMessages[tier]}
      >
        <Icon className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
        <span>
          {formatTokens(used)} / {formatTokens(limit)} ({pct.toFixed(0)}%)
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'border px-3 py-2.5 space-y-2',
        tierStyles[tier],
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
        <span className="text-xs font-normal tracking-[-0.025em]">
          {tierMessages[tier]}
        </span>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-[11px] tracking-[-0.025em] opacity-80">
          <span>
            {formatTokens(used)} of {formatTokens(limit)} tokens
          </span>
          <span>{pct.toFixed(1)}%</span>
        </div>
        <div className="h-1.5 bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
          <div
            className={cn('h-full transition-all', tierBars[tier])}
            style={{ width: `${pct}%` }}
            aria-label={`Usage at ${pct.toFixed(1)} percent`}
          />
        </div>
      </div>
    </div>
  );
};
