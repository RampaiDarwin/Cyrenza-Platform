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
  FactReference,
  ConsultationReference,
  RoutingCandidate,
  PhaseType,
  ExecutionPlanPhase,
  AssistantPresentation,
} from '@/lib/streaming/types';
import type { ArtifactSynthesis } from '@/lib/api/types';
import type { ApiSchema } from '@/lib/api/contract';

export type { PlanStep, PlanStepStatus, CitationReference, FactReference, ConsultationReference, RoutingCandidate, ProvenanceSource, PhaseType, AssistantPresentation };
export type { ArtifactSynthesis };

// =============================================================================
// MESSAGE
// =============================================================================

export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageStatus = 'sending' | 'sent' | 'failed' | 'streaming';

export interface Message {
  message_id: string;
  /** Local React identity retained when the temporary stream ID is committed. */
  render_key?: string;
  conversation_id: string;
  role: MessageRole;
  content: string;
  created_at: string;
  status: MessageStatus;
  metadata?: MessageMetadata & {
    /** v4 May 2026 — enriched per-marker citations (raw wire shape).
     *  Persisted at stream finalize; rebuilt into a `[^N]`-keyed
     *  CitationReference map on render. See lib/conversation/enrichedCitations. */
    enriched_citations?: import('@/lib/streaming/types').EnrichedCitation[];
  };
}

export interface MessageMetadata {
  stale?: boolean | null;
  stale_reason?: string | null;
  agent_id?: string;
  agent_name?: string;
  agent_type?: string;
  industry?: string;
  model?: string;
  tokens_used?: number;
  duration_ms?: number;
  work_notes?: string[];
  sources?: ProvenanceSource[];
  citations?: CitationReference[];
  // v4 late-April 2026 (Tranche 11/12) — new marker formats.
  // `[FACT:...]` → structured fact citations rendered as [F1] with a
  // dedicated Key Facts appendix.
  fact_citations?: FactReference[];
  // `[CONSULT:...]` → agent-to-agent consultation citations rendered as [C1]
  // with a dedicated Consulted Specialists appendix.
  consult_citations?: ConsultationReference[];
  // Workflow phase outputs (when message contains phase results)
  phase_outputs?: Record<string, unknown>;
  // Persisted streaming indicators (survive after stream ends)
  tool_calls?: { tool_id: string; tool_name: string; status: 'pending' | 'running' | 'completed' | 'failed'; display_label?: string; description?: string; reasoning?: string; result_preview?: string; error?: string; duration_ms?: number; input?: Record<string, unknown>; output?: string; full_size_bytes?: number; presentation?: AssistantPresentation }[];
  presentations?: AssistantPresentation[];
  artifacts?: {
    artifact_id: string;
    type: string;
    title: string;
    format: string;
    download_url?: string;
    size_bytes?: number;
    actions?: Array<'save_to_vault' | 'connect_to_deal'>;
    synthesis?: ArtifactSynthesis;
  }[];
  // Agent info (from message_start — persisted so users can review after stream ends)
  agent_info?: {
    agent_id?: string;
    agent_name?: string;
    industry?: string;
  };
  // Reasoning disclosure (from thinking blocks — collapsible disclosure).
  // Legacy messages persisted a single concatenated string; v4 persists a
  // per-block map `{ "reasoning-0": "...", ... }` keyed by segment id.
  reasoning?: string | { [k: string]: string };
  reasoning_label?: string;
  reasoning_type?: string;
  reasoning_tokens?: number;
  // Plan checklist (parsed from [STEP:], [DONE:], [BLOCKED:] markers in content)
  plan_steps?: ChecklistStep[];
  // Ordered segments for interleaved rendering (content blocks + tool calls)
  segments?: MessageSegment[];
  // Vault context attached to user messages
  context?: ChatContext;
  // Error message when stream fails
  error?: string;
  // Whether the error is recoverable (show retry button)
  recoverable?: boolean;
  // Whether the content is a partial response (stream interrupted)
  partial?: boolean;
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
  // v4 April 2026 — persisted orchestration state (survives across sessions)
  orchestration_state?: OrchestrationState;
  // v4 April 2026 — provider failover notice for this message
  provider_switch?: ProviderSwitchNotice;
  // v4 April 2026 — approval gate history (summary + decision) for audit
  // v4 April 2026 (Cap 6) — nested consultation sub-calls (agent-to-specialist)
  consultations?: ConsultationState[];
  // Plan mode (May 2026) — persisted so the FE can re-render plan cards and
  // the planning/executing badge from conversation history without having to
  // re-derive phase from text content.
  plan_mode?: boolean;
  plan_phase?: import('@/lib/streaming/types').PlanModePhase;
  // Set on the message_delta of an executing-phase turn that halted at a
  // `## CHECKPOINT` heading. Drives the inline confirm/redirect chip.
  awaiting_checkpoint_confirmation?: boolean;
  // 2026-05-11 — `audience_variants` metadata field removed along
  // with the audience-variants feature. The plumbing existed end-
  // to-end but had no composer-side UI affordance to populate
  // ``requested_audience_variants``, so it never fired in
  // production. Deleted per CLAUDE.md principle #1.
}

/**
 * Pending structured-decision choice (2026-05-11). When the backend
 * emits a `choice` SSE event, the FE stores the payload here and
 * renders `<ChoicePicker>` beneath the paused assistant message.
 * On user pick, the chat store submits the next turn with the
 * choice_id + selected option_id as structured metadata.
 */
export interface PendingChoice {
  choice_id: string;
  prompt_text: string;
  options: Array<{ id: string; label: string; description?: string }>;
  default_option_id: string | null;
  allow_freeform: boolean;
  timeout_seconds: number | null;
  action_kind?: 'answer' | 'choice' | 'confirmation' | 'upload' | 'approval';
  reason?: 'missing_evidence' | 'material_choice' | 'accepted_risk' | 'reserved_authority' | 'clarification';
  required_document_kinds: string[];
  accepted_extensions: string[];
  multiple: boolean;
  target: Record<string, unknown>;
  /** Conversation that owns this pending choice. */
  conversation_id: string | null;
  /** Message the choice card hangs beneath. */
  message_id: string | null;
  requested_at: string;
}

// =============================================================================
// CONVERSATION
// =============================================================================

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  created_at: string;
  updated_at: string;
  deal_id?: string | null;
  collection_id?: string | null;
  tabular_id?: string | null;
  is_pinned: boolean;
  is_archived?: boolean;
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
  context?: ChatContext;
  /** Active CRE Deal. The backend validates access and stores it on the conversation. */
  deal_id?: string;
  /** Optional Collection continuity, validated by the backend. */
  collection_id?: string;
  /** Current Tabular focus; internal authority is resolved by the backend. */
  tabular_context?: ApiSchema<'AssistantTabularContext'> | null;
  /** Override conversation ID instead of using global currentConversationId (used by side peek) */
  conversation_id?: string;
  /** Internal: skip creating optimistic user message (used by editMessage to avoid duplicates) */
  _skipUserMessage?: boolean;
  // ===========================================================================
  // 2026-05-11 — structured-decision choice response.
  // When the BE emits a `choice` SSE event and the user clicks a
  // ChoicePicker option, submitChoice() forwards the structured pick
  // here. The BE branches on `choice_id` + `option_id`; the model
  // receives the human-readable label as the user message.
  // ===========================================================================
  choice_response?: {
    choice_id: string;
    option_id: string;
    freeform_text?: string;
  };
  // 2026-05-11 — `requested_audience_variants` removed (CLAUDE.md
  // principle #1: feature was plumbed end-to-end with no UI
  // affordance and never fired in production).
}

export interface InlineFile {
  filename: string;
  content_type: string;
  content_base64: string;
  size_bytes: number;
}

export interface ChatContext {
  vault_file_ids?: string[];
  vault_folder_ids?: string[];
  file_names?: string[];
  inline_file_names?: string[];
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
  status: 'pending' | 'running' | 'completed' | 'failed';
  /**
   * Backend-rendered single-line bullet label, populated from
   * tool_executing / tool_result events. Replaces ad-hoc per-tool string
   * building. Source: cyrenza/pipeline/tool_display.py. v4 May 2026.
   *
   * Render this directly when present; fall back to a humanised tool_name
   * placeholder during the brief window between content_block_start and
   * tool_executing.
   */
  display_label?: string;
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
  /** Full tool input (from tool_result event) */
  input?: Record<string, unknown>;
  /** Full tool output content (from tool_result event) */
  output?: string;
  /** Actual size of full output when truncated (from tool_result full_size_bytes) */
  full_size_bytes?: number;
  presentation?: AssistantPresentation;
  /**
   * Durable progress from typed `tool_progress` events emitted by long-running
   * CRE domain tools.
   */
  stagedProgress?: {
    phase: string;
    percent?: number;
    message?: string;
  };
  /**
   * v4 April 2026 — set when this tool_use spawned a nested consultation
   * (a specialist agent delegation). When present the raw tool_use block
   * is hidden in favor of the consultation bubble.
   */
  parent_tool_use_id?: string;
}

/** Nested consultation state (sub-specialist delegation, v4 April 2026) */
export type ConsultationStatus = 'running' | 'completed' | 'timeout' | 'failed';

export interface ConsultationState {
  consultation_id: string;
  parent_tool_use_id?: string;
  specialist_agent_id: string;
  specialist_agent_name: string;
  sub_question: string;
  status: ConsultationStatus;
  /** Streamed reasoning/answer chunks — concatenated */
  streamed_content: string;
  /** Finalized summary (from consultation_stop) */
  answer_summary?: string;
  confidence?: number;
  caveats?: string[];
  duration_ms?: number;
  error_message?: string;
  started_at: string;
  completed_at?: string;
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
  actions?: Array<'save_to_vault' | 'connect_to_deal'>;
  /**
   * Synthesis metadata from the governed production result. Legacy persisted
   * create_artifact streams use the same field during history replay.
   */
  synthesis?: ArtifactSynthesis;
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
  | { type: 'reasoning'; reasoning_id: string }
  | { type: 'consultation'; consultation_id: string };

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

/** Orchestration phase tracking (from execution_plan + phase_start/complete) */
export type OrchestrationPhaseStatus = 'pending' | 'running' | 'complete' | 'failed';

export interface OrchestrationPhase {
  phase_id: string;
  phase_type: PhaseType;
  description: string;
  depends_on: string[];
  status: OrchestrationPhaseStatus;
  duration_ms?: number;
  summary?: string;
}

export interface OrchestrationState {
  phases: OrchestrationPhase[];
  complexity_score: number;
  plan_summary: string;
  completed_count: number;
  total_count: number;
}

/** Token budget warning (context window approaching limit) */
export interface TokenBudgetWarning {
  used_tokens: number;
  budget: number;
  usage_pct: number;
}

/** Provider switch notice (LLM failover) */
export interface ProviderSwitchNotice {
  from_provider: string;
  to_provider: string;
  to_model: string;
  reason: string;
}

/** Complete streaming state — Content-Block Model */
export interface StreamingState {
  // Core
  isStreaming: boolean;
  currentMessageId: string | null;
  streamedContent: string;
  streamId: string | null;

  // Per-stream control state. Previously lived as `let` closure vars
  // inside `sendMessage` (Option C refactor 2026-05-10). Pulled onto
  // store state so the SSE handler set can be reasoned about without
  // tracing closures through 1,000-line orchestrator scope. Reset on
  // every new stream via `startStream`.
  /**
   * Server-assigned message id from `message_start`. Falls back to the
   * temp `assistantMessageId` until it lands. Read by ``finalizeStream``
   * and the partial-on-abort path.
   */
  serverMessageId: string | undefined;
  /**
   * Guards against duplicate conversation-id migration when both
   * `message_start` and `conversation_title` carry the real id (race
   * window during temp → real id swap).
   */
  conversationMigrated: boolean;
  /**
   * One-shot guard: on first transient SSE drop we attempt a
   * Last-Event-ID resume. If that resume itself errors, we fall through
   * to terminal-error handling rather than retrying forever.
   */
  resumeAttempted: boolean;

  // Content blocks — tracked by index
  activeBlocks: Map<number, ActiveBlock>;

  // Ordered segments — interleaved content blocks and tool calls
  segments: MessageSegment[];

  // Reasoning (from thinking blocks)
  reasoning: ReasoningState;

  // Tool use (from tool_use blocks)
  toolCalls: ToolCallState[];
  activeToolId: string | null;

  // Explicit customer-facing projections returned by authoritative tools.
  // These are independent from working-log visibility: silent tools can still
  // render a professional collection without exposing orchestration details.
  presentations: AssistantPresentation[];

  // Customer-facing progress for the current response.

  // Nested consultations (from consultation_start/delta/stop events)
  consultations: ConsultationState[];

  // Artifacts (from artifact blocks)
  artifacts: StreamingArtifact[];

  // Agent info (from message_start)
  agentInfo: AgentInfo | null;

  // Agent routing info (from agent_routed — before message_start)
  agentRouting: {
    agent_id: string;
    agent_name: string;
    industry: string;
    confidence: number;
    source: 'embedding' | 'keyword' | 'llm' | 'explicit' | 'workspace_default' | 'fallback' | 'conversation_continuation';
    reason: string;
    /** v4 late-April 2026 — confidence tier for badge styling */
    confidence_tier?: 'high' | 'medium' | 'low';
    /** v4 late-April 2026 — routing version (for drift debugging) */
    routing_version?: string;
    /** v4 late-April 2026 — top candidates for "why this agent?" drawer */
    candidates?: Array<{ agent_id: string; agent_name: string; confidence: number }>;
  } | null;

  // v4 late-April 2026 — routing_ambiguous: stream is paused awaiting a user
  // pick. When non-null, render a disambiguation picker; on pick, cancel and
  // re-submit with explicit `agent_id`. The server accepts the top candidate
  // after `timeout_seconds`.
  routingAmbiguous: {
    candidates: RoutingCandidate[];
    suggested_prompt?: string;
    timeout_seconds?: number;
    received_at: number;
  } | null;

  // Safety warnings (from safety_warning — accumulated)
  safetyWarnings: SafetyWarning[];

  // Model ID — sourced from message_start (configured primary) then
  // overridden by message_delta's `model_used` (actual served model
  // after any fallback). 2026-05-11.
  modelId: string | null;


  // Token usage (from message_delta)
  tokenBreakdown: TokenBreakdown | null;

  // Stop reason (from message_delta)
  stopReason: string | null;

  // Citations (from message_delta — resolved source references)
  citations: import('@/lib/streaming/types').Citation[];

  // v4 May 2026 — enriched per-marker citations, upserted mid-stream by
  // `citation_delta` events and reconciled by the final `message_delta`.
  // Keyed by `${kind}:${ordinal}` in the array via stable order, but
  // consumers project this into a Map keyed by the rendered footnote-ref
  // string (`[^1]`, `[^W2]`, `[^F3]`) via lib/conversation/enrichedCitations.
  // Separate from `citations` above so legacy paragraph/source_index
  // citations (stored history) keep their existing shape.
  enrichedCitations: import('@/lib/streaming/types').EnrichedCitation[];

  // System
  system: SystemState;

  // Orchestration (multi-phase execution — only present for complex requests)
  orchestration: OrchestrationState | null;

  // Token budget warning (context window approaching limit)
  tokenBudgetWarning: TokenBudgetWarning | null;

  // Provider switch notice (LLM failover during this stream)
  providerSwitch: ProviderSwitchNotice | null;

  // 2026-05-11 — structured-decision choice awaiting user pick.
  // When present, the FE renders a ChoicePicker beneath the paused
  // assistant message. Replaces prose-decision anti-pattern.
  pendingChoice: PendingChoice | null;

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
  composerDrafts: Map<string, string>;
  conversations: Map<string, Conversation>;
  currentConversationId: string | null;
  messagesByConversation: Map<string, Message[]>;
  streaming: StreamingState;
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  hasMoreConversations: boolean;
  conversationsPage: number;
  conversationsPageSize: number;
  rateLimitRetryAfter: number | null;
}

export interface ChatActions {
  setComposerDraft: (conversationId: string | null, value: string) => void;
  // Conversation actions
  fetchConversations: (limit?: number) => Promise<void>;
  fetchMoreConversations: () => Promise<void>;
  removeUnavailableConversation: (conversationId: string) => void;
  createConversation: (title?: string, context?: { collection_id?: string | null; deal_id?: string | null }) => string;
  selectConversation: (conversationId: string | null) => void;
  deleteConversation: (conversationId: string) => Promise<void>;
  updateConversationTitle: (conversationId: string, title: string) => Promise<void>;
  setConversationTitleFromStream: (conversationId: string, title: string) => void;
  pinConversation: (conversationId: string, isPinned: boolean) => Promise<void>;

  // Message actions
  fetchMessages: (conversationId: string) => Promise<void>;
  sendMessage: (request: SendMessageRequest) => Promise<void>;
  editMessage: (messageId: string, newContent: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;

  // Content streaming (batched via rAF)
  appendStreamChunk: (chunk: string) => void;

  // Reasoning actions (thinking blocks)
  appendReasoningChunk: (content: string) => void;
  completeReasoning: (fullText: string) => void;
  toggleReasoningExpanded: () => void;

  // Tool actions (tool_use blocks)
  startToolCall: (
    toolId: string,
    toolName: string,
    description?: string,
    displayLabel?: string,
  ) => void;
  markToolExecuting: (toolUseId: string) => void;
  endToolCall: (toolId: string, success: boolean, resultPreview?: string, error?: string, durationMs?: number) => void;

  // Artifact streaming (artifact blocks)
  startArtifactStream: (artifactId: string, type: string, title: string, format: string) => void;
  appendArtifactChunk: (artifactId: string, content: string) => void;
  completeArtifact: (artifactId: string, downloadUrl: string, sizeBytes: number, format?: string) => void;
  addArtifact: (artifact: StreamingArtifact) => void;
  /**
   * Attach final production metadata to an existing streaming artifact.
   */
  updateArtifactMetadata: (
    artifactId: string,
    updates: Partial<Pick<StreamingArtifact, 'synthesis' | 'download_url' | 'size_bytes' | 'actions'>>,
  ) => void;

  // Agent info (from message_start)
  setAgentInfo: (info: AgentInfo) => void;

  // Safety warnings (safety_warning)
  addSafetyWarning: (warning: SafetyWarning) => void;

  // Token breakdown (from message_delta)
  setTokenBreakdown: (breakdown: TokenBreakdown) => void;

  // Orchestration (execution_plan, phase_start, phase_complete)
  setOrchestrationPlan: (phases: import('@/lib/streaming/types').ExecutionPlanPhase[], complexityScore: number, summary: string) => void;
  updatePhaseStatus: (phaseId: string, status: OrchestrationPhaseStatus, durationMs?: number, summary?: string) => void;

  // Informational events
  setTokenBudgetWarning: (warning: TokenBudgetWarning) => void;
  setProviderSwitch: (notice: ProviderSwitchNotice) => void;

  // v4 late-April 2026 — routing_ambiguous (disambiguation picker)
  setRoutingAmbiguous: (
    state: {
      candidates: RoutingCandidate[];
      suggested_prompt?: string;
      timeout_seconds?: number;
    } | null,
  ) => void;

  // v4 late-April 2026 — tool_progress (staged progress for long-running tools)
  setToolProgress: (
    toolUseId: string,
    progress: { phase: string; percent?: number; message?: string },
  ) => void;

  // 2026-05-11 — structured-decision choice (N-way picker).
  setPendingChoice: (choice: PendingChoice | null) => void;
  submitChoice: (optionId: string, freeformText?: string) => Promise<void>;

  // Legacy compat
  addToolCall: (toolCall: { tool_id: string; tool_name: string; status: 'pending' | 'running' | 'completed' | 'failed'; input?: Record<string, unknown>; started_at: string; description?: string; reasoning?: string; display_label?: string }) => void;
  updateToolCall: (toolId: string, updates: Partial<ToolCallState>) => void;
  /**
   * Append a chunk to a tool's `result_chunks` accumulator. Existed inline
   * on the store since the v3 streaming spec but is currently unwired to any
   * SSE handler — the v4 protocol delivers tool output as a single
   * `tool_result.output` payload, not a chunked stream. Kept on the
   * interface so the toolCalls slice file lines up 1:1 with the inline
   * actions it replaced; safe to delete once the v3-shaped streaming path
   * is verified retired.
   */
  appendToolResult: (toolId: string, content: string) => void;

  // System actions
  setStalled: (isStalled: boolean) => void;
  setPing: (sequence: number) => void;

  // Stream lifecycle
  startStream: (streamId: string, messageId?: string) => void;
  finalizeStream: (messageId: string, fullContent: string) => void;
  cancelStream: () => Promise<void>;

  // Boot-time recovery — reads the localStorage breadcrumb left by an
  // in-flight stream (if the previous session crashed / reloaded mid-turn)
  // and reconciles against the backend's incremental snapshot. Idempotent
  // and silently no-ops when no breadcrumb exists.
  recoverActiveStream: () => Promise<void>;

  // State actions
  setError: (error: string | null) => void;
  reset: (options?: { preserveStreamRecovery?: boolean }) => void;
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
  // Per-stream control state — see StreamingState definition.
  serverMessageId: undefined,
  conversationMigrated: false,
  resumeAttempted: false,
  activeBlocks: new Map(),
  segments: [],
  reasoning: initialReasoningState,
  toolCalls: [],
  activeToolId: null,
  presentations: [],
  consultations: [],
  artifacts: [],
  agentInfo: null,
  agentRouting: null,
  routingAmbiguous: null,
  safetyWarnings: [],
  modelId: null,
  tokenBreakdown: null,
  stopReason: null,
  citations: [],
  enrichedCitations: [],
  orchestration: null,
  tokenBudgetWarning: null,
  providerSwitch: null,
  pendingChoice: null,
  system: initialSystemState,
  pendingTitle: null,
  lastEventId: null,
  streamStartedAt: null,
};
