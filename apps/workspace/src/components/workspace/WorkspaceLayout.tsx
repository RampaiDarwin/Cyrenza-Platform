import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useWorkspacesStore, useAuthStore, useUIStore, useChatStore } from '@/stores';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { Session } from './Session';
import { Records } from './Records';
import { CommandPalette } from '../ui/command/command-palette';
import { Vault } from './Vault';
import { Connections } from './Connections';
import { Settings } from './Settings';
import { Billing } from './Billing';
import { Import } from './Import';
import { Workflows } from './Workflows';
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

export const WorkspaceLayout: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  
  // UI Store for navigation and workspace UI state
  const currentRoute = useUIStore((state) => state.navigation.currentRoute);
  const setCurrentRoute = useUIStore((state) => state.setCurrentRoute);
  
  // Workspace UI state
  const currentAIEmployee = useUIStore((state) => state.workspaceUI.currentAIEmployee);
  const currentProject = useUIStore((state) => state.workspaceUI.currentProject);
  // REMOVED: showTaskView - streaming consolidated into Session.tsx
  const showImportModal = useUIStore((state) => state.workspaceUI.showImportModal);
  const closeImportModal = useUIStore((state) => state.closeImportModal);
  const showBillingModal = useUIStore((state) => state.workspaceUI.showBillingModal);
  const closeBillingModal = useUIStore((state) => state.closeBillingModal);
  const sidebarHidden = useUIStore((state) => state.workspaceUI.sidebarHidden);
  const toggleSidebarHidden = useUIStore((state) => state.toggleSidebarHidden);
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
  const [selectedInsight] = useState<unknown | null>(null);
  const [canvasViewOptions] = useState<{ onSwitchToTable?: () => void; onSwitchToDocument?: () => void }>({});
  
  const closeInsightsPeek = useCallback(() => setShowInsightsPeek(false), []);
  const setShowDocPanel = useUIStore((state) => state.setShowDocPanel);
  const setShowCitationPanel = useUIStore((state) => state.setShowCitationPanel);
  const closeDocPanel = useCallback(() => setShowDocPanel(false), [setShowDocPanel]);
  const closeCitationPanel = useCallback(() => setShowCitationPanel(false), [setShowCitationPanel]);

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
        // Swipe right from left edge - show sidebar
        if (sidebarHidden || sidebarCollapsed) {
          toggleSidebarHidden();
        }
      } else if (deltaY < 100 && deltaX < -SWIPE_THRESHOLD && !sidebarHidden && !sidebarCollapsed) {
        // Swipe left - hide sidebar (only if expanded)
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
  }, [sidebarHidden, sidebarCollapsed, toggleSidebarHidden, toggleSidebar]);

  // Keyboard shortcuts: Cmd+\ (sidebar), Cmd+K (command palette), Cmd+N (new session)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      const target = e.target as HTMLElement;
      const isTyping = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        toggleSidebarHidden();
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
  }, [toggleSidebarHidden, startNewChat, setCurrentRoute]);

  console.log('[WorkspaceLayout] Rendering with state:', { 
    currentRoute, 
    isAuthenticated,
    currentWorkspace: !!currentWorkspace
  });

  // Handle browser back/forward navigation
  React.useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      console.log('🔙 Browser navigation detected:', event);
      
      // Check if we're still in the workspace after the navigation
      const url = new URL(window.location.href);
      const currentPath = url.pathname;
      
      // If we're no longer in /app/workspace, let the browser handle it naturally
      if (!currentPath.startsWith('/app/workspace')) {
        console.log(' Navigation outside workspace detected, allowing normal navigation');
        return;
      }
      
      // Re-parse URL and update workspace state
      const route = url.searchParams.get('route');
      const canvasType = url.searchParams.get('canvasType') as 'table' | 'document' | null;
      const canvasTitle = url.searchParams.get('canvasTitle');
      const projectId = url.searchParams.get('projectId');
      const employeeId = url.searchParams.get('employeeId');
      
      // If no workspace params, go to default workspace state
      if (!route && !canvasType && !canvasTitle && !projectId && !employeeId) {
        console.log('🏠 No workspace params found, showing default workspace state');
        setCurrentRoute('session');
        setCanvasType(null);
        setCanvasTitle('');
        setCurrentProject(null);
        setCurrentAIEmployee(null);
        return;
      }
      
      // Update workspace state to match URL
      if (route !== currentRoute) {
        console.log(' Restoring route from URL:', route);
        setCurrentRoute(route || 'session');
      }
      
      if (canvasType !== currentCanvasType) {
        console.log('🎨 Restoring canvas type from URL:', canvasType);
        setCanvasType(canvasType);
      }
      
      if (canvasTitle !== currentCanvasTitle) {
        console.log(' Restoring canvas title from URL:', canvasTitle);
        setCanvasTitle(canvasTitle || '');
      }
      
      if (projectId) {
        console.log('📁 Restoring project from URL:', projectId);
        setCurrentProject(projectId);
      } else if (currentProject) {
        console.log(' Clearing current project');
        setCurrentProject(null);
      }
      
      if (employeeId) {
        console.log(' Restoring AI employee from URL:', employeeId);
        setCurrentAIEmployee(employeeId);
      } else if (currentAIEmployee) {
        console.log(' Clearing current AI employee');
        setCurrentAIEmployee(null);
      }
    };
    
    // Listen for browser navigation
    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [currentRoute, currentCanvasType, setCurrentRoute, setCanvasType, setCanvasTitle, setCurrentProject, setCurrentAIEmployee]);

  // Handle initial workspace restoration on page load/refresh
  React.useEffect(() => {
    console.log(' WorkspaceLayout mounted - checking for state restoration...');
    
    // Only run on initial mount (not on route changes)
    const hasURLParams = window.location.search.includes('route=') || 
                        window.location.search.includes('projectId=') ||
                        window.location.search.includes('employeeId=');
    
    if (hasURLParams && !currentRoute && !currentProject && !currentAIEmployee) {
      console.log(' Restoring workspace state from URL on page load...');
      
      // Parse URL parameters
      const url = new URL(window.location.href);
      const route = url.searchParams.get('route');
      const canvasType = url.searchParams.get('canvasType') as 'table' | 'document' | null;
      const urlCanvasTitle = url.searchParams.get('canvasTitle');
      const projectId = url.searchParams.get('projectId');
      const employeeId = url.searchParams.get('employeeId');
      
      // Restore state from URL
      if (route) {
        console.log(' Restoring route:', route);
        setCurrentRoute(route);
      }
      
      if (canvasType) {
        console.log('🎨 Restoring canvas type:', canvasType);
        setCanvasType(canvasType);
      }
      
      if (urlCanvasTitle) {
        console.log(' Restoring canvas title:', urlCanvasTitle);
        setCanvasTitle(urlCanvasTitle);
      }
      
      if (projectId) {
        console.log('📁 Restoring project:', projectId);
        setCurrentProject(projectId);
      }
      
      if (employeeId) {
        console.log(' Restoring AI employee:', employeeId);
        setCurrentAIEmployee(employeeId);
      }
    }
  }, []); // Empty dependency array - only run on mount

  // Create initial workspace history entry on first load
  React.useEffect(() => {
    // Only run once on initial mount
    const hasCreatedInitialEntry = sessionStorage.getItem('workspace_initial_entry_created');
    
    if (!hasCreatedInitialEntry) {
      console.log(' Creating initial workspace history entry...');
      
      // Create a base workspace entry in history
      const url = new URL(window.location.href);
      
      // If no workspace params exist, create a clean workspace entry
      if (!url.searchParams.has('route') && 
          !url.searchParams.has('projectId') && 
          !url.searchParams.has('employeeId')) {
        
        // Push the current clean workspace state as the first entry
        window.history.pushState({}, '', '/app/workspace');
        console.log(' Initial workspace history entry created');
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
  // Calculate sidebar width based on state: hidden (0), collapsed (56px), expanded (280px)
  // When panels are open: sidebar hidden by default, but can show collapsed view when user clicks toggle
  const isPanelOpen = showDocPanel || showCitationPanel;
  
  // Reset showSidebarWithPanels when panels close
  React.useEffect(() => {
    if (!isPanelOpen && showSidebarWithPanels) {
      setShowSidebarWithPanels(false);
    }
  }, [isPanelOpen, showSidebarWithPanels, setShowSidebarWithPanels]);
  
  // When panel is open: show collapsed sidebar only if user requested it
  // When panel is closed: use normal sidebarHidden logic
  const effectiveSidebarHidden = isPanelOpen ? !showSidebarWithPanels : sidebarHidden;
  
  // When panel is open and sidebar shown, always use collapsed mode
  const effectiveSidebarCollapsed = isPanelOpen && showSidebarWithPanels ? true : sidebarCollapsed;
  
  const sidebarWidth = effectiveSidebarHidden ? 0 : (effectiveSidebarCollapsed ? 52 : 280);
  
  // Custom toggle handler for when panels are open
  const handleSidebarToggle = () => {
    if (isPanelOpen) {
      setShowSidebarWithPanels(!showSidebarWithPanels);
    } else {
      toggleSidebar();
    }
  };
  
  return (
    <div className="h-screen flex overflow-hidden overscroll-none bg-background">
      {/* Mobile Sidebar Overlay */}
      {!sidebarCollapsed && !effectiveSidebarHidden && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
      
      {/* Sidebar Container - Hidden (0), Collapsed icon bar (56px), Expanded full sidebar (280px) */}
      <motion.div 
        className={`h-full z-40 relative flex-shrink-0 ${effectiveSidebarHidden ? 'overflow-hidden' : 'overflow-visible'} bg-muted/30`}
        initial={false}
        animate={{ 
          width: sidebarWidth,
          minWidth: sidebarWidth
        }}
        transition={{ 
          type: "spring",
          stiffness: 300,
          damping: 30
        }}
      >
        <WorkspaceSidebar 
          collapsed={effectiveSidebarCollapsed}
          hidden={effectiveSidebarHidden}
          onToggle={handleSidebarToggle}
          compact={false}
        />
      </motion.div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white dark:bg-[#121212]">
        {/* Header - Spans across all panels */}
        <WorkspaceHeader 
          showSidebarToggle={effectiveSidebarHidden} 
          onToggleSidebar={handleSidebarToggle}
          canvasType={currentCanvasType as 'document' | 'table' | null | undefined}
          onSwitchToTable={canvasViewOptions.onSwitchToTable}
          onSwitchToDocument={canvasViewOptions.onSwitchToDocument}
        />
        
        {/* Content with dynamic margin for panels */}
        <div 
          className={`flex-1 flex flex-col min-w-0 overflow-hidden bg-white dark:bg-[#121212] ${!isDocPanelDragging ? 'transition-[margin] duration-500 ease-out' : ''}`}
          style={{ 
            marginRight: showDocPanel && showCitationPanel 
              ? `calc(75% - ${sidebarWidth}px)` 
              : showDocPanel 
                ? `calc(${docPanelWidth}% - ${sidebarWidth}px)` 
                : showCitationPanel 
                  ? `calc(50% - ${sidebarWidth}px)` 
                  : 0 
          }}
        >
        
        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full w-full overflow-y-auto overflow-x-hidden overscroll-none">
            {currentRoute === 'session' ? (
              <Session />
            ) : currentRoute === 'vault' ? (
              <Vault />
            ) : currentRoute === 'records' ? (
              <Records />
            ) : currentRoute === 'workflows' ? (
              <Workflows />
            ) : currentRoute === 'connections' ? (
              <Connections />
            ) : currentRoute === 'settings' ? (
              <Settings />
            ) : currentRoute === 'billing' ? (
              <Billing />
            ) : currentRoute === 'import' ? (
              <Import />
            ) : currentProject ? (
              <div className="p-8">
                <p className="text-gray-500">Project view: {currentProject}</p>
              </div>
            ) : currentAIEmployee ? (
              <div className="p-8">
                <p className="text-gray-500">AI Employee view coming soon...</p>
              </div>
            ) : (
              // Default fallback - show Session
              <Session />
            )}
          </div>
        </div>
        </div>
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
