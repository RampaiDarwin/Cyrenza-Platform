/** Public Assistant stream handlers.
 *
 * The frontend handles product results, never the backend's private execution
 * protocol. Live delivery, replay and conversation reload therefore converge
 * on the same message shape.
 */

import type { StoreApi } from 'zustand';
import { chatApi } from '@/lib/api';
import { isSilentError } from '@/lib/api/errors';
import { getActiveWorkspaceId } from '@/lib/workspace-context';
import { snippetFromMessage, stripMarkdownForTitle } from '@/lib/conversation/title';
import type { SSEClientOptions } from '@/lib/streaming/sse';
import type { ChatStore, SendMessageRequest } from './types';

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
  conversationId: string;
  assistantMessageId: string;
  isTempConversation: boolean;
  request: SendMessageRequest;
  setActiveConnection: (
    connection: StreamConnection | null,
    options?: { clearBreadcrumb?: boolean },
  ) => void;
  setActiveStreamBreadcrumb: (breadcrumb: ActiveStreamBreadcrumb) => void;
  flushBatcher: () => void;
}

export type ExtractedStreamHandlers = Pick<
  SSEClientOptions,
  | 'onMessageStart'
  | 'onTextDelta'
  | 'onCitation'
  | 'onResult'
  | 'onUserAction'
  | 'onConversationTitle'
  | 'onWarning'
  | 'onMessageStop'
  | 'onStall'
  | 'onLastEventId'
>;

function upsertCitation(
  citations: import('@/lib/streaming/types').EnrichedCitation[],
  incoming: import('@/lib/streaming/types').EnrichedCitation,
) {
  const key = `${incoming.kind}:${incoming.ordinal}`;
  const existing = citations.findIndex((item) => `${item.kind}:${item.ordinal}` === key);
  return existing >= 0
    ? citations.map((item, index) => index === existing ? { ...item, ...incoming } : item)
    : [...citations, incoming];
}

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
    setActiveConnection,
    setActiveStreamBreadcrumb,
    flushBatcher,
  } = deps;

  const migrateConversation = (realConversationId: string, title?: string) => {
    if (!realConversationId) return;
    const state = get();
    const alreadyMigrated =
      state.conversations.has(realConversationId)
      || state.currentConversationId === realConversationId;
    if (
      isTempConversation
      && !alreadyMigrated
      && !state.streaming.conversationMigrated
      && realConversationId !== conversationId
    ) {
      const tempMessages = state.messagesByConversation.get(conversationId) || [];
      const messages = new Map(state.messagesByConversation);
      messages.delete(conversationId);
      messages.set(realConversationId, tempMessages.map((message) => ({
        ...message,
        conversation_id: realConversationId,
      })));

      const conversations = new Map(state.conversations);
      const composerDrafts = new Map(state.composerDrafts);
      const draft = composerDrafts.get(conversationId);
      if (draft && !composerDrafts.has(realConversationId)) composerDrafts.set(realConversationId, draft);
      composerDrafts.delete(conversationId);
      const temporary = conversations.get(conversationId);
      conversations.delete(conversationId);
      conversations.set(realConversationId, {
        ...(temporary || {
          messages: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_pinned: false,
        }),
        id: realConversationId,
        deal_id: request.deal_id ?? temporary?.deal_id ?? null,
        collection_id: request.collection_id ?? temporary?.collection_id ?? null,
        tabular_id: request.tabular_context?.tabular_id ?? temporary?.tabular_id ?? null,
        title: stripMarkdownForTitle(
          title
          || state.streaming.pendingTitle?.title
          || temporary?.title
          || snippetFromMessage(request.content)
          || '',
        ),
      });
      set((current) => ({
        conversations,
        composerDrafts,
        messagesByConversation: messages,
        currentConversationId: realConversationId,
        streaming: { ...current.streaming, conversationMigrated: true },
      }));
      return;
    }
    if (title) get().setConversationTitleFromStream(realConversationId, title);
  };

  let pendingAction: Parameters<ChatStore['setPendingChoice']>[0] = null;

  return {
    onMessageStart: (event) => {
      get().startStream(event.stream_id);
      if (event.message.id) {
        set((state) => ({
          streaming: { ...state.streaming, serverMessageId: event.message.id },
        }));
      }
      migrateConversation(event.message.conversation_id);
      const resolvedConversationId = event.message.conversation_id || conversationId;
      setActiveStreamBreadcrumb({
        stream_id: event.stream_id,
        conversation_id: resolvedConversationId,
        message_id: event.message.id || assistantMessageId,
        workspace_id: getActiveWorkspaceId() || '',
        started_at: new Date().toISOString(),
        user_message: request.content,
      });
    },

    onTextDelta: (event) => {
      if (event.text) get().appendStreamChunk(event.text);
    },

    onCitation: (event) => {
      set((state) => ({
        streaming: {
          ...state.streaming,
          enrichedCitations: upsertCitation(
            state.streaming.enrichedCitations,
            event.citation,
          ),
        },
      }));
    },

    onResult: (event) => {
      const tableId = event.presentation?.reference?.kind === 'tabular'
        ? event.presentation.reference.id : null;
      if (tableId) {
        const state = get();
        const id = state.currentConversationId;
        const conversation = id ? state.conversations.get(id) : undefined;
        if (id && conversation) {
          const conversations = new Map(state.conversations);
          conversations.set(id, { ...conversation, tabular_id: tableId });
          set({ conversations });
        }
      }
      if (event.presentation) {
        const presentation = {
          ...event.presentation,
          presentation_id: event.presentation.presentation_id || event.result_id,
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
      if (event.document) {
        get().addArtifact({
          artifact_id: event.document.artifact_id,
          type: event.document.artifact_type || 'document',
          title: event.document.title,
          content: '',
          format: event.document.format,
          isStreaming: false,
          download_url: event.document.download_url,
          size_bytes: event.document.size_bytes,
          actions: event.document.actions,
        });
      }
    },

    onUserAction: (event) => {
      // This event is a result, not a terminal frame. Keep receiving the
      // Assistant's explanation and offer the question after message_stop.
      pendingAction = {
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
        conversation_id: get().currentConversationId,
        message_id: get().streaming.serverMessageId || assistantMessageId,
        requested_at: new Date().toISOString(),
      };
    },

    onConversationTitle: (event) => {
      migrateConversation(event.conversation_id, event.title);
    },

    onWarning: (event) => {
      get().addSafetyWarning({
        type: event.code,
        message: event.message,
        severity: 'warning',
      });
    },

    onMessageStop: (event) => {
      if (!get().streaming.isStreaming) {
        pendingAction = null; // revoked/cancelled streams cannot recreate cached work
        return;
      }
      set((state) => ({
        streaming: { ...state.streaming, stopReason: event.stop_reason },
      }));
      flushBatcher();
      const current = get().streaming;
      get().finalizeStream(
        current.serverMessageId || assistantMessageId,
        current.streamedContent,
      );
      if (event.metadata || event.stop_reason === 'error' || event.stop_reason === 'cancelled') set((state) => {
        const id = state.currentConversationId;
        if (!id) return {};
        const messages = new Map(state.messagesByConversation);
        messages.set(id, (messages.get(id) || []).map((message) => message.message_id === (current.serverMessageId || assistantMessageId)
          ? { ...message,
              ...(event.stop_reason === 'error' || event.stop_reason === 'cancelled' ? { status: 'failed' as const } : {}),
              metadata: { ...message.metadata, ...(event.metadata ?? {}) } } : message));
        return { messagesByConversation: messages };
      });
      if (pendingAction?.conversation_id && ['end_turn', 'error'].includes(event.stop_reason)
          && pendingAction.conversation_id === get().currentConversationId
          && get().conversations.has(pendingAction.conversation_id)) {
        get().setPendingChoice(pendingAction);
      }
      pendingAction = null;
      setActiveConnection(null, { clearBreadcrumb: true });

      const activeConversationId = get().currentConversationId;
      const conversation = activeConversationId
        ? get().conversations.get(activeConversationId)
        : undefined;
      if (activeConversationId && conversation && !conversation.title) {
        void chatApi.getConversation(activeConversationId, 1, 0)
          .then((response) => {
            if (response.conversation.title) {
              get().setConversationTitleFromStream(
                activeConversationId,
                response.conversation.title,
              );
            }
          })
          .catch((error) => {
            if (!isSilentError(error)) {
              console.warn('[ChatStore] Conversation title recovery failed.');
            }
          });
      }
    },

    onStall: () => {
      get().setStalled(true);
    },

    onLastEventId: (eventId) => {
      set((state) => ({
        streaming: { ...state.streaming, lastEventId: eventId },
      }));
    },
  };
}
