/**
 * Cyrenza Streaming Types — Content-Block Model
 *
 * Anthropic-aligned content-block model with 9 SSE event types:
 * message_start, content_block_start, content_block_delta,
 * content_block_stop, message_delta, message_stop, ping, error, safety_warning
 */

// =============================================================================
// BASE EVENT
// =============================================================================

export interface BaseEvent {
  stream_id: string;
  timestamp: string;
  sequence_id: number;
  event_id: string;
}

// =============================================================================
// 9 SSE EVENT TYPES
// =============================================================================

/** All canonical SSE event types */
export type SSEEventType =
  | 'message_start'
  | 'content_block_start'
  | 'content_block_delta'
  | 'content_block_stop'
  | 'message_delta'
  | 'message_stop'
  | 'ping'
  | 'error'
  | 'stream_error'   // v4 name for error events
  | 'safety_warning'
  | 'tool_result'
  | 'tool_executing'
  | 'tool_progress'  // v4 late-April 2026 — staged progress for long-running tools
  // Routing events
  | 'routing_ambiguous'  // v4 late-April 2026 — confidence below threshold, needs user pick
  // Orchestration events (complex multi-phase requests)
  | 'execution_plan'
  | 'phase_start'
  | 'phase_complete'
  // Informational events
  | 'token_budget_warning'
  | 'provider_switch'
  // Approval gate events (v4 April 2026) — human-in-the-loop workflow pauses
  | 'approval_requested'
  | 'approval_resumed'
  // Nested consultation events (v4 April 2026 — sub-specialist delegation)
  | 'consultation_start'
  | 'consultation_delta'
  | 'consultation_stop';

// --- 1. message_start ---

export interface MessageStartEvent extends BaseEvent {
  message: {
    id?: string;
    model: string;
    agent_id?: string;
    agent_name?: string;
    industry?: string;
    conversation_id?: string;
    thinking_enabled?: boolean;
  };
}

// --- 2. content_block_start ---

export type ContentBlockType = 'text' | 'thinking' | 'tool_use' | 'artifact';

export type ContentBlock =
  | { type: 'text' }
  | { type: 'thinking' }
  | { type: 'tool_use'; id: string; name: string; description?: string; input?: Record<string, unknown> }
  | { type: 'artifact'; artifact_id?: string; title: string; format: string; artifact_type: string };

export interface ContentBlockStartEvent extends BaseEvent {
  index: number;
  content_block: ContentBlock;
}

// --- 3. content_block_delta ---

export type ContentDelta =
  | { type: 'text_delta'; text: string }
  | { type: 'thinking_delta'; thinking: string }
  | { type: 'input_json_delta'; partial_json: string }
  | { type: 'artifact_content_delta'; content: string };

export interface ContentBlockDeltaEvent extends BaseEvent {
  index: number;
  delta: ContentDelta;
}

// --- 4. content_block_stop ---

export interface ContentBlockStopEvent extends BaseEvent {
  index: number;
  metadata: Record<string, unknown>;
}

// --- 5. message_delta ---

export type StopReason = 'end_turn' | 'max_tokens' | 'tool_use' | 'error' | 'cancelled';

/**
 * Structured citation from backend — maps an inline [N, ¶M] marker
 * to the exact source text in the referenced document.
 */
export interface Citation {
  citation_id: string;      // "c1", "c2", ...
  source_index: number;     // 1 = first attached file
  paragraph: number;        // ¶14 = paragraph 14
  page: number | null;      // Page number if known (PDF)
  filename: string;         // "Lease_Renewal_LOI.pdf"
  source_text: string;      // Exact paragraph text (max 500 chars)
  offset: number;           // Character offset in response text
}

export interface MessageDeltaEvent extends BaseEvent {
  delta: {
    stop_reason: StopReason;
    citations?: Citation[];   // Present when source documents were analyzed
  };
  usage: {
    input_tokens?: number;
    output_tokens?: number;
  };
}

// --- 6. message_stop ---

export interface MessageStopEvent extends BaseEvent {}

// --- 7. ping ---

export interface PingEvent extends BaseEvent {
  sequence: number;
  tool_progress?: {
    phase: 'planning' | 'extracting' | 'verifying' | 'synthesizing';
    completed: number;
    total: number;
    current_file?: string;
  };
}

// --- 8. error ---

export type StreamErrorCode =
  | 'LLM_STREAM_ERROR'
  | 'LLM_TOOL_LOOP_ERROR'
  | 'CONTEXT_COMPILATION_ERROR'
  | 'AGENT_ROUTING_ERROR'
  | 'MODEL_ROUTING_ERROR'
  | 'ARTIFACT_GENERATION_FAILED'
  | 'DELEGATION_FAILED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'TIMEOUT'
  | 'CANCELLED'
  | 'GATEWAY_SSE_TRUNCATED'
  | 'MCP_UNAVAILABLE'
  | 'ROUTING_PROTOCOL_VIOLATION'
  // v4 error codes (with partial_content / recoverable flags)
  | 'provider_interrupted'
  | 'budget_exceeded'
  | 'timeout'
  | 'provider_error'
  | 'internal_error'
  // Client-side error codes (not from backend)
  | 'RATE_LIMITED'
  | 'STREAM_ERROR'
  | 'STREAM_STALLED'
  | 'VALIDATION_ERROR'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'FILE_TOO_LARGE'
  | 'NO_STREAM'
  | 'GATEWAY_ERROR'
  // Forward-compat: accept any unknown code from future backend versions
  | (string & {});

export interface StreamErrorEvent {
  stream_id?: string;
  error_code: StreamErrorCode;
  error_message: string;
  recoverable: boolean;
  partial_content: boolean;
  retry_after_ms?: number;
  details?: Record<string, unknown>;
}

// --- 9. safety_warning ---

export interface SafetyWarningEvent {
  stream_id: string;
  phase: 'input' | 'output_stream' | 'output';
  warnings: Array<{
    type: string;
    pii_types?: string[];
    count?: number;
    score?: number;
    threshold?: number;
    message?: string;
    severity?: string;
  }>;
}

// --- 10. tool_result ---

export interface ToolResultEvent extends BaseEvent {
  /** Matches the tool_use block's ID from content_block_start */
  tool_use_id: string;
  tool_name: string;
  is_error: boolean;
  input?: Record<string, unknown>;
  output?: string;
  execution_time_ms?: number;
  /** Actual size of the full output (output field is truncated to 4KB in SSE) */
  full_size_bytes?: number;
}

// --- 10b. tool_executing ---
// Emitted between content_block_start (tool_use) and content_block_stop.
// Marks the moment the tool actually begins execution on the backend,
// as opposed to when the LLM declared the tool use.

export interface ToolExecutingEvent extends BaseEvent {
  /** Matches the tool_use block's ID from content_block_start */
  tool_use_id: string;
  tool_name: string;
}

// --- 10c. tool_progress ---
// v4 late-April 2026 — staged progress for long-running tools (batch_process,
// vault_analyze_folder, rag_query multi-step rerank). `phase` is a stable short
// string, tool-specific (e.g. batch_process emits plan / extract / synthesize /
// cross_intel). `percent` and `message` are optional.

export interface ToolProgressEvent extends BaseEvent {
  tool_use_id: string;
  tool_name: string;
  phase: string;
  percent?: number;
  message?: string;
}

// --- routing_ambiguous ---
// v4 late-April 2026 — emitted when routing confidence is below the accept
// threshold AND no workspace default is set. The FE renders a disambiguation
// picker; on user pick, re-submit with explicit `agent_id`. After
// `timeout_seconds`, the server accepts the top candidate.

export interface RoutingCandidate {
  agent_id: string;
  agent_name: string;
  industry?: string;
  confidence: number;
  reason?: string;
}

export interface RoutingAmbiguousEvent extends BaseEvent {
  candidates: RoutingCandidate[];
  suggested_prompt?: string;
  timeout_seconds?: number;
}

// --- 11. execution_plan (orchestration) ---

export type PhaseType = 'gather' | 'analyze' | 'synthesize' | 'verify' | 'deliver';

export interface ExecutionPlanPhase {
  phase_id: string;
  phase_type: PhaseType;
  description: string;
  depends_on: string[];
}

export interface ExecutionPlanEvent extends BaseEvent {
  plan: {
    phases: ExecutionPlanPhase[];
    complexity_score: number;
    summary: string;
  };
}

// --- 12. phase_start (orchestration) ---

export interface PhaseStartEvent extends BaseEvent {
  phase_id: string;
  phase_type: PhaseType;
  description: string;
}

// --- 13. phase_complete (orchestration) ---

export interface PhaseCompleteEvent extends BaseEvent {
  phase_id: string;
  phase_type: PhaseType;
  success: boolean;
  duration_ms: number;
  summary?: string;
}

// --- 14. token_budget_warning ---

export interface TokenBudgetWarningEvent {
  type: 'token_budget_warning';
  used_tokens: number;
  budget: number;
  usage_pct: number;
}

// --- 15. provider_switch ---

export interface ProviderSwitchEvent {
  type: 'provider_switch';
  from_provider: string;
  to_provider: string;
  to_model: string;
  reason: string;
}

// --- 16. approval_requested (v4 April 2026 — human-in-the-loop) ---

export type ApprovalDecision = 'approve' | 'reject' | 'feedback';

export interface ApprovalRequestedEvent extends BaseEvent {
  execution_id: string;
  phase_id: string;
  /** Markdown summary explaining what needs approval and why. */
  summary: string;
  /** Label / id of the phase that runs if approved. */
  next_phase: string;
  /** Allowed decisions for this gate (defaults to all three). */
  options: ApprovalDecision[];
}

// --- 17. approval_resumed (v4 April 2026) ---

export interface ApprovalResumedEvent extends BaseEvent {
  execution_id: string;
  decision: ApprovalDecision;
}

// --- 18. consultation_start / delta / stop (v4 April 2026) ---
// Nested sub-specialist consultation. Emitted when an agent delegates a
// sub-question to a specialist agent. `parent_tool_use_id` identifies the
// tool_use block that spawned the consultation — used by the FE to suppress
// the raw tool_use rendering in favor of a nested consultation bubble.

export type ConsultationStatus = 'running' | 'completed' | 'timeout' | 'failed';

export interface ConsultationStartEvent extends BaseEvent {
  consultation_id: string;
  parent_tool_use_id?: string;
  specialist_agent_id: string;
  specialist_agent_name: string;
  sub_question: string;
}

export interface ConsultationDeltaEvent extends BaseEvent {
  consultation_id: string;
  /** Incremental text chunk from the specialist's reasoning/answer stream */
  delta: string;
}

export interface ConsultationStopEvent extends BaseEvent {
  consultation_id: string;
  status: ConsultationStatus;
  answer_summary?: string;
  confidence?: number;
  caveats?: string[];
  duration_ms?: number;
  error_message?: string;
}

/**
 * agent_routed — emitted before message_start when backend selects an agent.
 */
export interface AgentRoutedEvent extends BaseEvent {
  agent_id: string;
  agent_name: string;
  industry: string;
  routing: {
    confidence: number;
    reason: string;
    source: 'embedding' | 'keyword' | 'llm' | 'explicit' | 'workspace_default' | 'fallback' | 'conversation_continuation';
  };
}

// --- Discriminated union ---

export type CyrenzaSSEEvent =
  | { event: 'agent_routed'; data: AgentRoutedEvent }
  | { event: 'routing_ambiguous'; data: RoutingAmbiguousEvent }
  | { event: 'message_start'; data: MessageStartEvent }
  | { event: 'content_block_start'; data: ContentBlockStartEvent }
  | { event: 'content_block_delta'; data: ContentBlockDeltaEvent }
  | { event: 'content_block_stop'; data: ContentBlockStopEvent }
  | { event: 'message_delta'; data: MessageDeltaEvent }
  | { event: 'message_stop'; data: MessageStopEvent }
  | { event: 'ping'; data: PingEvent }
  | { event: 'error'; data: StreamErrorEvent }
  | { event: 'safety_warning'; data: SafetyWarningEvent }
  | { event: 'tool_result'; data: ToolResultEvent }
  | { event: 'tool_executing'; data: ToolExecutingEvent }
  | { event: 'tool_progress'; data: ToolProgressEvent }
  | { event: 'execution_plan'; data: ExecutionPlanEvent }
  | { event: 'phase_start'; data: PhaseStartEvent }
  | { event: 'phase_complete'; data: PhaseCompleteEvent }
  | { event: 'token_budget_warning'; data: TokenBudgetWarningEvent }
  | { event: 'provider_switch'; data: ProviderSwitchEvent }
  | { event: 'approval_requested'; data: ApprovalRequestedEvent }
  | { event: 'approval_resumed'; data: ApprovalResumedEvent }
  | { event: 'consultation_start'; data: ConsultationStartEvent }
  | { event: 'consultation_delta'; data: ConsultationDeltaEvent }
  | { event: 'consultation_stop'; data: ConsultationStopEvent };

// =============================================================================
// DATA TYPES (used by persisted metadata + UI — NOT SSE events)
// =============================================================================

/** Plan step (persisted in message metadata) */
export type PlanStepStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'failed'
  | 'skipped'
  | 'blocked'
  | 'pending'
  | 'running';

export interface PlanStep {
  step_id: string;
  title: string;
  status: PlanStepStatus;
  result_summary?: string;
  error?: string;
  started_at?: string;
  completed_at?: string;
  duration_ms?: number;
  order?: number;
}

/** Citation / provenance (persisted in message metadata, rendered by UI) */
export interface SourceLocation {
  page?: number;
  section?: string;
  paragraph?: number;
  line_start?: number;
  line_end?: number;
  text_excerpt: string;
  deep_link_uri?: string;
}

export interface ProvenanceSource {
  source_id: string;
  title: string;
  source_type: 'document' | 'web' | 'database' | 'knowledge_base';
  location: SourceLocation;
  relevance_score?: number;
}

/**
 * Trust tier for web citations — v4 late-April 2026 (Tranche 11).
 * Every web citation carries a 1-4 tier exposed as `data-trust-tier` /
 * `data-trust-label` on rendered `<sup>` elements.
 *
 * 1 = primary_source (green) — official publisher, regulator, company filing
 * 2 = secondary_source (neutral) — reputable aggregator, major news outlet
 * 3 = unclassified (amber) — unknown domain
 * 4 = untrusted (red) — flagged content farm / low-trust source
 */
export type WebTrustTier = 1 | 2 | 3 | 4;
export type WebTrustLabel = 'primary_source' | 'secondary_source' | 'unclassified' | 'untrusted';

export type RuntimeConnectorType = 'capiq' | 'westlaw' | 'costar';

export interface CitationReference {
  marker: string;
  source_id: string;
  title: string;
  source_type:
    | 'document'
    | 'web'
    | 'database'
    | 'knowledge_base'
    | 'runtime_financial'
    | 'runtime_legal'
    | 'runtime_realestate';
  location: SourceLocation;
  deep_link_uri?: string;
  // --- web-citation only (v4 late-April 2026) ---
  trust_tier?: WebTrustTier;
  trust_label?: WebTrustLabel;
  /** For [WEB:url_hash:domain:YYYY-MM-DD] markers */
  domain?: string;
  published_at?: string;
  // --- runtime-connector only (Cap 4, 2026-04-20) ---
  /** CapIQ company identifier (for [CAPIQ:company_id:as_of_date]) */
  company_id?: string;
  /** Westlaw KeyCite status (for [WESTLAW:citation:keycite_status]) */
  keycite_status?: string;
  /** Property identifier (for [COSTAR:property_id:as_of_date]) */
  property_id?: string;
  /** The live date the datum was fetched at — CapIQ + CoStar */
  as_of_date?: string;
  /** The runtime connector that produced this citation */
  connector?: RuntimeConnectorType;
}

/**
 * Structured fact citation — v4 late-April 2026 (Tranche 11).
 * `[FACT:fact_id:source_id:kind]` → renders as [F1] with dedicated
 * "Key Facts" appendix section. Source: Serper knowledge graph / answer box /
 * aggregate.
 */
export type FactKind = 'knowledge_graph' | 'answer_box' | 'aggregate';

export interface FactReference {
  marker: string;
  fact_id: string;
  source_id: string;
  kind: FactKind;
  /** The fact text itself (e.g. "Population of Tokyo: 13.9M (2023)") */
  fact_text: string;
  /** Domain that supplied the structured fact (e.g. "google.com") */
  domain?: string;
  /** Source URL for attribution */
  source_url?: string;
}

/**
 * Agent-to-agent consultation citation — v4 late-April 2026 (Tranche 12).
 * `[CONSULT:consultation_id:from_agent:to_agent]` → renders as [C1] with
 * dedicated "Consulted Specialists" appendix section.
 *
 * Metadata lives on `ArtifactProvenanceRow.provenance_detail.consultation_metadata`.
 */
export interface ConsultationReference {
  marker: string;
  consultation_id: string;
  from_agent: string;
  to_agent: string;
  /** The sub-question the specialist answered */
  sub_question?: string;
  /** Specialist's structured answer */
  answer_summary?: string;
  /** 0..1 — specialist's self-reported confidence */
  confidence?: number;
  /** Caveats surfaced by the specialist */
  caveats?: string[];
  /** Wall-clock duration of the consultation */
  duration_ms?: number;
  /** Token count used by the specialist call */
  tokens_used?: number;
  /** Transitive [PROV:...]/[WEB:...]/[FACT:...] markers the specialist relied on */
  receiver_sources?: string[];
}

/** Artifact types (internal state — NOT SSE events) */
export type ArtifactType =
  | 'report'
  | 'analysis'
  | 'memo'
  | 'contract'
  | 'document'
  | 'spreadsheet'
  | 'presentation'
  | 'code'
  | 'custom';

export type ArtifactFormat = 'markdown' | 'pdf' | 'docx' | 'xlsx' | 'html' | 'json';

// =============================================================================
// WEBSOCKET EVENTS
// =============================================================================

export type WebSocketClientEventType =
  | 'ping'
  | 'typing_start'
  | 'typing_stop'
  | 'cursor_move'
  | 'presence_update';

export type WebSocketServerEventType =
  | 'pong'
  | 'connected'
  | 'typing_indicator'
  | 'cursor_update'
  | 'presence_changed'
  | 'user_joined'
  | 'user_left'
  | 'error';

export type WebSocketEventType =
  | WebSocketClientEventType
  | WebSocketServerEventType
  | 'disconnected'
  | 'message'
  | 'notification'
  | 'workflow_update'
  | 'task_update'
  | 'presence';

export interface WebSocketMessage<T = unknown> {
  type: WebSocketEventType;
  payload: T;
  timestamp: number;
  id?: string;
}

export interface NotificationPayload {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  action_url?: string;
  created_at: string;
}

export interface WorkflowUpdatePayload {
  instance_id: string;
  workflow_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  current_step_id?: string;
  step_status?: Record<string, string>;
  progress_percent?: number;
}

export interface TaskUpdatePayload {
  task_id: string;
  agent_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress_percent?: number;
  current_step?: string;
  result_preview?: string;
}

export interface PresencePayload {
  user_id: string;
  status: 'online' | 'away' | 'offline';
  workspace_id: string;
  current_page?: string;
}

// =============================================================================
// CONNECTION
// =============================================================================

export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error' | 'reconnecting';

export interface ConnectionStatus {
  state: ConnectionState;
  lastConnected?: Date;
  reconnectAttempts: number;
  error?: string;
}
