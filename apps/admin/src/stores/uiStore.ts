// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – UI Store
// Sidebar state & active section management
// ─────────────────────────────────────────────────────────────

import { create } from 'zustand';

export type AdminSection =
  | 'dashboard'
  | 'customers'
  | 'operators'
  | 'agents'
  | 'models'
  | 'billing'
  | 'compliance'
  | 'onboarding'
  | 'audit'
  | 'features'
  | 'firm_pov'
  | 'connectors'
  | 'learning_effectiveness'
  | 'benchmarks'
  | 'system'
  | 'maintenance'
  | 'settings';

interface UIState {
  sidebarExpanded: boolean;
  activeSection: AdminSection;
  setSidebarExpanded: (expanded: boolean) => void;
  toggleSidebar: () => void;
  setActiveSection: (section: AdminSection) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarExpanded: true,
  activeSection: 'dashboard',
  setSidebarExpanded: (expanded) => set({ sidebarExpanded: expanded }),
  toggleSidebar: () =>
    set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),
  setActiveSection: (section) => set({ activeSection: section }),
}));
