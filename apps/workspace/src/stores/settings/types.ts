/**
 * Cyrenza Settings Store Types
 *
 * Settings (from avatar dropdown) manages personal user preferences.
 * Data source: GET /v1/auth/me, updates via PUT /v1/auth/profile.
 * Theme is localStorage only (no backend call).
 */

// =============================================================================
// STATE & ACTIONS
// =============================================================================

export interface SettingsState {
  // Profile fields (from /auth/me)
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  timezone: string;

  // Preferences (from /auth/me → preferences JSONB)
  autoSaveMemory: boolean;

  // UI State
  isLoading: boolean;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  showPasswordModal: boolean;
  error: string | null;
}

export interface SettingsActions {
  // Fetch from /auth/me
  fetchSettings: () => Promise<void>;

  // Local field updates (mark dirty)
  setField: (field: 'firstName' | 'lastName' | 'timezone', value: string) => void;
  setAutoSaveMemory: (value: boolean) => void;

  // Save to backend (PUT /auth/profile)
  saveSettings: () => Promise<boolean>;

  // Password
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  setShowPasswordModal: (show: boolean) => void;

  // Privacy actions
  clearPersonalMemory: () => Promise<boolean>;
  deleteAccount: () => Promise<boolean>;

  // Reset
  reset: () => void;
}

export type SettingsStore = SettingsState & SettingsActions;
