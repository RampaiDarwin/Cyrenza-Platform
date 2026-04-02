import React, { useState } from 'react';
import { Check, AlertTriangle, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ChecklistStep } from '@/stores/chat/types';

interface PlanChecklistProps {
  steps: Map<string, ChecklistStep> | ChecklistStep[];
  className?: string;
}

export const PlanChecklist: React.FC<PlanChecklistProps> = React.memo(({ steps, className }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const stepArray = Array.isArray(steps) ? steps : Array.from(steps.values());
  if (stepArray.length === 0) return null;

  const sorted = [...stepArray].sort((a, b) => a.step_index - b.step_index);
  const completedCount = sorted.filter(s => s.status === 'completed').length;

  return (
    <div className={cn(className)}>
      <button
        type="button"
        onClick={() => setIsExpanded(prev => !prev)}
        className="w-full flex items-center gap-1.5 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronRight
          className={cn(
            'w-3 h-3 transition-transform duration-200',
            isExpanded && 'rotate-90'
          )}
        />
        <span className="text-body-small font-medium">Plan</span>
        <span className="text-body-small text-muted-foreground/60">{completedCount}/{sorted.length}</span>
      </button>

      {isExpanded && (
        <div className="px-3 pb-2 space-y-1.5">
          {sorted.map((step, idx) => (
            <div key={`${idx}-${step.description}`} className="flex items-center gap-2.5">
              {step.status === 'completed' ? (
                <div className="w-3.5 h-3.5 rounded-full bg-green-600/80 flex items-center justify-center flex-shrink-0">
                  <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                </div>
              ) : step.status === 'blocked' ? (
                <div className="w-3.5 h-3.5 rounded-full bg-amber-500/80 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                </div>
              ) : (
                <div className="w-3.5 h-3.5 rounded-full border-[1.5px] border-muted-foreground/30 flex-shrink-0" />
              )}
              <span
                className={cn(
                  'text-body-small leading-snug',
                  step.status === 'completed' && 'text-muted-foreground line-through',
                  step.status === 'blocked' && 'text-amber-600',
                  step.status === 'pending' && 'text-foreground/80',
                )}
              >
                {step.description}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

PlanChecklist.displayName = 'PlanChecklist';

export default PlanChecklist;
