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
  /** v4: user_id and tenant_id are top-level (no nested user object) */
  user_id: string;
  tenant_id: string;
  /** @deprecated v3 compat — v4 returns flat fields instead */
  user?: User;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  /** v4 field name for company */
  tenant_name?: string;
  /** v4: selected industry verticals at signup */
  industries?: string[];
  /** @deprecated v3 compat */
  company?: string;
}

/** v4 signup returns the same token response as login */
export interface RegisterResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  user_id: string;
  tenant_id: string;
}

export interface RefreshRequest {
  refresh_token: string;
}

export interface RefreshResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  /** v4 includes these in refresh response */
  user_id?: string;
  tenant_id?: string;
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
  /** The user message */
  message: string;
  /** Required in v4 — workspace scope */
  workspace_id: string;
  /** Agent to route the message to */
  agent_id?: string;
  /** Conversation ID for continuing a conversation */
  conversation_id?: string;
  /** Optional model override */
  model?: string;
  /** Enable SSE streaming (default true) */
  stream?: boolean;
  /** Vault file IDs to include as context */
  vault_file_ids?: string[];
  /** Vault folder IDs to include as context */
  vault_folder_ids?: string[];
  /** Enable extended thinking (null = agent default, true/false = override) */
  thinking?: boolean;
  /** Max thinking tokens (default 10000, max 50000) */
  thinking_budget?: number;
  /**
   * Plan-mode opt-out for this turn (May 2026). When `true`, the backend
   * bypasses plan-mode entirely. The user-level default
   * (`skip_planning_default`) is read by the backend from
   * `auth.preferences.skip_planning_default`; the FE only sets this flag
   * when the user explicitly skips for this single turn (e.g., from a
   * plan-card "Skip plan" button).
   */
  skip_planning?: boolean;
  /**
   * v4 May 2026 — when `false`, the backend suppresses thinking blocks in
   * the SSE stream entirely. Default stays `true` for now; flip to `false`
   * once the FE's "Cy Agent is thinking…" presence indicator is everywhere.
   */
  show_thinking?: boolean;
  /** Extra context for the agent */
  context?: Record<string, unknown>;
  // ===========================================================================
  // v4 April 2026 — Approval gate resume protocol
  // When resuming a paused workflow, send ONLY these three fields alongside
  // the normal workspace_id / conversation_id scope. `message` should be an
  // empty string — the feedback (if any) travels via `approval_feedback`.
  // ===========================================================================
  /** ID of the paused execution to resume */
  execution_id?: string;
  /** Decision on the pending approval gate */
  approval_decision?: 'approve' | 'reject' | 'feedback';
  /** Required when approval_decision === 'feedback' */
  approval_feedback?: string;
  // ===========================================================================
  // Phase H (2026-05) — matter anchoring + audience.
  // ===========================================================================
  /** Anchor this chat to a matter. Both must be set together.
   *  Acceptable values: matter | deal | property | claim | engagement | campaign | project. */
  entity_type?: string;
  entity_id?: string;
  /** Render the response for this audience.
   *  Canonical: partner | associate | client | regulator | self. */
  preferred_audience?: string;
  // 2026-05-11 — `requested_audience_variants` removed
  // (CLAUDE.md principle #1: dormant feature).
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
  /** v4 uses message_id — normalized to id by chat.ts */
  message_id?: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  agent_id?: string;
  agent_name?: string;
  /** Model that produced this response */
  model?: string;
  /** v4: structured tool call records */
  tool_calls?: MessageToolCall[];
  /** User message attachments (from conversation detail API) */
  attachments?: MessageAttachments | null;
  /** Persisted thinking text (null if thinking was off or role is user) */
  thinking_content?: string | null;
  /** Token count for thinking phase (0 if no thinking occurred) */
  thinking_tokens?: number;
  created_at: string;
  metadata?: Record<string, unknown>;
}

/** Tool call persisted on a message (from conversation detail API) */
export interface MessageToolCall {
  tool_use_id: string;
  tool_name: string;
  input?: Record<string, unknown>;
  output?: string;
  is_error?: boolean;
  execution_time_ms?: number;
}

/** Attachments on user messages (from conversation detail API) */
export interface MessageAttachments {
  vault_file_ids?: string[];
  vault_folder_ids?: string[];
  inline_files?: { filename: string; content_type: string; size_bytes: number }[];
}

/**
 * Valid audience values for a synthesized artifact.
 * v4 April 2026 — Phase 1 + Phase 7 Stage 7.
 */
export type ArtifactAudience =
  | 'executive'
  | 'board'
  | 'client'
  | 'internal_peer'
  | 'regulator';

/**
 * v4 late-April 2026 (Tranche 12) — reviewer outcome for an artifact.
 *
 * - `passed`  — happy path, artifact cleared the review gate
 * - `reviewed` — Phase 3 (2026-06-10) wire alias for `passed`
 * - `failed`  — blocking / major issues, one retry exhausted → red banner
 * - `not_reviewed` — reviewer failed open (outage, parse error, missing YAML,
 *   contradictory verdicts). Show a muted info strip, NOT the red banner.
 *   `review_issues` is empty on this path.
 */
export type ArtifactReviewStatus = 'passed' | 'reviewed' | 'failed' | 'not_reviewed';

export type ArtifactReviewIssueSeverity = 'blocking' | 'major' | 'minor';

export interface ArtifactReviewIssue {
  code: string;
  severity: ArtifactReviewIssueSeverity;
  message: string;
  section?: string;
}

/**
 * v4 late-April 2026 (Tranche 12) — format advisor output.
 * Emitted on the `create_artifact` tool result when the engine detects the
 * chosen format doesn't fit the content (e.g. 24-row table rendered as DOCX).
 * The FE renders a one-click "Re-render as {to}" banner.
 */
export interface ArtifactFormatSuggestion {
  from: string;
  to: string;
  reason: string;
}

/**
 * Synthesis metadata returned by the backend's create_artifact tool when the
 * synthesis engine produced the document. Absent on the rare legacy path.
 */
export interface ArtifactSynthesis {
  used: boolean;
  artifact_type?: string;
  audience?: ArtifactAudience;
  model?: string;
  /** Alias for `model` — surfaced on `ArtifactRow` as `synthesis_model`. */
  synthesis_model?: string;
  /** 0..1 — overall synthesis quality score from the backend judges */
  quality_score?: number;
  word_count?: number;
  retried?: boolean;
  /** v4 April 2026 — token accounting from the synthesis pass */
  synthesis_input_tokens?: number;
  synthesis_output_tokens?: number;
  // --- v4 late-April 2026 (Tranche 12) ---
  /** Reviewer outcome — controls which banner the artifact card renders. */
  review_status?: ArtifactReviewStatus;
  /** Concrete issues raised by the reviewer when `review_status='failed'`. */
  review_issues?: ArtifactReviewIssue[];
  /** Which industry-specialised reviewer ran (e.g. `system-reviewer-finance`). */
  reviewed_by_agent?: string;
  /**
   * Phase 3 (2026-06-10) — gate caveats from the review pass. Honest,
   * user-facing notes ("two rent-roll rows could not be reconciled…")
   * surfaced in the card's collapsible "Quality notes" list.
   */
  quality_notes?: string[];
  /**
   * How many synthesis retries the artifact went through before passing
   * review (or shipping). 0 = clean first pass; ≥1 = surfaced as a small
   * "× N retries" badge in the artifact-card details flyout. v4 May 2026.
   */
  retry_count?: number;
  /** Present when the format advisor thinks the content would fit a different format better. */
  format_suggestion?: ArtifactFormatSuggestion;
  /** Artifact version number — "View changes" link surfaces when > 1. */
  version?: number;
  // --- Cap 2 (Measurable Excellence) — 2026-04-20 ---
  /** 0..10 — how committed the model is to its conclusions (vs hedging). */
  conviction_score?: number;
  /** 0..10 — how concrete and action-specific the output is. */
  specificity_score?: number;
  /** Free-text rationale from the judge for the conviction score. */
  conviction_rationale?: string;
  /** Free-text rationale from the judge for the specificity score. */
  specificity_rationale?: string;
}

/**
 * v4 late-April 2026 (Tranche 12) — per-revision diff row returned by
 * `GET /v1/artifacts/{artifact_id}/revisions-diff`. Ordered oldest-to-newest.
 */
export interface ArtifactRevisionDiff {
  size_bytes_delta: number;
  quality_score_delta: number;
  review_status_transition?: string;
  review_issue_count_delta: number;
  title_changed: boolean;
}

/** Artifact from conversation detail API */
export interface ConversationArtifact {
  artifact_id: string;
  message_id: string | null;
  title: string;
  format: string;
  size_bytes: number;
  download_url: string | null;
  created_at: string;
  /** v4 April 2026 — synthesis metadata from the create_artifact tool result */
  synthesis?: ArtifactSynthesis;
}

export interface Conversation {
  id: string;
  title: string;
  agent_id?: string;
  model?: string;
  message_count: number;
  last_message?: string;
  created_at: string;
  updated_at: string;
  // ===========================================================================
  // Phase H (2026-05) — matter anchoring. Populated by GET /v1/conversations/{id}
  // when the conversation has a `MatterConversationLinkRow`. All three null
  // for unanchored / pre-Phase-H conversations.
  // ===========================================================================
  matter_id?: string | null;
  matter_entity_type?: string | null;
  matter_entity_id?: string | null;
}

export interface ConversationResponse {
  conversation: Conversation;
  messages: Message[];
  artifacts: ConversationArtifact[];
  /** Total messages in the conversation (for pagination) */
  total_messages: number;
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
  /** v4: tools available to the agent */
  tools?: string[];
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

/**
 * v4 (April 2026) indexing states. Backend emits `indexing_status` on every
 * file list/detail response; `is_indexed` is the legacy boolean kept for
 * back‑compat (true iff status === 'indexed').
 */
export type VaultIndexingStatus =
  | 'pending'
  | 'processing'
  | 'indexed'
  | 'failed'
  | 'unsupported';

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
  /** v4 April 2026 — workspace (default), restricted, or confidential */
  access_level?: 'workspace' | 'restricted' | 'confidential';
  /** v4 April 2026 — only present when access_level !== 'workspace' */
  allowed_users?: string[];
  /** Legacy boolean — true iff `indexing_status === 'indexed'`. */
  is_indexed?: boolean;
  /** v4 April 2026 — granular indexing state */
  indexing_status?: VaultIndexingStatus;
  /** v4 April 2026 — timestamp when ingestion completed (null while in progress) */
  indexed_at?: string | null;
  /** v4 April 2026 — short user‑readable reason when `indexing_status === 'failed'` */
  error_message?: string | null;
}

/**
 * Vault file list response — cursor-paginated.
 * v4 April 2026 — the backend now returns opaque base64 cursors; the
 * `next_cursor` is passed back verbatim on the next request as `?cursor=…`.
 * `page` / `page_size` on the base PaginatedResponse are retained for
 * back-compat but are not authoritative for vault file listings (the cursor
 * is). Callers should use `has_more` + `next_cursor` to drive pagination.
 */
export type FileListResponse = PaginatedResponse<VaultFile> & {
  next_cursor?: string | null;
};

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

// =============================================================================
// VAULT TOOL RESULTS — v4 Tranche 6 (April 2026)
// =============================================================================
// Shapes of JSON payloads the agent's `vault_search` and `vault_fetch` tools
// return on `tool_result` SSE events. Parsed by the chat's per-tool rich
// renderers; falls back to plain-text rendering on parse failure.

/** How a `vault_search` hit matched the query. */
export type VaultSearchMatchType = 'filename' | 'semantic' | 'hybrid';

/** A single row in a `vault_search` result list. */
export interface VaultSearchResultRow {
  file_id: string;
  filename: string;
  document_type: string;
  size_bytes: number;
  folder_id: string | null;
  /** Materialised display breadcrumb — e.g. "Deals / Project Apollo". */
  folder_path: string | null;
  is_indexed: boolean;
  /** Top 300-char chunk preview; null when file isn't indexed. */
  snippet: string | null;
  match_type: VaultSearchMatchType;
  filename_score: number;
  semantic_score: number;
  /** 0.3·filename_score + 0.7·semantic_score (backend-computed). */
  combined_score: number;
  created_at: string;
}

export interface VaultSearchToolOutput {
  results: VaultSearchResultRow[];
  total: number;
  query: string;
}

/** Discriminator for `vault_fetch` output shapes. */
export type VaultFetchMode = 'single_file' | 'query_scoped' | 'tabular' | 'folder_fanout';

interface VaultFetchBase {
  mode: VaultFetchMode;
}

/** Tabular mode: CSV / XLSX rendered as a headered table. */
export interface VaultFetchTabular extends VaultFetchBase {
  mode: 'tabular';
  headers: string[];
  rows: string[][];
  /** Total rows in the source file (may be > rows.length when truncated). */
  row_count: number;
  /** How many rows were dropped from the response to fit. */
  truncated_rows: number;
  /** Primary sheet name (xlsx only; null for csv). */
  sheet: string | null;
  /** Other sheet names available in the source workbook (xlsx only). */
  other_sheets: string[];
  download_url: string;
}

/** Folder-fanout mode: summary of files in a folder (no full contents). */
export interface VaultFetchFolderFanoutFile {
  file_id: string;
  filename: string;
  document_type: string;
  size_bytes: number;
  is_indexed: boolean;
  content_preview: string | null;
}

export interface VaultFetchFolderFanout extends VaultFetchBase {
  mode: 'folder_fanout';
  folder_id: string;
  folder_path: string;
  file_count: number;
  files: VaultFetchFolderFanoutFile[];
  /** How many files were dropped from `files[]` to fit. */
  truncated_files: number;
  /** True if the call was refused by the routing guardrail and the agent
   *  must retry via a bulk tool (batch_process / vault_analyze_folder). */
  routing_redirected: boolean;
  suggested_next_action?: {
    tool: string;
    reason: string;
    recommended_input: Record<string, unknown>;
  };
}

/** Query-scoped mode: top-K chunks from a single file matching a query. */
export interface VaultFetchChunk {
  text: string;
  score: number;
  chunk_index: number;
  chunk_id: string;
  chunk_type: 'standard' | 'parent' | 'child';
}

export interface VaultFetchQueryScoped extends VaultFetchBase {
  mode: 'query_scoped';
  query: string;
  chunks: VaultFetchChunk[];
  size_bytes: number;
  download_url: string;
}

/** Single-file mode: full content of a single file.
 *  The existing plain-text tool output rendering covers this mode — no rich
 *  renderer is defined for it. Fields may vary by file type. */
export interface VaultFetchSingleFile extends VaultFetchBase {
  mode: 'single_file';
  // Additional fields present but not enforced here; rendering falls through
  // to the default <pre>{output}</pre> path when mode === 'single_file'.
}

export type VaultFetchToolOutput =
  | VaultFetchTabular
  | VaultFetchFolderFanout
  | VaultFetchQueryScoped
  | VaultFetchSingleFile;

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
  format: 'markdown' | 'html' | 'pdf' | 'json' | 'docx' | 'xlsx' | 'csv' | 'pptx';
  agent_id?: string;
  conversation_id?: string;
  source_ids?: string[];
  metadata?: Record<string, unknown>;
  created_at: string;
  size_bytes?: number;
}

export type ArtifactListResponse = PaginatedResponse<Artifact>;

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
  // 2026-05-11 — cost transparency. The BE returns tenant token usage
  // vs the monthly_token_limit so the FE can render a usage bar with
  // soft warnings at 80% / 95%. When no quota row exists,
  // monthly_token_limit is 0 and usage_tier is 'no_quota' (FE shows
  // "unlimited / no quota set").
  total_tokens: number;
  monthly_token_limit: number;
  usage_percent: number;
  usage_tier: 'ok' | 'warning' | 'critical' | 'exceeded' | 'no_quota';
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