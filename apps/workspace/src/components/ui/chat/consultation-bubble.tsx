import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronRight, Users, AlertTriangle } from 'lucide-react';
import type { ConsultationState } from '@/stores/chat/types';

export interface ConsultationBubbleProps {
  consultation: ConsultationState;
  className?: string;
}

function confidenceBadgeClass(confidence?: number): string {
  if (confidence == null) return 'bg-muted text-muted-foreground';
  if (confidence >= 0.8)
    return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400';
  if (confidence >= 0.5)
    return 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400';
  return 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400';
}

function formatConfidence(confidence?: number): string {
  if (confidence == null) return '—';
  return `${Math.round(confidence * 100)}%`;
}

export const ConsultationBubble: React.FC<ConsultationBubbleProps> = React.memo(
  ({ consultation, className }) => {
    const [expanded, setExpanded] = useState(false);

    const isRunning = consultation.status === 'running';
    const isFailed =
      consultation.status === 'failed' || consultation.status === 'timeout';

    const caveats = consultation.caveats ?? [];

    return (
      <div
        className={cn(
          'my-2 rounded-lg border border-border bg-muted/30 pl-3 pr-3 py-2',
          'ml-4 border-l-2 border-l-foreground/20',
          className,
        )}
      >
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center gap-2 text-left"
        >
          <ChevronRight
            className={cn(
              'w-3.5 h-3.5 text-muted-foreground transition-transform',
              expanded && 'rotate-90',
            )}
          />
          <Users className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs font-medium tracking-tighter text-foreground truncate">
            {consultation.specialist_agent_name}
          </span>

          {isRunning && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tracking-tighter">
              <span className="inline-flex gap-0.5">
                <span className="w-1 h-1 rounded-full bg-muted-foreground animate-pulse" />
                <span className="w-1 h-1 rounded-full bg-muted-foreground animate-pulse [animation-delay:150ms]" />
                <span className="w-1 h-1 rounded-full bg-muted-foreground animate-pulse [animation-delay:300ms]" />
              </span>
              consulting
            </span>
          )}

          {!isRunning && !isFailed && (
            <span
              className={cn(
                'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium tracking-normal',
                confidenceBadgeClass(consultation.confidence),
              )}
            >
              {formatConfidence(consultation.confidence)} confidence
            </span>
          )}

          {!isRunning && caveats.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-muted text-muted-foreground">
              {caveats.length} caveat{caveats.length === 1 ? '' : 's'}
            </span>
          )}

          {isFailed && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400">
              <AlertTriangle className="w-3 h-3" />
              {consultation.status === 'timeout' ? 'Timed out' : 'Failed'}
            </span>
          )}

          {!isRunning && typeof consultation.duration_ms === 'number' && (
            <span className="ml-auto text-xs text-muted-foreground tabular-nums tracking-tighter">
              {(consultation.duration_ms / 1000).toFixed(1)}s
            </span>
          )}
        </button>

        {consultation.sub_question && (
          <div className="mt-1 ml-7 text-xs text-muted-foreground tracking-tighter italic line-clamp-2">
            "{consultation.sub_question}"
          </div>
        )}

        {expanded && (
          <div className="mt-2 ml-7 space-y-2">
            {consultation.answer_summary && (
              <div className="text-xs text-foreground tracking-tighter whitespace-pre-wrap">
                {consultation.answer_summary}
              </div>
            )}

            {!consultation.answer_summary && consultation.streamed_content && (
              <div className="text-xs text-muted-foreground tracking-tighter whitespace-pre-wrap">
                {consultation.streamed_content}
              </div>
            )}

            {isFailed && consultation.error_message && (
              <div className="text-xs text-red-700 dark:text-red-400 tracking-tighter">
                {consultation.error_message}
              </div>
            )}

            {caveats.length > 0 && (
              <div className="space-y-1">
                <div className="text-xs font-medium tracking-tighter text-foreground">
                  Caveats
                </div>
                <ul className="space-y-0.5 text-xs text-muted-foreground tracking-tighter list-disc pl-4">
                  {caveats.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    );
  },
);

ConsultationBubble.displayName = 'ConsultationBubble';
