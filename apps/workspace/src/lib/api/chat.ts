/**
 * Cyrenza Chat API
 * 
 * Chat and conversation endpoints.
 */

import { get, post, del } from './client';
import type {
  ChatRequest,
  ChatResponse,
  Conversation,
  ConversationResponse,
  ConversationListResponse,
  Message,
} from './types';

export const chatApi = {
  /**
   * Send a chat message (non-streaming)
   */
  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    return post<ChatResponse>('/chat', { ...request, stream: false });
  },

  /**
   * Get conversation by ID with messages
   */
  async getConversation(conversationId: string, limit = 50): Promise<ConversationResponse> {
    return get<ConversationResponse>(`/chat/${conversationId}`, { limit });
  },

  /**
   * List all conversations
   */
  async listConversations(
    page = 1,
    pageSize = 20
  ): Promise<ConversationListResponse> {
    return get<ConversationListResponse>('/chat/conversations', {
      page,
      page_size: pageSize,
    });
  },

  /**
   * Create a new conversation
   * NOTE: Backend creates conversations implicitly when sending first message.
   * This method returns a temporary local conversation that will be replaced
   * when the first message is sent.
   */
  createConversation(title?: string, agentId?: string): Conversation {
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return {
      id: tempId,
      title: title || 'New Conversation',
      agent_id: agentId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      message_count: 0,
    };
  },

  /**
   * Update conversation title
   */
  async updateConversation(conversationId: string, title: string): Promise<Conversation> {
    return post<Conversation>(`/chat/${conversationId}`, { title });
  },

  /**
   * Delete a conversation
   */
  async deleteConversation(conversationId: string): Promise<void> {
    return del(`/chat/${conversationId}`);
  },

  /**
   * Get messages for a conversation
   */
  async getMessages(
    conversationId: string,
    page = 1,
    pageSize = 50
  ): Promise<{ messages: Message[]; has_more: boolean }> {
    return get(`/chat/${conversationId}/messages`, {
      page,
      page_size: pageSize,
    });
  },

  /**
   * Regenerate the last assistant message
   */
  async regenerateMessage(conversationId: string): Promise<ChatResponse> {
    return post<ChatResponse>(`/chat/${conversationId}/regenerate`, {});
  },

  /**
   * Get streaming URL for SSE
   * Note: Actual streaming is handled by SSE client
   */
  getStreamUrl(): string {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    return `${baseUrl}/v1/chat`;
  },
};
