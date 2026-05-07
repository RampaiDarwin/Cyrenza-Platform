// Frontend surface for the backend Workflows API at /v1/workflows.

import { get, post, patch, del } from './client';

// =============================================================================
// TYPES — wire shape from backend, no field renames
// =============================================================================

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
};

export type WorkflowRevision = {
  id: string;
  revision_number: number;
  change_note: string;
  spec: WorkflowSpec;
  created_at: string;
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
};

export type Workflow = WorkflowSummary & {
  source_conversation_id: string | null;
  updated_at: string;
  current_revision: WorkflowRevision | null;
  recent_runs: WorkflowRunSummary[];
};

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
};

export type WorkflowPatchRequest = {
  name?: string;
  description?: string;
  icon?: string;
  change_note?: string;
  spec_updates?: WorkflowSpecUpdates;
};

export type WorkflowRunRequest = {
  message_override?: string | null;
  vault_file_ids?: string[];
  vault_folder_ids?: string[];
  inline_files?: Array<{ filename: string; content_type: string }>;
  stream?: boolean;
};

// =============================================================================
// API — mirrors agents.ts pattern (raw fetch → typed return)
// =============================================================================

export const workflowsApi = {
  async saveFromConversation(req: SaveFromConversationRequest): Promise<Workflow> {
    return post<Workflow>('/workflows/save-from-conversation', req);
  },

  async list(params?: {
    workspace_id?: string;
    status?: 'active' | 'archived';
    limit?: number;
    offset?: number;
  }): Promise<{ workflows: WorkflowSummary[]; limit: number; offset: number }> {
    return get<{ workflows: WorkflowSummary[]; limit: number; offset: number }>(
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
};
