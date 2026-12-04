/**
 * React Query Configuration
 * Centralized setup for data fetching, caching, and state management
 */

import { QueryClient } from '@tanstack/react-query';
import { eventBus } from './eventBus';
import { experienceKeys } from './experience/query-keys';

/**
 * Query Client Configuration
 * 
 * Default options:
 * - 5 minute cache time (staleTime)
 * - 10 minute garbage collection (gcTime/cacheTime)
 * - 3 retry attempts with exponential backoff
 * - No refetch on window focus in production (prevents excessive API calls)
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Consider data fresh for 5 minutes
      staleTime: 5 * 60 * 1000, // 5 minutes
      
      // Keep unused data in cache for 10 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      
      // Retry failed requests 3 times with exponential backoff
      // But never retry auth errors (401/403) — the interceptor handles 401 refresh.
      retry: (failureCount, error) => {
        if (failureCount >= 3) return false;
        if (error instanceof Error) {
          // Typed transport/client errors that must NOT be retried.
          // NetworkError/BackendOfflineError/TimeoutError carry no `status`
          // (see lib/api/errors.ts) — retrying them when the backend is down or
          // slow just amplifies load: a self-inflicted thundering herd.
          const name = error.name;
          if (
            name === 'NetworkError' ||
            name === 'BackendOfflineError' ||
            name === 'TimeoutError' ||
            name === 'AuthError' ||          // interceptor already attempted 401 refresh
            name === 'RateLimitError' ||     // 429 — retrying ignores Retry-After
            name === 'ValidationError' ||    // 422 — client error, retry won't help
            name === 'UploadLockedError' ||  // 423
            name === 'UploadByteBudgetError'
          ) {
            return false;
          }
          // Client errors by status — don't retry.
          const status = (error as { status?: number }).status;
          if (status === 401 || status === 403 || status === 404 || status === 422 || status === 429) {
            return false;
          }
        }
        return true; // retry 5xx + genuinely-unknown errors
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      
      // Refetch options
      refetchOnWindowFocus: false, // Don't refetch when tab regains focus
      refetchOnReconnect: true,    // Refetch when internet reconnects
      refetchOnMount: true,        // Refetch when component mounts
      
      // Error handling
      throwOnError: false, // Don't throw errors, handle them in components
    },
    mutations: {
      // Retry failed mutations once
      retry: 1,
      retryDelay: 1000,
      
      // Error handling
      throwOnError: false,
    },
  },
});

/**
 * Query Keys
 * Centralized query key factory for consistent cache management
 */
export const queryKeys = {
  // Home/Dashboard
  home: {
    all: ['home'] as const,
    welcome: () => [...queryKeys.home.all, 'welcome'] as const,
    conversation: (id?: string) => [...queryKeys.home.all, 'conversation', id] as const,
    taskPanel: (workspaceId: string) => [...queryKeys.home.all, 'taskPanel', workspaceId] as const,
  },
  
  // Workspace
  workspace: {
    all: ['workspace'] as const,
    list: () => [...queryKeys.workspace.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.workspace.all, 'detail', id] as const,
    members: (id: string) => [...queryKeys.workspace.all, 'members', id] as const,
  },
  
};

// =============================================================================
// WORKSPACE CHANGE LISTENER
// =============================================================================

/**
 * Invalidate all workspace-scoped React Query caches when workspace changes.
 * This ensures fresh data is fetched for the new workspace context.
 */
eventBus.on('workspace:changed', () => {
  // Invalidate all workspace-scoped queries
  queryClient.invalidateQueries({ queryKey: ['conversations'] });
  queryClient.invalidateQueries({ queryKey: ['artifacts'] });
  queryClient.invalidateQueries({ queryKey: ['deals'] });
  queryClient.invalidateQueries({ queryKey: ['vault'] });
  queryClient.invalidateQueries({ queryKey: ['firm-intelligence'] });
  queryClient.invalidateQueries({ queryKey: queryKeys.home.all });
  queryClient.invalidateQueries({ queryKey: experienceKeys.all });
});

interface ConversationCacheItem {
  id: string;
}

interface ConversationCachePage {
  items?: ConversationCacheItem[];
  [key: string]: unknown;
}

interface PaginatedConversationCache {
  pages: ConversationCachePage[];
  [key: string]: unknown;
}

function isConversationItem(value: unknown): value is ConversationCacheItem {
  return typeof value === 'object' && value !== null && typeof (value as { id?: unknown }).id === 'string';
}

function isPaginatedConversationCache(value: unknown): value is PaginatedConversationCache {
  return typeof value === 'object' && value !== null && Array.isArray((value as { pages?: unknown }).pages);
}

// Remove conversation from cache immediately on delete (no refetch — server hasn't deleted yet)
function removeConversationFromCache({ conversationId }: { conversationId: string }) {
  queryClient.setQueriesData<unknown>({ queryKey: ['conversations'] }, (old: unknown) => {
    if (!old) return old;
    if (isPaginatedConversationCache(old)) {
      return {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          items: page.items?.filter((conversation) => conversation.id !== conversationId) ?? [],
        })),
      };
    }
    if (Array.isArray(old)) {
      return old.filter((conversation) => !isConversationItem(conversation) || conversation.id !== conversationId);
    }
    return old;
  });
}
eventBus.on('chat:conversation_deleted', removeConversationFromCache);
eventBus.on('chat:conversation_unavailable', removeConversationFromCache);

// Refetch only after server confirms deletion
eventBus.on('chat:conversation_deleted_confirmed', () => {
  queryClient.invalidateQueries({ queryKey: ['conversations'] });
});
