/**
 * Chat Conversations — React Query hook
 *
 * Replaces the broken Zustand pagination (Map.size page calculation)
 * with proper React Query infinite query. Conversations are server state.
 */

import { useInfiniteQuery } from '@tanstack/react-query';
import { chatApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth/authStore';

const PAGE_SIZE = 20;

export interface ConversationItem {
  id: string;
  deal_id?: string | null;
  collection_id?: string | null;
  title: string;
  message_count: number;
  last_message?: string;
  is_pinned?: boolean;
  is_archived?: boolean;
  created_at: string;
  updated_at: string;
}

export const conversationKeys = {
  all: ['conversations'] as const,
  list: (workspaceId?: string, collectionId?: string) => [...conversationKeys.all, 'list', workspaceId, collectionId] as const,
  detail: (id: string) => [...conversationKeys.all, 'detail', id] as const,
  messages: (id: string) => [...conversationKeys.all, 'messages', id] as const,
};

/**
 * Fetch paginated conversation list with proper cursor tracking.
 * Auto-fetches on mount, supports infinite scroll via fetchNextPage.
 */
export function useChatConversations(includeArchived = false, collectionId?: string, enabled = true) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);

  return useInfiniteQuery({
    queryKey: [...conversationKeys.list(workspaceId || undefined, collectionId), includeArchived ? 'history' : 'active'],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await chatApi.listConversations(pageParam, PAGE_SIZE, { workspace_id: workspaceId || undefined, collection_id: collectionId, include_archived: includeArchived });
      return response;
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage.has_more) return undefined;
      return lastPage.page + 1;
    },
    initialPageParam: 1,
    staleTime: 2 * 60 * 1000, // 2 minutes — conversations change frequently
    enabled: Boolean(workspaceId && enabled),
  });
}

/**
 * Flat list of all loaded conversations, sorted by most recent.
 * Convenience wrapper that flattens infinite query pages.
 */
export function useFlatConversations(includeArchived = false, collectionId?: string, enabled = true) {
  const query = useChatConversations(includeArchived, collectionId, enabled);

  const conversations: ConversationItem[] = query.data?.pages
    .flatMap(page => page.items)
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    ?? [];

  return {
    conversations,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    refetch: query.refetch,
  };
}
