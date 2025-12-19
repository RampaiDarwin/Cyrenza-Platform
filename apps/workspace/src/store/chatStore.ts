/**
 * Chat Store
 * 
 * Comprehensive Zustand store for managing chat conversations and messages.
 * Integrates with chat.service.ts for full backend functionality.
 * 
 * Features:
 * - Conversation CRUD (create, read, update, delete)
 * - Message management (send, receive, delete)
 * - Conversation history with pagination
 * - Search across conversations
 * - Archive/unarchive functionality
 * - Real-time state management
 * 
 * @version 1.0.0
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { chatAPI, type ChatMessage, type Conversation, type SendMessageResponse, type ChatStats } from '@/services/chat.service';

// ==================== TYPES ====================

export interface LocalChatMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  agentId?: string;
  agentName?: string;
  attachments?: any[];
  actionTaken?: boolean;
  taskCreated?: {
    taskId: string;
    title: string;
    executionId: string;
  };
  isOptimistic?: boolean; // For optimistic updates
  isError?: boolean; // For error states
}

export interface LocalConversation {
  id: string;
  title: string;
  primaryAgentId?: string;
  contextWindow: number;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
  messageCount: number;
  lastMessage?: string;
}

interface ChatState {
  // Conversations
  conversations: LocalConversation[];
  currentConversationId: string | null;
  conversationsLoading: boolean;
  conversationsError: string | null;
  
  // Messages
  messages: LocalChatMessage[];
  messagesLoading: boolean;
  messagesError: string | null;
  
  // Sending state
  isSending: boolean;
  sendError: string | null;
  
  // Search
  searchQuery: string;
  searchResults: Array<{
    conversationId: string;
    message: LocalChatMessage;
    relevanceScore: number;
  }>;
  isSearching: boolean;
  
  // Stats
  stats: ChatStats | null;
  
  // Pagination
  currentPage: number;
  totalPages: number;
  totalConversations: number;
}

interface ChatActions {
  // Conversation actions
  fetchConversations: (options?: { page?: number; archived?: boolean; search?: string }) => Promise<void>;
  createConversation: (title: string, primaryAgentId?: string, initialMessage?: string) => Promise<LocalConversation>;
  selectConversation: (conversationId: string | null) => Promise<void>;
  updateConversation: (conversationId: string, updates: { title?: string }) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  archiveConversation: (conversationId: string) => Promise<void>;
  unarchiveConversation: (conversationId: string) => Promise<void>;
  
  // Message actions
  sendMessage: (content: string, context?: { workspaceId?: string; documentIds?: string[] }) => Promise<SendMessageResponse | null>;
  fetchMessages: (conversationId: string, options?: { page?: number; limit?: number }) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  
  // Search actions
  searchConversations: (query: string, limit?: number) => Promise<void>;
  clearSearch: () => void;
  
  // Stats
  fetchStats: () => Promise<void>;
  
  // State management
  startNewChat: () => void;
  clearCurrentConversation: () => void;
  clearError: () => void;
  reset: () => void;
  
  // Local message helpers (for optimistic updates)
  addOptimisticMessage: (content: string) => string;
  replaceOptimisticMessage: (tempId: string, realMessage: LocalChatMessage) => void;
  addErrorMessage: (content: string) => void;
}

// ==================== HELPER FUNCTIONS ====================

const mapApiMessageToLocal = (msg: ChatMessage): LocalChatMessage => ({
  id: msg.id,
  conversationId: msg.conversation_id,
  role: msg.role,
  content: msg.content,
  timestamp: new Date(msg.timestamp),
  agentId: msg.agent_id,
  agentName: msg.agent_name,
  attachments: msg.attachments,
  actionTaken: msg.action_taken,
  taskCreated: msg.task_created ? {
    taskId: msg.task_created.task_id,
    title: msg.task_created.title,
    executionId: msg.task_created.execution_id,
  } : undefined,
});

const mapApiConversationToLocal = (conv: Conversation): LocalConversation => ({
  id: conv.id,
  title: conv.title,
  primaryAgentId: conv.primary_agent_id,
  contextWindow: conv.context_window,
  archived: conv.archived,
  createdAt: new Date(conv.created_at),
  updatedAt: new Date(conv.updated_at),
  messageCount: conv.message_count,
  lastMessage: conv.last_message,
});

// ==================== INITIAL STATE ====================

const initialState: ChatState = {
  conversations: [],
  currentConversationId: null,
  conversationsLoading: false,
  conversationsError: null,
  
  messages: [],
  messagesLoading: false,
  messagesError: null,
  
  isSending: false,
  sendError: null,
  
  searchQuery: '',
  searchResults: [],
  isSearching: false,
  
  stats: null,
  
  currentPage: 1,
  totalPages: 1,
  totalConversations: 0,
};

// ==================== STORE ====================

export const useChatStore = create<ChatState & ChatActions>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      // ==================== CONVERSATION ACTIONS ====================
      
      fetchConversations: async (options) => {
        set({ conversationsLoading: true, conversationsError: null });
        
        try {
          const response = await chatAPI.listConversations({
            page: options?.page || 1,
            archived: options?.archived,
            search: options?.search,
          });
          
          const conversations = response.data.conversations.map(mapApiConversationToLocal);
          
          set({
            conversations,
            conversationsLoading: false,
            currentPage: response.data.page,
            totalPages: response.data.pages,
            totalConversations: response.data.total,
          });
        } catch (error: any) {
          console.error('[ChatStore] Failed to fetch conversations:', error);
          set({
            conversationsLoading: false,
            conversationsError: error.message || 'Failed to fetch conversations',
          });
        }
      },
      
      createConversation: async (title, primaryAgentId, initialMessage) => {
        try {
          const conversation = await chatAPI.createConversation({
            title,
            primary_agent_id: primaryAgentId,
            initial_message: initialMessage,
          });
          
          const localConversation = mapApiConversationToLocal(conversation);
          
          set((state) => ({
            conversations: [localConversation, ...state.conversations],
            currentConversationId: localConversation.id,
          }));
          
          return localConversation;
        } catch (error: any) {
          console.error('[ChatStore] Failed to create conversation:', error);
          throw error;
        }
      },
      
      selectConversation: async (conversationId) => {
        if (conversationId === null) {
          set({ currentConversationId: null, messages: [] });
          return;
        }
        
        set({ currentConversationId: conversationId, messagesLoading: true });
        
        try {
          // Fetch messages for the selected conversation
          const response = await chatAPI.getMessages(conversationId);
          const messages = response.messages.map(mapApiMessageToLocal);
          
          set({
            messages,
            messagesLoading: false,
          });
        } catch (error: any) {
          console.error('[ChatStore] Failed to load messages:', error);
          set({
            messagesLoading: false,
            messagesError: error.message || 'Failed to load messages',
          });
        }
      },
      
      updateConversation: async (conversationId, updates) => {
        try {
          const updated = await chatAPI.updateConversation(conversationId, updates);
          const localConversation = mapApiConversationToLocal(updated);
          
          set((state) => ({
            conversations: state.conversations.map((c) =>
              c.id === conversationId ? localConversation : c
            ),
          }));
        } catch (error: any) {
          console.error('[ChatStore] Failed to update conversation:', error);
          throw error;
        }
      },
      
      deleteConversation: async (conversationId) => {
        try {
          await chatAPI.deleteConversation(conversationId);
          
          set((state) => ({
            conversations: state.conversations.filter((c) => c.id !== conversationId),
            currentConversationId:
              state.currentConversationId === conversationId ? null : state.currentConversationId,
            messages: state.currentConversationId === conversationId ? [] : state.messages,
          }));
        } catch (error: any) {
          console.error('[ChatStore] Failed to delete conversation:', error);
          throw error;
        }
      },
      
      archiveConversation: async (conversationId) => {
        try {
          await chatAPI.archiveConversation(conversationId);
          
          set((state) => ({
            conversations: state.conversations.map((c) =>
              c.id === conversationId ? { ...c, archived: true } : c
            ),
          }));
        } catch (error: any) {
          console.error('[ChatStore] Failed to archive conversation:', error);
          throw error;
        }
      },
      
      unarchiveConversation: async (conversationId) => {
        try {
          await chatAPI.unarchiveConversation(conversationId);
          
          set((state) => ({
            conversations: state.conversations.map((c) =>
              c.id === conversationId ? { ...c, archived: false } : c
            ),
          }));
        } catch (error: any) {
          console.error('[ChatStore] Failed to unarchive conversation:', error);
          throw error;
        }
      },
      
      // ==================== MESSAGE ACTIONS ====================
      
      sendMessage: async (content, context) => {
        const state = get();
        
        set({ isSending: true, sendError: null });
        
        // Add optimistic user message
        const tempId = get().addOptimisticMessage(content);
        
        try {
          const response = await chatAPI.sendMessage({
            message: content,
            conversation_id: state.currentConversationId || undefined,
            context: {
              workspace_id: context?.workspaceId,
              document_ids: context?.documentIds,
            },
          });
          
          // Update conversation ID if this was a new conversation
          if (!state.currentConversationId && response.data.conversation_id) {
            set({ currentConversationId: response.data.conversation_id });
            
            // Refresh conversations list to include the new one
            get().fetchConversations();
          }
          
          // Replace optimistic message with real user message
          const userMessage = mapApiMessageToLocal(response.data.user_message);
          get().replaceOptimisticMessage(tempId, userMessage);
          
          // Add AI response
          const aiMessage = mapApiMessageToLocal(response.data.ai_response);
          set((state) => ({
            messages: [...state.messages, aiMessage],
            isSending: false,
          }));
          
          // Update conversation in list with last message
          set((state) => ({
            conversations: state.conversations.map((c) =>
              c.id === response.data.conversation_id
                ? {
                    ...c,
                    lastMessage: response.data.ai_response.content.substring(0, 100),
                    messageCount: c.messageCount + 2,
                    updatedAt: new Date(),
                  }
                : c
            ),
          }));
          
          return response;
        } catch (error: any) {
          console.error('[ChatStore] Failed to send message:', error);
          
          // Remove optimistic message and add error
          set((state) => ({
            messages: state.messages.filter((m) => m.id !== tempId),
            isSending: false,
            sendError: error.message || 'Failed to send message',
          }));
          
          get().addErrorMessage('Sorry, I encountered an error processing your request. Please try again.');
          
          return null;
        }
      },
      
      fetchMessages: async (conversationId, options) => {
        set({ messagesLoading: true, messagesError: null });
        
        try {
          const response = await chatAPI.getMessages(conversationId, options);
          const messages = response.messages.map(mapApiMessageToLocal);
          
          set({
            messages,
            messagesLoading: false,
          });
        } catch (error: any) {
          console.error('[ChatStore] Failed to fetch messages:', error);
          set({
            messagesLoading: false,
            messagesError: error.message || 'Failed to fetch messages',
          });
        }
      },
      
      deleteMessage: async (messageId) => {
        try {
          await chatAPI.deleteMessage(messageId);
          
          set((state) => ({
            messages: state.messages.filter((m) => m.id !== messageId),
          }));
        } catch (error: any) {
          console.error('[ChatStore] Failed to delete message:', error);
          throw error;
        }
      },
      
      // ==================== SEARCH ACTIONS ====================
      
      searchConversations: async (query, limit = 10) => {
        set({ isSearching: true, searchQuery: query });
        
        try {
          const response = await chatAPI.search({ query, limit });
          
          const searchResults = response.results.map((r) => ({
            conversationId: r.conversation_id,
            message: mapApiMessageToLocal(r.message),
            relevanceScore: r.relevance_score,
          }));
          
          set({
            searchResults,
            isSearching: false,
          });
        } catch (error: any) {
          console.error('[ChatStore] Failed to search:', error);
          set({
            isSearching: false,
            searchResults: [],
          });
        }
      },
      
      clearSearch: () => {
        set({
          searchQuery: '',
          searchResults: [],
          isSearching: false,
        });
      },
      
      // ==================== STATS ====================
      
      fetchStats: async () => {
        try {
          const stats = await chatAPI.getStats();
          set({ stats });
        } catch (error: any) {
          console.error('[ChatStore] Failed to fetch stats:', error);
        }
      },
      
      // ==================== STATE MANAGEMENT ====================
      
      startNewChat: () => {
        set({
          currentConversationId: null,
          messages: [],
          sendError: null,
          messagesError: null,
        });
      },
      
      clearCurrentConversation: () => {
        set({
          currentConversationId: null,
          messages: [],
        });
      },
      
      clearError: () => {
        set({
          conversationsError: null,
          messagesError: null,
          sendError: null,
        });
      },
      
      reset: () => {
        set(initialState);
      },
      
      // ==================== LOCAL MESSAGE HELPERS ====================
      
      addOptimisticMessage: (content) => {
        const tempId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const optimisticMessage: LocalChatMessage = {
          id: tempId,
          conversationId: get().currentConversationId || '',
          role: 'user',
          content,
          timestamp: new Date(),
          isOptimistic: true,
        };
        
        set((state) => ({
          messages: [...state.messages, optimisticMessage],
        }));
        
        return tempId;
      },
      
      replaceOptimisticMessage: (tempId, realMessage) => {
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === tempId ? realMessage : m
          ),
        }));
      },
      
      addErrorMessage: (content) => {
        const errorMessage: LocalChatMessage = {
          id: `error-${Date.now()}`,
          conversationId: get().currentConversationId || '',
          role: 'assistant',
          content,
          timestamp: new Date(),
          isError: true,
        };
        
        set((state) => ({
          messages: [...state.messages, errorMessage],
        }));
      },
    }),
    {
      name: 'cyrenza-chat-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist essential data, not loading states
        currentConversationId: state.currentConversationId,
        // Don't persist messages - always fetch fresh from API
      }),
    }
  )
);

export default useChatStore;
