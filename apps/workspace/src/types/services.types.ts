/**
 * Service Action Type Definitions
 * 
 * Defines all available actions for each backend service.
 * Matches the backend API's action-based service pattern:
 * POST /api/v1/service/{service_name}
 * Body: { action, data, options }
 */

// ============================================================================
// PROJECTS SERVICE ACTIONS
// ============================================================================

export type ProjectsAction =
  // Project CRUD
  | 'list_projects'
  | 'create_project'
  | 'get_project'
  | 'update_project'
  | 'delete_project'
  | 'archive_project'
  | 'restore_project'
  
  // Canvas Operations
  | 'list_project_canvases'
  | 'create_project_canvas'
  | 'get_canvas'
  | 'update_canvas'
  | 'delete_canvas'
  | 'populate_canvas_from_document'
  
  // Canvas Rows (Spreadsheet)
  | 'add_canvas_row'
  | 'update_canvas_row'
  | 'delete_canvas_row'
  | 'reorder_canvas_rows'
  
  // Canvas Cells (Spreadsheet)
  | 'update_canvas_cell'
  | 'bulk_update_cells'
  
  // Canvas Columns
  | 'add_canvas_column'
  | 'update_canvas_column'
  | 'delete_canvas_column'
  | 'reorder_canvas_columns'
  
  // Document Canvas
  | 'update_document_content'
  | 'get_document_content';

// ============================================================================
// AGENTS SERVICE ACTIONS
// ============================================================================

export type AgentsAction =
  // Agent Discovery
  | 'list_agents'
  | 'get_agent'
  | 'get_agent_capabilities'
  | 'search_agents'
  
  // Agent Execution
  | 'execute_agent'
  | 'execute_agent_stream'
  | 'get_execution_status'
  | 'cancel_execution'
  
  // Execution History
  | 'list_executions'
  | 'get_execution_result'
  | 'delete_execution';

// ============================================================================
// HOME SERVICE ACTIONS
// ============================================================================

export type HomeAction =
  // Dashboard
  | 'get_dashboard_summary'
  | 'get_quick_stats'
  
  // Activity
  | 'get_recent_activity'
  | 'get_activity_feed'
  
  // Notifications
  | 'get_notifications'
  | 'mark_notification_read'
  | 'mark_all_notifications_read'
  | 'delete_notification';

// ============================================================================
// WORKSPACE SERVICE ACTIONS
// ============================================================================

export type WorkspaceAction =
  // Workspace Management
  | 'get_workspace_info'
  | 'update_workspace'
  | 'get_workspace_settings'
  | 'update_workspace_settings'
  
  // Member Management
  | 'list_members'
  | 'invite_member'
  | 'remove_member'
  | 'update_member_role'
  | 'get_member_permissions'
  
  // Teams
  | 'list_teams'
  | 'create_team'
  | 'update_team'
  | 'delete_team';

// ============================================================================
// BUILDER SERVICE ACTIONS
// ============================================================================

export type BuilderAction =
  // Template Management
  | 'list_templates'
  | 'get_template'
  | 'create_template'
  | 'update_template'
  | 'delete_template'
  
  // Canvas Builder
  | 'create_canvas_from_template'
  | 'save_canvas_as_template';

// ============================================================================
// WIKI SERVICE ACTIONS
// ============================================================================

export type WikiAction =
  // Wiki Pages
  | 'list_wiki_pages'
  | 'get_wiki_page'
  | 'create_wiki_page'
  | 'update_wiki_page'
  | 'delete_wiki_page'
  
  // Wiki Search
  | 'search_wiki';

// ============================================================================
// INSIGHTS SERVICE ACTIONS
// ============================================================================

export type InsightsAction =
  // Analytics
  | 'get_project_insights'
  | 'get_agent_usage_stats'
  | 'get_performance_metrics'
  
  // Reports
  | 'generate_report'
  | 'list_reports'
  | 'get_report';

// ============================================================================
// SETTINGS SERVICE ACTIONS
// ============================================================================

export type SettingsAction =
  // User Settings
  | 'get_user_settings'
  | 'update_user_settings'
  
  // Preferences
  | 'get_preferences'
  | 'update_preferences'
  
  // Integrations
  | 'list_integrations'
  | 'enable_integration'
  | 'disable_integration';

// ============================================================================
// MULTI-AGENT SERVICE ACTIONS
// ============================================================================

export type MultiAgentAction =
  // Workflow Management
  | 'create_workflow'
  | 'list_workflows'
  | 'get_workflow'
  | 'update_workflow'
  | 'delete_workflow'
  
  // Workflow Execution
  | 'execute_workflow'
  | 'get_workflow_status'
  | 'cancel_workflow'
  
  // Workflow History
  | 'list_workflow_executions'
  | 'get_workflow_execution_result';

// ============================================================================
// ENSEMBLE SERVICE ACTIONS
// ============================================================================

export type EnsembleAction =
  // Ensemble Configuration
  | 'create_ensemble'
  | 'list_ensembles'
  | 'get_ensemble'
  | 'update_ensemble'
  | 'delete_ensemble'
  
  // Ensemble Execution
  | 'execute_ensemble'
  | 'get_ensemble_status'
  | 'get_ensemble_results'
  
  // Consensus
  | 'get_consensus_analysis';

// ============================================================================
// UNION OF ALL SERVICE ACTIONS
// ============================================================================

export type ServiceAction =
  | ProjectsAction
  | AgentsAction
  | HomeAction
  | WorkspaceAction
  | BuilderAction
  | WikiAction
  | InsightsAction
  | SettingsAction
  | MultiAgentAction
  | EnsembleAction;

// ============================================================================
// REQUEST & RESPONSE INTERFACES
// ============================================================================

/**
 * Generic service request structure
 */
export interface ServiceRequest<T = any> {
  action: ServiceAction;
  data?: T;
  options?: ServiceRequestOptions;
}

/**
 * Service request options
 */
export interface ServiceRequestOptions {
  // Pagination
  pagination?: {
    page?: number;
    limit?: number;
    offset?: number;
  };
  
  // Sorting - can be string (unified-service format) or array of objects
  sort?: string | {
    field: string;
    order: 'asc' | 'desc';
  }[];
  
  // Filtering
  filters?: Record<string, any>;
  
  // Relations
  include_relations?: string[] | boolean;
  include_capabilities?: boolean;
  
  // Other options
  stream?: boolean;
  timeout?: number;
  [key: string]: any;
}

/**
 * Generic service response structure
 * Note: Matches both backend response format and unified-service.ts response format
 */
export interface ServiceResponse<T = any> {
  // Backend format uses 'status', unified-service uses 'success'
  status?: 'success' | 'error';
  success?: boolean;
  message?: string;
  data?: T;
  meta?: ServiceResponseMeta;
  
  // Legacy fields from unified-service
  action?: string;
  errors?: Record<string, string[]>;
  metadata?: {
    page?: number;
    limit?: number;
    total?: number;
    has_more?: boolean;
    [key: string]: any;
  };
}

/**
 * Service response metadata
 */
export interface ServiceResponseMeta {
  execution_time?: number;
  request_id?: string;
  
  // Pagination meta
  pagination?: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  };
  
  // Additional metadata
  [key: string]: any;
}

// ============================================================================
// SPECIFIC DATA TYPES
// ============================================================================

/**
 * Project Data Types
 */
export interface Project {
  id: string;
  name: string;
  description?: string;
  team_id?: string;
  owner_id: string;
  status: 'active' | 'archived' | 'completed';
  created_at: string;
  updated_at: string;
  
  // Relations (when included)
  team?: Team;
  owner?: User;
  members?: User[];
  canvases?: Canvas[];
}

export interface Canvas {
  id: string;
  project_id: string;
  name: string;
  type: 'spreadsheet' | 'document';
  template_id?: string;
  created_at: string;
  updated_at: string;
  
  // Spreadsheet Canvas
  columns?: CanvasColumn[];
  rows?: CanvasRow[];
  
  // Document Canvas
  content?: string;
}

export interface CanvasColumn {
  id: string;
  canvas_id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'select' | 'multiselect' | 'checkbox' | 'url' | 'email';
  options?: string[];
  order: number;
  width?: number;
}

export interface CanvasRow {
  id: string;
  canvas_id: string;
  order: number;
  cells: Record<string, any>;
  created_at: string;
  updated_at: string;
}

/**
 * Agent Data Types
 */
export interface Agent {
  id: string;
  name: string;
  display_name: string;
  description: string;
  category: string;
  capabilities: string[];
  input_schema?: any;
  output_schema?: any;
}

export interface AgentExecution {
  id: string;
  agent_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  input: any;
  output?: any;
  error?: string;
  started_at: string;
  completed_at?: string;
  execution_time?: number;
}

/**
 * Workspace Data Types
 */
export interface Team {
  id: string;
  name: string;
  description?: string;
  workspace_id: string;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMember {
  id: string;
  user_id: string;
  workspace_id: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  joined_at: string;
  
  // Relations
  user?: User;
}

/**
 * User Data Type
 */
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role?: string;
  created_at?: string;
}

/**
 * Activity Data Types
 */
export interface Activity {
  id: string;
  type: 'project_created' | 'canvas_updated' | 'agent_executed' | 'member_invited';
  user_id: string;
  resource_id?: string;
  resource_type?: string;
  description: string;
  created_at: string;
  
  // Relations
  user?: User;
}

/**
 * Notification Data Types
 */
export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

/**
 * Dashboard Summary
 */
export interface DashboardSummary {
  total_projects: number;
  active_projects: number;
  total_canvases: number;
  recent_activity_count: number;
  unread_notifications: number;
}

/**
 * Document Data Types
 */
export interface Document {
  id: string;
  name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  project_id?: string;
  canvas_id?: string;
  parsed: boolean;
  created_at: string;
  updated_at: string;
}

export interface DocumentAnnotation {
  id: string;
  document_id: string;
  page_number: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'highlight' | 'note' | 'extraction';
  content?: string;
  metadata?: Record<string, any>;
}

/**
 * Workflow Data Types
 */
export interface Workflow {
  id: string;
  name: string;
  description?: string;
  agents: WorkflowAgent[];
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface WorkflowAgent {
  agent_id: string;
  order: number;
  input_mapping?: Record<string, any>;
  conditions?: any[];
}

export interface WorkflowExecution {
  id: string;
  workflow_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  results: WorkflowAgentResult[];
  started_at: string;
  completed_at?: string;
}

export interface WorkflowAgentResult {
  agent_id: string;
  status: 'completed' | 'failed';
  output?: any;
  error?: string;
  execution_time: number;
}

/**
 * Ensemble Data Types
 */
export interface Ensemble {
  id: string;
  name: string;
  description?: string;
  agents: string[];
  consensus_method: 'majority' | 'weighted' | 'unanimous';
  created_at: string;
  updated_at: string;
}

export interface EnsembleExecution {
  id: string;
  ensemble_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  agent_results: EnsembleAgentResult[];
  consensus_result?: any;
  started_at: string;
  completed_at?: string;
}

export interface EnsembleAgentResult {
  agent_id: string;
  output: any;
  confidence?: number;
  execution_time: number;
}
