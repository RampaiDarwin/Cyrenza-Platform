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
import { useAuthStore } from '@/stores/auth';
import { useUIStore } from '@/stores/ui';
import type {
  ChatStore,
  ChatState,
  Message,
  Conversation,
  SendMessageRequest,
  StreamingArtifact,
  ToolCallState,
  PlanStep,
} from './types';
import { initialStreamingState } from './types';
import { isSilentError } from '@/lib/api/errors';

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
};

// =============================================================================
// HELPERS
// =============================================================================

function generateTempId(): string {
  return `temp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// =============================================================================
// STORE
// =============================================================================

export const useChatStore = create<ChatStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // CONVERSATION ACTIONS
      // =====================================================================

      fetchConversations: async (limit = 20) => {
        // Skip if not authenticated (prevents race condition on startup)
        const token = useAuthStore.getState().accessToken;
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
          const { messagesByConversation } = get();
          const messages = messagesByConversation.get(conversationId);

          // Fetch messages if not loaded yet
          if (!messages || messages.length === 0) {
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

        try {
          await chatApi.deleteConversation(conversationId);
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
        let conversationId = currentConversationId;

        // Create local conversation if needed
        if (!conversationId) {
          conversationId = get().createConversation();
        }
        
        // Check if this is a temp conversation (starts with 'temp-')
        const isTempConversation = conversationId.startsWith('temp-');

        set({ isSending: true, error: null });

        // Create optimistic user message
        const tempMessageId = generateTempId();
        const userMessage: Message = {
          message_id: tempMessageId,
          conversation_id: conversationId,
          role: 'user',
          content: request.content,
          created_at: new Date().toISOString(),
          status: 'sending',
        };

        // Add user message optimistically
        const messages = messagesByConversation.get(conversationId) || [];
        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(conversationId, [...messages, userMessage]);
        set({ messagesByConversation: newMessagesByConversation });

        try {
          // Start streaming
          const assistantMessageId = generateTempId();
          set({
            streaming: {
              ...initialStreamingState,
              isStreaming: true,
              currentMessageId: assistantMessageId,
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
          const token = useAuthStore.getState().accessToken;

          // Use streamChat from streaming module with ALL handlers
          const abortController = new AbortController();
          
          // Build request body matching backend ChatCompletionsRequest schema
          // model and agent_id are SEPARATE fields in the backend
          const streamBody: Record<string, unknown> = {
            messages: [{ role: 'user', content: request.content }],
            stream: true,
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
          
          const connection = streamChat({
            url: chatApi.getStreamUrl(),
            body: streamBody,
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            // Stream lifecycle
            onStreamStart: (event) => {
              if (event.stream_id) {
                get().startStream(event.stream_id, event.conversation_id || '');
              }
              // Store the model being used (from backend stream_start event)
              if (event.model) {
                set((state) => ({
                  streaming: { ...state.streaming, activeModel: event.model },
                }));
              }
              // Extract agent info from stream_start if available
              if (event.agent_id) {
                get().setAgentSelected({
                  agent_id: event.agent_id,
                  agent_name: event.agent_id,
                  agent_type: 'general',
                  confidence: 1.0,
                  reason: 'assigned',
                });
              }
            },
            // Content streaming
            onChunk: (chunk) => {
              get().appendStreamChunk(chunk.content);
            },
            // Reasoning with stage support
            onThinking: (thinking) => {
              get().setThinking(thinking.phase ?? null, thinking.text || undefined, thinking.progress);
            },
            // Plan updates (multi-step reasoning)
            onPlanUpdate: (plan) => {
              const currentStepId = typeof plan.current_step === 'string' 
                ? plan.current_step 
                : plan.steps[plan.current_step as number]?.step_id;
              get().updatePlan({
                version: plan.version,
                steps: plan.steps,
                currentStepId,
                status: plan.status,
              });
              
              // Extract agent info from plan_title (format: "Agent: <AgentName>")
              if (plan.plan_title && !get().streaming.agentRouting?.selectedAgent) {
                const agentMatch = plan.plan_title.match(/^Agent:\s*(.+)$/i);
                if (agentMatch) {
                  const agentName = agentMatch[1].trim();
                  get().setAgentSelected({
                    agent_id: agentName.toLowerCase().replace(/\s+/g, '-'),
                    agent_name: agentName,
                    agent_type: 'general',
                    confidence: 1.0,
                    reason: `Assigned from plan: ${plan.plan_title}`,
                  });
                }
              }
            },
            // Tool execution (new handlers)
            onToolCallStart: (tool) => {
              get().startToolCall(tool.tool_id, tool.tool_name, tool.context_message);
            },
            onToolResultChunk: (chunk) => {
              get().appendToolResult(chunk.tool_id, chunk.content);
            },
            onToolCallEnd: (tool) => {
              get().endToolCall(tool.tool_id, tool.success, tool.result_preview, tool.error, tool.duration_ms);
            },
            // Legacy: complete artifact in single event
            onArtifact: (artifact) => {
              get().addArtifact({
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                content: artifact.content,
                format: artifact.format,
                isStreaming: false,
              });
            },
            // Streaming artifact: start
            onArtifactStart: (artifact) => {
              get().startArtifactStream({
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                format: artifact.format,
              });
            },
            // Streaming artifact: token
            onArtifactToken: (artifactId, token) => {
              get().appendArtifactToken(artifactId, token);
            },
            // Streaming artifact: complete
            onArtifactDone: (artifact) => {
              get().finalizeArtifact({
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                content: artifact.content,
                format: artifact.format,
                isStreaming: false,
              });
            },
            // Agent routing: system is selecting an agent
            onAgentRouting: (routing) => {
              get().setAgentRouting({
                candidates: routing.candidates,
                strategy: routing.strategy,
              });
            },
            // Agent routing: agent has been selected
            onAgentSelected: (agent) => {
              get().setAgentSelected({
                agent_id: agent.agent_id,
                agent_name: agent.agent_name,
                agent_type: agent.agent_type,
                confidence: agent.confidence,
                reason: agent.reason,
              });
            },
            onCitation: (citation) => {
              // Legacy citation event - add to provenance sources
              get().setProvenance([...get().streaming.citations.sources, {
                source_id: citation.source_id,
                title: citation.source_title,
                source_type: 'document',
                location: { 
                  page: citation.page,
                  text_excerpt: citation.text || '',
                },
              }]);
            },
            // Reasoning events (4)
            onReasoningStart: (reasoning) => {
              get().startReasoning(reasoning.reasoning_type);
            },
            onReasoningChunk: (chunk) => {
              get().appendReasoningChunk(chunk.content);
            },
            onReasoningComplete: (reasoning) => {
              get().completeReasoning(reasoning.full_text);
            },
            // Search/RAG events (3)
            onSearchStart: (search) => {
              get().startSearch(search.query);
            },
            onSearchResult: (result) => {
              get().addSearchResult(result);
            },
            onSearchComplete: (search) => {
              get().completeSearch(search.total_found, search.duration_ms);
            },
            // Summary events (3)
            onSummaryStart: (summary) => {
              get().startSummary(summary.document_title || 'Summary');
            },
            onSummaryChunk: (chunk) => {
              get().appendSummaryChunk(chunk.content);
            },
            onSummaryComplete: () => {
              get().completeSummary();
            },
            // Provenance & Citation events (3)
            onProvenance: (provenance) => {
              get().setProvenance(provenance.sources);
            },
            onCitationInline: (citation) => {
              get().addInlineCitation(citation.marker, {
                marker: citation.marker,
                source_id: citation.source.source_id,
                title: citation.source.title,
                source_type: citation.source.source_type,
                location: citation.source.location,
              });
            },
            onCitationMap: (citationMap) => {
              get().setCitationMap(citationMap.citations);
            },
            // Artifact events (5) - new handlers
            onArtifactChunk: (chunk) => {
              get().appendArtifactChunk(chunk.artifact_id, chunk.content);
            },
            onArtifactProgress: (progress) => {
              get().updateArtifactProgress(progress.artifact_id, progress);
            },
            onArtifactComplete: (artifact) => {
              get().completeArtifact(artifact.artifact_id, artifact.download_url, artifact.preview_url);
            },
            onArtifactError: (error) => {
              get().setArtifactError(error.artifact_id, error);
            },
            // System events (4)
            onContextUsed: (context) => {
              get().setContextInfo(context.total_tokens, context.element_count);
            },
            onRateLimitWarning: (warning) => {
              const usagePercent = (warning.current_usage / warning.max_limit) * 100;
              get().setRateLimitWarning(warning.message, usagePercent);
            },
            // Conversation title auto-generation
            onConversationTitle: (event) => {
              // Update the conversation title in sidebar
              // Use the real conversation ID if available, otherwise the current one
              const targetConversationId = event.conversation_id || 
                (isTempConversation ? conversationId : event.conversation_id);
              
              if (targetConversationId) {
                get().setConversationTitleFromStream(targetConversationId, event.title);
              }
            },
            onDone: (done) => {
              const realConversationId = done.conversation_id;
              
              // If we were using a temp conversation, create the real one in sidebar
              if (isTempConversation && realConversationId && realConversationId !== conversationId) {
                const { conversations, messagesByConversation, streaming } = get();
                
                // Get the temp messages (temp conversation is not in sidebar)
                const tempMessages = messagesByConversation.get(conversationId) || [];
                
                // Create new maps
                const newConversations = new Map(conversations);
                const newMessagesByConversation = new Map(messagesByConversation);
                
                // Remove temp conversation messages
                newMessagesByConversation.delete(conversationId);
                
                // Get title from pending or use empty (will show fallback)
                const pendingTitle = streaming.pendingTitle;
                const title = (pendingTitle?.conversationId === realConversationId) 
                  ? pendingTitle.title 
                  : '';
                
                // Create real conversation in sidebar (first time it appears!)
                newConversations.set(realConversationId, {
                  id: realConversationId,
                  title,
                  agent_id: request.agent_id,
                  messages: [],
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                  is_pinned: false,
                });
                
                // Update messages with real conversation_id
                const updatedMessages = tempMessages.map(msg => ({
                  ...msg,
                  conversation_id: realConversationId,
                }));
                newMessagesByConversation.set(realConversationId, updatedMessages);
                
                set({
                  conversations: newConversations,
                  messagesByConversation: newMessagesByConversation,
                  currentConversationId: realConversationId,
                });
                
                console.log(`✅ [ChatStore] Created conversation ${realConversationId} in sidebar with title: "${title}"`);
              }
              
              get().finalizeStream(done.message_id || assistantMessageId, get().streaming.streamedContent);
            },
            onError: (error) => {
              set({
                error: error.message || 'Stream error',
                streaming: initialStreamingState,
                isSending: false,
              });
            },
            signal: abortController.signal,
          });

          // Store abort controller for potential cancellation
          (get() as unknown as { _connection?: typeof connection })._connection = connection;
        } catch (error) {
          set({
            isSending: false,
            error: (error as Error).message,
            streaming: initialStreamingState,
          });
          if (!isSilentError(error)) throw error;
        }
      },

      regenerateMessage: async (_messageId: string) => {
        const { currentConversationId } = get();
        if (!currentConversationId) return;

        set({ isSending: true, error: null });

        try {
          await chatApi.regenerateMessage(currentConversationId);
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

        // Update the message content locally
        const updatedMessages = messages.slice(0, messageIndex + 1).map((m, idx) =>
          idx === messageIndex ? { ...m, content: newContent } : m
        );

        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(currentConversationId, updatedMessages);
        set({ messagesByConversation: newMessagesByConversation });

        // Resend the message to get a new response
        const agentId = messages[messageIndex].metadata?.agent_id;
        await get().sendMessage({
          content: newContent,
          agent_id: agentId,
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
        const { streaming, currentConversationId, messagesByConversation } = get();
        if (!streaming.isStreaming || !currentConversationId) return;

        const newContent = streaming.streamedContent + chunk;

        // Single atomic set() — updates streaming content AND message in one render
        const messages = messagesByConversation.get(currentConversationId) || [];
        const updatedMessages = messages.map((msg) =>
          msg.message_id === streaming.currentMessageId ? { ...msg, content: newContent } : msg
        );
        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(currentConversationId, updatedMessages);

        set({
          streaming: { ...streaming, streamedContent: newContent },
          messagesByConversation: newMessagesByConversation,
        });
      },

      setThinking: (phase, text, progress) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            thinking: {
              isThinking: phase !== null,
              phase: phase ?? null,
              text: text ?? null,
              progress: progress ?? null,
            },
          },
        }));
      },

      // Legacy thinking for backward compat
      setThinkingLegacy: (thinking: string | null) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            thinking: {
              isThinking: !!thinking,
              phase: null,
              text: thinking,
              progress: null,
            },
          },
        }));
      },

      updatePlan: (plan) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            plan: {
              version: plan.version,
              steps: plan.steps,
              currentStepId: plan.currentStepId || null,
              status: plan.status,
              isExpanded: state.streaming.plan?.isExpanded ?? true,
            },
          },
        }));
      },

      updatePlanStep: (stepId: string, updates: Partial<PlanStep>) => {
        set((state) => {
          if (!state.streaming.plan) return state;
          
          return {
            streaming: {
              ...state.streaming,
              plan: {
                ...state.streaming.plan,
                steps: state.streaming.plan.steps.map((step) =>
                  step.step_id === stepId ? { ...step, ...updates } : step
                ),
                currentStepId: updates.status === 'running' ? stepId : state.streaming.plan.currentStepId,
              },
            },
          };
        });
      },

      togglePlanExpanded: () => {
        set((state) => {
          if (!state.streaming.plan) return state;
          return {
            streaming: {
              ...state.streaming,
              plan: {
                ...state.streaming.plan,
                isExpanded: !state.streaming.plan.isExpanded,
              },
            },
          };
        });
      },

      startStream: (streamId: string, conversationId: string) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            streamId,
          },
          currentConversationId: conversationId || state.currentConversationId,
        }));
      },

      addToolCall: (toolCall) => {
        const newTool: ToolCallState = {
          tool_id: toolCall.tool_id,
          tool_name: toolCall.tool_name,
          status: toolCall.status,
          started_at: toolCall.started_at,
          result_chunks: [],
        };
        set((state) => ({
          streaming: {
            ...state.streaming,
            toolCalls: [...state.streaming.toolCalls, newTool],
            activeToolId: toolCall.tool_id,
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

      // Legacy: complete artifact in single event
      addArtifact: (artifact: StreamingArtifact) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: [...state.streaming.artifacts, artifact],
          },
        }));
        
        // Auto-open DocPanel when artifact streams in
        useUIStore.getState().openDocPanel({
          artifact_id: artifact.artifact_id,
          type: artifact.type,
          title: artifact.title,
          content: artifact.content,
          format: artifact.format,
        });
      },

      // Streaming artifact: start
      startArtifactStream: (artifact) => {
        const streamingArtifact: StreamingArtifact = {
          artifact_id: artifact.artifact_id,
          type: artifact.type,
          title: artifact.title,
          format: artifact.format,
          content: '',
          isStreaming: true,
        };
        
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: [...state.streaming.artifacts, streamingArtifact],
            streamingArtifactId: artifact.artifact_id,
          },
        }));
        
        // Open DocPanel immediately so user sees content building
        useUIStore.getState().openDocPanel({
          artifact_id: artifact.artifact_id,
          type: artifact.type,
          title: artifact.title,
          content: '',
          format: artifact.format,
        });
      },

      // Streaming artifact: append token
      appendArtifactToken: (artifactId: string, token: string) => {
        set((state) => {
          const artifacts = state.streaming.artifacts.map((a) =>
            a.artifact_id === artifactId
              ? { ...a, content: a.content + token }
              : a
          );
          
          return {
            streaming: {
              ...state.streaming,
              artifacts,
            },
          };
        });
        
        // Update DocPanel content in real-time
        const artifact = get().streaming.artifacts.find((a) => a.artifact_id === artifactId);
        if (artifact) {
          useUIStore.getState().setDocPanelContent(artifact.content + token);
        }
      },

      // Streaming artifact: complete
      finalizeArtifact: (artifact: StreamingArtifact) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: state.streaming.artifacts.map((a) =>
              a.artifact_id === artifact.artifact_id
                ? { ...artifact, isStreaming: false }
                : a
            ),
            streamingArtifactId: null,
          },
        }));
        
        // Update DocPanel with final content
        useUIStore.getState().setSelectedDocument({
          artifact_id: artifact.artifact_id,
          type: artifact.type,
          title: artifact.title,
          content: artifact.content,
          format: artifact.format,
        });
      },

      // Citation actions (3 events)
      setProvenance: (sources) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            citations: {
              ...state.streaming.citations,
              sources,
            },
          },
        }));
      },

      addInlineCitation: (marker, citation) => {
        set((state) => {
          const newInlineCitations = new Map(state.streaming.citations.inlineCitations);
          newInlineCitations.set(marker, citation);
          return {
            streaming: {
              ...state.streaming,
              citations: {
                ...state.streaming.citations,
                inlineCitations: newInlineCitations,
              },
            },
          };
        });
      },

      setCitationMap: (citationMap) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            citations: {
              ...state.streaming.citations,
              citationMap,
            },
          },
        }));
      },

      toggleCitationPanel: () => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            citations: {
              ...state.streaming.citations,
              isPanelOpen: !state.streaming.citations.isPanelOpen,
            },
          },
        }));
      },

      selectCitation: (citation) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            citations: {
              ...state.streaming.citations,
              selectedCitation: citation,
            },
          },
        }));
      },

      // Legacy addCitation for backward compat - adds to sources
      addCitation: (citation) => {
        const source = {
          source_id: citation.source_id,
          title: citation.source_title,
          source_type: 'document' as const,
          location: { 
            page: citation.page,
            text_excerpt: citation.text || '',
          },
        };
        set((state) => ({
          streaming: {
            ...state.streaming,
            citations: {
              ...state.streaming.citations,
              sources: [...state.streaming.citations.sources, source],
            },
          },
        }));
      },

      // Agent routing: system is selecting an agent
      setAgentRouting: (routing) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            agentRouting: {
              isRouting: true,
              candidates: routing.candidates,
              strategy: routing.strategy,
            },
          },
        }));
      },

      // Agent routing: agent has been selected
      setAgentSelected: (agent) => {
        const { currentConversationId, messagesByConversation, streaming } = get();

        set((state) => ({
          streaming: {
            ...state.streaming,
            agentRouting: {
              isRouting: false,
              ...state.streaming.agentRouting,
              selectedAgent: {
                agent_id: agent.agent_id,
                agent_name: agent.agent_name,
                agent_type: agent.agent_type,
                confidence: agent.confidence,
                reason: agent.reason,
              },
            },
          },
        }));

        // Persist agent info onto the in-flight assistant message so it
        // survives after streaming state is reset.
        if (currentConversationId && streaming.currentMessageId) {
          const messages = messagesByConversation.get(currentConversationId) || [];
          const updated = messages.map((msg) =>
            msg.message_id === streaming.currentMessageId
              ? {
                  ...msg,
                  metadata: {
                    ...msg.metadata,
                    agent_id: agent.agent_id,
                    agent_name: agent.agent_name,
                    agent_type: agent.agent_type,
                  },
                }
              : msg
          );
          const newMap = new Map(messagesByConversation);
          newMap.set(currentConversationId, updated);
          set({ messagesByConversation: newMap });
        }

        // Emit event for UI components that want to show agent selection
        eventBus.emit('chat:agent_selected', {
          agentId: agent.agent_id,
          agentName: agent.agent_name,
          agentType: agent.agent_type,
          confidence: agent.confidence,
        });
      },

      finalizeStream: (messageId: string, fullContent: string) => {
        const { currentConversationId, messagesByConversation, streaming } = get();
        if (!currentConversationId) return;

        // Capture agent info, model, and indicators before streaming state is reset
        const agentInfo = streaming.agentRouting?.selectedAgent;
        const activeModel = streaming.activeModel;
        const toolCalls = streaming.toolCalls;
        const artifacts = streaming.artifacts;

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
                  agent_type: agentInfo?.agent_type ?? msg.metadata?.agent_type,
                  agent_id: agentInfo?.agent_id ?? msg.metadata?.agent_id,
                  model: activeModel ?? msg.metadata?.model,
                  // Persist streaming indicators so they survive after stream ends
                  tool_calls: toolCalls.length > 0
                    ? toolCalls.map(tc => ({ tool_id: tc.tool_id, tool_name: tc.tool_name, status: tc.status }))
                    : undefined,
                  artifacts: artifacts.length > 0
                    ? artifacts.map(a => ({ artifact_id: a.artifact_id, type: a.type, title: a.title, format: a.format }))
                    : undefined,
                },
              }
            : msg
        );

        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(currentConversationId, updatedMessages);

        set({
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

      // =====================================================================
      // NEW STREAMING ACTIONS (25 SSE Events)
      // =====================================================================

      // Reasoning actions (4 events)
      startReasoning: (type) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            reasoning: {
              isStreaming: true,
              type,
              content: '',
              chunks: [],
              isExpanded: false,
            },
          },
        }));
      },

      appendReasoningChunk: (content) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            reasoning: {
              ...state.streaming.reasoning,
              content: state.streaming.reasoning.content + content,
              chunks: [...state.streaming.reasoning.chunks, content],
            },
          },
        }));
      },

      completeReasoning: (fullText) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            reasoning: {
              ...state.streaming.reasoning,
              isStreaming: false,
              content: fullText,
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

      // Tool actions (4 events)
      startToolCall: (toolId, toolName, contextMessage) => {
        const newTool: ToolCallState = {
          tool_id: toolId,
          tool_name: toolName,
          status: 'running',
          context_message: contextMessage,
          result_chunks: [],
          started_at: new Date().toISOString(),
        };
        set((state) => ({
          streaming: {
            ...state.streaming,
            toolCalls: [...state.streaming.toolCalls, newTool],
            activeToolId: toolId,
          },
        }));
      },

      appendToolResult: (toolId, content) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            toolCalls: state.streaming.toolCalls.map((tc) =>
              tc.tool_id === toolId
                ? { ...tc, result_chunks: [...tc.result_chunks, content] }
                : tc
            ),
          },
        }));
      },

      endToolCall: (toolId, success, resultPreview, error, durationMs) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            toolCalls: state.streaming.toolCalls.map((tc) =>
              tc.tool_id === toolId
                ? {
                    ...tc,
                    status: success ? 'completed' : 'failed',
                    result_preview: resultPreview,
                    error,
                    duration_ms: durationMs,
                    completed_at: new Date().toISOString(),
                  }
                : tc
            ),
            activeToolId: null,
          },
        }));
      },

      // Search actions (3 events)
      startSearch: (query) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            search: {
              isSearching: true,
              query,
              results: [],
              stats: null,
            },
          },
        }));
      },

      addSearchResult: (result) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            search: {
              ...state.streaming.search,
              results: [...state.streaming.search.results, result],
            },
          },
        }));
      },

      completeSearch: (totalFound, durationMs) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            search: {
              ...state.streaming.search,
              isSearching: false,
              stats: { total_found: totalFound, duration_ms: durationMs },
            },
          },
        }));
      },

      // Summary actions (3 events)
      startSummary: (documentTitle) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            summary: {
              isSummarizing: true,
              document_title: documentTitle,
              content: '',
              isExpanded: true,
            },
          },
        }));
      },

      appendSummaryChunk: (content) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            summary: {
              ...state.streaming.summary,
              content: state.streaming.summary.content + content,
            },
          },
        }));
      },

      completeSummary: () => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            summary: {
              ...state.streaming.summary,
              isSummarizing: false,
            },
          },
        }));
      },

      toggleSummaryExpanded: () => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            summary: {
              ...state.streaming.summary,
              isExpanded: !state.streaming.summary.isExpanded,
            },
          },
        }));
      },

      // Artifact actions (5 events)
      startArtifact: (artifact) => {
        const newArtifact: StreamingArtifact = {
          artifact_id: artifact.artifact_id,
          type: artifact.type,
          title: artifact.title,
          format: artifact.format,
          content: '',
          isStreaming: true,
        };
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: [...state.streaming.artifacts, newArtifact],
            streamingArtifactId: artifact.artifact_id,
          },
        }));
        
        // Open DocPanel immediately
        useUIStore.getState().openDocPanel({
          artifact_id: artifact.artifact_id,
          type: artifact.type,
          title: artifact.title,
          content: '',
          format: artifact.format,
        });
      },

      appendArtifactChunk: (artifactId, content) => {
        set((state) => {
          const artifacts = state.streaming.artifacts.map((a) =>
            a.artifact_id === artifactId
              ? { ...a, content: a.content + content }
              : a
          );
          return {
            streaming: { ...state.streaming, artifacts },
          };
        });
        
        // Update DocPanel in real-time
        const artifact = get().streaming.artifacts.find((a) => a.artifact_id === artifactId);
        if (artifact) {
          useUIStore.getState().setDocPanelContent(artifact.content + content);
        }
      },

      updateArtifactProgress: (artifactId, progress) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: state.streaming.artifacts.map((a) =>
              a.artifact_id === artifactId ? { ...a, progress } : a
            ),
          },
        }));
      },

      completeArtifact: (artifactId, downloadUrl, previewUrl) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: state.streaming.artifacts.map((a) =>
              a.artifact_id === artifactId
                ? { ...a, isStreaming: false, download_url: downloadUrl, preview_url: previewUrl }
                : a
            ),
            streamingArtifactId: null,
          },
        }));
      },

      setArtifactError: (artifactId, error) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: state.streaming.artifacts.map((a) =>
              a.artifact_id === artifactId
                ? { ...a, isStreaming: false, error }
                : a
            ),
            streamingArtifactId: null,
          },
        }));
      },

      // System actions (3 events)
      setRateLimitWarning: (message, usagePercent) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            system: {
              ...state.streaming.system,
              rateLimitWarning: { message, usage_percent: usagePercent },
            },
          },
        }));
      },

      setContextInfo: (totalTokens, elementCount) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            system: {
              ...state.streaming.system,
              contextInfo: { total_tokens: totalTokens, element_count: elementCount },
            },
          },
        }));
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }),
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
export const selectThinking = (state: ChatStore) => state.streaming.thinking;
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
