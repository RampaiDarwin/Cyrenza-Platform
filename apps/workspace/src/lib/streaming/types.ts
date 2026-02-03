/**
 * Cyrenza Streaming Types
 * 
 * Complete event types for SSE streaming (25 events across 7 categories).
 * Maps backend events to frontend handlers.
 */

// =============================================================================
// SSE EVENT CATEGORIES (25 Total Events)
// =============================================================================

/**
 * Stream Lifecycle Events
 */
export type StreamLifecycleEvent =
  | 'stream_start'
  | 'stream_end'
  | 'stream_error'
  | 'heartbeat'
  | 'start'
  | 'done'
  | 'error';

/**
 * Reasoning Events (4)
 */
export type ReasoningEventType =
  | 'thinking'
  | 'reasoning_start'
  | 'reasoning_chunk'
  | 'reasoning_complete';

/**
 * Execution Events (4)
 */
export type ExecutionEventType =
  | 'plan_update'
  | 'tool_call_start'
  | 'tool_result_chunk'
  | 'tool_call_end';

/**
 * Search/RAG Events (3)
 */
export type SearchEventType =
  | 'search_start'
  | 'search_result'
  | 'search_complete';

/**
 * Summary Events (3)
 */
export type SummaryEventType =
  | 'summary_start'
  | 'summary_chunk'
  | 'summary_complete';

/**
 * Provenance & Citation Events (3)
 */
export type CitationEventType =
  | 'provenance'
  | 'citation_inline'
  | 'citation_map';

/**
 * Artifact Events (5)
 */
export type ArtifactEventType =
  | 'artifact_start'
  | 'artifact_chunk'
  | 'artifact_progress'
  | 'artifact_complete'
  | 'artifact_error';

/**
 * System Events (4)
 */
export type SystemEventType =
  | 'context_used'
  | 'rate_limit_warning'
  | 'conversation_title';

/**
 * Content Events
 */
export type ContentEventType =
  | 'content_chunk'
  | 'token'
  | 'content_complete';

/**
 * All SSE Event Types (25 events + legacy)
 */
export type SSEEventType =
  | StreamLifecycleEvent
  | ReasoningEventType
  | ExecutionEventType
  | SearchEventType
  | SummaryEventType
  | CitationEventType
  | ArtifactEventType
  | SystemEventType
  | ContentEventType
  // Legacy compatibility
  | 'routing'
  | 'agent_routing'
  | 'agent_selected'
  | 'tool_call'
  | 'tool_start'
  | 'tool_end'
  | 'citation'
  | 'source_added'
  | 'component'
  | 'artifact'
  | 'artifact_token'
  | 'artifact_section'
  | 'artifact_done'
  | 'chat:artifact_start'
  | 'chat:artifact_token'
  | 'chat:artifact_section'
  | 'chat:artifact_done';

export interface SSEEvent<T = unknown> {
  type: SSEEventType;
  data: T;
  timestamp: number;
}

// =============================================================================
// STREAM LIFECYCLE EVENT DATA
// =============================================================================

export interface StreamStartEvent {
  stream_id?: string;
  conversation_id: string;
  agent_id?: string;
}

export interface StreamEndEvent {
  conversation_id: string;
  message_id: string;
  tokens_used?: number;
  full_content?: string;
}

export interface StreamErrorEvent {
  code: string;
  message: string;
  recoverable?: boolean;
  details?: Record<string, unknown>;
}

/**
 * Conversation Title Event
 * Sent after first assistant response to auto-generate title
 */
export interface ConversationTitleEvent {
  conversation_id: string;
  title: string;
}

// =============================================================================
// REASONING EVENT DATA (4 events)
// =============================================================================

export type ThinkingPhase = 
  | 'planning' 
  | 'reasoning' 
  | 'synthesizing' 
  | 'evaluating' 
  | 'deciding';

export interface ThinkingEvent {
  status: 'start' | 'thinking' | 'end';
  phase?: ThinkingPhase;
  text?: string;
  progress?: number;
}

export type ReasoningType = 
  | 'planning' 
  | 'analysis' 
  | 'evaluation' 
  | 'synthesis' 
  | 'chain_of_thought';

export interface ReasoningStartEvent {
  reasoning_type: ReasoningType;
  estimated_tokens?: number;
}

export interface ReasoningChunkEvent {
  content: string;
  index: number;
}

export interface ReasoningCompleteEvent {
  full_text: string;
  chunk_count: number;
  token_count: number;
}

// =============================================================================
// EXECUTION EVENT DATA (4 events)
// =============================================================================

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

export interface PlanUpdateEvent {
  version: number;
  steps: PlanStep[];
  current_step?: string | number;
  status: 'planning' | 'executing' | 'completed' | 'failed';
}

export interface ToolCallStartEvent {
  tool_id: string;
  tool_name: string;
  args_preview?: string;
  context_message?: string;
}

export interface ToolResultChunkEvent {
  tool_id: string;
  content: string;
  index: number;
}

export interface ToolCallEndEvent {
  tool_id: string;
  tool_name: string;
  success: boolean;
  duration_ms: number;
  result_preview?: string;
  error?: string;
}

export interface ToolCallData {
  tool_id: string;
  tool_name: string;
  status: 'start' | 'end';
  input?: Record<string, unknown>;
  output?: unknown;
  error?: string;
  duration_ms?: number;
}

// =============================================================================
// SEARCH/RAG EVENT DATA (3 events)
// =============================================================================

export type SearchType = 'semantic' | 'keyword' | 'hybrid';
export type SearchSource = 'vault' | 'web' | 'encyclopedia' | 'database';

export interface SearchStartEvent {
  query: string;
  search_type: SearchType;
  sources: SearchSource[];
  estimated_results?: number;
}

export interface SearchResultEvent {
  source_id: string;
  title: string;
  snippet: string;
  relevance_score: number;
  deep_link_uri?: string;
  rank: number;
  source_type: SearchSource;
  page?: number;
  section?: string;
}

export interface SearchCompleteEvent {
  total_found: number;
  total_returned: number;
  duration_ms: number;
  sources_searched: number;
  query_tokens: number;
}

// =============================================================================
// SUMMARY EVENT DATA (3 events)
// =============================================================================

export type SummaryType = 'extractive' | 'abstractive' | 'hybrid';
export type SummaryLength = 'brief' | 'standard' | 'detailed';

export interface SummaryStartEvent {
  document_ids: string[];
  document_title?: string;
  summary_type: SummaryType;
  target_length: SummaryLength;
  estimated_tokens?: number;
}

export interface SummaryChunkEvent {
  content: string;
  index: number;
  section_name?: string;
}

export interface SummaryCompleteEvent {
  full_text: string;
  chunk_count: number;
  token_count: number;
  compression_ratio: number;
  duration_ms: number;
}

// =============================================================================
// PROVENANCE & CITATION EVENT DATA (3 events)
// =============================================================================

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

export interface ProvenanceEvent {
  sources: ProvenanceSource[];
}

export interface CitationInlineEvent {
  marker: string;
  position: number;
  source: ProvenanceSource;
}

export interface CitationReference {
  marker: string;
  source_id: string;
  title: string;
  source_type: 'document' | 'web' | 'database' | 'knowledge_base';
  location: SourceLocation;
  deep_link_uri?: string;
}

export interface CitationMapEvent {
  citations: CitationReference[];
}

export interface CitationEvent {
  text: string;
  source_id: string;
  source_title: string;
  page?: number;
}

export interface SourceAddedEvent {
  source_id: string;
  source_title: string;
  source_type?: 'document' | 'web' | 'database' | 'knowledge_base';
  url?: string;
  snippet?: string;
  relevance_score?: number;
  page?: number;
}

// =============================================================================
// ARTIFACT EVENT DATA (5 events)
// =============================================================================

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

export interface ArtifactStartEvent {
  artifact_id: string;
  type: ArtifactType | string;
  title: string;
  format: ArtifactFormat | string;
  description?: string;
  estimated_tokens?: number;
}

export interface ArtifactChunkEvent {
  artifact_id: string;
  content: string;
  index: number;
  section_name?: string;
}

export interface ArtifactProgressEvent {
  artifact_id: string;
  percent: number;
  current_step: string;
  steps_completed: number;
  total_steps: number;
}

export interface ArtifactCompleteEvent {
  artifact_id: string;
  type: ArtifactType | string;
  title: string;
  format: ArtifactFormat | string;
  download_url: string;
  preview_url?: string;
  thumbnail_url?: string;
  file_size_bytes: number;
  page_count?: number;
  duration_ms: number;
  sources?: ProvenanceSource[];
}

export type ArtifactErrorCode = 
  | 'GENERATION_FAILED' 
  | 'QUOTA_EXCEEDED' 
  | 'TIMEOUT' 
  | 'INVALID_FORMAT'
  | 'UNKNOWN';

export interface ArtifactErrorEvent {
  artifact_id: string;
  code: ArtifactErrorCode;
  message: string;
  recoverable: boolean;
}

export interface ArtifactEventData {
  artifact_id: string;
  type: string;
  title: string;
  content: string;
  format: string;
}

export interface ArtifactSectionEvent {
  artifact_id: string;
  section_id: string;
  section_title: string;
  section_type: 'heading' | 'paragraph' | 'list' | 'code' | 'table' | 'custom';
  content?: string;
}

export interface ArtifactTokenEvent {
  artifact_id: string;
  content: string;
}

export interface ArtifactDoneEvent {
  artifact_id: string;
  type: string;
  title: string;
  format: string;
  content: string;
  metadata?: {
    tokens_used?: number;
    sections?: number;
    word_count?: number;
  };
}

export interface StreamingArtifactState {
  artifact_id: string;
  type: string;
  title: string;
  format: string;
  content: string;
  sections: ArtifactSectionEvent[];
  isComplete: boolean;
  startedAt: number;
  completedAt?: number;
  progress?: ArtifactProgressEvent;
  error?: ArtifactErrorEvent;
}

// =============================================================================
// SYSTEM EVENT DATA (3 events)
// =============================================================================

export interface ContextUsedEvent {
  context_version_id: string;
  total_tokens: number;
  element_count: number;
  memory_included: boolean;
  workspace_context_used: boolean;
  conversation_turns: number;
}

export interface HeartbeatEvent {
  sequence: number;
}

export type RateLimitType = 'tokens' | 'requests';

export interface RateLimitWarningEvent {
  limit_type: RateLimitType;
  current_usage: number;
  max_limit: number;
  reset_at: string;
  message: string;
}

// =============================================================================
// CONTENT EVENT DATA
// =============================================================================

export interface ChunkEvent {
  content: string;
  is_final?: boolean;
}

export interface ContentCompleteEvent {
  content: string;
  tokens_used?: number;
}

// =============================================================================
// AGENT ROUTING EVENTS (Legacy)
// =============================================================================

export interface AgentRoutingEvent {
  status: 'routing' | 'selected';
  candidates?: number;
  strategy?: string;
}

export interface AgentSelectedEvent {
  agent_id: string;
  agent_name: string;
  agent_type: string;
  confidence: number;
  reason?: string;
}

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
// CONNECTION STATES
// =============================================================================

export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error' | 'reconnecting';

export interface ConnectionStatus {
  state: ConnectionState;
  lastConnected?: Date;
  reconnectAttempts: number;
  error?: string;
}

// =============================================================================
// SOURCE REFERENCE (legacy)
// =============================================================================

export interface SourceReference {
  source_id: string;
  title: string;
  url?: string;
  snippet?: string;
  relevance_score?: number;
}

// =============================================================================
// ERROR TYPES
// =============================================================================

export interface ErrorEvent {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface DoneEvent {
  conversation_id: string;
  message_id: string;
  tokens_used?: number;
}
