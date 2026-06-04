// Frontend surface for the backend Workflows API at /v1/workflows.
//
// Unified shape (Phase G — backend 2026-05-08): /v1/workflows now serves BOTH
// user-saved workflows (`source: "user"`) and Cyrenza-shipped procedures
// (`source: "platform"`) in one list. Platform entries carry catalog metadata
// (vertical, practice_area, deliverable_type, jurisdictions, required_inputs)
// that user entries leave null until forked.

import { get, post, patch, del } from './client';

// =============================================================================
// SHARED TYPES
// =============================================================================

export type WorkflowSource = 'platform' | 'user';

export type WorkflowVertical =
  | 'legal'
  | 'finance'
  | 'insurance'
  | 'commercial_real_estate'
  | 'residential_real_estate'
  | 'consulting'
  | 'marketing'
  | 'business';

export type DeliverableType =
  | 'memo'
  | 'comparative_analysis'
  | 'draft_agreement'
  | 'markup_document'
  | 'issue_list'
  | 'extraction'
  | 'impact_assessment'
  | 'application_filing';

export type CatalogInputType = 'vault_file' | 'vault_folder' | 'text' | 'context_value';

export type CatalogRequiredInput = {
  id: string;
  label: string;
  type: CatalogInputType;
  required: boolean;
  description?: string;
  accepts?: string[];
  auto_detect?: boolean;
  auto_detect_query?: string;
};

export type CatalogBlock = {
  vertical: WorkflowVertical;
  practice_area: string;
  deliverable_type: DeliverableType;
  description: string;
  estimated_duration_seconds: number;
  jurisdictions: string[];
  required_inputs: CatalogRequiredInput[];
};

export type ExecutionPhase = Record<string, unknown>;

export type GoldenExample = { input: string; output: string };

export type WorkflowSpec = {
  intent: string;
  agent_id: string;
  model_override: string | null;
  execution_phases: ExecutionPhase[] | null;
  complexity_score: number | null;
  input_shape: {
    vault_file_ids: string[];
    vault_folder_ids: string[];
    inline_files_meta: Array<{ filename: string; content_type: string }>;
    context_keys: string[];
  };
  golden_examples: GoldenExample[];
  reference_document_ids: string[];
  house_rules: string;
  output_template_id: string | null;
  procedure?: string;
  catalog?: CatalogBlock;
};

export type WorkflowRevision = {
  id: string;
  revision_number: number;
  change_note: string;
  spec: WorkflowSpec;
  created_at: string;
};

// Lightweight list entry — the full spec is omitted (fetch one revision
// for that). Carries authorship + the current-revision flag.
export type WorkflowRevisionListItem = {
  id: string;
  revision_number: number;
  change_note: string;
  created_by: string;
  created_by_email: string;
  created_at: string;
  is_current: boolean;
};

export type WorkflowRevisionsResponse = {
  workflow_id: string;
  current_revision_id: string | null;
  revisions: WorkflowRevisionListItem[];
};

// Full single-revision payload — includes the spec for viewing + diffing.
export type WorkflowRevisionDetail = WorkflowRevision & {
  workflow_id: string;
  created_by: string;
  created_by_email: string;
  is_current: boolean;
};

export type WorkflowRestoreResponse = {
  workflow_id: string;
  current_revision_id: string;
  current_revision: WorkflowRevision;
};

export type WorkflowRunStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';

export type WorkflowRunSummary = {
  run_id: string;
  status: WorkflowRunStatus;
  started_at: string;
  completed_at: string | null;
  duration_ms: number;
  conversation_id: string | null;
  cost_usd: number;
  total_tokens: number;
  error: string | null;
};

export type WorkflowRun = WorkflowRunSummary & {
  workflow_id: string;
  revision_id: string;
  execution_id: string | null;
  input_params: Record<string, unknown>;
  output_message_id?: string;
  // Phase G (2026-05-09) — POST /run defaults to streaming and returns 202
  // with a stream_id the FE attaches to via the existing chat SSE
  // infrastructure (`/v1/chat/completions/{stream_id}/resume`). Optional
  // because the legacy synchronous path (`stream: false`) does not return it.
  stream_id?: string;
};

export type WorkflowSummary = {
  workflow_id: string;
  name: string;
  description: string;
  icon: string | null;
  status: 'active' | 'archived';
  workspace_id: string;
  current_revision_id: string | null;
  run_count: number;
  last_run_at: string | null;
  created_at: string;
  source: WorkflowSource;
  // Catalog metadata — populated for `source: "platform"` entries and for
  // user workflows that were forked from a catalog procedure.
  vertical: WorkflowVertical | null;
  practice_area: string | null;
  deliverable_type: DeliverableType | null;
  jurisdictions?: string[] | null;
  estimated_duration_seconds?: number | null;
  forked_from_workflow_id?: string | null;
};

export type Workflow = WorkflowSummary & {
  source_conversation_id: string | null;
  updated_at: string;
  current_revision: WorkflowRevision | null;
  recent_runs: WorkflowRunSummary[];
};

// =============================================================================
// REQUEST/RESPONSE TYPES
// =============================================================================

export type SaveFromConversationRequest = {
  conversation_id: string;
  name: string;
  description?: string;
  message_id?: string;
  icon?: string;
};

export type WorkflowSpecUpdates = {
  intent?: string;
  model_override?: string | null;
  golden_examples_add?: GoldenExample[];
  golden_examples_remove_indices?: number[];
  reference_document_ids?: string[];
  house_rules?: string;
  output_template_id?: string | null;
  procedure?: string;
};

export type WorkflowPatchRequest = {
  name?: string;
  description?: string;
  icon?: string;
  change_note?: string;
  spec_updates?: WorkflowSpecUpdates;
};

// Run request — the union of user-shape (override + vault overrides) and
// catalog-shape (workspace_id + inputs map). The backend accepts either.
export type WorkflowRunRequest = {
  message_override?: string | null;
  vault_file_ids?: string[];
  vault_folder_ids?: string[];
  inline_files?: Array<{ filename: string; content_type: string }>;
  stream?: boolean;
  // Catalog procedures (`source: "platform"`) require these:
  workspace_id?: string;
  inputs?: Record<string, unknown>;
};

// 422 validation envelope for catalog runs — `detail` body the FE renders
// per-input rather than as a global toast.
export type RunInputValidationDetail = {
  error: 'invalid_run_inputs';
  missing?: string[];
  type_errors?: Array<{ id: string; expected: CatalogInputType }>;
  unknown_keys?: string[];
};

export type WorkflowForkRequest = {
  workspace_id: string;
  name?: string;
  description?: string;
};

export type WorkflowForkResponse = {
  workflow_id: string;
  name: string;
  description: string;
  workspace_id: string;
  source: 'user';
  forked_from_workflow_id: string;
  current_revision_id: string;
  created_at: string;
};

export type WorkflowListResponse = {
  workflows: WorkflowSummary[];
  limit: number;
  offset: number;
};

export type WorkflowListParams = {
  source?: WorkflowSource | 'all';
  workspace_id?: string;
  vertical?: WorkflowVertical;
  practice_area?: string;
  deliverable_type?: DeliverableType;
  jurisdiction?: string;
  search?: string;
  status?: 'active' | 'archived';
  limit?: number;
  offset?: number;
};

// =============================================================================
// API
// =============================================================================

export const workflowsApi = {
  async saveFromConversation(req: SaveFromConversationRequest): Promise<Workflow> {
    return post<Workflow>('/workflows/save-from-conversation', req);
  },

  async list(params?: WorkflowListParams): Promise<WorkflowListResponse> {
    return get<WorkflowListResponse>(
      '/workflows',
      params as Record<string, unknown>,
    );
  },

  async get(workflowId: string): Promise<Workflow> {
    return get<Workflow>(`/workflows/${workflowId}`);
  },

  async patch(workflowId: string, req: WorkflowPatchRequest): Promise<Workflow> {
    return patch<Workflow>(`/workflows/${workflowId}`, req);
  },

  async archive(workflowId: string): Promise<void> {
    return del(`/workflows/${workflowId}`);
  },

  async run(workflowId: string, req: WorkflowRunRequest): Promise<WorkflowRun> {
    return post<WorkflowRun>(`/workflows/${workflowId}/run`, req);
  },

  async fork(catalogId: string, req: WorkflowForkRequest): Promise<WorkflowForkResponse> {
    return post<WorkflowForkResponse>(`/workflows/${catalogId}/fork`, req);
  },

  async listRuns(
    workflowId: string,
    params?: { status?: WorkflowRunStatus; limit?: number; offset?: number },
  ): Promise<{ runs: WorkflowRun[] }> {
    return get<{ runs: WorkflowRun[] }>(
      `/workflows/${workflowId}/runs`,
      params as Record<string, unknown>,
    );
  },

  async getRun(workflowId: string, runId: string): Promise<WorkflowRun> {
    return get<WorkflowRun>(`/workflows/${workflowId}/runs/${runId}`);
  },

  // Revision history (Session 3, 2026-06) — list, view one, restore.

  /** List every revision of a workflow, newest first. Specs omitted. */
  async listRevisions(workflowId: string): Promise<WorkflowRevisionsResponse> {
    return get<WorkflowRevisionsResponse>(
      `/workflows/${workflowId}/revisions`,
    );
  },

  /** Fetch one revision's full spec — for viewing + diffing. */
  async getRevision(
    workflowId: string,
    revisionNumber: number,
  ): Promise<WorkflowRevisionDetail> {
    return get<WorkflowRevisionDetail>(
      `/workflows/${workflowId}/revisions/${revisionNumber}`,
    );
  },

  /** Restore a past revision — creates a NEW revision with its spec.
   *  Returns the new current revision. 409 if it's already current. */
  async restoreRevision(
    workflowId: string,
    revisionNumber: number,
  ): Promise<WorkflowRestoreResponse> {
    return post<WorkflowRestoreResponse>(
      `/workflows/${workflowId}/revisions/${revisionNumber}/restore`,
      {},
    );
  },

  // Phase G (2026-05-09) lifecycle endpoints — keyed directly by run_id so
  // the FE doesn't need to keep workflow_id around after dispatching.

  /** Status snapshot for a single run. Used to confirm completion / cancel
   *  state after `message_stop` lands on the SSE stream. */
  async getRunStatus(runId: string): Promise<WorkflowRun> {
    return get<WorkflowRun>(`/workflows/runs/${runId}`);
  },

  /** Soft cancel — backend writes a Redis flag the pipeline polls every
   *  ~100ms. Returns the updated run (status=cancelled). 409 if already
   *  in a terminal state — the FE should refresh the status display. */
  async cancelRun(runId: string): Promise<WorkflowRun> {
    return post<WorkflowRun>(`/workflows/runs/${runId}/cancel`, {});
  },
};
