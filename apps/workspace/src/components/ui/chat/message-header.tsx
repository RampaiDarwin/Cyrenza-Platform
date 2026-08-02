/**
 * MessageHeader — single-line identifier for the agent's response.
 *
 * Per the chat UI rebuild brief: agent name (normal weight), plan-mode badge
 * if active, model label as small muted text. Nothing else — no timestamp,
 * no token usage, no tool count.
 */

import React from 'react';
import { cn } from '@/lib/utils';
import type { PlanModePhase } from '@/lib/streaming/types';

export interface MessageHeaderProps {
  agentName?: string;
  modelLabel?: string;
  planMode?: boolean;
  planPhase?: PlanModePhase;
  className?: string;
}

const PLAN_BADGE: Record<PlanModePhase, { label: string; tone: string } | null> = {
  off: null,
  planning: {
    label: 'Planning',
    tone: 'text-foreground bg-muted',
  },
  executing: {
    label: 'Executing',
    tone: 'text-emerald-700 bg-emerald-500/10 dark:text-emerald-400',
  },
};

export const MessageHeader: React.FC<MessageHeaderProps> = React.memo(
  ({ agentName, modelLabel, planMode, planPhase, className }) => {
    const badge = planMode && planPhase ? PLAN_BADGE[planPhase] : null;

    if (!agentName && !modelLabel && !badge) return null;

    return (
      <div className={cn('flex items-center gap-2 mb-2 min-w-0', className)}>
        {agentName && (
          <span className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
            {agentName}
          </span>
        )}
        {badge && (
          <span
            className={cn(
              'inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium tracking-[-0.025em] rounded',
              badge.tone,
            )}
          >
            {badge.label}
          </span>
        )}
        {modelLabel && (
          <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground/60 truncate ml-auto flex-shrink-0">
            {modelLabel}
          </span>
        )}
      </div>
    );
  },
);

MessageHeader.displayName = 'MessageHeader';

export default MessageHeader;
