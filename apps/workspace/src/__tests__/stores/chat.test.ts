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
import { streamChat } from '@/lib/streaming';

// Mock the API module
vi.mock('@/lib/api', () => ({
  chatApi: {
    listConversations: vi.fn(),
    createConversation: vi.fn(),
    deleteConversation: vi.fn(),
    updateConversationTitle: vi.fn(),
    pinConversation: vi.fn(),
    getMessages: vi.fn(),
    cancelStream: vi.fn().mockResolvedValue(undefined),
    getStreamState: vi.fn(),
    getStreamUrl: vi.fn(() => '/api/backend/v1/chat/completions'),
    getResumeStreamUrl: vi.fn((id) => `/api/backend/v1/chat/completions/${id}/resume`),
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
  it('persists pinning even for a saved conversation never opened locally', async () => {
    vi.mocked(chatApi.pinConversation).mockResolvedValue({ conversation_id: 'unopened', is_pinned: true });
    await useChatStore.getState().pinConversation('unopened', true);
    expect(chatApi.pinConversation).toHaveBeenCalledWith('unopened', true);
  });

  it('does not flip the pinned state when its server write fails', async () => {
    useChatStore.setState({ conversations: new Map([['pin-failure', { id: 'pin-failure', title: 'Controlled pin', messages: [], is_pinned: false, created_at: '', updated_at: '' }]]) });
    vi.mocked(chatApi.pinConversation).mockRejectedValueOnce(new Error('Controlled pin failure'));
    await expect(useChatStore.getState().pinConversation('pin-failure', true)).rejects.toThrow('Controlled pin failure');
    expect(useChatStore.getState().conversations.get('pin-failure')?.is_pinned).toBe(false);
  });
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
      composerDrafts: new Map(),
      hasMoreConversations: true,
      conversationsPage: 0,
      conversationsPageSize: 20,
    });
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  describe('Initial State', () => {
    it('starts a fresh instruction through the same safe switch without cancelling entrusted work', async () => {
      const abort = vi.fn();
      vi.mocked(streamChat).mockReturnValue({ abort } as never);
      vi.mocked(chatApi.createConversation).mockReturnValue({ id: 'temp-next', title: '', message_count: 0, created_at: '', updated_at: '' });
      useChatStore.setState({ currentConversationId: 'continuing', conversations: new Map([['continuing', {
        id: 'continuing', title: 'Working assignment', collection_id: 'collection-one', messages: [], is_pinned: false, created_at: '', updated_at: '',
      }]]) });
      await useChatStore.getState().sendMessage({ content: 'Continue the comparison', conversation_id: 'continuing', collection_id: 'collection-one' });
      const handlers = vi.mocked(streamChat).mock.calls.at(-1)![0];
      handlers.onMessageStart!({ stream_id: 'working-stream', message: { id: 'working-answer', conversation_id: 'continuing' } } as never);
      const id = useChatStore.getState().createConversation(undefined, { collection_id: 'collection-one' });
      expect(id).toBe('temp-next');
      expect(abort).toHaveBeenCalledOnce();
      expect(chatApi.cancelStream).not.toHaveBeenCalled();
      expect(useChatStore.getState().streaming.isStreaming).toBe(false);
      expect(useChatStore.getState().isSending).toBe(false);
      expect(window.localStorage.getItem('cyrenza_active_streams')).toContain('working-stream');
      handlers.onMessageStop!({ stream_id: 'working-stream', stop_reason: 'end_turn' } as never);
      expect(useChatStore.getState().currentConversationId).toBe('temp-next');
    });

    it('sends only current-turn file IDs for Collection work and preserves the draft on server identity promotion', async () => {
      vi.mocked(chatApi.createConversation).mockReturnValue({ id: 'temp-collection', title: '', message_count: 0, created_at: '', updated_at: '' });
      const id = useChatStore.getState().createConversation(undefined, { collection_id: 'collection-one' });
      useChatStore.setState({ messagesByConversation: new Map([[id, [{ message_id: 'prior', conversation_id: id, role: 'user', content: 'Earlier evidence', created_at: '', status: 'sent', metadata: { context: { vault_file_ids: ['old-version'] } } }]]]) });
      useChatStore.getState().setComposerDraft(id, 'A follow-up I am still writing');
      vi.mocked(streamChat).mockReturnValue({ abort: vi.fn() } as never);
      await useChatStore.getState().sendMessage({ content: 'Use the current proposal', context: { vault_file_ids: ['current-version'] } });
      const options = vi.mocked(streamChat).mock.calls.at(-1)![0];
      expect(options.body?.collection_id).toBe('collection-one');
      expect(options.body?.vault_file_ids).toEqual(['current-version']);
      options.onMessageStart?.({ type: 'message_start', stream_id: 'collection-stream', message: { id: 'assistant-one', conversation_id: 'saved-collection' } } as never);
      expect(useChatStore.getState().conversations.get('saved-collection')?.collection_id).toBe('collection-one');
      expect(useChatStore.getState().composerDrafts.get('saved-collection')).toBe('A follow-up I am still writing');
      expect(useChatStore.getState().composerDrafts.has(id)).toBe(false);
    });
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
    it('restores Collection and table identity from a cold conversation link absent from the sidebar cache', async () => {
      vi.mocked(chatApi.getMessages).mockResolvedValueOnce({
        conversation: { id: 'cold-link', title: 'Earlier saved work', message_count: 1, created_at: '2026-09-01T00:00:00Z', updated_at: '2026-09-28T00:00:00Z' },
        collection_id: 'authorized-collection', tabular_id: 'original-table', deal_id: null,
        messages: [{ id: 'cold-answer', conversation_id: 'cold-link', role: 'assistant', content: 'Preserved result.', created_at: '2026-09-28T00:00:00Z' }],
        has_more: false, total_messages: 1, pending_user_action: null,
      });
      await useChatStore.getState().fetchMessages('cold-link');
      expect(useChatStore.getState().conversations.get('cold-link')).toMatchObject({
        id: 'cold-link', title: 'Earlier saved work', collection_id: 'authorized-collection', tabular_id: 'original-table',
      });
    });
    it('continues the fetched page instead of counting separately opened conversations', async () => {
      const item = { id: 'old-table-conversation', title: 'Lender comparison', message_count: 2, created_at: '', updated_at: '' };
      const loadedMessage = { message_id: 'saved', conversation_id: item.id, role: 'assistant' as const, content: 'Preserved', created_at: '', status: 'sent' as const, metadata: {} };
      const conversations = new Map(Array.from({ length: 50 }, (_, i) => [`cached-${i}`, { ...item, id: `cached-${i}`, messages: [], is_pinned: false, metadata: {} }]));
      useChatStore.setState({ conversations, messagesByConversation: new Map([[item.id, [loadedMessage]]]) });
      vi.mocked(chatApi.listConversations).mockResolvedValue({ items: [item], total: 1, page: 1, page_size: 10, has_more: true });
      await useChatStore.getState().fetchConversations(10);
      await useChatStore.getState().fetchMoreConversations();
      expect(chatApi.listConversations).toHaveBeenLastCalledWith(2, 10);
      expect(useChatStore.getState().messagesByConversation.get(item.id)).toEqual([loadedMessage]);
      expect(useChatStore.getState().conversations.size).toBe(51);
    });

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
      useChatStore.getState().startStream('cancel-test-stream');
      const { cancelStream } = useChatStore.getState();
      await cancelStream();

      expect(chatApi.cancelStream).toHaveBeenCalledWith('cancel-test-stream');

      const state = useChatStore.getState();

      expect(state.streaming.isStreaming).toBe(false);
      expect(state.streaming.currentMessageId).toBeNull();
      expect(state.streaming.streamedContent).toBe('');
      expect(state.streaming.toolCalls).toHaveLength(0);
    });

    it('keeps the response and recovery state when Stop cannot be confirmed', async () => {
      useChatStore.setState({
        streaming: { ...initialStreamingState, isStreaming: true, streamId: 'still-running', streamedContent: 'Partial work' },
        isSending: true,
      });
      vi.mocked(chatApi.cancelStream).mockRejectedValueOnce(new Error('network unavailable'));
      await useChatStore.getState().cancelStream();
      expect(useChatStore.getState().streaming.isStreaming).toBe(true);
      expect(useChatStore.getState().streaming.streamedContent).toBe('Partial work');
      expect(useChatStore.getState().isSending).toBe(true);
    });

    it('does not cancel a new response when a prior Stop acknowledgement arrives', async () => {
      useChatStore.setState({ streaming: { ...initialStreamingState, isStreaming: true, streamId: 'old-stream' } });
      let acknowledge: (() => void) | undefined;
      vi.mocked(chatApi.cancelStream).mockImplementationOnce(() => new Promise<void>((resolve) => { acknowledge = resolve; }));
      const stopping = useChatStore.getState().cancelStream();
      useChatStore.getState().startStream('new-stream');
      acknowledge?.();
      await stopping;
      expect(useChatStore.getState().streaming.streamId).toBe('new-stream');
      expect(useChatStore.getState().streaming.isStreaming).toBe(true);
    });

    it('persists the complete structured result when a live stream finishes', () => {
      const presentation = {
        presentation_id: 'presentation-1',
        kind: 'analysis' as const,
        title: 'Refinance position',
        metrics: [{ key: 'dscr', label: 'DSCR', value: 1.34, unit: 'x' }],
        reference: {
          kind: 'deal' as const,
          id: 'deal-1',
          title: 'Northbank refinancing',
          href: '/deals/deal-1',
        },
      };
      const assistantMessage = {
        message_id: 'temp-assistant',
        render_key: 'temp-assistant-display',
        conversation_id: 'conversation-1',
        role: 'assistant' as const,
        content: '',
        created_at: new Date().toISOString(),
        status: 'streaming' as const,
        metadata: {},
      };
      useChatStore.setState({
        currentConversationId: 'conversation-1',
        messagesByConversation: new Map([['conversation-1', [assistantMessage]]]),
        streaming: {
          ...initialStreamingState,
          isStreaming: true,
          currentMessageId: 'temp-assistant',
          presentations: [presentation],
        },
      });

      useChatStore.getState().finalizeStream('assistant-1', 'The refinance remains serviceable.');

      expect(useChatStore.getState().messagesByConversation.get('conversation-1')?.[0]).toMatchObject({
        message_id: 'assistant-1', render_key: 'temp-assistant-display',
      });

      const persisted = useChatStore.getState().messagesByConversation
        .get('conversation-1')?.[0].metadata?.presentations?.[0];
      expect(persisted).toEqual(presentation);
      expect(persisted?.kind).toBe('analysis');
      expect(persisted?.reference?.kind).toBe('deal');
      expect(persisted?.metrics?.[0].value).toBe(1.34);
    });

    it('rehydrates the same structured result after conversation reload', async () => {
      const presentation = {
        presentation_id: 'presentation-2',
        kind: 'attention' as const,
        title: 'Material attention',
        attention: [{
          id: 'matter-1',
          title: 'Lease amendment is unresolved',
          severity: 'blocking' as const,
          reference: {
            kind: 'deal' as const,
            id: 'deal-2',
            title: 'Northbank lease renewal',
          },
        }],
      };
      vi.mocked(chatApi.getMessages).mockResolvedValue({
        messages: [{
          id: 'assistant-2',
          role: 'assistant',
          content: 'One matter requires professional attention.',
          created_at: new Date().toISOString(),
          metadata: {},
          results: [{
            result_id: 'result-2',
            kind: 'presentation',
            presentation,
          }, {
            result_id: 'artifact-2',
            kind: 'document',
            document: {
              artifact_id: 'artifact-2',
              title: 'Lease recommendation',
              format: 'docx',
              filename: 'Lease recommendation.docx',
              download_url: '/v1/artifacts/artifact-2/download',
              size_bytes: 2048,
              actions: ['save_to_vault', 'connect_to_deal'],
            },
          }],
          citations: [{
            ordinal: 1,
            marker_id: 'citation-1',
            kind: 'prov',
            source_type: 'vault',
            handle: 'opaque-tenant-handle',
            filename: 'Lease amendment.pdf',
            preview: 'The renewal option remains subject to notice.',
          }],
          attachments: null,
        }],
      } as never);

      await useChatStore.getState().fetchMessages('conversation-2');

      const reloaded = useChatStore.getState().messagesByConversation
        .get('conversation-2')?.[0].metadata?.presentations?.[0];
      expect(reloaded).toEqual(presentation);
      expect(reloaded?.attention?.[0].reference?.kind).toBe('deal');
      const citation = useChatStore.getState().messagesByConversation
        .get('conversation-2')?.[0].metadata?.enriched_citations?.[0];
      expect(citation?.handle).toBe('opaque-tenant-handle');
      expect(citation).not.toHaveProperty('source_file_id');
      const document = useChatStore.getState().messagesByConversation
        .get('conversation-2')?.[0].metadata?.artifacts?.[0];
      expect(document).toEqual(expect.objectContaining({
        artifact_id: 'artifact-2',
        actions: ['save_to_vault', 'connect_to_deal'],
      }));
    });
  });

  describe('Error Handling', () => {
    it.each([false, true])('keeps a framed provider failure on its original stream until the failed terminal frame (partial=%s)', async (partial) => {
      const abort = vi.fn();
      vi.mocked(streamChat).mockReturnValue({ abort } as never);
      useChatStore.setState({ currentConversationId: 'provider-failure', conversations: new Map([['provider-failure', {
        id: 'provider-failure', title: 'Proposal', messages: [], created_at: '', updated_at: '', is_pinned: false,
      }]]) });
      await useChatStore.getState().sendMessage({ content: 'Explain the proposal', conversation_id: 'provider-failure' });
      const handlers = vi.mocked(streamChat).mock.calls.at(-1)![0];
      handlers.onMessageStart!({ stream_id: 'failed-stream', message: { id: 'failed-answer', conversation_id: 'provider-failure' } } as never);
      handlers.onLastEventId?.('1-0');
      handlers.onError!({ stream_id: 'failed-stream', error_code: 'all_providers_failed',
        error_message: 'The AI provider is unavailable.', recoverable: true, partial_content: partial });
      expect(vi.mocked(streamChat)).toHaveBeenCalledTimes(1);
      expect(abort).not.toHaveBeenCalled();
      expect(useChatStore.getState().streaming.isStreaming).toBe(true);
      handlers.onMessageStop!({ stream_id: 'failed-stream', stop_reason: 'error' } as never);
      expect(useChatStore.getState().streaming.isStreaming).toBe(false);
      const saved = useChatStore.getState().messagesByConversation.get('provider-failure')?.at(-1);
      expect(saved?.status).toBe('failed');
      expect(saved?.metadata?.error).toBeTruthy();
    });

    it('sends the structured evidence response so the backend can resolve the pending question', async () => {
      vi.mocked(streamChat).mockReturnValue({ abort: vi.fn() } as never);
      useChatStore.setState({ currentConversationId: 'replacement', conversations: new Map([['replacement', {
        id: 'replacement', title: 'Unreadable proposal', collection_id: 'collection-one', messages: [], created_at: '', updated_at: '', is_pinned: false,
      }]]) });
      useChatStore.getState().setPendingChoice({ choice_id: 'clearer-copy', action_kind: 'upload', prompt_text: 'Supply a clearer copy.',
        options: [{ id: 'evidence_attached', label: 'Evidence attached' }], conversation_id: 'replacement', requested_at: '',
        message_id: null, default_option_id: null, allow_freeform: true, timeout_seconds: null, reason: 'missing_evidence',
        required_document_kinds: [], accepted_extensions: ['pdf'], multiple: true, target: {} });
      const evidence = JSON.stringify({ vault_file_ids: ['current-version'], file_names: ['beta.pdf'] });
      await useChatStore.getState().submitChoice('evidence_attached', evidence);
      const request = vi.mocked(streamChat).mock.calls.at(-1)![0].body;
      expect(request?.conversation_id).toBe('replacement');
      expect(request?.collection_id).toBe('collection-one');
      expect(request?.choice_response).toEqual({ choice_id: 'clearer-copy', option_id: 'evidence_attached', freeform_text: evidence });
    });

    it.each(['end_turn', 'error'] as const)('retains an authorized question when its following turn stops (%s)', async (stopReason) => {
      vi.mocked(streamChat).mockReturnValue({ abort: vi.fn() } as never);
      useChatStore.setState({ currentConversationId: 'question-live', conversations: new Map([['question-live', {
        id: 'question-live', title: 'Conflicting proposals', messages: [], created_at: '', updated_at: '', is_pinned: false,
      }]]) });
      await useChatStore.getState().sendMessage({ content: 'Compare the proposals', conversation_id: 'question-live' });
      const handlers = vi.mocked(streamChat).mock.calls.at(-1)![0];
      handlers.onMessageStart!({ stream_id: 'question-stream', message: { id: 'question-answer', conversation_id: 'question-live' } } as never);
      handlers.onUserAction!({ stream_id: 'question-stream', choice_id: 'governing-fee', prompt_text: 'Which fee governs?', options: [{ id: 'first', label: 'First source' }] } as never);
      expect(useChatStore.getState().streaming.isStreaming).toBe(true);
      expect(useChatStore.getState().streaming.pendingChoice).toBeNull();
      handlers.onTextDelta!({ stream_id: 'question-stream', text: 'The two fees conflict. Which source governs?' } as never);
      handlers.onMessageStop!({ stream_id: 'question-stream', stop_reason: stopReason } as never);
      expect(useChatStore.getState().messagesByConversation.get('question-live')?.at(-1)?.content).toBe('The two fees conflict. Which source governs?');
      expect(useChatStore.getState().streaming.pendingChoice?.choice_id).toBe('governing-fee');
      expect(useChatStore.getState().streaming.isStreaming).toBe(false);
      if (stopReason === 'error') expect(useChatStore.getState().messagesByConversation.get('question-live')?.at(-1)?.metadata?.partial).toBe(true);
    });

    it.each([true, false])('does not replace a live or newly completed response with an older history read (active=%s)', async (active) => {
      const message = { message_id: 'local-answer', conversation_id: 'history-race', role: 'assistant' as const, content: 'Current explanation and question', created_at: '', status: 'sent' as const, metadata: {} };
      useChatStore.setState({ currentConversationId: 'history-race', messagesByConversation: new Map([['history-race', [message]]]),
        streaming: { ...initialStreamingState, isStreaming: true, currentMessageId: message.message_id } });
      let deliver: ((value: Awaited<ReturnType<typeof chatApi.getMessages>>) => void) | undefined;
      vi.mocked(chatApi.getMessages).mockImplementationOnce(() => new Promise((resolve) => { deliver = resolve; }));
      const pending = useChatStore.getState().fetchMessages('history-race');
      if (!active) useChatStore.setState({ streaming: initialStreamingState,
        messagesByConversation: new Map([['history-race', [{ ...message, content: 'Completed explanation and question' }]]]) });
      deliver!({ messages: [{ id: 'server-answer', role: 'assistant', content: '', created_at: '', metadata: {}, results: [], citations: [] }], total_messages: 1 } as never);
      await pending;
      expect(useChatStore.getState().messagesByConversation.get('history-race')?.[0].content)
        .toBe(active ? 'Current explanation and question' : 'Completed explanation and question');
    });

    it('removes prior answers and stops the connection on mid-stream revocation', async () => {
      const abort = vi.fn();
      vi.mocked(streamChat).mockReturnValue({ abort } as never);
      useChatStore.setState({ currentConversationId: 'restricted', messagesByConversation: new Map([['restricted', [{ message_id: 'old', conversation_id: 'restricted', role: 'assistant', content: 'Restricted answer', created_at: '', status: 'sent', metadata: {} }]]]) });
      await useChatStore.getState().sendMessage({ content: 'Continue', conversation_id: 'restricted' });
      const options = vi.mocked(streamChat).mock.calls.at(-1)![0];
      options.onUserAction!({ stream_id: 'restricted-stream', choice_id: 'restricted-choice', prompt_text: 'Restricted question', options: [] } as never);
      options.onError!({ error_code: 'ACCESS_REVOKED', error_message: 'Access is no longer available.', recoverable: false, partial_content: false });
      options.onMessageStop!({ stream_id: 'restricted-stream', stop_reason: 'end_turn' } as never);
      expect(useChatStore.getState().messagesByConversation.has('restricted')).toBe(false);
      expect(useChatStore.getState().streaming.pendingChoice).toBeNull();
      expect(useChatStore.getState().streaming.isStreaming).toBe(false);
      expect(useChatStore.getState().error).toContain('no longer available');
      expect(abort).toHaveBeenCalled();
    });

    it('clears cached answers after authoritative denial but preserves them during an outage', async () => {
      const message = { message_id: 'restricted', conversation_id: 'restricted', role: 'assistant' as const, content: 'Private result', created_at: '', status: 'sent' as const, metadata: {} };
      useChatStore.setState({ currentConversationId: 'restricted', messagesByConversation: new Map([['restricted', [message]]]) });
      vi.mocked(chatApi.getMessages).mockRejectedValue(new Error('offline'));
      await useChatStore.getState().fetchMessages('restricted');
      expect(useChatStore.getState().messagesByConversation.get('restricted')).toEqual([message]);
      useChatStore.setState({ streaming: { ...initialStreamingState, isStreaming: true } });
      vi.mocked(chatApi.getMessages).mockRejectedValue(new NotFoundError('Conversation not found'));
      await useChatStore.getState().fetchMessages('restricted');
      expect(useChatStore.getState().messagesByConversation.has('restricted')).toBe(false);
      expect(useChatStore.getState().error).toContain('no longer available');
    });

    it('a late revoked event cannot erase a different conversation', async () => {
      vi.mocked(streamChat).mockReturnValue({ abort: vi.fn() } as never);
      useChatStore.setState({ currentConversationId: 'old' });
      await useChatStore.getState().sendMessage({ content: 'Continue', conversation_id: 'old' });
      const options = vi.mocked(streamChat).mock.calls.at(-1)![0];
      const safe = { message_id: 'safe', conversation_id: 'new', role: 'assistant' as const, content: 'Unrelated result', created_at: '', status: 'sent' as const, metadata: {} };
      useChatStore.setState({ currentConversationId: 'new', messagesByConversation: new Map([['new', [safe]]]) });
      options.onError!({ error_code: 'ACCESS_REVOKED', error_message: 'Unavailable', recoverable: false, partial_content: false });
      expect(useChatStore.getState().messagesByConversation.get('new')).toEqual([safe]);
    });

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

    it('reloads a saved incomplete document turn as failed rather than completed', async () => {
      vi.mocked(chatApi.getMessages).mockResolvedValue({ messages: [{
        id: 'saved-incomplete', role: 'assistant', content: '',
        created_at: new Date().toISOString(),
        metadata: { stop_reason: 'error', partial: true,
          error: 'The response did not finish. Any saved result remains available to inspect.',
          duration_ms: 62207 }, results: [], citations: [],
      }], total: 1 } as never);
      await useChatStore.getState().fetchMessages('conversation-recovery');
      const restored = useChatStore.getState().messagesByConversation.get('conversation-recovery')?.[0];
      expect(restored?.status).toBe('failed');
      expect(restored?.metadata?.duration_ms).toBe(62207);
      expect(restored?.metadata?.error).toContain('did not finish');
    });

    it('reattaches to a running turn instead of resubmitting or marking it interrupted', async () => {
      vi.useFakeTimers();
      window.localStorage.setItem('cyrenza_active_streams', JSON.stringify({ 'workspace-1': breadcrumb }));
      vi.mocked(chatApi.getStreamState).mockResolvedValue({
        ...breadcrumb, status: 'streaming', content: 'Already produced text', results: [],
        updated_at: breadcrumb.started_at, final_committed_at: null,
      });
      vi.mocked(chatApi.listConversations).mockResolvedValue({ items: [], total: 0, page: 1, page_size: 20, has_more: false } as never);
      vi.mocked(chatApi.getMessages).mockResolvedValue({ messages: [], total: 0 } as never);
      vi.mocked(streamChat).mockReturnValue({ abort: vi.fn() } as never);
      const recovering = useChatStore.getState().recoverActiveStream();
      await vi.advanceTimersByTimeAsync(1250);
      await recovering;
      const options = vi.mocked(streamChat).mock.calls.at(-1)![0];
      expect(options.method).toBe('GET');
      expect(options.url).toContain('/stream-recovery/resume');
      expect(options.body).toBeUndefined();
      expect(useChatStore.getState().streaming.isStreaming).toBe(true);
      expect(useChatStore.getState().streaming.streamedContent).toBe('');
      expect(window.localStorage.getItem('cyrenza_active_streams')).toContain('stream-recovery');
      options.onError!({ error_code: 'ACCESS_REVOKED', error_message: 'Unavailable', recoverable: false, partial_content: false });
      expect(useChatStore.getState().messagesByConversation.has('conversation-recovery')).toBe(false);
      vi.useRealTimers();
    });

    it('replaces a recovered Thinking state when the saved turn completes without a terminal SSE frame', async () => {
      vi.useFakeTimers();
      window.localStorage.setItem('cyrenza_active_streams', JSON.stringify({ 'workspace-1': breadcrumb }));
      const active = { ...breadcrumb, status: 'streaming' as const, content: '', results: [],
        updated_at: breadcrumb.started_at, final_committed_at: null };
      vi.mocked(chatApi.getStreamState).mockResolvedValueOnce(active).mockResolvedValueOnce(active).mockResolvedValueOnce(active)
        .mockResolvedValue({ ...active, status: 'completed', final_committed_at: breadcrumb.started_at });
      vi.mocked(chatApi.listConversations).mockResolvedValue({ items: [], total: 0, page: 1, page_size: 20, has_more: false } as never);
      vi.mocked(chatApi.getMessages).mockResolvedValue({ messages: [], total: 0 } as never);
      const abort = vi.fn();
      vi.mocked(streamChat).mockReturnValue({ abort } as never);
      const recovery = useChatStore.getState().recoverActiveStream();
      await vi.advanceTimersByTimeAsync(1250);
      await recovery;
      expect(useChatStore.getState().streaming.isStreaming).toBe(true);
      await vi.advanceTimersByTimeAsync(5000);
      expect(useChatStore.getState().streaming.isStreaming).toBe(false);
      expect(abort).toHaveBeenCalled();
      expect(vi.mocked(chatApi.getMessages).mock.calls.length).toBeGreaterThanOrEqual(2);
      expect(window.localStorage.getItem('cyrenza_active_streams')).toBeNull();
      vi.useRealTimers();
    });

    it('keeps checking the saved turn when recovered SSE disconnects first', async () => {
      vi.useFakeTimers();
      window.localStorage.setItem('cyrenza_active_streams', JSON.stringify({ 'workspace-1': breadcrumb }));
      const active = { ...breadcrumb, status: 'streaming' as const, content: '', results: [],
        updated_at: breadcrumb.started_at, final_committed_at: null };
      vi.mocked(chatApi.getStreamState).mockResolvedValueOnce(active).mockResolvedValueOnce(active).mockResolvedValueOnce(active)
        .mockResolvedValue({ ...active, status: 'completed', final_committed_at: breadcrumb.started_at });
      vi.mocked(chatApi.listConversations).mockResolvedValue({ items: [], total: 0, page: 1, page_size: 20, has_more: false } as never);
      vi.mocked(chatApi.getMessages).mockResolvedValue({ messages: [], total: 0 } as never);
      vi.mocked(streamChat).mockReturnValue({ abort: vi.fn() } as never);
      const recovery = useChatStore.getState().recoverActiveStream();
      await vi.advanceTimersByTimeAsync(1250);
      await recovery;
      const options = vi.mocked(streamChat).mock.calls.at(-1)![0];
      options.onError?.({ error_code: 'STREAM_INTERRUPTED', error_message: 'Connection lost', recoverable: true, partial_content: false });
      expect(useChatStore.getState().streaming.isStreaming).toBe(true);
      await vi.advanceTimersByTimeAsync(5000);
      expect(useChatStore.getState().streaming.isStreaming).toBe(false);
      expect(window.localStorage.getItem('cyrenza_active_streams')).toBeNull();
      vi.useRealTimers();
    });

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
