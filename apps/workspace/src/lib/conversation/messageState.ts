/**
 * Pure resolver for "live streaming state vs. persisted metadata" — the
 * single most bug-prone pattern in `Session.tsx`. Centralises the
 * decision so that:
 *
 *   1. The field list lives in ONE place (no risk of an explicit
 *      re-mapper omitting a field — that bug shipped on 2026-05-09
 *      and silently dropped `display_label` from every chip during
 *      streaming).
 *   2. New fields on `ToolCallState` / `StreamingArtifact` flow
 *      through automatically when added (the resolver passes the
 *      live state verbatim during stream).
 *   3. The same logic can be unit-tested without mounting React.
 *
 * Intentionally a pure function, NOT a hook. Caller passes in the
 * already-selected slices of `streaming.*` so re-renders are
 * controlled by the caller's existing Zustand selector setup. No
 * additional store subscriptions; zero runtime cost.
 */

import type { Message } from '@/stores/chat/types';

// We intentionally use a structural shape for `liveToolCalls` /
// `liveArtifacts` rather than the full ToolCallState / StreamingArtifact
// types. The downstream consumers only read a subset of fields; passing
// the full live shape through is fine — extra fields are ignored.

type PersistedToolCall = NonNullable<Message['metadata']>['tool_calls'] extends (infer T)[] | undefined ? T : never;
type PersistedArtifact = NonNullable<Message['metadata']>['artifacts'] extends (infer T)[] | undefined ? T : never;

export interface MessageStateInputs<TToolCall, TArtifact> {
  msg: Message;
  isCurrentStreamingMsg: boolean;
  liveToolCalls: TToolCall[];
  liveArtifacts: TArtifact[];
}

export interface ResolvedMessageState<TToolCall, TArtifact> {
  /**
   * The canonical tool-call list to render. Live state passes through
   * verbatim during streaming (NO field-stripping re-map — that's
   * how display_label got dropped). Persisted JSON used after the
   * stream completes.
   */
  toolCalls: (TToolCall | PersistedToolCall)[];
  /**
   * Same contract for artifacts.
   */
  artifacts: (TArtifact | PersistedArtifact)[];
  /**
   * Convenience flag — caller often wants this without re-deriving.
   */
  hasLiveStream: boolean;
}

/**
 * Resolve the canonical list of tool calls and artifacts for a single
 * message render. Returns the live streaming state during stream,
 * the persisted metadata after completion. Fields are NEVER stripped
 * during the live path — the live state is passed through whole.
 */
export function resolveMessageState<TToolCall, TArtifact>({
  msg,
  isCurrentStreamingMsg,
  liveToolCalls,
  liveArtifacts,
}: MessageStateInputs<TToolCall, TArtifact>): ResolvedMessageState<TToolCall, TArtifact> {
  const hasLiveStream = isCurrentStreamingMsg && (
    liveToolCalls.length > 0 || liveArtifacts.length > 0
  );

  return {
    toolCalls: isCurrentStreamingMsg && liveToolCalls.length > 0
      ? liveToolCalls
      : (msg.metadata?.tool_calls ?? []),
    artifacts: isCurrentStreamingMsg && liveArtifacts.length > 0
      ? liveArtifacts
      : (msg.metadata?.artifacts ?? []),
    hasLiveStream,
  };
}
