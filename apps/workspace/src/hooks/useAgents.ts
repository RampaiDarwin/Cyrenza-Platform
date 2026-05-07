/**
 * Agents React Query Hooks
 * 
 * Data fetching hooks for AI agents and async jobs.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { agentsApi } from '@/lib/api';
import type { AgentExecuteRequest } from '@/lib/api/types';

// =============================================================================
// QUERY KEYS
// =============================================================================

export const agentKeys = {
  all: ['agents'] as const,
  lists: () => [...agentKeys.all, 'list'] as const,
  list: (filters: { industry?: string; workspaceId?: string }) =>
    [...agentKeys.lists(), filters] as const,
  details: () => [...agentKeys.all, 'detail'] as const,
  detail: (id: string, workspaceId?: string) =>
    [...agentKeys.details(), id, workspaceId ?? null] as const,
  catalog: (workspaceId?: string) =>
    [...agentKeys.all, 'catalog', workspaceId ?? null] as const,
  industries: () => [...agentKeys.all, 'industries'] as const,
  jobs: () => [...agentKeys.all, 'jobs'] as const,
  job: (id: string) => [...agentKeys.jobs(), id] as const,
};

// =============================================================================
// QUERIES
// =============================================================================

/**
 * Fetch all agents with optional filtering.
 * Pass `workspaceId` to apply per-workspace disabled_agents allowlist.
 */
export function useAgents(industry?: string, page = 1, pageSize = 50, workspaceId?: string) {
  return useQuery({
    queryKey: agentKeys.list({ industry, workspaceId }),
    queryFn: () => agentsApi.list(industry, page, pageSize, workspaceId),
  });
}

/**
 * Fetch a single agent by ID.
 * Pass `workspaceId` so backend applies per-workspace disabled_agents check.
 */
export function useAgent(agentId: string, workspaceId?: string) {
  return useQuery({
    queryKey: agentKeys.detail(agentId, workspaceId),
    queryFn: () => agentsApi.get(agentId, workspaceId),
    enabled: !!agentId,
  });
}

/**
 * Fetch agent catalog (all agents).
 * Pass `workspaceId` to apply per-workspace disabled_agents allowlist.
 */
export function useAgentCatalog(workspaceId?: string) {
  return useQuery({
    queryKey: agentKeys.catalog(workspaceId),
    queryFn: () => agentsApi.list(undefined, 1, 100, workspaceId),
    staleTime: 10 * 60 * 1000, // 10 minutes - catalog doesn't change often
  });
}

/**
 * Fetch industries with agent counts
 */
export function useAgentIndustries() {
  return useQuery({
    queryKey: agentKeys.industries(),
    queryFn: () => agentsApi.listIndustries(),
    staleTime: 10 * 60 * 1000,
  });
}

/**
 * Fetch agents by industry
 */
export function useAgentsByIndustry(industry: string) {
  return useQuery({
    queryKey: agentKeys.list({ industry }),
    queryFn: () => agentsApi.getByIndustry(industry),
    enabled: !!industry,
  });
}

/**
 * Fetch async job status
 */
export function useAsyncJob(jobId: string) {
  return useQuery({
    queryKey: agentKeys.job(jobId),
    queryFn: () => agentsApi.getExecution(jobId),
    enabled: !!jobId,
    refetchInterval: (query) => {
      // Poll while job is running
      const status = query.state.data?.status;
      if (status === 'pending' || status === 'running') {
        return 2000; // Poll every 2 seconds
      }
      return false; // Stop polling when complete
    },
  });
}

// =============================================================================
// MUTATIONS
// =============================================================================

/**
 * Execute an agent (non-streaming)
 */
export function useExecuteAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ agentId, request }: { agentId: string; request: AgentExecuteRequest }) =>
      agentsApi.execute(agentId, request),
    onSuccess: () => {
      // Invalidate job queries to pick up new execution
      queryClient.invalidateQueries({ queryKey: agentKeys.jobs() });
    },
  });
}

/**
 * Cancel an async job
 */
export function useCancelJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobId: string) => agentsApi.cancelExecution(jobId),
    onSuccess: (_, jobId) => {
      queryClient.invalidateQueries({ queryKey: agentKeys.job(jobId) });
    },
  });
}

/**
 * Retry a failed job
 */
export function useRetryJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobId: string) => agentsApi.retryExecution(jobId),
    onSuccess: (_, jobId) => {
      queryClient.invalidateQueries({ queryKey: agentKeys.job(jobId) });
    },
  });
}

/**
 * Search agents
 */
export function useSearchAgents(query: string, industry?: string) {
  return useQuery({
    queryKey: [...agentKeys.all, 'search', query, industry] as const,
    queryFn: () => agentsApi.search(query, industry),
    enabled: query.length >= 2,
  });
}
