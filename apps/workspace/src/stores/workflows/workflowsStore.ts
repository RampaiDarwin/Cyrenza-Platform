/**
 * Cyrenza Workflows Store
 *
 * Manages the unified workflows surface — Cyrenza-shipped procedures
 * (`source: "platform"`) and firm-saved workflows (`source: "user"`) live in
 * one list, distinguished by the `source` field.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { workflowsApi } from '@/lib/api/workflows';
import { isSilentError } from '@/lib/api/errors';
import type {
  WorkflowsStore,
  WorkflowsState,
  GalleryFilters,
} from './types';
import type { WorkflowSummary } from '@/lib/api/workflows';

// =============================================================================
// HELPERS
// =============================================================================

function summaryFromWorkflow(w: WorkflowSummary): WorkflowSummary {
  return {
    workflow_id: w.workflow_id,
    name: w.name,
    description: w.description,
    icon: w.icon,
    status: w.status,
    workspace_id: w.workspace_id,
    current_revision_id: w.current_revision_id,
    run_count: w.run_count,
    last_run_at: w.last_run_at,
    created_at: w.created_at,
    source: w.source,
    vertical: w.vertical,
    practice_area: w.practice_area,
    deliverable_type: w.deliverable_type,
    jurisdictions: w.jurisdictions,
    estimated_duration_seconds: w.estimated_duration_seconds,
    forked_from_workflow_id: w.forked_from_workflow_id,
  };
}

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialFilters: GalleryFilters = {
  source: 'all',
  vertical: null,
  practice_area: null,
  deliverable_type: null,
  jurisdiction: null,
  search: '',
};

const initialState: WorkflowsState = {
  workflows: new Map(),
  currentWorkflowId: null,
  currentWorkflowDetail: null,
  runHistory: new Map(),
  revisions: new Map(),
  filters: initialFilters,
  isLoading: false,
  isSaving: false,
  isRunning: false,
  isForking: false,
  isLoadingRevisions: false,
  isRestoringRevision: false,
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

      loadWorkflows: async (params) => {
        set({ isLoading: true, error: null });
        try {
          const response = await workflowsApi.list(params);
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
          next.set(detail.workflow_id, summaryFromWorkflow(detail));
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

          const { workflows } = get();
          const next = new Map(workflows);
          next.set(workflow.workflow_id, summaryFromWorkflow(workflow));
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

          if (get().currentWorkflowDetail?.workflow_id === workflowId) {
            set({ currentWorkflowDetail: updated });
          }

          const { workflows } = get();
          const next = new Map(workflows);
          next.set(updated.workflow_id, summaryFromWorkflow(updated));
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

          // Bump run_count locally so the gallery card reflects the new state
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
      // FORK
      // =====================================================================

      forkWorkflow: async (catalogId, req) => {
        set({ isForking: true, error: null });
        try {
          const forked = await workflowsApi.fork(catalogId, req);

          // Pull the full detail for the new fork so the next gallery refresh
          // already has it in the map. Best-effort — if this fails, the next
          // loadWorkflows() will pick it up.
          try {
            const detail = await workflowsApi.get(forked.workflow_id);
            const { workflows } = get();
            const next = new Map(workflows);
            next.set(detail.workflow_id, summaryFromWorkflow(detail));
            set({ workflows: next });
          } catch {
            /* silent — fork already created server-side */
          }

          set({ isForking: false });
          return forked;
        } catch (error) {
          set({ isForking: false, error: (error as Error).message });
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
      // REVISION HISTORY
      // =====================================================================

      loadRevisions: async (workflowId) => {
        set({ isLoadingRevisions: true, error: null });
        try {
          const response = await workflowsApi.listRevisions(workflowId);
          const { revisions } = get();
          const next = new Map(revisions);
          next.set(workflowId, response.revisions);
          set({ revisions: next, isLoadingRevisions: false });
        } catch (error) {
          if (!isSilentError(error)) {
            console.warn('[WorkflowsStore] Failed to load revisions:', error);
          }
          set({ isLoadingRevisions: false, error: (error as Error).message });
        }
      },

      loadRevisionSpec: async (workflowId, revisionNumber) => {
        // Not cached in store — the diff view holds the fetched spec in
        // local component state. The store action centralises the API call
        // + error surface.
        return workflowsApi.getRevision(workflowId, revisionNumber);
      },

      restoreRevision: async (workflowId, revisionNumber) => {
        set({ isRestoringRevision: true, error: null });
        try {
          await workflowsApi.restoreRevision(workflowId, revisionNumber);
          // Restoring creates a new current revision — refresh detail (so
          // the Knowledge tab + sidebar revision number update) and the
          // revision list (so the new entry appears at the top).
          await get().loadWorkflowDetail(workflowId);
          await get().loadRevisions(workflowId);
          set({ isRestoringRevision: false });
        } catch (error) {
          set({
            isRestoringRevision: false,
            error: (error as Error).message,
          });
          throw error;
        }
      },

      // =====================================================================
      // FILTERS
      // =====================================================================

      setFilters: (next) => {
        set({ filters: { ...get().filters, ...next } });
      },

      resetFilters: () => {
        set({ filters: initialFilters });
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

export const selectCurrentWorkflowRevisions = (state: WorkflowsStore) =>
  state.currentWorkflowId
    ? state.revisions.get(state.currentWorkflowId) ?? []
    : [];

export const selectIsRunning = (state: WorkflowsStore) => state.isRunning;
