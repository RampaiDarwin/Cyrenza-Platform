/**
 * Cyrenza API Types
 * 
 * Shared types for API requests and responses.
 * These types match the backend API contract.
 */

// =============================================================================
// COMMON
// =============================================================================

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// =============================================================================
// AUTH
// =============================================================================

export interface LoginRequest {
  email: string;
  password: string;
  remember_me?: boolean;
}

export interface LoginResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  company?: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  user_id: string;
}

export interface RefreshRequest {
  refresh_token: string;
}

export interface RefreshResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  avatar_url?: string;
  role: 'admin' | 'member' | 'viewer';
  tenant_id: string;
  workspaces: string[];
  created_at: string;
  updated_at: string;
}

export interface UserResponse {
  user: User;
}

// =============================================================================
// CHAT
// =============================================================================

/**
 * Chat message in OpenAI-compatible format
 */
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  /** Simple message format (legacy) */
  message?: string;
  /** OpenAI-compatible messages array */
  messages?: ChatMessage[];
  /** Model/agent to use */
  model?: string;
  /** Conversation ID for title tracking (required for existing conversations) */
  conversation_id?: string;
  /** Agent ID (legacy) */
  agent_id?: string;
  attachments?: string[];
  context?: Record<string, unknown>;
  stream?: boolean;
}

export interface ChatResponse {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  agent_id?: string;
  agent_name?: string;
  created_at: string;
  metadata?: Record<string, unknown>;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  agent_id?: string;
  agent_name?: string;
  attachments?: string[];
  created_at: string;
  metadata?: Record<string, unknown>;
}

export interface Conversation {
  id: string;
  title: string;
  agent_id?: string;
  message_count: number;
  last_message?: string;
  created_at: string;
  updated_at: string;
}

export interface ConversationResponse {
  conversation: Conversation;
  messages: Message[];
}

/**
 * Response from PATCH /v1/conversations/{id}
 */
export interface UpdateConversationResponse {
  conversation_id: string;
  title: string;
  previous_title: string;
}

export type ConversationListResponse = PaginatedResponse<Conversation>;

// =============================================================================
// AGENTS
// =============================================================================

export interface Agent {
  id: string;
  name: string;
  description: string;
  industry: string;
  category: string;
  avatar_url?: string;
  capabilities: string[];
  input_schema?: Record<string, unknown>;
  output_types: string[];
  status: 'available' | 'busy' | 'offline';
  created_at: string;
}

export type AgentListResponse = PaginatedResponse<Agent>;

export interface AgentExecuteRequest {
  prompt?: string;
  /** Backend field name (alias for prompt) — populated automatically by agentsApi. */
  task?: string;
  attachments?: string[];
  context?: Record<string, unknown>;
  output_format?: string;
  stream?: boolean;
}

export interface AgentExecuteResponse {
  execution_id: string;
  agent_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: string;
  artifacts?: Artifact[];
  created_at: string;
}

export interface Industry {
  id: string;
  name: string;
  description: string;
  agent_count: number;
  icon?: string;
}

export type IndustryListResponse = PaginatedResponse<Industry>;

// =============================================================================
// VAULT
// =============================================================================

export interface VaultFile {
  id: string;
  name: string;
  mime_type: string;
  size: number;
  folder_id?: string;
  url?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export type FileListResponse = PaginatedResponse<VaultFile>;

export interface UploadResponse {
  file_id: string;
  filename: string;
  content_type?: string;
  size_bytes?: number;
  folder_id?: string;
  status: string;
  has_content?: boolean;
  download_url?: string;
  uploaded_at?: string;
  uploaded_by?: string;
  message?: string;
  job_id?: string | null;
  extracted?: boolean;
  indexed?: boolean;
  chunk_count?: number;
}

export interface Folder {
  folder_id: string;
  name: string;
  path?: string;
  parent_id?: string | null;
  description?: string;
  file_count: number;
  subfolder_count?: number;
  created_at: string;
  updated_at: string;
  created_by?: string;
  metadata?: Record<string, unknown>;
}

export interface FolderListResponse {
  folders: Folder[];
  total: number;
}

export interface FolderCreateRequest {
  name: string;
  parent_id?: string;
}

export interface FolderResponse {
  folder_id: string;
  name: string;
  path: string;
  parent_id: string | null;
  description: string | null;
  file_count: number;
  subfolder_count: number;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface ReviewStartRequest {
  file_ids: string[];
  agent_id?: string;
  prompt?: string;
}

export interface Review {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  file_ids: string[];
  agent_id?: string;
  result?: string;
  citations?: Citation[];
  created_at: string;
  completed_at?: string;
}

export interface ReviewResponse {
  review: Review;
}

export type ReviewListResponse = PaginatedResponse<Review>;

export interface Citation {
  id: string;
  text: string;
  file_id: string;
  page?: number;
  bbox?: { x1: number; y1: number; x2: number; y2: number };
  confidence: number;
}

// =============================================================================
// SOURCES
// =============================================================================

export interface Source {
  source_id: string;
  name: string;
  source_type: string;
  status: string;
  last_sync?: string | null;
  document_count?: number;
  enabled?: boolean;
  config?: Record<string, unknown>;
  created_at?: string;
  metadata?: Record<string, unknown>;
}

export type SourceListResponse = PaginatedResponse<Source>;

export interface SourceCreateRequest {
  name: string;
  source_type: string;
  config: Record<string, unknown>;
  enabled?: boolean;
}

// =============================================================================
// CONNECTIONS
// =============================================================================

export interface Connection {
  id: string;
  name: string;
  provider: string;
  category: 'google' | 'microsoft' | 'productivity' | 'crm' | 'automation' | 'other';
  status: 'connected' | 'disconnected' | 'error';
  account_email?: string;
  last_synced?: string;
  scopes?: string[];
  created_at: string;
}

export type ConnectionListResponse = PaginatedResponse<Connection>;

export interface ConnectionAuthUrl {
  auth_url: string;
  state: string;
}

// =============================================================================
// KNOWLEDGE
// =============================================================================

export interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  author_id: string;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
}

export type KnowledgeListResponse = PaginatedResponse<KnowledgeArticle>;

export interface KnowledgeCreateRequest {
  title: string;
  content: string;
  category: string;
  tags?: string[];
}

// =============================================================================
// ARTIFACTS
// =============================================================================

export interface Artifact {
  id: string;
  title: string;
  type: 'report' | 'summary' | 'recommendation' | 'insight' | 'document';
  content: string;
  format: 'markdown' | 'html' | 'pdf' | 'json' | 'docx' | 'xlsx' | 'csv';
  agent_id?: string;
  conversation_id?: string;
  source_ids?: string[];
  metadata?: Record<string, unknown>;
  created_at: string;
  size_bytes?: number;
}

export type ArtifactListResponse = PaginatedResponse<Artifact>;

// =============================================================================
// WORKFLOWS
// =============================================================================

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  status: 'draft' | 'published' | 'paused' | 'archived';
  version: number;
  steps: WorkflowStep[];
  trigger?: WorkflowTrigger;
  created_at: string;
  updated_at: string;
}

export interface WorkflowStep {
  id: string;
  type: 'agent' | 'action' | 'condition' | 'loop' | 'parallel';
  name: string;
  config: Record<string, unknown>;
  next_steps?: string[];
}

export interface WorkflowTrigger {
  type: 'manual' | 'schedule' | 'webhook' | 'event';
  config: Record<string, unknown>;
}

export type WorkflowListResponse = PaginatedResponse<Workflow>;

export interface WorkflowCreateRequest {
  name: string;
  description?: string;
  steps: WorkflowStep[];
  trigger?: WorkflowTrigger;
}

export interface WorkflowUpdateRequest {
  name?: string;
  description?: string;
  steps?: WorkflowStep[];
  trigger?: WorkflowTrigger;
}

export interface WorkflowInstance {
  id: string;
  workflow_id: string;
  workflow_version: number;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  current_step_id?: string;
  step_results: Record<string, unknown>;
  error?: string;
  started_at: string;
  completed_at?: string;
}

export type WorkflowInstanceListResponse = PaginatedResponse<WorkflowInstance>;

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  steps: WorkflowStep[];
  preview_image?: string;
}

export type WorkflowTemplateListResponse = PaginatedResponse<WorkflowTemplate>;

export interface WorkflowVersion {
  version: number;
  steps: WorkflowStep[];
  trigger?: WorkflowTrigger;
  created_at: string;
  created_by: string;
}

export type WorkflowVersionListResponse = PaginatedResponse<WorkflowVersion>;

export interface ValidateWorkflowRequest {
  steps: WorkflowStep[];
  trigger?: WorkflowTrigger;
}

export interface ValidateWorkflowResponse {
  valid: boolean;
  errors?: { step_id: string; message: string }[];
  warnings?: { step_id: string; message: string }[];
}

export interface ExecuteWorkflowRequest {
  inputs?: Record<string, unknown>;
}

export interface ExecuteWorkflowResponse {
  instance: WorkflowInstance;
}

// =============================================================================
// BILLING
// =============================================================================

export interface Plan {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  features: string[];
  limits: {
    ai_tasks: number | null;
    storage_gb: number | null;
    team_members: number | null;
  };
}

export interface PricingTier {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  features: string[];
  limits: {
    runs_per_month: number | null;
    storage_gb: number | null;
    team_members: number | null;
    workspaces: number | null;
  };
  is_popular?: boolean;
  is_enterprise?: boolean;
}

export interface Subscription {
  id: string;
  plan_id: string;
  plan: Plan;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing' | 'incomplete';
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  trial_end?: string;
}

export interface CreateSubscriptionRequest {
  plan_id: string;
  interval: 'monthly' | 'yearly';
  payment_method_id?: string;
  coupon_code?: string;
}

export interface UsageSummary {
  period_start: string;
  period_end: string;
  runs_used: number;
  runs_limit: number | null;
  storage_used_bytes: number;
  storage_limit_bytes: number | null;
  team_members: number;
  team_members_limit: number | null;
  workspaces_used: number;
  workspaces_limit: number | null;
  cost_to_date: number;
  projected_cost: number;
}

export interface UsageHistoryItem {
  period_start: string;
  period_end: string;
  runs_used: number;
  storage_used_bytes: number;
  total_cost: number;
}

export interface Usage {
  ai_tasks_used: number;
  ai_tasks_limit: number | null;
  storage_used_bytes: number;
  storage_limit_bytes: number | null;
  team_members: number;
  team_members_limit: number | null;
}

export interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed' | 'draft';
  invoice_date: string;
  due_date?: string;
  pdf_url?: string;
  line_items?: InvoiceLineItem[];
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
}

export interface InvoicePreview {
  amount: number;
  currency: string;
  period_start: string;
  period_end: string;
  line_items: InvoiceLineItem[];
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank';
  brand?: string;
  last4: string;
  exp_month?: number;
  exp_year?: number;
  is_default: boolean;
}

export interface BillingData {
  subscription: Subscription | null;
  usage: Usage;
  invoices: Invoice[];
  payment_methods: PaymentMethod[];
}

export interface RecordRunRequest {
  run_id: string;
  workspace_id: string;
  agent_id: string;
  tokens_used: number;
  duration_ms: number;
  status: 'success' | 'failed' | 'cancelled';
}
// =============================================================================
// WORKSPACE TEMPLATES
// =============================================================================

export interface WorkspaceTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  icon?: string;
  preview_image?: string;
  settings?: Record<string, unknown>;
  created_at: string;
}

export interface WorkspaceTemplateCategory {
  id: string;
  name: string;
  description?: string;
  template_count: number;
}

// =============================================================================
// TRIGGERS
// =============================================================================

export interface Trigger {
  id: string;
  name: string;
  type: 'webhook' | 'schedule' | 'event';
  status: 'active' | 'paused' | 'error';
  workflow_id?: string;
  config: TriggerConfig;
  last_triggered_at?: string;
  trigger_count: number;
  created_at: string;
  updated_at: string;
}

export interface TriggerConfig {
  // Webhook
  webhook_url?: string;
  webhook_secret?: string;
  // Schedule
  cron?: string;
  timezone?: string;
  // Event
  event_type?: string;
  filters?: Record<string, unknown>;
}

export interface TriggerLog {
  id: string;
  trigger_id: string;
  status: 'success' | 'failed' | 'skipped';
  payload?: Record<string, unknown>;
  response?: Record<string, unknown>;
  error?: string;
  duration_ms: number;
  created_at: string;
}

// =============================================================================
// ASYNC JOBS (AGENTS)
// =============================================================================

export interface AsyncJob {
  id: string;
  agent_id: string;
  agent_name: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress?: number;
  result?: Record<string, unknown>;
  error?: string;
  created_at: string;
  started_at?: string;
  completed_at?: string;
}

// =============================================================================
// VAULT PROCESSING
// =============================================================================

export interface FileProcessingStatus {
  file_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress?: number;
  error?: string;
  extracted_text?: boolean;
  page_count?: number;
  processed_at?: string;
}

// =============================================================================
// KNOWLEDGE/ENCYCLOPEDIA
// =============================================================================

export interface KnowledgeEntry {
  id: string;
  title: string;
  content: string;
  summary?: string;
  category?: string;
  tags: string[];
  source_ids?: string[];
  status: 'draft' | 'published' | 'archived';
  author_id: string;
  author_name?: string;
  created_at: string;
  updated_at: string;
  published_at?: string;
}

export interface KnowledgePattern {
  id: string;
  name: string;
  description?: string;
  type: string;
  confidence: number;
  source_count: number;
  examples?: string[];
  created_at: string;
  updated_at: string;
}

export interface KnowledgeStats {
  total_entries: number;
  total_patterns: number;
  entries_by_category: Record<string, number>;
  patterns_by_type: Record<string, number>;
  last_extraction_at?: string;
}

export interface KnowledgeSearchResult {
  id: string;
  title: string;
  snippet: string;
  score: number;
  type: 'entry' | 'pattern';
  category?: string;
}

// =============================================================================
// VAULT SEARCH
// =============================================================================

export interface VaultSearchRequest {
  query: string;
  folder_id?: string;
  file_types?: string[];
  date_range?: { start: string; end: string };
  limit?: number;
}

export interface VaultSearchResult {
  file_id: string;
  file_name: string;
  snippet: string;
  score: number;
  page?: number;
  highlights?: string[];
}

// =============================================================================
// BILLING SEATS & VERTICALS
// =============================================================================

export interface UpdateSeatsRequest {
  seat_count: number;
}

export interface UpdateVerticalsRequest {
  verticals: string[];
  action: 'add' | 'remove';
}