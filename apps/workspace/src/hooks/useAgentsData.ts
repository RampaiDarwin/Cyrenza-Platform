/**
 * useAgentsData Hook
 *
 * Bridges React Query (server state) with Zustand UI store (client state)
 * for agent components.
 */

import { useMemo, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useAgents,
  useAgent,
  useAgentCatalog,
  useAgentIndustries,
  useExecuteAgent,
  useCancelJob,
  agentKeys,
} from './useAgents';
import { useAgentsUIStore, useWorkspacesStore } from '@/stores';

// =============================================================================
// TYPES
// =============================================================================

export interface AdaptedAgent {
  id: string;
  name: string;
  description?: string;
  industry: string;
  capabilities: string[];
  status: 'available' | 'busy' | 'offline' | 'coming_soon';
  avatar?: string;
  gradient?: string;
  isFavorite?: boolean;
}

// =============================================================================
// HOOK
// =============================================================================

export function useAgentsData() {
  const queryClient = useQueryClient();

  // Active workspace ID — passed to agent queries so per-workspace
  // disabled_agents allowlist applies (backend filters server-side).
  const workspaceId = useWorkspacesStore((s) => s.currentWorkspaceId) ?? undefined;

  // ---------------------------------------------------------------------------
  // SERVER STATE (React Query)
  // ---------------------------------------------------------------------------

  const {
    data: agentsData,
    isLoading: isLoadingAgents,
    error: agentsError,
    refetch: refetchAgents,
  } = useAgents(undefined, 1, 50, workspaceId);

  const {
    data: catalogData,
    isLoading: isLoadingCatalog,
  } = useAgentCatalog(workspaceId);

  const {
    data: industriesData,
  } = useAgentIndustries();

  // ---------------------------------------------------------------------------
  // CLIENT STATE (Zustand UI Store)
  // ---------------------------------------------------------------------------

  const {
    currentView,
    setCurrentView,
    industryFilter,
    setIndustryFilter,
    searchQuery,
    setSearchQuery,
    agentFilter,
    setAgentFilter,
    selectedAgentId,
    selectAgent,
    expandedAgentIds,
    toggleAgentExpanded,
    showAgentDetail,
    detailAgentId,
    openAgentDetail,
    closeAgentDetail,
    showExecuteModal,
    executingAgentId,
    executeInput,
    openExecuteModal,
    closeExecuteModal,
    setExecuteInput,
    updateExecuteInput,
    clearExecuteInput,
    activeJobs,
    addJob,
    updateJobProgress,
    updateJobStatus,
    removeJob,
    clearCompletedJobs,
    showJobsPanel,
    toggleJobsPanel,
    setShowJobsPanel,
    catalogFilters,
    setCatalogFilters,
    clearCatalogFilters,
    showCancelJobModal,
    cancellingJobId,
    openCancelJobModal,
    closeCancelJobModal,
    isExecuting,
    setIsExecuting,
    isCancelling,
    setIsCancelling,
  } = useAgentsUIStore();

  // ---------------------------------------------------------------------------
  // MUTATIONS
  // ---------------------------------------------------------------------------

  const executeMutation = useExecuteAgent();
  const cancelMutation = useCancelJob();

  // Fetch single agent details when detail panel is open
  const { data: detailAgent } = useAgent(detailAgentId || '', workspaceId);

  // ---------------------------------------------------------------------------
  // COMPUTED DATA
  // ---------------------------------------------------------------------------

  const agents = useMemo((): AdaptedAgent[] => {
    const items = agentsData?.items || catalogData?.items || [];
    return items.map((agent) => ({
      id: agent.id,
      name: agent.name,
      description: agent.description,
      industry: agent.industry,
      capabilities: agent.capabilities || [],
      status: agent.status || 'available',
      avatar: agent.avatar_url,
      gradient: undefined,
      isFavorite: false,
    }));
  }, [agentsData, catalogData]);

  const industries = useMemo(() => {
    return industriesData?.items || [];
  }, [industriesData]);

  // Filter agents
  const filteredAgents = useMemo(() => {
    let filtered = [...agents];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((agent) =>
        agent.name.toLowerCase().includes(query) ||
        agent.description?.toLowerCase().includes(query) ||
        agent.capabilities.some((c) => c.toLowerCase().includes(query))
      );
    }

    // Industry filter
    if (industryFilter) {
      filtered = filtered.filter((agent) => agent.industry === industryFilter);
    }

    // Status filter
    if (agentFilter !== 'all') {
      filtered = filtered.filter((agent) => {
        switch (agentFilter) {
          case 'available':
            return agent.status === 'available';
          case 'running':
            return agent.status === 'busy';
          case 'completed':
          case 'failed':
            return false; // These are job states, not agent states
          default:
            return true;
        }
      });
    }

    // Catalog filters
    if (catalogFilters.industry.length > 0) {
      filtered = filtered.filter((agent) =>
        catalogFilters.industry.includes(agent.industry)
      );
    }
    if (catalogFilters.capability.length > 0) {
      filtered = filtered.filter((agent) =>
        agent.capabilities.some((c) => catalogFilters.capability.includes(c))
      );
    }
    if (catalogFilters.status.length > 0) {
      filtered = filtered.filter((agent) =>
        catalogFilters.status.includes(agent.status as 'available' | 'coming_soon')
      );
    }

    return filtered;
  }, [agents, searchQuery, industryFilter, agentFilter, catalogFilters]);

  // Agents by industry
  const agentsByIndustry = useMemo(() => {
    const grouped: Record<string, AdaptedAgent[]> = {};
    for (const agent of agents) {
      if (!grouped[agent.industry]) {
        grouped[agent.industry] = [];
      }
      grouped[agent.industry].push(agent);
    }
    return grouped;
  }, [agents]);

  // Selected agent
  const selectedAgent = useMemo(() => {
    return agents.find((a) => a.id === selectedAgentId) || null;
  }, [agents, selectedAgentId]);

  // Active jobs list
  const activeJobsList = useMemo(() => {
    return Array.from(activeJobs.values());
  }, [activeJobs]);

  // Running jobs count
  const runningJobsCount = useMemo(() => {
    return activeJobsList.filter((j) => j.status === 'running' || j.status === 'queued').length;
  }, [activeJobsList]);

  // ---------------------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------------------

  const executeAgent = useCallback(async (agentId: string, input?: Record<string, unknown>) => {
    setIsExecuting(true);
    
    // Create job tracking entry
    const jobId = `job_${Date.now()}`;
    addJob({
      job_id: jobId,
      agent_id: agentId,
      status: 'queued',
      progress: 0,
    });

    try {
      const prompt = typeof input === 'string' ? input : (executeInput.prompt as string) || '';
      const result = await executeMutation.mutateAsync({
        agentId,
        request: {
          prompt,
        },
      });
      
      // Update with real execution ID from server
      if (result.execution_id) {
        removeJob(jobId);
        addJob({
          job_id: result.execution_id,
          agent_id: agentId,
          status: 'running',
          progress: 0,
          started_at: new Date().toISOString(),
        });
      }
      
      closeExecuteModal();
      clearExecuteInput();
      return result;
    } catch (error) {
      updateJobStatus(jobId, 'failed');
      throw error;
    } finally {
      setIsExecuting(false);
    }
  }, [executeMutation, executeInput, setIsExecuting, addJob, removeJob, updateJobStatus, closeExecuteModal, clearExecuteInput]);

  const cancelJob = useCallback(async (jobId: string) => {
    setIsCancelling(true);
    try {
      await cancelMutation.mutateAsync(jobId);
      updateJobStatus(jobId, 'cancelled');
      closeCancelJobModal();
    } finally {
      setIsCancelling(false);
    }
  }, [cancelMutation, setIsCancelling, updateJobStatus, closeCancelJobModal]);

  const refresh = useCallback(() => {
    refetchAgents();
    queryClient.invalidateQueries({ queryKey: agentKeys.all });
  }, [refetchAgents, queryClient]);

  // ---------------------------------------------------------------------------
  // RETURN
  // ---------------------------------------------------------------------------

  return {
    // Server State
    agents,
    filteredAgents,
    agentsByIndustry,
    industries,
    selectedAgent,
    detailAgent,
    isLoading: isLoadingAgents || isLoadingCatalog,
    isLoadingAgents,
    isLoadingCatalog,
    error: agentsError,

    // Client State
    currentView,
    industryFilter,
    searchQuery,
    agentFilter,
    selectedAgentId,
    expandedAgentIds,
    showAgentDetail,
    detailAgentId,
    showExecuteModal,
    executingAgentId,
    executeInput,
    activeJobs: activeJobsList,
    runningJobsCount,
    showJobsPanel,
    catalogFilters,
    showCancelJobModal,
    cancellingJobId,
    isExecuting,
    isCancelling,

    // View Actions
    setCurrentView,
    setIndustryFilter,
    setSearchQuery,
    setAgentFilter,

    // Selection Actions
    selectAgent,
    toggleAgentExpanded,
    openAgentDetail,
    closeAgentDetail,

    // Execution Actions
    openExecuteModal,
    closeExecuteModal,
    setExecuteInput,
    updateExecuteInput,
    clearExecuteInput,
    executeAgent,

    // Job Actions
    addJob,
    updateJobProgress,
    updateJobStatus,
    removeJob,
    clearCompletedJobs,
    toggleJobsPanel,
    setShowJobsPanel,
    openCancelJobModal,
    closeCancelJobModal,
    cancelJob,

    // Filter Actions
    setCatalogFilters,
    clearCatalogFilters,

    // Refresh
    refresh,
  };
}
