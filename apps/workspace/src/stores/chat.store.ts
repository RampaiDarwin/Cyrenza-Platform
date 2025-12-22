/**
 * Chat Store
 * 
 * Purpose: Chat conversations, messages, streaming state
 * Provides conversation management for WorkspaceSidebar and chat components
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ============================================================================
// Types
// ============================================================================

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  attachments?: string[];
  agentId?: string;
  agentName?: string;
}

export interface Conversation {
  id: string;
  title: string;
  agentId?: string;
  createdAt: Date;
  updatedAt: Date;
  messageCount: number;
  lastMessage?: string;
  archived?: boolean;
}

interface StreamingState {
  isStreaming: boolean;
  conversationId: string | null;
  partialContent: string;
}

// ============================================================================
// Store Interface
// ============================================================================

interface ChatState {
  // Conversations
  conversations: Conversation[];
  currentConversationId: string | null;
  pendingConversationId: string | null; // New chat that hasn't been saved yet
  conversationsLoading: boolean;
  conversationsError: string | null;
  
  // Messages
  messagesByConversation: Record<string, Message[]>;
  messagesLoading: boolean;
  
  // Streaming
  streamingState: StreamingState;
  agentTyping: string | null;
  
  // Sending
  isSending: boolean;
  
  // Actions - Conversations
  fetchConversations: () => Promise<void>;
  startNewChat: (agentId?: string) => string;
  selectConversation: (conversationId: string | null) => void;
  deleteConversation: (conversationId: string) => Promise<void>;
  renameConversation: (conversationId: string, title: string) => void;
  archiveConversation: (conversationId: string) => void;
  
  // Actions - Messages
  sendMessage: (conversationId: string, content: string, attachments?: string[]) => void;
  appendToken: (conversationId: string, token: string) => void;
  clearMessages: (conversationId: string) => void;
  
  // Actions - UI State
  setAgentTyping: (agentId: string | null) => void;
  setStreamingState: (state: Partial<StreamingState>) => void;
  setIsSending: (isSending: boolean) => void;
}

// ============================================================================
// Helpers
// ============================================================================

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// ============================================================================
// Store
// ============================================================================

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      // Initial State - Conversations
      conversations: [],
      currentConversationId: null,
      pendingConversationId: null,
      conversationsLoading: false,
      conversationsError: null,
      
      // Initial State - Messages
      messagesByConversation: {},
      messagesLoading: false,
      
      // Initial State - Streaming
      streamingState: {
        isStreaming: false,
        conversationId: null,
        partialContent: ''
      },
      agentTyping: null,
      
      // Initial State - Sending
      isSending: false,

      // Actions - Conversations
      fetchConversations: async () => {
        set({ conversationsLoading: true, conversationsError: null });
        try {
          // TODO: Replace with actual API call
          // const response = await chatService.getConversations();
          // For now, use existing conversations from state
          set({ conversationsLoading: false });
        } catch (error) {
          set({ 
            conversationsLoading: false, 
            conversationsError: error instanceof Error ? error.message : 'Failed to fetch conversations' 
          });
        }
      },
      
      startNewChat: (agentId) => {
        const id = generateId();
        
        // Don't add to conversations list yet - only set as pending
        // Conversation will be added when first message is sent
        set((state) => ({
          pendingConversationId: id,
          currentConversationId: id,
          messagesByConversation: {
            ...state.messagesByConversation,
            [id]: []
          }
        }));
        
        // Store agentId for later use when creating the conversation
        if (agentId) {
          sessionStorage.setItem(`pending_agent_${id}`, agentId);
        }
        
        return id;
      },

      selectConversation: (conversationId) => {
        set({ currentConversationId: conversationId });
      },

      deleteConversation: async (conversationId) => {
        // TODO: Add API call
        set((state) => {
          const { [conversationId]: removed, ...rest } = state.messagesByConversation;
          return {
            conversations: state.conversations.filter(c => c.id !== conversationId),
            messagesByConversation: rest,
            currentConversationId: state.currentConversationId === conversationId 
              ? null 
              : state.currentConversationId
          };
        });
      },

      renameConversation: (conversationId, title) => {
        set((state) => ({
          conversations: state.conversations.map(c =>
            c.id === conversationId ? { ...c, title, updatedAt: new Date() } : c
          )
        }));
      },

      archiveConversation: (conversationId) => {
        set((state) => ({
          conversations: state.conversations.map(c =>
            c.id === conversationId ? { ...c, archived: true, updatedAt: new Date() } : c
          )
        }));
      },

      // Actions - Messages
      sendMessage: (conversationId, content, attachments) => {
        const message: Message = {
          id: generateId(),
          conversationId,
          role: 'user',
          content,
          timestamp: new Date(),
          attachments
        };
        
        set((state) => {
          const isPendingConversation = state.pendingConversationId === conversationId;
          const existingConversation = state.conversations.find(c => c.id === conversationId);
          
          // If this is a pending conversation (new chat), create it now
          if (isPendingConversation && !existingConversation) {
            const agentId = sessionStorage.getItem(`pending_agent_${conversationId}`);
            if (agentId) {
              sessionStorage.removeItem(`pending_agent_${conversationId}`);
            }
            
            // Generate title from first message (first 30 chars)
            const title = content.length > 30 ? content.substring(0, 30) + '...' : content;
            
            const newConversation: Conversation = {
              id: conversationId,
              title,
              agentId: agentId || undefined,
              createdAt: new Date(),
              updatedAt: new Date(),
              messageCount: 1,
              lastMessage: content
            };
            
            return {
              pendingConversationId: null,
              conversations: [newConversation, ...state.conversations],
              messagesByConversation: {
                ...state.messagesByConversation,
                [conversationId]: [...(state.messagesByConversation[conversationId] || []), message]
              }
            };
          }
          
          // Otherwise, just add the message to existing conversation
          return {
            messagesByConversation: {
              ...state.messagesByConversation,
              [conversationId]: [...(state.messagesByConversation[conversationId] || []), message]
            },
            conversations: state.conversations.map(c => 
              c.id === conversationId 
                ? { ...c, updatedAt: new Date(), messageCount: c.messageCount + 1, lastMessage: content }
                : c
            )
          };
        });
      },

      appendToken: (conversationId, token) => {
        set((state) => {
          const messages = state.messagesByConversation[conversationId] || [];
          const lastMessage = messages[messages.length - 1];
          
          if (lastMessage && lastMessage.role === 'assistant') {
            const updatedMessages = [...messages];
            updatedMessages[updatedMessages.length - 1] = {
              ...lastMessage,
              content: lastMessage.content + token
            };
            return {
              messagesByConversation: {
                ...state.messagesByConversation,
                [conversationId]: updatedMessages
              },
              streamingState: {
                ...state.streamingState,
                partialContent: state.streamingState.partialContent + token
              }
            };
          }
          
          const newMessage: Message = {
            id: generateId(),
            conversationId,
            role: 'assistant',
            content: token,
            timestamp: new Date()
          };
          
          return {
            messagesByConversation: {
              ...state.messagesByConversation,
              [conversationId]: [...messages, newMessage]
            },
            streamingState: {
              isStreaming: true,
              conversationId,
              partialContent: token
            }
          };
        });
      },

      clearMessages: (conversationId) => {
        set((state) => ({
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: []
          },
          conversations: state.conversations.map(c =>
            c.id === conversationId ? { ...c, messageCount: 0, lastMessage: undefined } : c
          )
        }));
      },

      // Actions - UI State
      setAgentTyping: (agentId) => set({ agentTyping: agentId }),

      setStreamingState: (streamingState) => set((state) => ({
        streamingState: { ...state.streamingState, ...streamingState }
      })),
      
      setIsSending: (isSending) => set({ isSending })
    }),
    {
      name: 'cyrenza-chat',
      partialize: (state) => ({
        conversations: state.conversations,
        messagesByConversation: state.messagesByConversation
      })
    }
  )
);
