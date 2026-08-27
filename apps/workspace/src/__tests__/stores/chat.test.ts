/**
 * Chat Store Tests
 *
 * Tests critical chat state management:
 * - Initial state
 * - Conversation management
 * - Message handling
 * - Streaming state
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { chatApi } from '@/lib/api';
import { NotFoundError } from '@/lib/api/errors';
import { useChatStore, selectCurrentConversation, selectConversationMessages } from '@/stores/chat/chatStore';
import { initialStreamingState } from '@/stores/chat/types';

// Mock the API module
vi.mock('@/lib/api', () => ({
  chatApi: {
    listConversations: vi.fn(),
    createConversation: vi.fn(),
    deleteConversation: vi.fn(),
    updateConversationTitle: vi.fn(),
    getMessages: vi.fn(),
    cancelStream: vi.fn().mockResolvedValue(undefined),
    getStreamState: vi.fn(),
  },
}));

// Mock streaming
vi.mock('@/lib/streaming', () => ({
  streamChat: vi.fn(),
}));

// Mock event bus
vi.mock('@/lib/eventBus', () => ({
  eventBus: {
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  },
}));

// Mock auth store
vi.mock('@/stores/auth', () => ({
  useAuthStore: {
    getState: () => ({
      currentTenantId: 'tenant-1',
      currentWorkspaceId: 'workspace-1',
    }),
  },
}));

vi.mock('@/stores/auth/authStore', () => ({
  useAuthStore: {
    getState: () => ({
      currentTenantId: 'tenant-1',
      currentWorkspaceId: 'workspace-1',
    }),
  },
}));

// Mock UI store
vi.mock('@/stores/ui', () => ({
  useUIStore: {
    getState: () => ({
      setActivePanel: vi.fn(),
    }),
  },
}));

vi.mock('@/lib/notify', () => ({
  notify: {
    success: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('ChatStore', () => {
  beforeEach(() => {
    // Reset store to initial state
    useChatStore.setState({
      conversations: new Map(),
      currentConversationId: null,
      messagesByConversation: new Map(),
      streaming: initialStreamingState,
      isLoading: false,
      isSending: false,
      error: null,
      hasMoreConversations: true,
      conversationsCursor: null,
    });
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should have empty conversations', () => {
      const state = useChatStore.getState();

      expect(state.conversations.size).toBe(0);
      expect(state.currentConversationId).toBeNull();
    });

    it('should have default streaming state', () => {
      const state = useChatStore.getState();

      expect(state.streaming.isStreaming).toBe(false);
      expect(state.streaming.streamedContent).toBe('');
      expect(state.streaming.toolCalls).toHaveLength(0);
    });

    it('should not be loading initially', () => {
      const state = useChatStore.getState();

      expect(state.isLoading).toBe(false);
      expect(state.isSending).toBe(false);
    });
  });

  describe('Conversation Management', () => {
    it('should select a conversation', () => {
      // Add a conversation first
      const mockConversation = {
        id: 'conv-123',
        title: 'Test Conversation',
        messages: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_pinned: false,
        metadata: {},
      };

      useChatStore.setState((state) => {
        const newConversations = new Map(state.conversations);
        newConversations.set(mockConversation.id, mockConversation);
        return { conversations: newConversations };
      });

      // Select the conversation
      const { selectConversation } = useChatStore.getState();
      selectConversation('conv-123');

      expect(useChatStore.getState().currentConversationId).toBe('conv-123');
    });

    it('should get current conversation using selector', () => {
      const mockConversation = {
        id: 'conv-456',
        title: 'Current Conversation',
        messages: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_pinned: false,
        metadata: {},
      };

      useChatStore.setState((state) => {
        const newConversations = new Map(state.conversations);
        newConversations.set(mockConversation.id, mockConversation);
        return {
          conversations: newConversations,
          currentConversationId: mockConversation.id,
        };
      });

      const current = selectCurrentConversation(useChatStore.getState());

      expect(current).toBeDefined();
      expect(current?.id).toBe('conv-456');
      expect(current?.title).toBe('Current Conversation');
    });

    it('should return null when no conversation is selected', () => {
      const current = selectCurrentConversation(useChatStore.getState());

      expect(current).toBeNull();
    });
  });

  describe('Message Management', () => {
    it('should get messages for a conversation using selector', () => {
      const mockMessages = [
        {
          message_id: 'msg-1',
          conversation_id: 'conv-789',
          role: 'user' as const,
          content: 'Hello',
          created_at: new Date().toISOString(),
          status: 'sent' as const,
          metadata: {},
        },
        {
          message_id: 'msg-2',
          conversation_id: 'conv-789',
          role: 'assistant' as const,
          content: 'Hi there!',
          created_at: new Date().toISOString(),
          status: 'sent' as const,
          metadata: {},
        },
      ];

      useChatStore.setState((state) => {
        const newMessages = new Map(state.messagesByConversation);
        newMessages.set('conv-789', mockMessages);
        return { messagesByConversation: newMessages };
      });

      const selectMessages = selectConversationMessages('conv-789');
      const messages = selectMessages(useChatStore.getState());

      expect(messages).toHaveLength(2);
      expect(messages[0].content).toBe('Hello');
      expect(messages[1].content).toBe('Hi there!');
    });

    it('should return empty array for conversation with no messages', () => {
      const selectMessages = selectConversationMessages('non-existent');
      const messages = selectMessages(useChatStore.getState());

      expect(messages).toEqual([]);
    });
  });

  describe('Streaming State', () => {
    it('should update streaming state', () => {
      useChatStore.setState({
        streaming: {
          ...initialStreamingState,
          isStreaming: true,
          currentMessageId: 'msg-streaming',
          streamedContent: 'Hello, how can I',
          streamId: 'stream-1',
          reasoning: { isStreaming: true, content: 'Analyzing request...', chunks: ['Analyzing request...'], isExpanded: false, blocks: new Map(), activeBlockId: null },
        },
      });

      const state = useChatStore.getState();

      expect(state.streaming.isStreaming).toBe(true);
      expect(state.streaming.currentMessageId).toBe('msg-streaming');
      expect(state.streaming.streamedContent).toBe('Hello, how can I');
      expect(state.streaming.reasoning.content).toBe('Analyzing request...');
    });

    it('should track tool calls during streaming', () => {
      const mockToolCalls = [
        {
          tool_id: 'tool-1',
          tool_name: 'search_documents',
          status: 'running' as const,
          started_at: new Date().toISOString(),
          result_chunks: [],
        },
      ];

      useChatStore.setState((state) => ({
        streaming: {
          ...state.streaming,
          isStreaming: true,
          toolCalls: mockToolCalls,
        },
      }));

      const state = useChatStore.getState();

      expect(state.streaming.toolCalls).toHaveLength(1);
      expect(state.streaming.toolCalls[0].tool_name).toBe('search_documents');
    });

    it('should reset streaming state via cancelStream', async () => {
      // Set streaming state
      useChatStore.setState({
        streaming: {
          ...initialStreamingState,
          isStreaming: true,
          currentMessageId: 'msg-1',
          streamedContent: 'Some content',
          streamId: 'stream-1',
          reasoning: { isStreaming: true, content: 'Thinking...', chunks: [], isExpanded: false, blocks: new Map(), activeBlockId: null },
          toolCalls: [{ tool_id: 'tool-1', tool_name: 'test', status: 'running' as const, started_at: new Date().toISOString(), result_chunks: [] }],
        },
      });

      // Reset streaming via cancelStream
      const { cancelStream } = useChatStore.getState();
      await cancelStream();

      const state = useChatStore.getState();

      expect(state.streaming.isStreaming).toBe(false);
      expect(state.streaming.currentMessageId).toBeNull();
      expect(state.streaming.streamedContent).toBe('');
      expect(state.streaming.toolCalls).toHaveLength(0);
    });
  });

  describe('Error Handling', () => {
    it('should clear errors via setError', () => {
      useChatStore.setState({ error: 'Something went wrong' });
      expect(useChatStore.getState().error).toBe('Something went wrong');

      const { setError } = useChatStore.getState();
      setError(null);

      expect(useChatStore.getState().error).toBeNull();
    });
  });

  describe('Stream Recovery', () => {
    const breadcrumb = {
      stream_id: 'stream-recovery',
      conversation_id: 'conversation-recovery',
      message_id: 'message-recovery',
      workspace_id: 'workspace-1',
      started_at: new Date().toISOString(),
      user_message: 'Recover this response',
    };

    it('retains recovery state across transient snapshot failures', async () => {
      vi.useFakeTimers();
      window.localStorage.setItem(
        'cyrenza_active_streams',
        JSON.stringify({ 'workspace-1': breadcrumb }),
      );
      vi.mocked(chatApi.getStreamState).mockRejectedValue(new Error('offline'));

      const recovery = useChatStore.getState().recoverActiveStream();
      await vi.runAllTimersAsync();
      await recovery;

      expect(window.localStorage.getItem('cyrenza_active_streams')).toContain(
        'stream-recovery',
      );
      vi.useRealTimers();
    });

    it('clears recovery state only when the stream is authoritatively missing', async () => {
      window.localStorage.setItem(
        'cyrenza_active_streams',
        JSON.stringify({ 'workspace-1': breadcrumb }),
      );
      vi.mocked(chatApi.getStreamState).mockRejectedValue(
        new NotFoundError('Stream state not found'),
      );

      await useChatStore.getState().recoverActiveStream();

      expect(window.localStorage.getItem('cyrenza_active_streams')).toBeNull();
    });
  });
});
