/**
 * Shared data used by the public Cyrenza Assistant stream and by persisted
 * conversation rendering. The actual SSE event contract lives in `sse.ts`.
 * Private pipeline concepts such as agents, tools, providers, reviewers and
 * execution plans are deliberately absent from the browser wire contract.
 */

/** Retained only so historical messages can render their former plan badge. */
export type PlanModePhase = 'off' | 'planning' | 'executing';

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
  // PROV (vault). The handle is tenant-bound and resolves server-side; raw
  // Vault file and chunk identifiers never cross the public wire.
  handle?: string;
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

export type AssistantPresentationColumn =
  import('@/lib/api/contract').ApiSchema<'AssistantPresentationColumnOut'>;
export type AssistantPresentationReference =
  import('@/lib/api/contract').ApiSchema<'AssistantPresentationReferenceOut'>;
export type AssistantPresentationRow =
  import('@/lib/api/contract').ApiSchema<'AssistantPresentationRowOut'>;
type AssistantPresentationSchema =
  import('@/lib/api/contract').ApiSchema<'AssistantPresentationOut'>;
type AssistantResultSchema =
  import('@/lib/api/contract').ApiSchema<'AssistantResultOut'>;

/**
 * The backend requires `kind` and `title`. openapi-typescript deliberately
 * emits response properties as optional in this project, so normalize the
 * public wire value once before it enters persisted UI state.
 */
export type AssistantPresentation = Omit<AssistantPresentationSchema, 'kind' | 'title'> & {
  kind: NonNullable<AssistantPresentationSchema['kind']>;
  title: string;
};

export function assistantPresentationsFromResults(
  results: readonly AssistantResultSchema[] | null | undefined,
): AssistantPresentation[] {
  return (results ?? []).flatMap((result) => {
    const presentation = result.presentation;
    if (
      result.kind !== 'presentation'
      || !presentation?.kind
      || typeof presentation.title !== 'string'
    ) {
      return [];
    }
    return [{
      ...presentation,
      presentation_id: presentation.presentation_id || result.result_id,
    } as AssistantPresentation];
  });
}

export interface RoutingCandidate {
  agent_id: string;
  agent_name: string;
  industry?: string;
  confidence: number;
  reason?: string;
}

export type PhaseType = 'gather' | 'analyze' | 'synthesize' | 'verify' | 'deliver';

export interface ExecutionPlanPhase {
  phase_id: string;
  phase_type: PhaseType;
  description: string;
  depends_on: string[];
}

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
  /** Tenant-scoped source handle resolved only by the authenticated backend. */
  handle?: string;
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
