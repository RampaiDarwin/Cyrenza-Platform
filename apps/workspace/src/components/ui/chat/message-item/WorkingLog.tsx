/**
 * WorkingLog — segments → tool / consultation / reasoning bullets.
 *
 * Extracted from Session.tsx 2026-05-10 (Tier 2D, sibling of
 * Prose / Footer / Artifacts / Presence / RoutingChip / SafetyBanners).
 * Behaviour is byte-for-byte identical to the inline IIFE it replaces:
 *
 *   1. Walk the leading run of working segments (everything before the
 *      first prose segment in `segments`).
 *   2. For each `tool_call` seg → resolve via `displayToolCalls` map,
 *      skip when suppressed by a consultation, skip `create_artifact`
 *      (rendered as an artifact card later), render `<ToolCallCard />`.
 *   3. For each `consultation` seg → render `<ConsultationBubble />`.
 *   4. For each `reasoning` seg → resolve content from live reasoning
 *      blocks or persisted metadata, render `<ThinkingBlock />`.
 *   5. Legacy fallback (no `segments[]` on persisted message): fold
 *      every `displayToolCalls` entry + every `metadata.reasoning`
 *      block into the working log so the layout still holds.
 *
 * Returns null when nothing earned a working bullet — keeps the
 * inline `{workingChildren.length > 0 && ...}` guard implicit.
 *
 * The bare working-log chrome (collapsible header + body wrapper) lives
 * at `@/components/ui/chat/working-log` under the same name; we alias
 * it to `WorkingLogShell` here so this file can export the canonical
 * subcomponent name (`WorkingLog`) matching its message-item siblings.
 */

import React, { useMemo } from 'react';
import { ToolCallCard } from '@/components/ui/chat/tool-call-card';
import { ConsultationBubble } from '@/components/ui/chat/consultation-bubble';
import { ThinkingBlock } from '@/components/ui/chat/thinking-block';
import { WorkingLog as WorkingLogShell } from '@/components/ui/chat/working-log';
import type {
  ConsultationState,
  MessageSegment,
  ReasoningState,
  ToolCallState,
} from '@/stores/chat/types';

/** Same Pick shape `<ToolCallCard />` accepts — keeps the prop surface narrow. */
export type WorkingLogToolCall = Pick<
  ToolCallState,
  | 'tool_id'
  | 'tool_name'
  | 'status'
  | 'display_label'
  | 'description'
  | 'duration_ms'
  | 'error'
  | 'progress'
  | 'stagedProgress'
  | 'input'
  | 'output'
  | 'full_size_bytes'
> & {
  /** Optional, used by the consultation-suppression set on the legacy fallback path. */
  reasoning?: string;
};

export interface WorkingLogProps {
  /** Live (`isCurrentStreamingMsg && isStreaming`) governs spinner state on the wrapper. */
  isLive: boolean;
  /** The full ordered segment list — empty triggers legacy fallback. */
  segments: MessageSegment[];
  /** The leading run of segments before the first prose chunk. */
  workingSegs: MessageSegment[];
  /** Tool calls available to the message — used by both the segmented path and the legacy fallback. */
  displayToolCalls: WorkingLogToolCall[];
  /** Consultations the agent fired in this turn (live or persisted). */
  consultations: ConsultationState[];
  /** Live reasoning state (per-block content + streaming flag). Empty when not live. */
  reasoningState: ReasoningState;
  /** Persisted reasoning shape — single string (legacy) OR per-block map. */
  persistedReasoning?: string | Record<string, string>;
  /** Conversation + message id forwarded to `<ToolCallCard />` for "Show full" fetch. */
  toolConversationId?: string;
  toolMessageId?: string;
}

export const WorkingLog: React.FC<WorkingLogProps> = React.memo(
  ({
    isLive,
    segments,
    workingSegs,
    displayToolCalls,
    consultations,
    reasoningState,
    persistedReasoning,
    toolConversationId,
    toolMessageId,
  }) => {
    // Consultation map — used to suppress raw tool bullets that have been
    // "swallowed" by a specialist consultation.
    const { consultationMap, suppressedToolIds } = useMemo(() => {
      const cMap = new Map(consultations.map((c) => [c.consultation_id, c]));
      const sIds = new Set(
        consultations
          .map((c) => c.parent_tool_use_id)
          .filter((id): id is string => typeof id === 'string' && id.length > 0),
      );
      return { consultationMap: cMap, suppressedToolIds: sIds };
    }, [consultations]);

    const toolCallMap = useMemo(
      () => new Map(displayToolCalls.map((tc) => [tc.tool_id, tc])),
      [displayToolCalls],
    );

    // Build working-log children from segments.
    const { children, toolCount } = useMemo(() => {
      const out: React.ReactNode[] = [];
      let count = 0;

      for (const seg of workingSegs) {
        if (seg.type === 'tool_call') {
          if (suppressedToolIds.has(seg.tool_id)) continue;
          const tool = toolCallMap.get(seg.tool_id);
          if (!tool) continue;
          if ((tool.tool_name || '').toLowerCase() === 'create_artifact') continue;
          count += 1;
          out.push(
            <ToolCallCard
              key={`tool-${seg.tool_id}`}
              tool={tool}
              conversationId={toolConversationId}
              messageId={toolMessageId}
            />,
          );
        } else if (seg.type === 'consultation') {
          const consultation = consultationMap.get(seg.consultation_id);
          if (!consultation) continue;
          out.push(
            <ConsultationBubble
              key={`consultation-${seg.consultation_id}`}
              consultation={consultation}
            />,
          );
        } else if (seg.type === 'reasoning') {
          const liveBlock = reasoningState?.blocks?.get(seg.reasoning_id);
          const fromPersisted =
            typeof persistedReasoning === 'object' && persistedReasoning !== null
              ? persistedReasoning[seg.reasoning_id] || ''
              : typeof persistedReasoning === 'string'
                ? persistedReasoning
                : '';
          const content = isLive ? (liveBlock?.content ?? '') : fromPersisted;
          const streaming = isLive ? !!liveBlock?.isStreaming : false;
          if (!content && !streaming) continue;
          out.push(
            <ThinkingBlock
              key={`reasoning-${seg.reasoning_id}`}
              content={content}
              isStreaming={streaming}
            />,
          );
        }
      }

      // Legacy fallback: persisted message with NO segments[] but with
      // tool_calls or reasoning in metadata. Fold both into the working
      // log so the layout still holds.
      if (segments.length === 0) {
        if (persistedReasoning) {
          if (typeof persistedReasoning === 'object' && persistedReasoning !== null) {
            Object.entries(persistedReasoning).forEach(([id, c]) => {
              if (c) {
                out.push(
                  <ThinkingBlock
                    key={`fallback-reasoning-${id}`}
                    content={c}
                    isStreaming={false}
                  />,
                );
              }
            });
          } else if (typeof persistedReasoning === 'string' && persistedReasoning) {
            out.push(
              <ThinkingBlock
                key="fallback-reasoning"
                content={persistedReasoning}
                isStreaming={false}
              />,
            );
          }
        }
        for (const tool of displayToolCalls) {
          if ((tool.tool_name || '').toLowerCase() === 'create_artifact') continue;
          if (tool.tool_id && suppressedToolIds.has(tool.tool_id)) continue;
          count += 1;
          out.push(
            <ToolCallCard
              key={`tool-${tool.tool_id || count}`}
              tool={tool}
              conversationId={toolConversationId}
              messageId={toolMessageId}
            />,
          );
        }
      }

      return { children: out, toolCount: count };
    }, [
      workingSegs,
      segments.length,
      displayToolCalls,
      reasoningState,
      persistedReasoning,
      isLive,
      toolCallMap,
      consultationMap,
      suppressedToolIds,
      toolConversationId,
      toolMessageId,
    ]);

    if (children.length === 0) return null;
    return (
      <WorkingLogShell isStreaming={isLive} toolCount={toolCount}>
        {children}
      </WorkingLogShell>
    );
  },
);

WorkingLog.displayName = 'MessageItem.WorkingLog';

export default WorkingLog;
