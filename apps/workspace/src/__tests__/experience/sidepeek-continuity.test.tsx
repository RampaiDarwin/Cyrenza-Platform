import { act, cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AIChatSidePeek } from '@/components/workspace/AIChatSidePeek';
import { tabularAssistantContext } from '@/lib/experience/assistant-context';

const mocks = vi.hoisted(() => ({ list: vi.fn(), get: vi.fn(), create: vi.fn(), select: vi.fn(), fetch: vi.fn() }));
vi.mock('@/lib/api/chat', () => ({ chatApi: { listConversations: mocks.list, getConversation: mocks.get } }));
vi.mock('@/components/workspace/Session', () => ({ Session: () => <div>Same Assistant</div> }));
vi.mock('@/components/ui/overlay/tooltip', () => ({ Tooltip: ({ children }: { children: React.ReactNode }) => children }));
vi.mock('@/stores', async () => {
  const { create } = await import('zustand');
  return { useAuthStore: create(() => ({ currentWorkspaceId: 'ws' })), useChatStore: create(() => ({ conversations: new Map(), currentConversationId: null, streaming: { isStreaming: false }, createConversation: mocks.create, selectConversation: mocks.select, fetchMessages: mocks.fetch })) };
});
import { useAuthStore, useChatStore } from '@/stores';
beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ currentWorkspaceId: 'ws' });
  useChatStore.setState({ currentConversationId: null, conversations: new Map(), streaming: { isStreaming: false } as never });
  mocks.create.mockImplementation(() => { useChatStore.setState({ currentConversationId: 'temp-one' }); return 'temp-one'; });
  mocks.select.mockImplementation((id) => useChatStore.setState({ currentConversationId: id }));
});
afterEach(() => { cleanup(); window.history.replaceState({}, '', '/'); });

it('finds the saved table conversation and preserves it across selection changes', async () => {
  mocks.list.mockResolvedValue({ items: [{ id: 'saved', title: 'Lenders', tabular_id: 'table', deal_id: null, created_at: '', updated_at: '', message_count: 2 }] });
  const { rerender } = render(<AIChatSidePeek isOpen onClose={() => {}} assistantContext={tabularAssistantContext('table')} />);
  await waitFor(() => expect(mocks.select).toHaveBeenCalledWith('saved'));
  rerender(<AIChatSidePeek isOpen onClose={() => {}} assistantContext={tabularAssistantContext('table', null, { kind: 'tabular_cell', ids: ['cell-2'] })} />);
  expect(mocks.list).toHaveBeenCalledTimes(1);
  expect(mocks.create).not.toHaveBeenCalled();
});

it('keeps an empty draft when its server identity arrives, without re-querying', async () => {
  mocks.list.mockResolvedValue({ items: [] });
  render(<AIChatSidePeek isOpen onClose={() => {}} assistantContext={tabularAssistantContext('table')} />);
  await waitFor(() => expect(mocks.create).toHaveBeenCalledTimes(1));
  act(() => useChatStore.setState({ currentConversationId: 'server-one', conversations: new Map([['server-one', { id: 'server-one', tabular_id: 'table', deal_id: null } as never]]), streaming: { isStreaming: true } as never }));
  expect(mocks.create).toHaveBeenCalledTimes(1);
  expect(mocks.list).toHaveBeenCalledTimes(1);
});

it('restores the exact conversation that opened the table', async () => {
  window.history.replaceState({}, '', '/tabular/table?conversation=origin');
  mocks.get.mockResolvedValue({ conversation: { id: 'origin', title: 'Lenders', tabular_id: 'table',
    deal_id: 'deal-1', message_count: 4, created_at: '', updated_at: '' } });
  render(<AIChatSidePeek isOpen onClose={() => {}} assistantContext={tabularAssistantContext('table', 'deal-1')} />);
  await waitFor(() => expect(mocks.select).toHaveBeenCalledWith('origin'));
  expect(mocks.get).toHaveBeenCalledWith('origin', 500);
  expect(mocks.list).not.toHaveBeenCalled();
  expect(mocks.create).not.toHaveBeenCalled();
});

it('keeps the Deal conversation that produced the table without becoming table-owned', async () => {
  window.history.replaceState({}, '', '/tabular/table?conversation=deal-origin');
  mocks.get.mockResolvedValue({
    conversation: { id: 'deal-origin', title: 'Deal instruction', tabular_id: null,
      deal_id: 'deal-1', message_count: 2, created_at: '', updated_at: '' },
    messages: [{ role: 'assistant', results: [{ kind: 'presentation', result_id: 'result-1',
      presentation: { kind: 'schedule', title: 'Lenders', reference: { kind: 'tabular', id: 'table', title: 'Lenders' } } }] }],
  });
  render(<AIChatSidePeek isOpen onClose={() => {}} assistantContext={tabularAssistantContext('table', 'deal-1')} />);
  await waitFor(() => expect(mocks.select).toHaveBeenCalledWith('deal-origin'));
  expect(mocks.create).not.toHaveBeenCalled();
});

it('does not replace an inaccessible origin with an unrelated table conversation', async () => {
  window.history.replaceState({}, '', '/tabular/table?conversation=wrong');
  mocks.get.mockResolvedValue({ conversation: { id: 'wrong', tabular_id: 'another-table', deal_id: 'deal-1' } });
  render(<AIChatSidePeek isOpen onClose={() => {}} assistantContext={tabularAssistantContext('table', 'deal-1')} />);
  await waitFor(() => expect(mocks.get).toHaveBeenCalledWith('wrong', 500));
  expect(mocks.select).not.toHaveBeenCalled();
  expect(mocks.list).not.toHaveBeenCalled();
  expect(mocks.create).not.toHaveBeenCalled();
});

it('scopes lookup to the Collection and rejects a mismatched table origin', async () => {
  mocks.list.mockResolvedValue({ items: [] });
  const context = tabularAssistantContext('table', null, undefined, { collection_id: 'collection-a' });
  const rendered = render(<AIChatSidePeek isOpen onClose={() => {}} assistantContext={context} />);
  await waitFor(() => expect(mocks.list).toHaveBeenCalledWith(1, 1, { workspace_id: 'ws', collection_id: 'collection-a', tabular_id: 'table' }));
  rendered.unmount();
  vi.clearAllMocks();
  mocks.get.mockResolvedValue({ conversation: { id: 'wrong-collection', tabular_id: 'table', collection_id: 'collection-b' } });
  render(<AIChatSidePeek isOpen onClose={() => {}} assistantContext={{ ...context, conversation_id: 'wrong-collection' }} />);
  await waitFor(() => expect(mocks.get).toHaveBeenCalled());
  expect(mocks.select).not.toHaveBeenCalled();
  expect(mocks.create).not.toHaveBeenCalled();
});

it('keeps the current Collection interaction when a general Assistant panel opens', async () => {
  useChatStore.setState({ currentConversationId: 'collection-conversation', conversations: new Map([
    ['collection-conversation', { id: 'collection-conversation', collection_id: 'collection-a', deal_id: null } as never],
  ]) });
  render(<AIChatSidePeek isOpen onClose={() => {}} />);
  await waitFor(() => expect(document.body.textContent).toContain('Same Assistant'));
  expect(mocks.list).not.toHaveBeenCalled();
  expect(mocks.select).not.toHaveBeenCalled();
  expect(mocks.create).not.toHaveBeenCalled();
});
