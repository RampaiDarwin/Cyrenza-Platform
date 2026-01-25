/**
 * Cyrenza Settings Store Types
 */

// =============================================================================
// PROFILE
// =============================================================================

export interface UserProfile {
  user_id: string;
  full_name: string;
  email: string;
  avatar_url?: string;
  job_title?: string;
  company?: string;
  timezone?: string;
  language?: string;
  updated_at?: string;
  // Component compatibility aliases
  displayName?: string;
  jobTitle?: string;
}

// =============================================================================
// NOTIFICATIONS
// =============================================================================

export interface NotificationPreferences {
  email_task_completions: boolean;
  desktop_notifications: boolean;
  weekly_summary: boolean;
  mention_alerts: boolean;
  project_updates: boolean;
  marketing_emails?: boolean;
  sound_enabled?: boolean;
}

// Adapted interface for component compatibility
export interface NotificationPreferencesAdapted extends NotificationPreferences {
  emailTaskCompletions: boolean;
  desktopNotifications: boolean;
  weeklySummary: boolean;
  mentionAlerts: boolean;
  projectUpdates: boolean;
}

// =============================================================================
// SECURITY
// =============================================================================

export interface SecuritySettings {
  two_factor_enabled: boolean;
  two_factor_method?: 'app' | 'sms' | 'email';
  session_timeout_minutes?: number;
  login_notification_enabled?: boolean;
  login_alerts?: boolean;
  trusted_devices?: TrustedDevice[];
  last_password_change?: string;
}

export interface TrustedDevice {
  device_id: string;
  device_name: string;
  device_type: 'desktop' | 'mobile' | 'tablet';
  last_active: string;
  location?: string;
}

// Adapted interface for component compatibility
export interface SecuritySettingsAdapted extends SecuritySettings {
  twoFactorEnabled: boolean;
  loginAlerts: boolean;
  lastPasswordChange?: string;
}

// =============================================================================
// STATE & ACTIONS
// =============================================================================

export interface SettingsState {
  // Data
  profile: UserProfile | null;
  notifications: NotificationPreferencesAdapted;
  security: SecuritySettingsAdapted;
  
  // UI State
  isLoading: boolean;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  showPasswordModal: boolean;
  error: string | null;
}

export interface SettingsActions {
  // Fetch
  fetchSettings: () => Promise<void>;
  
  // Profile
  updateProfile: (updates: Partial<UserProfile>) => void;
  saveProfile: () => Promise<boolean>;
  
  // Notifications
  updateNotifications: (updates: Partial<NotificationPreferencesAdapted>) => void;
  saveNotifications: () => Promise<boolean>;
  
  // Security
  updateSecurity: (updates: Partial<SecuritySettingsAdapted>) => void;
  saveSecurity: () => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  
  // General
  saveAllSettings: () => Promise<boolean>;
  setShowPasswordModal: (show: boolean) => void;
  
  // Reset
  reset: () => void;
}

export type SettingsStore = SettingsState & SettingsActions;
