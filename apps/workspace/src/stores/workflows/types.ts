/**
 * Cyrenza Prompt-Based Workflow System Types
 * 
 * This is a human-in-the-loop conversational AI work execution system.
 * Unlike traditional visual workflow builders, this system uses natural language
 * prompts and AI-driven execution with human checkpoints.
 */

// =============================================================================
// INDUSTRIES
// =============================================================================

export type WorkflowIndustry =
  | 'business'
  | 'consulting'
  | 'finance'
  | 'insurance'
  | 'residential_re'
  | 'commercial_re'
  | 'legal'
  | 'marketing';

// =============================================================================
// WORKFLOW TEMPLATE (Reusable Work Definition)
// =============================================================================

export type WorkflowTemplateStatus = 'draft' | 'active' | 'archived';

export interface WorkflowTemplate {
  template_id: string;
  workspace_id?: string;
  name: string;
  description?: string;
  industry: WorkflowIndustry;
  /** The core prompt/instructions for this workflow */
  instructions: string;
  /** Reference materials from Vault, Sources, etc. */
  reference_materials: ReferenceMaterial[];
  /** Live data connections */
  data_sources: DataSource[];
  /** Which AI agents to invoke */
  agents: string[];
  /** Expected outputs/artifacts */
  expected_outputs: ExpectedOutput[];
  /** Whether this template is public */
  is_public: boolean;
  status: WorkflowTemplateStatus;
  created_by?: string;
  created_at: string;
  updated_at: string;
  run_count?: number;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// REFERENCE MATERIALS
// =============================================================================

export type MaterialType = 
  | 'vault_document'
  | 'vault_folder'
  | 'source'
  | 'url'
  | 'artifact';

export interface ReferenceMaterial {
  type: MaterialType;
  name: string;
  /** ID reference based on type */
  vault_document_id?: string;
  vault_folder_id?: string;
  source_id?: string;
  url?: string;
  artifact_id?: string;
}

// =============================================================================
// DATA SOURCES
// =============================================================================

export type DataSourceType = 
  | 'integration'
  | 'vault'
  | 'database'
  | 'api';

export interface DataSource {
  type: DataSourceType;
  name?: string;
  /** For integration type */
  integration_type?: string;
  integration_id?: string;
  /** For vault scope */
  vault_scope?: 'all' | 'folder';
  folder_id?: string;
  /** For database */
  connection_id?: string;
  /** For API */
  api_endpoint?: string;
}

// =============================================================================
// EXPECTED OUTPUTS
// =============================================================================

export type ArtifactType = 
  | 'document'
  | 'spreadsheet'
  | 'presentation'
  | 'report'
  | 'analysis'
  | 'code'
  | 'custom';

export interface ExpectedOutput {
  name: string;
  artifact_type: ArtifactType;
  description?: string;
  required: boolean;
}

// =============================================================================
// WORKFLOW RUN (Execution Instance)
// =============================================================================

export type WorkflowRunStatus =
  | 'draft'
  | 'initializing'
  | 'in_progress'
  | 'awaiting_input'
  | 'paused'
  | 'completed'
  | 'cancelled'
  | 'failed'
  | 'running'; // Alias for streaming handler compatibility

// Alias for compatibility with workflowHandler.ts
export type RunStatus = WorkflowRunStatus;

export interface WorkflowRun {
  run_id: string;
  template_id: string;
  workspace_id?: string;
  title: string;
  status: WorkflowRunStatus;
  /** Current phase of execution */
  current_phase?: WorkflowPhase;
  /** All phases for this run */
  phases: WorkflowPhase[];
  /** Conversation messages in this run */
  messages: WorkflowMessage[];
  /** Pending checkpoints */
  pending_checkpoints: Checkpoint[];
  /** Generated artifacts */
  artifacts: WorkflowArtifact[];
  /** Initial context provided at start */
  initial_context?: Record<string, unknown>;
  /** Documents attached to this run */
  documents?: string[];
  /** Error info if failed */
  error?: string;
  started_at: string;
  completed_at?: string;
  created_by?: string;
}

// =============================================================================
// WORKFLOW PHASE
// =============================================================================

export type PhaseStatus =
  | 'pending'
  | 'in_progress'
  | 'awaiting_input'
  | 'needs_revision'
  | 'completed'
  | 'skipped';

export interface WorkflowPhase {
  phase_id: string;
  name: string;
  description?: string;
  status: PhaseStatus;
  order: number;
  /** Outputs produced in this phase */
  outputs?: Record<string, unknown>;
  started_at?: string;
  completed_at?: string;
}

// =============================================================================
// WORKFLOW MESSAGE (Conversation)
// =============================================================================

export type WorkflowMessageRole = 'user' | 'assistant' | 'system';

export interface WorkflowMessage {
  message_id: string;
  run_id: string;
  role: WorkflowMessageRole;
  content: string;
  /** UI components to render */
  components?: MessageComponent[];
  /** Attached checkpoint (if any) */
  checkpoint?: Checkpoint;
  /** Phase outputs generated */
  phase_outputs?: Record<string, unknown>;
  /** Artifacts referenced or created */
  artifacts?: WorkflowArtifact[];
  created_at: string;
  /** Agent that responded */
  agent_id?: string;
  agent_name?: string;
}

export interface MessageComponent {
  type: string;
  data: Record<string, unknown>;
}

// =============================================================================
// CHECKPOINT (Human Decision Point)
// =============================================================================

export type CheckpointType =
  | 'approval'
  | 'decision'
  | 'validation'
  | 'input'
  | 'review';

export type CheckpointStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'revised'
  | 'skipped'
  | 'expired';

export interface Checkpoint {
  checkpoint_id: string;
  run_id: string;
  type: CheckpointType;
  status: CheckpointStatus;
  title: string;
  description?: string;
  /** Options for decision checkpoints */
  options?: CheckpointOption[];
  /** Required input schema for input checkpoints */
  input_schema?: Record<string, unknown>;
  /** User's response */
  response?: CheckpointResponse;
  created_at: string;
  responded_at?: string;
  expires_at?: string;
}

export interface CheckpointOption {
  option_id: string;
  label: string;
  description?: string;
  is_recommended?: boolean;
}

export interface CheckpointResponse {
  decision: 'approve' | 'reject' | 'select' | 'provide' | 'revise' | 'skip';
  selected_option_id?: string;
  provided_value?: unknown;
  feedback?: string;
}

// =============================================================================
// WORKFLOW ARTIFACT
// =============================================================================

export interface WorkflowArtifact {
  artifact_id: string;
  run_id: string;
  type: ArtifactType;
  name: string;
  content?: string;
  format?: string;
  /** Source provenance */
  sources?: string[];
  created_at: string;
}

// =============================================================================
// STREAMING STATE (For real-time updates)
// =============================================================================

export interface WorkflowStreamingState {
  isStreaming: boolean;
  currentRunId: string | null;
  streamedContent: string;
  thinking: string | null;
  /** Current agent handling the response */
  currentAgent?: {
    agent_id: string;
    agent_name: string;
  };
  /** Artifact being streamed */
  streamingArtifact?: {
    artifact_id: string;
    type: ArtifactType;
    title: string;
    content: string;
  };
}

// =============================================================================
// API REQUESTS
// =============================================================================

export interface CreateTemplateRequest {
  name: string;
  description?: string;
  industry: WorkflowIndustry;
  instructions: string;
  reference_materials?: ReferenceMaterial[];
  data_sources?: DataSource[];
  agents?: string[];
  expected_outputs?: ExpectedOutput[];
  is_public?: boolean;
  metadata?: Record<string, unknown>;
}

export interface UpdateTemplateRequest {
  name?: string;
  description?: string;
  industry?: WorkflowIndustry;
  instructions?: string;
  reference_materials?: ReferenceMaterial[];
  data_sources?: DataSource[];
  agents?: string[];
  expected_outputs?: ExpectedOutput[];
  is_public?: boolean;
  metadata?: Record<string, unknown>;
}

export interface StartRunRequest {
  template_id: string;
  title?: string;
  initial_context?: Record<string, unknown>;
  documents?: string[];
  parameters?: Record<string, unknown>;
}

export interface SendWorkflowMessageRequest {
  message: string;
  attachments?: string[];
}

export interface RespondToCheckpointRequest {
  decision: 'approve' | 'reject' | 'select' | 'provide' | 'revise' | 'skip';
  selected_option_id?: string;
  provided_value?: unknown;
  feedback?: string;
}

// =============================================================================
// API RESPONSES
// =============================================================================

export interface WorkflowMessageResponse {
  run_id: string;
  text: string;
  components?: MessageComponent[];
  checkpoint?: Checkpoint;
  new_phase?: WorkflowPhase;
  phase_outputs?: Record<string, unknown>;
  artifacts?: WorkflowArtifact[];
  awaiting_checkpoint: boolean;
  completed: boolean;
}

// =============================================================================
// WORKFLOWS STORE
// =============================================================================

export interface WorkflowsState {
  // Templates (reusable workflow definitions)
  templates: Map<string, WorkflowTemplate>;
  
  // Runs (execution instances)
  runs: Map<string, WorkflowRun>;
  
  // Messages by run
  messagesByRun: Map<string, WorkflowMessage[]>;
  
  // Active runs (currently in progress)
  activeRuns: Set<string>;
  
  // Pending checkpoints across all runs
  pendingCheckpoints: Map<string, Checkpoint>;
  
  // Editor state
  currentTemplateId: string | null;
  currentRunId: string | null;
  
  // Streaming state for active run
  streaming: WorkflowStreamingState;
  
  // Loading states
  isLoading: boolean;
  isSaving: boolean;
  isRunning: boolean;
  isSendingMessage: boolean;
  error: string | null;
}

export interface WorkflowsActions {
  // Template actions
  fetchTemplates: (industry?: WorkflowIndustry) => Promise<void>;
  fetchTemplate: (templateId: string) => Promise<WorkflowTemplate>;
  createTemplate: (request: CreateTemplateRequest) => Promise<WorkflowTemplate>;
  updateTemplate: (templateId: string, request: UpdateTemplateRequest) => Promise<void>;
  deleteTemplate: (templateId: string) => Promise<void>;
  publishTemplate: (templateId: string) => Promise<void>;
  
  // Run actions
  startRun: (request: StartRunRequest) => Promise<WorkflowRun>;
  /** Start a workflow run and navigate to Session */
  startWorkflowAndNavigate: (templateId: string, title?: string) => Promise<WorkflowRun>;
  fetchRuns: (templateId?: string) => Promise<void>;
  fetchRun: (runId: string) => Promise<WorkflowRun>;
  pauseRun: (runId: string) => Promise<void>;
  resumeRun: (runId: string) => Promise<void>;
  cancelRun: (runId: string) => Promise<void>;
  /** Clear current workflow run context */
  clearCurrentRun: () => void;
  
  // Message actions (conversational)
  sendMessage: (runId: string, request: SendWorkflowMessageRequest) => Promise<void>;
  
  // Checkpoint actions
  fetchPendingCheckpoints: () => Promise<void>;
  respondToCheckpoint: (runId: string, checkpointId: string, request: RespondToCheckpointRequest) => Promise<void>;
  
  // Editor actions
  selectTemplate: (templateId: string | null) => void;
  selectRun: (runId: string | null) => void;
  
  // Streaming actions
  appendStreamChunk: (chunk: string) => void;
  setThinking: (thinking: string | null) => void;
  setStreamingAgent: (agent: { agent_id: string; agent_name: string } | undefined) => void;
  startArtifactStream: (artifact: { artifact_id: string; type: ArtifactType; title: string }) => void;
  appendArtifactToken: (token: string) => void;
  finalizeArtifact: () => void;
  startStream: (runId: string) => void;
  finalizeStream: () => void;
  
  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type WorkflowsStore = WorkflowsState & WorkflowsActions;

// =============================================================================
// LEGACY TYPES (For backwards compatibility during migration)
// =============================================================================

/** @deprecated Use WorkflowTemplate instead */
export type Workflow = WorkflowTemplate;

/** @deprecated Use WorkflowTemplateStatus instead */
export type WorkflowStatus = WorkflowTemplateStatus;

/** @deprecated Use CreateTemplateRequest instead */
export interface CreateWorkflowRequest {
  name: string;
  description?: string;
  industry?: WorkflowIndustry;
  instructions?: string;
}

/** @deprecated Use UpdateTemplateRequest instead */
export interface UpdateWorkflowRequest {
  name?: string;
  description?: string;
  status?: WorkflowTemplateStatus;
}

/** @deprecated Use StartRunRequest instead */
export interface RunWorkflowRequest {
  input?: Record<string, unknown>;
}
