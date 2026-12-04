import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { WorkspaceSidebar } from '@/components/workspace/WorkspaceSidebar';
import { History } from '@/components/workspace/History';
import type { Conversation } from '@/stores/chat/types';
import type { ConversationItem } from '@/hooks/useChatConversations';

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  prefetch: vi.fn(),
  switchWorkspace: vi.fn(),
  logout: vi.fn(),
  selectConversation: vi.fn(),
  pinConversation: vi.fn(),
  deleteConversation: vi.fn(),
  updateConversationTitle: vi.fn(),
  refetch: vi.fn(),
  restoreConversation: vi.fn(),
  notifySuccess: vi.fn(),
  notifyError: vi.fn(),
  conversations: [] as ConversationItem[],
  localConversations: new Map<string, Conversation>(),
  sharedAvailable: true,
  archivedAvailable: false,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/home',
  useRouter: () => ({ prefetch: mocks.prefetch }),
}));
vi.mock('@/lib/workspace-navigation', () => ({ navigateWorkspace: mocks.navigate }));
vi.mock('@/components/workspace/CollectionSidebarSection', () => ({ CollectionSidebarSection: () => <section aria-label="Collections"><p>Collections</p></section> }));
vi.mock('@/lib/api/chat', () => ({ chatApi: { restoreConversation: mocks.restoreConversation } }));
vi.mock('@/lib/notify', () => ({ notify: { success: mocks.notifySuccess, error: mocks.notifyError } }));
vi.mock('@/lib/react-query', () => ({ queryClient: { invalidateQueries: mocks.refetch } }));
vi.mock('@tanstack/react-query', () => ({ useQuery: () => ({ data: { workspaces: mocks.archivedAvailable ? [{ is_personal: false }] : [] } }) }));
vi.mock('@/hooks/useFirmProfile', () => ({ useFirmProfile: () => ({ data: { name: 'Example firm' } }) }));
vi.mock('@/hooks/useChatConversations', () => ({
  useFlatConversations: () => ({
    conversations: mocks.conversations,
    isLoading: false,
    isError: false,
    hasNextPage: false,
    refetch: mocks.refetch,
  }),
}));
vi.mock('@/stores', () => {
  const workspaces = new Map([
    ['space-1', { workspace_id: 'space-1', name: 'Example Space', shared: true, is_personal: false, is_archived: false }],
    ['space-2', { workspace_id: 'space-2', name: 'Investment Team', shared: true, is_personal: false, is_archived: false }],
    ['personal', { workspace_id: 'personal', name: 'Personal Workspace', shared: false, is_personal: true, is_archived: false }],
    ['archived', { workspace_id: 'archived', name: 'Archived Space', shared: true, is_personal: false, is_archived: true }],
  ]);
  return {
    useAuthStore: (selector: (state: unknown) => unknown) => selector({
      user: { name: 'Sam Case', email: 'sam@example.test' },
      logout: mocks.logout,
    }),
    useWorkspacesStore: (selector: (state: unknown) => unknown) => selector({
      workspaces: mocks.sharedAvailable ? workspaces : new Map([['personal', workspaces.get('personal')]]),
      currentWorkspaceId: 'space-1',
      switchWorkspace: mocks.switchWorkspace,
    }),
    useChatStore: (selector: (state: unknown) => unknown) => selector({
      conversations: mocks.localConversations,
      currentConversationId: 'conversation-6',
      selectConversation: mocks.selectConversation,
      pinConversation: mocks.pinConversation,
      deleteConversation: mocks.deleteConversation,
      updateConversationTitle: mocks.updateConversationTitle,
      streaming: { isStreaming: false },
    }),
  };
});

beforeEach(() => {
  vi.clearAllMocks();
  mocks.localConversations = new Map();
  mocks.sharedAvailable = true;
  mocks.archivedAvailable = false;
  mocks.pinConversation.mockResolvedValue(undefined);
  mocks.deleteConversation.mockResolvedValue(undefined);
  mocks.updateConversationTitle.mockResolvedValue(undefined);
  mocks.refetch.mockResolvedValue({});
  mocks.restoreConversation.mockResolvedValue(undefined);
  mocks.conversations = Array.from({ length: 6 }, (_, index) => ({
    id: `conversation-${index + 1}`,
    title: `Instruction ${index + 1}`,
    message_count: 2,
    created_at: '2026-09-01T10:00:00Z',
    updated_at: `2026-09-0${index + 1}T10:00:00Z`,
  }));
});

it('removes shared-space navigation even when historical shared records are cached', () => {
  render(<WorkspaceSidebar activeRoute="session" collapsed={false} onToggle={vi.fn()} onNewInstruction={vi.fn()} />);
  expect(screen.queryByRole('region', { name: 'Spaces' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Investment Team' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Sam Case' }));
  expect(screen.queryByRole('button', { name: 'Shared spaces' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Settings' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Log out' })).toBeVisible();
});

it('shows a Collections label, not an item, and reopens Collection context from Recents', () => {
  mocks.conversations[5] = { ...mocks.conversations[5], collection_id: 'collection-context' } as ConversationItem;
  render(<WorkspaceSidebar activeRoute="session" collapsed={false} onToggle={vi.fn()} onNewInstruction={vi.fn()} />);
  expect(screen.getByRole('region', { name: 'Collections' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Collections' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Vault' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Deals' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Instruction 6' }));
  expect(mocks.navigate).toHaveBeenCalledWith('/collections/collection-context?conversation=conversation-6');
});

it('does not present a Spaces feature to someone with only their own account', () => {
  mocks.sharedAvailable = false;
  render(<WorkspaceSidebar activeRoute="session" collapsed={false} onToggle={vi.fn()} onNewInstruction={vi.fn()} />);
  expect(screen.queryByRole('region', { name: 'Spaces' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Sam Case' }));
  expect(screen.queryByRole('button', { name: 'Shared spaces' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Settings' })).toBeVisible();
});

it('shows four recent conversations and puts history inside the Recents menu', async () => {
  mocks.localConversations.set('conversation-2', {
    id: 'conversation-2', title: 'Updated title', messages: [], is_pinned: false,
    created_at: '2026-09-02T10:00:00Z', updated_at: '2026-09-07T10:00:00Z',
  });
  render(<WorkspaceSidebar activeRoute="session" collapsed={false} onToggle={vi.fn()} onNewInstruction={vi.fn()} />);
  const recents = screen.getByRole('region', { name: 'Recents' });
  expect(within(recents).getAllByRole('listitem').map((item) => item.textContent))
    .toEqual(['Updated title', 'Instruction 6', 'Instruction 5', 'Instruction 4']);
  expect(within(recents).getByRole('button', { name: 'Instruction 6' })).toHaveAttribute('aria-current', 'page');
  fireEvent.click(within(recents).getByRole('button', { name: 'Updated title' }));
  expect(mocks.selectConversation).toHaveBeenCalledWith('conversation-2');
  expect(mocks.navigate).toHaveBeenCalledWith('/home?conversation=conversation-2');
  expect(screen.queryByText('View history')).not.toBeInTheDocument();
  await userEvent.click(within(recents).getByRole('button', { name: 'Recents menu' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'View history' }));
  expect(mocks.navigate).toHaveBeenLastCalledWith('/history');
});

it('keeps the Recents menu and history accessible when collapsed', async () => {
  render(<WorkspaceSidebar activeRoute="history" collapsed onToggle={vi.fn()} onNewInstruction={vi.fn()} />);
  expect(screen.queryByRole('button', { name: 'View history' })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Recents menu' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'View history' }));
  expect(mocks.navigate).toHaveBeenCalledWith('/history');
});

it('provides icon actions without opening the conversation and archives with Undo', async () => {
  render(<WorkspaceSidebar activeRoute="session" collapsed={false} onToggle={vi.fn()} onNewInstruction={vi.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: 'Pin Instruction 6' }));
  expect(mocks.pinConversation).toHaveBeenCalledWith('conversation-6', true);
  expect(mocks.selectConversation).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Archive Instruction 6' }));
  expect(mocks.deleteConversation).toHaveBeenCalledWith('conversation-6');
  const options = mocks.notifySuccess.mock.calls[0][1];
  expect(options.action.label).toBe('Undo');
  await options.action.onClick();
  expect(mocks.restoreConversation).toHaveBeenCalledWith('conversation-6');
});

it('keeps rename input after a failed save and never treats it as success', async () => {
  mocks.updateConversationTitle.mockRejectedValueOnce(new Error('Controlled rename failure'));
  render(<WorkspaceSidebar activeRoute="session" collapsed={false} onToggle={vi.fn()} onNewInstruction={vi.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: 'Rename Instruction 6' }));
  await userEvent.clear(screen.getByLabelText('Conversation name'));
  await userEvent.type(screen.getByLabelText('Conversation name'), 'Revised instruction');
  await userEvent.click(screen.getByRole('button', { name: 'Save name' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Controlled rename failure');
  expect(screen.getByLabelText('Conversation name')).toHaveValue('Revised instruction');
});

it.each([false, true])('hides Recents and View history when empty (collapsed: %s)', (collapsed) => {
  mocks.conversations = [];
  render(<WorkspaceSidebar activeRoute="session" collapsed={collapsed} onToggle={vi.fn()} onNewInstruction={vi.fn()} />);
  expect(screen.queryByRole('region', { name: 'Recents' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'View history' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Recents menu' })).not.toBeInTheDocument();
  expect(screen.queryByText('No recent conversations')).not.toBeInTheDocument();
});

it('shows all conversations on the full history page and can search and reopen older instructions', () => {
  render(<History />);
  expect(screen.getByText('6 conversations')).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: 'Find in history' }), { target: { value: 'Instruction 1' } });
  expect(screen.getByText('1 conversation')).toBeInTheDocument();
  expect(screen.queryByText('Instruction 6')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Instruction 1' }));
  expect(mocks.selectConversation).toHaveBeenCalledWith('conversation-1');
  expect(mocks.navigate).toHaveBeenCalledWith('/home?conversation=conversation-1');
});
