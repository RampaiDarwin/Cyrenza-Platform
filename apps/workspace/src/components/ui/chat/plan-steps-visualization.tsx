/**
 * PlanStepsVisualization — Pipeline v2
 *
 * Shows plan steps parsed from content markers ([STEP:], [DONE:], [BLOCKED:]).
 * Uses ChecklistStep[] from message metadata, not the removed PlanState.
 */

import React from 'react';
import { CheckCircle2, Circle, AlertCircle } from 'lucide-react';
import type { ChecklistStep } from '@/stores/chat/types';

interface PlanStepsVisualizationProps {
  steps: ChecklistStep[];
}

export const PlanStepsVisualization: React.FC<PlanStepsVisualizationProps> = ({ steps }) => {
  if (!steps || steps.length === 0) {
    return null;
  }

  const getStepIcon = (status: ChecklistStep['status']) => {
    if (status === 'completed') return <CheckCircle2 className="w-3.5 h-3.5 text-green-600/70" />;
    if (status === 'blocked') return <AlertCircle className="w-3.5 h-3.5 text-red-600/70" />;
    return <Circle className="w-3.5 h-3.5 text-muted-foreground/40" />;
  };

  return (
    <div className="border border-border bg-background/50 rounded-lg p-3 space-y-1.5 my-2">
      <div className="text-xs font-normal text-muted-foreground mb-2">Plan</div>
      <div className="space-y-1">
        {steps.map((step: ChecklistStep, i: number) => (
          <div key={step.step_index} className="flex items-start gap-2">
            <div className="pt-0.5 flex-shrink-0">
              {getStepIcon(step.status)}
            </div>
            <div className="flex-1 min-w-0">
              <div className={`text-xs font-normal ${step.status === 'pending' ? 'text-foreground/60' : 'text-foreground'}`}>
                {i + 1}. {step.description}
              </div>
              {step.status === 'blocked' && step.reason && (
                <div className="text-xs text-red-400/70 mt-0.5">
                  {step.reason}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlanStepsVisualization;
