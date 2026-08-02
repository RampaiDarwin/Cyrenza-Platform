import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2, Check, X, Circle } from 'lucide-react';
import type { OrchestrationState, OrchestrationPhaseStatus } from '@/stores/chat/types';

export interface PhaseProgressProps {
  orchestration: OrchestrationState;
  className?: string;
}

const StatusIcon: React.FC<{ status: OrchestrationPhaseStatus }> = ({ status }) => {
  switch (status) {
    case 'running':
      return <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin flex-shrink-0" />;
    case 'complete':
      return <Check className="w-3.5 h-3.5 text-emerald-500/70 flex-shrink-0" />;
    case 'failed':
      return <X className="w-3.5 h-3.5 text-red-500/70 flex-shrink-0" />;
    default:
      return <Circle className="w-3 h-3 text-muted-foreground/40 flex-shrink-0" />;
  }
};

const formatDuration = (ms: number): string =>
  ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;

export const PhaseProgress: React.FC<PhaseProgressProps> = React.memo(({ orchestration, className }) => {
  const { phases, completed_count, total_count } = orchestration;

  return (
    <div className={cn('animate-[fadeSlideIn_280ms_cubic-bezier(0.16,1,0.3,1)]', className)}>
      <div className="py-2">
        {/* Phase list */}
        <div className="space-y-1">
          {phases.map((phase) => (
            <div
              key={phase.phase_id}
              className={cn(
                'flex items-center gap-2.5 px-2.5 py-1.5 -mx-2.5 rounded-md transition-colors duration-150',
                phase.status === 'running' && 'bg-muted/40',
              )}
            >
              <StatusIcon status={phase.status} />

              <span
                className={cn(
                  'text-xs font-normal tracking-[-0.025em] flex-1 min-w-0 truncate',
                  phase.status === 'running' ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {phase.description}
              </span>

              {phase.duration_ms != null && (
                <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground/60 tabular-nums flex-shrink-0">
                  {formatDuration(phase.duration_ms)}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Progress summary */}
        <div className="flex items-center gap-2 mt-2 px-2.5 -mx-2.5">
          <div className="flex-1 h-1 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-foreground/30 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${total_count > 0 ? (completed_count / total_count) * 100 : 0}%` }}
            />
          </div>
          <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground/60 tabular-nums flex-shrink-0">
            {completed_count} of {total_count}
          </span>
        </div>
      </div>
    </div>
  );
});

PhaseProgress.displayName = 'PhaseProgress';
