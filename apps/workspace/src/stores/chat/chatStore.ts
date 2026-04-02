/**
 * Cyrenza Chat Store
 *
 * Manages conversations, messages, and real-time streaming.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { chatApi } from '@/lib/api';
import { streamChat } from '@/lib/streaming';
import { eventBus } from '@/lib/eventBus';
import { getAccessToken } from '@/lib/api/interceptors';
// UI store decoupled — communicate via eventBus to avoid circular dependency
import type {
  ChatStore,
  ChatState,
  Message,
  Conversation,
  SendMessageRequest,
  StreamingArtifact,
  ToolCallState,
} from './types';
import { initialStreamingState } from './types';
import { isSilentError, RateLimitError } from '@/lib/api/errors';

// =============================================================================
// STREAMING BATCHER — unified rAF batching for all high-frequency events
// =============================================================================

/**
 * Batches content, reasoning, and artifact chunk updates into a single
 * Zustand set() call per animation frame (~60fps). This prevents each
 * individual SSE token from triggering a separate React re-render.
 *
 * Lifecycle events (tool_call_start/end, artifact_start/complete, etc.)
 * are NOT batched — they fire immediately since they are one-shot.
 */
const streamingBatcher = (() => {
  let pendingContent = '';
  let pendingReasoning = '';
  let pendingArtifacts: Array<{ id: string; content: string }> = [];
  let rafId: number | null = null;
  let lastFlushTime = 0;
  let _get: (() => ChatStore) | null = null;
  let _set: ((partial: Partial<ChatStore> | ((state: ChatStore) => Partial<ChatStore>)) => void) | null = null;

  // Minimum chars to buffer before flushing (~2-3 tokens)
  // Prevents character-by-character stutter while avoiding paragraph dumps
  const MIN_BUFFER = 8;
  const MAX_DELAY = 50; // ms — flush after this even if buffer is small

  const schedule = () => {
    if (rafId === null) {
      rafId = requestAnimationFrame(flush);
    }
  };

  const flush = () => {
    rafId = null;
    if (!_get || !_set) return;
    if (!pendingContent && !pendingReasoning && pendingArtifacts.length === 0) return;

    // Buffer rhythm — hold content if under threshold and not too old
    const now = performance.now();
    if (pendingContent.length < MIN_BUFFER && pendingContent.length > 0
        && !pendingReasoning && pendingArtifacts.length === 0
        && (now - lastFlushTime) < MAX_DELAY) {
      // Re-schedule — wait for more tokens
      rafId = requestAnimationFrame(flush);
      return;
    }
    lastFlushTime = now;

    // Snapshot pending buffers and clear them immediately
    const contentChunk = pendingContent;
    const reasoningChunk = pendingReasoning;
    const artifactChunks = pendingArtifacts.length > 0 ? [...pendingArtifacts] : null;
    pendingContent = '';
    pendingReasoning = '';
    if (artifactChunks) pendingArtifacts = [];

    // Use functional updater to avoid overwriting concurrent state changes
    // (e.g. onBlockStart adding to activeBlocks between our read and write)
    _set((state: ChatStore) => {
      const streaming = state.streaming;
      if (!streaming.isStreaming) return {};

      let newStreamedContent = streaming.streamedContent;
      let reasoning = streaming.reasoning;
      let artifacts = streaming.artifacts;
      let segments = streaming.segments;

      // --- Content chunks ---
      if (contentChunk) {
        newStreamedContent += contentChunk;

        // New array reference so selectors detect the change
        segments = [...segments];
        const lastSeg = segments[segments.length - 1];
        if (lastSeg && lastSeg.type === 'content') {
          segments[segments.length - 1] = { type: 'content', content: lastSeg.content + contentChunk };
        } else {
          segments.push({ type: 'content', content: contentChunk });
        }
      }

      // --- Reasoning chunks ---
      if (reasoningChunk) {
        const newBlocks = new Map(reasoning.blocks);
        if (reasoning.activeBlockId) {
          const active = newBlocks.get(reasoning.activeBlockId);
          if (active) {
            newBlocks.set(reasoning.activeBlockId, { ...active, content: active.content + reasoningChunk });
          }
        }
        reasoning = {
          ...reasoning,
          isStreaming: true,
          content: reasoning.content + reasoningChunk,
          chunks: [...reasoning.chunks, reasoningChunk],
          blocks: newBlocks,
        };
      }

      // --- Artifact chunks ---
      if (artifactChunks) {
        const chunksByArtifact = new Map<string, string>();
        for (const { id, content } of artifactChunks) {
          chunksByArtifact.set(id, (chunksByArtifact.get(id) || '') + content);
        }

        artifacts = artifacts.map((a) => {
          const chunk = chunksByArtifact.get(a.artifact_id);
          return chunk ? { ...a, content: a.content + chunk } : a;
        });

        // Update DocPanel content live
        for (const [artifactId] of chunksByArtifact) {
          const artifact = artifacts.find((a) => a.artifact_id === artifactId);
          if (artifact) {
            eventBus.emit('chat:artifact_content', { content: artifact.content });
          }
        }
      }

      return {
        streaming: {
          ...streaming,
          streamedContent: newStreamedContent,
          segments,
          reasoning,
          artifacts,
        },
      };
    });
  };

  return {
    init(get: () => ChatStore, set: (partial: Partial<ChatStore> | ((state: ChatStore) => Partial<ChatStore>)) => void) {
      _get = get;
      _set = set;
    },
    /** Force-flush all pending buffers synchronously. Call before finalizeStream
     *  to ensure content that arrived in the same event burst isn't lost. */
    flushSync() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      flush();
    },
    content(chunk: string) {
      pendingContent += chunk;
      schedule();
    },
    reasoning(chunk: string) {
      pendingReasoning += chunk;
      schedule();
    },
    artifact(id: string, chunk: string) {
      pendingArtifacts.push({ id, content: chunk });
      schedule();
    },
  };
})();

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: ChatState = {
  conversations: new Map(),
  currentConversationId: null,
  messagesByConversation: new Map(),
  streaming: initialStreamingState,
  isLoading: false,
  isSending: false,
  error: null,
  hasMoreConversations: true,
  conversationsCursor: null,
  rateLimitRetryAfter: null,
};

// =============================================================================
// HELPERS
// =============================================================================

function generateTempId(): string {
  return `temp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Convert raw backend/LLM error messages into user-friendly text.
 * The backend sometimes passes through raw provider errors (OpenAI, Anthropic)
 * that contain JSON, error codes, and parameter details users don't need to see.
 */
function humanizeStreamError(raw: string, code: string): string {
  const lower = raw.toLowerCase();

  // File upload errors (415 / 413)
  if (code === 'UNSUPPORTED_MEDIA_TYPE') {
    return raw.length < 150 ? raw : 'One or more attached files have an unsupported format. Supported: PDF, DOCX, XLSX, CSV, TXT, MD, JSON.';
  }
  if (code === 'FILE_TOO_LARGE') {
    return raw.length < 150 ? raw : 'One or more attached files exceed the 50 MB size limit. Please reduce the file size and try again.';
  }

  // Validation error (422)
  if (code === 'VALIDATION_ERROR') {
    return raw.length < 200 ? raw : 'The request was invalid. Please check your input and try again.';
  }

  // Temperature / parameter mismatch after model routing
  if (lower.includes('temperature') && lower.includes('unsupported')) {
    return 'The selected model doesn\'t support the requested settings. Please try again or switch models.';
  }

  // Context length exceeded
  if (lower.includes('context length') || lower.includes('maximum context') || lower.includes('token limit')) {
    return 'The conversation is too long for this model. Try starting a new conversation or shortening your message.';
  }

  // Rate limiting (fallback — primary 429 handling is in SSE client)
  if (code === 'RATE_LIMITED' || lower.includes('rate limit')) {
    return 'Too many requests. Please wait a moment and try again.';
  }

  // Content filter / moderation
  if (lower.includes('content filter') || lower.includes('content_policy') || lower.includes('moderation')) {
    return 'Your message was flagged by content filters. Please rephrase and try again.';
  }

  // Model not found / unavailable
  if (lower.includes('model not found') || lower.includes('does not exist') || lower.includes('model_not_found')) {
    return 'The requested model is currently unavailable. Please try again.';
  }

  // Gateway / proxy connection errors (e.g. Cloudflare, nginx, load balancer killed SSE mid-stream)
  if (lower.includes('gateway') || lower.includes('proxy') || lower.includes('peer closed') || lower.includes('incomplete chunked') || lower.includes('network error') || lower.includes('failed to fetch')) {
    return 'Connection interrupted — the server or network dropped the stream. Please try again.';
  }

  // New error codes from contract v2.1
  if (code === 'LLM_STREAM_ERROR' || code === 'LLM_TOOL_LOOP_ERROR') {
    return 'The AI model encountered an error while generating a response. Please try again.';
  }
  if (code === 'CONTEXT_COMPILATION_ERROR') {
    return 'Failed to prepare context for the request. Try removing some attached files.';
  }
  if (code === 'AGENT_ROUTING_ERROR') {
    return 'Failed to route your request to the right agent. Please try again.';
  }
  if (code === 'MODEL_ROUTING_ERROR') {
    return 'Failed to select an appropriate model. Please try again.';
  }
  if (code === 'ARTIFACT_GENERATION_FAILED') {
    return 'Failed to generate the requested document. Please try again.';
  }
  if (code === 'DELEGATION_FAILED') {
    return 'The agent could not delegate to a specialist. Please try again.';
  }
  if (code === 'TIMEOUT') {
    return 'The request timed out. Try a shorter message or simpler request.';
  }
  if (code === 'CANCELLED') {
    return 'The request was cancelled.';
  }

  // Generic LLM generation failure — strip the raw JSON
  if (lower.includes('llm_generation_error') || lower.includes('streaming failed')) {
    // Try to extract just the meaningful part
    const msgMatch = raw.match(/"message":\s*"([^"]+)"/);
    if (msgMatch) {
      return `Generation failed: ${msgMatch[1]}`;
    }
    return 'Failed to generate a response. Please try again.';
  }

  // Invalid request with param details
  if (lower.includes('invalid_request_error')) {
    const msgMatch = raw.match(/"message":\s*"([^"]+)"/);
    if (msgMatch) {
      return msgMatch[1];
    }
  }

  // If it's already short and clean, pass through
  if (raw.length < 120 && !raw.includes('{')) {
    return code !== 'STREAM_ERROR' ? `${raw} (${code})` : raw;
  }

  // Fallback: strip JSON noise
  const cleanMatch = raw.match(/message['":\s]+([^'"{}]+)/i);
  if (cleanMatch) {
    return cleanMatch[1].trim();
  }

  return 'Something went wrong. Please try again.';
}

const PII_LABELS: Record<string, string> = {
  email: 'email address',
  ssn: 'social security number',
  phone: 'phone number',
  credit_card: 'credit card number',
  ip_address: 'IP address',
};

function humanizePiiTypes(types: string[]): string {
  const labels = types.map(t => PII_LABELS[t] || t.replace(/_/g, ' '));
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(', ')}, and ${labels[labels.length - 1]}`;
}

// =============================================================================
// STORE
// =============================================================================

export const useChatStore = create<ChatStore>()(
  devtools(
    (set, get) => {
      // Initialize the streaming batcher with store accessors
      streamingBatcher.init(get, set);

      return {
      ...initialState,

      // =====================================================================
      // CONVERSATION ACTIONS
      // =====================================================================

      fetchConversations: async (limit = 20) => {
        // Skip if not authenticated (prevents race condition on startup)
        const token = getAccessToken();
        if (!token) {
          console.log('[ChatStore] Skipping fetchConversations - not authenticated yet');
          return;
        }
        
        set({ isLoading: true, error: null });

        try {
          const response = await chatApi.listConversations(1, limit);

          const conversations = new Map<string, Conversation>();
          const messagesByConversation = new Map<string, Message[]>();

          response.items.forEach((conv) => {
            const conversation: Conversation = {
              id: conv.id,
              title: conv.title,
              agent_id: conv.agent_id,
              messages: [],
              created_at: conv.created_at,
              updated_at: conv.updated_at,
              is_pinned: false,
              metadata: { total_messages: conv.message_count },
            };
            conversations.set(conv.id, conversation);
            messagesByConversation.set(conv.id, []);
          });

          set({
            conversations,
            messagesByConversation,
            isLoading: false,
            hasMoreConversations: response.has_more,
          });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch conversations - server may be unavailable:', (error as Error).message);
          set({ isLoading: false, error: (error as Error).message });
          // Don't throw - gracefully handle missing server
        }
      },

      fetchMoreConversations: async () => {
        const { hasMoreConversations, isLoading, conversations } = get();
        if (!hasMoreConversations || isLoading) return;

        set({ isLoading: true });

        try {
          const currentPage = Math.ceil(conversations.size / 20) + 1;
          const response = await chatApi.listConversations(currentPage, 20);

          const { messagesByConversation } = get();
          const newConversations = new Map(conversations);
          const newMessagesByConversation = new Map(messagesByConversation);

          response.items.forEach((conv) => {
            const conversation: Conversation = {
              id: conv.id,
              title: conv.title,
              agent_id: conv.agent_id,
              messages: [],
              created_at: conv.created_at,
              updated_at: conv.updated_at,
              is_pinned: false,
              metadata: { total_messages: conv.message_count },
            };
            newConversations.set(conv.id, conversation);
            newMessagesByConversation.set(conv.id, []);
          });

          set({
            conversations: newConversations,
            messagesByConversation: newMessagesByConversation,
            isLoading: false,
            hasMoreConversations: response.has_more,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      createConversation: (title?: string, agentId?: string) => {
        // Create a local temporary conversation ID
        // Real conversation is created by backend when first message is sent
        // Don't add to sidebar until first message - backend will provide real ID and title
        const tempConversation = chatApi.createConversation(title, agentId);

        const { messagesByConversation } = get();
        const newMessagesByConversation = new Map(messagesByConversation);

        // Only track messages for temp conversation, don't add to conversations map (sidebar)
        newMessagesByConversation.set(tempConversation.id, []);

        set({
          messagesByConversation: newMessagesByConversation,
          currentConversationId: tempConversation.id,
        });

        return tempConversation.id;
      },

      selectConversation: (conversationId: string | null) => {
        set({ currentConversationId: conversationId });

        if (conversationId) {
          // Always refetch from backend for real conversations to get persisted
          // assistant messages. Temp conversations only exist locally.
          const isTempConversation = conversationId.startsWith('temp-');
          if (!isTempConversation) {
            get().fetchMessages(conversationId);
          }
        }
      },

      deleteConversation: async (conversationId: string) => {
        const { conversations, messagesByConversation, currentConversationId } = get();

        // Optimistic delete
        const newConversations = new Map(conversations);
        const newMessagesByConversation = new Map(messagesByConversation);
        newConversations.delete(conversationId);
        newMessagesByConversation.delete(conversationId);

        set({
          conversations: newConversations,
          messagesByConversation: newMessagesByConversation,
          currentConversationId:
            currentConversationId === conversationId ? null : currentConversationId,
        });

        // Remove from React Query cache immediately (no refetch yet)
        eventBus.emit('chat:conversation_deleted', { conversationId });

        try {
          await chatApi.deleteConversation(conversationId);
          // Refetch only after server confirms deletion
          eventBus.emit('chat:conversation_deleted_confirmed', {});
        } catch (error) {
          // Rollback
          set({ conversations, messagesByConversation, currentConversationId });
          if (!isSilentError(error)) throw error;
        }
      },

      updateConversationTitle: async (conversationId: string, title: string) => {
        const { conversations } = get();
        const conversation = conversations.get(conversationId);
        if (!conversation) return;

        // Optimistic update
        const newConversations = new Map(conversations);
        newConversations.set(conversationId, { ...conversation, title });
        set({ conversations: newConversations });

        try {
          await chatApi.updateConversation(conversationId, title);
        } catch (error) {
          // Rollback
          set({ conversations });
          if (!isSilentError(error)) throw error;
        }
      },

      /**
       * Update conversation title from SSE stream event (no API call needed).
       * Called when backend auto-generates title after first message.
       * Fires immediately after stream_start, before any AI response content.
       */
      setConversationTitleFromStream: (conversationId: string, title: string) => {
        const { conversations } = get();
        const conversation = conversations.get(conversationId);
        
        if (!conversation) {
          // Conversation doesn't exist yet - this can happen when:
          // 1. We're using a temp conversation that hasn't been replaced yet
          // 2. The conversation was just created by the backend
          // Store the title in streaming state to apply when conversation is created
          console.log(`[ChatStore] Storing pending title "${title}" for conversation ${conversationId}`);
          set((state) => ({
            streaming: {
              ...state.streaming,
              pendingTitle: { conversationId, title },
            },
          }));
          return;
        }

        // Only update if title is different (avoid unnecessary rerenders)
        if (conversation.title === title) return;

        const newConversations = new Map(conversations);
        newConversations.set(conversationId, { ...conversation, title });
        set({ conversations: newConversations });
        
        console.log(`[ChatStore] Auto-generated title set: "${title}" for conversation ${conversationId}`);
      },

      pinConversation: async (conversationId: string, isPinned: boolean) => {
        const { conversations } = get();
        const conversation = conversations.get(conversationId);
        if (!conversation) return;

        // Optimistic update
        const newConversations = new Map(conversations);
        newConversations.set(conversationId, { ...conversation, is_pinned: isPinned });
        set({ conversations: newConversations });

        // Note: Pin functionality would need API support - for now just local state
      },

      // =====================================================================
      // MESSAGE ACTIONS
      // =====================================================================

      fetchMessages: async (conversationId: string) => {
        set({ isLoading: true });

        try {
          const response = await chatApi.getMessages(conversationId, 1, 50);

          const messages: Message[] = response.messages.map((msg) => ({
            message_id: msg.id,
            conversation_id: conversationId,
            role: msg.role as Message['role'],
            content: msg.content,
            created_at: msg.created_at,
            status: 'sent' as const,
            metadata: msg.metadata as Message['metadata'],
          }));

          const { messagesByConversation } = get();
          const newMessagesByConversation = new Map(messagesByConversation);
          newMessagesByConversation.set(conversationId, messages);

          set({ messagesByConversation: newMessagesByConversation, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      sendMessage: async (request: SendMessageRequest) => {
        const { currentConversationId, messagesByConversation } = get();
        // Allow callers to target a specific conversation (e.g. side peek)
        let conversationId = request.conversation_id || currentConversationId;

        // Create local conversation if needed
        if (!conversationId) {
          conversationId = get().createConversation();
        }
        
        // Check if this is a temp conversation (starts with 'temp-')
        const isTempConversation = conversationId.startsWith('temp-');

        set({ isSending: true, error: null });

        // Skip user message creation when called from editMessage (message already exists)
        if (!request._skipUserMessage) {
          const tempMessageId = generateTempId();
          const userMessage: Message = {
            message_id: tempMessageId,
            conversation_id: conversationId,
            role: 'user',
            content: request.content,
            created_at: new Date().toISOString(),
            status: 'sending',
            ...(request.context && {
              metadata: { context: request.context },
            }),
          };

          const messages = messagesByConversation.get(conversationId) || [];
          const newMessagesByConversation = new Map(messagesByConversation);
          newMessagesByConversation.set(conversationId, [...messages, userMessage]);
          set({ messagesByConversation: newMessagesByConversation });
        }

        try {
          // Start streaming
          const assistantMessageId = generateTempId();
          set({
            streaming: {
              ...initialStreamingState,
              isStreaming: true,
              currentMessageId: assistantMessageId,
              streamStartedAt: Date.now(),
            },
          });

          // Add placeholder assistant message
          const assistantMessage: Message = {
            message_id: assistantMessageId,
            conversation_id: conversationId,
            role: 'assistant',
            content: '',
            created_at: new Date().toISOString(),
            status: 'streaming',
            metadata: {
              agent_id: request.agent_id,
            },
          };

          const currentMessages = get().messagesByConversation.get(conversationId) || [];
          const updatedMessages = new Map(get().messagesByConversation);
          updatedMessages.set(conversationId, [...currentMessages, assistantMessage]);
          set({ messagesByConversation: updatedMessages });

          // Get auth token
          const token = getAccessToken();

          // Use streamChat from streaming module with ALL handlers
          const abortController = new AbortController();
          
          // Build request body matching backend ChatCompletionsRequest schema
          // model and agent_id are SEPARATE fields in the backend
          const streamBody: Record<string, unknown> = {
            message: request.content,
            messages: [{ role: 'user', content: request.content }],
            stream: true,
            streaming_version: 'v2',
          };
          
          // Send model and agent_id as separate fields (backend schema requires this)
          if (request.model) {
            streamBody.model = request.model;
          }
          if (request.agent_id) {
            streamBody.agent_id = request.agent_id;
          }
          
          // Always include conversation_id for title tracking
          // For new conversations, backend will generate one and return it in stream_start
          if (!isTempConversation) {
            streamBody.conversation_id = conversationId;
          }

          // Include vault file/folder context so backend can reference attached documents
          // Backend spec: vault_file_ids + file_names go inside context, inline_files at top level
          //
          // IMPORTANT: Collect vault_file_ids from ALL previous messages in this conversation
          // so the agent always sees the full document set, not just files from this message.
          const conversationMessages = messagesByConversation.get(conversationId) || [];
          const priorFileIds = new Set<string>();
          const priorFolderPaths = new Set<string>();
          for (const msg of conversationMessages) {
            const ctx = msg.metadata?.context;
            if (ctx?.vault_file_ids) ctx.vault_file_ids.forEach((id: string) => priorFileIds.add(id));
            if (ctx?.vault_folder_paths) ctx.vault_folder_paths.forEach((p: string) => priorFolderPaths.add(p));
            // Also check top-level metadata fields (from historical messages)
            const meta = msg.metadata as Record<string, unknown> | undefined;
            if (meta?.vault_file_ids) (meta.vault_file_ids as string[]).forEach((id: string) => priorFileIds.add(id));
            if (meta?.vault_folder_paths) (meta.vault_folder_paths as string[]).forEach((p: string) => priorFolderPaths.add(p));
          }

          // Merge current request context with prior conversation files
          const currentContext = request.context || {};
          const { inline_files, ...contextFields } = currentContext;

          if (currentContext.vault_file_ids) currentContext.vault_file_ids.forEach(id => priorFileIds.add(id));
          if (currentContext.vault_folder_paths) currentContext.vault_folder_paths.forEach(p => priorFolderPaths.add(p));

          const mergedContext: Record<string, unknown> = { ...contextFields };
          if (priorFileIds.size > 0) mergedContext.vault_file_ids = Array.from(priorFileIds);
          if (priorFolderPaths.size > 0) mergedContext.vault_folder_paths = Array.from(priorFolderPaths);

          if (Object.keys(mergedContext).length > 0) {
            streamBody.context = mergedContext;
          }
          if (inline_files && inline_files.length > 0) {
            // Ensure all file content is serialized as strings — prevents [object Object]
            streamBody.inline_files = inline_files.map(f => ({
              ...f,
              filename: String(f.filename || ''),
              content_type: String(f.content_type || 'application/octet-stream'),
              content_base64: String(f.content_base64 || ''),
              size_bytes: typeof f.size_bytes === 'number' ? f.size_bytes : 0,
            }));
          }

          // Reasoning config (streaming_version defaults to v2 on backend)
          streamBody.enable_reasoning = true;
          streamBody.reasoning_budget_tokens = 8192;

          // Track message_start message_id for finalizeStream
          let serverMessageId: string | undefined;

          const connection = streamChat({
            url: chatApi.getStreamUrl(),
            body: streamBody,
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,

            // === message_start ===
            onMessageStart: (event) => {
              const msg = event.message || {};
              if (msg.id) serverMessageId = msg.id;

              // Start the stream with stream_id
              get().startStream(event.stream_id);

              // Handle conversation_id from message_start (backend sends it here)
              const realConvId = msg.conversation_id;
              if (realConvId && isTempConversation && realConvId !== conversationId) {
                const { conversations, messagesByConversation } = get();
                const tempMessages = messagesByConversation.get(conversationId) || [];
                const newMessagesByConversation = new Map(messagesByConversation);
                newMessagesByConversation.delete(conversationId);
                newMessagesByConversation.set(realConvId, tempMessages.map(m => ({ ...m, conversation_id: realConvId })));

                const newConversations = new Map(conversations);
                const tempConv = newConversations.get(conversationId);
                newConversations.delete(conversationId);
                newConversations.set(realConvId, {
                  ...(tempConv || { messages: [], created_at: new Date().toISOString(), updated_at: new Date().toISOString(), is_pinned: false }),
                  id: realConvId,
                  title: '',
                  agent_id: request.agent_id,
                });

                set({
                  conversations: newConversations,
                  messagesByConversation: newMessagesByConversation,
                  currentConversationId: realConvId,
                });
              }

              // Store model + agent info (message may be empty on first message_start)
              if (msg.model) {
                set((state) => ({
                  streaming: { ...state.streaming, modelId: msg.model },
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
              // overwriting concurrent state changes from the rAF batcher
              set((state) => {
                const activeBlocks = new Map(state.streaming.activeBlocks);
                activeBlocks.set(event.index, {
                  index: event.index,
                  type: block.type,
                  // Use index-suffixed tool_id to avoid dedup issues when backend
                  // reuses the same id for multiple tool calls (e.g. "vault_search")
                  ...(block.type === 'tool_use' && { tool_id: `${block.id}_${event.index}`, tool_name: block.name }),
                  ...(block.type === 'artifact' && { artifact_id: block.artifact_id }),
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

                // create_artifact tool calls are treated as artifacts, not regular tool cards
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
                        artifacts: state.streaming.artifacts.map(a =>
                          a.artifact_id === artifactId ? { ...a, content: artifactContent } : a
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
                  eventBus.emit('chat:open_doc_panel',artifactForPanel);
                  eventBus.emit('chat:artifact_content', { content: artifactContent });
                } else {
                  get().startToolCall(uniqueToolId, block.name, block.description);
                }
              } else if (block.type === 'artifact') {
                // artifact_id may not be known at start — use temp ID, replaced on content_block_stop
                const tempArtifactId = block.artifact_id || `temp-artifact-${Date.now()}`;
                get().startArtifactStream(
                  tempArtifactId,
                  block.artifact_type || 'document',
                  block.title || 'Artifact',
                  block.format || 'markdown',
                );
                const newArtifact = get().streaming.artifacts.find(a => a.artifact_id === tempArtifactId);
                if (newArtifact) {
                  eventBus.emit('chat:open_doc_panel', newArtifact as unknown as Record<string, unknown>);
                }
              }
            },

            // === content_block_delta ===
            onBlockDelta: (event) => {
              const delta = event.delta;
              const block = get().streaming.activeBlocks.get(event.index);

              if (delta.type === 'text_delta') {
                // text_delta ALWAYS goes to chat — never to artifact panel
                get().appendStreamChunk(delta.text);
              } else if (delta.type === 'artifact_content_delta') {
                // artifact_content_delta ALWAYS goes to artifact preview — never to chat
                if (block?.type === 'artifact' && block.artifact_id) {
                  get().appendArtifactChunk(block.artifact_id, delta.content);
                  eventBus.emit('chat:artifact_content', { content: delta.content });
                }
              } else if (delta.type === 'thinking_delta') {
                get().appendReasoningChunk(delta.thinking);
              } else if (delta.type === 'input_json_delta') {
                // Tool input JSON — accumulated but not rendered
              }
            },

            // === content_block_stop ===
            onBlockStop: (event) => {
              const block = get().streaming.activeBlocks.get(event.index);
              if (!block) return;

              if (block.type === 'thinking') {
                // Flush batcher so any pending thinking_delta chunks are committed
                streamingBatcher.flushSync();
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
                get().completeReasoning(get().streaming.reasoning.content);
              } else if (block.type === 'tool_use' && block.tool_id) {
                // create_artifact tools are tracked as artifacts, not tool calls
                if (block.tool_name === 'create_artifact') {
                  streamingBatcher.flushSync();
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
                      artifacts: state.streaming.artifacts.map(a =>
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
                          : a
                      ),
                    },
                  }));
                } else {
                  const success = (event.metadata.success as boolean) ?? true;
                  const error = event.metadata.error as string | undefined;
                  const durationMs = event.metadata.duration_ms as number | undefined;
                  const resultPreview = event.metadata.result_preview as string | undefined;
                  get().endToolCall(block.tool_id, success, resultPreview, error || undefined, durationMs);
                }
              } else if (block.type === 'artifact' && block.artifact_id) {
                // Flush batcher so any pending artifact text_delta chunks are committed
                streamingBatcher.flushSync();
                const realArtifactId = (event.metadata.artifact_id as string) || block.artifact_id;
                const downloadUrl = (event.metadata.download_url as string) || '';
                const previewUrl = event.metadata.preview_url as string | undefined;
                const sizeBytes = (event.metadata.size_bytes as number) || 0;
                const title = (event.metadata.title as string) || undefined;
                const format = (event.metadata.format as string) || undefined;

                // Update artifact_id from temp → real UUID, plus download metadata
                set((state) => ({
                  streaming: {
                    ...state.streaming,
                    artifacts: state.streaming.artifacts.map(a =>
                      a.artifact_id === block.artifact_id
                        ? {
                            ...a,
                            artifact_id: realArtifactId,
                            download_url: downloadUrl,
                            size_bytes: sizeBytes,
                            isStreaming: false,
                            ...(previewUrl ? { preview_url: previewUrl } : {}),
                            ...(title ? { title } : {}),
                            ...(format ? { format } : {}),
                          }
                        : a
                    ),
                  },
                }));
              }

              // Remove from active blocks
              set((state) => {
                const activeBlocks = new Map(state.streaming.activeBlocks);
                activeBlocks.delete(event.index);
                return { streaming: { ...state.streaming, activeBlocks } };
              });
            },

            // === message_delta ===
            onMessageDelta: (event) => {
              // Store stop reason + token usage + citations
              set((state) => ({
                streaming: {
                  ...state.streaming,
                  stopReason: event.delta.stop_reason,
                  tokenBreakdown: event.usage ? {
                    input_tokens: event.usage.input_tokens,
                    output_tokens: event.usage.output_tokens,
                    reasoning_tokens: (event.usage as any).reasoning_tokens,
                    total_tokens: (event.usage as any).total_tokens,
                  } : state.streaming.tokenBreakdown,
                  // Citations arrive in message_delta when source documents were analyzed
                  citations: event.delta.citations ?? state.streaming.citations,
                },
              }));

              if (event.delta.stop_reason === 'max_tokens') {
                console.warn('[ChatStore] Response truncated — LLM hit max token limit');
              }
            },

            // === message_stop ===
            onMessageStop: () => {
              // Force-flush any pending content/reasoning/artifact chunks that are
              // sitting in the rAF batcher. When all events arrive in a burst
              // (common after tool calls), message_stop fires synchronously before
              // the rAF has a chance to flush — losing the text content.
              streamingBatcher.flushSync();

              const finalContent = get().streaming.streamedContent;
              get().finalizeStream(serverMessageId || assistantMessageId, finalContent);
            },

            // === ping ===
            onPing: (event) => {
              get().setPing(event.sequence);

              // Batch processing progress heartbeats
              const toolProgress = event.tool_progress;
              if (toolProgress) {
                set((state) => ({
                  streaming: {
                    ...state.streaming,
                    toolCalls: state.streaming.toolCalls.map(tc =>
                      tc.tool_name === 'batch_process' && tc.status === 'running'
                        ? { ...tc, progress: toolProgress }
                        : tc
                    ),
                  },
                }));
              }
            },

            // === conversation_title (gateway event) ===
            onConversationTitle: (event) => {
              const realConversationId = event.conversation_id;
              if (!realConversationId) return;

              // If onMessageStart already migrated the conversation, just set the title.
              // Check if the real conversation already exists (migration done).
              const { conversations, currentConversationId: currentId } = get();
              const alreadyMigrated = conversations.has(realConversationId) || currentId === realConversationId;

              if (isTempConversation && !alreadyMigrated && realConversationId !== conversationId) {
                // First migration — move messages from temp to real conversation ID
                const { messagesByConversation } = get();
                const tempMessages = messagesByConversation.get(conversationId) || [];
                const newMessagesByConversation = new Map(messagesByConversation);
                newMessagesByConversation.delete(conversationId);
                newMessagesByConversation.set(realConversationId, tempMessages.map(m => ({ ...m, conversation_id: realConversationId })));

                const newConversations = new Map(conversations);
                const tempConv = newConversations.get(conversationId);
                newConversations.delete(conversationId);
                newConversations.set(realConversationId, {
                  ...(tempConv || { messages: [], created_at: new Date().toISOString(), updated_at: new Date().toISOString(), is_pinned: false }),
                  id: realConversationId,
                  title: event.title || '',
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
                const message = w.message || (
                  w.type === 'pii_in_output' && w.pii_types?.length
                    ? `This response may contain sensitive information: ${humanizePiiTypes(w.pii_types)}`
                    : 'Content safety warning'
                );
                get().addSafetyWarning({
                  type: w.type,
                  message,
                  severity: w.severity || 'warning',
                  pii_types: w.pii_types,
                });
              }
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

            // === error ===
            onError: (error) => {
              // Rate limit handling
              if (error.error_code === 'RATE_LIMITED' || error.error_code === 'RATE_LIMIT_EXCEEDED') {
                const retryAfter = error.retry_after_ms ? Math.ceil(error.retry_after_ms / 1000) : 60;
                set({
                  isSending: false,
                  error: `Too many requests. Please wait ${retryAfter}s.`,
                  streaming: initialStreamingState,
                  rateLimitRetryAfter: retryAfter,
                });
                setTimeout(() => {
                  if (get().rateLimitRetryAfter === retryAfter) {
                    set({ rateLimitRetryAfter: null, error: null });
                  }
                }, retryAfter * 1000);
                return;
              }

              const errorCode = error.error_code || 'STREAM_ERROR';
              const rawMessage = error.error_message || 'Stream error';
              console.error(`[ChatStore] Stream error: code=${errorCode} msg="${rawMessage}" recoverable=${error.recoverable} partial=${error.partial_content}`, error.details || '');

              const errorMsg = humanizeStreamError(rawMessage, errorCode);
              const keepPartialContent = error.partial_content && error.recoverable;

              // Update the assistant message
              const { messagesByConversation: currentMsgs, currentConversationId: convId, streaming: currentStreaming } = get();
              if (convId) {
                const msgs = currentMsgs.get(convId) || [];
                const hasContent = keepPartialContent && currentStreaming.streamedContent.length > 0;
                const updatedMsgs = new Map(currentMsgs);
                updatedMsgs.set(convId, msgs.map(m =>
                  m.message_id === assistantMessageId
                    ? {
                        ...m,
                        content: hasContent ? currentStreaming.streamedContent : '',
                        status: (hasContent ? 'sent' : 'failed') as 'sent' | 'failed',
                        metadata: {
                          ...m.metadata,
                          ...(hasContent ? { partial: true } : { error: errorMsg }),
                        },
                      }
                    : m
                ));
                set({
                  error: hasContent ? null : errorMsg,
                  streaming: initialStreamingState,
                  isSending: false,
                  messagesByConversation: updatedMsgs,
                });
              } else {
                set({
                  error: errorMsg,
                  streaming: initialStreamingState,
                  isSending: false,
                });
              }
            },
            signal: abortController.signal,
          });

          // Store abort controller for potential cancellation
          (get() as unknown as { _connection?: typeof connection })._connection = connection;
        } catch (error) {
          // Handle rate limiting with cooldown timer
          if (error instanceof RateLimitError) {
            const retryAfter = error.retryAfterSeconds || 60;
            set({
              isSending: false,
              error: `Too many requests. Please wait ${retryAfter}s.`,
              streaming: initialStreamingState,
              rateLimitRetryAfter: retryAfter,
            });
            // Auto-clear cooldown after retry period
            setTimeout(() => {
              if (get().rateLimitRetryAfter === retryAfter) {
                set({ rateLimitRetryAfter: null, error: null });
              }
            }, retryAfter * 1000);
            return;
          }
          set({
            isSending: false,
            error: (error as Error).message,
            streaming: initialStreamingState,
          });
          if (!isSilentError(error)) throw error;
        }
      },

      regenerateMessage: async (messageId: string) => {
        const { currentConversationId } = get();
        if (!currentConversationId) return;

        set({ isSending: true, error: null });

        try {
          await chatApi.regenerateMessage(currentConversationId, messageId);
          set({ isSending: false });
        } catch (error) {
          set({ isSending: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      editMessage: async (messageId: string, newContent: string) => {
        const { currentConversationId, messagesByConversation } = get();
        if (!currentConversationId) return;

        const messages = messagesByConversation.get(currentConversationId) || [];
        const messageIndex = messages.findIndex((m) => m.message_id === messageId);
        if (messageIndex === -1) return;

        // Truncate: keep messages up to and including the edited one, update its content
        const updatedMessages = messages.slice(0, messageIndex + 1).map((m, idx) =>
          idx === messageIndex ? { ...m, content: newContent } : m
        );

        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(currentConversationId, updatedMessages);
        set({ messagesByConversation: newMessagesByConversation });

        // Skip temp conversations — backend doesn't know about them yet
        const isTempConversation = currentConversationId.startsWith('temp-');

        // Notify backend about the edit (fire-and-forget — the SSE stream is the real response)
        if (!isTempConversation) {
          chatApi.editMessage(currentConversationId, messageId, newContent).catch(() => {
            // Best-effort: backend edit may fail for temp messages or if the message
            // was created during a temp conversation that hasn't been mapped yet.
            // The resend below will still produce a correct response.
          });
        }

        // Find agent context from the conversation or the original message
        const agentId = messages[messageIndex].metadata?.agent_id
          || messages.find((m) => m.role === 'assistant' && m.metadata?.agent_id)?.metadata?.agent_id;
        const context = messages[messageIndex].metadata?.context;

        // Resend via SSE stream to get a new assistant response
        // _skipUserMessage prevents duplicate user message since we already updated it above
        await get().sendMessage({
          content: newContent,
          agent_id: agentId,
          context,
          _skipUserMessage: true,
        });
      },

      deleteMessage: async (messageId: string) => {
        const { currentConversationId, messagesByConversation } = get();
        if (!currentConversationId) return;

        const messages = messagesByConversation.get(currentConversationId) || [];
        const messageIndex = messages.findIndex((m) => m.message_id === messageId);
        if (messageIndex === -1) return;

        // Optimistic delete - API doesn't support individual message deletion
        const newMessages = messages.filter((m) => m.message_id !== messageId);
        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(currentConversationId, newMessages);
        set({ messagesByConversation: newMessagesByConversation });
      },

      // =====================================================================
      // STREAMING ACTIONS
      // =====================================================================

      appendStreamChunk: (chunk: string) => {
        streamingBatcher.content(chunk);
      },

      startStream: (streamId: string) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            streamId,
          },
        }));
      },

      addToolCall: (toolCall) => {
        // Deduplicate — same tool_id should not appear twice
        if (get().streaming.toolCalls.some((tc) => tc.tool_id === toolCall.tool_id)) {
          set((state) => ({
            streaming: { ...state.streaming, activeToolId: toolCall.tool_id },
          }));
          return;
        }
        const newTool: ToolCallState = {
          tool_id: toolCall.tool_id,
          tool_name: toolCall.tool_name,
          status: toolCall.status,
          started_at: toolCall.started_at,
          description: toolCall.description,
          reasoning: toolCall.reasoning,
          result_chunks: [],
        };
        set((state) => ({
          streaming: {
            ...state.streaming,
            toolCalls: [...state.streaming.toolCalls, newTool],
            activeToolId: toolCall.tool_id,
            segments: [...state.streaming.segments, { type: 'tool_call' as const, tool_id: toolCall.tool_id }],
          },
        }));
      },

      updateToolCall: (toolId: string, updates: Partial<ToolCallState>) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            toolCalls: state.streaming.toolCalls.map((tc) =>
              tc.tool_id === toolId ? { ...tc, ...updates } : tc
            ),
          },
        }));
      },

      startToolCall: (toolId: string, toolName: string, description?: string) => {
        get().addToolCall({
          tool_id: toolId,
          tool_name: toolName,
          status: 'running',
          started_at: new Date().toISOString(),
          description,
        });
      },

      endToolCall: (toolId: string, success: boolean, resultPreview?: string, error?: string, durationMs?: number) => {
        // Defensive: if content_block_start was missed, create a retroactive tool card
        const exists = get().streaming.toolCalls.some(tc => tc.tool_id === toolId);
        if (!exists) {
          get().addToolCall({
            tool_id: toolId,
            tool_name: 'unknown_tool',
            status: 'running',
            started_at: new Date().toISOString(),
          });
        }
        get().updateToolCall(toolId, {
          status: success ? 'completed' : 'failed',
          result_preview: resultPreview,
          error,
          duration_ms: durationMs,
        });
      },

      appendToolResult: (toolId: string, content: string) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            toolCalls: state.streaming.toolCalls.map((tc) =>
              tc.tool_id === toolId
                ? { ...tc, result_chunks: [...(tc.result_chunks || []), content] }
                : tc
            ),
          },
        }));
      },

      // Artifact streaming: start a new streaming artifact
      startArtifactStream: (artifactId: string, type: string, title: string, format: string) => {
        const newArtifact: StreamingArtifact = {
          artifact_id: artifactId,
          type,
          title,
          content: '',
          format,
          isStreaming: true,
        };
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: [...state.streaming.artifacts, newArtifact],
          },
        }));

        // Open DocPanel immediately so user sees content stream in
        eventBus.emit('chat:open_doc_panel',{
          artifact_id: artifactId,
          type,
          title,
          content: '',
          format,
        });
      },

      // Artifact streaming: append content chunk
      appendArtifactChunk: (artifactId: string, content: string) => {
        // Defensive: if artifact_start was missed, create a placeholder
        const exists = get().streaming.artifacts.some(a => a.artifact_id === artifactId);
        if (!exists) {
          get().startArtifactStream(artifactId, 'document', 'Loading...', 'markdown');
        }
        streamingBatcher.artifact(artifactId, content);
      },

      // Artifact streaming: mark complete with download URL
      completeArtifact: (artifactId: string, downloadUrl: string, sizeBytes: number, format?: string) => {
        set((state) => {
          const artifacts = state.streaming.artifacts.map((a) => {
            if (a.artifact_id !== artifactId) return a;
            const isFallback = format === 'markdown' && a.format !== 'markdown';
            return {
              ...a,
              isStreaming: false,
              download_url: downloadUrl,
              size_bytes: sizeBytes,
              ...(format ? { format } : {}),
              ...(isFallback ? { fallback: true } : {}),
            };
          });
          return { streaming: { ...state.streaming, artifacts } };
        });

        // Final update to DocPanel with download URL
        const artifact = get().streaming.artifacts.find((a) => a.artifact_id === artifactId);
        if (artifact) {
          eventBus.emit('chat:open_doc_panel',{
            artifact_id: artifactId,
            type: artifact.type,
            title: artifact.title,
            content: artifact.content,
            format: artifact.format,
          });
        }
      },

      // Legacy: complete artifact in single event
      addArtifact: (artifact: StreamingArtifact) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: [...state.streaming.artifacts, artifact],
          },
        }));
        
        // Auto-open DocPanel when artifact streams in
        eventBus.emit('chat:open_doc_panel',{
          artifact_id: artifact.artifact_id,
          type: artifact.type,
          title: artifact.title,
          content: artifact.content,
          format: artifact.format,
        });
      },

      // Artifact error: artifact generation failed
      handleArtifactError: (artifactId: string, errorMessage: string) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: state.streaming.artifacts.map((a) =>
              a.artifact_id === artifactId
                ? { ...a, isStreaming: false }
                : a
            ),
          },
        }));
        if (process.env.NODE_ENV === 'development') {
          console.warn(`[ChatStore] Artifact ${artifactId} failed: ${errorMessage}`);
        }
      },

      // Safety warnings
      addSafetyWarning: (warning) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            safetyWarnings: [...state.streaming.safetyWarnings, warning],
          },
        }));
      },

      // Token breakdown (from message_delta.usage)
      setTokenBreakdown: (breakdown) => {
        set((state) => ({
          streaming: { ...state.streaming, tokenBreakdown: breakdown },
        }));
      },

      // Agent info from message_start
      setAgentInfo: (info) => {
        set((state) => ({
          streaming: { ...state.streaming, agentInfo: info },
        }));
      },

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
        const durationMs = streaming.streamStartedAt ? Date.now() - streaming.streamStartedAt : undefined;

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
                  // Persist tool calls (including input args)
                  tool_calls: toolCalls.length > 0
                    ? toolCalls.map(tc => ({ tool_id: tc.tool_id, tool_name: tc.tool_name, status: tc.status, description: tc.description, reasoning: tc.reasoning, result_preview: tc.result_preview, error: tc.error, duration_ms: tc.duration_ms, input: tc.expression || undefined }))
                    : undefined,
                  // Persist artifacts
                  artifacts: artifacts.length > 0
                    ? artifacts.map(a => ({ artifact_id: a.artifact_id, type: a.type, title: a.title, format: a.format, artifact_type: a.type, download_url: a.download_url, size_bytes: a.size_bytes }))
                    : undefined,
                  // Persist agent info
                  agent_info: agentInfo || msg.metadata?.agent_info,
                  // Persist reasoning (collapsible disclosure)
                  reasoning: reasoning.content || msg.metadata?.reasoning,
                  reasoning_label: reasoning.content
                    ? reasoning.content.split(/[.!?]\s/)[0]?.slice(0, 80) || undefined
                    : msg.metadata?.reasoning_label,
                  // Persist ordered segments for interleaved rendering
                  segments: segments.length > 0 ? segments : undefined,
                  // Persist safety warnings
                  safety_warnings: safetyWarnings.length > 0 ? safetyWarnings : msg.metadata?.safety_warnings,
                  // Persist token breakdown
                  token_breakdown: tokenBreakdown ?? msg.metadata?.token_breakdown,
                  // Persist stop reason
                  stop_reason: stopReason || undefined,
                  // Persist duration (time from stream start to finish)
                  duration_ms: durationMs,
                  // Persist citations as CitationReference[] for inline rendering
                  citations: citations.length > 0
                    ? citations.map(c => ({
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
                },
              }
            : msg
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

      cancelStream: async () => {
        const { streaming } = get();
        const streamId = streaming.streamId;
        
        // Abort client-side connection
        const connection = (get() as unknown as { _connection?: { abort: () => void } })
          ._connection;
        if (connection) {
          connection.abort();
        }

        // Call cancel API if we have a stream ID
        if (streamId) {
          try {
            await chatApi.cancelStream(streamId);
          } catch (error) {
            // Log but don't throw - client already aborted
            console.warn('[ChatStore] Failed to cancel stream on server:', (error as Error).message);
          }
        }

        set({
          streaming: initialStreamingState,
          isSending: false,
        });
      },

      // Reasoning actions (thinking blocks start implicitly from first thinking_delta)

      appendReasoningChunk: (content) => {
        streamingBatcher.reasoning(content);
      },

      completeReasoning: (fullText) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            reasoning: {
              ...state.streaming.reasoning,
              isStreaming: false,
              content: fullText || state.streaming.reasoning.content,
              isExpanded: false,
            },
          },
        }));
      },

      toggleReasoningExpanded: () => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            reasoning: {
              ...state.streaming.reasoning,
              isExpanded: !state.streaming.reasoning.isExpanded,
            },
          },
        }));
      },

      // System actions
      setStalled: (isStalled) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            system: {
              ...state.streaming.system,
              isStalled,
            },
          },
        }));
      },

      setPing: (sequence) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            system: {
              ...state.streaming.system,
              isStalled: false,
              lastPingSeq: sequence,
            },
          },
        }));
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }; },
    { name: 'ChatStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectConversation = (conversationId: string) => (state: ChatStore) =>
  state.conversations.get(conversationId);

export const selectCurrentConversation = (state: ChatStore) => {
  if (!state.currentConversationId) return null;
  return state.conversations.get(state.currentConversationId) || null;
};

export const selectConversationMessages = (conversationId: string) => (state: ChatStore) =>
  state.messagesByConversation.get(conversationId) || [];

export const selectCurrentMessages = (state: ChatStore) => {
  if (!state.currentConversationId) return [];
  return state.messagesByConversation.get(state.currentConversationId) || [];
};

export const selectConversationsList = (state: ChatStore) => {
  return Array.from(state.conversations.values()).sort((a, b) => {
    // Pinned first, then by updated_at
    if (a.is_pinned && !b.is_pinned) return -1;
    if (!a.is_pinned && b.is_pinned) return 1;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });
};

export const selectIsStreaming = (state: ChatStore) => state.streaming.isStreaming;
export const selectStreamedContent = (state: ChatStore) => state.streaming.streamedContent;
export const selectStreamingConversationId = (state: ChatStore) =>
  state.streaming.isStreaming ? state.currentConversationId : null;

// =============================================================================
// EVENT LISTENERS
// =============================================================================

// Listen for workspace changes
eventBus.on('workspace:changed', () => {
  useChatStore.getState().reset();
});

// Listen for logout
eventBus.on('auth:logout', () => {
  useChatStore.getState().reset();
});
