/**
 * React Query Configuration
 * Centralized setup for data fetching, caching, and state management
 */

import { QueryClient } from '@tanstack/react-query';
import { eventBus } from './eventBus';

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
      retry: 3,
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
  
  // Projects
  projects: {
    all: ['projects'] as const,
    list: (workspaceId: string) => [...queryKeys.projects.all, 'list', workspaceId] as const,
    detail: (id: string) => [...queryKeys.projects.all, 'detail', id] as const,
  },
  
  // Wiki
  wiki: {
    all: ['wiki'] as const,
    list: (workspaceId: string, filters?: any) => 
      [...queryKeys.wiki.all, 'list', workspaceId, filters] as const,
    detail: (id: string) => [...queryKeys.wiki.all, 'detail', id] as const,
  },
  
  // Insights
  insights: {
    all: ['insights'] as const,
    list: (workspaceId: string) => [...queryKeys.insights.all, 'list', workspaceId] as const,
    analyze: (workspaceId: string, params: any) => 
      [...queryKeys.insights.all, 'analyze', workspaceId, params] as const,
  },
  
  // Settings
  settings: {
    all: ['settings'] as const,
    get: (workspaceId: string) => [...queryKeys.settings.all, 'get', workspaceId] as const,
    integrations: (workspaceId: string) => 
      [...queryKeys.settings.all, 'integrations', workspaceId] as const,
    billing: (workspaceId: string) => 
      [...queryKeys.settings.all, 'billing', workspaceId] as const,
  },
  
  // AI Agents
  agents: {
    all: ['agents'] as const,
    list: (filters?: any) => [...queryKeys.agents.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.agents.all, 'detail', id] as const,
    status: (id: string) => [...queryKeys.agents.all, 'status', id] as const,
    execution: (executionId: string) => 
      [...queryKeys.agents.all, 'execution', executionId] as const,
  },
  
  // Builder/Workflows
  builder: {
    all: ['builder'] as const,
    templates: () => [...queryKeys.builder.all, 'templates'] as const,
    workflow: (id: string) => [...queryKeys.builder.all, 'workflow', id] as const,
  },
};

/**
 * Polling intervals for real-time data
 */
export const pollingIntervals = {
  fast: 5000,      // 5 seconds - for active task execution
  normal: 30000,   // 30 seconds - for general updates
  slow: 60000,     // 1 minute - for less critical data
  veryFast: 2000,  // 2 seconds - for critical real-time updates
} as const;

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
  queryClient.invalidateQueries({ queryKey: ['sources'] });
  queryClient.invalidateQueries({ queryKey: ['vault'] });
  queryClient.invalidateQueries({ queryKey: ['workflows'] });
  queryClient.invalidateQueries({ queryKey: ['agents'] });
  queryClient.invalidateQueries({ queryKey: ['knowledge'] });
  queryClient.invalidateQueries({ queryKey: queryKeys.home.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.wiki.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.insights.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.settings.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.builder.all });
});
