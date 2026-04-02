'use client';

import { useState } from 'react';
import {
  Circle,
  Loader2,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  MinusCircle,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WorkflowPhase, PhaseStatus } from '@/stores/workflows/types';

interface WorkflowPhaseTimelineProps {
  phases: WorkflowPhase[];
  currentPhaseId?: string;
  className?: string;
}

const STATUS_CONFIG: Record<PhaseStatus, { icon: typeof Circle; color: string; label: string }> = {
  pending: { icon: Circle, color: 'text-muted-foreground/40', label: 'Pending' },
  in_progress: { icon: Loader2, color: 'text-blue-500', label: 'In Progress' },
  awaiting_input: { icon: AlertCircle, color: 'text-amber-500', label: 'Awaiting Input' },
  needs_revision: { icon: AlertTriangle, color: 'text-orange-500', label: 'Needs Revision' },
  completed: { icon: CheckCircle2, color: 'text-green-600/70', label: 'Completed' },
  skipped: { icon: MinusCircle, color: 'text-muted-foreground/30', label: 'Skipped' },
};

function formatDuration(startedAt?: string, completedAt?: string): string | null {
  if (!startedAt) return null;
  const start = new Date(startedAt).getTime();
  const end = completedAt ? new Date(completedAt).getTime() : Date.now();
  const seconds = Math.floor((end - start) / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}

export function WorkflowPhaseTimeline({ phases, currentPhaseId, className }: WorkflowPhaseTimelineProps) {
  const [expanded, setExpanded] = useState(false);

  if (!phases.length) return null;

  const sorted = [...phases].sort((a, b) => a.order - b.order);
  const completedCount = sorted.filter((p) => p.status === 'completed').length;
  const currentPhase = sorted.find((p) => p.phase_id === currentPhaseId) || sorted.find((p) => p.status === 'in_progress');

  return (
    <div className={cn('border border-border bg-background/50 rounded-lg mx-4 mb-3', className)}>
      {/* Collapsed summary */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-normal tracking-[-0.07em] text-foreground hover:bg-muted/50 transition-colors rounded-lg"
      >
        <div className="flex items-center gap-2">
          {currentPhase && (() => {
            const config = STATUS_CONFIG[currentPhase.status];
            const Icon = config.icon;
            return <Icon className={cn('w-3.5 h-3.5', config.color, currentPhase.status === 'in_progress' && 'animate-spin')} />;
          })()}
          <span>
            Phase {completedCount + (currentPhase && currentPhase.status !== 'completed' ? 1 : 0)}/{sorted.length}
            {currentPhase && <span className="text-muted-foreground"> — {currentPhase.name}</span>}
          </span>
        </div>
        <ChevronDown className={cn('w-3.5 h-3.5 text-muted-foreground transition-transform', expanded && 'rotate-180')} />
      </button>

      {/* Expanded timeline */}
      {expanded && (
        <div className="px-3 pb-3">
          <div className="relative ml-[7px]">
            {sorted.map((phase, idx) => {
              const config = STATUS_CONFIG[phase.status];
              const Icon = config.icon;
              const isLast = idx === sorted.length - 1;
              const duration = formatDuration(phase.started_at, phase.completed_at);

              return (
                <div key={phase.phase_id} className="relative flex items-start gap-2.5">
                  {/* Connecting line */}
                  {!isLast && (
                    <div
                      className={cn(
                        'absolute left-[4.5px] top-[18px] w-[1px] h-[calc(100%)]',
                        phase.status === 'completed' ? 'bg-green-600/30' : 'bg-border'
                      )}
                    />
                  )}
                  {/* Phase dot */}
                  <div className="relative z-10 flex-shrink-0 mt-0.5">
                    <Icon
                      className={cn(
                        'w-[10px] h-[10px]',
                        config.color,
                        phase.status === 'in_progress' && 'animate-spin'
                      )}
                    />
                  </div>
                  {/* Phase info */}
                  <div className={cn('flex-1 pb-3', isLast && 'pb-0')}>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        'text-xs font-normal tracking-[-0.07em]',
                        phase.status === 'completed' || phase.status === 'skipped' ? 'text-muted-foreground' : 'text-foreground'
                      )}>
                        {phase.name}
                      </span>
                      {duration && (
                        <span className="text-[10px] text-muted-foreground/60">
                          {duration}
                        </span>
                      )}
                    </div>
                    {phase.description && (
                      <p className="text-[10px] text-muted-foreground mt-0.5">{phase.description}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
