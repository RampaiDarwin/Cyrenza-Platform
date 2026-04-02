/**
 * Admin UI Store — client-only tab state.
 * All server data (users, roles, agents, etc.) lives in React Query hooks (hooks/useAdmin.ts).
 */

import { create } from 'zustand';
import type { AdminTab } from './types';

interface AdminUIState {
  activeTab: AdminTab;
}

interface AdminUIActions {
  setActiveTab: (tab: AdminTab) => void;
  reset: () => void;
}

type AdminUIStore = AdminUIState & AdminUIActions;

const initialState: AdminUIState = {
  activeTab: 'organization',
};

export const useAdminUIStore = create<AdminUIStore>()((set) => ({
  ...initialState,
  setActiveTab: (tab) => set({ activeTab: tab }),
  reset: () => set(initialState),
}));
