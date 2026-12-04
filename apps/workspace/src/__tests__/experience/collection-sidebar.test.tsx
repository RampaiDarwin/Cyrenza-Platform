import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  data: [] as Array<{ id: string; name: string; workspace_id: string; deal_id?: string | null }>,
  isError: false, create: vi.fn(), choose: vi.fn(), rename: vi.fn(), archive: vi.fn(), restore: vi.fn(), remove: vi.fn(),
  files: vi.fn(), listConversations: vi.fn(), navigate: vi.fn(), createConversation: vi.fn(), selectConversation: vi.fn(), history: vi.fn(),
}));
vi.mock('@/hooks/useCollections', () => ({
  useCollections: () => ({ data: mocks.isError ? undefined : mocks.data, isError: mocks.isError, isLoading: false,
    refetch: vi.fn(), create: { mutateAsync: mocks.create, isPending: false }, rename: { mutateAsync: mocks.rename },
    archive: { mutateAsync: mocks.archive }, restore: { mutateAsync: mocks.restore }, removeEmpty: { mutateAsync: mocks.remove } }),
  useCollectionSelection: () => ({ select: { mutateAsync: mocks.choose, isPending: false } }),
}));
vi.mock('@/lib/api/collections', () => ({ collectionsApi: { files: mocks.files } }));
vi.mock('@/lib/api/chat', () => ({ chatApi: { listConversations: mocks.listConversations } }));
vi.mock('@/hooks/useConversationHistory', () => ({ useConversationHistory: mocks.history }));
vi.mock('@/lib/workspace-navigation', () => ({ navigateWorkspace: mocks.navigate }));
vi.mock('@/stores', () => {
  const auth = { currentWorkspaceId: 'account' };
  const chat = { currentConversationId: null, selectConversation: mocks.selectConversation, createConversation: mocks.createConversation };
  return {
    useAuthStore: Object.assign((selector: (value: typeof auth) => unknown) => selector(auth), { getState: () => auth }),
    useChatStore: (selector: (value: typeof chat) => unknown) => selector(chat),
  };
});
import { CollectionSidebarSection } from '@/components/workspace/CollectionSidebarSection';
beforeEach(() => {
  vi.clearAllMocks(); mocks.data = []; mocks.isError = false;
  mocks.create.mockResolvedValue({ id: 'created', name: 'Named work', workspace_id: 'account' });
  mocks.choose.mockImplementation(async (id) => ({ collection_id: id, source: 'last_selected' }));
  mocks.files.mockResolvedValue({ files: [], unavailable_material: false });
  mocks.listConversations.mockResolvedValue({ items: [] });
  mocks.rename.mockResolvedValue({}); mocks.archive.mockResolvedValue({}); mocks.restore.mockResolvedValue({}); mocks.remove.mockResolvedValue(undefined);
  mocks.history.mockReturnValue({ conversations: [{ id: 'instruction', title: 'Earlier instruction', collection_id: 'one', deal_id: null }],
    isLoading: false, isError: false, hasNextPage: false });
});
afterEach(cleanup);

it('renders Collections only as a label, then creates a folder with a name', async () => {
  render(<CollectionSidebarSection collapsed={false} />);
  const region = screen.getByRole('region', { name: 'Collections' });
  expect(within(region).getByText('Collections', { selector: 'p' })).toBeVisible();
  expect(within(region).queryByRole('button', { name: /^Collections$/ })).not.toBeInTheDocument();
  expect(within(region).queryByRole('listitem')).not.toBeInTheDocument();
  fireEvent.click(within(region).getByRole('button', { name: 'New Collection' }));
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Named work' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create Collection' }));
  await waitFor(() => expect(mocks.create).toHaveBeenCalledWith({ name: 'Named work' }));
  await waitFor(() => expect(mocks.choose).toHaveBeenCalledWith('created'));
  await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith('/collections/created'));
});

it('aligns the Collection item, saves the selection, and nests conversations without a second New instruction', async () => {
  mocks.data = [{ id: 'one', name: 'Northbank file', workspace_id: 'account', deal_id: null }];
  render(<CollectionSidebarSection collapsed={false} />);
  const region = screen.getByRole('region', { name: 'Collections' });
  const folder = within(region).getByRole('button', { name: 'Northbank file' });
  expect(folder).toHaveAttribute('aria-expanded', 'false');
  expect(folder.querySelector('svg')).toHaveClass('text-muted-foreground');
  fireEvent.click(folder);
  expect(folder).toHaveAttribute('aria-expanded', 'true');
  await waitFor(() => expect(mocks.choose).toHaveBeenCalledWith('one'));
  await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith('/collections/one'));
  expect(mocks.history).toHaveBeenCalledWith(false, 'one', true);
  fireEvent.click(within(region).getByRole('button', { name: 'Earlier instruction' }));
  await waitFor(() => expect(mocks.selectConversation).toHaveBeenCalledWith('instruction'));
  await waitFor(() => expect(mocks.navigate).toHaveBeenLastCalledWith('/collections/one?conversation=instruction'));
  expect(within(region).queryByRole('button', { name: 'New instruction in Northbank file' })).not.toBeInTheDocument();
  expect(within(region).getByRole('button', { name: 'Manage Northbank file' })).toBeInTheDocument();
});

it('withholds saved folder names when catalog access fails', () => {
  mocks.isError = true; mocks.data = [{ id: 'one', name: 'Restricted', workspace_id: 'account' }];
  render(<CollectionSidebarSection collapsed={false} />);
  expect(screen.getByRole('alert')).toHaveTextContent('Collections unavailable');
  expect(screen.queryByRole('button', { name: 'Restricted' })).not.toBeInTheDocument();
});

it('opens the sidebar when a folder is chosen from the collapsed rail', async () => {
  mocks.data = [{ id: 'one', name: 'Northbank file', workspace_id: 'account' }];
  const expand = vi.fn();
  render(<CollectionSidebarSection collapsed onExpandSidebar={expand} />);
  fireEvent.click(screen.getByRole('button', { name: 'Northbank file' }));
  expect(expand).toHaveBeenCalledOnce();
  await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith('/collections/one'));
});

it('keeps an empty Collection expandable and names the empty instruction list', () => {
  mocks.data = [{ id: 'empty', name: 'Empty file', workspace_id: 'account' }];
  mocks.history.mockReturnValue({ conversations: [], isLoading: false, isError: false, hasNextPage: false });
  render(<CollectionSidebarSection collapsed={false} />);
  const region = screen.getByRole('region', { name: 'Collections' });
  const folder = within(region).getByRole('button', { name: 'Empty file' });
  fireEvent.click(folder);
  expect(folder).toHaveAttribute('aria-expanded', 'true');
  expect(within(region).getByText('No instructions')).toBeVisible();
});

it('offers archive for populated Collections but never deletes their conversations or files', async () => {
  mocks.data = [{ id: 'one', name: 'Northbank file', workspace_id: 'account' }];
  mocks.files.mockResolvedValue({ files: [{ file_id: 'source' }], unavailable_material: false });
  render(<CollectionSidebarSection collapsed={false} />);
  const region = screen.getByRole('region', { name: 'Collections' });
  await userEvent.click(within(region).getByRole('button', { name: 'Manage Northbank file' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete if empty' }));
  expect(await within(region).findByRole('alert')).toHaveTextContent('Archive it instead');
  expect(mocks.remove).not.toHaveBeenCalled();
  await userEvent.click(within(region).getByRole('button', { name: 'Manage Northbank file' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Archive' }));
  await waitFor(() => expect(mocks.archive).toHaveBeenCalledWith('one'));
  expect(mocks.remove).not.toHaveBeenCalled();
});

it('confirms empty-only deletion after checking archived history and linked files', async () => {
  mocks.data = [{ id: 'empty', name: 'Empty file', workspace_id: 'account' }];
  render(<CollectionSidebarSection collapsed={false} />);
  await userEvent.click(screen.getByRole('button', { name: 'Manage Empty file' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete if empty' }));
  expect(await screen.findByRole('dialog', { name: 'Delete empty Collection' })).toBeVisible();
  expect(mocks.listConversations).toHaveBeenCalledWith(1, 1, { workspace_id: 'account', collection_id: 'empty', include_archived: true });
  await userEvent.click(screen.getByRole('button', { name: 'Delete Collection' }));
  await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith('empty'));
});
