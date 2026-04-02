import React, { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
// StreamPhase removed — pipeline phases no longer in SSE protocol
type StreamPhase = 'routing' | 'documents' | 'context' | 'generating';

interface PipelineStepperProps {
  phase: StreamPhase | null;
  pipelineStatus: string | null;
  className?: string;
}

const PHASES: StreamPhase[] = ['routing', 'documents', 'context', 'generating'];

const PHASE_LABELS: Record<string, string> = {
  routing: 'Agent',
  documents: 'Documents',
  context: 'Context',
  generating: 'Generating',
};

/**
 * Pipeline progress stepper — shows 4 phases during the pre-generation pipeline.
 * Fades out when content starts streaming (handled by parent).
 */
export const PipelineStepper: React.FC<PipelineStepperProps> = React.memo(({
  phase,
  pipelineStatus,
  className,
}) => {
  const currentIndex = phase ? PHASES.indexOf(phase) : -1;
  const [visible, setVisible] = useState(false);

  // Slide in on mount
  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      className={cn(
        'transition-all duration-200 ease-out overflow-hidden',
        visible ? 'opacity-100 max-h-20' : 'opacity-0 max-h-0',
        className,
      )}
    >
      {/* Phase steps */}
      <div className="flex items-center gap-1 mb-1.5">
        {PHASES.map((p, i) => {
          const isCompleted = i < currentIndex;
          const isActive = i === currentIndex;
          const isPending = i > currentIndex;

          return (
            <React.Fragment key={p}>
              {i > 0 && (
                <div
                  className={cn(
                    'h-px flex-1 max-w-6 transition-colors duration-300',
                    isCompleted ? 'bg-foreground/30' : 'bg-border/50',
                  )}
                />
              )}
              <div className="flex items-center gap-1">
                {isCompleted && (
                  <Check className="w-3 h-3 text-foreground/50 flex-shrink-0" />
                )}
                {isActive && (
                  <Loader2 className="w-3 h-3 text-foreground animate-spin flex-shrink-0" />
                )}
                {isPending && (
                  <div className="w-3 h-3 flex items-center justify-center flex-shrink-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                  </div>
                )}
                <span
                  className={cn(
                    'text-[11px] tracking-[-0.07em] transition-colors duration-300',
                    isCompleted && 'text-muted-foreground/50',
                    isActive && 'text-foreground font-medium',
                    isPending && 'text-muted-foreground/30',
                  )}
                >
                  {PHASE_LABELS[p]}
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Human-readable status text */}
      {pipelineStatus && (
        <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/60 animate-pulse">
          {pipelineStatus}
        </p>
      )}
    </div>
  );
});

PipelineStepper.displayName = 'PipelineStepper';

export default PipelineStepper;
