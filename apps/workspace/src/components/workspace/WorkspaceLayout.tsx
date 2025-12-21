import React from 'react';
import { motion } from 'framer-motion';
import { useWorkspace } from '@/store/workspace';
import { useAuthStore } from '@/store';
import { useThemeStore } from '@/store/theme';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { Home } from './Home';
import { Records } from './Records';
import { Settings } from './Settings';
import { Billing } from './Billing';
import { Import } from './Import';
import { SettingsModal } from './SettingsModal';
// REMOVED: ConnectionsModal - now part of Records component
// REMOVED: TeamspacesModal - feature not needed
// import { TeamspacesModal } from './TeamspacesModal';
import { ImportModal } from './ImportModal';
import { BillingModal } from './BillingModal';
import ProjectPageNew from './ProjectPageNew';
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
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const toggleCooldownRef = React.useRef<NodeJS.Timeout | null>(null);
  const [canHover, setCanHover] = React.useState(true);
  const {
    currentAIEmployee,
    currentProject,
    currentRoute,
    showTaskView,
    showSettingsModal,
    closeSettingsModal,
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

  // Handle sidebar hover with debouncing and cooldown after toggle
  const handleSidebarHover = React.useCallback((hovering: boolean) => {
    // Don't allow hover activation during cooldown period
    if (!canHover && hovering) {
      return;
    }

    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }

    if (hovering) {
      setIsHovering(true);
    } else {
      // Longer delay to allow smooth transitions and prevent accidental closing
      hoverTimeoutRef.current = setTimeout(() => {
        setIsHovering(false);
      }, 500);
    }
  }, [canHover]);

  // Custom toggle function with hover cooldown
  const handleToggleSidebar = React.useCallback(() => {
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
    }, 800); // 800ms cooldown prevents immediate hover activation
    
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
      
      {/* Sidebar Container - Animated width */}
      <motion.div 
        initial={false}
        animate={{
          width: sidebarCollapsed ? 0 : 280,
        }}
        transition={{
          type: "spring",
          damping: sidebarCollapsed ? 32 : 28,
          stiffness: sidebarCollapsed ? 220 : 280,
          mass: 0.8
        }}
        className={`h-full z-40 relative flex-shrink-0 ${resolvedTheme === 'dark' ? 'bg-[#121212]' : 'bg-white'}`}
        style={{ willChange: 'width' }}
      >        
        {/* Collapsible Sidebar */}
        <motion.div
          initial={false}
          animate={{
            width: (sidebarCollapsed && !isHovering) ? 0 : 280,
            opacity: (sidebarCollapsed && !isHovering) ? 0 : 1,
            x: (sidebarCollapsed && !isHovering) ? -20 : 0
          }}
          transition={{
            type: "spring",
            damping: (sidebarCollapsed && !isHovering) ? 35 : 28,
            stiffness: (sidebarCollapsed && !isHovering) ? 200 : 280,
            mass: 0.8
          }}
          className={`${sidebarCollapsed ? `fixed left-3 top-20 h-[calc(100vh-8rem)] shadow-xl z-[60] rounded-lg ${resolvedTheme === 'dark' ? 'bg-[#121212]' : 'bg-white'}` : `relative h-full ${resolvedTheme === 'dark' ? 'bg-[#121212]' : 'bg-white'}`}`}
          style={{ 
            willChange: sidebarCollapsed ? 'transform, opacity, width' : 'auto',
            overflow: 'hidden'
          }}
          onMouseEnter={() => sidebarCollapsed && handleSidebarHover(true)}
          onMouseLeave={() => sidebarCollapsed && handleSidebarHover(false)}
        >
          <div className={`${sidebarCollapsed ? `w-[280px] h-[calc(100vh-8rem)] overflow-hidden rounded-lg ${resolvedTheme === 'dark' ? 'bg-[#121212]' : 'bg-white'}` : `w-[280px] h-full ${resolvedTheme === 'dark' ? 'bg-[#121212]' : 'bg-white'}`}`}>
            <WorkspaceSidebar 
              collapsed={sidebarCollapsed && !isHovering} // Show collapsed only when truly collapsed
              onToggle={toggleSidebar}
              compact={sidebarCollapsed && isHovering} // Use compact mode when hovering
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Main Content Area - Animated to flow with sidebar */}
      <motion.div 
        initial={false}
        layout
        transition={{
          type: "spring",
          damping: sidebarCollapsed ? 32 : 28,
          stiffness: sidebarCollapsed ? 220 : 280,
          mass: 0.8
        }}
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
              <Home />
            ) : currentRoute === 'records' ? (
              <Records />
            ) : currentRoute === 'settings' ? (
              <Settings />
            ) : currentRoute === 'billing' ? (
              <Billing />
            ) : currentRoute === 'import' ? (
              <Import />
            ) : currentProject ? (
              <ProjectPageNew projectId={currentProject.id} />
            ) : currentAIEmployee ? (
              <div className="p-8">
                <p className="text-gray-500">AI Employee view coming soon...</p>
              </div>
            ) : (
              // Default fallback - show Home
              <Home />
            )}
          </div>
        </div>
      </motion.div>

      {/* Settings Modal */}
      {showSettingsModal && (
        <SettingsModal isOpen={showSettingsModal} onClose={closeSettingsModal} />
      )}

      {/* REMOVED: Connections Modal - now part of Library component */}

      {/* REMOVED: Teamspaces Modal - feature not needed */}
      {/* {showTeamspacesModal && (
        <TeamspacesModal isOpen={showTeamspacesModal} onClose={closeTeamspacesModal} />
      )} */}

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
