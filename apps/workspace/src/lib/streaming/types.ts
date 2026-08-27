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
  | 'consultation_stop'
  // Structured-decision affordance (2026-05-11) — replaces prose-decision
  // anti-pattern. Backend emits options; FE renders ChoicePicker; user
  // clicks; structured answer flows back. See ChoiceEvent below.
  | 'choice'
  // Gate 9 chat-path reviewer verdict (2026-05-11). Fired between
  // message_delta and message_stop when the post-stream reviewer
  // returns within the BE's wait window. Carries the verdict so the
  // FE can attach a `chat_review` badge to the just-streamed message
  // without waiting for a conversation reload.
  | 'chat_review_verdict';

// --- 1. message_start ---

/**
 * Plan-mode phase. Lifted onto every assistant message_start so the FE can
 * render the right chrome (planning badge / executing badge / nothing) and
 * decide between the chat renderer and the plan-card renderer.
 */
export type PlanModePhase = 'off' | 'planning' | 'executing';

export interface MessageStartEvent extends BaseEvent {
  message: {
    id?: string;
    model: string;
    agent_id?: string;
    agent_name?: string;
    industry?: string;
    conversation_id?: string;
    thinking_enabled?: boolean;
    /**
     * `true` when this turn is part of a plan-mode arc (planning OR executing
     * phase). `false` for normal chat turns. Authoritative — never infer
     * plan-mode from text content alone.
     */
    plan_mode?: boolean;
    /**
     * Phase the agent is in for this turn. Stable across the whole turn
     * (server-side never flips mid-stream). Drives badge styling and
     * renderer selection.
     */
    plan_phase?: PlanModePhase;
  };
}

// --- 2. content_block_start ---

// 2026-05-10 — `artifact` block type removed. The backend deleted
// the parallel `artifact_block_start/stop` SSE path; the canonical
// surface for artifacts is the `tool_result` event for the matching
// `create_artifact` tool call. The variant is kept off the union to
// stop new consumers from accidentally listening for it.
export type ContentBlockType = 'text' | 'thinking' | 'tool_use';

export type ContentBlock =
  | { type: 'text' }
  | { type: 'thinking' }
  | {
      type: 'tool_use';
      id: string;
      name: string;
      description?: string;
      input?: Record<string, unknown>;
      /**
       * Backend-rendered narration template with empty-arg defaults
       * (v4 May 2026). Available IMMEDIATELY at content_block_start —
       * does not wait for input JSON to stream. `tool_executing` and
       * `tool_result` may refine the same field once placeholders can
       * be substituted from the parsed args.
       */
      display_label?: string;
    };

export interface ContentBlockStartEvent extends BaseEvent {
  index: number;
  content_block: ContentBlock;
}

// --- 3. content_block_delta ---
//
// 2026-05-10 — `artifact_content_delta` removed. The backend never
// emitted this delta type (verified via BE source grep — only the
// now-deleted `artifact_block_start/stop` events ever existed for
// artifacts). The variant was wired pre-emptively but no producer
// was ever built. Streaming artifact preview text flows through
// DocPanel state via the create_artifact tool_executing /
// tool_result events instead.

export type ContentDelta =
  | { type: 'text_delta'; text: string }
  | { type: 'thinking_delta'; thinking: string }
  | { type: 'input_json_delta'; partial_json: string }
  // v4 May 2026 — enriched citation lands the moment the backend's marker
  // buffer closes a marker (usually one beat before the matching superscript
  // arrives in a text_delta). See EnrichedCitation for the payload shape.
  | { type: 'citation_delta'; citation: EnrichedCitation };

/**
 * Enriched citation — v4 May 2026 wire contract.
 *
 * The backend now feeds `filename`, `section_path`, and a ≤200-char `preview`
 * directly with every PROV (vault) citation, so the FE can populate the side
 * panel without a follow-up REST call. Web + fact citations carry their
 * type-specific fields in the same envelope.
 *
 * `${kind}:${ordinal}` is the de-dup key. `marker_id` is the 12-char stable
 * hash backend uses to match a citation to its in-prose `[^N]` superscript;
 * the FE keys the citation map by the rendered footnote-ref string
 * (`[^1]`, `[^W2]`, `[^F3]`), not by `marker_id` — see
 * lib/conversation/enrichedCitations.ts.
 */
export interface EnrichedCitation {
  ordinal: number;
  marker_id: string;
  kind: 'prov' | 'web' | 'fact';
  source_type: 'vault' | 'web' | 'fact' | string;
  // PROV (vault)
  chunk_id?: string;
  /** INTERNAL — URL param only, never rendered as text. */
  source_file_id?: string;
  page?: number;
  filename?: string;
  /** e.g. "§ Operative Requirements" or "whole document". */
  section_path?: string;
  /** ≤200 chars, body text (no markers). */
  preview?: string;
  // WEB
  url?: string;
  url_hash?: string;
  domain?: string;
  title?: string;
  accessed_date?: string;
  published_at?: string;
  /** 1=primary, 2=secondary, 3=unclassified, 4=untrusted. */
  trust_tier?: WebTrustTier;
  // FACT
  fact_id?: string;
  source_id?: string;
  kind_subtype?: 'knowledge_graph' | 'answer_box' | 'aggregate' | string;
  /** When `true`, render grayed and non-clickable — provenance resolver
   *  could not bind the marker to a source. */
  orphan?: boolean;
}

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
    // The final reconciled citation array. Mid-stream the FE upserts via
    // `citation_delta`; `message_delta.citations` is the authoritative tail
    // and may include `orphan: true` entries for markers the resolver
    // couldn't bind. The legacy `Citation` shape (paragraph/source_index)
    // is kept here for stored history; new turns ship `EnrichedCitation`.
    citations?: Array<Citation | EnrichedCitation>;
  };
  usage: {
    input_tokens?: number;
    output_tokens?: number;
  };
  /**
   * Plan-mode checkpoint signal. `true` when the executing-phase turn ended
   * at a `## CHECKPOINT` heading and the agent is waiting for the user to
   * confirm or redirect. The FE uses this as the canonical trigger for the
   * confirm/redirect chip; relying on text-pattern detection alone would
   * false-positive on prose mentioning the word "checkpoint".
   */
  awaiting_checkpoint_confirmation?: boolean;
  /**
   * The ACTUAL model + provider that served the turn, post-fallback.
   * Added 2026-05-11 to fix the stale-model-label bug: `message_start`
   * carries the agent's CONFIGURED primary model (set before the first
   * provider call), but a fallback chain (Anthropic credit exhaustion →
   * OpenAI GPT-5.4 → Google Gemini) means the actual server is often
   * not the configured primary. The FE rebinds the header from these
   * fields so a fallback turn doesn't display as the wrong model.
   */
  model_used?: string;
  provider_used?: string;
  /**
   * Auxiliary context used for this turn. Rides the final frame so context
   * provenance survives both the live turn and conversation reload.
   */
  context_manifest?: import('@/stores/chat/types').ContextManifest;
}

// --- 6. message_stop ---

export type MessageStopEvent = BaseEvent;

// --- 7. ping ---

export interface PingEvent extends BaseEvent {
  sequence: number;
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

export interface AssistantPresentationColumn {
  key: string;
  label: string;
  align?: 'left' | 'right';
}

export interface AssistantPresentationReference {
  kind: 'vault_file';
  id: string;
  title: string;
}

export interface AssistantPresentationRow {
  id?: string;
  href?: string;
  reference?: AssistantPresentationReference;
  values: Record<string, string | number | boolean | null>;
}

/**
 * The only customer-facing structured projection a tool may stream. Raw tool
 * data remains backend/model-facing. The renderer intentionally supports one
 * restrained collection/comparison grammar rather than per-tool cards.
 */
export interface AssistantPresentation {
  presentation_id?: string;
  kind: 'collection' | 'comparison';
  title: string;
  summary?: string;
  columns: AssistantPresentationColumn[];
  rows: AssistantPresentationRow[];
  empty_message?: string;
}

export interface AssistantArtifactProjection {
  artifact_id: string;
  title: string;
  format: string;
  filename: string;
  download_url: string;
  size_bytes: number;
  artifact_type: string;
  material_state: 'conversation_working_material' | 'authoritative_deal_work';
  synthesis?: import('@/lib/api/types').ArtifactSynthesis;
}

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
  /**
   * Backend-rendered single-line label for the bullet ("Searching the web
   * for 'closing conditions'"). The working log renders ONLY this — no
   * separate result line, no JSON output. v4 May 2026.
   */
  display_label?: string;
  presentation?: AssistantPresentation;
  /** Deliberate document projection from professional_production only. */
  artifact?: AssistantArtifactProjection;
}

// --- 10b. tool_executing ---
// Emitted between content_block_start (tool_use) and content_block_stop.
// Marks the moment the tool actually begins execution on the backend,
// as opposed to when the LLM declared the tool use.
// v4 May 2026 — now carries `input` (full args, no longer empty), plus a
// pre-rendered `display_label` and `started_at` timestamp.

export interface ToolExecutingEvent extends BaseEvent {
  /** Matches the tool_use block's ID from content_block_start */
  tool_use_id: string;
  tool_name: string;
  /** Full input args. Empty on content_block_start; populated here. */
  input?: Record<string, unknown>;
  /** Backend-rendered humanised label, e.g. "Searching the web for ...". */
  display_label?: string;
  /** ISO timestamp marking the moment the tool task starts on the backend. */
  started_at?: string;
}

// --- 10c. tool_progress ---
// Durable staged progress for long-running domain tools. `phase` is a stable,
// tool-specific short string; `percent` and `message` are optional.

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

export type RuntimeConnectorType = 'costar';

export interface CitationReference {
  marker: string;
  source_id: string;
  title: string;
  source_type:
    | 'document'
    | 'web'
    | 'database'
    | 'knowledge_base'
    | 'runtime_realestate';
  location: SourceLocation;
  deep_link_uri?: string;
  // --- web-citation only (v4 late-April 2026) ---
  trust_tier?: WebTrustTier;
  trust_label?: WebTrustLabel;
  /** For [WEB:url_hash:domain:YYYY-MM-DD] markers */
  domain?: string;
  published_at?: string;
  /** Resolved web URL (web citations) */
  url?: string;
  /** Property identifier (for [COSTAR:property_id:as_of_date]) */
  property_id?: string;
  /** The live date the CoStar datum was fetched at. */
  as_of_date?: string;
  /** The runtime connector that produced this citation */
  connector?: RuntimeConnectorType;
  // ─── Enriched fields (v4 May 2026 citation contract) ──────────────────
  // Populated by lib/conversation/enrichedCitations.projectEnrichedCitation
  // when the source was an `EnrichedCitation`. The renderer / panel read
  // these directly so we don't have to encode/decode them through legacy
  // fields like `location.text_excerpt`. All optional — legacy citations
  // (stored history with paragraph/source_index) leave them undefined.
  /** Backend marker kind. Stable across the turn. */
  kind?: 'prov' | 'web' | 'fact';
  /** Vault filename (PROV). Distinct from `title` so the panel can apply
   *  filename-specific styling (mono, file icon) without sniffing. */
  filename?: string;
  /** e.g. "§ Operative Requirements". Backend sends "whole document"
   *  when the citation covers the full file — store `null`/absent in
   *  that case so the panel can omit the subheader. */
  section_path?: string;
  /** ≤200-char body text, exactly what the panel and the tooltip render. */
  preview?: string;
  /** Vault file UUID. Passed to openDocPanel; never rendered as text. */
  source_file_id?: string;
  /** Vault chunk UUID. Internal handle; never rendered as text. */
  chunk_id?: string;
  /** Structured-fact subtype (knowledge_graph / answer_box / aggregate). */
  kind_subtype?: string;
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

// --- 19. choice (2026-05-11 — structured-decision affordance) ---
//
// Replaces the prose-decision anti-pattern: the model used to write
// "should I draft this as seller-protective or balanced?" and the
// user typed a free-text answer the model had to interpret. The
// `choice` SSE event carries structured options; the FE renders the
// ChoicePicker; the user clicks one; a structured answer flows back.
//
// Stop letting the model own flow.

export interface ChoiceOption {
  id: string;
  label: string;
  /** Optional one-line context shown beneath the option label. */
  description?: string;
}

export interface ChoiceEvent extends BaseEvent {
  /**
   * Stable identifier the BE uses to correlate the user's pick with
   * the in-flight decision (e.g. "aurora.cap_position"). The FE
   * echoes it back so the agent can branch on it.
   */
  choice_id: string;
  prompt_text: string;
  options: ChoiceOption[];
  /** Marks one option as the recommended default. FE highlights but
   * does not auto-click. */
  default_option_id?: string | null;
  /** When True the FE shows a "type a different answer" textarea
   * beneath the buttons. Default false — buttons ARE the contract. */
  allow_freeform?: boolean;
  /** When set the FE shows a countdown and auto-picks the default
   * when it expires. Null means interactive (no auto-pick). */
  timeout_seconds?: number | null;
  action_kind?: 'answer' | 'choice' | 'confirmation' | 'upload' | 'approval';
  reason?: 'missing_evidence' | 'material_choice' | 'accepted_risk' | 'reserved_authority' | 'clarification';
  required_document_kinds?: string[];
  accepted_extensions?: string[];
  multiple?: boolean;
  target?: Record<string, unknown>;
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
