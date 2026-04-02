/**
 * Cyrenza Chat Store Types — Content-Block Model
 *
 * Types for 9 SSE events: message_start, content_block_start/delta/stop,
 * message_delta, message_stop, ping, error, safety_warning.
 */

import type {
  PlanStep,
  PlanStepStatus,
  ProvenanceSource,
  CitationReference,
} from '@/lib/streaming/types';

export type { PlanStep, PlanStepStatus, CitationReference, ProvenanceSource };

// =============================================================================
// MESSAGE
// =============================================================================

export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageStatus = 'sending' | 'sent' | 'failed' | 'streaming';

export interface Message {
  message_id: string;
  conversation_id: string;
  role: MessageRole;
  content: string;
  created_at: string;
  status: MessageStatus;
  metadata?: MessageMetadata;
}

export interface MessageMetadata {
  agent_id?: string;
  agent_name?: string;
  agent_type?: string;
  industry?: string;
  model?: string;
  tokens_used?: number;
  duration_ms?: number;
  sources?: ProvenanceSource[];
  citations?: CitationReference[];
  // Workflow phase outputs (when message contains phase results)
  phase_outputs?: Record<string, unknown>;
  // Persisted streaming indicators (survive after stream ends)
  tool_calls?: { tool_id: string; tool_name: string; status: 'running' | 'completed' | 'failed'; description?: string; reasoning?: string; result_preview?: string; error?: string; duration_ms?: number }[];
  artifacts?: { artifact_id: string; type: string; title: string; format: string; download_url?: string; size_bytes?: number }[];
  // Agent info (from message_start — persisted so users can review after stream ends)
  agent_info?: {
    agent_id?: string;
    agent_name?: string;
    industry?: string;
  };
  // Reasoning disclosure (from thinking blocks — collapsible disclosure)
  reasoning?: string;
  reasoning_label?: string;
  reasoning_type?: string;
  // Plan checklist (parsed from [STEP:], [DONE:], [BLOCKED:] markers in content)
  plan_steps?: ChecklistStep[];
  // Ordered segments for interleaved rendering (content blocks + tool calls)
  segments?: MessageSegment[];
  // Vault context attached to user messages
  context?: ChatContext;
  // Error message when stream fails
  error?: string;
  // Safety warnings from safety_warning events
  safety_warnings?: SafetyWarning[];
  // Token usage from message_delta
  token_breakdown?: TokenBreakdown;
  // Stop reason from message_delta
  stop_reason?: string;
  // Finish reason from history API (same as stop_reason but from persisted data)
  finish_reason?: string;
  // Source documents the agent analyzed (from history API)
  source_documents?: SourceDocument[];
  // Artifact IDs produced by this message
  artifact_ids?: string[];
  // User message — attached file names
  file_names?: string[];
  inline_file_names?: string[];
  // User message — request parameters
  requested_model?: string;
  requested_agent?: string;
}

// =============================================================================
// CONVERSATION
// =============================================================================

export interface Conversation {
  id: string;
  title: string;
  agent_id?: string;
  messages: Message[];
  created_at: string;
  updated_at: string;
  is_pinned: boolean;
  metadata?: ConversationMetadata;
}

export interface ConversationMetadata {
  total_messages?: number;
  last_message_preview?: string;
  tags?: string[];
}

// =============================================================================
// CHAT REQUESTS
// =============================================================================

export interface SendMessageRequest {
  content: string;
  agent_id?: string;
  model?: string;
  context?: ChatContext;
  /** Override conversation ID instead of using global currentConversationId (used by side peek) */
  conversation_id?: string;
  /** Internal: skip creating optimistic user message (used by editMessage to avoid duplicates) */
  _skipUserMessage?: boolean;
}

export interface InlineFile {
  filename: string;
  content_type: string;
  content_base64: string;
  size_bytes: number;
}

export interface ChatContext {
  vault_file_ids?: string[];
  file_names?: string[];
  vault_folder_paths?: string[];
  source_ids?: string[];
  artifact_ids?: string[];
  inline_files?: InlineFile[];
  previous_messages?: number;
  system_prompt?: string;
}

// =============================================================================
// STREAMING STATE — Content-Block Model
// =============================================================================

/** Token usage from message_delta */
export interface TokenBreakdown {
  input_tokens?: number;
  output_tokens?: number;
  reasoning_tokens?: number;
  total_tokens?: number;
  duration_ms?: number;
}

/** Source document that the agent had in context */
export interface SourceDocument {
  file_id: string;
  filename: string;
  content_type: string;
}

/** Safety warning accumulated during stream */
export interface SafetyWarning {
  type: string;
  message: string;
  severity: string;
  pii_types?: string[];
}

/** Reasoning stream state (from thinking blocks) */
export interface ReasoningState {
  isStreaming: boolean;
  content: string;
  chunks: string[];
  isExpanded: boolean;
  /** Individual reasoning blocks keyed by reasoning_id for inline rendering */
  blocks: Map<string, { content: string; isStreaming: boolean }>;
  /** The currently active reasoning block ID */
  activeBlockId: string | null;
}

/** Tool call source reference */
export interface ToolCallSource {
  title?: string;
  url?: string;
  domain?: string;
  document_id?: string;
}

/** Tool call state */
export interface ToolCallState {
  tool_id: string;
  tool_name: string;
  status: 'running' | 'completed' | 'failed';
  description?: string;
  reasoning?: string;
  context_message?: string;
  result_chunks: string[];
  result_preview?: string;
  error?: string;
  duration_ms?: number;
  started_at: string;
  completed_at?: string;
  sources?: ToolCallSource[];
  expression?: string;
  result?: string;
  /** Batch processing progress (from ping heartbeats) */
  progress?: {
    phase: 'planning' | 'extracting' | 'verifying' | 'synthesizing';
    completed: number;
    total: number;
    current_file?: string;
  };
}

/** Artifact state (from artifact content blocks) */
export interface StreamingArtifact {
  artifact_id: string;
  type: string;
  title: string;
  content: string;
  format: string;
  isStreaming: boolean;
  download_url?: string;
  preview_url?: string;
  size_bytes?: number;
}

/** Agent info from message_start */
export interface AgentInfo {
  agent_id?: string;
  agent_name?: string;
  industry?: string;
}

/** Plan checklist step (parsed from content markers or persisted metadata) */
export interface ChecklistStep {
  step_index: number;
  description: string;
  status: 'pending' | 'completed' | 'blocked';
  reason: string;
}

/** System state */
export interface SystemState {
  isStalled: boolean;
  lastPingSeq: number | null;
}

/** Ordered segment — tracks interleaved content and tool calls */
export type MessageSegment =
  | { type: 'content'; content: string }
  | { type: 'tool_call'; tool_id: string }
  | { type: 'reasoning'; reasoning_id: string };

/** Content block tracking during streaming */
export interface ActiveBlock {
  index: number;
  type: 'text' | 'thinking' | 'tool_use' | 'artifact';
  /** For tool_use blocks */
  tool_id?: string;
  tool_name?: string;
  /** For artifact blocks */
  artifact_id?: string;
}

/** Complete streaming state — Content-Block Model */
export interface StreamingState {
  // Core
  isStreaming: boolean;
  currentMessageId: string | null;
  streamedContent: string;
  streamId: string | null;

  // Content blocks — tracked by index
  activeBlocks: Map<number, ActiveBlock>;

  // Ordered segments — interleaved content blocks and tool calls
  segments: MessageSegment[];

  // Reasoning (from thinking blocks)
  reasoning: ReasoningState;

  // Tool use (from tool_use blocks)
  toolCalls: ToolCallState[];
  activeToolId: string | null;

  // Artifacts (from artifact blocks)
  artifacts: StreamingArtifact[];

  // Agent info (from message_start)
  agentInfo: AgentInfo | null;

  // Safety warnings (from safety_warning — accumulated)
  safetyWarnings: SafetyWarning[];

  // Model ID (from message_start)
  modelId: string | null;

  // Token usage (from message_delta)
  tokenBreakdown: TokenBreakdown | null;

  // Stop reason (from message_delta)
  stopReason: string | null;

  // Citations (from message_delta — resolved source references)
  citations: import('@/lib/streaming/types').Citation[];

  // System
  system: SystemState;

  // Pending title (for new conversations where title arrives before conversation is created)
  pendingTitle: { conversationId: string; title: string } | null;

  // Last SSE event ID for reconnection support
  lastEventId: string | null;

  // Timestamp when streaming started (for duration calculation)
  streamStartedAt: number | null;
}

// =============================================================================
// CHAT STORE
// =============================================================================

export interface ChatState {
  conversations: Map<string, Conversation>;
  currentConversationId: string | null;
  messagesByConversation: Map<string, Message[]>;
  streaming: StreamingState;
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  hasMoreConversations: boolean;
  conversationsCursor: string | null;
  rateLimitRetryAfter: number | null;
}

export interface ChatActions {
  // Conversation actions
  fetchConversations: (limit?: number) => Promise<void>;
  fetchMoreConversations: () => Promise<void>;
  createConversation: (title?: string, agentId?: string) => string;
  selectConversation: (conversationId: string | null) => void;
  deleteConversation: (conversationId: string) => Promise<void>;
  updateConversationTitle: (conversationId: string, title: string) => Promise<void>;
  setConversationTitleFromStream: (conversationId: string, title: string) => void;
  pinConversation: (conversationId: string, isPinned: boolean) => Promise<void>;

  // Message actions
  fetchMessages: (conversationId: string) => Promise<void>;
  sendMessage: (request: SendMessageRequest) => Promise<void>;
  editMessage: (messageId: string, newContent: string) => Promise<void>;
  regenerateMessage: (messageId: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;

  // Content streaming (batched via rAF)
  appendStreamChunk: (chunk: string) => void;

  // Reasoning actions (thinking blocks)
  appendReasoningChunk: (content: string) => void;
  completeReasoning: (fullText: string) => void;
  toggleReasoningExpanded: () => void;

  // Tool actions (tool_use blocks)
  startToolCall: (toolId: string, toolName: string, description?: string) => void;
  endToolCall: (toolId: string, success: boolean, resultPreview?: string, error?: string, durationMs?: number) => void;

  // Artifact streaming (artifact blocks)
  startArtifactStream: (artifactId: string, type: string, title: string, format: string) => void;
  appendArtifactChunk: (artifactId: string, content: string) => void;
  completeArtifact: (artifactId: string, downloadUrl: string, sizeBytes: number, format?: string) => void;
  addArtifact: (artifact: StreamingArtifact) => void;

  // Agent info (from message_start)
  setAgentInfo: (info: AgentInfo) => void;

  // Safety warnings (safety_warning)
  addSafetyWarning: (warning: SafetyWarning) => void;

  // Token breakdown (from message_delta)
  setTokenBreakdown: (breakdown: TokenBreakdown) => void;

  // Legacy compat
  addToolCall: (toolCall: { tool_id: string; tool_name: string; status: 'running' | 'completed' | 'failed'; input?: Record<string, unknown>; started_at: string; description?: string; reasoning?: string }) => void;
  updateToolCall: (toolId: string, updates: Partial<ToolCallState>) => void;

  // System actions
  setStalled: (isStalled: boolean) => void;
  setPing: (sequence: number) => void;

  // Stream lifecycle
  startStream: (streamId: string, messageId?: string) => void;
  finalizeStream: (messageId: string, fullContent: string) => void;
  cancelStream: () => Promise<void>;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type ChatStore = ChatState & ChatActions;

// =============================================================================
// INITIAL STATES
// =============================================================================

export const initialReasoningState: ReasoningState = {
  isStreaming: false,
  content: '',
  chunks: [],
  isExpanded: false,
  blocks: new Map(),
  activeBlockId: null,
};

export const initialSystemState: SystemState = {
  isStalled: false,
  lastPingSeq: null,
};

export const initialStreamingState: StreamingState = {
  isStreaming: false,
  currentMessageId: null,
  streamedContent: '',
  streamId: null,
  activeBlocks: new Map(),
  segments: [],
  reasoning: initialReasoningState,
  toolCalls: [],
  activeToolId: null,
  artifacts: [],
  agentInfo: null,
  safetyWarnings: [],
  modelId: null,
  tokenBreakdown: null,
  stopReason: null,
  citations: [],
  system: initialSystemState,
  pendingTitle: null,
  lastEventId: null,
  streamStartedAt: null,
};
