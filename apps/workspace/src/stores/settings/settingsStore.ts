/**
 * Cyrenza Settings Store
 * 
 * Manages user profile, notification preferences, and security settings.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { SettingsStore, SettingsState, NotificationPreferencesAdapted, SecuritySettingsAdapted, UserProfile } from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialNotifications: NotificationPreferencesAdapted = {
  email_task_completions: true,
  desktop_notifications: true,
  weekly_summary: true,
  mention_alerts: true,
  project_updates: true,
  emailTaskCompletions: true,
  desktopNotifications: true,
  weeklySummary: true,
  mentionAlerts: true,
  projectUpdates: true,
};

const initialSecurity: SecuritySettingsAdapted = {
  two_factor_enabled: false,
  twoFactorEnabled: false,
  login_alerts: false,
  loginAlerts: false,
  lastPasswordChange: undefined,
};

const initialState: SettingsState = {
  profile: null,
  notifications: initialNotifications,
  security: initialSecurity,
  isLoading: false,
  isSaving: false,
  hasUnsavedChanges: false,
  showPasswordModal: false,
  error: null,
};

// =============================================================================
// STORE
// =============================================================================

export const useSettingsStore = create<SettingsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =========================================================================
      // FETCH SETTINGS
      // =========================================================================
      fetchSettings: async () => {
        set({ isLoading: true, error: null });
        
        try {
          // In production, this would fetch from the API
          // For now, simulate a delay and use mock data
          await new Promise(resolve => setTimeout(resolve, 500));
          
          const mockProfile: UserProfile = {
            user_id: 'user-1',
            full_name: 'John Doe',
            email: 'john@example.com',
            job_title: 'Software Engineer',
            timezone: 'America/New_York',
            // Component compatibility aliases
            displayName: 'John Doe',
            jobTitle: 'Software Engineer',
          };
          
          set({
            profile: mockProfile,
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch settings',
            isLoading: false,
          });
        }
      },

      // =========================================================================
      // PROFILE
      // =========================================================================
      updateProfile: (updates) => {
        const { profile } = get();
        if (!profile) return;
        
        // Sync camelCase and snake_case properties
        const syncedUpdates: Partial<UserProfile> = { ...updates };
        
        if ('displayName' in updates && updates.displayName !== undefined) {
          syncedUpdates.full_name = updates.displayName;
        }
        if ('jobTitle' in updates && updates.jobTitle !== undefined) {
          syncedUpdates.job_title = updates.jobTitle;
        }
        
        set({
          profile: { ...profile, ...syncedUpdates },
          hasUnsavedChanges: true,
        });
      },

      saveProfile: async () => {
        set({ isSaving: true });
        
        try {
          // In production, this would save to the API
          await new Promise(resolve => setTimeout(resolve, 500));
          
          set({ isSaving: false, hasUnsavedChanges: false });
          return true;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to save profile',
            isSaving: false,
          });
          return false;
        }
      },

      // =========================================================================
      // NOTIFICATIONS
      // =========================================================================
      updateNotifications: (updates) => {
        const { notifications } = get();
        
        // Sync snake_case and camelCase properties
        const syncedUpdates: Partial<NotificationPreferencesAdapted> = { ...updates };
        
        if ('emailTaskCompletions' in updates) {
          syncedUpdates.email_task_completions = updates.emailTaskCompletions;
        }
        if ('desktopNotifications' in updates) {
          syncedUpdates.desktop_notifications = updates.desktopNotifications;
        }
        if ('weeklySummary' in updates) {
          syncedUpdates.weekly_summary = updates.weeklySummary;
        }
        if ('mentionAlerts' in updates) {
          syncedUpdates.mention_alerts = updates.mentionAlerts;
        }
        if ('projectUpdates' in updates) {
          syncedUpdates.project_updates = updates.projectUpdates;
        }
        
        set({
          notifications: { ...notifications, ...syncedUpdates },
          hasUnsavedChanges: true,
        });
      },

      saveNotifications: async () => {
        set({ isSaving: true });
        
        try {
          await new Promise(resolve => setTimeout(resolve, 500));
          set({ isSaving: false, hasUnsavedChanges: false });
          return true;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to save notifications',
            isSaving: false,
          });
          return false;
        }
      },

      // =========================================================================
      // SECURITY
      // =========================================================================
      updateSecurity: (updates) => {
        const { security } = get();
        
        // Sync snake_case and camelCase properties
        const syncedUpdates: Partial<SecuritySettingsAdapted> = { ...updates };
        
        if ('twoFactorEnabled' in updates) {
          syncedUpdates.two_factor_enabled = updates.twoFactorEnabled;
        }
        if ('loginAlerts' in updates) {
          syncedUpdates.login_alerts = updates.loginAlerts;
        }
        if ('lastPasswordChange' in updates) {
          syncedUpdates.last_password_change = updates.lastPasswordChange;
        }
        
        set({
          security: { ...security, ...syncedUpdates },
          hasUnsavedChanges: true,
        });
      },

      saveSecurity: async () => {
        set({ isSaving: true });
        
        try {
          await new Promise(resolve => setTimeout(resolve, 500));
          set({ isSaving: false, hasUnsavedChanges: false });
          return true;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to save security settings',
            isSaving: false,
          });
          return false;
        }
      },

      changePassword: async (currentPassword: string, newPassword: string) => {
        set({ isSaving: true });
        
        try {
          // In production, this would call the API to change password
          // Validate current password and update
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // For demo, we'll just check if current password is not empty
          if (!currentPassword || !newPassword) {
            throw new Error('Invalid password');
          }
          
          set({ isSaving: false });
          return true;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to change password',
            isSaving: false,
          });
          return false;
        }
      },

      // =========================================================================
      // GENERAL
      // =========================================================================
      saveAllSettings: async () => {
        set({ isSaving: true });
        
        try {
          // Save all settings in parallel
          await Promise.all([
            get().saveProfile(),
            get().saveNotifications(),
            get().saveSecurity(),
          ]);
          
          set({ isSaving: false, hasUnsavedChanges: false });
          return true;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to save settings',
            isSaving: false,
          });
          return false;
        }
      },

      setShowPasswordModal: (show) => {
        set({ showPasswordModal: show });
      },

      // =========================================================================
      // RESET
      // =========================================================================
      reset: () => {
        set(initialState);
      },
    }),
    { name: 'SettingsStore' }
  )
);

export default useSettingsStore;
