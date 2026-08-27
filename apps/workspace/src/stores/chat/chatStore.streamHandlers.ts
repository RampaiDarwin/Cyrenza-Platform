/**
 * Stream handlers slice — extracted from chatStore.ts 2026-05-10 (Tier 2C,
 * slice #4 — the largest at ~800 LOC).
 *
 * Returns 26 of the 27 SSE handler callbacks for `streamChat()`. The lone
 * exception is `onError`, which stays inline in `sendMessage` because it
 * (a) reassigns the module-private `_rateLimitTimerId` mutable closure and
 * (b) self-references the `streamOptions` object for the Last-Event-ID
 * resume path. Both are awkward enough to thread through a factory that
 * keeping `onError` inline is the lower-risk shape; everything else has
 * a clean `set/get/deps` contract.
 *
 * The pre-requisite refactor (lifting the three closure-mutable vars —
 * `serverMessageId`, `conversationMigrated`, `resumeAttempted` — onto
 * `streaming` state) was already done in Option C 2026-05-10, so the
 * handlers here read/write all stream-lifecycle state via `get()`/`set()`.
 *
 * Closure-captured deps (immutable for the stream's lifetime) come in via
 * `deps`: the four sendMessage locals (conversationId, assistantMessageId,
 * isTempConversation, request) plus the module-private helpers
 * (emitOpenDocPanel, setActiveConnection, setActiveStreamBreadcrumb,
 * streamingBatcher.flushSync, tokenBudgetWarned set, humanizePiiTypes).
 */

import type { StoreApi } from 'zustand';
import { eventBus } from '@/lib/eventBus';
import { chatApi } from '@/lib/api';
import { isSilentError } from '@/lib/api/errors';
import { getActiveWorkspaceId } from '@/lib/workspace-context';
import {
  snippetFromMessage,
  stripMarkdownForTitle,
} from '@/lib/conversation/title';
import { notify } from '@/lib/notify';
import type { SSEClientOptions } from '@/lib/streaming/sse';
import type {
  ChatStore,
  SendMessageRequest,
  ConsultationState,
} from './types';

type ChatSet = StoreApi<ChatStore>['setState'];
type ChatGet = StoreApi<ChatStore>['getState'];

interface StreamConnection {
  abort: () => void;
}

interface ActiveStreamBreadcrumb {
  stream_id: string;
  conversation_id: string;
  message_id: string;
  workspace_id: string;
  started_at: string;
  user_message: string;
}

export interface StreamHandlerDeps {
  // ── closure refs from sendMessage (immutable per stream) ────────────────
  conversationId: string;
  assistantMessageId: string;
  isTempConversation: boolean;
  request: SendMessageRequest;
  // ── module-private helpers (passed in to keep them encapsulated) ────────
  emitOpenDocPanel: (args: {
    artifact_id: string;
    type: string;
    title: string;
    content: string;
    format: string;
  }) => void;
  setActiveConnection: (
    c: StreamConnection | null,
    options?: { clearBreadcrumb?: boolean },
  ) => void;
  setActiveStreamBreadcrumb: (b: ActiveStreamBreadcrumb) => void;
  /** `streamingBatcher.flushSync` — inline batcher's force-drain entry. */
  flushBatcher: () => void;
  /** Module-scoped Set of conversation_ids that have already shown the
   *  context-fill warning toast. Mutated in place. */
  tokenBudgetWarned: Set<string>;
  /** Helper that humanises PII type codes for the safety warning toast. */
  humanizePiiTypes: (types: string[]) => string;
}

/** All handler keys in `SSEClientOptions` minus `onError` (kept inline). */
export type ExtractedStreamHandlers = Omit<
  Pick<
    SSEClientOptions,
    | 'onAgentRouted'
    | 'onRoutingAmbiguous'
    | 'onMessageStart'
    | 'onBlockStart'
    | 'onBlockDelta'
    | 'onBlockStop'
    | 'onMessageDelta'
    | 'onMessageStop'
    | 'onPing'
    | 'onConversationTitle'
    | 'onSafetyWarning'
    | 'onToolResult'
    | 'onToolExecuting'
    | 'onToolProgress'
    | 'onExecutionPlan'
    | 'onPhaseStart'
    | 'onPhaseComplete'
    | 'onTokenBudgetWarning'
    | 'onProviderSwitch'
    | 'onApprovalRequested'
    | 'onApprovalResumed'
    | 'onChoice'
    | 'onChatReviewVerdict'
    | 'onConsultationStart'
    | 'onConsultationDelta'
    | 'onConsultationStop'
    | 'onStall'
    | 'onLastEventId'
  >,
  never
>;

export function createStreamHandlers(
  set: ChatSet,
  get: ChatGet,
  deps: StreamHandlerDeps,
): ExtractedStreamHandlers {
  const {
    conversationId,
    assistantMessageId,
    isTempConversation,
    request,
    emitOpenDocPanel,
    setActiveConnection,
    setActiveStreamBreadcrumb,
    flushBatcher,
    tokenBudgetWarned,
    humanizePiiTypes,
  } = deps;

  return {
    // === agent_routed ===
    onAgentRouted: (event) => {
      // v4 late-April 2026 adds confidence_tier, routing_version, and
      // candidates to the routing payload. All three are optional.
      const routing = event.routing as typeof event.routing & {
        confidence_tier?: 'high' | 'medium' | 'low';
        routing_version?: string;
        candidates?: Array<{ agent_id: string; agent_name: string; confidence: number }>;
      };
      set((state) => ({
        streaming: {
          ...state.streaming,
          agentRouting: {
            agent_id: event.agent_id,
            agent_name: event.agent_name,
            industry: event.industry,
            confidence: routing.confidence,
            source: routing.source,
            reason: routing.reason,
            confidence_tier: routing.confidence_tier,
            routing_version: routing.routing_version,
            candidates: routing.candidates,
          },
          // routing_ambiguous fires BEFORE agent_routed only when the user
          // has already picked. If we end up receiving agent_routed first
          // the picker should close.
          routingAmbiguous: null,
        },
      }));
    },

    // 2026-05-11 — onRoutingAmbiguous handler removed.
    // The BE still emits routing_ambiguous as admin telemetry (low-
    // confidence routing rate dashboard), but the FE never rendered
    // anything from it — the founder's "users never pick agents"
    // rule replaced any user-facing disambiguation prompt with a
    // deterministic router fallback. The handler stored a value
    // nothing consumed, which created confusion about whether the
    // feature was alive. See cyrenza/pipeline/stream.py:1252.

    // === message_start ===
    onMessageStart: (event) => {
      const msg = event.message || {};
      if (msg.id) {
        set((state) => ({
          streaming: { ...state.streaming, serverMessageId: msg.id },
        }));
      }

      // Start the stream with stream_id
      get().startStream(event.stream_id);

      // Handle conversation_id from message_start (backend sends it here).
      // Add to sidebar immediately with a temporary title (truncated user
      // message). The real title arrives later via conversation_title event.
      const realConvId = msg.conversation_id;
      if (realConvId && isTempConversation && !get().streaming.conversationMigrated && realConvId !== conversationId) {
        set((state) => ({
          streaming: { ...state.streaming, conversationMigrated: true },
        }));
        const { conversations, messagesByConversation } = get();
        const tempMessages = messagesByConversation.get(conversationId) || [];
        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.delete(conversationId);
        newMessagesByConversation.set(realConvId, tempMessages.map((m) => ({ ...m, conversation_id: realConvId })));

        const tempTitle = get().streaming.pendingTitle?.title
          || conversations.get(conversationId)?.title
          || snippetFromMessage(request.content)
          || '';

        const newConversations = new Map(conversations);
        const tempConv = newConversations.get(conversationId);
        newConversations.delete(conversationId);
        newConversations.set(realConvId, {
          ...(tempConv || { messages: [], created_at: new Date().toISOString(), updated_at: new Date().toISOString(), is_pinned: false }),
          id: realConvId,
          title: tempTitle,
          agent_id: request.agent_id,
        });

        set({
          conversations: newConversations,
          messagesByConversation: newMessagesByConversation,
          currentConversationId: realConvId,
        });
      }

      // Persist a breadcrumb to localStorage so we can recover this turn on
      // cold boot (page refresh / mobile background / crash) by reconciling
      // against the backend's incremental snapshot.
      const breadcrumbConvId = (realConvId && isTempConversation) ? realConvId : conversationId;
      setActiveStreamBreadcrumb({
        stream_id: event.stream_id,
        conversation_id: breadcrumbConvId,
        message_id: get().streaming.serverMessageId || assistantMessageId,
        workspace_id: getActiveWorkspaceId() || '',
        started_at: new Date().toISOString(),
        user_message: request.content,
      });

      // Plan mode / plan phase land on every message_start; default them off
      // when the backend hasn't shipped the field yet.
      if (
        msg.model ||
        msg.thinking_enabled != null ||
        msg.plan_mode != null ||
        msg.plan_phase != null
      ) {
        set((state) => ({
          streaming: {
            ...state.streaming,
            ...(msg.model && { modelId: msg.model }),
            ...(msg.thinking_enabled != null && { thinkingEnabled: msg.thinking_enabled }),
            ...(msg.plan_mode != null && { planMode: msg.plan_mode }),
            ...(msg.plan_phase != null && { planPhase: msg.plan_phase }),
          },
        }));
      }
      if (msg.agent_id || msg.agent_name) {
        get().setAgentInfo({
          agent_id: msg.agent_id,
          agent_name: msg.agent_name,
          industry: msg.industry,
        });
      }
    },

    // === content_block_start ===
    onBlockStart: (event) => {
      const block = event.content_block;

      // Track active block by index — use functional updater to avoid
      // overwriting concurrent state changes from the rAF batcher.
      //
      // Artifact content blocks are retained for replaying historical streams.
      // New document results arrive as the bounded artifact projection on the
      // professional_production tool result.
      set((state) => {
        const activeBlocks = new Map(state.streaming.activeBlocks);
        activeBlocks.set(event.index, {
          index: event.index,
          type: block.type,
          // Use index-suffixed tool_id to avoid dedup issues when backend
          // reuses the same id for multiple tool calls (e.g. "vault_search")
          ...(block.type === 'tool_use' && { tool_id: `${block.id}_${event.index}`, tool_name: block.name }),
        });
        return { streaming: { ...state.streaming, activeBlocks } };
      });

      // Initialize block-specific state
      if (block.type === 'thinking') {
        const reasoningId = `reasoning-${event.index}`;
        set((state) => {
          const { reasoning } = state.streaming;
          const newBlocks = new Map(reasoning.blocks);
          newBlocks.set(reasoningId, { content: '', isStreaming: true });
          return {
            streaming: {
              ...state.streaming,
              reasoning: {
                ...reasoning,
                isStreaming: true,
                isExpanded: true,
                blocks: newBlocks,
                activeBlockId: reasoningId,
              },
              segments: [...state.streaming.segments, { type: 'reasoning' as const, reasoning_id: reasoningId }],
            },
          };
        });
      } else if (block.type === 'text') {
        // If there's already content from a previous text block, start a new
        // content segment with a paragraph break so blocks render separately
        set((state) => {
          const { streamedContent, segments } = state.streaming;
          if (streamedContent.length > 0) {
            const newSegments = [...segments, { type: 'content' as const, content: '' }];
            return {
              streaming: {
                ...state.streaming,
                streamedContent: streamedContent + '\n\n',
                segments: newSegments,
              },
            };
          }
          return {};
        });
      } else if (block.type === 'tool_use') {
        const uniqueToolId = `${block.id}_${event.index}`;

        // create_artifact tool calls are treated as artifacts, not regular
        // tool cards
        if (block.name === 'create_artifact' && block.input) {
          const input = block.input as Record<string, string>;
          const artifactId = block.id || `art_${event.index}`;
          const artifactContent = input.content || '';
          get().startArtifactStream(
            artifactId,
            input.artifact_type || 'document',
            input.title || block.description || 'Document',
            input.format || 'markdown',
          );
          // Set content directly on the artifact (bypass batcher to avoid race)
          if (artifactContent) {
            set((state) => ({
              streaming: {
                ...state.streaming,
                artifacts: state.streaming.artifacts.map((a) =>
                  a.artifact_id === artifactId ? { ...a, content: artifactContent } : a,
                ),
              },
            }));
          }
          // Open DocPanel with content so user sees it immediately
          const artifactForPanel = {
            artifact_id: artifactId,
            type: input.artifact_type || 'document',
            title: input.title || block.description || 'Document',
            content: artifactContent,
            format: input.format || 'markdown',
            isStreaming: true,
          };
          emitOpenDocPanel(artifactForPanel);
          eventBus.emit('chat:artifact_content', { content: artifactContent });
        } else {
          get().startToolCall(
            uniqueToolId,
            block.name,
            block.description,
            block.display_label,
          );
        }
      }
      // 2026-05-10 — `content_block_start type=artifact` deprecated; we no
      // longer consume it.
    },

    // === content_block_delta ===
    onBlockDelta: (event) => {
      const delta = event.delta;
      // const block = get().streaming.activeBlocks.get(event.index);

      if (delta.type === 'text_delta') {
        // text_delta ALWAYS goes to chat — never to artifact panel
        get().appendStreamChunk(delta.text);
      } else if (delta.type === 'thinking_delta') {
        get().appendReasoningChunk(delta.thinking);
      } else if (delta.type === 'input_json_delta') {
        // Tool input JSON — accumulated but not rendered
      } else if (delta.type === 'citation_delta') {
        // v4 May 2026 — enriched citation lands mid-stream, typically one
        // beat before the matching superscript renders. Upsert by
        // `${kind}:${ordinal}` so a duplicate at message_delta time is
        // idempotent. The renderer derives its lookup key (`[^N]` /
        // `[^WN]` / `[^FN]`) from kind+ordinal — see
        // lib/conversation/enrichedCitations.ts. Bypassing the rAF
        // batcher is fine: these arrive at most a few times per turn,
        // not per token.
        const incoming = delta.citation;
        set((state) => {
          const key = `${incoming.kind}:${incoming.ordinal}`;
          const idx = state.streaming.enrichedCitations.findIndex(
            (c) => `${c.kind}:${c.ordinal}` === key,
          );
          const next = idx >= 0
            ? state.streaming.enrichedCitations.map((c, i) =>
                i === idx ? { ...c, ...incoming } : c,
              )
            : [...state.streaming.enrichedCitations, incoming];
          return { streaming: { ...state.streaming, enrichedCitations: next } };
        });
      }
      // 2026-05-10 — removed the `artifact_content_delta` branch (BE never
      // emitted it; deprecated path).
    },

    // === content_block_stop ===
    onBlockStop: (event) => {
      const block = get().streaming.activeBlocks.get(event.index);
      if (!block) return;

      if (block.type === 'thinking') {
        // Flush batcher so any pending thinking_delta chunks are committed
        flushBatcher();
        // Mark the active block as done
        const { reasoning } = get().streaming;
        if (reasoning.activeBlockId) {
          const newBlocks = new Map(reasoning.blocks);
          const active = newBlocks.get(reasoning.activeBlockId);
          if (active) {
            newBlocks.set(reasoning.activeBlockId, { ...active, isStreaming: false });
          }
          set((state) => ({
            streaming: {
              ...state.streaming,
              reasoning: { ...state.streaming.reasoning, blocks: newBlocks, activeBlockId: null },
            },
          }));
        }
        // Pass only this block's content — NOT the cumulative reasoning.content
        // which concatenates ALL thinking from ALL rounds. Using the global
        // content caused every thinking disclosure to show the full history.
        const completedBlock = get().streaming.reasoning.blocks.get(
          get().streaming.reasoning.activeBlockId ?? '',
        );
        get().completeReasoning(completedBlock?.content || '');
      } else if (block.type === 'tool_use' && block.tool_id) {
        // create_artifact tools are tracked as artifacts, not tool calls
        if (block.tool_name === 'create_artifact') {
          flushBatcher();
          const tempArtifactId = block.tool_id.replace(/_\d+$/, '');
          const realArtifactId = (event.metadata.artifact_id as string) || tempArtifactId;
          const downloadUrl = (event.metadata.download_url as string) || '';
          const sizeBytes = (event.metadata.size_bytes as number) || 0;
          const title = (event.metadata.title as string) || undefined;
          const format = (event.metadata.format as string) || undefined;

          // Update artifact with real ID + download metadata
          set((state) => ({
            streaming: {
              ...state.streaming,
              artifacts: state.streaming.artifacts.map((a) =>
                a.artifact_id === tempArtifactId
                  ? {
                      ...a,
                      artifact_id: realArtifactId,
                      download_url: downloadUrl,
                      size_bytes: sizeBytes,
                      isStreaming: false,
                      ...(title ? { title } : {}),
                      ...(format ? { format } : {}),
                    }
                  : a,
              ),
            },
          }));
        } else {
          // v4 May 2026 — content_block_stop for tool_use now fires AFTER
          // tool_result, with the canonical success + execution_time_ms
          // metadata. Older event shapes that used `duration_ms` /
          // `result_preview` / `error` keys are checked as fallbacks for
          // any in-flight legacy stream.
          const success = (event.metadata.success as boolean) ?? true;
          const error = event.metadata.error as string | undefined;
          const durationMs =
            (event.metadata.execution_time_ms as number | undefined) ??
            (event.metadata.duration_ms as number | undefined);
          const resultPreview = event.metadata.result_preview as string | undefined;
          get().endToolCall(block.tool_id, success, resultPreview, error || undefined, durationMs);
        }
      }
      // 2026-05-10 — `content_block_stop type=artifact` deprecated.

      // Remove from active blocks
      set((state) => {
        const activeBlocks = new Map(state.streaming.activeBlocks);
        activeBlocks.delete(event.index);
        return { streaming: { ...state.streaming, activeBlocks } };
      });
    },

    // === message_delta ===
    onMessageDelta: (event) => {
      // Store stop reason + token usage + citations + plan-mode checkpoint
      // signal. The checkpoint flag is canonical — never infer it from
      // text-content detection alone.
      //
      // 2026-05-11 — `model_used` + `provider_used` on message_delta
      // override the modelId set at message_start. Backend emits the
      // configured primary on message_start (before any provider call)
      // and the ACTUAL post-fallback model on message_delta. Without
      // this binding, a GPT-5.4 fallback response renders as
      // claude-opus-4-6 in the UI — exactly the stale-label bug.
      const evt = event as typeof event & {
        model_used?: string;
        provider_used?: string;
        context_manifest?: import('@/stores/chat/types').ContextManifest;
      };

      // v4 May 2026 — `message_delta.citations` is now a mixed array. New
      // turns ship `EnrichedCitation` (kind+ordinal+filename+preview);
      // legacy turns and any in-flight stored history still ship the old
      // `Citation` (citation_id/source_index/paragraph). Split by shape so
      // the legacy `streaming.citations` field keeps its old contract and
      // the enriched list is reconciled (upsert by ${kind}:${ordinal}).
      const incoming = event.delta.citations ?? [];
      type EnrichedShape = import('@/lib/streaming/types').EnrichedCitation;
      const isEnriched = (c: unknown): c is EnrichedShape =>
        !!c && typeof c === 'object'
        && 'kind' in (c as Record<string, unknown>)
        && 'ordinal' in (c as Record<string, unknown>);
      const enrichedIn = incoming.filter(isEnriched) as EnrichedShape[];
      const legacyIn = incoming.filter((c) => !isEnriched(c)) as import('@/lib/streaming/types').Citation[];

      set((state) => {
        // Upsert enriched citations by stable kind+ordinal key. The final
        // delta is authoritative for any marker the mid-stream citation_delta
        // events missed, and is also where `orphan: true` lands for unresolved
        // markers.
        let mergedEnriched = state.streaming.enrichedCitations;
        if (enrichedIn.length > 0) {
          const byKey = new Map<string, EnrichedShape>(
            mergedEnriched.map((c) => [`${c.kind}:${c.ordinal}`, c]),
          );
          for (const c of enrichedIn) {
            const key = `${c.kind}:${c.ordinal}`;
            byKey.set(key, { ...(byKey.get(key) ?? {} as EnrichedShape), ...c });
          }
          mergedEnriched = Array.from(byKey.values());
        }

        return {
          streaming: {
            ...state.streaming,
            stopReason: event.delta.stop_reason,
            tokenBreakdown: event.usage ? {
              input_tokens: event.usage.input_tokens,
              output_tokens: event.usage.output_tokens,
              reasoning_tokens: (event.usage as { reasoning_tokens?: number }).reasoning_tokens,
              total_tokens: (event.usage as { total_tokens?: number }).total_tokens,
            } : state.streaming.tokenBreakdown,
            // Legacy citations only land in `streaming.citations` so the old
            // metadata-persisted shape stays untouched on legacy turns.
            citations: legacyIn.length > 0 ? legacyIn : state.streaming.citations,
            enrichedCitations: mergedEnriched,
            awaitingCheckpointConfirmation:
              event.awaiting_checkpoint_confirmation === true,
            // Override stale modelId with the actual served model
            ...(evt.model_used ? { modelId: evt.model_used } : {}),
            ...(evt.provider_used ? { providerUsed: evt.provider_used } : {}),
            // Capture auxiliary context so finalizeStream can persist it.
            ...(evt.context_manifest ? { contextManifest: evt.context_manifest } : {}),
          },
        };
      });

      if (event.delta.stop_reason === 'error') {
        console.warn('[ChatStore] Stream ended with error — content may be partial');
      } else if (event.delta.stop_reason === 'max_tokens') {
        console.warn('[ChatStore] Response truncated — LLM hit max token limit');
      }
    },

    // === message_stop ===
    onMessageStop: () => {
      // Force-flush any pending content/reasoning/artifact chunks that are
      // sitting in the rAF batcher. When all events arrive in a burst
      // (common after tool calls), message_stop fires synchronously before
      // the rAF has a chance to flush — losing the text content.
      flushBatcher();

      const finalContent = get().streaming.streamedContent;
      get().finalizeStream(get().streaming.serverMessageId || assistantMessageId, finalContent);

      // Clean up connection reference
      setActiveConnection(null, { clearBreadcrumb: true });

      // Title fallback — if conversation_title SSE event was missed
      // (reconnect, race condition), fetch title from the REST endpoint.
      const convId = get().currentConversationId;
      if (convId) {
        const conv = get().conversations.get(convId);
        if (conv && !conv.title) {
          chatApi.getConversation(convId, 1, 0).then((res) => {
            if (res.conversation.title) {
              get().setConversationTitleFromStream(convId, res.conversation.title);
            }
          }).catch((err) => {
            // Non-critical — title will resolve on next navigation.
            if (!isSilentError(err)) {
              console.warn('[ChatStore] Title fallback fetch failed:', (err as Error).message);
            }
          });
        }
      }
    },

    // === ping ===
    onPing: (event) => {
      get().setPing(event.sequence);
    },

    // === conversation_title (gateway event) ===
    onConversationTitle: (event) => {
      const realConversationId = event.conversation_id;
      if (!realConversationId) return;

      // If onMessageStart already migrated the conversation, just set the
      // title. Check if the real conversation already exists (migration done).
      const { conversations, currentConversationId: currentId } = get();
      const alreadyMigrated = conversations.has(realConversationId) || currentId === realConversationId;

      if (isTempConversation && !alreadyMigrated && !get().streaming.conversationMigrated && realConversationId !== conversationId) {
        set((state) => ({
          streaming: { ...state.streaming, conversationMigrated: true },
        }));
        // First migration — move messages from temp to real conversation ID
        const { messagesByConversation } = get();
        const tempMessages = messagesByConversation.get(conversationId) || [];
        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.delete(conversationId);
        newMessagesByConversation.set(realConversationId, tempMessages.map((m) => ({ ...m, conversation_id: realConversationId })));

        const newConversations = new Map(conversations);
        const tempConv = newConversations.get(conversationId);
        newConversations.delete(conversationId);
        newConversations.set(realConversationId, {
          ...(tempConv || { messages: [], created_at: new Date().toISOString(), updated_at: new Date().toISOString(), is_pinned: false }),
          id: realConversationId,
          // Strip markdown — backend auto-title generators sometimes emit
          // H1/bold syntax (e.g. "# HR Manager Candidate Analysis").
          title: stripMarkdownForTitle(event.title || ''),
          agent_id: request.agent_id,
        });

        set({
          conversations: newConversations,
          messagesByConversation: newMessagesByConversation,
          currentConversationId: realConversationId,
        });
      } else if (event.title) {
        // Already migrated or not a temp conversation — just set the title
        get().setConversationTitleFromStream(realConversationId, event.title);
      }
    },

    // === safety_warning ===
    onSafetyWarning: (event) => {
      for (const w of event.warnings) {
        // v4 April 2026 — Phase 1 quality gate failure. Map the new
        // `synthesis_quality_failed` code to a human-readable hint rather
        // than the generic "Content safety warning" fallback.
        // v4 Tranche 6 — `artifact_generation_failed` is emitted when the
        // backend integrity gate catches an incomplete artifact.
        let message: string;
        if (w.message) {
          message = w.message;
        } else if (w.type === 'pii_in_output' && w.pii_types?.length) {
          message = `This response may contain sensitive information: ${humanizePiiTypes(w.pii_types)}`;
        } else if (w.type === 'synthesis_quality_failed') {
          message = "Artifact quality couldn't be assured — document not attached. Ask the agent to try again.";
        } else if (w.type === 'artifact_generation_failed') {
          message = 'Artifact generation failed — the system caught an incomplete result. The agent will retry on the next message.';
        } else {
          message = 'Content safety warning';
        }
        get().addSafetyWarning({
          type: w.type,
          message,
          severity: w.severity || 'warning',
          pii_types: w.pii_types,
        });
      }
    },

    // === tool_result — full input/output from tool execution ===
    onToolResult: (event) => {
      if (event.presentation) {
        const presentation = {
          ...event.presentation,
          presentation_id: event.presentation.presentation_id || event.tool_use_id,
        };
        set((state) => ({
          streaming: {
            ...state.streaming,
            presentations: [
              ...state.streaming.presentations.filter(
                (item) => item.presentation_id !== presentation.presentation_id,
              ),
              presentation,
            ],
          },
        }));
      }

      // tool_use_id from backend matches the block.id from content_block_start.
      // Store uses `${block.id}_${index}` as unique ID — find by prefix match.
      const toolCalls = get().streaming.toolCalls;
      const match = toolCalls.find((tc) => tc.tool_id.startsWith(event.tool_use_id));
      if (match) {
        get().updateToolCall(match.tool_id, {
          input: event.input,
          output: event.output,
          error: event.is_error ? (event.output || 'Tool execution failed') : undefined,
          duration_ms: event.execution_time_ms,
          status: event.is_error ? 'failed' : 'completed',
          full_size_bytes: event.full_size_bytes,
          presentation: event.presentation,
          ...(event.display_label && { display_label: event.display_label }),
        });
      }

      // professional_production is the only model-facing document capability.
      // The backend sends this bounded projection instead of exposing the
      // internal renderer or raw tool output to the client.
      if (event.artifact && !event.is_error) {
        const produced = event.artifact;
        const existing = get().streaming.artifacts.some(
          (artifact) => artifact.artifact_id === produced.artifact_id,
        );
        if (existing) {
          get().completeArtifact(
            produced.artifact_id,
            produced.download_url,
            produced.size_bytes,
            produced.format,
          );
          get().updateArtifactMetadata(produced.artifact_id, {
            synthesis: produced.synthesis,
            download_url: produced.download_url,
            size_bytes: produced.size_bytes,
            material_state: produced.material_state,
          });
        } else {
          get().addArtifact({
            artifact_id: produced.artifact_id,
            type: produced.artifact_type || 'document',
            title: produced.title,
            content: '',
            format: produced.format,
            isStreaming: false,
            download_url: produced.download_url,
            size_bytes: produced.size_bytes,
            material_state: produced.material_state,
            synthesis: produced.synthesis,
          });
        }
      }

      // Legacy persisted streams may still contain direct create_artifact
      // results. Keep history replay compatible without re-exposing that tool
      // to the current assistant registry.
      if (event.tool_name === 'create_artifact' && !event.is_error && event.output) {
        try {
          const parsed = JSON.parse(event.output) as {
            artifact_id?: string;
            synthesis?: import('@/lib/api/types').ArtifactSynthesis;
            download_url?: string;
            size_bytes?: number;
          };
          if (parsed.artifact_id && parsed.synthesis) {
            get().updateArtifactMetadata(parsed.artifact_id, {
              synthesis: parsed.synthesis,
              download_url: parsed.download_url,
              size_bytes: parsed.size_bytes,
            });
          }
        } catch {
          // Output may be truncated; in that case we silently skip.
        }
      }
    },

    // === tool_executing — marks actual execution start ===
    onToolExecuting: (event) => {
      get().markToolExecuting(event.tool_use_id);
      if (event.display_label || event.input) {
        const toolCalls = get().streaming.toolCalls;
        const match = toolCalls.find((tc) => tc.tool_id.startsWith(event.tool_use_id));
        if (match) {
          get().updateToolCall(match.tool_id, {
            ...(event.display_label && { display_label: event.display_label }),
            ...(event.input && { input: event.input }),
          });
        }
      }

      // v4 May 2026 — `create_artifact` artifact stream init moved here from
      // the deprecated `content_block_start type=artifact` path.
      if (event.tool_name === 'create_artifact' && event.input) {
        const input = event.input as Record<string, unknown>;
        const tempId = `${event.tool_use_id}`;
        const alreadyTracked = get().streaming.artifacts.some(
          (a) => a.artifact_id === tempId,
        );
        if (!alreadyTracked) {
          get().startArtifactStream(
            tempId,
            (input.artifact_type as string) || 'document',
            (input.title as string) || 'Document',
            (input.format as string) || 'markdown',
          );
        }
      }
    },

    // === tool_progress — generic staged progress ===
    onToolProgress: (event) => {
      get().setToolProgress(event.tool_use_id, {
        phase: event.phase,
        percent: event.percent,
        message: event.message,
      });
    },

    // === Orchestration events ===
    onExecutionPlan: (event) => {
      get().setOrchestrationPlan(event.plan.phases, event.plan.complexity_score, event.plan.summary);
    },

    onPhaseStart: (event) => {
      get().updatePhaseStatus(event.phase_id, 'running');
    },

    onPhaseComplete: (event) => {
      get().updatePhaseStatus(
        event.phase_id,
        event.success ? 'complete' : 'failed',
        event.duration_ms,
        event.summary,
      );
    },

    // === Informational events ===
    onTokenBudgetWarning: (event) => {
      get().setTokenBudgetWarning({
        used_tokens: event.used_tokens,
        budget: event.budget,
        usage_pct: event.usage_pct,
      });

      // Dedupe — show the warning at most once per conversation.
      const convId = get().currentConversationId;
      if (convId && !tokenBudgetWarned.has(convId)) {
        tokenBudgetWarned.add(convId);
        const pct = Math.round(event.usage_pct);
        notify.warning(
          `Conversation is ${pct}% full. Memories persist — starting a new conversation keeps your accumulated knowledge.`,
          { duration: 8000 },
        );
      }
    },

    onProviderSwitch: (event) => {
      get().setProviderSwitch({
        from_provider: event.from_provider,
        to_provider: event.to_provider,
        to_model: event.to_model,
        reason: event.reason,
      });
    },

    // === Approval gate (v4 April 2026 — human-in-the-loop) ===
    onApprovalRequested: (event) => {
      // The stream ends cleanly here by spec (no message_stop follows).
      // Finalize the in-flight assistant message so its partial content and
      // orchestration phases are persisted exactly as if the stream had
      // completed, then raise the approval gate for the UI.
      const convId = get().currentConversationId;
      const partialContent = get().streaming.streamedContent;
      const resolvedMessageId = get().streaming.serverMessageId || assistantMessageId;
      get().finalizeStream(resolvedMessageId, partialContent);
      get().setPendingApproval({
        execution_id: event.execution_id,
        phase_id: event.phase_id,
        summary: event.summary,
        next_phase: event.next_phase,
        options: event.options && event.options.length > 0
          ? event.options
          : ['approve', 'reject', 'feedback'],
        conversation_id: convId,
        message_id: resolvedMessageId,
        requested_at: new Date().toISOString(),
      });
      setActiveConnection(null, { clearBreadcrumb: true });
    },

    onApprovalResumed: (event) => {
      // Backend confirmed the resume — approval_history was already
      // persisted eagerly in resumeFromApproval. This handler exists mainly
      // for audit logging so stream replay remains coherent.
      console.info(
        `[ChatStore] Approval resumed for execution ${event.execution_id} with decision "${event.decision}"`,
      );
    },

    // === Structured-decision choice (2026-05-11) ===
    // Replaces prose-decision anti-pattern. BE emits options; FE
    // renders ChoicePicker; user clicks; submitChoice() sends the
    // next turn with structured choice metadata so the model
    // branches on choice_id + option_id.
    onChoice: (event) => {
      const convId = get().currentConversationId;
      const partialContent = get().streaming.streamedContent;
      const resolvedMessageId =
        get().streaming.serverMessageId || assistantMessageId;
      // The choice event arrives mid-stream BUT the stream ends
      // cleanly after it (no message_stop follows). Finalize the
      // assistant message so its partial content is persisted and
      // hang the choice card beneath it.
      get().finalizeStream(resolvedMessageId, partialContent);
      get().setPendingChoice({
        choice_id: event.choice_id,
        prompt_text: event.prompt_text,
        options: event.options,
        default_option_id: event.default_option_id ?? null,
        allow_freeform: Boolean(event.allow_freeform),
        timeout_seconds: event.timeout_seconds ?? null,
        action_kind: event.action_kind,
        reason: event.reason,
        required_document_kinds: event.required_document_kinds ?? [],
        accepted_extensions: event.accepted_extensions ?? [],
        multiple: event.multiple ?? true,
        target: event.target ?? {},
        conversation_id: convId,
        message_id: resolvedMessageId,
        requested_at: new Date().toISOString(),
      });
      setActiveConnection(null, { clearBreadcrumb: true });
    },

    // === Gate 9 chat-path reviewer verdict (2026-05-11) ===
    // Fired between message_delta and message_stop when the BE
    // reviewer completes within its in-flight wait window. Attaches
    // the verdict to the just-streamed message's metadata so the
    // ChatReviewBadge component in message-item/Footer.tsx renders
    // a flag indicator without waiting for a conversation reload.
    // The badge appears only when review_status==='failed' AND there
    // are issues — the handler stores all verdicts so admin/debug
    // tooling can read 'passed' / 'not_reviewed' verdicts too.
    onChatReviewVerdict: (event) => {
      const targetMessageId =
        event.message_id
        || get().streaming.serverMessageId
        || assistantMessageId;
      if (!targetMessageId) return;
      set((state) => {
        const convId = get().currentConversationId;
        if (!convId) return state;
        const msgs = state.messagesByConversation.get(convId) ?? [];
        const idx = msgs.findIndex((m) => m.message_id === targetMessageId);
        if (idx < 0) return state;
        const target = msgs[idx];
        const updatedMeta = {
          ...(target.metadata ?? {}),
          chat_review: {
            review_status: event.review_status,
            judge_model: event.judge_model,
            issues: event.issues,
          },
        };
        const newMsgs = [...msgs];
        newMsgs[idx] = { ...target, metadata: updatedMeta };
        const newMap = new Map(state.messagesByConversation);
        newMap.set(convId, newMsgs);
        return { messagesByConversation: newMap };
      });
    },

    // === Nested consultation (v4 April 2026 — sub-specialist delegation) ===
    onConsultationStart: (event) => {
      set((state) => {
        // Dedup on repeat consultation_start
        if (
          state.streaming.consultations.some(
            (c) => c.consultation_id === event.consultation_id,
          )
        ) {
          return state;
        }
        const newConsultation: ConsultationState = {
          consultation_id: event.consultation_id,
          parent_tool_use_id: event.parent_tool_use_id,
          specialist_agent_id: event.specialist_agent_id,
          specialist_agent_name: event.specialist_agent_name,
          sub_question: event.sub_question,
          status: 'running',
          streamed_content: '',
          started_at: event.timestamp,
        };

        // Mark any matching tool_use as having a nested consultation so the
        // renderer can suppress the raw tool_use card.
        const updatedToolCalls = event.parent_tool_use_id
          ? state.streaming.toolCalls.map((tc) =>
              tc.tool_id === event.parent_tool_use_id
                ? { ...tc, parent_tool_use_id: event.parent_tool_use_id }
                : tc,
            )
          : state.streaming.toolCalls;

        return {
          streaming: {
            ...state.streaming,
            consultations: [
              ...state.streaming.consultations,
              newConsultation,
            ],
            toolCalls: updatedToolCalls,
            segments: [
              ...state.streaming.segments,
              {
                type: 'consultation' as const,
                consultation_id: event.consultation_id,
              },
            ],
          },
        };
      });
    },

    onConsultationDelta: (event) => {
      set((state) => ({
        streaming: {
          ...state.streaming,
          consultations: state.streaming.consultations.map((c) =>
            c.consultation_id === event.consultation_id
              ? { ...c, streamed_content: c.streamed_content + event.delta }
              : c,
          ),
        },
      }));
    },

    onConsultationStop: (event) => {
      set((state) => ({
        streaming: {
          ...state.streaming,
          consultations: state.streaming.consultations.map((c) =>
            c.consultation_id === event.consultation_id
              ? {
                  ...c,
                  status: event.status,
                  answer_summary: event.answer_summary,
                  confidence: event.confidence,
                  caveats: event.caveats,
                  duration_ms: event.duration_ms,
                  error_message: event.error_message,
                  completed_at: event.timestamp,
                }
              : c,
          ),
        },
      }));
    },

    // === Stall detection ===
    onStall: () => {
      console.warn('[ChatStore] Stream stalled — no events received within timeout');
      get().setStalled(true);
    },

    // === Last event ID for reconnection ===
    onLastEventId: (id) => {
      set((state) => ({
        streaming: { ...state.streaming, lastEventId: id },
      }));
    },
  };
}
