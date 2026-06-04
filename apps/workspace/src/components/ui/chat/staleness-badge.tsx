/**
 * StalenessBadge — Phase H.6 (2026-05).
 *
 * For any persisted assistant message with `matter_revision_at_write` set,
 * polls `GET /v1/conversations/{id}/messages/{msg_id}/staleness` to compute
 * whether the workplan has moved since this response. When `is_stale=true`,
 * renders a subtle "may be stale" pill with a tooltip listing the reason
 * descriptions and a re-evaluate CTA. Click → POSTs the re-evaluate
 * endpoint; the new follow-on lands as a threaded reply under the original.
 */

import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Loader2, RefreshCcw } from 'lucide-react';
import { mattersApi } from '@/lib/api/matters';
import { notify } from '@/lib/notify';
import { cn } from '@/lib/utils';
import type { StalenessReport } from '@/stores/matters/types';

export interface StalenessBadgeProps {
  conversationId: string;
  messageId: string;
  /** Hint that this message is matter-anchored — skip the fetch otherwise. */
  hasMatterRevision: boolean;
  className?: string;
}

const POLL_INTERVAL_MS = 60_000;

export const StalenessBadge: React.FC<StalenessBadgeProps> = React.memo(
  ({ conversationId, messageId, hasMatterRevision, className }) => {
    const [report, setReport] = useState<StalenessReport | null>(null);
    const [showTooltip, setShowTooltip] = useState(false);
    const [isReEvaluating, setIsReEvaluating] = useState(false);
    const tooltipRef = useRef<HTMLDivElement>(null);

    // Initial fetch + polling. Pure-read endpoint, no LLM cost.
    useEffect(() => {
      if (!hasMatterRevision || !conversationId || !messageId) return;
      let cancelled = false;
      const fetchOnce = async () => {
        try {
          const r = await mattersApi.getStaleness(conversationId, messageId);
          if (!cancelled) setReport(r);
        } catch {
          // Silent — staleness is a hint, not a hard requirement.
        }
      };
      void fetchOnce();
      const id = setInterval(fetchOnce, POLL_INTERVAL_MS);
      return () => {
        cancelled = true;
        clearInterval(id);
      };
    }, [conversationId, messageId, hasMatterRevision]);

    // Close tooltip on outside click
    useEffect(() => {
      if (!showTooltip) return;
      const onDoc = (e: MouseEvent) => {
        if (tooltipRef.current && !tooltipRef.current.contains(e.target as Node)) {
          setShowTooltip(false);
        }
      };
      document.addEventListener('mousedown', onDoc);
      return () => document.removeEventListener('mousedown', onDoc);
    }, [showTooltip]);

    if (!report || !report.is_stale) return null;

    const handleReEvaluate = async () => {
      if (isReEvaluating) return;
      setIsReEvaluating(true);
      try {
        await mattersApi.reEvaluate(conversationId, messageId);
        notify.success('Re-evaluation queued — the follow-on will land in this thread shortly.');
        setShowTooltip(false);
      } catch (err) {
        notify.error(
          err instanceof Error ? err.message : 'Could not queue re-evaluation.',
        );
      } finally {
        setIsReEvaluating(false);
      }
    };

    return (
      <div className={cn('relative inline-block', className)} ref={tooltipRef}>
        <button
          type="button"
          onClick={() => setShowTooltip((v) => !v)}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-normal tracking-[-0.07em] bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 transition-colors"
          aria-label="Response may be stale"
        >
          <AlertTriangle className="w-2.5 h-2.5" />
          May be stale
        </button>

        {showTooltip && (
          <div className="absolute left-0 top-full mt-1 w-72 z-30 p-3 rounded-md shadow-lg border bg-popover border-border space-y-2.5 animate-[fadeSlideIn_180ms_cubic-bezier(0.16,1,0.3,1)]">
            <div>
              <p className="text-xs font-medium tracking-[-0.07em] text-foreground mb-1.5">
                Workplan moved since this response
              </p>
              <ul className="space-y-1">
                {report.reasons.map((r) => (
                  <li
                    key={r.code}
                    className="text-xs font-normal tracking-[-0.07em] text-muted-foreground leading-relaxed"
                  >
                    · {r.description}
                  </li>
                ))}
              </ul>
              {report.revision_at_write != null && report.current_revision != null && (
                <p className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground/70 mt-2">
                  Revision {report.revision_at_write} → {report.current_revision}
                  {report.revision_delta > 0 && ` (+${report.revision_delta})`}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleReEvaluate}
              disabled={isReEvaluating}
              className="w-full inline-flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {isReEvaluating ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <RefreshCcw className="w-3 h-3" />
              )}
              Re-evaluate
            </button>
          </div>
        )}
      </div>
    );
  },
);

StalenessBadge.displayName = 'StalenessBadge';

export default StalenessBadge;
