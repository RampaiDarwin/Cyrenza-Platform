/**
 * Persistence slice — extracted from chatStore.ts 2026-05-10 (Tier 2C, slice
 * #3 after artifacts + toolCalls).
 *
 * Two actions live here:
 *
 *   fetchMessages    — load a conversation from the history API; reconstruct
 *                      the message list (tool_calls / artifacts / reasoning /
 *                      attachments / thinking blocks); auto-set matterContext
 *                      from the Phase-H matter anchor on the payload when
 *                      the conversation is the active one.
 *
 *   finalizeStream   — capture the in-flight streaming state and write it
 *                      onto the assistant Message that's just landed
 *                      (tool_calls, artifacts, reasoning blocks, segments,
 *                      citations, orchestration history, plan-mode flags,
 *                      checkpoint flag, duration, etc). Resets the
 *                      streaming slice to its initial shape.
 *
 * The doc that prepped this extraction flagged it as the "gnarliest path"
 * because reload-mid-stream goes through `fetchMessages` and partial-
 * stream finalization goes through `finalizeStream`. Behaviour must be
 * identical pre/post extraction; the slice is a pure code move.
 */

import type { StoreApi } from 'zustand';
import { chatApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import type { ChatStore, Message } from './types';
import { initialStreamingState } from './types';

type ChatSet = StoreApi<ChatStore>['setState'];
type ChatGet = StoreApi<ChatStore>['getState'];

export interface PersistenceSlice {
  fetchMessages: ChatStore['fetchMessages'];
  finalizeStream: ChatStore['finalizeStream'];
}

export function createPersistenceSlice(
  set: ChatSet,
  get: ChatGet,
): PersistenceSlice {
  return {
    // -------------------------------------------------------------------------
    // fetchMessages — load + reconstruct a conversation from history API
    // -------------------------------------------------------------------------
    fetchMessages: async (conversationId: string) => {
      set({ isLoading: true });

      try {
        const response = await chatApi.getMessages(conversationId, 1, 100);

        const messages: Message[] = response.messages.map((msg) => {
          // Map API tool_calls to persisted metadata format
          const apiToolCalls = msg.tool_calls;
          const persistedToolCalls = apiToolCalls?.length
            ? apiToolCalls.map((tc) => {
                const tcExt = tc as typeof tc & {
                  display_label?: string;
                };
                return {
                  tool_id: tc.tool_use_id,
                  tool_name: tc.tool_name,
                  status: (tc.is_error ? 'failed' : 'completed') as 'completed' | 'failed',
                  input: tc.input,
                  output: tc.output,
                  duration_ms: tc.execution_time_ms,
                  // v4 May 2026 — persist display_label so re-opened
                  // conversations render the working-log bullet shape
                  // without rehydrating per-tool prose builders.
                  ...(tcExt.display_label && { display_label: tcExt.display_label }),
                };
              })
            : undefined;

          // Map API attachments to context for pill rendering
          const attachments = msg.attachments;
          const contextFromAttachments = attachments ? {
            vault_file_ids: attachments.vault_file_ids,
            vault_folder_ids: attachments.vault_folder_ids,
            inline_file_names: attachments.inline_files?.map((f) => f.filename),
          } : undefined;

          return {
            message_id: msg.id,
            conversation_id: conversationId,
            role: msg.role as Message['role'],
            content: msg.content,
            created_at: msg.created_at,
            status: 'sent' as const,
            metadata: {
              ...(msg.metadata as Message['metadata']),
              ...(msg.model && { model: msg.model }),
              ...(persistedToolCalls && { tool_calls: persistedToolCalls }),
              ...(contextFromAttachments && { context: contextFromAttachments }),
              // Persisted thinking from history API — use per-block format if
              // thinking_blocks were persisted in metadata, else fall back to
              // the single accumulated string for backward compat.
              ...(msg.thinking_content && {
                reasoning: (msg.metadata as Record<string, unknown>)?.thinking_blocks
                  ? Object.fromEntries(
                      ((msg.metadata as Record<string, unknown>).thinking_blocks as string[]).map(
                        (block, i) => [`reasoning-${i * 3}`, block],
                      ),
                    )
                  : msg.thinking_content,
              }),
              ...(msg.thinking_tokens && msg.thinking_tokens > 0 && { reasoning_tokens: msg.thinking_tokens }),
            },
          };
        });

        // Map conversation-level artifacts onto the messages that created them
        if (response.artifacts?.length) {
          const artifactsByMessage = new Map<string, typeof response.artifacts>();
          for (const artifact of response.artifacts) {
            if (!artifact.message_id) continue;
            const existing = artifactsByMessage.get(artifact.message_id) || [];
            existing.push(artifact);
            artifactsByMessage.set(artifact.message_id, existing);
          }
          for (const msg of messages) {
            const msgArtifacts = artifactsByMessage.get(msg.message_id);
            if (msgArtifacts) {
              msg.metadata = {
                ...msg.metadata,
                artifacts: msgArtifacts.map((a) => ({
                  artifact_id: a.artifact_id,
                  type: a.format,
                  title: a.title,
                  format: a.format,
                  download_url: a.download_url || undefined,
                  size_bytes: a.size_bytes,
                })),
              };
            }
          }
        }

        const { messagesByConversation, currentConversationId } = get();
        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(conversationId, messages);

        // Phase H — auto-set matterContext from the conversation payload.
        // Backend now surfaces matter_id / matter_entity_type / matter_entity_id
        // on `GET /v1/conversations/{id}` for matter-anchored conversations.
        // We only mutate matterContext when this is the *active* conversation
        // (don't stomp on the user's anchor when pre-loading another thread).
        const matterId = response.matter_id;
        const matterEntityType = response.matter_entity_type;
        const matterEntityId = response.matter_entity_id;
        const matterUpdate =
          conversationId === currentConversationId &&
          matterId &&
          matterEntityType &&
          matterEntityId
            ? {
                matterContext: {
                  entity_type: matterEntityType,
                  entity_id: matterEntityId,
                  matter_id: matterId,
                },
              }
            : conversationId === currentConversationId &&
                !matterId &&
                !matterEntityType &&
                !matterEntityId
              ? { matterContext: null }
              : {};

        set({
          messagesByConversation: newMessagesByConversation,
          isLoading: false,
          ...matterUpdate,
        });
      } catch (error) {
        set({ isLoading: false, error: (error as Error).message });
      }
    },

    // -------------------------------------------------------------------------
    // finalizeStream — write live streaming state onto the persisted message
    // -------------------------------------------------------------------------
    finalizeStream: (messageId: string, fullContent: string) => {
      const { currentConversationId, messagesByConversation, streaming } = get();
      if (!currentConversationId) return;

      // Capture live state before streaming state is reset
      const agentInfo = streaming.agentInfo;
      const modelId = streaming.modelId;
      const toolCalls = streaming.toolCalls;
      const artifacts = streaming.artifacts;
      const reasoning = streaming.reasoning;
      const segments = streaming.segments;
      const safetyWarnings = streaming.safetyWarnings;
      const tokenBreakdown = streaming.tokenBreakdown;
      const stopReason = streaming.stopReason;
      const citations = streaming.citations;
      const enrichedCitations = streaming.enrichedCitations;
      const contextManifest = streaming.contextManifest;
      const orchestration = streaming.orchestration;
      const providerSwitch = streaming.providerSwitch;
      const planMode = streaming.planMode;
      const planPhase = streaming.planPhase;
      const awaitingCheckpoint = streaming.awaitingCheckpointConfirmation;
      const durationMs = streaming.streamStartedAt ? Date.now() - streaming.streamStartedAt : undefined;

      // When stop_reason is "error", this is a partial response that was
      // interrupted. The error handler already annotated msg.metadata.error.
      const isErrorStop = stopReason === 'error';

      // Update message with final content, status, and persisted metadata
      const messages = messagesByConversation.get(currentConversationId) || [];
      const updatedMessages = messages.map((msg) =>
        msg.message_id === streaming.currentMessageId
          ? {
              ...msg,
              message_id: messageId,
              content: fullContent,
              status: 'sent' as const,
              metadata: {
                ...msg.metadata,
                agent_name: agentInfo?.agent_name ?? msg.metadata?.agent_name,
                agent_id: agentInfo?.agent_id ?? msg.metadata?.agent_id,
                industry: agentInfo?.industry ?? msg.metadata?.industry,
                model: modelId ?? msg.metadata?.model,
                // Persist tool calls. v4 May 2026 — also persist
                // display_label so the compact bullet renders correctly
                // on re-open without per-tool prose builders.
                tool_calls: toolCalls.length > 0
                  ? toolCalls.map((tc) => ({
                      tool_id: tc.tool_id,
                      tool_name: tc.tool_name,
                      status: tc.status,
                      display_label: tc.display_label,
                      description: tc.description,
                      reasoning: tc.reasoning,
                      result_preview: tc.result_preview,
                      error: tc.error,
                      duration_ms: tc.duration_ms,
                      input: tc.input,
                      output: tc.output,
                      full_size_bytes: tc.full_size_bytes,
                    }))
                  : undefined,
                // Persist artifacts
                artifacts: artifacts.length > 0
                  ? artifacts.map((a) => ({
                      artifact_id: a.artifact_id,
                      type: a.type,
                      title: a.title,
                      format: a.format,
                      artifact_type: a.type,
                      download_url: a.download_url,
                      size_bytes: a.size_bytes,
                      synthesis: a.synthesis,
                    }))
                  : undefined,
                // Persist agent info
                agent_info: agentInfo || msg.metadata?.agent_info,
                // Persist reasoning per-block so each thinking disclosure shows
                // only its own content, not the cumulative blob from all rounds.
                reasoning: reasoning.blocks.size > 0
                  ? Object.fromEntries(
                      Array.from(reasoning.blocks.entries()).map(([id, b]) => [id, b.content]),
                    )
                  : msg.metadata?.reasoning,
                // Use the LAST block's content for the label (most recent thinking)
                reasoning_label: reasoning.blocks.size > 0
                  ? Array.from(reasoning.blocks.values()).pop()?.content?.split(/[.!?]\s/)[0]?.slice(0, 80) || undefined
                  : msg.metadata?.reasoning_label,
                // Persist ordered segments for interleaved rendering
                segments: segments.length > 0 ? segments : undefined,
                // Persist safety warnings
                safety_warnings: safetyWarnings.length > 0 ? safetyWarnings : msg.metadata?.safety_warnings,
                // Persist token breakdown
                token_breakdown: tokenBreakdown ?? msg.metadata?.token_breakdown,
                // Persist stop reason (error = partial response due to stream failure)
                stop_reason: stopReason || undefined,
                // Mark partial responses so UI can show appropriate indicators
                ...(isErrorStop && { partial: true }),
                // Persist duration (time from stream start to finish)
                duration_ms: durationMs,
                // Persist citations as CitationReference[] for inline rendering
                citations: citations.length > 0
                  ? citations.map((c) => ({
                      marker: c.page != null
                        ? `[${c.source_index}, p.${c.page}, ¶${c.paragraph}]`
                        : `[${c.source_index}, ¶${c.paragraph}]`,
                      source_id: c.citation_id,
                      title: c.filename,
                      source_type: 'document' as const,
                      location: {
                        page: c.page ?? undefined,
                        paragraph: c.paragraph,
                        text_excerpt: c.source_text,
                      },
                    }))
                  : msg.metadata?.citations,
                // v4 May 2026 — also persist the enriched citation array as-is
                // so reload from REST rebuilds the same `[^N]`-keyed map the
                // live stream produced. Until backend ships
                // `MessageRow.citations` JSONB, this is the FE-side fallback.
                enriched_citations: enrichedCitations.length > 0
                  ? enrichedCitations
                  : msg.metadata?.enriched_citations,
                // M3.4 — stamp the spine manifest from the live stream so the
                // "Memory used" card renders on this turn immediately (the
                // REST reload path reads the same field from persisted metadata).
                context_manifest: contextManifest ?? msg.metadata?.context_manifest,
                // Persist orchestration plan + phase history so historical
                // messages can render the same <PhaseProgress> as the live stream
                orchestration_state: orchestration ?? msg.metadata?.orchestration_state,
                // Persist provider switch notice for historical display
                provider_switch: providerSwitch ?? msg.metadata?.provider_switch,
                // Plan mode (May 2026) — persist phase + checkpoint flag so
                // FE can re-render the planning/executing badge and
                // checkpoint affordance from conversation history.
                ...(planMode && { plan_mode: true }),
                ...(planMode && { plan_phase: planPhase }),
                ...(awaitingCheckpoint && { awaiting_checkpoint_confirmation: true }),
              },
            }
          : msg,
      );

      const newMessagesByConversation = new Map(messagesByConversation);
      newMessagesByConversation.set(currentConversationId, updatedMessages);

      // Update conversation's updated_at so it sorts to the top in the sidebar
      const { conversations } = get();
      const conv = conversations.get(currentConversationId);
      let newConversations = conversations;
      if (conv) {
        newConversations = new Map(conversations);
        newConversations.set(currentConversationId, { ...conv, updated_at: new Date().toISOString() });
      }

      set({
        conversations: newConversations,
        messagesByConversation: newMessagesByConversation,
        streaming: initialStreamingState,
        isSending: false,
      });

      // Emit event
      eventBus.emit('chat:message_received', { messageId, conversationId: currentConversationId, content: fullContent });
    },
  };
}
