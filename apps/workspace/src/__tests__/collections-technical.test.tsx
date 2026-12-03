import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { collectionPath, workspaceRouteState } from '@/lib/product-routes';
import { useCollectionAssistant } from '@/hooks/useCollectionAssistant';
import { useCollectionExperience, useCollectionSelection } from '@/hooks/useCollections';
import { useComposer } from '@/components/ui/chat/chat-input/use-composer';
import { eventBus } from '@/lib/eventBus';
import { ApiError } from '@/lib/api/errors';
import { experienceKeys } from '@/lib/experience/query-keys';

const mocks = vi.hoisted(() => ({ collection: vi.fn(), files: vi.fn(), results: vi.fn(), selectionGet: vi.fn(), selectionPut: vi.fn(), list: vi.fn(), get: vi.fn(), upload: vi.fn(), uploadFolder: vi.fn(), select: vi.fn(), create: vi.fn(), fetch: vi.fn() }));
vi.mock('@/lib/api/collections', () => ({ collectionsApi: { get: mocks.collection, files: mocks.files, results: mocks.results, selection: mocks.selectionGet, select: mocks.selectionPut } }));
vi.mock('@/lib/api/chat', () => ({ chatApi: { listConversations: mocks.list, getConversation: mocks.get } }));
vi.mock('@/lib/api', () => ({ vaultApi: { uploadChatAttachment: mocks.upload, uploadFolder: mocks.uploadFolder } }));
vi.mock('@/stores', async () => {
  const { create } = await import('zustand');
  return {
    useAuthStore: create(() => ({ currentWorkspaceId: 'ws' })),
    useChatStore: create(() => ({ currentConversationId: null, conversations: new Map(), composerDrafts: new Map(),
      streaming: { isStreaming: false, conversationMigrated: false },
      setComposerDraft: () => {}, createConversation: mocks.create, selectConversation: mocks.select, fetchMessages: mocks.fetch })),
    useVaultStore: create(() => ({ rootFolders: [], filesByFolder: new Map(), fetchFolders: vi.fn(), fetchFiles: vi.fn() })),
  };
});
import { useAuthStore, useChatStore } from '@/stores';
const clients: QueryClient[] = [];
function wrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  clients.push(client);
  return function QueryWrapper({ children }: { children: ReactNode }) { return <QueryClientProvider client={client}>{children}</QueryClientProvider>; };
}
beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState({}, '', '/collections/collection-a');
  useAuthStore.setState({ currentWorkspaceId: 'ws' });
  useChatStore.setState({ currentConversationId: null, conversations: new Map(), composerDrafts: new Map(), streaming: { isStreaming: false, conversationMigrated: false } as never });
  mocks.collection.mockImplementation(async (id: string) => ({ id, name: 'Asset review', workspace_id: 'ws', deal_id: null }));
  mocks.files.mockResolvedValue({ files: [], unavailable_material: false });
  mocks.results.mockResolvedValue({ items: [], next_cursor: null });
  mocks.selectionGet.mockResolvedValue({ collection_id: 'collection-a', source: 'recent_activity' });
  mocks.selectionPut.mockResolvedValue({ collection_id: null, source: 'explicit_none' });
  mocks.list.mockResolvedValue({ items: [] });
  mocks.select.mockImplementation((id: string) => useChatStore.setState({ currentConversationId: id }));
  mocks.create.mockImplementation((_title, context) => {
    const id = 'temp-collection';
    const conversations = new Map(useChatStore.getState().conversations);
    conversations.set(id, { id, ...context } as never);
    useChatStore.setState({ currentConversationId: id, conversations });
    return id;
  });
});
afterEach(() => { cleanup(); clients.splice(0).forEach((client) => client.clear()); window.history.replaceState({}, '', '/'); });

it('uses the authorized backend fallback and preserves an explicit outside-Collection choice', async () => {
  const { result } = renderHook(() => useCollectionSelection(), { wrapper: wrapper() });
  await waitFor(() => expect(result.current.data).toEqual({ collection_id: 'collection-a', source: 'recent_activity' }));
  expect(mocks.list).not.toHaveBeenCalled();
  await act(async () => { await result.current.select.mutateAsync(null); });
  expect(mocks.selectionPut).toHaveBeenCalledWith('ws', null);
  await waitFor(() => expect(result.current.data).toEqual({ collection_id: null, source: 'explicit_none' }));
});

it('opens a Collection folder as a fresh unsaved Assistant draft, even when older conversations exist', async () => {
  expect(workspaceRouteState(collectionPath('collection-a'))).toEqual({ route: 'session', collectionId: 'collection-a' });
  mocks.list.mockResolvedValue({ items: [{ id: 'older-conversation', collection_id: 'collection-a' }] });
  const { result } = renderHook(() => useCollectionAssistant('collection-a'), { wrapper: wrapper() });
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(mocks.list).not.toHaveBeenCalled();
  expect(mocks.get).not.toHaveBeenCalled();
  expect(mocks.create).toHaveBeenCalledTimes(1);
  expect(mocks.create).toHaveBeenCalledWith(undefined, { collection_id: 'collection-a', deal_id: null });
  expect(result.current.context?.collection_id).toBe('collection-a');
  act(() => useChatStore.setState({ currentConversationId: 'saved-one', conversations: new Map([['saved-one', { id: 'saved-one', collection_id: 'collection-a' } as never]]), streaming: { isStreaming: true, conversationMigrated: true } as never }));
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(mocks.list).not.toHaveBeenCalled();
});

it('resumes the requested conversation but never substitutes a different Collection', async () => {
  window.history.replaceState({}, '', '/collections/collection-a?conversation=origin');
  mocks.get.mockResolvedValue({ conversation: { id: 'origin', collection_id: 'collection-a', title: 'Budget', created_at: '', updated_at: '', message_count: 2 } });
  const { result } = renderHook(() => useCollectionAssistant('collection-a'), { wrapper: wrapper() });
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(mocks.select).toHaveBeenCalledWith('origin');
  expect(mocks.create).not.toHaveBeenCalled();
  cleanup();
  useChatStore.setState({ currentConversationId: null, conversations: new Map() });
  vi.clearAllMocks();
  mocks.get.mockResolvedValue({ conversation: { id: 'origin', collection_id: 'collection-b' } });
  const wrong = renderHook(() => useCollectionAssistant('collection-a'), { wrapper: wrapper() });
  await waitFor(() => expect(wrong.result.current.error).toBeTruthy());
  expect(wrong.result.current.ready).toBe(false);
  expect(mocks.select).not.toHaveBeenCalled();
  expect(mocks.create).not.toHaveBeenCalled();
});

it('keeps a promoted Collection conversation when completion clears streaming flags in the same batch', async () => {
  const { result } = renderHook(() => useCollectionAssistant('collection-a'), { wrapper: wrapper() });
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(mocks.create).toHaveBeenCalledOnce();
  act(() => {
    useChatStore.setState({ currentConversationId: 'saved-promoted', conversations: new Map([['saved-promoted', {
      id: 'saved-promoted', collection_id: 'collection-a', messages: [],
    } as never]]), streaming: { isStreaming: true, conversationMigrated: true } as never });
    useChatStore.setState({ streaming: { isStreaming: false, conversationMigrated: false } as never });
  });
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(useChatStore.getState().currentConversationId).toBe('saved-promoted');
  expect(mocks.create).toHaveBeenCalledOnce();
});

it('does not let a late saved-conversation read undo New instruction', async () => {
  window.history.replaceState({}, '', '/collections/collection-a?conversation=origin');
  let complete!: (value: unknown) => void;
  mocks.get.mockImplementation(() => new Promise((resolve) => { complete = resolve; }));
  const { result } = renderHook(() => useCollectionAssistant('collection-a'), { wrapper: wrapper() });
  await waitFor(() => expect(mocks.get).toHaveBeenCalledWith('origin', 500));
  // Reproduce the interval after navigation but before the hook's event state
  // and effect cleanup have committed, not just the already-cancelled path.
  await act(async () => {
    useChatStore.getState().createConversation(undefined, { collection_id: 'collection-a' });
    window.history.replaceState({}, '', '/collections/collection-a');
    complete({ conversation: { id: 'origin', collection_id: 'collection-a', title: 'Old instruction',
      created_at: '', updated_at: '', message_count: 2 } });
    await Promise.resolve();
    window.dispatchEvent(new Event('cyrenza:navigate'));
  });
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(useChatStore.getState().currentConversationId).toBe('temp-collection');
  expect(mocks.select).not.toHaveBeenCalled();
});

it('loads earlier work only with the returned cursor and keeps one result list', async () => {
  const first = { conversation_id: 'conversation-one', message_id: 'message-one', result: { result_id: 'document-one', kind: 'document' } };
  const second = { conversation_id: 'conversation-two', message_id: 'message-two', result: { result_id: 'document-two', kind: 'document' } };
  mocks.results.mockImplementation(async (_id, _limit, _signal, cursor) => cursor
    ? { items: [second], next_cursor: null } : { items: [first], next_cursor: 'next-page' });
  const { result } = renderHook(() => useCollectionExperience('collection-a', true), { wrapper: wrapper() });
  await waitFor(() => expect(result.current.results.data).toEqual([first]));
  expect(result.current.results.hasNextPage).toBe(true);
  expect(mocks.results).toHaveBeenCalledTimes(1);
  await act(async () => { await result.current.results.fetchNextPage(); });
  await waitFor(() => expect(result.current.results.data).toEqual([first, second]));
  expect(result.current.results.hasNextPage).toBe(false);
  expect(mocks.results.mock.calls[1][3]).toBe('next-page');
});

it('withholds loaded pages when Collection access is lost', async () => {
  mocks.results.mockResolvedValue({ items: [{ message_id: 'private-output' }], next_cursor: null });
  const { result } = renderHook(() => useCollectionExperience('collection-a', true), { wrapper: wrapper() });
  await waitFor(() => expect(result.current.results.data).toHaveLength(1));
  mocks.collection.mockRejectedValue(new Error('Collection access revoked'));
  await act(async () => { await result.current.collection.refetch(); });
  await waitFor(() => expect(result.current.collection.isError).toBe(true));
  expect(result.current.results.data).toBeUndefined();
});

it('refreshes changed saved work from its first page without replaying old cursors', async () => {
  mocks.results.mockImplementation(async (_id, _limit, _signal, cursor) => cursor
    ? { items: [{ message_id: 'older-output' }], next_cursor: null }
    : { items: [{ message_id: 'recent-output' }], next_cursor: 'original-boundary' });
  const { result } = renderHook(() => useCollectionExperience('collection-a', true), { wrapper: wrapper() });
  await waitFor(() => expect(result.current.results.hasNextPage).toBe(true));
  await act(async () => { await result.current.results.fetchNextPage(); });
  await waitFor(() => expect(result.current.results.data).toHaveLength(2));
  mocks.results.mockClear();
  await act(async () => { await result.current.results.restart(); });
  await waitFor(() => expect(result.current.results.data).toHaveLength(1));
  expect(mocks.results).toHaveBeenCalledTimes(1);
  expect(mocks.results.mock.calls[0][3]).toBeUndefined();
});

it('cannot restore a late next page after Collection access is lost', async () => {
  let complete!: (value: unknown) => void;
  mocks.results.mockImplementation(async (_id, _limit, _signal, cursor) => cursor
    ? new Promise((resolve) => { complete = resolve; })
    : { items: [{ message_id: 'first-output' }], next_cursor: 'next-page' });
  const { result } = renderHook(() => useCollectionExperience('collection-a', true), { wrapper: wrapper() });
  await waitFor(() => expect(result.current.results.hasNextPage).toBe(true));
  let loading!: Promise<unknown>;
  act(() => { loading = result.current.results.fetchNextPage(); });
  await waitFor(() => expect(complete).toBeDefined());
  mocks.collection.mockRejectedValue(new ApiError('Access revoked', 'ACCESS_REVOKED', 403));
  await act(async () => { await result.current.collection.refetch(); });
  await waitFor(() => expect(result.current.collection.isError).toBe(true));
  expect(result.current.results.data).toBeUndefined();
  await act(async () => {
    complete({ items: [{ message_id: 'late-private-output' }], next_cursor: null });
    await loading;
  });
  await waitFor(() => expect(result.current.results.data).toBeUndefined());
  const queryKey = experienceKeys.collections.results('ws', 'collection-a');
  // A mounted disabled observer can recreate an empty query entry; no loaded
  // page may survive or reappear after its cancelled request resolves.
  await waitFor(() => expect(clients.at(-1)!.getQueriesData({ queryKey }).every(([, data]) => data === undefined)).toBe(true));
});

it('withholds material from another account and refreshes results only on scoped events', async () => {
  const { result } = renderHook(() => useCollectionExperience('collection-a', true), { wrapper: wrapper() });
  await waitFor(() => expect(result.current.files.data).toBeDefined());
  const count = mocks.files.mock.calls.length;
  act(() => eventBus.emit('collection:material_changed', { workspaceId: 'ws', collectionId: 'collection-b' }));
  expect(mocks.files).toHaveBeenCalledTimes(count);
  act(() => eventBus.emit('collection:material_changed', { workspaceId: 'ws', collectionId: 'collection-a' }));
  await waitFor(() => expect(mocks.files).toHaveBeenCalledTimes(count + 1));
  mocks.collection.mockResolvedValue({ id: 'collection-a', workspace_id: 'other-account' });
  await act(async () => { await result.current.collection.refetch(); });
  await waitFor(() => expect(result.current.collection.isError).toBe(true));
  expect(result.current.collection.data).toBeUndefined();
  expect(result.current.files.data).toBeUndefined();
  expect(result.current.results.data).toBeUndefined();
});

it('uploads a small attachment durably and does not attach a late result to the next Collection', async () => {
  useChatStore.setState({ currentConversationId: 'conversation-a' });
  let complete!: (value: { file_id: string }) => void;
  mocks.upload.mockImplementation(() => new Promise((resolve) => { complete = resolve; }));
  const { result, rerender } = renderHook(({ collectionId }) => useComposer({ collectionId, compact: false, disabled: false, isStreaming: false }),
    { initialProps: { collectionId: 'collection-a' } });
  let pending!: Promise<void>;
  act(() => { pending = result.current.handleFileSelect([new File(['Budget'], 'Budget.txt', { type: 'text/plain' })]); });
  expect(mocks.upload.mock.calls[0][2]).toBe('collection-a');
  act(() => useChatStore.setState({ currentConversationId: 'conversation-b' }));
  rerender({ collectionId: 'collection-b' });
  await act(async () => { complete({ file_id: 'file-from-a' }); await pending; });
  expect(result.current.selectedVaultFiles).toEqual([]);
  expect(result.current.uploadProgress).toEqual([]);
});

it('does not silently truncate a thirteen-document Collection package to ten files', async () => {
  useChatStore.setState({ currentConversationId: 'conversation-a' });
  mocks.upload.mockImplementation(async (file: File) => ({ file_id: file.name }));
  const { result } = renderHook(() => useComposer({ collectionId: 'collection-a', compact: false, disabled: false, isStreaming: false }));
  await act(async () => { await result.current.handleFileSelect(Array.from({ length: 13 }, (_, i) => new File(['Terms'], `Proposal-${i}.txt`, { type: 'text/plain' }))); });
  expect(mocks.upload).toHaveBeenCalledTimes(13);
  expect(result.current.selectedVaultFiles).toHaveLength(13);
  expect(mocks.upload.mock.calls.every((call) => call[2] === 'collection-a')).toBe(true);
});

it('retries a failed folder import with its original paths, key and Collection target', async () => {
  const file = new File(['Terms'], 'Proposal.txt', { type: 'text/plain' });
  Object.defineProperty(file, 'webkitRelativePath', { value: 'Lenders/Proposal.txt' });
  mocks.uploadFolder.mockRejectedValueOnce(new Error('Controlled storage failure')).mockResolvedValueOnce({
    items: [{ vault_file_id: 'retained-file', filename: file.name, status: 'uploaded' }], failed_files: 0, can_retry: false,
  });
  const { result } = renderHook(() => useComposer({ collectionId: 'collection-a', compact: false, disabled: false, isStreaming: false }));
  await act(async () => { await result.current.handleFolderSelect([file]); });
  expect(result.current.selectedVaultFiles).toEqual([]);
  const failure = result.current.uploadProgress[0];
  expect(failure).toMatchObject({ status: 'error', canRetry: true, error: 'Controlled storage failure' });
  await act(async () => { await result.current.retryFolderUpload(failure.id); });
  const first = mocks.uploadFolder.mock.calls[0];
  const second = mocks.uploadFolder.mock.calls[1];
  expect(second.slice(0, 3)).toEqual(first.slice(0, 3));
  expect(second[1]).toEqual({ files: [{ relative_path: 'Lenders/Proposal.txt' }] });
  expect(second[3].collectionId).toBe('collection-a');
  expect(result.current.selectedVaultFiles).toEqual([{ id: 'retained-file', name: 'Proposal.txt', folderId: '' }]);
});

it('cannot retry an old folder import into a different Collection', async () => {
  mocks.uploadFolder.mockRejectedValue(new Error('Controlled failure'));
  const { result, rerender } = renderHook(({ collectionId }) => useComposer({ collectionId, compact: false, disabled: false, isStreaming: false }),
    { initialProps: { collectionId: 'collection-a' } });
  await act(async () => { await result.current.handleFolderSelect([new File(['Terms'], 'Proposal.txt')]); });
  const id = result.current.uploadProgress[0].id;
  rerender({ collectionId: 'collection-b' });
  await act(async () => { await result.current.retryFolderUpload(id); });
  expect(mocks.uploadFolder).toHaveBeenCalledTimes(1);
  expect(result.current.uploadProgress).toEqual([]);
});
