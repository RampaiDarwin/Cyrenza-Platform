import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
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
  sessionTimeout: number; // in minutes
  loginAlerts: boolean;
}

export interface WorkspacePreferences {
  defaultView: 'list' | 'grid' | 'board';
  sidebarCollapsed: boolean;
  showCompletedTasks: boolean;
  autoSave: boolean;
  language: string;
  timezone: string;
}

interface SettingsState {
  // Data
  profile: UserProfile;
  notifications: NotificationSettings;
  security: SecuritySettings;
  preferences: WorkspacePreferences;
  
  // Loading states
  isLoading: boolean;
  isSaving: boolean;
  
  // Modals
  showPasswordModal: boolean;
  showTwoFactorModal: boolean;
  showDeleteAccountModal: boolean;
  
  // Dirty state (unsaved changes)
  hasUnsavedChanges: boolean;
  
  // Actions - Profile
  updateProfile: (profile: Partial<UserProfile>) => void;
  saveProfile: () => Promise<boolean>;
  
  // Actions - Notifications
  updateNotifications: (settings: Partial<NotificationSettings>) => void;
  saveNotifications: () => Promise<boolean>;
  
  // Actions - Security
  updateSecurity: (settings: Partial<SecuritySettings>) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  enableTwoFactor: (method: 'app' | 'sms' | 'email') => Promise<{ success: boolean; qrCode?: string; backupCodes?: string[] }>;
  disableTwoFactor: (password: string) => Promise<boolean>;
  
  // Actions - Preferences
  updatePreferences: (prefs: Partial<WorkspacePreferences>) => void;
  
  // Actions - General
  fetchSettings: () => Promise<void>;
  saveAllSettings: () => Promise<boolean>;
  resetToDefaults: () => void;
  
  // Modal controls
  setShowPasswordModal: (show: boolean) => void;
  setShowTwoFactorModal: (show: boolean) => void;
  setShowDeleteAccountModal: (show: boolean) => void;
}

// Default values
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
  twoFactorMethod: undefined,
  lastPasswordChange: undefined,
  sessionTimeout: 30,
  loginAlerts: true
};

const defaultPreferences: WorkspacePreferences = {
  defaultView: 'list',
  sidebarCollapsed: false,
  showCompletedTasks: true,
  autoSave: true,
  language: 'en',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Initial state
      profile: defaultProfile,
      notifications: defaultNotifications,
      security: defaultSecurity,
      preferences: defaultPreferences,
      
      isLoading: false,
      isSaving: false,
      
      showPasswordModal: false,
      showTwoFactorModal: false,
      showDeleteAccountModal: false,
      
      hasUnsavedChanges: false,

      // Fetch all settings
      fetchSettings: async () => {
        set({ isLoading: true });
        
        try {
          // In production, this would be an API call
          // const response = await api.get('/settings');
          
          // Simulate API delay
          await new Promise(resolve => setTimeout(resolve, 300));
          
          // For now, we just use persisted data
          set({ isLoading: false });
        } catch (error) {
          console.error('Failed to fetch settings:', error);
          set({ isLoading: false });
        }
      },

      // Profile actions
      updateProfile: (profileUpdates) => {
        set((state) => ({
          profile: { ...state.profile, ...profileUpdates },
          hasUnsavedChanges: true
        }));
      },

      saveProfile: async () => {
        set({ isSaving: true });
        
        try {
          // In production: await api.put('/settings/profile', get().profile);
          await new Promise(resolve => setTimeout(resolve, 500));
          
          set({ isSaving: false, hasUnsavedChanges: false });
          return true;
        } catch (error) {
          console.error('Failed to save profile:', error);
          set({ isSaving: false });
          return false;
        }
      },

      // Notification actions
      updateNotifications: (notificationUpdates) => {
        set((state) => ({
          notifications: { ...state.notifications, ...notificationUpdates },
          hasUnsavedChanges: true
        }));
      },

      saveNotifications: async () => {
        set({ isSaving: true });
        
        try {
          // In production: await api.put('/settings/notifications', get().notifications);
          await new Promise(resolve => setTimeout(resolve, 500));
          
          set({ isSaving: false, hasUnsavedChanges: false });
          return true;
        } catch (error) {
          console.error('Failed to save notifications:', error);
          set({ isSaving: false });
          return false;
        }
      },

      // Security actions
      updateSecurity: (securityUpdates) => {
        set((state) => ({
          security: { ...state.security, ...securityUpdates },
          hasUnsavedChanges: true
        }));
      },

      changePassword: async (currentPassword: string, newPassword: string) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.post('/settings/security/password', { currentPassword, newPassword });
          await new Promise(resolve => setTimeout(resolve, 800));
          
          // Validate password (mock)
          if (currentPassword.length < 1) {
            set({ isSaving: false });
            return false;
          }
          
          if (newPassword.length < 8) {
            set({ isSaving: false });
            return false;
          }
          
          set((state) => ({
            security: { 
              ...state.security, 
              lastPasswordChange: new Date().toISOString() 
            },
            isSaving: false,
            showPasswordModal: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to change password:', error);
          set({ isSaving: false });
          return false;
        }
      },

      enableTwoFactor: async (method: 'app' | 'sms' | 'email') => {
        set({ isSaving: true });
        
        try {
          // In production: const response = await api.post('/settings/security/2fa/enable', { method });
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Mock response with QR code and backup codes
          const mockBackupCodes = [
            'ABCD-EFGH-1234',
            'IJKL-MNOP-5678',
            'QRST-UVWX-9012',
            'YZAB-CDEF-3456',
            'GHIJ-KLMN-7890'
          ];
          
          set((state) => ({
            security: { 
              ...state.security, 
              twoFactorEnabled: true,
              twoFactorMethod: method
            },
            isSaving: false,
            showTwoFactorModal: false
          }));
          
          return { 
            success: true, 
            qrCode: 'otpauth://totp/Cyrenza:user@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Cyrenza',
            backupCodes: mockBackupCodes
          };
        } catch (error) {
          console.error('Failed to enable 2FA:', error);
          set({ isSaving: false });
          return { success: false };
        }
      },

      disableTwoFactor: async (password: string) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.post('/settings/security/2fa/disable', { password });
          await new Promise(resolve => setTimeout(resolve, 500));
          
          if (password.length < 1) {
            set({ isSaving: false });
            return false;
          }
          
          set((state) => ({
            security: { 
              ...state.security, 
              twoFactorEnabled: false,
              twoFactorMethod: undefined
            },
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to disable 2FA:', error);
          set({ isSaving: false });
          return false;
        }
      },

      // Preferences actions
      updatePreferences: (prefUpdates) => {
        set((state) => ({
          preferences: { ...state.preferences, ...prefUpdates },
          hasUnsavedChanges: true
        }));
      },

      // Save all settings
      saveAllSettings: async () => {
        set({ isSaving: true });
        
        try {
          // In production: await api.put('/settings', { profile, notifications, security, preferences });
          await new Promise(resolve => setTimeout(resolve, 800));
          
          set({ isSaving: false, hasUnsavedChanges: false });
          return true;
        } catch (error) {
          console.error('Failed to save settings:', error);
          set({ isSaving: false });
          return false;
        }
      },

      // Reset to defaults
      resetToDefaults: () => {
        set({
          profile: defaultProfile,
          notifications: defaultNotifications,
          security: { ...defaultSecurity },
          preferences: defaultPreferences,
          hasUnsavedChanges: true
        });
      },

      // Modal controls
      setShowPasswordModal: (show) => set({ showPasswordModal: show }),
      setShowTwoFactorModal: (show) => set({ showTwoFactorModal: show }),
      setShowDeleteAccountModal: (show) => set({ showDeleteAccountModal: show })
    }),
    {
      name: 'cyrenza-settings',
      partialize: (state) => ({
        profile: state.profile,
        notifications: state.notifications,
        security: {
          twoFactorEnabled: state.security.twoFactorEnabled,
          twoFactorMethod: state.security.twoFactorMethod,
          lastPasswordChange: state.security.lastPasswordChange,
          sessionTimeout: state.security.sessionTimeout,
          loginAlerts: state.security.loginAlerts
        },
        preferences: state.preferences
      })
    }
  )
);
