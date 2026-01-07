import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkspace, useAuthStore, useThemeStore } from '@/stores';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { Session } from './Session';
import { Records } from './Records';
import { Vault } from './Vault';
import { Connections } from './Connections';
import { Settings } from './Settings';
import { Billing } from './Billing';
import { Import } from './Import';
// REMOVED: SettingsModal, ConnectionsModal, TeamspacesModal, ProjectPageNew - features consolidated
import { ImportModal } from './ImportModal';
import { BillingModal } from './BillingModal';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
// PRESERVED COMPONENTS: Resources (Wiki) and Canvas components preserved for future use
// import { Resources } from './Resources';
// import { Canvas } from './Canvas';
// import { WorkflowBuilderFlow } from './WorkflowBuilderFlow';
// import { Insights } from './Insights';
import { WorkspaceHeader } from './WorkspaceHeader';
import SidePeek from './SidePeek';
import InsightsPeek from './InsightsPeek';

export const WorkspaceLayout: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { resolvedTheme } = useThemeStore();
  const [isHovering, setIsHovering] = React.useState(false);
  const [isTogglingFromHover, setIsTogglingFromHover] = React.useState(false);
  const isHoveringRef = React.useRef(false);
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const toggleCooldownRef = React.useRef<NodeJS.Timeout | null>(null);
  const [canHover, setCanHover] = React.useState(true);
  const {
    currentAIEmployee,
    currentProject,
    currentRoute,
    showTaskView,
    showImportModal,
    closeImportModal,
    showBillingModal,
    closeBillingModal,
    sidebarCollapsed,
    toggleSidebar,
    currentWorkspace,
    showSidePeek,
    closeSidePeek,
    showInsightsPeek,
    closeInsightsPeek,
    selectedInsight,
    currentCanvasType,
    canvasViewOptions,
    canvasTitle: currentCanvasTitle,
    setCurrentRoute,
    setCanvasType,
    setCanvasTitle,
    setCurrentProject,
    setCurrentAIEmployee,

  } = useWorkspace();

  // Keep ref in sync with state for event handlers
  React.useEffect(() => {
    isHoveringRef.current = isHovering;
  }, [isHovering]);

  // Handle sidebar hover with debouncing and cooldown after toggle
  const handleSidebarHover = React.useCallback((hovering: boolean) => {
    // Don't allow hover activation during cooldown period or when sidebar is not collapsed
    if (!canHover && hovering) {
      return;
    }
    
    // Only allow hover when sidebar is actually collapsed
    if (!sidebarCollapsed && hovering) {
      return;
    }

    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }

    if (hovering) {
      // Add a small delay before showing hover sidebar to prevent flash
      hoverTimeoutRef.current = setTimeout(() => {
        setIsHovering(true);
      }, 100);
    } else {
      // Longer delay to allow smooth transitions and prevent accidental closing
      hoverTimeoutRef.current = setTimeout(() => {
        setIsHovering(false);
      }, 500);
    }
  }, [canHover, sidebarCollapsed]);

  // Custom toggle function with hover cooldown
  const handleToggleSidebar = React.useCallback(() => {
    // Check if we are toggling from a hover state
    if (isHoveringRef.current) {
      setIsTogglingFromHover(true);
      // Reset after animation completes
      setTimeout(() => setIsTogglingFromHover(false), 300);
    }

    // Clear any existing hover state
    setIsHovering(false);
    
    // Disable hover for a brief period after toggling
    setCanHover(false);
    
    // Clear existing cooldown
    if (toggleCooldownRef.current) {
      clearTimeout(toggleCooldownRef.current);
    }
    
    // Re-enable hover after cooldown period
    toggleCooldownRef.current = setTimeout(() => {
      setCanHover(true);
    }, 1200); // 1200ms cooldown prevents immediate hover activation after collapse
    
    // Execute the actual toggle
    toggleSidebar();
  }, [toggleSidebar]);

  // Cleanup timeouts on unmount
  React.useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
      if (toggleCooldownRef.current) {
        clearTimeout(toggleCooldownRef.current);
      }
    };
  }, []);

  console.log('[WorkspaceLayout] Rendering with state:', { 
    currentRoute, 
    showTaskView,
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
        setCurrentRoute(null);
        setCanvasType(null);
        setCanvasTitle('');
        setCurrentProject(null);
        setCurrentAIEmployee(null);
        return;
      }
      
      // Update workspace state to match URL
      if (route !== currentRoute) {
        console.log(' Restoring route from URL:', route);
        setCurrentRoute(route);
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
        setCurrentProject({ id: projectId, name: projectId });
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
        setCurrentProject({ id: projectId, name: projectId });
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

  // Initialize workspace data if not present (non-blocking)
  React.useEffect(() => {
    const loadUserWorkspaceData = async () => {
      if (!isAuthenticated) return;
      
      const workspaceState = useWorkspace.getState();
      const hasLoadedData = sessionStorage.getItem('workspace_data_loaded');
      
      // Only load once per session
      if (!hasLoadedData && workspaceState.currentWorkspace) {
        console.log('📥 Loading user workspace data from backend...');
        sessionStorage.setItem('workspace_data_loaded', 'true');
        
        try {
          await workspaceState.loadWorkspaceDataFromAPI();
          console.log('✅ User workspace data loaded successfully');
        } catch (error) {
          console.error('❌ Failed to load workspace data:', error);
        }
      }
    };
    
    loadUserWorkspaceData();
  }, [isAuthenticated]);

  // Auto-save workspace data periodically
  React.useEffect(() => {
    if (!isAuthenticated) return;
    
    // Save every 5 minutes
    const saveInterval = setInterval(() => {
      const workspaceState = useWorkspace.getState();
      console.log('⏰ Periodic auto-save triggered...');
      workspaceState.saveWorkspaceDataToAPI().catch(err => 
        console.warn('Periodic auto-save failed:', err)
      );
    }, 5 * 60 * 1000); // 5 minutes
    
    // Save when user leaves page
    const handleBeforeUnload = () => {
      const workspaceState = useWorkspace.getState();
      console.log('👋 Saving workspace before page unload...');
      // Use synchronous localStorage as fallback since async may not complete
      const storageKey = `cyrenza-workspace-data_${localStorage.getItem('currentUserId') || 'anonymous'}`;
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          projects: Object.values(workspaceState.projects),
          pages: Object.values(workspaceState.pages),
          timestamp: new Date().toISOString()
        }));
      } catch (error) {
        console.error('Failed to save on unload:', error);
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      clearInterval(saveInterval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isAuthenticated]);

  // Always render workspace content immediately - no waiting for initialization
  return (
    <div className="h-screen flex overflow-hidden overscroll-none">
      {/* Mobile Sidebar Overlay */}
      {!sidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
      
      {/* Sidebar Container */}
      <motion.div 
        className={`h-full z-40 relative flex-shrink-0 ${resolvedTheme === 'dark' ? 'bg-[#161616]' : 'bg-[#FAFAFA]'}`}
        initial={false}
        animate={{ 
          width: sidebarCollapsed ? 0 : 280,
          minWidth: sidebarCollapsed ? 0 : 280
        }}
        transition={{ 
          duration: 0.15, 
          ease: "linear" 
        }}
      >        
        {/* Sidebar Content */}
        <motion.div
          className={`h-full ${resolvedTheme === 'dark' ? 'bg-[#161616]' : 'bg-[#FAFAFA]'}`}
          initial={false}
          animate={{ 
            x: sidebarCollapsed ? -280 : 0 
          }}
          transition={{ 
            duration: isTogglingFromHover ? 0 : 0.15, 
            ease: "linear" 
          }}
          style={{ 
            width: 280,
            overflow: 'hidden'
          }}
        >
          <WorkspaceSidebar 
            collapsed={false}
            onToggle={toggleSidebar}
            compact={false}
          />
        </motion.div>
      </motion.div>

      {/* Hover trigger zone when sidebar is collapsed */}
      {sidebarCollapsed && (
        <div
          className="fixed left-0 top-0 w-4 h-full z-50"
          onMouseEnter={() => handleSidebarHover(true)}
        />
      )}

      {/* Floating sidebar on hover */}
      <AnimatePresence>
        {sidebarCollapsed && isHovering && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={isTogglingFromHover ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: -10 }}
            transition={{ duration: 0.15, ease: "linear" }}
            className={`fixed left-3 top-20 h-[calc(100vh-8rem)] w-[280px] shadow-xl z-[60] rounded-lg overflow-hidden ${resolvedTheme === 'dark' ? 'bg-[#161616]' : 'bg-[#FAFAFA]'}`}
            onMouseEnter={() => handleSidebarHover(true)}
            onMouseLeave={() => handleSidebarHover(false)}
          >
            <WorkspaceSidebar 
              collapsed={false}
              onToggle={toggleSidebar}
              compact={true}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div 
        className={`flex-1 flex flex-col min-w-0 overflow-hidden ${
          showSidePeek ? 'mr-[35vw]' : 'mr-0'
        }`}
      >
        {/* Header */}
        <WorkspaceHeader 
          showSidebarToggle={sidebarCollapsed} 
          onToggleSidebar={handleToggleSidebar}
          onSidebarHover={handleSidebarHover}
          canvasType={currentCanvasType}
          onSwitchToTable={canvasViewOptions.onSwitchToTable}
          onSwitchToDocument={canvasViewOptions.onSwitchToDocument}
        />
        
        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full w-full overflow-y-auto overflow-x-hidden overscroll-none">
            {showTaskView ? (
              <div className="h-full flex items-center justify-center">
                <div className={`w-full p-8 transition-all duration-300 ${
                  showSidePeek ? 'max-w-full' : 'max-w-4xl'
                }`}>
                  <TaskViewPanel />
                </div>
              </div>
            ) : currentRoute === 'home' ? (
              <Session />
            ) : currentRoute === 'vault' ? (
              <Vault />
            ) : currentRoute === 'records' ? (
              <Records />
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
                <p className="text-gray-500">Project view: {currentProject.name}</p>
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

      {/* Side Peek */}
      <SidePeek isOpen={showSidePeek} onClose={closeSidePeek} />
      
      {/* Insights Peek */}
      <InsightsPeek 
        isOpen={showInsightsPeek} 
        onClose={closeInsightsPeek} 
        insight={selectedInsight} 
      />
    </div>
  );
};
