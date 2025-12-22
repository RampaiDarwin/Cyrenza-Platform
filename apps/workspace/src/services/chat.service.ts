/**
 * Chat Service
 * 
 * Handles all chat-related API calls
 */

import { apiClient } from './api-client';

interface SendMessageRequest {
  threadId?: string;
  content?: string;
  attachments?: string[];
  agentId?: string;
  // Backward compatibility with old chatAPI
  message?: string;
  conversation_id?: string;
  context?: {
    workspace_id?: string;
    [key: string]: unknown;
  };
}

interface SendMessageResponse {
  data: {
    conversation_id: string;
    user_message: {
      id: string;
      content: string;
      timestamp: string;
    };
    ai_response: {
      id: string;
      content: string;
      timestamp: string;
    };
    task_created?: {
      task_id: string;
      execution_id: string;
    };
  };
}

interface StreamResponse {
  onToken: (token: string) => void;
  onComplete: (response: string) => void;
  onError: (error: Error) => void;
}

export const chatService = {
  /**
   * Send a message and get a response
   */
  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    // Normalize request for backend
    const payload = {
      content: request.content || request.message,
      thread_id: request.threadId || request.conversation_id,
      attachments: request.attachments,
      agent_id: request.agentId,
      context: request.context
    };
    return apiClient.post('/chat/messages', payload);
  },

  /**
   * Stream a response from the AI
   */
  async streamResponse(
    request: SendMessageRequest,
    callbacks: StreamResponse
  ): Promise<void> {
    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('cyrenza_token')}`
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        throw new Error('Stream request failed');
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullContent += chunk;
        callbacks.onToken(chunk);
      }

      callbacks.onComplete(fullContent);
    } catch (error) {
      callbacks.onError(error instanceof Error ? error : new Error('Unknown error'));
    }
  },

  /**
   * Fetch all threads for the current user
   */
  async fetchThreads() {
    return apiClient.get('/chat/threads');
  },

  /**
   * Fetch messages for a specific thread
   */
  async fetchMessages(threadId: string) {
    return apiClient.get(`/chat/threads/${threadId}/messages`);
  },

  /**
   * Delete a thread
   */
  async deleteThread(threadId: string) {
    return apiClient.delete(`/chat/threads/${threadId}`);
  }
};
