/**
 * Persistence slice — extracted from chatStore.ts 2026-05-10 (Tier 2C, slice
 * #3 after artifacts + toolCalls).
 *
 * Two actions live here:
 *
 *   fetchMessages    — load prose, results, attachments and terminal state
 *                      from the bounded public conversation contract.
 *
 *   finalizeStream   — preserve only the customer-visible product result
 *                      required before the canonical reload lands.
 */

import type { StoreApi } from 'zustand';
import { chatApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { assistantPresentationsFromResults } from '@/lib/streaming/types';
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
          const persistedPresentations = assistantPresentationsFromResults(msg.results);
          const persistedDocuments = (msg.results ?? []).flatMap((result) => {
            const document = result.kind === 'document' ? result.document : null;
            if (!document) return [];
            return [{
              artifact_id: document.artifact_id,
              type: document.artifact_type || 'document',
              title: document.title,
              format: document.format,
              download_url: document.download_url,
              size_bytes: document.size_bytes,
              actions: document.actions,
            }];
          });
          const persistedCitations = (msg.citations ?? []).map((citation) =>
            Object.fromEntries(
              Object.entries(citation).filter(([, value]) => value != null),
            ) as unknown as import('@/lib/streaming/types').EnrichedCitation,
          );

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
              ...(persistedPresentations?.length && { presentations: persistedPresentations }),
              ...(persistedDocuments.length && { artifacts: persistedDocuments }),
              ...(persistedCitations.length && { enriched_citations: persistedCitations }),
              ...(contextFromAttachments && { context: contextFromAttachments }),
            },
          };
        });

        const { messagesByConversation } = get();
        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(conversationId, messages);

        const conversations = new Map(get().conversations);
        const conversation = conversations.get(conversationId);
        if (conversation) {
          conversations.set(conversationId, {
            ...conversation,
            deal_id: response.deal_id ?? null,
          });
        }

        const pendingUserAction = response.pending_user_action;
        set((state) => ({
          conversations,
          messagesByConversation: newMessagesByConversation,
          isLoading: false,
          streaming: {
            ...state.streaming,
            pendingChoice: pendingUserAction
              ? {
                  ...pendingUserAction,
                  conversation_id: conversationId,
                }
              : null,
          },
        }));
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

      // Capture only public product state before the streaming slice resets.
      const presentations = streaming.presentations;
      const artifacts = streaming.artifacts;
      const safetyWarnings = streaming.safetyWarnings;
      const stopReason = streaming.stopReason;
      const enrichedCitations = streaming.enrichedCitations;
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
                presentations: presentations.length > 0
                  ? presentations
                  : msg.metadata?.presentations,
                artifacts: artifacts.length > 0
                  ? artifacts.map((a) => ({
                      artifact_id: a.artifact_id,
                      type: a.type,
                      title: a.title,
                      format: a.format,
                      artifact_type: a.type,
                      download_url: a.download_url,
                      size_bytes: a.size_bytes,
                    }))
                  : undefined,
                safety_warnings: safetyWarnings.length > 0 ? safetyWarnings : msg.metadata?.safety_warnings,
                stop_reason: stopReason || undefined,
                ...(isErrorStop && { partial: true }),
                duration_ms: durationMs,
                enriched_citations: enrichedCitations.length > 0
                  ? enrichedCitations
                  : msg.metadata?.enriched_citations,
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
