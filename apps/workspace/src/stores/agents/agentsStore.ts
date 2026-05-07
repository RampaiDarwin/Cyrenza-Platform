/**
 * Cyrenza Agents Store
 *
 * Manages AI Knowledge Workers (agents) and their executions.
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { agentsApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { isSilentError } from '@/lib/api/errors';
import type {
  AgentsStore,
  AgentsState,
  Agent,
  AgentIndustry,
  AgentExecution,
  ExecuteAgentRequest,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: AgentsState = {
  agents: new Map(),
  agentsByIndustry: new Map(),
  selectedAgentId: null,
  favoriteAgentIds: new Set(),
  activeExecutions: new Map(),
  executionHistory: [],
  isLoading: false,
  isExecuting: false,
  error: null,
};

// =============================================================================
// STORE
// =============================================================================

export const useAgentsStore = create<AgentsStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // =====================================================================
        // FETCH ACTIONS
        // =====================================================================

        fetchAgents: async (workspaceId?: string) => {
          set({ isLoading: true, error: null });

          try {
            const response = await agentsApi.list(undefined, 1, 100, workspaceId);

            const agents = new Map<string, Agent>();
            const agentsByIndustry = new Map<AgentIndustry, Agent[]>();

            response.items.forEach((apiAgent) => {
              const agent: Agent = {
                agent_id: apiAgent.id,
                name: apiAgent.name,
                display_name: apiAgent.name,
                description: apiAgent.description,
                industry: apiAgent.industry as AgentIndustry,
                capabilities: apiAgent.capabilities,
                input_types: [],
                output_types: apiAgent.output_types,
                icon_url: apiAgent.avatar_url,
                status: apiAgent.status,
                config: { model: '', temperature: 0.7, max_tokens: 4096, tools: [] },
                metadata: {},
                created_at: apiAgent.created_at,
                updated_at: apiAgent.created_at,
              };

              agents.set(agent.agent_id, agent);

              // Group by industry
              const industryAgents = agentsByIndustry.get(agent.industry) || [];
              industryAgents.push(agent);
              agentsByIndustry.set(agent.industry, industryAgents);
            });

            set({ agents, agentsByIndustry, isLoading: false });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        fetchAgentById: async (agentId: string, workspaceId?: string) => {
          const { agents } = get();

          // Return cached if available
          const cached = agents.get(agentId);
          if (cached) return cached;

          set({ isLoading: true });

          try {
            const apiAgent = await agentsApi.get(agentId, workspaceId);

            const agent: Agent = {
              agent_id: apiAgent.id,
              name: apiAgent.name,
              display_name: apiAgent.name,
              description: apiAgent.description,
              industry: apiAgent.industry as AgentIndustry,
              capabilities: apiAgent.capabilities,
              input_types: [],
              output_types: apiAgent.output_types,
              icon_url: apiAgent.avatar_url,
              status: apiAgent.status,
              config: { model: '', temperature: 0.7, max_tokens: 4096, tools: [] },
              metadata: {},
              created_at: apiAgent.created_at,
              updated_at: apiAgent.created_at,
            };

            const newAgents = new Map(agents);
            newAgents.set(agentId, agent);

            set({ agents: newAgents, isLoading: false });
            return agent;
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        fetchAgentsByIndustry: async (industry: AgentIndustry) => {
          set({ isLoading: true, error: null });

          try {
            const industryAgentsData = await agentsApi.getByIndustry(industry);

            const { agents, agentsByIndustry } = get();
            const newAgents = new Map(agents);
            const industryAgents: Agent[] = [];

            industryAgentsData.forEach((apiAgent) => {
              const agent: Agent = {
                agent_id: apiAgent.id,
                name: apiAgent.name,
                display_name: apiAgent.name,
                description: apiAgent.description,
                industry: apiAgent.industry as AgentIndustry,
                capabilities: apiAgent.capabilities,
                input_types: [],
                output_types: apiAgent.output_types,
                icon_url: apiAgent.avatar_url,
                status: apiAgent.status,
                config: { model: '', temperature: 0.7, max_tokens: 4096, tools: [] },
                metadata: {},
                created_at: apiAgent.created_at,
                updated_at: apiAgent.created_at,
              };

              newAgents.set(agent.agent_id, agent);
              industryAgents.push(agent);
            });

            const newAgentsByIndustry = new Map(agentsByIndustry);
            newAgentsByIndustry.set(industry, industryAgents);

            set({ agents: newAgents, agentsByIndustry: newAgentsByIndustry, isLoading: false });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        // =====================================================================
        // SELECTION ACTIONS
        // =====================================================================

        selectAgent: (agentId: string | null) => {
          set({ selectedAgentId: agentId });
        },

        toggleFavorite: (agentId: string) => {
          const { favoriteAgentIds } = get();
          const newFavorites = new Set(favoriteAgentIds);

          if (newFavorites.has(agentId)) {
            newFavorites.delete(agentId);
          } else {
            newFavorites.add(agentId);
          }

          set({ favoriteAgentIds: newFavorites });
        },

        // =====================================================================
        // EXECUTION ACTIONS
        // =====================================================================

        executeAgent: async (agentId: string, request: ExecuteAgentRequest) => {
          set({ isExecuting: true, error: null });

          try {
            // Convert input to prompt string if needed
            const promptString = typeof request.input === 'string' 
              ? request.input 
              : JSON.stringify(request.input);
              
            const response = await agentsApi.execute(agentId, {
              prompt: promptString,
              context: request.context as Record<string, unknown>,
              stream: request.stream,
            });

            const execution: AgentExecution = {
              execution_id: response.execution_id,
              agent_id: response.agent_id,
              conversation_id: undefined,
              status: response.status,
              input: request.input,
              output: response.result ? { result: response.result } : undefined,
              error: undefined,
              started_at: response.created_at,
              completed_at: undefined,
              duration_ms: undefined,
            };

            const { activeExecutions, executionHistory } = get();

            if (execution.status === 'running' || execution.status === 'pending') {
              const newActiveExecutions = new Map(activeExecutions);
              newActiveExecutions.set(execution.execution_id, execution);
              set({ activeExecutions: newActiveExecutions, isExecuting: false });
            } else {
              set({
                executionHistory: [execution, ...executionHistory],
                isExecuting: false,
              });
            }

            // Emit event
            eventBus.emit('agent:execution_completed', {
              agentId,
              executionId: execution.execution_id,
            });

            return execution;
          } catch (error) {
            set({ isExecuting: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        cancelExecution: async (executionId: string) => {
          try {
            await agentsApi.cancelExecution(executionId);

            const { activeExecutions } = get();
            const newActiveExecutions = new Map(activeExecutions);
            const execution = newActiveExecutions.get(executionId);

            if (execution) {
              newActiveExecutions.delete(executionId);
              set({
                activeExecutions: newActiveExecutions,
                executionHistory: [
                  { ...execution, status: 'cancelled' },
                  ...get().executionHistory,
                ],
              });
            }
          } catch (error) {
            set({ error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        getExecutionStatus: async (executionId: string) => {
          try {
            const response = await agentsApi.getExecution(executionId);

            const execution: AgentExecution = {
              execution_id: response.execution_id,
              agent_id: response.agent_id,
              conversation_id: undefined,
              status: response.status,
              input: {},
              output: response.result ? { result: response.result } : undefined,
              error: undefined,
              started_at: response.created_at,
              completed_at: undefined,
              duration_ms: undefined,
            };

            const { activeExecutions, executionHistory } = get();

            if (execution.status === 'completed' || execution.status === 'failed') {
              // Move from active to history
              const newActiveExecutions = new Map(activeExecutions);
              newActiveExecutions.delete(executionId);

              set({
                activeExecutions: newActiveExecutions,
                executionHistory: [execution, ...executionHistory],
              });
            } else {
              // Update active execution
              const newActiveExecutions = new Map(activeExecutions);
              newActiveExecutions.set(executionId, execution);
              set({ activeExecutions: newActiveExecutions });
            }

            return execution;
          } catch (error) {
            set({ error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        // =====================================================================
        // STATE ACTIONS
        // =====================================================================

        setError: (error) => set({ error }),

        reset: () => set(initialState),
      }),
      {
        name: 'cyrenza-agents',
        partialize: (state) => ({
          favoriteAgentIds: Array.from(state.favoriteAgentIds),
        }),
        merge: (persisted, current) => ({
          ...current,
          ...(persisted as Partial<AgentsState>),
          favoriteAgentIds: new Set(
            (persisted as { favoriteAgentIds?: string[] })?.favoriteAgentIds || []
          ),
        }),
      }
    ),
    { name: 'AgentsStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectAgent = (agentId: string) => (state: AgentsStore) =>
  state.agents.get(agentId);

export const selectAgentsList = (state: AgentsStore) => Array.from(state.agents.values());

export const selectSelectedAgent = (state: AgentsStore) => {
  if (!state.selectedAgentId) return null;
  return state.agents.get(state.selectedAgentId) || null;
};

export const selectAgentsByIndustry = (industry: AgentIndustry) => (state: AgentsStore) =>
  state.agentsByIndustry.get(industry) || [];

export const selectFavoriteAgents = (state: AgentsStore) =>
  Array.from(state.agents.values()).filter((agent) => state.favoriteAgentIds.has(agent.agent_id));

export const selectAvailableAgents = (state: AgentsStore) =>
  Array.from(state.agents.values()).filter((agent) => agent.status === 'available');

export const selectActiveExecution = (executionId: string) => (state: AgentsStore) =>
  state.activeExecutions.get(executionId);

export const selectActiveExecutions = (state: AgentsStore) =>
  Array.from(state.activeExecutions.values());

export const selectAgentExecutions = (agentId: string) => (state: AgentsStore) =>
  state.executionHistory.filter((exec) => exec.agent_id === agentId);

export const selectIsAgentBusy = (agentId: string) => (state: AgentsStore) =>
  Array.from(state.activeExecutions.values()).some((exec) => exec.agent_id === agentId);

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('workspace:changed', () => {
  useAgentsStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useAgentsStore.getState().reset();
});
