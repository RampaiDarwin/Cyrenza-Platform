import React, { useState } from 'react';
import { Users, ChevronDown, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// ActiveDelegation removed — delegation events no longer in SSE protocol
interface ActiveDelegation {
  specialist_agent_id: string;
  specialist_name: string;
  domain: string;
  task: string;
  steps: Array<{ description: string; tool_name?: string }>;
}

interface DelegationCardProps {
  delegation: ActiveDelegation;
  /** Set when delegation has completed (from store snapshot before reset) */
  completed?: {
    summary: string;
    toolCallsMade: number;
    durationMs: number;
  };
  className?: string;
}

/**
 * Delegation card — shows sub-agent work with steps.
 * During delegation: expanded with live steps.
 * After completion: collapsed single-line summary.
 */
export const DelegationCard: React.FC<DelegationCardProps> = React.memo(({
  delegation,
  completed,
  className,
}) => {
  const [isExpanded, setIsExpanded] = useState(!completed);
  const isActive = !completed;

  const durationLabel = completed
    ? completed.durationMs < 1000
      ? `${completed.durationMs}ms`
      : `${(completed.durationMs / 1000).toFixed(1)}s`
    : null;

  return (
    <div className={cn('my-2', className)}>
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          'flex items-center gap-2 cursor-pointer select-none px-2.5 py-1.5 -mx-2.5 rounded-md w-[calc(100%+20px)] transition-colors duration-150',
          !isExpanded && 'hover:bg-muted/60 active:bg-muted',
        )}
      >
        {isActive ? (
          <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin flex-shrink-0" />
        ) : (
          <Users className="w-3.5 h-3.5 text-muted-foreground/50 flex-shrink-0" />
        )}

        <span className="text-sm font-normal tracking-[-0.025em] text-foreground truncate flex-1 text-left">
          {isActive
            ? `Delegating to ${delegation.specialist_name}`
            : `${delegation.specialist_name} completed`}
        </span>

        {durationLabel && (
          <span className="text-sm tracking-[-0.025em] text-muted-foreground/50 flex-shrink-0">
            {durationLabel}
          </span>
        )}

        {completed && (
          <span className="text-xs tracking-[-0.025em] text-muted-foreground/40 flex-shrink-0">
            {completed.toolCallsMade} tool{completed.toolCallsMade !== 1 ? 's' : ''}
          </span>
        )}

        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-muted-foreground/40 flex-shrink-0 transition-transform duration-200',
            isExpanded && 'rotate-180',
          )}
        />
      </button>

      {isExpanded && (
        <div className="ml-1 mt-1 mb-2 pl-3 border-l border-border/40 space-y-1.5">
          {/* Domain + Task */}
          <div className="space-y-0.5">
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground/50">
              Domain: <span className="text-foreground/60">{delegation.domain}</span>
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground/50">
              Task: <span className="text-foreground/60">{delegation.task}</span>
            </p>
          </div>

          {/* Steps */}
          {delegation.steps.length > 0 && (
            <div className="space-y-1">
              {delegation.steps.map((step, idx) => {
                const isLast = idx === delegation.steps.length - 1;
                return (
                  <div key={idx} className="flex items-center gap-1.5">
                    {isActive && isLast ? (
                      <Loader2 className="w-2.5 h-2.5 text-muted-foreground animate-spin flex-shrink-0" />
                    ) : (
                      <Check className="w-2.5 h-2.5 text-muted-foreground/40 flex-shrink-0" />
                    )}
                    <span className="text-xs font-normal tracking-[-0.025em] text-foreground/60">
                      {step.description}
                    </span>
                    {step.tool_name && (
                      <span className="text-[10px] tracking-[-0.025em] text-muted-foreground/30">
                        ({step.tool_name})
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Completion summary */}
          {completed?.summary && (
            <p className="text-xs font-normal tracking-[-0.025em] text-foreground/60 italic leading-relaxed pt-1 border-t border-border/30">
              {completed.summary}
            </p>
          )}
        </div>
      )}
    </div>
  );
});

DelegationCard.displayName = 'DelegationCard';

export default DelegationCard;
