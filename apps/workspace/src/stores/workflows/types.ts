/**
 * Cyrenza Workflows Store Types
 */

export type {
  ExecutionPhase,
  GoldenExample,
  WorkflowSpec,
  WorkflowRevision,
  WorkflowRevisionListItem,
  WorkflowRevisionsResponse,
  WorkflowRevisionDetail,
  WorkflowRestoreResponse,
  WorkflowRunStatus,
  WorkflowRunSummary,
  WorkflowRun,
  WorkflowSummary,
  Workflow,
  SaveFromConversationRequest,
  WorkflowSpecUpdates,
  WorkflowPatchRequest,
  WorkflowRunRequest,
  WorkflowSource,
  WorkflowVertical,
  DeliverableType,
  CatalogInputType,
  CatalogRequiredInput,
  CatalogBlock,
  WorkflowForkRequest,
  WorkflowForkResponse,
  WorkflowListParams,
} from '@/lib/api/workflows';

// =============================================================================
// STORE STATE
// =============================================================================

import type {
  WorkflowSummary,
  Workflow,
  WorkflowRun,
  WorkflowSource,
  WorkflowVertical,
  DeliverableType,
  WorkflowRevisionListItem,
} from '@/lib/api/workflows';

export type GalleryFilters = {
  source: WorkflowSource | 'all';
  vertical: WorkflowVertical | null;
  practice_area: string | null;
  deliverable_type: DeliverableType | null;
  jurisdiction: string | null;
  search: string;
};

export interface WorkflowsState {
  workflows: Map<string, WorkflowSummary>;
  currentWorkflowId: string | null;
  currentWorkflowDetail: Workflow | null;
  runHistory: Map<string, WorkflowRun[]>;
  // Revision history (Session 3) — keyed by workflow_id, newest first.
  revisions: Map<string, WorkflowRevisionListItem[]>;
  filters: GalleryFilters;
  isLoading: boolean;
  isSaving: boolean;
  isRunning: boolean;
  isForking: boolean;
  isLoadingRevisions: boolean;
  isRestoringRevision: boolean;
  runningWorkflowId: string | null;
  error: string | null;
}

// =============================================================================
// STORE ACTIONS
// =============================================================================

import type {
  WorkflowPatchRequest,
  WorkflowRunRequest,
  WorkflowRunStatus,
  WorkflowForkRequest,
  WorkflowForkResponse,
  WorkflowListParams,
  WorkflowRevisionDetail,
} from '@/lib/api/workflows';

export interface WorkflowsActions {
  loadWorkflows: (params?: WorkflowListParams) => Promise<void>;
  loadWorkflowDetail: (workflowId: string) => Promise<void>;
  saveFromConversation: (
    conversationId: string,
    name: string,
    description?: string,
    icon?: string,
    messageId?: string,
  ) => Promise<Workflow>;
  patchWorkflow: (workflowId: string, req: WorkflowPatchRequest) => Promise<Workflow>;
  archiveWorkflow: (workflowId: string) => Promise<void>;
  runWorkflow: (workflowId: string, req: WorkflowRunRequest) => Promise<WorkflowRun>;
  forkWorkflow: (
    catalogId: string,
    req: WorkflowForkRequest,
  ) => Promise<WorkflowForkResponse>;
  loadRunHistory: (
    workflowId: string,
    params?: { status?: WorkflowRunStatus; limit?: number; offset?: number },
  ) => Promise<void>;
  // Revision history (Session 3).
  loadRevisions: (workflowId: string) => Promise<void>;
  loadRevisionSpec: (
    workflowId: string,
    revisionNumber: number,
  ) => Promise<WorkflowRevisionDetail>;
  restoreRevision: (
    workflowId: string,
    revisionNumber: number,
  ) => Promise<void>;
  setFilters: (next: Partial<GalleryFilters>) => void;
  resetFilters: () => void;
  setCurrentWorkflow: (id: string | null) => void;
  clearCurrentWorkflow: () => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export type WorkflowsStore = WorkflowsState & WorkflowsActions;
