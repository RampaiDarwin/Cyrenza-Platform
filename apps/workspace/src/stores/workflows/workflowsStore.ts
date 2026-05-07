/**
 * Cyrenza Workflows Store
 *
 * Manages saved workflows — parameterized procedures with knowledge slots.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { workflowsApi } from '@/lib/api/workflows';
import { isSilentError } from '@/lib/api/errors';
import type { WorkflowsStore, WorkflowsState } from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: WorkflowsState = {
  workflows: new Map(),
  currentWorkflowId: null,
  currentWorkflowDetail: null,
  runHistory: new Map(),
  isLoading: false,
  isSaving: false,
  isRunning: false,
  runningWorkflowId: null,
  error: null,
};

// =============================================================================
// STORE
// =============================================================================

export const useWorkflowsStore = create<WorkflowsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // LIST
      // =====================================================================

      loadWorkflows: async (workspaceId, status) => {
        set({ isLoading: true, error: null });
        try {
          const response = await workflowsApi.list({
            workspace_id: workspaceId,
            status,
          });
          const workflows = new Map(
            response.workflows.map((w) => [w.workflow_id, w]),
          );
          set({ workflows, isLoading: false });
        } catch (error) {
          if (!isSilentError(error)) {
            console.warn('[WorkflowsStore] Failed to load workflows:', error);
          }
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      // =====================================================================
      // DETAIL
      // =====================================================================

      loadWorkflowDetail: async (workflowId) => {
        set({ isLoading: true, error: null });
        try {
          const detail = await workflowsApi.get(workflowId);
          set({ currentWorkflowDetail: detail, isLoading: false });

          // Also update summary in the map
          const { workflows } = get();
          const next = new Map(workflows);
          next.set(detail.workflow_id, {
            workflow_id: detail.workflow_id,
            name: detail.name,
            description: detail.description,
            icon: detail.icon,
            status: detail.status,
            workspace_id: detail.workspace_id,
            current_revision_id: detail.current_revision_id,
            run_count: detail.run_count,
            last_run_at: detail.last_run_at,
            created_at: detail.created_at,
          });
          set({ workflows: next });
        } catch (error) {
          if (!isSilentError(error)) {
            console.warn('[WorkflowsStore] Failed to load workflow detail:', error);
          }
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      // =====================================================================
      // SAVE FROM CONVERSATION
      // =====================================================================

      saveFromConversation: async (conversationId, name, description, icon, messageId) => {
        set({ isSaving: true, error: null });
        try {
          const workflow = await workflowsApi.saveFromConversation({
            conversation_id: conversationId,
            name,
            description,
            icon,
            message_id: messageId,
          });

          // Insert into workflows map
          const { workflows } = get();
          const next = new Map(workflows);
          next.set(workflow.workflow_id, {
            workflow_id: workflow.workflow_id,
            name: workflow.name,
            description: workflow.description,
            icon: workflow.icon,
            status: workflow.status,
            workspace_id: workflow.workspace_id,
            current_revision_id: workflow.current_revision_id,
            run_count: workflow.run_count,
            last_run_at: workflow.last_run_at,
            created_at: workflow.created_at,
          });
          set({ workflows: next, isSaving: false });

          return workflow;
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          throw error;
        }
      },

      // =====================================================================
      // PATCH
      // =====================================================================

      patchWorkflow: async (workflowId, req) => {
        set({ isSaving: true, error: null });
        try {
          const updated = await workflowsApi.patch(workflowId, req);

          // Refresh detail if it's the current one
          if (get().currentWorkflowDetail?.workflow_id === workflowId) {
            set({ currentWorkflowDetail: updated });
          }

          // Update summary in map
          const { workflows } = get();
          const next = new Map(workflows);
          next.set(updated.workflow_id, {
            workflow_id: updated.workflow_id,
            name: updated.name,
            description: updated.description,
            icon: updated.icon,
            status: updated.status,
            workspace_id: updated.workspace_id,
            current_revision_id: updated.current_revision_id,
            run_count: updated.run_count,
            last_run_at: updated.last_run_at,
            created_at: updated.created_at,
          });
          set({ workflows: next, isSaving: false });

          return updated;
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          throw error;
        }
      },

      // =====================================================================
      // ARCHIVE
      // =====================================================================

      archiveWorkflow: async (workflowId) => {
        set({ error: null });
        try {
          await workflowsApi.archive(workflowId);

          // Remove from map
          const { workflows, currentWorkflowDetail } = get();
          const next = new Map(workflows);
          next.delete(workflowId);
          set({
            workflows: next,
            ...(currentWorkflowDetail?.workflow_id === workflowId
              ? { currentWorkflowDetail: null, currentWorkflowId: null }
              : {}),
          });
        } catch (error) {
          set({ error: (error as Error).message });
          throw error;
        }
      },

      // =====================================================================
      // RUN
      // =====================================================================

      runWorkflow: async (workflowId, req) => {
        set({ isRunning: true, runningWorkflowId: workflowId, error: null });
        try {
          const run = await workflowsApi.run(workflowId, req);
          set({ isRunning: false, runningWorkflowId: null });

          // Bump run_count locally
          const { workflows } = get();
          const summary = workflows.get(workflowId);
          if (summary) {
            const next = new Map(workflows);
            next.set(workflowId, {
              ...summary,
              run_count: summary.run_count + 1,
              last_run_at: run.started_at,
            });
            set({ workflows: next });
          }

          return run;
        } catch (error) {
          set({ isRunning: false, runningWorkflowId: null, error: (error as Error).message });
          throw error;
        }
      },

      // =====================================================================
      // RUN HISTORY
      // =====================================================================

      loadRunHistory: async (workflowId, params) => {
        try {
          const response = await workflowsApi.listRuns(workflowId, params);
          const { runHistory } = get();
          const next = new Map(runHistory);
          next.set(workflowId, response.runs);
          set({ runHistory: next });
        } catch (error) {
          if (!isSilentError(error)) {
            console.warn('[WorkflowsStore] Failed to load run history:', error);
          }
        }
      },

      // =====================================================================
      // NAVIGATION
      // =====================================================================

      setCurrentWorkflow: (id) => {
        set({ currentWorkflowId: id });
        if (id) {
          get().loadWorkflowDetail(id);
        }
      },

      clearCurrentWorkflow: () => {
        set({ currentWorkflowId: null, currentWorkflowDetail: null });
      },

      // =====================================================================
      // STATE
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }),
    { name: 'workflows-store' },
  ),
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectWorkflowsList = (state: WorkflowsStore) =>
  Array.from(state.workflows.values());

export const selectActiveWorkflows = (state: WorkflowsStore) =>
  Array.from(state.workflows.values()).filter((w) => w.status === 'active');

export const selectArchivedWorkflows = (state: WorkflowsStore) =>
  Array.from(state.workflows.values()).filter((w) => w.status === 'archived');

export const selectCurrentWorkflow = (state: WorkflowsStore) =>
  state.currentWorkflowDetail;

export const selectCurrentWorkflowRuns = (state: WorkflowsStore) =>
  state.currentWorkflowId ? state.runHistory.get(state.currentWorkflowId) ?? [] : [];

export const selectIsRunning = (state: WorkflowsStore) => state.isRunning;
