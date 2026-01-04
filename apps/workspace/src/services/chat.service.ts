/**
 * Chat Service
 * 
 * Handles all chat-related API calls
 * Implements the Cyrenza API contract for chat endpoints
 */

import { apiClient } from './api-client';

// ============================================================================
// Types - API Contract
// ============================================================================

interface SendMessageRequest {
  message: string;
  conversation_id?: string;
  agent_id?: string;
  model?: string;
  stream: boolean;
  context?: {
    source_ids?: string[];
    artifact_ids?: string[];
    vault_file_ids?: string[];
  };
}

interface SourceReference {
  source_id: string;
  title: string;
  url?: string;
  snippet?: string;
}

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

interface SendMessageResponse {
  conversation_id: string;
  message: Message;
  sources: SourceReference[];
  metadata: {
    tokens_used: number;
    agent_id?: string;
    artifact_ids?: string[];
  };
}

interface ConversationSummary {
  conversation_id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  last_message?: string;
}

interface ConversationDetail {
  conversation_id: string;
  messages: Message[];
  created_at: string;
  updated_at: string;
  metadata: object;
}

interface ConversationsListResponse {
  conversations: ConversationSummary[];
  total: number;
  page: number;
  page_size: number;
}

// ============================================================================
// Streaming Callbacks
// ============================================================================

interface StreamCallbacks {
  onStart?: (data: { conversation_id: string }) => void;
  onToken?: (content: string) => void;
  onThinking?: (thought: string) => void;
  onToolCallStart?: (data: { tool: string; args: object }) => void;
  onToolCallEnd?: (data: { tool: string; result: object }) => void;
  onArtifactCreated?: (data: { artifact_id: string; title: string }) => void;
  onProvenance?: (data: { sources: object[] }) => void;
  onDone?: (data: { tokens_used: number }) => void;
  onError?: (error: Error) => void;
}

// ============================================================================
// Service
// ============================================================================

export const chatService = {
  /**
   * Send a message and get a response (non-streaming)
   * POST /chat
   */
  async sendMessage(request: {
    message: string;
    conversationId?: string;
    agentId?: string;
    model?: string;
    context?: {
      sourceIds?: string[];
      artifactIds?: string[];
      vaultFileIds?: string[];
    };
  }): Promise<SendMessageResponse> {
    const payload: SendMessageRequest = {
      message: request.message,
      conversation_id: request.conversationId,
      agent_id: request.agentId,
      model: request.model,
      stream: false,
      context: request.context ? {
        source_ids: request.context.sourceIds,
        artifact_ids: request.context.artifactIds,
        vault_file_ids: request.context.vaultFileIds
      } : undefined
    };
    return apiClient.post('/chat', payload);
  },

  /**
   * Stream a response from the AI (SSE)
   * POST /chat with stream: true
   */
  async streamMessage(
    request: {
      message: string;
      conversationId?: string;
      agentId?: string;
      model?: string;
      context?: {
        sourceIds?: string[];
        artifactIds?: string[];
        vaultFileIds?: string[];
      };
    },
    callbacks: StreamCallbacks
  ): Promise<void> {
    const payload: SendMessageRequest = {
      message: request.message,
      conversation_id: request.conversationId,
      agent_id: request.agentId,
      model: request.model,
      stream: true,
      context: request.context ? {
        source_ids: request.context.sourceIds,
        artifact_ids: request.context.artifactIds,
        vault_file_ids: request.context.vaultFileIds
      } : undefined
    };

    return apiClient.stream('/chat', payload, callbacks);
  },

  /**
   * Get a conversation by ID
   * GET /chat/{conversation_id}
   */
  async getConversation(conversationId: string, limit?: number): Promise<ConversationDetail> {
    return apiClient.get(`/chat/${conversationId}`, {
      params: limit ? { limit } : undefined
    });
  },

  /**
   * List all conversations
   * GET /chat/conversations
   */
  async listConversations(page = 1, pageSize = 20): Promise<ConversationsListResponse> {
    return apiClient.get('/chat/conversations', {
      params: { page, page_size: pageSize }
    });
  },

  /**
   * Delete a conversation
   * DELETE /chat/{conversation_id}
   */
  async deleteConversation(conversationId: string): Promise<void> {
    return apiClient.delete(`/chat/${conversationId}`);
  }
};
