import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { collectionsApi, type CollectionCreate } from '@/lib/api/collections';
import { experienceKeys } from '@/lib/experience/query-keys';
import { useAuthStore, useChatStore } from '@/stores';
import { eventBus } from '@/lib/eventBus';
import { ApiError } from '@/lib/api/errors';

/** Server-backed data/actions for the FE team's Collection presentation. */
export function useCollections(includeArchived = false, enabled = true) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId) ?? '';
  const client = useQueryClient();
  const list = useQuery({
    queryKey: experienceKeys.collections.list(workspaceId, includeArchived),
    queryFn: ({ signal }) => collectionsApi.list(workspaceId, signal, includeArchived),
    enabled: Boolean(workspaceId && enabled), retry: false, staleTime: 0,
  });
  const create = useMutation({
    // A lost response must not silently issue a second create request.
    retry: false,
    mutationFn: (input: Omit<CollectionCreate, 'workspace_id'>) => {
      if (!workspaceId) throw new Error('Your account is not ready.');
      return collectionsApi.create({ ...input, workspace_id: workspaceId });
    },
    onSuccess: (collection) => {
      if (useAuthStore.getState().currentWorkspaceId !== workspaceId) return;
      client.setQueryData(experienceKeys.collections.collection(workspaceId, collection.id), collection);
      void client.invalidateQueries({ queryKey: experienceKeys.collections.all(workspaceId) });
    },
  });
  const refresh = () => Promise.all([
    client.invalidateQueries({ queryKey: experienceKeys.collections.all(workspaceId) }),
    client.invalidateQueries({ queryKey: ['conversations'] }),
  ]);
  const rename = useMutation({ retry: false, mutationFn: ({ id, name }: { id: string; name: string }) => collectionsApi.rename(id, name), onSuccess: refresh });
  const archive = useMutation({ retry: false, mutationFn: (id: string) => collectionsApi.archive(id), onSuccess: refresh });
  const restore = useMutation({ retry: false, mutationFn: (id: string) => collectionsApi.restore(id), onSuccess: refresh });
  const removeEmpty = useMutation({ retry: false, mutationFn: (id: string) => collectionsApi.removeEmpty(id), onSuccess: refresh });
  return { ...list, data: list.isError ? undefined : list.data, create, rename, archive, restore, removeEmpty };
}

/** The backend, never browser recency, resolves the authorized default. */
export function useCollectionSelection(enabled = true) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId) ?? '';
  const client = useQueryClient();
  const selection = useQuery({
    queryKey: experienceKeys.collections.selection(workspaceId),
    queryFn: ({ signal }) => collectionsApi.selection(workspaceId, signal),
    enabled: Boolean(workspaceId && enabled), retry: false, staleTime: 0,
    // This is a startup preference, not live context ownership across tabs.
    // Each new instruction revalidates its chosen scope explicitly.
    refetchOnWindowFocus: false, refetchOnReconnect: false,
  });
  const select = useMutation({
    retry: false,
    onMutate: () => client.cancelQueries({ queryKey: experienceKeys.collections.selection(workspaceId) }),
    mutationFn: (collectionId: string | null) => {
      if (!workspaceId) throw new Error('Your account is not ready.');
      return collectionsApi.select(workspaceId, collectionId);
    },
    onSuccess: (value) => {
      if (useAuthStore.getState().currentWorkspaceId !== workspaceId) return;
      client.setQueryData(experienceKeys.collections.selection(workspaceId), value);
    },
  });
  // A cached preference is not authorization for a new instruction. Wait for
  // the current read (or confirmed PUT) instead of exposing a stale choice.
  return { ...selection, data: selection.isError || selection.isFetching ? undefined : selection.data, select };
}

/** Only enable material/result inspection when requested; no idle polling. */
export function useCollectionExperience(collectionId?: string | null, inspectMaterial = false) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId) ?? '';
  const id = collectionId ?? '';
  const client = useQueryClient();
  useEffect(() => {
    if (!workspaceId || !id) return;
    const invalidate = () => {
      void client.invalidateQueries({ queryKey: experienceKeys.collections.files(workspaceId, id) });
      // New work starts a fresh traversal. Old cursors are not offsets into
      // the changed catalogue, and refreshing must not eagerly reload every page.
      void client.resetQueries({ queryKey: experienceKeys.collections.results(workspaceId, id) });
      void client.invalidateQueries({ queryKey: ['conversations', 'list', workspaceId, id] });
    };
    const upload = eventBus.on('collection:material_changed', (event) => {
      if (event.workspaceId === workspaceId && event.collectionId === id) invalidate();
    });
    const turn = eventBus.on('chat:message_received', (event) => {
      if (useAuthStore.getState().currentWorkspaceId === workspaceId
        && useChatStore.getState().conversations.get(event.conversationId)?.collection_id === id) invalidate();
    });
    return () => { upload(); turn(); };
  }, [workspaceId, id, client]);
  const collection = useQuery({
    queryKey: experienceKeys.collections.collection(workspaceId, id),
    queryFn: async ({ signal }) => {
      const row = await collectionsApi.get(id, signal);
      if (row.workspace_id !== workspaceId) throw new Error('This Collection is not available in your current account.');
      return row;
    },
    enabled: Boolean(workspaceId && id), retry: false, staleTime: 0, refetchOnMount: 'always',
  });
  const readable = Boolean(id && workspaceId && collection.data && !collection.isError);
  const files = useQuery({
    queryKey: experienceKeys.collections.files(workspaceId, id),
    queryFn: ({ signal }) => collectionsApi.files(id, signal),
    enabled: readable && inspectMaterial, retry: false, staleTime: 0,
  });
  const results = useInfiniteQuery({
    queryKey: [...experienceKeys.collections.results(workspaceId, id), 'pages'],
    queryFn: ({ signal, pageParam }) => collectionsApi.results(id, 50, signal, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.next_cursor ?? undefined,
    enabled: readable && inspectMaterial, retry: false, staleTime: 0,
  });
  useEffect(() => {
    if (!(collection.error instanceof ApiError) || ![401, 403, 404, 410].includes(collection.error.status || 0)) return;
    const keys = [experienceKeys.collections.files(workspaceId, id), experienceKeys.collections.results(workspaceId, id)];
    // Cancel before eviction so a late next-page response cannot repopulate
    // protected material after the Collection itself has denied access.
    for (const queryKey of keys) {
      void client.cancelQueries({ queryKey }).then(() => client.removeQueries({ queryKey }));
    }
  }, [collection.error, workspaceId, id, client]);
  return {
    collection: { ...collection, data: collection.isError ? undefined : collection.data },
    files: { ...files, data: !readable || files.isError ? undefined : files.data },
    results: { ...results, data: !readable || results.isError ? undefined : results.data?.pages.flatMap((page) => page.items),
      restart: () => client.resetQueries({ queryKey: experienceKeys.collections.results(workspaceId, id) }) },
    refresh: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: experienceKeys.collections.collection(workspaceId, id) }),
        client.invalidateQueries({ queryKey: experienceKeys.collections.files(workspaceId, id) }),
        client.resetQueries({ queryKey: experienceKeys.collections.results(workspaceId, id) }),
      ]);
    },
  };
}
