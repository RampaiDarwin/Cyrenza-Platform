/**
 * WorkflowCheckpoint — Checkpoint UI for workflow runs
 *
 * Renders when stream_end.status === "awaiting_input".
 * Supports: approval, decision, input, validation, review checkpoint types.
 */

import React, { useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, MessageSquare, Loader2 } from 'lucide-react';
import { useWorkflowsStore } from '@/stores';
import type { Checkpoint, CheckpointOption, RespondToCheckpointRequest } from '@/stores/workflows/types';
import { CountdownTimer } from '@/components/ui/feedback/countdown-timer';

interface WorkflowCheckpointProps {
  checkpoint: Checkpoint;
  runId: string;
}

export const WorkflowCheckpoint: React.FC<WorkflowCheckpointProps> = ({ checkpoint, runId }) => {
  const respondToCheckpoint = useWorkflowsStore((state) => state.respondToCheckpoint);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleRespond = async (decision: RespondToCheckpointRequest['decision'], optionId?: string) => {
    setIsSubmitting(true);
    try {
      const request: RespondToCheckpointRequest = {
        decision,
        selected_option_id: optionId,
        provided_value: inputValue || undefined,
        feedback: feedback || undefined,
      };
      await respondToCheckpoint(runId, checkpoint.checkpoint_id, request);
    } catch {
      // Error handled by store
    } finally {
      setIsSubmitting(false);
    }
  };

  if (checkpoint.status !== 'pending') return null;

  return (
    <div className="border border-amber-500/30 bg-amber-500/5 rounded-lg p-4 my-3 space-y-3">
      {/* Header */}
      <div className="flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-foreground">{checkpoint.title}</h4>
          {checkpoint.description && (
            <p className="text-xs text-muted-foreground mt-1">{checkpoint.description}</p>
          )}
        </div>
        <span className="text-[10px] uppercase tracking-wider text-amber-500/70 font-medium flex-shrink-0">
          {checkpoint.type}
        </span>
      </div>

      {/* Approval type */}
      {checkpoint.type === 'approval' && (
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => handleRespond('approve')}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-green-600/90 text-white hover:bg-green-600 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
            Approve
          </button>
          <button
            onClick={() => handleRespond('reject')}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-red-600/90 text-white hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            <XCircle className="w-3 h-3" />
            Reject
          </button>
        </div>
      )}

      {/* Decision type — select from options */}
      {checkpoint.type === 'decision' && checkpoint.options && checkpoint.options.length > 0 && (
        <div className="space-y-2 pt-1">
          {checkpoint.options.map((option: CheckpointOption) => (
            <button
              key={option.option_id}
              onClick={() => setSelectedOption(option.option_id)}
              className={`w-full text-left px-3 py-2 rounded-md border text-xs transition-colors ${
                selectedOption === option.option_id
                  ? 'border-blue-500/50 bg-blue-500/10 text-foreground'
                  : 'border-border bg-background hover:bg-muted/50 text-foreground'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{option.label}</span>
                {option.is_recommended && (
                  <span className="text-[10px] text-blue-400 uppercase tracking-wider">Recommended</span>
                )}
              </div>
              {option.description && (
                <p className="text-muted-foreground mt-0.5">{option.description}</p>
              )}
            </button>
          ))}
          <button
            onClick={() => selectedOption && handleRespond('select', selectedOption)}
            disabled={!selectedOption || isSubmitting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600/90 text-white hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
            Confirm Selection
          </button>
        </div>
      )}

      {/* Input type — free-form input */}
      {checkpoint.type === 'input' && (
        <div className="space-y-2 pt-1">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Enter your response..."
            rows={3}
            className="w-full px-3 py-2 text-xs rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <button
            onClick={() => handleRespond('provide')}
            disabled={!inputValue.trim() || isSubmitting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600/90 text-white hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <MessageSquare className="w-3 h-3" />}
            Submit
          </button>
        </div>
      )}

      {/* Review / Validation type — approve with optional feedback */}
      {(checkpoint.type === 'review' || checkpoint.type === 'validation') && (
        <div className="space-y-2 pt-1">
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Feedback (optional)..."
            rows={2}
            className="w-full px-3 py-2 text-xs rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleRespond('approve')}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-green-600/90 text-white hover:bg-green-600 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
              Approve
            </button>
            <button
              onClick={() => handleRespond('revise')}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-border text-foreground hover:bg-muted transition-colors disabled:opacity-50"
            >
              Request Revision
            </button>
            <button
              onClick={() => handleRespond('skip')}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Expiry warning */}
      {checkpoint.expires_at && (
        <CountdownTimer expiresAt={checkpoint.expires_at} />
      )}
    </div>
  );
};

export default WorkflowCheckpoint;
