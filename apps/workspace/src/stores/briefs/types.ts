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
  | 'pov_supersession';

export type BriefDelta = 'new' | 'changed' | 'resolved';

export type BriefChannel = 'inapp' | 'email' | 'slack';

export interface BriefItem {
  kind: BriefKind;
  title: string;
  summary: string;
  source_id: string;
  delta: BriefDelta;
  citation: string | null;
}

export interface BriefDelivery {
  channel: BriefChannel;
  status: 'pending' | 'delivered' | 'failed' | 'skipped';
  delivered_at?: string | null;
  error?: string | null;
}

export interface Brief {
  brief_id: string;
  title: string;
  summary?: string;
  items: BriefItem[];
  delivery?: BriefDelivery[];
  opened_at?: string | null;
  materiality_score?: number;
  created_at: string;
}

export interface BriefPreferences {
  enabled: boolean;
  channels: {
    inapp: boolean;
    email: boolean;
    slack: boolean;
  };
  materiality_floor: number;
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
