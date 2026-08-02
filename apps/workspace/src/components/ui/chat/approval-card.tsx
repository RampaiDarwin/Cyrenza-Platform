/**
 * Approval Card — v4 April 2026
 *
 * Renders a human-in-the-loop approval gate. When the backend fires an
 * `approval_requested` SSE event the stream ends cleanly and this card is
 * shown beneath the paused assistant message. The user picks Approve, Reject,
 * or Provide Feedback; `chatStore.resumeFromApproval` then re-enters the SSE
 * loop with the decision attached to a fresh `/chat/completions` request.
 *
 * Visual language matches sibling chat UI cards (`artifact-download-card.tsx`,
 * `tool-call-card.tsx`):
 *   - Raw `<button>` + Tailwind (no `Button` primitive)
 *   - `border border-X bg-X/10` card chrome, sharp edges (no `rounded-lg`)
 *   - `text-xs font-normal tracking-[-0.025em]` typography
 *   - Amber accent preserved for the alert semantic
 */

import React, { useState, useRef, useEffect } from 'react';
import { Check, X, MessageSquare, Loader2, ShieldCheck } from 'lucide-react';
import { MarkdownRenderer } from '@/components/ui/feedback/markdown-renderer';
import { cn } from '@/lib/utils';
import type { PendingApproval } from '@/stores/chat/types';

export type ApprovalDecision = 'approve' | 'reject' | 'feedback';

interface ApprovalCardProps {
  approval: PendingApproval;
  /** Called with the user's decision (and optional feedback text). Returns a promise while the resume stream starts. */
  onDecision: (decision: ApprovalDecision, feedback?: string) => Promise<void> | void;
  /** Disable all buttons (e.g. while a resume stream is in flight) */
  disabled?: boolean;
  className?: string;
}

export const ApprovalCard: React.FC<ApprovalCardProps> = ({
  approval,
  onDecision,
  disabled = false,
  className,
}) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState<ApprovalDecision | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (showFeedback) {
      textareaRef.current?.focus();
    }
  }, [showFeedback]);

  const allows = (decision: ApprovalDecision) =>
    approval.options.length === 0 || approval.options.includes(decision);

  const submit = async (decision: ApprovalDecision, text?: string) => {
    if (disabled || busy) return;
    setBusy(decision);
    try {
      await onDecision(decision, text);
    } finally {
      setBusy(null);
    }
  };

  const isLoading = (d: ApprovalDecision) => busy === d;
  const anyBusy = busy !== null || disabled;

  return (
    <div
      className={cn(
        'my-4 border border-amber-500/30 bg-amber-500/5 dark:bg-amber-950/20',
        className,
      )}
    >
      {/* Header — matches retention-banner pattern in VaultTrash */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-amber-500/20 bg-amber-500/10">
        <ShieldCheck className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" aria-hidden="true" />
        <span className="text-xs font-normal tracking-[-0.025em] text-amber-900 dark:text-amber-200">
          Your approval is required before continuing
        </span>
      </div>

      {/* Summary */}
      <div className="px-3 py-3">
        <MarkdownRenderer
          content={approval.summary || 'The workflow is paused awaiting your approval.'}
          compact
        />
        {approval.next_phase && (
          <p className="mt-3 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Next phase on approval:{' '}
            <span className="text-foreground/80">{approval.next_phase}</span>
          </p>
        )}
      </div>

      {/* Actions */}
      {!showFeedback ? (
        <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
          {allows('approve') && (
            <button
              type="button"
              disabled={anyBusy}
              onClick={() => submit('approve')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading('approve') ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Check className="w-3 h-3" />
              )}
              Approve
            </button>
          )}
          {allows('reject') && (
            <button
              type="button"
              disabled={anyBusy}
              onClick={() => submit('reject')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] border border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading('reject') ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <X className="w-3 h-3" />
              )}
              Reject
            </button>
          )}
          {allows('feedback') && (
            <button
              type="button"
              disabled={anyBusy}
              onClick={() => setShowFeedback(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <MessageSquare className="w-3 h-3" />
              Provide Feedback
            </button>
          )}
        </div>
      ) : (
        <div className="px-3 pb-3 space-y-2">
          <textarea
            ref={textareaRef}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Share feedback to guide the next phase..."
            disabled={anyBusy}
            rows={4}
            className="w-full px-3 py-2 text-xs font-normal tracking-[-0.025em] bg-transparent border border-border focus:border-foreground focus:outline-none focus:ring-0 text-foreground placeholder:text-muted-foreground resize-none disabled:opacity-50"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={anyBusy}
              onClick={() => {
                setShowFeedback(false);
                setFeedback('');
              }}
              className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={anyBusy || !feedback.trim()}
              onClick={() => submit('feedback', feedback.trim())}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading('feedback') ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <MessageSquare className="w-3 h-3" />
              )}
              Submit Feedback
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

ApprovalCard.displayName = 'ApprovalCard';

export default ApprovalCard;
