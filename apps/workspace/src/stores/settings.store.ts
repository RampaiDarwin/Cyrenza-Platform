/**
 * Settings Store
 * 
 * Purpose: User profile, notifications, security, org settings
 * Used by: Settings.tsx component
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ============================================================================
// Types
// ============================================================================

export interface UserProfile {
  displayName: string;
  email: string;
  avatar?: string;
  jobTitle?: string;
  department?: string;
}

export interface NotificationSettings {
  emailTaskCompletions: boolean;
  desktopNotifications: boolean;
  weeklySummary: boolean;
  mentionAlerts: boolean;
  projectUpdates: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  twoFactorMethod?: 'app' | 'sms' | 'email';
  lastPasswordChange?: string;
  sessionTimeout: number;
  loginAlerts: boolean;
}

interface AgentDefaults {
  model: string;
  temperature: number;
  maxTokens: number;
}

// ============================================================================
// Store Interface
// ============================================================================

interface SettingsState {
  // User Settings
  profile: UserProfile;
  notifications: NotificationSettings;
  security: SecuritySettings;
  
  // Agent Settings
  agentDefaults: AgentDefaults;
  
  // Loading States
  isLoading: boolean;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  
  // Modals
  showPasswordModal: boolean;
  
  // Actions - Profile
  updateProfile: (profile: Partial<UserProfile>) => void;
  
  // Actions - Notifications
  updateNotifications: (settings: Partial<NotificationSettings>) => void;
  
  // Actions - Security
  updateSecurity: (settings: Partial<SecuritySettings>) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  
  // Actions - Agent
  updateAgentDefaults: (defaults: Partial<AgentDefaults>) => void;
  
  // Actions - General
  fetchSettings: () => Promise<void>;
  saveAllSettings: () => Promise<boolean>;
  resetSettings: () => void;
  
  // Actions - Modals
  setShowPasswordModal: (show: boolean) => void;
  
  // Actions - Loading
  setLoading: (loading: boolean) => void;
}

// ============================================================================
// Defaults
// ============================================================================

const defaultProfile: UserProfile = {
  displayName: '',
  email: '',
  avatar: undefined,
  jobTitle: '',
  department: ''
};

const defaultNotifications: NotificationSettings = {
  emailTaskCompletions: true,
  desktopNotifications: true,
  weeklySummary: false,
  mentionAlerts: true,
  projectUpdates: true
};

const defaultSecurity: SecuritySettings = {
  twoFactorEnabled: false,
  sessionTimeout: 30,
  loginAlerts: true
};

const defaultAgentDefaults: AgentDefaults = {
  model: 'gpt-4',
  temperature: 0.7,
  maxTokens: 4096
};

// ============================================================================
// Store
// ============================================================================

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Initial State
      profile: defaultProfile,
      notifications: defaultNotifications,
      security: defaultSecurity,
      agentDefaults: defaultAgentDefaults,
      isLoading: false,
      isSaving: false,
      hasUnsavedChanges: false,
      showPasswordModal: false,

      // Actions - Profile
      updateProfile: (updates) => set((state) => ({
        profile: { ...state.profile, ...updates },
        hasUnsavedChanges: true
      })),

      // Actions - Notifications
      updateNotifications: (updates) => set((state) => ({
        notifications: { ...state.notifications, ...updates },
        hasUnsavedChanges: true
      })),

      // Actions - Security
      updateSecurity: (updates) => set((state) => ({
        security: { ...state.security, ...updates },
        hasUnsavedChanges: true
      })),

      changePassword: async (_currentPassword, _newPassword) => {
        set({ isSaving: true });
        try {
          // TODO: Replace with settingsService.changePassword()
          await new Promise(resolve => setTimeout(resolve, 1000));
          set({ 
            isSaving: false,
            security: {
              ...defaultSecurity,
              lastPasswordChange: new Date().toISOString()
            }
          });
          return true;
        } catch {
          set({ isSaving: false });
          return false;
        }
      },

      // Actions - Agent
      updateAgentDefaults: (defaults) => set((state) => ({
        agentDefaults: { ...state.agentDefaults, ...defaults },
        hasUnsavedChanges: true
      })),

      // Actions - General
      fetchSettings: async () => {
        set({ isLoading: true });
        try {
          // TODO: Replace with settingsService.getSettings()
          await new Promise(resolve => setTimeout(resolve, 500));
          set({ isLoading: false });
        } catch {
          set({ isLoading: false });
        }
      },

      saveAllSettings: async () => {
        set({ isSaving: true });
        try {
          // TODO: Replace with settingsService.saveSettings()
          await new Promise(resolve => setTimeout(resolve, 500));
          set({ isSaving: false, hasUnsavedChanges: false });
          return true;
        } catch {
          set({ isSaving: false });
          return false;
        }
      },

      resetSettings: () => set({
        profile: defaultProfile,
        notifications: defaultNotifications,
        security: defaultSecurity,
        agentDefaults: defaultAgentDefaults,
        hasUnsavedChanges: false
      }),

      // Actions - Modals
      setShowPasswordModal: (show) => set({ showPasswordModal: show }),

      // Actions - Loading
      setLoading: (loading) => set({ isLoading: loading })
    }),
    {
      name: 'cyrenza-settings',
      partialize: (state) => ({
        profile: state.profile,
        notifications: state.notifications,
        security: state.security,
        agentDefaults: state.agentDefaults
      })
    }
  )
);
