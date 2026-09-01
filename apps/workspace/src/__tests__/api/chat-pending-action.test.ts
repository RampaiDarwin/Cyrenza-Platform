import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get, post, put, del } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  del: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({ get, post, put, del }));
vi.mock('@/lib/workspace-context', () => ({ getActiveWorkspaceId: () => 'workspace-1' }));

import { chatApi } from '@/lib/api/chat';

describe('durable Home user action contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rehydrates a pending evidence request from conversation detail', async () => {
    get.mockResolvedValue({
      conversation_id: 'conversation-1',
      title: 'Review the acquisition',
      messages: [],
      total_messages: 0,
      created_at: '2026-08-24T10:00:00Z',
      updated_at: '2026-08-24T10:00:00Z',
      pending_user_action: {
        choice_id: 'action-1',
        prompt_text: 'Attach the current rent roll.',
        options: [{ id: 'evidence_attached', label: 'Evidence attached' }],
        default_option_id: null,
        allow_freeform: true,
        timeout_seconds: null,
        action_kind: 'upload',
        reason: 'missing_evidence',
        required_document_kinds: ['rent_roll'],
        accepted_extensions: ['xlsx', 'csv'],
        multiple: false,
        target: { object_type: 'deal', object_id: 'deal-1' },
        message_id: 'message-1',
        requested_at: '2026-08-24T10:00:00Z',
      },
    });

    const response = await chatApi.getConversation('conversation-1');

    expect(response.pending_user_action).toEqual(expect.objectContaining({
      choice_id: 'action-1',
      action_kind: 'upload',
      required_document_kinds: ['rent_roll'],
      accepted_extensions: ['xlsx', 'csv'],
      multiple: false,
    }));
    expect(get).toHaveBeenCalledWith('/conversations/conversation-1', { limit: 100, offset: 0 });
  });

  it('preserves a document result on its Assistant message', async () => {
    get.mockResolvedValue({
      conversation_id: 'conversation-1',
      title: 'Northbank note',
      messages: [{
        message_id: 'message-1',
        role: 'assistant',
        content: 'The note is ready.',
        results: [{
          result_id: 'artifact-1',
          kind: 'document',
          document: {
            artifact_id: 'artifact-1',
            title: 'Northbank screening note',
            format: 'docx',
            filename: 'Northbank screening note.docx',
            size_bytes: 1024,
            download_url: '/v1/artifacts/artifact-1/download',
            actions: ['save_to_vault', 'connect_to_deal'],
          },
        }],
        created_at: '2026-08-24T10:00:00Z',
      }],
      total_messages: 1,
      created_at: '2026-08-24T10:00:00Z',
      updated_at: '2026-08-24T10:00:00Z',
      pending_user_action: null,
    });

    const response = await chatApi.getConversation('conversation-1');

    expect(response.messages[0]?.results?.[0]).toEqual(expect.objectContaining({
      result_id: 'artifact-1',
      kind: 'document',
    }));
  });
});
