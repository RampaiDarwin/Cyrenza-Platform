/**
 * Prose — the response body below the working log. Two render
 * branches:
 *   1. Plan-mode planning phase → ``<PlanCard />`` (canonical SSE
 *      signal: ``plan_phase === 'planning'``; legacy fallback:
 *      regex-sniff for "## PROPOSED PLAN" heading on persisted
 *      messages that pre-date the flag).
 *   2. Otherwise → ``<StreamingText />`` with inline citation
 *      markers + click handler.
 *
 * 2026-05-11 — audience-variants render branch removed. The
 * feature was plumbed end-to-end (prompt block, marker parser,
 * tool, persistence, AudienceChip) but had no composer-side UI
 * affordance to populate ``requested_audience_variants``, so it
 * never fired in production. Deleted per CLAUDE.md principle #1
 * ("if it doesn't run, it doesn't exist").
 *
 * Extracted from Session.tsx 2026-05-10 (Tier 2D #7).
 */

import React from 'react';
import { StreamingText } from '@/components/ui/feedback/streaming-text';
import { PlanCard } from '@/components/workspace/PlanCard';
import { hasProposedPlanHeading } from '@/lib/conversation/planMode';
import type { CitationReference, PlanModePhase } from '@/lib/streaming/types';
import type { Message } from '@/stores/chat/types';

export interface ProseProps {
  proseContent: string;
  isLive: boolean;
  isLastMessage: boolean;
  /** Live stream's plan_phase (null on persisted messages — falls
   *  back to msg.metadata.plan_phase). */
  streamingPlanPhase: PlanModePhase | null;
  msg: Message;
  citationMap: Map<string, CitationReference> | undefined;
  onCitationClick: (citation: CitationReference) => void;
}

export const Prose = React.memo(function Prose({
  proseContent,
  isLive,
  isLastMessage,
  streamingPlanPhase,
  msg,
  citationMap,
  onCitationClick,
}: ProseProps) {
  if (!proseContent) return null;

  // v4 May 2026 — PlanCard render is driven by the canonical
  // ``plan_phase`` SSE signal (live: streaming state; persisted:
  // msg.metadata.plan_phase). Regex sniffing of the heading is
  // kept as a fallback for legacy stored messages that pre-date
  // the SSE flag — never as the primary signal, because it failed
  // on capitalization variants, partial chunks, and any drift in
  // the heading text.
  const livePhase = isLive ? streamingPlanPhase : null;
  const persistedPhase = msg.metadata?.plan_phase;
  const phase = livePhase ?? persistedPhase ?? null;
  const shouldShowPlanCard =
    phase === 'planning' ||
    (phase == null && hasProposedPlanHeading(proseContent));

  if (shouldShowPlanCard) {
    return (
      <PlanCard
        markdown={proseContent}
        isStreaming={isLive}
        isActive={isLastMessage}
      />
    );
  }
  return (
    <div className="max-w-[72ch] text-sm md:text-base font-normal tracking-[-0.025em] leading-relaxed text-foreground">
      <StreamingText
        content={proseContent}
        isStreaming={isLive}
        inlineCitations={citationMap}
        onCitationClick={onCitationClick}
      />
    </div>
  );
});
