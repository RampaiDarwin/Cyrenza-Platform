/**
 * RoutingChip — small confidence indicator above an auto-routed
 * assistant message. Carries routing source only; the agent name
 * itself lives on the bubble header below (this chip used to also
 * include the name, which produced three stacked copies of the same
 * agent name on turn start — fixed 2026-05-10).
 *
 * Renders nothing for explicit-selection or conversation-continuation
 * messages; the parent gates on those.
 *
 * Extracted from Session.tsx 2026-05-10 (Tier 2D #3).
 */

import React from 'react';
import type { StreamingState } from '@/stores/chat/types';

export interface RoutingChipProps {
  routing: NonNullable<StreamingState['agentRouting']>;
}

export const RoutingChip = React.memo(function RoutingChip({
  routing,
}: RoutingChipProps) {
  const isFallback = routing.source === 'fallback';
  return (
    <div className="mb-2">
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-normal tracking-[-0.025em] ${
          isFallback
            ? 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/30'
            : 'text-muted-foreground bg-muted/50'
        }`}
      >
        {isFallback ? 'No strong match — fallback agent' : 'Auto-routed'}
      </span>
    </div>
  );
});
