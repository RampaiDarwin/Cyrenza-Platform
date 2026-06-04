/**
 * Cyrenza Matters Types — Phase H (2026-05).
 *
 * The "matter" is the unit of dynamic work — an engagement (litigation,
 * deal, property, claim, engagement, project, campaign). One owning agent,
 * one workplan, many conversations, async cycles.
 *
 * All shapes mirror the backend payloads for `/v1/matters/*` endpoints.
 */

// =============================================================================
// MATTER PRIMITIVE
// =============================================================================

/** Industry-adaptive entity kinds. Backend accepts any of these. */
export type MatterEntityType =
  | 'matter' // legal
  | 'deal' // finance
  | 'property' // real estate
  | 'claim' // insurance
  | 'engagement' // consulting
  | 'campaign' // marketing
  | 'project'; // ops

export type MatterStatus = 'active' | 'paused' | 'closed' | 'archived';
export type MatterPriority = 'low' | 'normal' | 'high';

export interface Matter {
  id: string;
  tenant_id: string;
  workspace_id: string;
  entity_type: MatterEntityType;
  entity_id: string;
  name: string;
  /** Phase H.5 — primary owning agent. Drives chat routing under the matter. */
  assigned_agent_id: string;
  status: MatterStatus;
  priority: MatterPriority;
  closed_at?: string | null;
  async_work_enabled: boolean;
  proactive_surfacing_enabled: boolean;
  quiet_hours_start_utc: number;
  quiet_hours_end_utc: number;
  max_proactive_messages_per_day: number;
  last_user_touch_at?: string | null;
  last_agent_touch_at?: string | null;
  last_proactive_message_at?: string | null;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// WORKPLAN
// =============================================================================

export type WorkplanItemStatus =
  | 'open'
  | 'blocked'
  | 'in_progress'
  | 'done'
  | 'parked';

export interface WorkplanItem {
  item_id: string;
  description: string;
  status: WorkplanItemStatus;
  deadline?: string | null;
}

export interface WorkplanBlocker {
  blocker_id: string;
  description: string;
  since: string;
  source?: string;
}

export interface WorkplanDecision {
  decision_id: string;
  decision: string;
  rationale?: string;
  made_at: string;
}

export interface WorkplanDeadline {
  deadline_id: string;
  what: string;
  when_utc: string;
  source?: string;
}

export interface MatterWorkplan {
  summary: string;
  next_planned_move: string;
  open_items: WorkplanItem[];
  blockers: WorkplanBlocker[];
  decisions: WorkplanDecision[];
  upcoming_deadlines: WorkplanDeadline[];
  /**
   * Optimistic-locking revision. Bumped server-side on every workplan
   * update. Compare to `MessageRow.matter_revision_at_write` to compute
   * staleness for any persisted assistant turn under this matter.
   */
  revision: number;
}

// =============================================================================
// REASSIGNMENT SUGGESTION (read-only drift signal)
// =============================================================================

export interface ReassignmentSuggestion {
  matter_id: string;
  current_agent_id: string;
  suggested_agent_id: string;
  consultations_to_suggested: number;
  consultations_total: number;
  ratio: number;
  window_days: number;
  reason: string;
}

// =============================================================================
// MATTER DETAIL VIEW
// =============================================================================

export interface MatterRecentConversation {
  conversation_id: string;
  title?: string | null;
  last_touched_at: string;
  touch_count: number;
}

export interface MatterRecentArtifact {
  artifact_id: string;
  title: string;
  format: string;
  created_at: string;
}

export interface MatterRecentVaultFile {
  file_id: string;
  name: string;
  uploaded_at: string;
  uploaded_by?: string | null;
}

export interface MatterDelegatedWorkItem {
  consultation_id: string;
  to_agent: string;
  sub_question?: string;
  status: 'running' | 'completed' | 'timeout' | 'failed';
  started_at: string;
}

export interface MatterDetail {
  matter: Matter;
  workplan: MatterWorkplan;
  recent_conversations: MatterRecentConversation[];
  recent_artifacts: MatterRecentArtifact[];
  recent_vault_files: MatterRecentVaultFile[];
  delegated_work_in_flight: MatterDelegatedWorkItem[];
  top_memories_count: number;
  reassignment_suggestion: ReassignmentSuggestion | null;
}

// =============================================================================
// LIST / FILTERS
// =============================================================================

export interface MatterListParams {
  status?: MatterStatus;
  assigned_agent_id?: string;
  entity_type?: MatterEntityType;
  limit?: number;
}

// =============================================================================
// REASSIGN REQUEST
// =============================================================================

export interface MatterReassignRequest {
  assigned_agent_id: string;
  reason?: string;
}

export interface MatterReassignResponse {
  matter_id: string;
  prior_agent: string;
  assigned_agent_id: string;
  reason?: string;
}

// =============================================================================
// SETTINGS PATCH (subset of fields user can mutate)
// =============================================================================

export interface MatterSettingsPatch {
  async_work_enabled?: boolean;
  proactive_surfacing_enabled?: boolean;
  quiet_hours_start_utc?: number;
  quiet_hours_end_utc?: number;
  max_proactive_messages_per_day?: number;
  status?: MatterStatus;
  priority?: MatterPriority;
}

// =============================================================================
// PROACTIVE MESSAGES (inbox)
// =============================================================================

export interface ProactiveMessage {
  id: string;
  matter_id: string;
  matter_name?: string;
  trigger_kind: string;
  proactive_message_text: string;
  surfaced_via?: string | null;
  acked_at?: string | null;
  acked_by?: string | null;
  created_at: string;
  /** Convenience — derived FE-side from acked_at presence. */
  unread?: boolean;
}

export interface ProactiveMessageListParams {
  only_unread?: boolean;
  days?: number;
  limit?: number;
}

// =============================================================================
// STALENESS REPORT (per-message)
// =============================================================================

export type StalenessReasonCode =
  | 'deadline_moved_into_48h'
  | 'new_blocker_added'
  | 'new_decision_recorded'
  | 'open_item_closed'
  | 'memory_correction_after_write'
  | 'revision_delta';

export interface StalenessReason {
  code: StalenessReasonCode;
  description: string;
}

export interface StalenessReport {
  message_id: string;
  is_stale: boolean;
  reasons: StalenessReason[];
  revision_at_write: number | null;
  current_revision: number | null;
  revision_delta: number;
}

export interface ReEvaluateResponse {
  queued_job_id: string;
  parent_message_id: string;
  matter_id: string;
  status: 'queued';
}

// =============================================================================
// ADMIN ASYNC-WORK
// =============================================================================

export type AsyncWorkStatus =
  | 'pending'
  | 'claimed'
  | 'in_progress'
  | 'completed'
  | 'failed'
  | 'parked';

export interface AsyncWorkQueueItem {
  id: string;
  tenant_id: string;
  matter_id: string;
  agent_id: string;
  trigger_kind: string;
  trigger_payload?: Record<string, unknown>;
  status: AsyncWorkStatus;
  claimed_by?: string | null;
  claimed_at?: string | null;
  completed_at?: string | null;
  claim_after_at?: string | null;
  attempts: number;
  max_attempts: number;
  last_error?: string | null;
  initiative_decision_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AsyncWorkDecision {
  id: string;
  tenant_id: string;
  matter_id: string;
  trigger_kind: string;
  decision: 'silent_update' | 'queued_for_brief' | 'surfaced_now';
  decision_reason?: string;
  work_done_summary?: string;
  surfaced_via?: string | null;
  proactive_message_text?: string | null;
  acked_at?: string | null;
  acked_by?: string | null;
  created_at: string;
}

export interface AsyncWorkDriftAlert {
  kind:
    | 'initiative_decider_over_surfacing'
    | 'initiative_decider_auto_dismiss_spam'
    | 'initiative_decider_per_matter_spam';
  details?: Record<string, unknown>;
  message?: string;
}

export interface AsyncWorkDriftSnapshot {
  tenant_id: string;
  window_hours: number;
  total_decisions: number;
  decisions_by_action: Record<string, number>;
  surfaced_count: number;
  surfaces_acked_count: number;
  surfaces_acked_within_60s: number;
  median_ack_seconds: number;
  matters_touched: number;
  matters_with_surface: number;
  max_surfaces_per_matter: number;
  surface_rate: number;
  ack_rate: number;
  auto_dismiss_rate: number;
}

export interface AsyncWorkDriftResponse {
  snapshot: AsyncWorkDriftSnapshot;
  alerts: AsyncWorkDriftAlert[];
}

export interface AsyncWorkCostResponse {
  tenant_id: string;
  window_hours: number;
  cycles: number;
  decisions_by_action: Record<string, number>;
  actual_cost_usd: number;
  actual_input_tokens: number;
  actual_output_tokens: number;
  actual_calls: number;
  estimated_cost_usd: number;
  cost_source: 'billing' | 'estimate';
  cost_assumption_per_cycle_usd: number;
}

// =============================================================================
// MESSAGE EXTENSIONS — Phase H columns surfaced on assistant messages
// =============================================================================

export type FollowupStatus = 'pending' | 'delivered' | 'failed';

/**
 * Per-message Phase H metadata. Lives alongside the existing message
 * metadata; the chat renderer uses these to draw the staleness badge,
 * the threaded follow-on indent, and the audience variants chip.
 */
export interface MessagePhaseHFields {
  matter_revision_at_write?: number | null;
  parent_message_id?: string | null;
  stage_index?: number | null;
  audience?: string | null;
  followup_status?: FollowupStatus | null;
  // 2026-05-11 — `audience_variants` removed (CLAUDE.md principle #1).
}

// =============================================================================
// AUDIENCE
// =============================================================================

/**
 * Canonical audience labels accepted by the backend. Verticals can pin
 * their own short string, so this is suggestive — not enforced via a
 * union in the request type.
 */
export const CANONICAL_AUDIENCES = [
  'partner',
  'associate',
  'client',
  'regulator',
  'self',
] as const;

export type CanonicalAudience = (typeof CANONICAL_AUDIENCES)[number];

// =============================================================================
// PHASE I — KPIs (engagement metrics)
// =============================================================================

export interface MatterKPIs {
  tenant_id: string;
  matter_id: string;
  period_start: string;
  period_end: string;
  cycles_run: number;
  surfaces_count: number;
  surfaces_acked_count: number;
  surfaces_dismissed_under_60s: number;
  followons_promised: number;
  followons_delivered: number;
  followons_failed: number;
  cost_chat_usd: number;
  cost_async_work_usd: number;
  cost_total_usd: number;
  delegations_count: number;
  errors_count: number;
  /** ack_rate × (1 - dismiss_under_60s_rate). 0..1. */
  surface_precision: number;
  /** delivered / promised. 0..1. */
  followon_delivery_rate: number;
}

// =============================================================================
// PHASE I — OWNERS (multi-agent)
// =============================================================================

export type MatterOwnerRole = 'primary' | 'co-owner' | 'observer';

export interface MatterOwner {
  matter_id: string;
  agent_id: string;
  role: MatterOwnerRole;
  added_at: string;
  added_by?: string | null;
}

export interface AddOwnerRequest {
  agent_id: string;
  role: 'co-owner' | 'observer';
}

// =============================================================================
// PHASE I — SHARING (external token-gated viewers)
// =============================================================================

export type ShareAudienceLabel =
  | 'client'
  | 'opposing_counsel'
  | 'regulator'
  | 'partner_firm'
  | 'other';

export interface ShareTokenPermissions {
  workplan_summary: boolean;
  decisions: boolean;
  blockers: boolean;
  upcoming_deadlines: boolean;
  memories: boolean;
}

export interface MatterShare {
  share_id: string;
  matter_id: string;
  audience_label: ShareAudienceLabel;
  invited_label?: string | null;
  expires_at: string;
  permissions: ShareTokenPermissions;
  created_at: string;
  created_by?: string | null;
  revoked_at?: string | null;
  revoked_by?: string | null;
}

export interface CreateShareRequest {
  audience_label: ShareAudienceLabel;
  expires_in_days: number;
  invited_label?: string;
  permissions?: Partial<ShareTokenPermissions>;
}

export interface CreateShareResponse {
  share: MatterShare;
  /** Raw token shown to the creator EXACTLY ONCE. Server stores only the hash. */
  token: string;
  /** Public URL the user can copy for the share. */
  public_url: string;
}

// =============================================================================
// PHASE I — CROSS-MATTER FINDINGS
// =============================================================================

export type CrossMatterFindingKind =
  | 'decision_recurrence'
  | 'deadline_clustering'
  | 'blocker_recurrence';

export interface CrossMatterFinding {
  kind: CrossMatterFindingKind;
  summary: string;
  matter_ids: string[];
  /** Workspace label. `"cross_workspace"` when the cluster spans multiple. */
  workspace_id?: string;
  evidence?: {
    workspaces_involved?: string[];
    detection?: 'semantic' | 'hash';
    [k: string]: unknown;
  };
}

export interface CrossMatterFindingsResponse {
  workspace_id?: string;
  window_days: number;
  count: number;
  findings: CrossMatterFinding[];
}

// =============================================================================
// STORE STATE
// =============================================================================

export interface MattersState {
  /** All matters loaded for the tenant (list view). */
  matters: Matter[];
  /** Hydrated detail views, keyed by matter id. */
  detailById: Record<string, MatterDetail | undefined>;
  /** Phase I A — KPIs cache, keyed by matter id. */
  kpisById: Record<string, MatterKPIs | undefined>;
  /** Phase I D — owners list cache, keyed by matter id. */
  ownersById: Record<string, MatterOwner[] | undefined>;
  /** Phase I B — active shares cache, keyed by matter id. */
  sharesByMatter: Record<string, MatterShare[] | undefined>;
  /** Currently focused matter (drives the conversation inspector). */
  selectedMatterId: string | null;
  /** Inbox of unacked proactive messages. */
  proactiveMessages: ProactiveMessage[];

  isLoadingList: boolean;
  isLoadingDetail: boolean;
  isLoadingProactive: boolean;
  isLoadingKpis: boolean;
  isLoadingOwners: boolean;
  isLoadingShares: boolean;
  isSavingSettings: boolean;
  isReassigning: boolean;

  error: string | null;
}

export interface MattersActions {
  fetchMatters: (params?: MatterListParams) => Promise<void>;
  fetchMatterDetail: (matterId: string) => Promise<void>;
  fetchMatterWorkplan: (matterId: string) => Promise<void>;
  selectMatter: (matterId: string | null) => void;
  patchMatterSettings: (
    matterId: string,
    patch: MatterSettingsPatch,
  ) => Promise<void>;
  reassignMatter: (
    matterId: string,
    request: MatterReassignRequest,
  ) => Promise<void>;
  fetchProactiveMessages: (
    params?: ProactiveMessageListParams,
  ) => Promise<void>;
  ackProactiveMessage: (messageId: string) => Promise<void>;
  // Phase I A — KPIs
  fetchMatterKPIs: (matterId: string, windowDays?: number) => Promise<void>;
  // Phase I D — owners
  fetchMatterOwners: (matterId: string) => Promise<void>;
  addMatterOwner: (matterId: string, request: AddOwnerRequest) => Promise<void>;
  removeMatterOwner: (matterId: string, agentId: string) => Promise<void>;
  // Phase I B — sharing
  fetchMatterShares: (matterId: string) => Promise<void>;
  createMatterShare: (
    matterId: string,
    request: CreateShareRequest,
  ) => Promise<CreateShareResponse>;
  revokeMatterShare: (matterId: string, shareId: string) => Promise<void>;
  /**
   * Resolve a matter id from `entity_type` + `entity_id` by scanning the
   * cached matter list. Used by the inspector when the chat anchor only
   * carries the entity coordinates. Returns `null` if not found.
   */
  resolveMatterIdByEntity: (
    entity_type: string,
    entity_id: string,
  ) => string | null;
}

export type MattersStore = MattersState & MattersActions;
