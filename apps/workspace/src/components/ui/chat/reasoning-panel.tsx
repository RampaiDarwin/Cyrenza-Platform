/**
 * ReasoningPanel Component — Pipeline v2
 *
 * Displays the agent's reasoning as a collapsible disclosure.
 * Open while streaming, collapses to summary when done.
 */

import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2, ChevronDown } from 'lucide-react';
import type { ReasoningState } from '@/stores/chat/types';

interface ReasoningPanelProps {
  /** Current reasoning state */
  reasoning: ReasoningState;
  /** Additional class names */
  className?: string;
}

/**
 * Reasoning Panel Component
 * Shows agent's reasoning — stays visible after completion.
 * Open while active, collapses to summary when done.
 */
export const ReasoningPanel: React.FC<ReasoningPanelProps> = ({
  reasoning,
  className,
}) => {
  // Don't show if no reasoning content
  if (!reasoning.isStreaming && !reasoning.content) {
    return null;
  }

  const isActive = reasoning.isStreaming;

  const headerLabel = isActive ? 'Reasoning...' : 'Thought';

  return (
    <details className={cn('group', className)} open={isActive}>
      <summary className="flex items-center gap-2 cursor-pointer list-none py-1">
        <ChevronDown className="w-3 h-3 text-muted-foreground/50 transition-transform group-open:rotate-180" />

        {isActive && (
          <Loader2 className="w-3 h-3 text-muted-foreground animate-spin" />
        )}

        <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
          {headerLabel}
        </span>
      </summary>

      <div className="ml-5 mt-1 mb-1 pl-3 border-l border-border/40 space-y-1">
        {reasoning.content && (
          <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground leading-relaxed">
            {reasoning.content}
          </p>
        )}
      </div>
    </details>
  );
};

export default ReasoningPanel;
