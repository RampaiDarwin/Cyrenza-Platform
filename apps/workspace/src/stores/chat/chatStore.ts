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
  StreamingState,
  ToolCall,
  StreamingArtifact,
  StreamingCitation,
  ArtifactSection,
  PlanStep,
  ThinkingStage,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialStreamingState: StreamingState = {
  isStreaming: false,
  currentMessageId: null,
  streamedContent: '',
  thinking: null,
  thinkingStage: null,
  toolCalls: [],
  artifacts: [],
  streamingArtifactId: null,
  citations: [],
  agentRouting: null,
  plan: null,
  streamId: null,
};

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
          console.warn('Failed to fetch conversations - server may be unavailable:', (error as Error).message);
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
        // Create a local temporary conversation
        // Real conversation is created by backend when first message is sent
        const tempConversation = chatApi.createConversation(title, agentId);

        const conversation: Conversation = {
          id: tempConversation.id,
          title: tempConversation.title,
          agent_id: tempConversation.agent_id,
          messages: [],
          created_at: tempConversation.created_at,
          updated_at: tempConversation.updated_at,
          is_pinned: false,
        };

        const { conversations, messagesByConversation } = get();
        const newConversations = new Map(conversations);
        const newMessagesByConversation = new Map(messagesByConversation);

        newConversations.set(conversation.id, conversation);
        newMessagesByConversation.set(conversation.id, []);

        set({
          conversations: newConversations,
          messagesByConversation: newMessagesByConversation,
          currentConversationId: conversation.id,
        });

        return conversation.id;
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
          throw error;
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
          throw error;
        }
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
              isStreaming: true,
              currentMessageId: assistantMessageId,
              streamedContent: '',
              thinking: null,
              thinkingStage: null,
              toolCalls: [],
              artifacts: [],
              streamingArtifactId: null,
              citations: [],
              agentRouting: null,
              plan: null,
              streamId: null,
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
          
          // For temp conversations, don't send conversation_id - backend will create one
          const streamBody: Record<string, unknown> = {
            message: request.content,
            agent_id: request.agent_id,
            model: request.model,
            stream: true,
          };
          
          // Only send conversation_id if it's a real (non-temp) conversation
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
                get().startStream(event.stream_id, event.conversation_id);
              }
            },
            // Content streaming
            onChunk: (chunk) => {
              get().appendStreamChunk(chunk.content);
            },
            // Reasoning with stage support
            onThinking: (thinking) => {
              get().setThinkingWithStage(thinking.text || null, thinking.stage);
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
            },
            // Tool execution
            onToolStart: (tool) => {
              get().addToolCall({
                tool_id: tool.tool_id,
                tool_name: tool.tool_name,
                status: 'running',
                input: tool.input,
                started_at: new Date().toISOString(),
              });
            },
            onToolEnd: (tool) => {
              get().updateToolCall(tool.tool_id, {
                status: tool.error ? 'failed' : 'completed',
                output: tool.output,
                error: tool.error,
                completed_at: new Date().toISOString(),
              });
            },
            // Legacy: complete artifact in single event
            onArtifact: (artifact) => {
              get().addArtifact({
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                content: artifact.content,
                format: artifact.format,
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
            // Streaming artifact: section boundary
            onArtifactSection: (section) => {
              get().addArtifactSection(section.artifact_id, {
                section_id: section.section_id,
                section_title: section.section_title,
                section_type: section.section_type,
                content: section.content,
              });
            },
            // Streaming artifact: complete
            onArtifactDone: (artifact) => {
              get().finalizeArtifact({
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                content: artifact.content,
                format: artifact.format,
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
              get().addCitation({
                text: citation.text,
                source_id: citation.source_id,
                source_title: citation.source_title,
                page: citation.page,
              });
            },
            onDone: (done) => {
              const realConversationId = done.conversation_id;
              
              // If we were using a temp conversation, replace it with the real one
              if (isTempConversation && realConversationId && realConversationId !== conversationId) {
                const { conversations, messagesByConversation } = get();
                
                // Get the temp conversation data
                const tempConversation = conversations.get(conversationId);
                const tempMessages = messagesByConversation.get(conversationId) || [];
                
                // Create new maps without the temp conversation
                const newConversations = new Map(conversations);
                const newMessagesByConversation = new Map(messagesByConversation);
                
                // Remove temp conversation
                newConversations.delete(conversationId);
                newMessagesByConversation.delete(conversationId);
                
                // Add real conversation
                if (tempConversation) {
                  newConversations.set(realConversationId, {
                    ...tempConversation,
                    id: realConversationId,
                  });
                }
                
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
                
                console.log(`🔄 [ChatStore] Replaced temp conversation ${conversationId} with real ${realConversationId}`);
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
          throw error;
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
          throw error;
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

        // Update streaming state
        set({
          streaming: { ...streaming, streamedContent: newContent },
        });

        // Update message content
        const messages = messagesByConversation.get(currentConversationId) || [];
        const updatedMessages = messages.map((msg) =>
          msg.message_id === streaming.currentMessageId ? { ...msg, content: newContent } : msg
        );

        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(currentConversationId, updatedMessages);
        set({ messagesByConversation: newMessagesByConversation });
      },

      setThinking: (thinking: string | null) => {
        set((state) => ({
          streaming: { ...state.streaming, thinking, thinkingStage: null },
        }));
      },

      setThinkingWithStage: (thinking: string | null, stage?: ThinkingStage) => {
        set((state) => ({
          streaming: { 
            ...state.streaming, 
            thinking,
            thinkingStage: stage || null,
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

      startStream: (streamId: string, conversationId: string) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            streamId,
          },
          currentConversationId: conversationId || state.currentConversationId,
        }));
      },

      addToolCall: (toolCall: ToolCall) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            toolCalls: [...state.streaming.toolCalls, toolCall],
          },
        }));
      },

      updateToolCall: (toolId: string, updates: Partial<ToolCall>) => {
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
          sections: [],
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

      // Streaming artifact: add section boundary
      addArtifactSection: (artifactId: string, section: ArtifactSection) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            artifacts: state.streaming.artifacts.map((a) =>
              a.artifact_id === artifactId
                ? { ...a, sections: [...(a.sections || []), section] }
                : a
            ),
          },
        }));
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

      addCitation: (citation: StreamingCitation) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            citations: [...state.streaming.citations, citation],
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

        // Update message with final content and status
        const messages = messagesByConversation.get(currentConversationId) || [];
        const updatedMessages = messages.map((msg) =>
          msg.message_id === streaming.currentMessageId
            ? { ...msg, message_id: messageId, content: fullContent, status: 'sent' as const }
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

      cancelStream: () => {
        const connection = (get() as unknown as { _connection?: { abort: () => void } })
          ._connection;
        if (connection) {
          connection.abort();
        }

        set({
          streaming: initialStreamingState,
          isSending: false,
        });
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
