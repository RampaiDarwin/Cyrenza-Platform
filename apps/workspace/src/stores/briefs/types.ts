/**
 * Cyrenza Briefs Store Types
 *
 * Proactive briefs — inbox of materially-scored updates from watchers,
 * connector syncs, artifact edits, and POV supersessions.
 *
 * Data sources:
 *   GET  /v1/users/me/briefs?limit=14
 *   GET  /v1/users/me/briefs/{id}
 *   POST /v1/users/me/briefs/{id}/opened?via=inapp
 *   GET  /v1/users/me/brief-preferences
 *   PATCH /v1/users/me/brief-preferences
 *   POST /v1/users/me/brief-unsubscribe
 */

// =============================================================================
// DOMAIN TYPES
// =============================================================================

export type BriefKind =
  | 'watcher_firing'
  | 'connector_sync'
  | 'artifact_edit'
  | 'pov_supersession'
  // Phase H Week 7 — async-loop result rolled into the daily brief.
  | 'matter_async_update'
  // Phase H.7 — operational items pinned to the top of the brief.
  | 'failed_followon_promise'
  | 'matter_reassignment_suggestion';

export type BriefDelta = 'new' | 'changed' | 'resolved';

export type BriefChannel = 'inapp' | 'email' | 'slack';

/**
 * Event-trigger source for a brief item — set on `extra.trigger_kind` by the
 * 2026-05 backend reframe (event-triggered cadence). Daily-cron rows from
 * before the reframe omit this field.
 */
export type BriefTriggerKind =
  | 'deadline_imminent'
  | 'watcher_fired'
  | 'matter_unblocked'
  | 'reviewer_blocking';

export interface BriefItem {
  kind: BriefKind;
  title: string;
  summary: string;
  source_id: string;
  delta: BriefDelta;
  citation: string | null;
  /** Event-mode metadata. Optional — the shipped backend strips this from the
   *  response today; kept here so the UI lights up if it's surfaced later. */
  extra?: {
    trigger_kind?: BriefTriggerKind;
    /** 1–10 per-event severity floor. */
    severity?: number;
    [key: string]: unknown;
  };
}

/**
 * Per-channel delivery outcome. The backend returns a flat map
 * (`{ "email": "delivered", "inapp": "pending" }`) on `delivery_status`.
 */
export type BriefDeliveryStatus = Record<string, string>;

export interface Brief {
  /** Backend field: `id`. */
  id: string;
  /** Backend field: `headline`. */
  headline: string;
  /** Backend field: `generated_at` (ISO timestamp). */
  generated_at: string;
  opened_at?: string | null;
  opened_via?: string | null;
  delivery_status?: BriefDeliveryStatus;
  items: BriefItem[];
  /** Optional / graceful — not sent by the current backend, tolerated if added. */
  summary?: string;
  materiality_score?: number;
}

export interface BriefPreferences {
  enabled: boolean;
  /** Backend: `list[str]` — subset of {"inapp","email","slack"}. */
  channels: string[];
  materiality_floor: number;
  /** Read-only extras surfaced by the backend. */
  snoozed_until?: string | null;
  unsubscribed_at?: string | null;
  consecutive_unopened?: number;
}

// =============================================================================
// STATE & ACTIONS
// =============================================================================

export interface BriefsState {
  briefs: Brief[];
  selectedBriefId: string | null;
  preferences: BriefPreferences | null;

  isLoadingList: boolean;
  isLoadingDetail: boolean;
  isLoadingPreferences: boolean;
  isSavingPreferences: boolean;
  hasUnsavedPreferences: boolean;

  error: string | null;
}

export interface BriefsActions {
  fetchBriefs: (limit?: number) => Promise<void>;
  selectBrief: (briefId: string | null) => void;
  markOpened: (briefId: string) => Promise<void>;

  fetchPreferences: () => Promise<void>;
  setPreferenceEnabled: (enabled: boolean) => void;
  setPreferenceChannel: (channel: BriefChannel, enabled: boolean) => void;
  setPreferenceMaterialityFloor: (floor: number) => void;
  savePreferences: () => Promise<boolean>;

  unsubscribe: () => Promise<boolean>;

  reset: () => void;
}

export type BriefsStore = BriefsState & BriefsActions;
