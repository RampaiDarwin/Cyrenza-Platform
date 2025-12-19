import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useWorkspace } from '@/store/workspace';
import { useAuthStore } from '@/store';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { WorkspaceHome } from './WorkspaceQuickTask';
import { Insights } from './Insights';
import { SettingsModal } from './SettingsModal';
import { ConnectionsModal } from './ConnectionsModal';
import { TeamspacesModal } from './TeamspacesModal';
import { ImportModal } from './ImportModal';
import { BillingModal } from './BillingModal';
import ProjectPageNew from './ProjectPageNew';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import { Resources } from './Resources';
import { Canvas } from './Canvas';
import { WorkspaceHeader } from './WorkspaceHeader';
import SidePeek from './SidePeek';
import InsightsPeek from './InsightsPeek';
import { WorkflowBuilderFlow } from './WorkflowBuilderFlow';

import { useTaskManagement } from '@/store/taskManagement';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';

export const WorkspaceLayout: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [searchParams] = useSearchParams();
  const [showDemoTyping, setShowDemoTyping] = React.useState(false);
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
    showConnectionsModal,
    closeConnectionsModal,
    showTeamspacesModal,
    closeTeamspacesModal,
    showImportModal,
    closeImportModal,
    showBillingModal,
    closeBillingModal,
    sidebarCollapsed,
    toggleSidebar,
    currentWorkspace,
    navigateToTaskView,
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

  const { demoTypingMessage } = useTaskManagement();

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
    showDemoTyping,
    demoTypingMessage: !!demoTypingMessage,
    isAuthenticated,
    currentWorkspace: !!currentWorkspace
  });

  // Handle demo task execution from URL parameters
  React.useEffect(() => {
    const taskId = searchParams.get('taskId');
    const autoExecute = searchParams.get('autoExecute');
    const action = searchParams.get('action');
    
    console.log('🔍 WorkspaceLayout useEffect - URL params:', { taskId, autoExecute, action });
    console.log('🔍 Current URL:', window.location.href);
    
    if (taskId && autoExecute === 'true') {
      console.log(' Demo task execution requested:', { taskId, action });
      console.log(' About to execute demo task - this should show in console');
      


      const executeDemoTask = async () => {
        console.log(' Starting demo task execution with typing animation...');
        
        try {
          const taskTitles: Record<string, string> = {
            'global-expansion-analysis': 'Global Market Expansion Analysis',
            'ai-innovation-roadmap': 'AI Innovation Product Roadmap', 
            'revenue-forecasting': 'Enterprise Revenue Forecasting ($10B+)',
            'supply-chain-automation': 'Global Supply Chain Automation'
          };
          
          const title = taskTitles[taskId] || 'Demo Task Execution';
          const typingMessage = `Running ${title}`;
          
          console.log('💬 Starting typing animation:', typingMessage);
          
          // Step 1: Show the demo typing interface (AnimatedAIChat)
          setShowDemoTyping(true);

          
          // Step 2: Wait for AnimatedAIChat to render
          await new Promise(resolve => setTimeout(resolve, 200));
          
          // Step 3: Trigger the typing animation in AnimatedAIChat
          console.log('🎬 Triggering typing animation in AnimatedAIChat:', typingMessage);
          useTaskManagement.setState({ 
            isProcessing: false,
            demoTypingMessage: typingMessage
          });
          
          // Step 4: Wait for typing animation to complete (based on message length)
          const typingDuration = typingMessage.length * 30 + 2000; // 30ms per character + buffer
          await new Promise(resolve => setTimeout(resolve, typingDuration));
          
          // Step 5: Clear the typing animation
          useTaskManagement.setState({ 
            demoTypingMessage: undefined,
            isProcessing: false
          });
          
          // Step 6: Wait a moment then create and navigate to task
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Step 7: Hide demo typing interface and navigate to TaskViewPanel
          setShowDemoTyping(false);
          
          console.log(' Navigating to TaskViewPanel with taskId:', taskId);
          navigateToTaskView(taskId);
          
        } catch (error) {
          console.error(' Failed to execute demo task:', error);
          setShowDemoTyping(false);
          navigateToTaskView(taskId);
        }
      };
      
      executeDemoTask();
      
      // Clear URL parameters to prevent re-execution on refresh
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('taskId');
      newUrl.searchParams.delete('autoExecute');
      newUrl.searchParams.delete('action');
      window.history.replaceState({}, '', newUrl.toString());
    }
  }, [searchParams, navigateToTaskView]);

  // Handle browser back/forward navigation
  React.useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      console.log('🔙 Browser navigation detected:', event);
      
      // Check if we're still in the workspace after the navigation
      const url = new URL(window.location.href);
      const currentPath = url.pathname;
      
      // If we're no longer in /app/workspace, let the browser handle it naturally
      if (!currentPath.startsWith('/app/workspace')) {
        console.log('🚪 Navigation outside workspace detected, allowing normal navigation');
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
        console.log('📝 Restoring canvas title from URL:', canvasTitle);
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
        console.log('👤 Restoring AI employee from URL:', employeeId);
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
        console.log('📝 Restoring canvas title:', urlCanvasTitle);
        setCanvasTitle(urlCanvasTitle);
      }
      
      if (projectId) {
        console.log('📁 Restoring project:', projectId);
        setCurrentProject(projectId);
      }
      
      if (employeeId) {
        console.log('👤 Restoring AI employee:', employeeId);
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
  // TEMPORARILY DISABLED to avoid backend calls
  // React.useEffect(() => {
  //   const workspaceState = useWorkspace.getState();
  //   if (isAuthenticated && !workspaceState.currentWorkspace) {
  //     console.log(' WorkspaceLayout: Initializing workspace data in background');
  //     workspaceState.initializeDemoData();
  //   }
  // }, [isAuthenticated]);

  // Always render workspace content immediately - no waiting for initialization
  return (
    <div className="h-screen flex overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {!sidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
      
      {/* Sidebar Container */}
      <div className={`${sidebarCollapsed ? 'w-0' : 'flex-shrink-0'} h-full z-40 relative`}>        
        {/* Collapsible Sidebar */}
        <motion.div
          initial={false}
          animate={{
            width: (sidebarCollapsed && !isHovering) ? 0 : 280,
            opacity: (sidebarCollapsed && !isHovering) ? 0 : 1,
            x: (sidebarCollapsed && !isHovering) ? -280 : 0
          }}
          transition={{
            duration: 0.3,
            ease: [0.16, 1, 0.3, 1], // Smoother easing curve for closing
            width: { 
              duration: (sidebarCollapsed && !isHovering) ? 0.35 : 0.25,
              ease: (sidebarCollapsed && !isHovering) ? [0.16, 1, 0.3, 1] : [0.25, 0.46, 0.45, 0.94]
            },
            opacity: { 
              duration: (sidebarCollapsed && !isHovering) ? 0.25 : 0.15,
              delay: (sidebarCollapsed && !isHovering) ? 0.1 : 0.05,
              ease: (sidebarCollapsed && !isHovering) ? [0.16, 1, 0.3, 1] : [0.25, 0.46, 0.45, 0.94]
            },
            x: { 
              duration: (sidebarCollapsed && !isHovering) ? 0.4 : 0.25,
              ease: (sidebarCollapsed && !isHovering) ? [0.16, 1, 0.3, 1] : [0.25, 0.46, 0.45, 0.94],
              delay: (sidebarCollapsed && !isHovering) ? 0.05 : 0
            }
          }}
          className={`${sidebarCollapsed ? 'fixed left-3 top-20 h-[calc(100vh-8rem)] shadow-xl z-[60] bg-white rounded-lg' : 'relative h-full'}`}
          style={{ willChange: sidebarCollapsed ? 'transform, opacity, width' : 'auto' }}
          onMouseEnter={() => sidebarCollapsed && handleSidebarHover(true)}
          onMouseLeave={() => sidebarCollapsed && handleSidebarHover(false)}
        >
          <div className={`${sidebarCollapsed ? 'w-[280px] h-[calc(100vh-8rem)] overflow-hidden bg-white rounded-lg' : 'w-[280px] h-full'}`}>
            <WorkspaceSidebar 
              collapsed={sidebarCollapsed && !isHovering} // Show collapsed only when truly collapsed
              onToggle={toggleSidebar}
              compact={sidebarCollapsed && isHovering} // Use compact mode when hovering
            />
          </div>
        </motion.div>
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 overflow-hidden ${
        showSidePeek ? 'mr-[35vw]' : 'mr-0'
      }`}>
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
          <div className="h-full w-full overflow-y-auto overflow-x-hidden">
            {(showDemoTyping || demoTypingMessage) ? (
              <div className="h-full flex items-center justify-center">
                <div className={`w-full p-8 transition-all duration-300 ${
                  showSidePeek ? 'max-w-full' : 'max-w-4xl'
                }`}>
                  <AnimatedAIChat 
                    compact={false} 
                  />
                </div>
              </div>
            ) : showTaskView ? (
              <div className="h-full flex items-center justify-center">
                <div className={`w-full p-8 transition-all duration-300 ${
                  showSidePeek ? 'max-w-full' : 'max-w-4xl'
                }`}>
                  <TaskViewPanel />
                </div>
              </div>
            ) : currentRoute === 'home' ? (
              <WorkspaceHome />
            ) : currentRoute === 'canvas' ? (
              <Canvas />
            ) : currentRoute === 'builder' ? (
              <WorkflowBuilderFlow />
            ) : currentRoute === 'insights' ? (
              <Insights />
            ) : currentRoute === 'resources' ? (
              <Resources />
            ) : currentProject ? (
              <ProjectPageNew projectId={currentProject.id} />
            ) : currentAIEmployee ? (
              <div className="p-8">
                <p className="text-gray-500">AI Employee view coming soon...</p>
              </div>
            ) : (
              // Default fallback - show WorkspaceHome
              <WorkspaceHome />
            )}
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettingsModal && (
        <SettingsModal isOpen={showSettingsModal} onClose={closeSettingsModal} />
      )}

      {/* Connections Modal */}
      {showConnectionsModal && (
        <ConnectionsModal isOpen={showConnectionsModal} onClose={closeConnectionsModal} />
      )}

      {/* Teamspaces Modal */}
      {showTeamspacesModal && (
        <TeamspacesModal isOpen={showTeamspacesModal} onClose={closeTeamspacesModal} />
      )}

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
