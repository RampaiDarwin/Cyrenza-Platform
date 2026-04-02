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
  | 'safety_warning';

// --- 1. message_start ---

export interface MessageStartEvent extends BaseEvent {
  message: {
    id?: string;
    model: string;
    agent_id?: string;
    agent_name?: string;
    industry?: string;
    conversation_id?: string;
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
  // Client-side error codes (not from backend)
  | 'RATE_LIMITED'
  | 'STREAM_ERROR'
  | 'STREAM_STALLED'
  | 'VALIDATION_ERROR'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'FILE_TOO_LARGE'
  | 'NO_STREAM'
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

// --- Discriminated union ---

export type CyrenzaSSEEvent =
  | { event: 'message_start'; data: MessageStartEvent }
  | { event: 'content_block_start'; data: ContentBlockStartEvent }
  | { event: 'content_block_delta'; data: ContentBlockDeltaEvent }
  | { event: 'content_block_stop'; data: ContentBlockStopEvent }
  | { event: 'message_delta'; data: MessageDeltaEvent }
  | { event: 'message_stop'; data: MessageStopEvent }
  | { event: 'ping'; data: PingEvent }
  | { event: 'error'; data: StreamErrorEvent }
  | { event: 'safety_warning'; data: SafetyWarningEvent };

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

export interface CitationReference {
  marker: string;
  source_id: string;
  title: string;
  source_type: 'document' | 'web' | 'database' | 'knowledge_base';
  location: SourceLocation;
  deep_link_uri?: string;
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
