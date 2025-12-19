/**
 * Chat API Service
 * 
 * Full ChatGPT-style conversation interface with 13 REST endpoints.
 * This is a SEPARATE API from the unified service pattern.
 * 
 * ⚠️ IMPORTANT: This is NOT part of the unified service pattern!
 * Use traditional REST endpoints (GET, POST, PUT, DELETE), NOT callService()
 * 
 * @version 1.0.0
 * @see https://api.cyrenza.com/docs - Full API documentation
 */

import { api } from './apiClient';

// ==================== TYPES ====================

export interface ChatMessage {
  id: string;
  conversation_id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: string;
  agent_id?: string;
  agent_name?: string;
  attachments?: any[];
  action_taken?: boolean;
  task_created?: {
    task_id: string;
    title: string;
    execution_id: string;
  };
}

export interface Conversation {
  id: string;
  title: string;
  primary_agent_id?: string;
  context_window: number;
  archived: boolean;
  created_at: string;
  updated_at: string;
  message_count: number;
  last_message?: string;
}

export interface SendMessageRequest {
  message: string;
  conversation_id?: string; // Optional - creates new if not provided
  agent_id?: string; // Optional - auto-selects if not provided
  context?: {
    workspace_id?: string;
    document_ids?: string[];
    [key: string]: any;
  };
}

export interface SendMessageResponse {
  status: 'success' | 'error';
  data: {
    conversation_id: string;
    user_message: ChatMessage;
    ai_response: ChatMessage;
    action_taken: boolean;
    task_created?: {
      task_id: string;
      title: string;
      execution_id: string;
    };
    tokens_used?: {
      prompt: number;
      completion: number;
      total: number;
    };
  };
  message?: string;
}

export interface CreateConversationRequest {
  title: string;
  primary_agent_id?: string;
  context_window?: number; // How many messages to remember
  initial_message?: string;
}

export interface ConversationsListResponse {
  status: 'success' | 'error';
  data: {
    conversations: Conversation[];
    total: number;
    page: number;
    pages: number;
  };
}

export interface SearchRequest {
  query: string;
  limit?: number;
}

export interface ChatStats {
  total_conversations: number;
  total_messages: number;
  tokens_used_today: number;
  active_conversations: number;
}

// ==================== CHAT API SERVICE ====================

/**
 * Chat API Service
 * Complete ChatGPT-style interface for AI conversations
 */
export const chatAPI = {
  /**
   * 1. MAIN CHAT ENDPOINT - Send message and get AI response
   * 
   * This is the primary endpoint for chat interface.
   * It handles:
   * - Sending user message
   * - Getting AI response
   * - Creating new conversation if needed
   * - Detecting intent and executing actions
   * - Creating tasks if requested
   * 
   * @param request - Message and context
   * @returns Full conversation response with AI reply
   * 
   * @example
   * ```typescript
   * const response = await chatAPI.sendMessage({
   *   message: 'Analyze Q3 financial reports',
   *   context: { workspace_id: 'ws_123' }
   * });
   * 
   * console.log(response.data.ai_response.content);
   * if (response.data.task_created) {
   *   console.log('Task created:', response.data.task_created.execution_id);
   * }
   * ```
   */
  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    try {
      const response = await api.post<SendMessageResponse>(
        '/chat/send',
        request
      );
      return response.data!;
    } catch (error: any) {
      console.error('[ChatAPI] Failed to send message:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to send message'
      );
    }
  },

  /**
   * 2. Create new conversation
   * 
   * @param request - Conversation details
   * @returns Created conversation
   * 
   * @example
   * ```typescript
   * const conversation = await chatAPI.createConversation({
   *   title: 'Financial Analysis Chat',
   *   primary_agent_id: 'cy_financial_analyst_001',
   *   context_window: 10
   * });
   * ```
   */
  async createConversation(
    request: CreateConversationRequest
  ): Promise<Conversation> {
    try {
      const response = await api.post<{ status: string; data: Conversation }>(
        '/chat/conversations',
        request
      );
      return response.data!.data;
    } catch (error: any) {
      console.error('[ChatAPI] Failed to create conversation:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to create conversation'
      );
    }
  },

  /**
   * 3. List all conversations with filters and pagination
   * 
   * @param options - Filter and pagination options
   * @returns List of conversations
   * 
   * @example
   * ```typescript
   * const conversations = await chatAPI.listConversations({
   *   page: 1,
   *   limit: 20,
   *   archived: false,
   *   agent_id: 'cy_financial_analyst_001'
   * });
   * ```
   */
  async listConversations(options?: {
    page?: number;
    limit?: number;
    archived?: boolean;
    agent_id?: string;
    search?: string;
  }): Promise<ConversationsListResponse> {
    try {
      const params = new URLSearchParams();
      if (options?.page) params.append('page', options.page.toString());
      if (options?.limit) params.append('limit', options.limit.toString());
      if (options?.archived !== undefined)
        params.append('archived', options.archived.toString());
      if (options?.agent_id) params.append('agent_id', options.agent_id);
      if (options?.search) params.append('search', options.search);

      const response = await api.get<ConversationsListResponse>(
        `/chat/conversations?${params.toString()}`
      );
      return response.data!;
    } catch (error: any) {
      console.error('[ChatAPI] Failed to list conversations:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to list conversations'
      );
    }
  },

  /**
   * 4. Get conversation with all messages
   * 
   * @param conversationId - Conversation ID
   * @returns Conversation details with messages
   * 
   * @example
   * ```typescript
   * const conversation = await chatAPI.getConversation('conv_123');
   * console.log(conversation.message_count);
   * ```
   */
  async getConversation(conversationId: string): Promise<Conversation> {
    try {
      const response = await api.get<{ status: string; data: Conversation }>(
        `/chat/conversations/${conversationId}`
      );
      return response.data!.data;
    } catch (error: any) {
      console.error('[ChatAPI] Failed to get conversation:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to get conversation'
      );
    }
  },

  /**
   * 5. Update conversation (rename, etc.)
   * 
   * @param conversationId - Conversation ID
   * @param updates - Fields to update
   * @returns Updated conversation
   * 
   * @example
   * ```typescript
   * await chatAPI.updateConversation('conv_123', {
   *   title: 'Q3 Financial Deep Dive'
   * });
   * ```
   */
  async updateConversation(
    conversationId: string,
    updates: Partial<CreateConversationRequest>
  ): Promise<Conversation> {
    try {
      const response = await api.put<{ status: string; data: Conversation }>(
        `/chat/conversations/${conversationId}`,
        updates
      );
      return response.data!.data;
    } catch (error: any) {
      console.error('[ChatAPI] Failed to update conversation:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to update conversation'
      );
    }
  },

  /**
   * 6. Delete conversation permanently
   * 
   * @param conversationId - Conversation ID
   * @returns Success status
   * 
   * @example
   * ```typescript
   * await chatAPI.deleteConversation('conv_123');
   * ```
   */
  async deleteConversation(conversationId: string): Promise<void> {
    try {
      await api.delete(`/chat/conversations/${conversationId}`);
    } catch (error: any) {
      console.error('[ChatAPI] Failed to delete conversation:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to delete conversation'
      );
    }
  },

  /**
   * 7. Archive conversation (hide from main list but keep data)
   * 
   * @param conversationId - Conversation ID
   * @returns Success status
   * 
   * @example
   * ```typescript
   * await chatAPI.archiveConversation('conv_123');
   * ```
   */
  async archiveConversation(conversationId: string): Promise<void> {
    try {
      await api.post(`/chat/conversations/${conversationId}/archive`);
    } catch (error: any) {
      console.error('[ChatAPI] Failed to archive conversation:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to archive conversation'
      );
    }
  },

  /**
   * 8. Unarchive conversation (restore to main list)
   * 
   * @param conversationId - Conversation ID
   * @returns Success status
   * 
   * @example
   * ```typescript
   * await chatAPI.unarchiveConversation('conv_123');
   * ```
   */
  async unarchiveConversation(conversationId: string): Promise<void> {
    try {
      await api.post(`/chat/conversations/${conversationId}/unarchive`);
    } catch (error: any) {
      console.error('[ChatAPI] Failed to unarchive conversation:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to unarchive conversation'
      );
    }
  },

  /**
   * 9. Get all messages in conversation with pagination
   * 
   * @param conversationId - Conversation ID
   * @param options - Pagination options
   * @returns List of messages
   * 
   * @example
   * ```typescript
   * const messages = await chatAPI.getMessages('conv_123', {
   *   page: 1,
   *   limit: 50
   * });
   * ```
   */
  async getMessages(
    conversationId: string,
    options?: { page?: number; limit?: number }
  ): Promise<{
    messages: ChatMessage[];
    total: number;
    page: number;
    pages: number;
  }> {
    try {
      const params = new URLSearchParams();
      if (options?.page) params.append('page', options.page.toString());
      if (options?.limit) params.append('limit', options.limit.toString());

      const response = await api.get<{
        status: string;
        data: {
          messages: ChatMessage[];
          total: number;
          page: number;
          pages: number;
        };
      }>(`/chat/conversations/${conversationId}/messages?${params.toString()}`);
      return response.data!.data;
    } catch (error: any) {
      console.error('[ChatAPI] Failed to get messages:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to get messages'
      );
    }
  },

  /**
   * 10. Get specific message details
   * 
   * @param messageId - Message ID
   * @returns Message details
   * 
   * @example
   * ```typescript
   * const message = await chatAPI.getMessage('msg_789');
   * ```
   */
  async getMessage(messageId: string): Promise<ChatMessage> {
    try {
      const response = await api.get<{ status: string; data: ChatMessage }>(
        `/chat/messages/${messageId}`
      );
      return response.data!.data;
    } catch (error: any) {
      console.error('[ChatAPI] Failed to get message:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to get message'
      );
    }
  },

  /**
   * 11. Delete specific message
   * 
   * @param messageId - Message ID
   * @returns Success status
   * 
   * @example
   * ```typescript
   * await chatAPI.deleteMessage('msg_789');
   * ```
   */
  async deleteMessage(messageId: string): Promise<void> {
    try {
      await api.delete(`/chat/messages/${messageId}`);
    } catch (error: any) {
      console.error('[ChatAPI] Failed to delete message:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to delete message'
      );
    }
  },

  /**
   * 12. Search across all conversations
   * 
   * @param request - Search query
   * @returns Search results
   * 
   * @example
   * ```typescript
   * const results = await chatAPI.search({
   *   query: 'revenue optimization',
   *   limit: 10
   * });
   * ```
   */
  async search(request: SearchRequest): Promise<{
    results: Array<{
      conversation_id: string;
      message: ChatMessage;
      relevance_score: number;
    }>;
  }> {
    try {
      const response = await api.post<{
        status: string;
        data: {
          results: Array<{
            conversation_id: string;
            message: ChatMessage;
            relevance_score: number;
          }>;
        };
      }>('/chat/search', request);
      return response.data!.data;
    } catch (error: any) {
      console.error('[ChatAPI] Failed to search:', error);
      throw new Error(error.response?.data?.message || 'Failed to search');
    }
  },

  /**
   * 13. Get chat usage statistics
   * 
   * @returns Chat statistics
   * 
   * @example
   * ```typescript
   * const stats = await chatAPI.getStats();
   * console.log('Total conversations:', stats.total_conversations);
   * console.log('Tokens used today:', stats.tokens_used_today);
   * ```
   */
  async getStats(): Promise<ChatStats> {
    try {
      const response = await api.get<{ status: string; data: ChatStats }>(
        '/chat/stats'
      );
      return response.data!.data;
    } catch (error: any) {
      console.error('[ChatAPI] Failed to get stats:', error);
      throw new Error(error.response?.data?.message || 'Failed to get stats');
    }
  },
};

export default chatAPI;
