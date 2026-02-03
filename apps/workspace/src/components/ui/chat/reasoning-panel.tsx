/**
 * ReasoningPanel Component
 * 
 * Displays the agent's reasoning plan with step-by-step execution status.
 * Minimal, clean design that shows transparency into agent operations.
 */

import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, Circle, Loader2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import type { PlanState, PlanStep, ThinkingState, ReasoningState } from '@/stores/chat/types';
import type { ThinkingPhase } from '@/lib/streaming/types';

interface ReasoningPanelProps {
  /** The plan state from streaming */
  plan: PlanState | null;
  /** Current thinking state */
  thinking: ThinkingState;
  /** Current reasoning state */
  reasoning: ReasoningState;
  /** Whether streaming is active */
  isStreaming?: boolean;
  /** Additional class names */
  className?: string;
}

/**
 * Status icon for each plan step
 */
const StepStatusIcon: React.FC<{ status: PlanStep['status']; className?: string }> = ({ 
  status,
  className = 'w-3.5 h-3.5'
}) => {
  switch (status) {
    case 'completed':
      return <CheckCircle2 className={cn(className, 'text-green-500')} />;
    case 'running':
      return <Loader2 className={cn(className, 'text-gray-400 animate-spin')} />;
    case 'failed':
      return <XCircle className={cn(className, 'text-red-500')} />;
    case 'skipped':
      return <Circle className={cn(className, 'text-gray-300')} strokeDasharray="2 2" />;
    case 'pending':
    default:
      return <Circle className={cn(className, 'text-gray-300')} />;
  }
};

/**
 * Get stage label for thinking display
 */
function getPhaseLabel(phase: ThinkingPhase | null): string {
  switch (phase) {
    case 'planning':
      return 'Planning approach...';
    case 'reasoning':
      return 'Reasoning...';
    case 'synthesizing':
      return 'Synthesizing results...';
    case 'evaluating':
      return 'Evaluating options...';
    case 'deciding':
      return 'Making decision...';
    default:
      return 'Thinking...';
  }
}

/**
 * Individual plan step row
 */
const PlanStepRow: React.FC<{
  step: PlanStep;
  isActive: boolean;
}> = ({ step, isActive }) => {
  return (
    <div 
      className={cn(
        'flex items-start gap-2 py-1.5 px-2 rounded transition-colors',
        isActive && 'bg-accent'
      )}
    >
      <div className="flex-shrink-0 mt-0.5">
        <StepStatusIcon status={step.status} />
      </div>
      <div className="flex-1 min-w-0">
        <span className={cn(
          'text-xs font-normal tracking-tighter leading-tight',
          step.status === 'completed' && 'text-muted-foreground',
          step.status === 'running' && 'text-foreground',
          step.status === 'failed' && 'text-red-500',
          step.status === 'pending' && 'text-muted-foreground',
          step.status === 'skipped' && 'text-muted-foreground opacity-50'
        )}>
          {step.title}
        </span>
        {/* Show result summary for completed steps */}
        {step.status === 'completed' && step.result_summary && (
          <p className="text-xs font-normal tracking-tighter mt-0.5 truncate text-muted-foreground">
            {step.result_summary}
          </p>
        )}
        {/* Show error for failed steps */}
        {step.status === 'failed' && step.error && (
          <p className="text-xs font-normal tracking-tighter mt-0.5 text-red-400 truncate">
            {step.error}
          </p>
        )}
      </div>
      {/* Duration for completed steps */}
      {step.status === 'completed' && step.duration_ms && (
        <span className="text-xs font-normal tracking-tighter flex-shrink-0 text-muted-foreground">
          {step.duration_ms < 1000 
            ? `${step.duration_ms}ms` 
            : `${(step.duration_ms / 1000).toFixed(1)}s`}
        </span>
      )}
    </div>
  );
};

/**
 * Reasoning Panel Component
 * Shows agent's plan and reasoning in a minimal, collapsible panel
 */
export const ReasoningPanel: React.FC<ReasoningPanelProps> = ({
  plan,
  thinking,
  reasoning,
  isStreaming = false,
  className,
}) => {
  const [isExpanded, setIsExpanded] = React.useState(true);

  // Extract thinking values
  const isThinking = thinking.isThinking;
  const thinkingText = thinking.text;
  const thinkingPhase = thinking.phase;

  // Don't show if no plan and no thinking
  if (!plan && !isThinking && !reasoning.isStreaming) {
    return null;
  }

  const hasSteps = plan && plan.steps.length > 0;
  const completedSteps = plan?.steps.filter(s => s.status === 'completed').length || 0;
  const totalSteps = plan?.steps.length || 0;

  return (
    <div 
      className={cn(
        'max-w-2xl mx-auto overflow-hidden transition-all border border-border rounded-lg',
        className
      )}
    >
      {/* Header - always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          'w-full flex items-center justify-between px-3 py-2 transition-colors',
          'hover:bg-muted/30'
        )}
      >
        <div className="flex items-center gap-2">
          {/* Status indicator */}
          {(isStreaming || isThinking || reasoning.isStreaming) && (
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          )}
          <span className="text-xs font-normal tracking-tighter text-muted-foreground">
            {!hasSteps && isThinking ? (
              getPhaseLabel(thinkingPhase)
            ) : reasoning.isStreaming ? (
              'Reasoning...'
            ) : hasSteps ? (
              <>
                {plan.status === 'completed' ? 'Completed' : 'Executing'} 
                {' '}
                <span className="text-muted-foreground">
                  ({completedSteps}/{totalSteps})
                </span>
              </>
            ) : (
              'Reasoning'
            )}
          </span>
        </div>
        {hasSteps && (
          <div className="transition-colors text-muted-foreground">
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </div>
        )}
      </button>

      {/* Content - collapsible */}
      {isExpanded && (
        <div className="px-2 pb-2">
          {/* Thinking text (when no plan yet) */}
          {isThinking && thinkingText && !hasSteps && (
            <div className="px-2 py-1.5 text-xs font-normal tracking-tighter italic text-muted-foreground">
              {thinkingText}
            </div>
          )}

          {/* Reasoning stream (collapsible deep-dive content) */}
          {reasoning.isStreaming && reasoning.content && (
            <div className="px-2 py-1.5 text-xs font-normal tracking-tighter text-muted-foreground leading-relaxed">
              {reasoning.content}
            </div>
          )}

          {/* Plan steps */}
          {hasSteps && (
            <div className="space-y-0.5">
              {plan.steps.map((step) => (
                <PlanStepRow 
                  key={step.step_id}
                  step={step}
                  isActive={plan.currentStepId === step.step_id}
                />
              ))}
            </div>
          )}

          {/* Current thinking during plan execution */}
          {isThinking && thinkingText && hasSteps && plan.status === 'executing' && (
            <div className="mt-2 px-2 py-1.5 text-xs font-normal tracking-tighter italic border-t text-muted-foreground border-border">
              {thinkingText}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReasoningPanel;
