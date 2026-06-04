/**
 * Cyrenza Briefs Store
 *
 * Proactive briefs inbox state. Shipped 2026-04-20 with backend
 * Capability 5 — watcher/connector/artifact/POV updates delivered as
 * materially-scored briefs.
 *
 * Data flows:
 *   GET  /v1/users/me/briefs        — list (last 14 by default)
 *   GET  /v1/users/me/briefs/{id}   — detail
 *   POST /v1/users/me/briefs/{id}/opened?via=inapp
 *   GET  /v1/users/me/brief-preferences
 *   PATCH /v1/users/me/brief-preferences
 *   POST /v1/users/me/brief-unsubscribe
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { briefsApi } from '@/lib/api/briefs';
import { isSilentError } from '@/lib/api/errors';
import type { BriefsStore, BriefsState, BriefChannel } from './types';

const initialState: BriefsState = {
  briefs: [],
  selectedBriefId: null,
  preferences: null,

  isLoadingList: false,
  isLoadingDetail: false,
  isLoadingPreferences: false,
  isSavingPreferences: false,
  hasUnsavedPreferences: false,

  error: null,
};

export const useBriefsStore = create<BriefsStore>()(
  devtools(
    (set, getState) => ({
      ...initialState,

      // =======================================================================
      // LIST
      // =======================================================================
      fetchBriefs: async (limit = 14) => {
        set({ isLoadingList: true, error: null }, false, 'fetchBriefs/start');
        try {
          const briefs = await briefsApi.list(limit);
          set({ briefs, isLoadingList: false }, false, 'fetchBriefs/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch briefs:', error);
          set(
            { error: 'Failed to load briefs', isLoadingList: false },
            false,
            'fetchBriefs/error',
          );
        }
      },

      // =======================================================================
      // DETAIL (selection — detail content hydrated from list)
      // =======================================================================
      selectBrief: (briefId) => {
        set({ selectedBriefId: briefId }, false, 'selectBrief');
      },

      markOpened: async (briefId) => {
        try {
          await briefsApi.markOpened(briefId, 'inapp');
          // Optimistically set opened_at locally so the badge updates immediately.
          const { briefs } = getState();
          const nowIso = new Date().toISOString();
          set(
            {
              briefs: briefs.map((b) =>
                b.id === briefId ? { ...b, opened_at: b.opened_at ?? nowIso } : b,
              ),
            },
            false,
            'markOpened/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to mark brief opened:', error);
          // Non-fatal: surface nothing to UI; opened badge will recompute next list fetch.
        }
      },

      // =======================================================================
      // PREFERENCES
      // =======================================================================
      fetchPreferences: async () => {
        set({ isLoadingPreferences: true, error: null }, false, 'fetchPreferences/start');
        try {
          const preferences = await briefsApi.getPreferences();
          set(
            {
              preferences,
              isLoadingPreferences: false,
              hasUnsavedPreferences: false,
            },
            false,
            'fetchPreferences/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch brief preferences:', error);
          set(
            { error: 'Failed to load preferences', isLoadingPreferences: false },
            false,
            'fetchPreferences/error',
          );
        }
      },

      setPreferenceEnabled: (enabled) => {
        const { preferences } = getState();
        if (!preferences) return;
        set(
          {
            preferences: { ...preferences, enabled },
            hasUnsavedPreferences: true,
          },
          false,
          'setPreferenceEnabled',
        );
      },

      setPreferenceChannel: (channel: BriefChannel, enabled: boolean) => {
        const { preferences } = getState();
        if (!preferences) return;
        const has = preferences.channels.includes(channel);
        const channels = enabled
          ? has
            ? preferences.channels
            : [...preferences.channels, channel]
          : preferences.channels.filter((c) => c !== channel);
        set(
          {
            preferences: { ...preferences, channels },
            hasUnsavedPreferences: true,
          },
          false,
          `setPreferenceChannel/${channel}`,
        );
      },

      setPreferenceMaterialityFloor: (floor) => {
        const { preferences } = getState();
        if (!preferences) return;
        const clamped = Math.min(10, Math.max(1, Math.round(floor)));
        set(
          {
            preferences: { ...preferences, materiality_floor: clamped },
            hasUnsavedPreferences: true,
          },
          false,
          'setPreferenceMaterialityFloor',
        );
      },

      savePreferences: async () => {
        const { preferences } = getState();
        if (!preferences) return false;
        set({ isSavingPreferences: true, error: null }, false, 'savePreferences/start');
        try {
          // Send only the patchable fields — the backend PATCH accepts
          // enabled / channels (string[]) / materiality_floor. The backend
          // rejects an EMPTY channels list (must contain >= 1), so omit it
          // when empty — that lets the user save enabled / materiality
          // changes without being forced to pick a delivery channel.
          const saved = await briefsApi.updatePreferences({
            enabled: preferences.enabled,
            ...(preferences.channels.length > 0
              ? { channels: preferences.channels }
              : {}),
            materiality_floor: preferences.materiality_floor,
          });
          set(
            {
              preferences: saved,
              isSavingPreferences: false,
              hasUnsavedPreferences: false,
            },
            false,
            'savePreferences/success',
          );
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to save brief preferences:', error);
          set(
            { error: 'Failed to save preferences', isSavingPreferences: false },
            false,
            'savePreferences/error',
          );
          return false;
        }
      },

      // =======================================================================
      // UNSUBSCRIBE
      // =======================================================================
      unsubscribe: async () => {
        set({ isSavingPreferences: true, error: null }, false, 'unsubscribe/start');
        try {
          await briefsApi.unsubscribe();
          // Reflect the opt-out locally so the UI updates without a refetch.
          const { preferences } = getState();
          set(
            {
              preferences: preferences ? { ...preferences, enabled: false } : null,
              isSavingPreferences: false,
              hasUnsavedPreferences: false,
            },
            false,
            'unsubscribe/success',
          );
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to unsubscribe:', error);
          set(
            { error: 'Failed to unsubscribe', isSavingPreferences: false },
            false,
            'unsubscribe/error',
          );
          return false;
        }
      },

      // =======================================================================
      // RESET
      // =======================================================================
      reset: () => {
        set(initialState, false, 'reset');
      },
    }),
    { name: 'BriefsStore' },
  ),
);

export default useBriefsStore;
