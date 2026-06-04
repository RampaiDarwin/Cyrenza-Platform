/**
 * Cyrenza Matters Store — Phase H (2026-05).
 *
 * State for the matter primitive: list, detail (with cached workplan
 * snapshots), settings mutations, agent reassignment, and the proactive
 * messages inbox.
 *
 * The detail view is partially mutable from the FE — settings drawer
 * patches the matter row, reassign updates `assigned_agent_id` — so we
 * keep an in-memory `detailById` cache and patch it optimistically.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { mattersApi } from '@/lib/api/matters';
import { isSilentError } from '@/lib/api/errors';
import type {
  MattersStore,
  MattersState,
  MatterDetail,
  ProactiveMessage,
  MatterOwner,
} from './types';

const initialState: MattersState = {
  matters: [],
  detailById: {},
  kpisById: {},
  ownersById: {},
  sharesByMatter: {},
  selectedMatterId: null,
  proactiveMessages: [],

  isLoadingList: false,
  isLoadingDetail: false,
  isLoadingProactive: false,
  isLoadingKpis: false,
  isLoadingOwners: false,
  isLoadingShares: false,
  isSavingSettings: false,
  isReassigning: false,

  error: null,
};

export const useMattersStore = create<MattersStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // -----------------------------------------------------------------------
      // LIST
      // -----------------------------------------------------------------------

      fetchMatters: async (params = {}) => {
        set({ isLoadingList: true, error: null }, false, 'fetchMatters/start');
        try {
          const matters = await mattersApi.list(params);
          set({ matters, isLoadingList: false }, false, 'fetchMatters/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch matters:', error);
          set(
            { error: 'Failed to load matters', isLoadingList: false },
            false,
            'fetchMatters/error',
          );
        }
      },

      // -----------------------------------------------------------------------
      // DETAIL
      // -----------------------------------------------------------------------

      fetchMatterDetail: async (matterId: string) => {
        set({ isLoadingDetail: true, error: null }, false, 'fetchMatterDetail/start');
        try {
          const detail = await mattersApi.get(matterId);
          set(
            (state) => ({
              isLoadingDetail: false,
              detailById: { ...state.detailById, [matterId]: detail },
            }),
            false,
            'fetchMatterDetail/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch matter detail:', error);
          set(
            { error: 'Failed to load matter', isLoadingDetail: false },
            false,
            'fetchMatterDetail/error',
          );
        }
      },

      /**
       * Light poll — replaces only the workplan slice on the cached detail.
       * Caller is responsible for kicking this on a 30s interval while the
       * matter detail page is open.
       */
      fetchMatterWorkplan: async (matterId: string) => {
        try {
          const workplan = await mattersApi.getWorkplan(matterId);
          set(
            (state) => {
              const cur = state.detailById[matterId];
              if (!cur) return {};
              const next: MatterDetail = { ...cur, workplan };
              return { detailById: { ...state.detailById, [matterId]: next } };
            },
            false,
            'fetchMatterWorkplan/success',
          );
        } catch (error) {
          if (!isSilentError(error)) {
            console.error('Failed to fetch workplan:', error);
          }
        }
      },

      selectMatter: (matterId) => {
        set({ selectedMatterId: matterId }, false, 'selectMatter');
      },

      // -----------------------------------------------------------------------
      // MUTATIONS
      // -----------------------------------------------------------------------

      patchMatterSettings: async (matterId, settings) => {
        set({ isSavingSettings: true, error: null }, false, 'patchMatterSettings/start');
        try {
          const updated = await mattersApi.patchSettings(matterId, settings);
          set(
            (state) => {
              const cur = state.detailById[matterId];
              const detailById = cur
                ? { ...state.detailById, [matterId]: { ...cur, matter: updated } }
                : state.detailById;
              const matters = state.matters.map((m) => (m.id === matterId ? updated : m));
              return { isSavingSettings: false, matters, detailById };
            },
            false,
            'patchMatterSettings/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to patch matter settings:', error);
          set(
            { error: 'Failed to update matter settings', isSavingSettings: false },
            false,
            'patchMatterSettings/error',
          );
          throw error;
        }
      },

      reassignMatter: async (matterId, request) => {
        set({ isReassigning: true, error: null }, false, 'reassignMatter/start');
        try {
          const res = await mattersApi.reassign(matterId, request);
          set(
            (state) => {
              const cur = state.detailById[matterId];
              const detailById = cur
                ? {
                    ...state.detailById,
                    [matterId]: {
                      ...cur,
                      matter: { ...cur.matter, assigned_agent_id: res.assigned_agent_id },
                      // The reassignment-suggestion banner clears once the user
                      // accepts; backend will re-emit only on fresh drift.
                      reassignment_suggestion: null,
                    },
                  }
                : state.detailById;
              const matters = state.matters.map((m) =>
                m.id === matterId
                  ? { ...m, assigned_agent_id: res.assigned_agent_id }
                  : m,
              );
              return { isReassigning: false, matters, detailById };
            },
            false,
            'reassignMatter/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to reassign matter:', error);
          set(
            { error: 'Failed to reassign matter', isReassigning: false },
            false,
            'reassignMatter/error',
          );
          throw error;
        }
      },

      // -----------------------------------------------------------------------
      // PROACTIVE MESSAGES
      // -----------------------------------------------------------------------

      fetchProactiveMessages: async (params = {}) => {
        set(
          { isLoadingProactive: true, error: null },
          false,
          'fetchProactiveMessages/start',
        );
        try {
          const raw = await mattersApi.listProactiveMessages(params);
          // Stamp `unread` from acked_at presence so the badge selector is cheap.
          const proactiveMessages: ProactiveMessage[] = raw.map((m) => ({
            ...m,
            unread: !m.acked_at,
          }));
          set(
            { proactiveMessages, isLoadingProactive: false },
            false,
            'fetchProactiveMessages/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch proactive messages:', error);
          set(
            { error: 'Failed to load inbox', isLoadingProactive: false },
            false,
            'fetchProactiveMessages/error',
          );
        }
      },

      // -----------------------------------------------------------------------
      // PHASE I A — KPIs
      // -----------------------------------------------------------------------

      fetchMatterKPIs: async (matterId, windowDays = 30) => {
        set({ isLoadingKpis: true }, false, 'fetchMatterKPIs/start');
        try {
          const kpis = await mattersApi.getKPIs(matterId, windowDays);
          set(
            (state) => ({
              isLoadingKpis: false,
              kpisById: { ...state.kpisById, [matterId]: kpis },
            }),
            false,
            'fetchMatterKPIs/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch KPIs:', error);
          set({ isLoadingKpis: false }, false, 'fetchMatterKPIs/error');
        }
      },

      // -----------------------------------------------------------------------
      // PHASE I D — owners
      // -----------------------------------------------------------------------

      fetchMatterOwners: async (matterId) => {
        set({ isLoadingOwners: true }, false, 'fetchMatterOwners/start');
        try {
          const owners = await mattersApi.listOwners(matterId);
          set(
            (state) => ({
              isLoadingOwners: false,
              ownersById: { ...state.ownersById, [matterId]: owners },
            }),
            false,
            'fetchMatterOwners/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch owners:', error);
          set({ isLoadingOwners: false }, false, 'fetchMatterOwners/error');
        }
      },

      addMatterOwner: async (matterId, request) => {
        try {
          const owner = await mattersApi.addOwner(matterId, request);
          set(
            (state) => {
              const cur = state.ownersById[matterId] ?? [];
              return {
                ownersById: {
                  ...state.ownersById,
                  [matterId]: [...cur.filter((o) => o.agent_id !== owner.agent_id), owner],
                },
              };
            },
            false,
            'addMatterOwner/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to add owner:', error);
          throw error;
        }
      },

      removeMatterOwner: async (matterId, agentId) => {
        try {
          await mattersApi.removeOwner(matterId, agentId);
          set(
            (state) => {
              const cur: MatterOwner[] = state.ownersById[matterId] ?? [];
              return {
                ownersById: {
                  ...state.ownersById,
                  [matterId]: cur.filter((o) => o.agent_id !== agentId),
                },
              };
            },
            false,
            'removeMatterOwner/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to remove owner:', error);
          throw error;
        }
      },

      // -----------------------------------------------------------------------
      // PHASE I B — sharing
      // -----------------------------------------------------------------------

      fetchMatterShares: async (matterId) => {
        set({ isLoadingShares: true }, false, 'fetchMatterShares/start');
        try {
          const shares = await mattersApi.listShares(matterId);
          set(
            (state) => ({
              isLoadingShares: false,
              sharesByMatter: { ...state.sharesByMatter, [matterId]: shares },
            }),
            false,
            'fetchMatterShares/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch shares:', error);
          set({ isLoadingShares: false }, false, 'fetchMatterShares/error');
        }
      },

      createMatterShare: async (matterId, request) => {
        try {
          const res = await mattersApi.createShare(matterId, request);
          // Server stores only the hash; the raw token is ours to surface
          // ONCE — caller is responsible for displaying it. We optimistically
          // add the share to the cache so the list updates.
          set(
            (state) => {
              const cur = state.sharesByMatter[matterId] ?? [];
              return {
                sharesByMatter: {
                  ...state.sharesByMatter,
                  [matterId]: [res.share, ...cur],
                },
              };
            },
            false,
            'createMatterShare/success',
          );
          return res;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to create share:', error);
          throw error;
        }
      },

      revokeMatterShare: async (matterId, shareId) => {
        try {
          await mattersApi.revokeShare(matterId, shareId);
          const nowIso = new Date().toISOString();
          set(
            (state) => {
              const cur = state.sharesByMatter[matterId] ?? [];
              return {
                sharesByMatter: {
                  ...state.sharesByMatter,
                  [matterId]: cur.map((s) =>
                    s.share_id === shareId ? { ...s, revoked_at: s.revoked_at ?? nowIso } : s,
                  ),
                },
              };
            },
            false,
            'revokeMatterShare/success',
          );
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to revoke share:', error);
          throw error;
        }
      },

      // -----------------------------------------------------------------------
      // RESOLUTION HELPERS
      // -----------------------------------------------------------------------

      /**
       * Find a matter id by entity_type + entity_id. Used by the inspector
       * when the chatStore.matterContext only carries the entity coordinates
       * (no UUID yet) — e.g. when a conversation has been anchored mid-flight
       * and the FE hasn't observed the matter row.
       */
      resolveMatterIdByEntity: (entity_type, entity_id) => {
        const m = get().matters.find(
          (m) => m.entity_type === entity_type && m.entity_id === entity_id,
        );
        return m?.id ?? null;
      },

      ackProactiveMessage: async (messageId) => {
        const nowIso = new Date().toISOString();
        // Optimistic local ack so the badge updates immediately.
        set(
          (state) => ({
            proactiveMessages: state.proactiveMessages.map((m) =>
              m.id === messageId
                ? { ...m, acked_at: m.acked_at ?? nowIso, unread: false }
                : m,
            ),
          }),
          false,
          'ackProactiveMessage/optimistic',
        );
        try {
          await mattersApi.ackProactiveMessage(messageId);
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to ack proactive message:', error);
          // Optimistic ack stays — refetch on next mount restores ground
          // truth if the server didn't actually accept the call.
        }
      },
    }),
    { name: 'matters-store' },
  ),
);

export default useMattersStore;
