/**
 * Cyrenza Workflows Store Types
 */

// =============================================================================
// WORKFLOW
// =============================================================================

export type WorkflowStatus = 'draft' | 'published' | 'active' | 'paused' | 'archived';

export interface Workflow {
  workflow_id: string;
  workspace_id?: string;
  name: string;
  description?: string;
  status: WorkflowStatus;
  trigger?: WorkflowTrigger;
  steps: WorkflowStep[];
  created_by?: string;
  created_at: string;
  updated_at: string;
  last_run_at?: string;
  run_count?: number;
  metadata?: WorkflowMetadata;
}

export interface WorkflowMetadata {
  tags?: string[];
  category?: string;
  estimated_duration_ms?: number;
  success_rate?: number;
}

// =============================================================================
// WORKFLOW TRIGGER
// =============================================================================

export type TriggerType =
  | 'manual'
  | 'schedule'
  | 'webhook'
  | 'event'
  | 'file_upload'
  | 'conversation';

export interface WorkflowTrigger {
  type: TriggerType;
  config?: TriggerConfig;
}

export interface TriggerConfig {
  // Schedule
  cron?: string;
  timezone?: string;

  // Webhook
  webhook_url?: string;
  webhook_secret?: string;

  // Event
  event_type?: string;
  event_filter?: Record<string, unknown>;

  // File upload
  folder_id?: string;
  file_types?: string[];
}

// =============================================================================
// WORKFLOW STEP
// =============================================================================

export type StepType = 'agent' | 'action' | 'condition' | 'transform' | 'notify' | 'wait' | 'loop' | 'parallel';

export interface WorkflowStep {
  step_id: string;
  id?: string; // Alias for API compatibility
  name: string;
  type: StepType;
  config: StepConfig;
  position?: { x: number; y: number };
  connections?: StepConnection[];
}

export interface StepConfig {
  // Agent step
  agent_id?: string;
  input_mapping?: Record<string, string>;
  output_variable?: string;

  // Condition step
  condition?: string;
  true_step_id?: string;
  false_step_id?: string;

  // Transform step
  transform_expression?: string;

  // Notify step
  channel?: 'email' | 'slack' | 'webhook';
  recipients?: string[];
  template?: string;

  // Wait step
  duration_ms?: number;
  wait_for_event?: string;

  // Loop step
  items_expression?: string;
  max_iterations?: number;
}

export interface StepConnection {
  target_step_id: string;
  condition?: string;
}

// =============================================================================
// WORKFLOW RUN
// =============================================================================

export type RunStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';

export interface WorkflowRun {
  run_id: string;
  workflow_id: string;
  status: RunStatus;
  trigger_type?: TriggerType;
  trigger_data?: Record<string, unknown>;
  steps_completed?: number;
  steps_total?: number;
  current_step_id?: string;
  started_at: string;
  completed_at?: string;
  duration_ms?: number;
  error?: string;
  output?: Record<string, unknown>;
}

export interface StepRun {
  step_run_id: string;
  run_id: string;
  step_id: string;
  status: RunStatus;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  error?: string;
  started_at: string;
  completed_at?: string;
  duration_ms?: number;
}

// =============================================================================
// WORKFLOW REQUESTS
// =============================================================================

export interface CreateWorkflowRequest {
  name: string;
  description?: string;
  trigger?: WorkflowTrigger;
  steps: WorkflowStep[];
}

export interface UpdateWorkflowRequest {
  name?: string;
  description?: string;
  trigger?: WorkflowTrigger;
  steps?: WorkflowStep[];
  status?: WorkflowStatus;
}

export interface RunWorkflowRequest {
  input?: Record<string, unknown>;
}

// =============================================================================
// WORKFLOWS STORE
// =============================================================================

export interface WorkflowsState {
  // Workflows
  workflows: Map<string, Workflow>;

  // Runs
  runs: Map<string, WorkflowRun[]>;
  activeRuns: Map<string, WorkflowRun>;

  // Editor
  currentWorkflowId: string | null;
  currentRunId: string | null;

  // Loading
  isLoading: boolean;
  isSaving: boolean;
  isRunning: boolean;
  error: string | null;
}

export interface WorkflowsActions {
  // Workflow actions
  fetchWorkflows: () => Promise<void>;
  fetchWorkflow: (workflowId: string) => Promise<Workflow>;
  createWorkflow: (request: CreateWorkflowRequest) => Promise<Workflow>;
  updateWorkflow: (workflowId: string, request: UpdateWorkflowRequest) => Promise<void>;
  deleteWorkflow: (workflowId: string) => Promise<void>;
  duplicateWorkflow: (workflowId: string) => Promise<Workflow>;

  // Run actions
  runWorkflow: (workflowId: string, request?: RunWorkflowRequest) => Promise<WorkflowRun>;
  cancelRun: (runId: string) => Promise<void>;
  fetchRuns: (workflowId: string) => Promise<void>;
  fetchRun: (runId: string) => Promise<WorkflowRun>;

  // Editor actions
  selectWorkflow: (workflowId: string | null) => void;
  selectRun: (runId: string | null) => void;

  // Status actions
  activateWorkflow: (workflowId: string) => Promise<void>;
  pauseWorkflow: (workflowId: string) => Promise<void>;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type WorkflowsStore = WorkflowsState & WorkflowsActions;
