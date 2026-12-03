import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { create } from 'zustand';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ list: vi.fn(), get: vi.fn(), create: vi.fn(), select: vi.fn(), fetch: vi.fn() }));
vi.mock('@/lib/api/chat', () => ({ chatApi: { listConversations: mocks.list, getConversation: mocks.get } }));
vi.mock('@/lib/experience', () => ({
  dealAssistantContext: (id: string) => ({ deal_id: id, tabular_context: null }),
  dealListQueryOptions: () => ({ queryKey: ['deals'], queryFn: async () => ({ deals: [] }) }),
  dealQueryOptions: () => ({ queryKey: ['deal'], queryFn: async () => ({
    deal: { deal_id: 'deal-1', name: 'Northbank', deal_type: 'debt_placement' },
    capabilities: { can_share: false },
  }) }),
}));
vi.mock('@/components/workspace/Session', async () => {
  const { useChatStore } = await import('@/stores');
  return { Session: () => <div>Assistant conversation {useChatStore((state: { currentConversationId: string | null }) => state.currentConversationId)}</div> };
});
vi.mock('@/components/workspace/DealSharing', () => ({ DealSharing: () => null }));
vi.mock('@/stores', () => {
  const useAuthStore = create(() => ({ currentWorkspaceId: 'ws' }));
  const useChatStore = create(() => ({
    currentConversationId: 'unrelated',
    conversations: new Map([['unrelated', { id: 'unrelated', deal_id: null }]]),
    streaming: { isStreaming: false },
    createConversation: mocks.create,
    selectConversation: mocks.select,
    fetchMessages: mocks.fetch,
  }));
  const useUIStore = create(() => ({ setBreadcrumbTrail: vi.fn() }));
  return { useAuthStore, useChatStore, useUIStore };
});

import { Deals } from '@/components/workspace/Deals';
import { useChatStore } from '@/stores';

beforeEach(() => {
  vi.clearAllMocks();
  useChatStore.setState({
    currentConversationId: 'unrelated',
    conversations: new Map([['unrelated', { id: 'unrelated', deal_id: null }]]) as never,
    streaming: { isStreaming: false } as never,
  });
  mocks.select.mockImplementation((id: string) => useChatStore.setState({ currentConversationId: id }));
  mocks.create.mockImplementation(() => {
    useChatStore.setState({ currentConversationId: 'temp-deal' });
    return 'temp-deal';
  });
});
afterEach(() => { cleanup(); window.history.replaceState({}, '', '/'); });

function openDeal() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(<QueryClientProvider client={client}><Deals dealId="deal-1" /></QueryClientProvider>);
  return { ...view, client };
}

it('restores the latest saved Deal conversation before showing the Assistant', async () => {
  mocks.list.mockResolvedValue({ items: [{ id: 'saved-deal', title: 'Financing review', deal_id: 'deal-1',
    tabular_id: 'table-1', message_count: 4, created_at: '', updated_at: '' }] });
  const { client } = openDeal();
  expect(screen.queryByText('Assistant conversation unrelated')).not.toBeInTheDocument();
  await screen.findByText('Assistant conversation saved-deal');
  expect(mocks.list).toHaveBeenCalledWith(1, 1, { workspace_id: 'ws', deal_id: 'deal-1' });
  expect(mocks.select).toHaveBeenCalledWith('saved-deal');
  expect(mocks.create).not.toHaveBeenCalled();
  client.clear();
});

it('starts a fresh Deal draft only when no active conversation exists', async () => {
  mocks.list.mockResolvedValue({ items: [] });
  const { client } = openDeal();
  await screen.findByText('Assistant conversation temp-deal');
  expect(mocks.create).toHaveBeenCalledTimes(1);
  expect(mocks.select).not.toHaveBeenCalled();
  client.clear();
});

it('returns to the exact Deal conversation named by a table link', async () => {
  window.history.replaceState({}, '', '/deals/deal-1?conversation=origin');
  mocks.get.mockResolvedValue({ conversation: { id: 'origin', title: 'Lender review', deal_id: 'deal-1',
    tabular_id: 'table-1', message_count: 3, created_at: '', updated_at: '' } });
  const { client } = openDeal();
  await screen.findByText('Assistant conversation origin');
  expect(mocks.get).toHaveBeenCalledWith('origin');
  expect(mocks.list).not.toHaveBeenCalled();
  client.clear();
});

it('does not create a blank conversation when restoration fails', async () => {
  mocks.list.mockRejectedValue(new Error('Unavailable'));
  const { client } = openDeal();
  await screen.findByText('Conversation unavailable');
  await waitFor(() => expect(mocks.create).not.toHaveBeenCalled());
  expect(screen.queryByText('Assistant conversation unrelated')).not.toBeInTheDocument();
  client.clear();
});
