/**
 * Cyrenza Workflows Store Types
 */

export type {
  ExecutionPhase,
  GoldenExample,
  WorkflowSpec,
  WorkflowRevision,
  WorkflowRunStatus,
  WorkflowRunSummary,
  WorkflowRun,
  WorkflowSummary,
  Workflow,
  SaveFromConversationRequest,
  WorkflowSpecUpdates,
  WorkflowPatchRequest,
  WorkflowRunRequest,
} from '@/lib/api/workflows';

// =============================================================================
// STORE STATE
// =============================================================================

import type { WorkflowSummary, Workflow, WorkflowRun } from '@/lib/api/workflows';

export interface WorkflowsState {
  workflows: Map<string, WorkflowSummary>;
  currentWorkflowId: string | null;
  currentWorkflowDetail: Workflow | null;
  runHistory: Map<string, WorkflowRun[]>;
  isLoading: boolean;
  isSaving: boolean;
  isRunning: boolean;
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
} from '@/lib/api/workflows';

export interface WorkflowsActions {
  loadWorkflows: (workspaceId?: string, status?: 'active' | 'archived') => Promise<void>;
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
  loadRunHistory: (
    workflowId: string,
    params?: { status?: WorkflowRunStatus; limit?: number; offset?: number },
  ) => Promise<void>;
  setCurrentWorkflow: (id: string | null) => void;
  clearCurrentWorkflow: () => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export type WorkflowsStore = WorkflowsState & WorkflowsActions;
