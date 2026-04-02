/**
 * Cyrenza Settings Store
 *
 * Manages personal user settings:
 * - Profile (first name, last name, email, avatar, timezone)
 * - Memory preference (auto_save_memory)
 * - Security (change password)
 *
 * Data flows:
 *   GET  /v1/auth/me             — profile + preferences
 *   PUT  /v1/auth/profile        — update name, timezone, preferences
 *   POST /v1/auth/change-password — change password
 *   DELETE /v1/memory/personal   — clear personal memory
 *
 * Theme is localStorage only — managed by useUIStore.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { authApi } from '@/lib/api';
import { del, get } from '@/lib/api/client';
import { eventBus } from '@/lib/eventBus';
import { isSilentError } from '@/lib/api/errors';
import type { SettingsStore, SettingsState } from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: SettingsState = {
  firstName: '',
  lastName: '',
  email: '',
  avatarUrl: null,
  timezone: 'UTC',
  autoSaveMemory: true,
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
    (set, get_) => ({
      ...initialState,

      // =========================================================================
      // FETCH SETTINGS (from /auth/me raw response)
      // =========================================================================
      fetchSettings: async () => {
        set({ isLoading: true, error: null }, false, 'fetchSettings/start');

        try {
          // Use raw GET to access preferences field (not mapped by authApi.me())
          const raw = await get<Record<string, unknown>>('/auth/me');
          const data = (raw.user as Record<string, unknown>) ?? raw;
          const preferences = (data.preferences as Record<string, unknown>) ?? {};

          set({
            firstName: (data.first_name as string) ?? '',
            lastName: (data.last_name as string) ?? '',
            email: (data.email as string) ?? '',
            avatarUrl: (data.avatar_url as string) ?? null,
            timezone: (data.timezone as string) ?? 'UTC',
            autoSaveMemory: (preferences.auto_save_memory as boolean) ?? true,
            isLoading: false,
            hasUnsavedChanges: false,
          }, false, 'fetchSettings/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch settings:', error);
          set({
            error: 'Failed to load settings',
            isLoading: false,
          }, false, 'fetchSettings/error');
        }
      },

      // =========================================================================
      // LOCAL UPDATES (mark dirty)
      // =========================================================================

      setField: (field, value) => {
        set({ [field]: value, hasUnsavedChanges: true }, false, `setField/${field}`);
      },

      setAutoSaveMemory: (value) => {
        set({ autoSaveMemory: value, hasUnsavedChanges: true }, false, 'setAutoSaveMemory');
      },

      // =========================================================================
      // SAVE TO BACKEND (PUT /auth/profile)
      // =========================================================================

      saveSettings: async () => {
        const { firstName, lastName, timezone, autoSaveMemory } = get_();
        set({ isSaving: true, error: null }, false, 'saveSettings/start');

        try {
          await authApi.updateProfile({
            first_name: firstName,
            last_name: lastName,
            timezone,
            preferences: {
              auto_save_memory: autoSaveMemory,
            },
          });

          // Notify auth store to refresh user data (decoupled via eventBus)
          eventBus.emit('auth:user_updated', { userId: '' });

          set({
            isSaving: false,
            hasUnsavedChanges: false,
          }, false, 'saveSettings/success');
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to save settings:', error);
          set({
            error: 'Failed to save settings',
            isSaving: false,
          }, false, 'saveSettings/error');
          return false;
        }
      },

      // =========================================================================
      // PASSWORD
      // =========================================================================

      changePassword: async (currentPassword: string, newPassword: string) => {
        set({ isSaving: true, error: null }, false, 'changePassword/start');

        try {
          await authApi.changePassword(currentPassword, newPassword);
          set({ isSaving: false }, false, 'changePassword/success');
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to change password:', error);
          set({
            error: 'Failed to change password',
            isSaving: false,
          }, false, 'changePassword/error');
          return false;
        }
      },

      setShowPasswordModal: (show) => {
        set({ showPasswordModal: show }, false, 'setShowPasswordModal');
      },

      // =========================================================================
      // PRIVACY ACTIONS
      // =========================================================================

      clearPersonalMemory: async () => {
        set({ isSaving: true, error: null }, false, 'clearPersonalMemory/start');
        try {
          await del('/memory/personal');
          set({ isSaving: false }, false, 'clearPersonalMemory/success');
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to clear memory:', error);
          set({ error: 'Failed to clear memory', isSaving: false }, false, 'clearPersonalMemory/error');
          return false;
        }
      },

      deleteAccount: async () => {
        set({ isSaving: true, error: null }, false, 'deleteAccount/start');
        try {
          // TODO: Wire to delete account endpoint when available
          await new Promise(resolve => setTimeout(resolve, 500));
          set({ isSaving: false }, false, 'deleteAccount/success');
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to delete account:', error);
          set({ error: 'Failed to delete account', isSaving: false }, false, 'deleteAccount/error');
          return false;
        }
      },

      // =========================================================================
      // RESET
      // =========================================================================
      reset: () => {
        set(initialState, false, 'reset');
      },
    }),
    { name: 'SettingsStore' }
  )
);

export default useSettingsStore;
