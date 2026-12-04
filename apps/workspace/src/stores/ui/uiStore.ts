/**
 * Cyrenza UI Store
 *
 * Manages UI state: theme, sidebar, navigation, and notifications.
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { eventBus } from '@/lib/eventBus';
import type {
  UIStore,
  UIState,
  Theme,
  Notification,
  NotificationType,
  SelectedDocument,
  Toast,
} from './types';

// =============================================================================
// INITIAL STATE  (deterministic – must match server render to avoid hydration mismatch)
// =============================================================================

const initialState: UIState = {
  theme: 'system',
  resolvedTheme: 'light',
  sidebar: {
    isCollapsed: false,
    width: 280,
    activeSection: null,
  },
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
    breadcrumbTrail: [],
    breadcrumbResetTrigger: 0,
  },
  workspaceUI: {
    showDocPanel: false,
    docPanelContent: '',
    docPanelWidth: 50,
    docPanelDragging: false,
    showCitationPanel: false,
    showSidebarWithPanels: false,
    selectedCitation: null,
    selectedDocument: null,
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
          // next-themes owns the <html> class + persistence (see ThemeBridge).
          // A Zustand action can't call the useTheme() hook, so forward the
          // intent via an event the ThemeBridge listens for; it flips the class
          // through next-themes and mirrors the resolved value back here.
          set({ theme });
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('cyrenza:set-theme', { detail: theme }));
          }
        },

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
        // NAVIGATION ACTIONS
        // =====================================================================

        setCurrentRoute: (route: string) => {
          const { navigation } = get();
          set({
            navigation: { ...navigation, currentRoute: route, breadcrumbTrail: [] },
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

        // =====================================================================
        // RESET
        // =====================================================================

        reset: () => set(initialState),
      }),
      {
        name: 'cyrenza-ui',
        partialize: (state) => ({
          theme: state.theme,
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
            sidebar?: { isCollapsed?: boolean; width?: number };
            navigation?: { currentRoute?: string };
          };

          const theme = persistedData.theme || current.theme;

          return {
            ...current,
            theme,
            resolvedTheme: resolveTheme(theme),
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
});

// Listen for artifact events from chat (decoupled via eventBus)
eventBus.on('chat:artifact_content', (payload) => {
  const store = useUIStore.getState();
  if (store.workspaceUI.selectedDocument?.artifact_id === payload.artifact_id) store.setDocPanelContent(payload.content);
});

function isSelectedDocument(artifact: Record<string, unknown>): artifact is Record<string, unknown> & SelectedDocument {
  return typeof artifact.artifact_id === 'string'
    && typeof artifact.type === 'string'
    && typeof artifact.title === 'string'
    && typeof artifact.content === 'string'
    && typeof artifact.format === 'string';
}

eventBus.on('chat:open_doc_panel', (artifact: Record<string, unknown>) => {
  if (isSelectedDocument(artifact)) {
    const store = useUIStore.getState();
    const selected = store.workspaceUI.selectedDocument;
    if (store.workspaceUI.showDocPanel && selected && selected.artifact_id !== artifact.artifact_id) return;
    store.openDocPanel(artifact);
  }
});

eventBus.on('chat:conversation_unavailable', ({ conversationId, wasActive, artifactIds }) => {
  const store = useUIStore.getState();
  const selected = store.workspaceUI.selectedDocument;
  if (selected && (selected.sourceConversationId === conversationId || artifactIds?.includes(selected.artifact_id))) {
    store.setSelectedDocument(null);
    store.setDocPanelContent('');
    store.setShowDocPanel(false);
  }
  if (wasActive) {
    store.setSelectedCitation(null);
    store.setShowCitationPanel(false);
  }
});
// =============================================================================
// SELECTORS
// =============================================================================

export const selectTheme = (state: UIStore) => state.theme;
export const selectResolvedTheme = (state: UIStore) => state.resolvedTheme;
export const selectIsDarkMode = (state: UIStore) => state.resolvedTheme === 'dark';

export const selectSidebar = (state: UIStore) => state.sidebar;
export const selectIsSidebarCollapsed = (state: UIStore) => state.sidebar.isCollapsed;

export const selectCommandPalette = (state: UIStore) => state.commandPalette;
export const selectIsCommandPaletteOpen = (state: UIStore) => state.commandPalette.isOpen;

// Notification selectors moved to notificationStore.ts
// Legacy aliases kept for backward compat within useUIStore consumers
export const selectUINotifications = (state: UIStore) => state.notifications;
export const selectUIToasts = (state: UIStore) => state.toasts;

export const selectIsGlobalLoading = (state: UIStore) => state.isGlobalLoading;

// Navigation selectors
export const selectCurrentRoute = (state: UIStore) => state.navigation.currentRoute;
export const selectBreadcrumbTrail = (state: UIStore) => state.navigation.breadcrumbTrail;
export const selectBreadcrumbResetTrigger = (state: UIStore) => state.navigation.breadcrumbResetTrigger;

// Workspace UI selectors
export const selectShowDocPanel = (state: UIStore) => state.workspaceUI.showDocPanel;
export const selectDocPanelContent = (state: UIStore) => state.workspaceUI.docPanelContent;
export const selectDocPanelWidth = (state: UIStore) => state.workspaceUI.docPanelWidth;
export const selectSelectedDocument = (state: UIStore) => state.workspaceUI.selectedDocument;
export const selectShowCitationPanel = (state: UIStore) => state.workspaceUI.showCitationPanel;
export const selectSelectedCitation = (state: UIStore) => state.workspaceUI.selectedCitation;

// =============================================================================
// SYSTEM THEME LISTENER — removed. next-themes (see app/providers + ThemeBridge)
// now owns the <html> class, system-preference tracking, and the pre-paint
// no-FOUC script. This module no longer touches the document class.
// =============================================================================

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
