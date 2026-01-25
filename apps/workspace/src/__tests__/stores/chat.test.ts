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
import { useChatStore, selectCurrentConversation, selectConversationMessages } from '@/stores/chat/chatStore';

// Mock the API module
vi.mock('@/lib/api', () => ({
  chatApi: {
    listConversations: vi.fn(),
    createConversation: vi.fn(),
    deleteConversation: vi.fn(),
    updateConversationTitle: vi.fn(),
    getMessages: vi.fn(),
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
      accessToken: 'mock-token',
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

describe('ChatStore', () => {
  beforeEach(() => {
    // Reset store to initial state
    useChatStore.setState({
      conversations: new Map(),
      currentConversationId: null,
      messagesByConversation: new Map(),
      streaming: {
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
      },
      isLoading: false,
      isSending: false,
      error: null,
      hasMoreConversations: true,
      conversationsCursor: null,
    });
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
          isStreaming: true,
          currentMessageId: 'msg-streaming',
          streamedContent: 'Hello, how can I',
          thinking: 'Analyzing request...',
          thinkingStage: null,
          toolCalls: [],
          artifacts: [],
          streamingArtifactId: null,
          citations: [],
          agentRouting: null,
          plan: null,
          streamId: 'stream-1',
        },
      });

      const state = useChatStore.getState();

      expect(state.streaming.isStreaming).toBe(true);
      expect(state.streaming.currentMessageId).toBe('msg-streaming');
      expect(state.streaming.streamedContent).toBe('Hello, how can I');
      expect(state.streaming.thinking).toBe('Analyzing request...');
    });

    it('should track tool calls during streaming', () => {
      const mockToolCalls = [
        {
          tool_id: 'tool-1',
          tool_name: 'search_documents',
          status: 'running' as const,
          started_at: new Date().toISOString(),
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

    it('should reset streaming state via cancelStream', () => {
      // Set streaming state
      useChatStore.setState({
        streaming: {
          isStreaming: true,
          currentMessageId: 'msg-1',
          streamedContent: 'Some content',
          thinking: 'Thinking...',
          thinkingStage: null,
          toolCalls: [{ tool_id: 'tool-1', tool_name: 'test', status: 'running' as const, started_at: new Date().toISOString() }],
          artifacts: [],
          streamingArtifactId: null,
          citations: [],
          agentRouting: null,
          plan: null,
          streamId: 'stream-1',
        },
      });

      // Reset streaming via cancelStream
      const { cancelStream } = useChatStore.getState();
      cancelStream();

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
});
