/**
 * Cyrenza UI Store
 *
 * Manages UI state: theme, sidebar, panels, modals, notifications.
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { eventBus } from '@/lib/eventBus';
import type {
  UIStore,
  UIState,
  Theme,
  ModalType,
  PanelState,
  PanelPosition,
  Notification,
  NotificationType,
  Toast,
} from './types';

// =============================================================================
// INITIAL STATE  (deterministic – must match server render to avoid hydration mismatch)
// =============================================================================

const initialState: UIState = {
  theme: 'system',
  resolvedTheme: 'light',
  showThinking: true,
  sidebar: {
    isCollapsed: false,
    width: 280,
    activeSection: null,
  },
  panels: new Map(),
  modals: new Map(),
  commandPalette: {
    isOpen: false,
    query: '',
  },
  notifications: [],
  toasts: [],
  isGlobalLoading: false,
  globalLoadingMessage: undefined,
  focusedElementId: null,
  navigation: {
    currentRoute: 'session',
    currentPage: null,
    breadcrumbTrail: [],
    breadcrumbResetTrigger: 0,
  },
  workspaceUI: {
    currentAIEmployee: null,
    currentProject: null,
    currentWorkspace: null,
    canvasTitle: '',
    currentCanvasType: null,
    currentWorkflowName: '',
    showTaskView: false,
    showQuickTask: false,
    activeTask: null,
    isTaskRunning: false,
    showDocPanel: false,
    docPanelContent: '',
    docPanelWidth: 50,
    docPanelDragging: false,
    showCitationPanel: false,
    showSidebarWithPanels: false,
    selectedCitation: null,
    selectedDocument: null,
    showImportModal: false,
    showBillingModal: false,
    sidebarHidden: false,
    workspaceViewMode: 'all',
  },
};

// =============================================================================
// HELPERS
// =============================================================================

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') {
    return getSystemTheme();
  }
  return theme;
}

// =============================================================================
// STORE
// =============================================================================

export const useUIStore = create<UIStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // =====================================================================
        // THEME ACTIONS
        // =====================================================================

        setTheme: (theme: Theme) => {
          const resolvedTheme = resolveTheme(theme);
          set({ theme, resolvedTheme });

          // Apply to document
          if (typeof document !== 'undefined') {
            document.documentElement.classList.remove('light', 'dark');
            document.documentElement.classList.add(resolvedTheme);
          }
        },

        // Show-thinking preference (May 2026). Persists across sessions
        // via the partialize block below; sendMessage forwards the value
        // as `show_thinking: false` when the user has opted out.
        setShowThinking: (value: boolean) => set({ showThinking: value }),

        // =====================================================================
        // SIDEBAR ACTIONS
        // =====================================================================

        toggleSidebar: () => {
          const { sidebar } = get();
          set({
            sidebar: { ...sidebar, isCollapsed: !sidebar.isCollapsed },
          });
        },

        setSidebarCollapsed: (collapsed: boolean) => {
          const { sidebar } = get();
          set({
            sidebar: { ...sidebar, isCollapsed: collapsed },
          });
        },

        setSidebarWidth: (width: number) => {
          const { sidebar } = get();
          set({
            sidebar: { ...sidebar, width: Math.max(200, Math.min(400, width)) },
          });
        },

        setSidebarSection: (section: string | null) => {
          const { sidebar } = get();
          set({
            sidebar: { ...sidebar, activeSection: section },
          });
        },

        // =====================================================================
        // PANEL ACTIONS
        // =====================================================================

        openPanel: (id: string, position: PanelPosition = 'right') => {
          const { panels } = get();
          const existing = panels.get(id);

          const panel: PanelState = existing
            ? { ...existing, isOpen: true }
            : {
                id,
                position,
                isOpen: true,
                width: position === 'right' || position === 'left' ? 400 : undefined,
                height: position === 'bottom' ? 300 : undefined,
                minWidth: 300,
                minHeight: 200,
              };

          const newPanels = new Map(panels);
          newPanels.set(id, panel);
          set({ panels: newPanels });
        },

        closePanel: (id: string) => {
          const { panels } = get();
          const panel = panels.get(id);

          if (panel) {
            const newPanels = new Map(panels);
            newPanels.set(id, { ...panel, isOpen: false });
            set({ panels: newPanels });
          }
        },

        togglePanel: (id: string) => {
          const { panels } = get();
          const panel = panels.get(id);

          if (panel) {
            const newPanels = new Map(panels);
            newPanels.set(id, { ...panel, isOpen: !panel.isOpen });
            set({ panels: newPanels });
          } else {
            get().openPanel(id);
          }
        },

        resizePanel: (id: string, dimension: { width?: number; height?: number }) => {
          const { panels } = get();
          const panel = panels.get(id);

          if (panel) {
            const newPanels = new Map(panels);
            newPanels.set(id, {
              ...panel,
              width: dimension.width ?? panel.width,
              height: dimension.height ?? panel.height,
            });
            set({ panels: newPanels });
          }
        },

        // =====================================================================
        // MODAL ACTIONS
        // =====================================================================

        openModal: (type: ModalType, props?: Record<string, unknown>) => {
          const { modals } = get();
          const newModals = new Map(modals);
          newModals.set(type, { type, isOpen: true, props });
          set({ modals: newModals });
        },

        closeModal: (type: ModalType) => {
          const { modals } = get();
          if (modals.has(type)) {
            const newModals = new Map(modals);
            newModals.delete(type);
            set({ modals: newModals });
          }
        },

        closeAllModals: () => {
          set({ modals: new Map() });
        },

        // =====================================================================
        // COMMAND PALETTE ACTIONS
        // =====================================================================

        openCommandPalette: (context?: string) => {
          set({
            commandPalette: {
              isOpen: true,
              query: '',
              context,
            },
          });
        },

        closeCommandPalette: () => {
          set({
            commandPalette: {
              isOpen: false,
              query: '',
              context: undefined,
            },
          });
        },

        setCommandPaletteQuery: (query: string) => {
          const { commandPalette } = get();
          set({
            commandPalette: { ...commandPalette, query },
          });
        },

        // =====================================================================
        // NOTIFICATION ACTIONS
        // =====================================================================

        addNotification: (notification: Omit<Notification, 'id'>) => {
          const id = generateId();
          const { notifications } = get();

          const newNotification: Notification = {
            ...notification,
            id,
            duration: notification.duration ?? 5000,
          };

          set({ notifications: [...notifications, newNotification] });

          // Auto-remove after duration
          if (newNotification.duration && newNotification.duration > 0) {
            setTimeout(() => {
              get().removeNotification(id);
            }, newNotification.duration);
          }

          return id;
        },

        removeNotification: (id: string) => {
          const { notifications } = get();
          set({
            notifications: notifications.filter((n) => n.id !== id),
          });
        },

        clearNotifications: () => {
          set({ notifications: [] });
        },

        // =====================================================================
        // TOAST ACTIONS
        // =====================================================================

        showToast: (message: string, type: NotificationType = 'info', duration = 3000) => {
          const id = generateId();
          const { toasts } = get();

          const toast: Toast = { id, message, type, duration };
          set({ toasts: [...toasts, toast] });

          // Auto-remove
          setTimeout(() => {
            get().hideToast(id);
          }, duration);

          return id;
        },

        hideToast: (id: string) => {
          const { toasts } = get();
          set({
            toasts: toasts.filter((t) => t.id !== id),
          });
        },

        // =====================================================================
        // GLOBAL LOADING
        // =====================================================================

        setGlobalLoading: (loading: boolean, message?: string) => {
          set({
            isGlobalLoading: loading,
            globalLoadingMessage: loading ? message : undefined,
          });
        },

        // =====================================================================
        // FOCUS
        // =====================================================================

        setFocusedElement: (id: string | null) => {
          set({ focusedElementId: id });
        },
        
        // =====================================================================
        // SIDEBAR HIDDEN
        // =====================================================================
        
        toggleSidebarHidden: () => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, sidebarHidden: !workspaceUI.sidebarHidden },
          });
        },
        
        setSidebarHidden: (hidden: boolean) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, sidebarHidden: hidden },
          });
        },

        // =====================================================================
        // NAVIGATION ACTIONS
        // =====================================================================

        setCurrentRoute: (route: string) => {
          const { navigation } = get();
          set({
            navigation: { ...navigation, currentRoute: route, breadcrumbTrail: [] },
          });
        },

        setCurrentPage: (page: string | null) => {
          const { navigation } = get();
          set({
            navigation: { ...navigation, currentPage: page },
          });
        },

        setBreadcrumbTrail: (trail: { label: string; route?: string; onClick?: () => void }[]) => {
          const { navigation } = get();
          set({
            navigation: { ...navigation, breadcrumbTrail: trail },
          });
        },

        triggerBreadcrumbReset: () => {
          const { navigation } = get();
          set({
            navigation: {
              ...navigation,
              breadcrumbResetTrigger: navigation.breadcrumbResetTrigger + 1,
              breadcrumbTrail: [],
            },
          });
        },

        // =====================================================================
        // WORKSPACE UI ACTIONS
        // =====================================================================

        setCurrentAIEmployee: (id: string | null) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, currentAIEmployee: id },
          });
        },

        setCurrentProject: (id: string | null) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, currentProject: id },
          });
        },

        setCurrentWorkspace: (id: string | null) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, currentWorkspace: id },
          });
        },

        setCanvasTitle: (title: string) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, canvasTitle: title },
          });
        },

        setCurrentCanvasType: (type: string | null) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, currentCanvasType: type },
          });
        },

        setWorkflowName: (name: string) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, currentWorkflowName: name },
          });
        },

        setShowTaskView: (show: boolean) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, showTaskView: show },
          });
        },

        setShowQuickTask: (show: boolean) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, showQuickTask: show },
          });
        },

        setActiveTask: (task: unknown | null) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, activeTask: task },
          });
        },

        setIsTaskRunning: (running: boolean) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, isTaskRunning: running },
          });
        },

        createTaskFromChat: (_data: unknown) => {
          // Placeholder for task creation logic
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, showQuickTask: true },
          });
        },

        setShowDocPanel: (show: boolean) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, showDocPanel: show },
          });
        },

        setDocPanelContent: (content: string) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, docPanelContent: content },
          });
        },

        updateDocPanelContent: (content: string) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, docPanelContent: content },
          });
        },

        setDocPanelWidth: (width: number) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, docPanelWidth: width },
          });
        },

        setDocPanelDragging: (dragging: boolean) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, docPanelDragging: dragging },
          });
        },

        setShowCitationPanel: (show: boolean) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, showCitationPanel: show },
          });
        },

        setSelectedCitation: (citation) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, selectedCitation: citation },
          });
        },

        setSelectedDocument: (document) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, selectedDocument: document },
          });
        },

        openCitationPanel: (citation) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { 
              ...workspaceUI, 
              selectedCitation: citation,
              showCitationPanel: true,
            },
          });
        },

        openDocPanel: (document) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { 
              ...workspaceUI, 
              selectedDocument: document,
              docPanelContent: document.content,
              showDocPanel: true,
            },
          });
        },

        setShowSidebarWithPanels: (show: boolean) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, showSidebarWithPanels: show },
          });
        },

        setShowImportModal: (show: boolean) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, showImportModal: show },
          });
        },

        closeImportModal: () => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, showImportModal: false },
          });
        },

        setShowBillingModal: (show: boolean) => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, showBillingModal: show },
          });
        },

        closeBillingModal: () => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, showBillingModal: false },
          });
        },

        setWorkspaceViewMode: (mode: 'all' | 'my-work') => {
          const { workspaceUI } = get();
          set({
            workspaceUI: { ...workspaceUI, workspaceViewMode: mode },
          });
        },

        // =====================================================================
        // RESET
        // =====================================================================

        reset: () => set(initialState),
      }),
      {
        name: 'cyrenza-ui',
        partialize: (state) => ({
          theme: state.theme,
          showThinking: state.showThinking,
          sidebar: {
            isCollapsed: state.sidebar.isCollapsed,
            width: state.sidebar.width,
          },
          navigation: {
            currentRoute: state.navigation.currentRoute,
          },
        }),
        merge: (persisted, current) => {
          const persistedData = persisted as {
            theme?: Theme;
            showThinking?: boolean;
            sidebar?: { isCollapsed?: boolean; width?: number };
            navigation?: { currentRoute?: string };
          };

          const theme = persistedData.theme || current.theme;

          return {
            ...current,
            theme,
            resolvedTheme: resolveTheme(theme),
            showThinking: persistedData.showThinking ?? current.showThinking,
            sidebar: {
              ...current.sidebar,
              isCollapsed: persistedData.sidebar?.isCollapsed ?? current.sidebar.isCollapsed,
              width: persistedData.sidebar?.width ?? current.sidebar.width,
            },
            navigation: {
              ...current.navigation,
              currentRoute: persistedData.navigation?.currentRoute || current.navigation.currentRoute,
            },
          };
        },
        onRehydrateStorage: () => {
          // After persist restores from localStorage, apply the saved theme to the DOM.
          // Without this, the class stays on the initial default because merge()
          // only updates store state, not document.documentElement.
          return (state) => {
            if (state && typeof document !== 'undefined') {
              const resolved = resolveTheme(state.theme);
              document.documentElement.classList.remove('light', 'dark');
              document.documentElement.classList.add(resolved);
            }
          };
        },
      }
    ),
    { name: 'UIStore' }
  )
);

// =============================================================================
// EVENT LISTENERS
// =============================================================================

// Reset navigation to default view when workspace changes
eventBus.on('workspace:changed', () => {
  const store = useUIStore.getState();
  store.setCurrentRoute('session');
  store.setCurrentAIEmployee(null);
  store.setCurrentProject(null);
});

// Listen for artifact events from chat/workflow stores (decoupled via eventBus)
eventBus.on('chat:artifact_content', (payload: { content: string }) => {
  useUIStore.getState().setDocPanelContent(payload.content);
});
eventBus.on('chat:open_doc_panel', (artifact: Record<string, unknown>) => {
  useUIStore.getState().openDocPanel(artifact as any);
});
eventBus.on('workflow:navigate', (payload: { route: string }) => {
  useUIStore.getState().setCurrentRoute(payload.route);
});

// =============================================================================
// SELECTORS
// =============================================================================

export const selectTheme = (state: UIStore) => state.theme;
export const selectResolvedTheme = (state: UIStore) => state.resolvedTheme;
export const selectIsDarkMode = (state: UIStore) => state.resolvedTheme === 'dark';

export const selectSidebar = (state: UIStore) => state.sidebar;
export const selectIsSidebarCollapsed = (state: UIStore) => state.sidebar.isCollapsed;

export const selectPanel = (id: string) => (state: UIStore) => state.panels.get(id);
export const selectIsPanelOpen = (id: string) => (state: UIStore) =>
  state.panels.get(id)?.isOpen ?? false;

export const selectModal = (type: ModalType) => (state: UIStore) => state.modals.get(type);
export const selectIsModalOpen = (type: ModalType) => (state: UIStore) =>
  state.modals.get(type)?.isOpen ?? false;

export const selectCommandPalette = (state: UIStore) => state.commandPalette;
export const selectIsCommandPaletteOpen = (state: UIStore) => state.commandPalette.isOpen;

// Notification selectors moved to notificationStore.ts
// Legacy aliases kept for backward compat within useUIStore consumers
export const selectUINotifications = (state: UIStore) => state.notifications;
export const selectUIToasts = (state: UIStore) => state.toasts;

export const selectIsGlobalLoading = (state: UIStore) => state.isGlobalLoading;

// Navigation selectors
export const selectCurrentRoute = (state: UIStore) => state.navigation.currentRoute;
export const selectCurrentPage = (state: UIStore) => state.navigation.currentPage;
export const selectBreadcrumbTrail = (state: UIStore) => state.navigation.breadcrumbTrail;
export const selectBreadcrumbResetTrigger = (state: UIStore) => state.navigation.breadcrumbResetTrigger;

// Workspace UI selectors
export const selectCurrentAIEmployee = (state: UIStore) => state.workspaceUI.currentAIEmployee;
export const selectCurrentProject = (state: UIStore) => state.workspaceUI.currentProject;
export const selectShowDocPanel = (state: UIStore) => state.workspaceUI.showDocPanel;
export const selectDocPanelContent = (state: UIStore) => state.workspaceUI.docPanelContent;
export const selectDocPanelWidth = (state: UIStore) => state.workspaceUI.docPanelWidth;
export const selectSelectedDocument = (state: UIStore) => state.workspaceUI.selectedDocument;
export const selectShowCitationPanel = (state: UIStore) => state.workspaceUI.showCitationPanel;
export const selectSelectedCitation = (state: UIStore) => state.workspaceUI.selectedCitation;
export const selectWorkspaceViewMode = (state: UIStore) => state.workspaceUI.workspaceViewMode;
export const selectSidebarHidden = (state: UIStore) => state.workspaceUI.sidebarHidden;

// =============================================================================
// SYSTEM THEME LISTENER
// =============================================================================

if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  mediaQuery.addEventListener('change', () => {
    const { theme } = useUIStore.getState();
    if (theme === 'system') {
      useUIStore.getState().setTheme('system');
    }
  });

  // Apply theme on load (remove stale classes first to avoid conflicts)
  const { theme: initialTheme } = useUIStore.getState();
  const initialResolved = resolveTheme(initialTheme);
  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(initialResolved);
}

// =============================================================================
// HYDRATION HOOK
// Track when Zustand persist has finished restoring state from localStorage.
// Components can use this to suppress CSS transitions during the initial
// hydration frame so that restored state (e.g. collapsed sidebar) doesn't
// animate into view.
// =============================================================================

import { useState, useEffect } from 'react';

export function useUIHasHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    // Fail-open: if persist hydration never fires (e.g. storage unavailable),
    // we still want to render the UI rather than a permanent blank screen.
    const persistApi = (useUIStore as unknown as { persist?: unknown }).persist as
      | {
          onFinishHydration?: (cb: () => void) => () => void;
          hasHydrated?: () => boolean;
        }
      | undefined;

    if (!persistApi?.onFinishHydration || !persistApi?.hasHydrated) {
      setHydrated(true);
      return;
    }

    // If persist already finished before this effect runs, flag immediately.
    // The onFinishHydration listener covers the race where it hasn't yet.
    const unsub = persistApi.onFinishHydration(() => setHydrated(true));
    if (persistApi.hasHydrated()) setHydrated(true);

    const t = window.setTimeout(() => setHydrated(true), 750);
    return () => {
      window.clearTimeout(t);
      unsub?.();
    };
  }, []);
  return hydrated;
}
