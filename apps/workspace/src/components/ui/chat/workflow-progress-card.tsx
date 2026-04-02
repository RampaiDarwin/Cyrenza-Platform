import React, { useState } from 'react';
import { Check, ChevronDown, Loader2, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
interface WorkflowStep {
  name: string;
  status: 'pending' | 'running' | 'done';
  tool_name?: string;
}

interface ActiveWorkflowStream {
  workflow_id: string;
  steps: WorkflowStep[];
  total_steps: number;
}

interface WorkflowProgressCardProps {
  workflow: ActiveWorkflowStream;
  /** Set when workflow has completed */
  completed?: {
    stepsCompleted: number;
    durationMs: number;
  };
  className?: string;
}

/**
 * Workflow progress card — shows multi-tool step progress.
 * During workflow: expanded with step-by-step progress.
 * After completion: collapsed single-line summary.
 */
export const WorkflowProgressCard: React.FC<WorkflowProgressCardProps> = React.memo(({
  workflow,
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

  const completedCount = completed?.stepsCompleted ?? workflow.steps.filter(s => s.status === 'done').length;
  const totalSteps = workflow.total_steps;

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
          <Check className="w-3.5 h-3.5 text-muted-foreground/50 flex-shrink-0" />
        )}

        <span className="text-sm font-normal tracking-[-0.07em] text-foreground truncate flex-1 text-left">
          {isActive
            ? `Executing ${totalSteps} tool${totalSteps !== 1 ? 's' : ''}...`
            : `Completed ${completedCount} tool${completedCount !== 1 ? 's' : ''}`}
        </span>

        {durationLabel && (
          <span className="text-sm tracking-[-0.07em] text-muted-foreground/50 flex-shrink-0">
            {durationLabel}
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
        <div className="ml-1 mt-1 mb-2 pl-3 border-l border-border/40 space-y-1">
          {/* Render known steps */}
          {workflow.steps.map((step, idx) => {
            const isDone = step.status === 'done';
            const isRunning = step.status === 'running';

            return (
              <div key={idx} className="flex items-center gap-1.5">
                {isDone && (
                  <Check className="w-2.5 h-2.5 text-foreground/40 flex-shrink-0" />
                )}
                {isRunning && (
                  <Loader2 className="w-2.5 h-2.5 text-muted-foreground animate-spin flex-shrink-0" />
                )}
                {step.status === 'pending' && (
                  <div className="w-2.5 h-2.5 flex items-center justify-center flex-shrink-0">
                    <div className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  </div>
                )}

                <span className={cn(
                  'text-xs font-normal tracking-[-0.07em]',
                  isDone ? 'text-foreground/50' : isRunning ? 'text-foreground/70' : 'text-muted-foreground/30',
                )}>
                  {step.name}
                </span>

                {step.tool_name && (
                  <span className="text-[10px] tracking-[-0.07em] text-muted-foreground/30">
                    ({step.tool_name})
                  </span>
                )}
              </div>
            );
          })}

          {/* Render placeholder steps for steps not yet received */}
          {workflow.steps.length < totalSteps && (
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 flex items-center justify-center flex-shrink-0">
                <div className="w-1 h-1 rounded-full bg-muted-foreground/20" />
              </div>
              <span className="text-[10px] tracking-[-0.07em] text-muted-foreground/25">
                {totalSteps - workflow.steps.length} more step{totalSteps - workflow.steps.length !== 1 ? 's' : ''}...
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

WorkflowProgressCard.displayName = 'WorkflowProgressCard';

export default WorkflowProgressCard;
