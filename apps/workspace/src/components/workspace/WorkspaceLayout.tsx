import React, { useState, useCallback } from 'react';
import { ErrorBoundary } from '@/components/ui/feedback/error-boundary';
import { useWorkspacesStore, useAuthStore, useUIStore, useChatStore } from '@/stores';
import { useUIHasHydrated } from '@/stores/ui/uiStore';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { Session } from './Session';
import { CommandPalette } from '../ui/command/command-palette';
import { Vault } from './Vault';
import { VaultTrash } from './VaultTrash';
import { FirmKnowledge } from './FirmKnowledge';
import { Import } from './Import';
import { Workflows } from './Workflows';
import { WorkspaceSettings } from './WorkspaceSettings';
import { AccountSettingsSection } from '@/components/admin/sections';
import PersonalWorkspaceSettings from '@/components/admin/sections/WorkspaceSettings';
// REMOVED: SettingsModal, ConnectionsModal, TeamspacesModal, ProjectPageNew - features consolidated
import { ImportModal } from './ImportModal';
import { BillingModal } from './BillingModal';
// REMOVED: TaskViewPanel - streaming consolidated into Session.tsx via chatStore
// import { Resources } from './Resources';
// import { Canvas } from './Canvas';
// import { WorkflowBuilderFlow } from './WorkflowBuilderFlow';
// import { Insights } from './Insights';
import { WorkspaceHeader } from './WorkspaceHeader';
import InsightsPeek from './InsightsPeek';
import DocPanel from './DocPanel';
import CitationPanel from './CitationPanel';
import { AIChatSidePeek } from './AIChatSidePeek';

type ProductRoute = 'session' | 'deals' | 'vault' | 'firm-knowledge';

const PRODUCT_ROUTES: ProductRoute[] = ['session', 'deals', 'vault', 'firm-knowledge'];

function normalizeProductRoute(route: string): ProductRoute | null {
  return PRODUCT_ROUTES.includes(route as ProductRoute) ? route as ProductRoute : null;
}

export const WorkspaceLayout: React.FC = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  
  // UI Store for navigation and workspace UI state
  const currentRoute = useUIStore((state) => state.navigation.currentRoute);
  const setCurrentRoute = useUIStore((state) => state.setCurrentRoute);
  const activeProductRoute = normalizeProductRoute(currentRoute);
  const [warmProductRoutes, setWarmProductRoutes] = useState<Set<ProductRoute>>(
    () => new Set(activeProductRoute ? [activeProductRoute] : ['session']),
  );

  React.useEffect(() => {
    if (!activeProductRoute) return;
    setWarmProductRoutes((current) => {
      if (current.has(activeProductRoute)) return current;
      const next = new Set(current);
      next.add(activeProductRoute);
      return next;
    });
  }, [activeProductRoute]);

  React.useEffect(() => {
    const warmAll = () => setWarmProductRoutes(new Set(PRODUCT_ROUTES));
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(warmAll, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = globalThis.setTimeout(warmAll, 500);
    return () => globalThis.clearTimeout(id);
  }, []);

  const productRoutesToRender = new Set(warmProductRoutes);
  if (activeProductRoute) productRoutesToRender.add(activeProductRoute);
  
  // Workspace UI state
  const currentAIEmployee = useUIStore((state) => state.workspaceUI.currentAIEmployee);
  const currentProject = useUIStore((state) => state.workspaceUI.currentProject);
  // REMOVED: showTaskView - streaming consolidated into Session.tsx
  const showImportModal = useUIStore((state) => state.workspaceUI.showImportModal);
  const closeImportModal = useUIStore((state) => state.closeImportModal);
  const showBillingModal = useUIStore((state) => state.workspaceUI.showBillingModal);
  const closeBillingModal = useUIStore((state) => state.closeBillingModal);
  const showSidebarWithPanels = useUIStore((state) => state.workspaceUI.showSidebarWithPanels);
  const setShowSidebarWithPanels = useUIStore((state) => state.setShowSidebarWithPanels);
  const showDocPanel = useUIStore((state) => state.workspaceUI.showDocPanel);
  const showCitationPanel = useUIStore((state) => state.workspaceUI.showCitationPanel);
  const docPanelWidth = useUIStore((state) => state.workspaceUI.docPanelWidth);
  const isDocPanelDragging = useUIStore((state) => state.workspaceUI.docPanelDragging);
  const setCurrentProject = useUIStore((state) => state.setCurrentProject);
  const setCurrentAIEmployee = useUIStore((state) => state.setCurrentAIEmployee);
  const currentCanvasType = useUIStore((state) => state.workspaceUI.currentCanvasType);
  const currentCanvasTitle = useUIStore((state) => state.workspaceUI.canvasTitle);
  const setCanvasType = useUIStore((state) => state.setCurrentCanvasType);
  const setCanvasTitle = useUIStore((state) => state.setCanvasTitle);
  
  // Sidebar state from UI store
  const sidebarCollapsed = useUIStore((state) => state.sidebar.isCollapsed);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  
  // Workspace from workspaces store
  const currentWorkspace = useWorkspacesStore((state) => 
    state.currentWorkspaceId ? state.workspaces.get(state.currentWorkspaceId) : null
  );
  
  // Local state for features not yet in store
  const [showInsightsPeek, setShowInsightsPeek] = useState(false);
  const [showCyrenzaSidePeek, setShowCyrenzaSidePeek] = useState(false);
  const [assistantDealId, setAssistantDealId] = useState<string | null>(null);
  const [assistantFiles, setAssistantFiles] = useState<File[]>([]);
  const [selectedInsight] = useState<unknown | null>(null);
  const [canvasViewOptions] = useState<{ onSwitchToTable?: () => void; onSwitchToDocument?: () => void }>({});
  
  const closeInsightsPeek = useCallback(() => setShowInsightsPeek(false), []);
  const setShowDocPanel = useUIStore((state) => state.setShowDocPanel);
  const setShowCitationPanel = useUIStore((state) => state.setShowCitationPanel);
  const closeDocPanel = useCallback(() => setShowDocPanel(false), [setShowDocPanel]);
  const closeCitationPanel = useCallback(() => setShowCitationPanel(false), [setShowCitationPanel]);
  React.useEffect(() => {
    const openCyrenza = (event: Event) => {
      const detail = (event as CustomEvent<{ dealId?: string; files?: File[] }>).detail;
      setShowDocPanel(false);
      setShowCitationPanel(false);
      setShowInsightsPeek(false);
      setAssistantDealId(detail?.dealId || null);
      setAssistantFiles(detail?.files || []);
      setShowCyrenzaSidePeek(true);
    };
    window.addEventListener('cyrenza:open-assistant', openCyrenza);
    return () => window.removeEventListener('cyrenza:open-assistant', openCyrenza);
  }, [setShowCitationPanel, setShowDocPanel]);

  React.useEffect(() => {
    if (showDocPanel || showCitationPanel || showInsightsPeek) {
      setShowCyrenzaSidePeek(false);
    }
  }, [showCitationPanel, showDocPanel, showInsightsPeek]);

  // Chat store for new session shortcut
  const startNewChat = useChatStore((state) => state.createConversation);
  
  // Command palette state
  const [showCommandPalette, setShowCommandPalette] = useState(false);

  // Mobile edge swipe to reveal sidebar
  React.useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;
    const EDGE_THRESHOLD = 20; // Start touch must be within 20px of edge
    const SWIPE_THRESHOLD = 80; // Minimum distance to trigger
    
    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    };
    
    const handleTouchEnd = (e: TouchEvent) => {
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = Math.abs(touch.clientY - touchStartY);
      
      // Only trigger if horizontal swipe is dominant and started from edge
      if (deltaY < 100 && touchStartX < EDGE_THRESHOLD && deltaX > SWIPE_THRESHOLD) {
        // Swipe right from left edge - expand sidebar
        if (sidebarCollapsed) {
          toggleSidebar();
        }
      } else if (deltaY < 100 && deltaX < -SWIPE_THRESHOLD && !sidebarCollapsed) {
        // Swipe left - collapse sidebar
        toggleSidebar();
      }
    };
    
    // Only add listeners on mobile/tablet
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      document.addEventListener('touchstart', handleTouchStart, { passive: true });
      document.addEventListener('touchend', handleTouchEnd, { passive: true });
    }
    
    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [sidebarCollapsed, toggleSidebar]);

  // Keyboard shortcuts: Cmd+\ (sidebar), Cmd+K (command palette), Cmd+N (new session)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      const target = e.target as HTMLElement;
      const isTyping = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        toggleSidebar();
      }
      
      // Cmd+K - Command palette (always works)
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(true);
      }
      
      // Cmd+N - New session (only if not typing)
      if ((e.metaKey || e.ctrlKey) && e.key === 'n' && !isTyping) {
        e.preventDefault();
        startNewChat();
        setCurrentRoute('session');
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar, startNewChat, setCurrentRoute]);

  // Dev mode auto-login — if not authenticated and running in dev, trigger
  // devLogin so teammates accessing via dev tunnel get a real JWT + workspace.
  const devLogin = useAuthStore((s) => s.devLogin);
  React.useEffect(() => {
    if (!isAuthenticated && process.env.NODE_ENV === 'development') {
      devLogin().catch(() => {/* silent — login page fallback */});
    }
  }, [isAuthenticated, devLogin]);

  // Boot-time stream recovery — if the previous session crashed / reloaded
  // mid-turn, the chat store left a breadcrumb in localStorage. Once we're
  // authenticated, ask the backend for the snapshot and integrate the
  // partial output. Runs once per auth → ready transition.
  const recoverActiveStream = useChatStore((state) => state.recoverActiveStream);
  const streamRecoveryRanRef = React.useRef(false);
  React.useEffect(() => {
    if (!isAuthenticated || streamRecoveryRanRef.current) return;
    streamRecoveryRanRef.current = true;
    recoverActiveStream().catch((err) => {
      console.warn('[WorkspaceLayout] Stream recovery failed:', err);
    });
  }, [isAuthenticated, recoverActiveStream]);

  // Handle browser back/forward navigation — register once, read current state via store
  React.useEffect(() => {
    const handlePopState = () => {
      const url = new URL(window.location.href);
      if (url.pathname.startsWith('/auth') || url.pathname.startsWith('/admin')) return;

      const route = url.searchParams.get('route');
      const canvasType = url.searchParams.get('canvasType') as 'table' | 'document' | null;
      const canvasTitle = url.searchParams.get('canvasTitle');
      const projectId = url.searchParams.get('projectId');
      const employeeId = url.searchParams.get('employeeId');

      // Read current state from store (not stale closure)
      const store = useUIStore.getState();
      const nav = store.navigation;
      const ws = store.workspaceUI;

      if (!route && !canvasType && !canvasTitle && !projectId && !employeeId) {
        store.setCurrentRoute('session');
        store.setCurrentCanvasType(null);
        store.setCanvasTitle('');
        store.setCurrentProject(null);
        store.setCurrentAIEmployee(null);
        return;
      }

      if (route !== nav.currentRoute) store.setCurrentRoute(route || 'session');
      if (canvasType !== ws.currentCanvasType) store.setCurrentCanvasType(canvasType);
      if (canvasTitle !== ws.canvasTitle) store.setCanvasTitle(canvasTitle || '');
      if (projectId) store.setCurrentProject(projectId);
      else if (ws.currentProject) store.setCurrentProject(null);
      if (employeeId) store.setCurrentAIEmployee(employeeId);
      else if (ws.currentAIEmployee) store.setCurrentAIEmployee(null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  // Store actions are stable refs — listed for exhaustive-deps compliance but won't trigger re-runs
  }, [setCurrentRoute, setCanvasType, setCanvasTitle, setCurrentProject, setCurrentAIEmployee]);

  // Handle initial workspace restoration on page load/refresh
  React.useEffect(() => {
    const hasURLParams = window.location.search.includes('route=') ||
                        window.location.search.includes('projectId=') ||
                        window.location.search.includes('employeeId=');

    if (hasURLParams && !currentRoute && !currentProject && !currentAIEmployee) {
      const url = new URL(window.location.href);
      const route = url.searchParams.get('route');
      const canvasType = url.searchParams.get('canvasType') as 'table' | 'document' | null;
      const urlCanvasTitle = url.searchParams.get('canvasTitle');
      const projectId = url.searchParams.get('projectId');
      const employeeId = url.searchParams.get('employeeId');

      if (route) setCurrentRoute(route);
      if (canvasType) setCanvasType(canvasType);
      if (urlCanvasTitle) setCanvasTitle(urlCanvasTitle);
      if (projectId) setCurrentProject(projectId);
      if (employeeId) setCurrentAIEmployee(employeeId);
    }
  }, []); // Empty dependency array - only run on mount

  // Create initial workspace history entry on first load
  React.useEffect(() => {
    // Only run once on initial mount
    const hasCreatedInitialEntry = sessionStorage.getItem('workspace_initial_entry_created');
    
    if (!hasCreatedInitialEntry) {
      const url = new URL(window.location.href);

      if (!url.searchParams.has('route') &&
          !url.searchParams.has('projectId') &&
          !url.searchParams.has('employeeId')) {
        window.history.pushState({}, '', '/');
      }
      
      // Mark that we've created the initial entry for this session
      sessionStorage.setItem('workspace_initial_entry_created', 'true');
    }
  }, []); // Empty dependency array - runs only once on mount

  // This useEffect is no longer needed since we handle the transition manually in executeDemoTask
  // React.useEffect(() => {
  //   // Demo typing transition handled manually in executeDemoTask function
  // }, []);

  // NOTE: Workspace data loading/saving has been moved to new stores architecture
  // The old useWorkspace store methods (loadWorkspaceDataFromAPI, saveWorkspaceDataToAPI) 
  // are now handled by individual domain stores (useWorkspacesStore, useSourcesStore, etc.)

  // Always render workspace content immediately - no waiting for initialization
  // Calculate sidebar width based on state: collapsed (52px), expanded (280px)
  // When panels are open: sidebar collapsed by default
  const isPanelOpen = showDocPanel || showCitationPanel || showCyrenzaSidePeek;
  
  // Reset showSidebarWithPanels when panels close (use ref to prevent effect loop)
  const prevIsPanelOpen = React.useRef(isPanelOpen);
  React.useEffect(() => {
    // Only reset when panels transition from open → closed
    if (prevIsPanelOpen.current && !isPanelOpen && showSidebarWithPanels) {
      setShowSidebarWithPanels(false);
    }
    prevIsPanelOpen.current = isPanelOpen;
  }, [isPanelOpen, showSidebarWithPanels, setShowSidebarWithPanels]);
  
  // 2026-05-12 — auto-collapse the sidebar on small viewports so
  // mobile users don't see a 280px sidebar eating the screen. The
  // mobile overlay on line 335 (lg:hidden) provides the dimmed
  // background when the sidebar IS open on mobile; collapsing by
  // default keeps the chat surface dominant.
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // When panel is open and sidebar shown, always use collapsed mode.
  // On mobile, also default to collapsed.
  const effectiveSidebarCollapsed =
    isPanelOpen || isMobile ? true : sidebarCollapsed;

  const sidebarWidth = effectiveSidebarCollapsed ? 52 : 280;
  
  // Sidebar offset for panel width calculations (must match DocPanel/CitationPanel)
  const panelSidebarOffset = showSidebarWithPanels ? 56 : 0;
  
  // Custom toggle handler for when panels are open
  const handleSidebarToggle = () => {
    if (isPanelOpen) {
      setShowSidebarWithPanels(!showSidebarWithPanels);
    } else {
      toggleSidebar();
    }
  };

  // Block rendering until Zustand persist has restored state from localStorage.
  // Without this the component renders with defaults (sidebar open, Session page)
  // for one paint frame, then flips to the persisted state — causing visible
  // flashes of wrong content. Returning a matching-background shell prevents any
  // flash; the real UI appears only once hydration is complete.
  const uiHydrated = useUIHasHydrated();
  
  if (!uiHydrated) {
    // Hydration shell — match the desk colour so we don't flash the
    // canvas colour through the unhydrated frame.
    return <div className="h-screen bg-[hsl(var(--desk-bg))]" />;
  }

  return (
    // Outer = the "desk". Distinct from the sidebar (sidebar lives on top of
    // the desk and reads as a discrete navigation panel). The canvas (page
    // content) sits on the desk like paper on a table.
    <div className="h-screen flex overflow-hidden overscroll-none bg-[hsl(var(--desk-bg))]">
      {/* Mobile Sidebar Overlay */}
      {!effectiveSidebarCollapsed && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={handleSidebarToggle}
        />
      )}

      {/* Sidebar Container - Collapsed icon bar (52px), Expanded full sidebar (280px).
          pt-2.5 matches the desk gutter's top padding (p-2.5) so the sidebar
          header (h-[52px]) and the canvas header (h-[52px]) start at the
          exact same Y coordinate. Without this offset the sidebar header
          sits flush against the viewport top while the canvas header floats
          10px down — small but visually obvious misalignment. */}
      <div
        className="h-full z-50 relative flex-shrink-0 bg-[hsl(var(--sidebar-bg))] pt-2.5 transition-all duration-300 ease-out"
        style={{
          width: sidebarWidth,
          minWidth: sidebarWidth
        }}
      >
        <WorkspaceSidebar
          collapsed={effectiveSidebarCollapsed}
          onToggle={handleSidebarToggle}
          compact={false}
        />
      </div>

      {/* Desk gutter — uniform 10px on all sides regardless of sidebar state.
          The sidebar items now extend flush to the sidebar's right edge
          (pl-2.5 pr-0 inside the sidebar), so a 10px desk gutter between
          sidebar and canvas is needed in BOTH collapsed and expanded states
          to keep the canvas from sitting directly against the active-item
          highlight. */}
      <div className="flex min-w-0 flex-1 overflow-hidden gap-2.5 p-2.5">
        {/* Canvas — single floating surface that holds the page header AND
            the page content. Rounded corners make it read as a discrete
            "card" sitting on top of the desk. */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background">
          {/* Header lives at the top of the canvas (was a separate strip before) */}
          <WorkspaceHeader
            showSidebarToggle={false}
            onToggleSidebar={handleSidebarToggle}
            canvasType={currentCanvasType as 'document' | 'table' | null | undefined}
            onSwitchToTable={canvasViewOptions.onSwitchToTable}
            onSwitchToDocument={canvasViewOptions.onSwitchToDocument}
          />

          {/* Content with dynamic margin for side panels */}
          <div
            className={`flex-1 flex flex-col min-w-0 overflow-hidden bg-background ${!isDocPanelDragging ? 'transition-[margin] duration-500 ease-out' : ''}`}
            style={{
              marginRight: showCyrenzaSidePeek
                ? 0
                : showDocPanel && showCitationPanel
                ? `calc(75vw - ${panelSidebarOffset * 1.5}px)`
                : showDocPanel
                  ? `calc(${docPanelWidth}vw - ${panelSidebarOffset}px)`
                  : showCitationPanel
                    ? `calc(50vw - ${panelSidebarOffset / 2}px)`
                    : 0
            }}
          >
            <div className="flex-1 overflow-hidden relative">
              {/* Top fade scrim — content fades INTO the header strip above
                  instead of cutting hard at the header's bottom border. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-background via-background/80 to-transparent z-10"
              />
              <ErrorBoundary>
                <div className="h-full w-full overflow-y-auto overflow-x-hidden overscroll-none">
                  {activeProductRoute ? (
                    <>
                      {productRoutesToRender.has('session') && (
                        <div className={activeProductRoute === 'session' ? 'h-full w-full' : 'hidden'}>
                          <Session />
                        </div>
                      )}
                      {productRoutesToRender.has('deals') && (
                        <div className={activeProductRoute === 'deals' ? 'h-full w-full' : 'hidden'}>
                          <Workflows />
                        </div>
                      )}
                      {productRoutesToRender.has('vault') && (
                        <div className={activeProductRoute === 'vault' ? 'h-full w-full' : 'hidden'}>
                          <Vault />
                        </div>
                      )}
                      {productRoutesToRender.has('firm-knowledge') && (
                        <div className={activeProductRoute === 'firm-knowledge' ? 'h-full w-full' : 'hidden'}>
                          <FirmKnowledge />
                        </div>
                      )}
                    </>
                  ) : currentRoute === 'vault-trash' ? (
                    <VaultTrash />
                  ) : currentRoute === 'settings' ? (
                    <div className="h-full overflow-y-auto overscroll-none bg-background">
                      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
                        <AccountSettingsSection />
                      </div>
                    </div>
                  ) : currentRoute === 'personal-settings' ? (
                    <div className="h-full overflow-y-auto overscroll-none bg-background">
                      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
                        <PersonalWorkspaceSettings workspaceId={currentWorkspace?.workspace_id || ''} />
                      </div>
                    </div>
                  ) : currentRoute === 'import' ? (
                    <Import />
                  ) : currentRoute === 'workspace-settings' ? (
                    <WorkspaceSettings />
                  ) : (
                    <Session />
                  )}
                </div>
              </ErrorBoundary>
              {/* Bottom fade scrim — content fades INTO the canvas bottom
                  edge so the last visible row doesn't cut sharply. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-background via-background/80 to-transparent z-10"
              />
            </div>
          </div>
        </div>

        <AIChatSidePeek
          isOpen={showCyrenzaSidePeek}
          onClose={() => setShowCyrenzaSidePeek(false)}
          docked={!isMobile}
          dealId={assistantDealId}
          initialFiles={assistantFiles}
          onInitialFilesConsumed={() => setAssistantFiles([])}
        />
      </div>

      {/* REMOVED: Settings Modal - settings now in Settings section */}

      {/* REMOVED: Connections Modal - now part of Records component */}

      {/* REMOVED: Teamspaces Modal - feature not needed */}

      {/* Import Modal */}
      {showImportModal && (
        <ImportModal isOpen={showImportModal} onClose={closeImportModal} />
      )}

      {/* Billing Modal */}
      {showBillingModal && (
        <BillingModal isOpen={showBillingModal} onClose={closeBillingModal} />
      )}
      
      {/* Insights Peek */}
      <InsightsPeek 
        isOpen={showInsightsPeek} 
        onClose={closeInsightsPeek} 
        insight={selectedInsight} 
      />
      
      {/* Doc Panel - AI document generation sidebar */}
      <DocPanel isOpen={showDocPanel} onClose={closeDocPanel} />
      
      {/* Citation Panel - AI citations sidebar */}
      <CitationPanel isOpen={showCitationPanel} onClose={closeCitationPanel} />

      {/* Command Palette - Cmd+K */}
      <CommandPalette 
        isOpen={showCommandPalette} 
        onClose={() => setShowCommandPalette(false)} 
      />
    </div>
  );
};
