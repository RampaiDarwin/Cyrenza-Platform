/**
 * Cyrenza Streaming Types
 * 
 * Comprehensive event types for SSE and WebSocket streaming.
 * Maps backend events to frontend handlers.
 */

// =============================================================================
// SSE EVENTS - Complete Backend Event Types
// =============================================================================

/**
 * Stream Lifecycle Events
 */
export type StreamLifecycleEvent =
  | 'stream_start'   // Connection established, stream begins
  | 'stream_end'     // Stream complete, all done
  | 'stream_error'   // Error occurred during stream
  | 'heartbeat';     // Keep-alive ping

/**
 * Content Events
 */
export type ContentEvent =
  | 'content_chunk'     // Text token from LLM
  | 'token'             // Alias for content_chunk
  | 'content_complete'; // All content delivered

/**
 * Agent Reasoning Events
 */
export type ReasoningEvent =
  | 'thinking'        // Agent is reasoning (with stage: planning/reasoning/synthesizing)
  | 'plan_update'     // Agent's todo list updated
  | 'agent_routing'   // System selecting best agent
  | 'agent_selected'; // Agent chosen for task

/**
 * Tool Execution Events
 */
export type ToolEvent =
  | 'tool_call_start' // Agent invoking a tool
  | 'tool_call_end';  // Tool execution finished

/**
 * Artifact Events
 */
export type ArtifactEvent =
  | 'artifact_created'      // Artifact ID created (legacy)
  | 'chat:artifact_start'   // Artifact streaming begins
  | 'chat:artifact_token'   // Artifact content token
  | 'chat:artifact_section' // Section boundary in artifact
  | 'chat:artifact_done';   // Artifact complete

/**
 * Component Events
 */
export type ComponentEvent = 'component'; // Rich UI component from tool

/**
 * Chat-Specific Aliases (used in chat router)
 */
export type ChatAliasEvent =
  | 'start'  // Maps to stream_start
  | 'done'   // Maps to stream_end
  | 'error'; // Maps to stream_error

/**
 * Legacy SSE Event Types (for backward compatibility)
 */
export type LegacySSEEventType =
  | 'message'
  | 'chunk'
  | 'tool_start'
  | 'tool_end'
  | 'artifact'
  | 'artifact_start'
  | 'artifact_token'
  | 'artifact_section'
  | 'artifact_done'
  | 'citation';

/**
 * All SSE Event Types
 */
export type SSEEventType =
  | StreamLifecycleEvent
  | ContentEvent
  | ReasoningEvent
  | ToolEvent
  | ArtifactEvent
  | ComponentEvent
  | ChatAliasEvent
  | LegacySSEEventType
  | 'routing'; // Backend routing step event

export interface SSEEvent<T = unknown> {
  type: SSEEventType;
  data: T;
  timestamp: number;
}

// =============================================================================
// STREAM LIFECYCLE EVENT DATA
// =============================================================================

/** Sent when stream starts */
export interface StreamStartEvent {
  stream_id?: string;
  conversation_id: string;
  agent_id?: string;
}

/** Sent when stream ends */
export interface StreamEndEvent {
  conversation_id: string;
  message_id: string;
  tokens_used?: number;
  full_content?: string;
}

/** Sent when stream error occurs */
export interface StreamErrorEvent {
  code: string;
  message: string;
  recoverable?: boolean;
  details?: Record<string, unknown>;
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
// AGENT REASONING EVENT DATA
// =============================================================================

export interface ThinkingEvent {
  status: 'start' | 'thinking' | 'end';
  /** Stage of thinking: planning, reasoning, or synthesizing */
  stage?: 'planning' | 'reasoning' | 'synthesizing';
  text?: string;
}

/** Plan step status */
export type PlanStepStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';

/** A step in the agent's plan */
export interface PlanStep {
  step_id: string;
  title: string;
  status: PlanStepStatus;
  result_summary?: string;
  error?: string;
  started_at?: string;
  completed_at?: string;
  /** Duration in milliseconds */
  duration_ms?: number;
}

/** Sent when the agent's plan is created or updated */
export interface PlanUpdateEvent {
  /** Version number of the plan (1 = initial, increments on updates) */
  version: number;
  /** List of plan steps */
  steps: PlanStep[];
  /** Current step being executed (index or step_id) */
  current_step?: string | number;
  /** Overall plan status */
  status: 'planning' | 'executing' | 'completed' | 'failed';
}

// =============================================================================
// TOOL EXECUTION EVENT DATA
// =============================================================================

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
// ARTIFACT EVENT DATA
// =============================================================================

export interface ArtifactEventData {
  artifact_id: string;
  type: string;
  title: string;
  content: string;
  format: string;
}

// =============================================================================
// ARTIFACT STREAMING EVENTS
// =============================================================================

/** Sent when artifact streaming begins */
export interface ArtifactStartEvent {
  artifact_id: string;
  type: string;
  title: string;
  format: string;
  estimated_tokens?: number;
}

/** Sent for each content token during artifact streaming */
export interface ArtifactTokenEvent {
  artifact_id: string;
  content: string;
}

/** Sent at section boundaries for structured documents */
export interface ArtifactSectionEvent {
  artifact_id: string;
  section_id: string;
  section_title: string;
  section_type: 'heading' | 'paragraph' | 'list' | 'code' | 'table' | 'custom';
  content?: string;
}

/** Sent when artifact streaming is complete */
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

/** State for tracking a streaming artifact */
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
}

// =============================================================================
// AGENT ROUTING EVENTS
// =============================================================================

/** Sent when the system is routing/selecting the best agent for a task */
export interface AgentRoutingEvent {
  status: 'routing' | 'selected';
  /** Number of agents considered during routing */
  candidates?: number;
  /** Routing strategy used (capability_match, least_loaded, etc.) */
  strategy?: string;
}

/** Sent when an agent has been selected to handle the request */
export interface AgentSelectedEvent {
  /** Selected agent ID */
  agent_id: string;
  /** Human-readable agent name */
  agent_name: string;
  /** Agent category (e.g., 'finance', 'legal', 'marketing') */
  agent_type: string;
  /** Routing confidence score (0-1) */
  confidence: number;
  /** Why this agent was selected */
  reason?: string;
}

export interface CitationEvent {
  text: string;
  source_id: string;
  source_title: string;
  page?: number;
}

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

// =============================================================================
// WEBSOCKET EVENTS
// =============================================================================

export type WebSocketEventType =
  | 'connected'
  | 'disconnected'
  | 'message'
  | 'notification'
  | 'workflow_update'
  | 'task_update'
  | 'presence'
  | 'ping'
  | 'pong'
  | 'error';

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
// SOURCE REFERENCE (for provenance)
// =============================================================================

export interface SourceReference {
  source_id: string;
  title: string;
  url?: string;
  snippet?: string;
  relevance_score?: number;
}
