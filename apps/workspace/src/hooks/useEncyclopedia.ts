/**
 * Encyclopedia — React Query hooks
 *
 * Server state for curated knowledge entries with pagination.
 * Replaces encyclopediaStore fetch/list methods.
 */

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { encyclopediaApi } from '@/lib/api';
import type {
  EntryCategory,
  EntryStatus,
  EncyclopediaEntry,
  EntrySearchRequest,
} from '@/lib/api/encyclopedia';

const PAGE_SIZE = 50;

export const encyclopediaKeys = {
  all: ['encyclopedia'] as const,
  entries: () => [...encyclopediaKeys.all, 'entries'] as const,
  entryList: (filters?: Record<string, unknown>) =>
    [...encyclopediaKeys.entries(), 'list', filters] as const,
  entry: (id: string) => [...encyclopediaKeys.entries(), 'detail', id] as const,
  entryBySlug: (slug: string) => [...encyclopediaKeys.entries(), 'slug', slug] as const,
  versions: (entryId: string) => [...encyclopediaKeys.all, 'versions', entryId] as const,
  categories: () => [...encyclopediaKeys.all, 'categories'] as const,
  search: (query: string) => [...encyclopediaKeys.all, 'search', query] as const,
  suggestions: (entryId?: string) => [...encyclopediaKeys.all, 'suggestions', entryId] as const,
};

// =============================================================================
// LIST (infinite query with pagination)
// =============================================================================

interface EntryListFilters {
  category?: EntryCategory;
  status?: EntryStatus;
  tags?: string[];
  domains?: string[];
  published_only?: boolean;
}

export function useEncyclopediaEntries(filters?: EntryListFilters) {
  return useInfiniteQuery({
    queryKey: encyclopediaKeys.entryList(filters as Record<string, unknown>),
    queryFn: async ({ pageParam = 1 }) => {
      return encyclopediaApi.listEntries({
        ...filters,
        page: pageParam,
        page_size: PAGE_SIZE,
      });
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage.has_more) return undefined;
      return lastPage.page + 1;
    },
    initialPageParam: 1,
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Flat list convenience wrapper.
 */
export function useFlatEntries(filters?: EntryListFilters) {
  const query = useEncyclopediaEntries(filters);
  const entries: EncyclopediaEntry[] =
    query.data?.pages.flatMap((p) => p.items) ?? [];

  return {
    entries,
    total: query.data?.pages[0]?.total ?? 0,
    isLoading: query.isLoading,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    refetch: query.refetch,
  };
}

// =============================================================================
// DETAIL
// =============================================================================

export function useEncyclopediaEntry(entryId: string) {
  return useQuery({
    queryKey: encyclopediaKeys.entry(entryId),
    queryFn: () => encyclopediaApi.getEntry(entryId),
    enabled: !!entryId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useEncyclopediaEntryBySlug(slug: string) {
  return useQuery({
    queryKey: encyclopediaKeys.entryBySlug(slug),
    queryFn: () => encyclopediaApi.getEntryBySlug(slug),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });
}

// =============================================================================
// CATEGORIES
// =============================================================================

export function useEncyclopediaCategories() {
  return useQuery({
    queryKey: encyclopediaKeys.categories(),
    queryFn: () => encyclopediaApi.listCategories(),
    staleTime: 10 * 60 * 1000, // categories rarely change
  });
}

// =============================================================================
// VERSIONS
// =============================================================================

export function useEntryVersions(entryId: string) {
  return useQuery({
    queryKey: encyclopediaKeys.versions(entryId),
    queryFn: () => encyclopediaApi.listVersions(entryId),
    enabled: !!entryId,
    staleTime: 5 * 60 * 1000,
  });
}

// =============================================================================
// SEARCH
// =============================================================================

export function useEncyclopediaSearch(query: string, options?: Omit<EntrySearchRequest, 'query'>) {
  return useQuery({
    queryKey: encyclopediaKeys.search(query),
    queryFn: () => encyclopediaApi.search({ query, ...options }),
    enabled: query.length > 1,
    staleTime: 30 * 1000, // search results can change quickly
  });
}

// =============================================================================
// MUTATIONS
// =============================================================================

export function useCreateEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof encyclopediaApi.createEntry>[0]) =>
      encyclopediaApi.createEntry(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: encyclopediaKeys.entries() });
    },
  });
}

export function useUpdateEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ entryId, data }: { entryId: string; data: Parameters<typeof encyclopediaApi.updateEntry>[1] }) =>
      encyclopediaApi.updateEntry(entryId, data),
    onSuccess: (_, { entryId }) => {
      queryClient.invalidateQueries({ queryKey: encyclopediaKeys.entry(entryId) });
      queryClient.invalidateQueries({ queryKey: encyclopediaKeys.entries() });
    },
  });
}

export function useDeleteEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (entryId: string) => encyclopediaApi.deleteEntry(entryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: encyclopediaKeys.entries() });
    },
  });
}

export function usePublishEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (entryId: string) => encyclopediaApi.publish(entryId),
    onSuccess: (_, entryId) => {
      queryClient.invalidateQueries({ queryKey: encyclopediaKeys.entry(entryId) });
      queryClient.invalidateQueries({ queryKey: encyclopediaKeys.entries() });
    },
  });
}
