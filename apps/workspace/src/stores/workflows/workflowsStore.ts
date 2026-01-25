/**
 * Cyrenza Workflows Store
 *
 * Manages automated workflows and their executions.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { workflowsApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import type {
  WorkflowsStore,
  WorkflowsState,
  Workflow,
  WorkflowRun,
  CreateWorkflowRequest,
  UpdateWorkflowRequest,
  RunWorkflowRequest,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: WorkflowsState = {
  workflows: new Map(),
  runs: new Map(),
  activeRuns: new Map(),
  currentWorkflowId: null,
  currentRunId: null,
  isLoading: false,
  isSaving: false,
  isRunning: false,
  error: null,
};

// =============================================================================
// HELPERS
// =============================================================================

// Map API Workflow to store Workflow
function mapApiWorkflow(apiWorkflow: {
  id: string;
  name: string;
  description?: string;
  status: 'draft' | 'published' | 'paused' | 'archived';
  version?: number;
  steps: Array<{
    id: string;
    type: 'agent' | 'action' | 'condition' | 'loop' | 'parallel';
    name: string;
    config: Record<string, unknown>;
  }>;
  trigger?: {
    type: 'manual' | 'schedule' | 'webhook' | 'event';
    config: Record<string, unknown>;
  };
  created_at: string;
  updated_at: string;
}): Workflow {
  return {
    workflow_id: apiWorkflow.id,
    name: apiWorkflow.name,
    description: apiWorkflow.description,
    status: apiWorkflow.status as Workflow['status'],
    trigger: apiWorkflow.trigger ? {
      type: apiWorkflow.trigger.type,
      config: apiWorkflow.trigger.config,
    } : undefined,
    steps: apiWorkflow.steps.map((step) => ({
      step_id: step.id,
      type: step.type as Workflow['steps'][0]['type'],
      name: step.name,
      config: step.config,
    })),
    created_at: apiWorkflow.created_at,
    updated_at: apiWorkflow.updated_at,
  };
}

// Map API WorkflowInstance to store WorkflowRun
function mapApiRun(apiRun: {
  id: string;
  workflow_id: string;
  workflow_version?: number;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  started_at: string;
  completed_at?: string;
  step_results?: Record<string, unknown>;
  error?: string;
  current_step_id?: string;
}): WorkflowRun {
  return {
    run_id: apiRun.id,
    workflow_id: apiRun.workflow_id,
    status: apiRun.status,
    trigger_type: 'manual',
    started_at: apiRun.started_at,
    completed_at: apiRun.completed_at,
    error: apiRun.error,
    output: apiRun.step_results,
  };
}

// =============================================================================
// STORE
// =============================================================================

export const useWorkflowsStore = create<WorkflowsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // WORKFLOW ACTIONS
      // =====================================================================

      fetchWorkflows: async () => {
        set({ isLoading: true, error: null });

        try {
          const response = await workflowsApi.list();

          const workflows = new Map<string, Workflow>();

          // Safely iterate over items if they exist
          if (response?.items && Array.isArray(response.items)) {
            response.items.forEach((apiWorkflow) => {
              const workflow = mapApiWorkflow(apiWorkflow);
              workflows.set(workflow.workflow_id, workflow);
            });
          }

          set({ workflows, isLoading: false });
        } catch (error) {
          // On error, just set empty state - don't throw
          set({ isLoading: false, error: (error as Error).message });
          console.warn('Failed to fetch workflows:', error);
        }
      },

      fetchWorkflow: async (workflowId: string) => {
        const { workflows } = get();

        set({ isLoading: true });

        try {
          const apiWorkflow = await workflowsApi.get(workflowId);
          const workflow = mapApiWorkflow(apiWorkflow);

          const newWorkflows = new Map(workflows);
          newWorkflows.set(workflowId, workflow);

          set({ workflows: newWorkflows, isLoading: false });
          return workflow;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          throw error;
        }
      },

      createWorkflow: async (request: CreateWorkflowRequest) => {
        set({ isSaving: true, error: null });

        try {
          // Convert store types to API types
          const apiRequest = {
            name: request.name,
            description: request.description,
            steps: request.steps.map(step => ({
              id: step.step_id || step.id || crypto.randomUUID(),
              type: step.type as 'agent' | 'action' | 'condition' | 'loop' | 'parallel',
              name: step.name,
              config: step.config as Record<string, unknown>,
            })),
            trigger: request.trigger ? {
              type: request.trigger.type as 'manual' | 'schedule' | 'webhook' | 'event',
              config: (request.trigger.config || {}) as Record<string, unknown>,
            } : undefined,
          };
          const apiWorkflow = await workflowsApi.create(apiRequest);
          const workflow = mapApiWorkflow(apiWorkflow);

          const { workflows } = get();
          const newWorkflows = new Map(workflows);
          newWorkflows.set(workflow.workflow_id, workflow);

          set({
            workflows: newWorkflows,
            currentWorkflowId: workflow.workflow_id,
            isSaving: false,
          });

          eventBus.emit('workflow:created', { workflowId: workflow.workflow_id });
          return workflow;
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          throw error;
        }
      },

      updateWorkflow: async (workflowId: string, request: UpdateWorkflowRequest) => {
        const { workflows } = get();
        const workflow = workflows.get(workflowId);
        if (!workflow) return;

        // Optimistic update
        const updatedWorkflow: Workflow = {
          ...workflow,
          ...request,
          trigger: request.trigger || workflow.trigger,
          steps: request.steps || workflow.steps,
          updated_at: new Date().toISOString(),
        };

        const newWorkflows = new Map(workflows);
        newWorkflows.set(workflowId, updatedWorkflow);

        set({ workflows: newWorkflows, isSaving: true });

        try {
          // Convert store types to API types
          const apiRequest = {
            name: request.name,
            description: request.description,
            steps: request.steps?.map(step => ({
              id: step.step_id || step.id || crypto.randomUUID(),
              type: step.type as 'agent' | 'action' | 'condition' | 'loop' | 'parallel',
              name: step.name,
              config: step.config as Record<string, unknown>,
            })),
            trigger: request.trigger ? {
              type: request.trigger.type as 'manual' | 'schedule' | 'webhook' | 'event',
              config: (request.trigger.config || {}) as Record<string, unknown>,
            } : undefined,
          };
          await workflowsApi.update(workflowId, apiRequest);
          set({ isSaving: false });
        } catch (error) {
          // Rollback
          set({ workflows, isSaving: false });
          throw error;
        }
      },

      deleteWorkflow: async (workflowId: string) => {
        const { workflows, currentWorkflowId } = get();

        // Optimistic delete
        const newWorkflows = new Map(workflows);
        newWorkflows.delete(workflowId);

        set({
          workflows: newWorkflows,
          currentWorkflowId: currentWorkflowId === workflowId ? null : currentWorkflowId,
        });

        try {
          await workflowsApi.delete(workflowId);
          eventBus.emit('workflow:deleted', { workflowId });
        } catch (error) {
          // Rollback
          set({ workflows, currentWorkflowId });
          throw error;
        }
      },

      duplicateWorkflow: async (workflowId: string) => {
        const workflow = get().workflows.get(workflowId);
        if (!workflow) throw new Error('Workflow not found');

        return get().createWorkflow({
          name: `${workflow.name} (Copy)`,
          description: workflow.description,
          trigger: workflow.trigger,
          steps: workflow.steps,
        });
      },

      // =====================================================================
      // RUN ACTIONS
      // =====================================================================

      runWorkflow: async (workflowId: string, request?: RunWorkflowRequest) => {
        set({ isRunning: true, error: null });

        try {
          // Convert store request to API request (input -> inputs)
          const apiRequest = request ? { inputs: request.input } : {};
          const apiResponse = await workflowsApi.execute(workflowId, apiRequest);
          const run = mapApiRun(apiResponse.instance);

          const { runs, activeRuns } = get();
          const workflowRuns = runs.get(workflowId) || [];

          const newRuns = new Map(runs);
          newRuns.set(workflowId, [run, ...workflowRuns]);

          const newActiveRuns = new Map(activeRuns);
          newActiveRuns.set(run.run_id, run);

          set({
            runs: newRuns,
            activeRuns: newActiveRuns,
            currentRunId: run.run_id,
            isRunning: false,
          });

          // Poll for completion
          const pollStatus = async () => {
            const currentRun = await get().fetchRun(run.run_id);
            if (
              currentRun.status === 'completed' ||
              currentRun.status === 'failed' ||
              currentRun.status === 'cancelled'
            ) {
              const currentActiveRuns = get().activeRuns;
              const updatedActiveRuns = new Map(currentActiveRuns);
              updatedActiveRuns.delete(run.run_id);
              set({ activeRuns: updatedActiveRuns });

              eventBus.emit('workflow:run_completed', {
                workflowId,
                runId: run.run_id,
              });
            } else {
              setTimeout(pollStatus, 2000);
            }
          };

          pollStatus();

          return run;
        } catch (error) {
          set({ isRunning: false, error: (error as Error).message });
          throw error;
        }
      },

      cancelRun: async (runId: string) => {
        try {
          await workflowsApi.cancelInstance(runId);

          const { activeRuns } = get();
          const run = activeRuns.get(runId);

          if (run) {
            const newActiveRuns = new Map(activeRuns);
            newActiveRuns.delete(runId);
            set({ activeRuns: newActiveRuns });

            // Update run status in history
            const { runs } = get();
            const workflowRuns = runs.get(run.workflow_id) || [];
            const updatedRuns = workflowRuns.map((r) =>
              r.run_id === runId ? { ...r, status: 'cancelled' as const } : r
            );

            const newRuns = new Map(runs);
            newRuns.set(run.workflow_id, updatedRuns);
            set({ runs: newRuns });
          }
        } catch (error) {
          set({ error: (error as Error).message });
          throw error;
        }
      },

      fetchRuns: async (workflowId: string) => {
        set({ isLoading: true });

        try {
          const response = await workflowsApi.listInstances(workflowId);

          const runsList: WorkflowRun[] = response.items.map((item) => mapApiRun(item));

          const { runs } = get();
          const newRuns = new Map(runs);
          newRuns.set(workflowId, runsList);

          set({ runs: newRuns, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          throw error;
        }
      },

      fetchRun: async (runId: string) => {
        try {
          const apiRun = await workflowsApi.getInstance(runId);
          const run = mapApiRun(apiRun);

          // Update in runs map
          const { runs, activeRuns } = get();
          const workflowRuns = runs.get(run.workflow_id) || [];

          const updatedRuns = workflowRuns.map((r) => (r.run_id === runId ? run : r));

          const newRuns = new Map(runs);
          newRuns.set(run.workflow_id, updatedRuns);

          // Update in active runs if present
          if (activeRuns.has(runId)) {
            const newActiveRuns = new Map(activeRuns);
            newActiveRuns.set(runId, run);
            set({ runs: newRuns, activeRuns: newActiveRuns });
          } else {
            set({ runs: newRuns });
          }

          return run;
        } catch (error) {
          set({ error: (error as Error).message });
          throw error;
        }
      },

      // =====================================================================
      // EDITOR ACTIONS
      // =====================================================================

      selectWorkflow: (workflowId: string | null) => {
        set({ currentWorkflowId: workflowId, currentRunId: null });

        if (workflowId) {
          const { workflows, runs } = get();

          if (!workflows.has(workflowId)) {
            get().fetchWorkflow(workflowId);
          }

          if (!runs.has(workflowId)) {
            get().fetchRuns(workflowId);
          }
        }
      },

      selectRun: (runId: string | null) => {
        set({ currentRunId: runId });
      },

      // =====================================================================
      // STATUS ACTIONS
      // =====================================================================

      activateWorkflow: async (workflowId: string) => {
        await get().updateWorkflow(workflowId, { status: 'active' });
      },

      pauseWorkflow: async (workflowId: string) => {
        await get().updateWorkflow(workflowId, { status: 'paused' });
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }),
    { name: 'WorkflowsStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectWorkflowsList = (state: WorkflowsStore) =>
  Array.from(state.workflows.values());

export const selectActiveWorkflows = (state: WorkflowsStore) =>
  Array.from(state.workflows.values()).filter((w) => w.status === 'active');

export const selectCurrentWorkflow = (state: WorkflowsStore) => {
  if (!state.currentWorkflowId) return null;
  return state.workflows.get(state.currentWorkflowId) || null;
};

export const selectCurrentRun = (state: WorkflowsStore) => {
  if (!state.currentRunId) return null;

  for (const runs of state.runs.values()) {
    const run = runs.find((r) => r.run_id === state.currentRunId);
    if (run) return run;
  }

  return state.activeRuns.get(state.currentRunId) || null;
};

export const selectWorkflowRuns = (workflowId: string) => (state: WorkflowsStore) =>
  state.runs.get(workflowId) || [];

export const selectActiveRuns = (state: WorkflowsStore) =>
  Array.from(state.activeRuns.values());

export const selectHasActiveRuns = (state: WorkflowsStore) => state.activeRuns.size > 0;

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('workspace:changed', () => {
  useWorkflowsStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useWorkflowsStore.getState().reset();
});
