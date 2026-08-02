/**
 * ChatReviewBadge — 2026-05-11
 *
 * Renders a small indicator on assistant messages whose chat-path
 * reviewer verdict (`msg.metadata.chat_review`) flagged one or more
 * discipline issues. Click to expand → shows each issue class in
 * plain English with the verbatim excerpt the judge flagged.
 *
 * The verdict is written server-side by the chat-path reviewer
 * background task in `cyrenza/pipeline/stream.py` and persisted to
 * `MessageRow.metadata_['chat_review']`. The FE reads it from
 * `msg.metadata.chat_review`.
 *
 * Wording principle: informative, not alarmist. The user sees a
 * neutral badge that surfaces a real flag without implying the
 * response is unreliable. Hover/click reveals specifics.
 */

import React, { useState } from 'react';
import { AlertCircle, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChatReviewIssue {
  issue_class: string;
  severity: 'major' | 'minor' | string;
  excerpt?: string;
  rationale?: string;
}

export interface ChatReviewVerdict {
  passed?: boolean;
  review_status?: 'passed' | 'failed' | 'not_reviewed' | string;
  judge_model?: string;
  issues?: ChatReviewIssue[];
}

interface ChatReviewBadgeProps {
  verdict: ChatReviewVerdict | undefined | null;
  /**
   * Optional. When provided, the badge renders a "Regenerate with
   * feedback" button that calls this handler with the formatted
   * reviewer-feedback string. The parent typically sends that as a
   * new user turn so the model addresses the flagged issues directly.
   */
  onRegenerate?: (feedback: string) => void;
  className?: string;
}

// Plain-English labels for each backend issue_class. Keeps the
// internal code names off the UI surface. Falls back to the raw
// class name if a new class lands the FE hasn't been updated for.
const ISSUE_LABELS: Record<string, string> = {
  tool_result_omission: 'claim without supporting tool call',
  categorical_denial_without_verification:
    'denial of prior firm work without verification',
  unverified_factual_claim: 'factual claim without citation',
  prose_tool_announcement: 'tool-status narration in prose',
};

function labelFor(issueClass: string): string {
  return ISSUE_LABELS[issueClass] ?? issueClass.replace(/_/g, ' ');
}

export const ChatReviewBadge: React.FC<ChatReviewBadgeProps> = ({
  verdict,
  onRegenerate,
  className,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (!verdict) return null;
  if (verdict.review_status !== 'failed') return null;
  const issues = verdict.issues ?? [];
  if (issues.length === 0) return null;

  const majorCount = issues.filter((i) => i.severity === 'major').length;
  const minorCount = issues.length - majorCount;

  // Build the regeneration-feedback string. Names the major issues
  // verbatim so the model has something concrete to fix; minor
  // issues are listed as a follow-up note. Empty when no major
  // issues (regenerate doesn't help on minor-only verdicts).
  const buildFeedback = (): string => {
    const majors = issues.filter((i) => i.severity === 'major');
    if (majors.length === 0) return '';
    const issuesList = majors
      .map((i) => ` * ${labelFor(i.issue_class)}${i.rationale ? `: ${i.rationale}` : ''}`)
      .join('\n');
    return (
      'The previous response was flagged by the platform reviewer. '
      + 'Please regenerate it correcting these specific issues:\n\n'
      + `${issuesList}\n\n`
      + 'For each issue, either: (a) call the right tool to support '
      + 'the claim, (b) add the missing citation marker, or (c) remove '
      + 'the unsupported assertion entirely. Do not narrate tool work '
      + 'in prose — make the tool call.'
    );
  };

  const canRegenerate = Boolean(onRegenerate) && majorCount > 0;

  return (
    <div
      className={cn(
        'mt-2 border border-border bg-muted/30 dark:bg-muted/20 rounded-md overflow-hidden',
        className,
      )}
      data-chat-review="failed"
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-foreground hover:bg-muted/60 transition-colors"
        aria-expanded={expanded}
      >
        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
        <span className="text-[11px] font-normal tracking-[-0.025em] uppercase">
          Reviewer flagged this response
        </span>
        <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
          {majorCount > 0 ? `${majorCount} major` : null}
          {majorCount > 0 && minorCount > 0 ? ' · ' : null}
          {minorCount > 0 ? `${minorCount} minor` : null}
        </span>
        {expanded ? (
          <ChevronUp className="w-3 h-3 ml-auto flex-shrink-0" />
        ) : (
          <ChevronDown className="w-3 h-3 ml-auto flex-shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="px-3 py-2 border-t border-border/60 space-y-2">
          {issues.map((issue, idx) => (
            <div key={idx} className="text-xs font-normal tracking-[-0.025em]">
              <div className="flex items-baseline gap-2">
                <span
                  className={cn(
                    'text-[10px] uppercase tracking-[-0.025em] flex-shrink-0',
                    issue.severity === 'major'
                      ? 'text-foreground'
                      : 'text-muted-foreground/70',
                  )}
                >
                  {issue.severity}
                </span>
                <span className="text-foreground">
                  {labelFor(issue.issue_class)}
                </span>
              </div>
              {issue.rationale && (
                <p className="mt-0.5 ml-12 text-muted-foreground leading-snug">
                  {issue.rationale}
                </p>
              )}
              {issue.excerpt && (
                <p className="mt-0.5 ml-12 text-muted-foreground/70 italic leading-snug">
                  &ldquo;{issue.excerpt}&rdquo;
                </p>
              )}
            </div>
          ))}

          {/* Regenerate CTA. Sends a new user turn with the
              reviewer's feedback as guidance. Only renders when the
              parent provided an onRegenerate handler AND there's at
              least one major issue worth re-running for. */}
          {canRegenerate && (
            <div className="pt-2 mt-2 border-t border-border/60 flex items-center justify-between gap-2">
              <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground">
                Ask the agent to address these flags.
              </span>
              <button
                type="button"
                onClick={() => onRegenerate?.(buildFeedback())}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-normal tracking-[-0.025em] border border-border text-muted-foreground hover:text-foreground hover:bg-accent rounded transition-colors"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                Regenerate with feedback
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
