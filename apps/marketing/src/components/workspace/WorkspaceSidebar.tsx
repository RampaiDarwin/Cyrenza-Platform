import { motion } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import {
  TrendingUp,
  Settings,
  PanelLeft,
  LogOut,
  ChevronUp,
  Layers,
  BookOpen,
  Link,
  Upload,
  Wallet,
  Workflow
} from 'lucide-react';
import { AiOutlineHome } from 'react-icons/ai';
import { useWorkspace } from '@/store/workspace';
import { useTaskManagement } from '@/store/taskManagement';
import { useAuthStore } from '@/store';
import { cn } from '@/lib/utils';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';
import { CreateTaskModal } from '@/components/ui/CreateTaskModal';
import { Tooltip } from '@/components/ui/tooltip';


interface WorkspaceSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  compact?: boolean;
}

export function WorkspaceSidebar({ collapsed = false, onToggle, compact = false }: WorkspaceSidebarProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  
  const { 
    setCurrentRoute,
    currentRoute,
    showQuickTask,
    currentPage,
    currentAIEmployee,
    currentProject,
    currentWorkspace,
    openSettingsModal,
    openConnectionsModal,
    openTeamspacesModal,
    openImportModal,
    openBillingModal,
    isTaskRunning
  } = useWorkspace();

  const { addTask } = useTaskManagement();
  const { user } = useAuthStore();



  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    if (showProfileMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfileMenu]);

  // Close profile menu when sidebar collapses
  useEffect(() => {
    if (collapsed) {
      setShowProfileMenu(false);
    }
  }, [collapsed]);

  // Navigation items
  const navigationItems = [
    {
      id: 'home',
      label: 'Home',
      icon: AiOutlineHome,
      action: () => setCurrentRoute('home')
    },
    {
      id: 'canvas',
      label: 'Projects',
      icon: Layers,
      action: () => setCurrentRoute('canvas')
    },
    {
      id: 'builder',
      label: 'Builder',
      icon: Workflow,
      action: () => setCurrentRoute('builder')
    },
    {
      id: 'resources',
      label: 'Wiki',
      icon: BookOpen,
      action: () => setCurrentRoute('resources')
    },
    {
      id: 'insights',
      label: 'Insights',
      icon: TrendingUp,
      action: () => setCurrentRoute('insights')
    }
  ];  const handleSignOut = () => {
    // Add sign out logic here
    console.log('Signing out...');
    setShowProfileMenu(false);
  };

  const bottomItems = [
    {
      id: 'user',
      label: '',
      icon: () => (
        <div className="w-9 h-9 rounded-full bg-black p-1 flex items-center justify-center">
          <img 
            src={CyrenzaLogo} 
            alt="Cyrenza" 
            className="w-7 h-7 object-contain filter brightness-0 invert"
          />
        </div>
      ),
      action: () => setShowProfileMenu(!showProfileMenu)
    }
  ];

  return (
    <motion.div
      initial={false}
      animate={{ width: collapsed ? 52 : (compact ? 256 : 280) }}
      transition={{ 
        duration: compact ? 0.25 : 0.3, 
        ease: [0.25, 0.46, 0.45, 0.94] // Smooth easing that matches parent
      }}
      className={`h-full ${compact ? 'bg-white' : 'bg-card'} flex flex-col ${compact ? 'border-0' : 'border-r border-border'}`}
    >
      {/* Header - Fixed */}
      <div className={`${compact ? 'p-2' : 'p-3'} flex-shrink-0`}>
        <div className="flex items-center justify-between">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: 0.2, 
                ease: [0.25, 0.46, 0.45, 0.94] 
              }}
              className="flex items-center min-w-0 flex-1 gap-2"
            >
              {/* Workspace Logo - Always show Cyrenza logo prominently */}
              <div className="flex-shrink-0">
                <div className="w-6 h-6 rounded-full bg-black p-1 flex items-center justify-center border border-border">
                  <img 
                    src={CyrenzaLogo} 
                    alt="Cyrenza" 
                    className="w-4 h-4 object-contain filter brightness-0 invert"
                  />
                </div>
              </div>
              {/* Display current workspace name dynamically - can be updated via useWorkspace().updateWorkspace() */}
              <span 
                className="text-body-small text-foreground truncate max-w-[140px]"
                title={currentWorkspace?.name || 'Cyrenza'}
              >
                {currentWorkspace?.name || 'Cyrenza'}
              </span>
            </motion.div>
          )}
          {collapsed && !compact && (
            <div className="flex flex-col items-center gap-2 w-full">
              <Tooltip content="Expand sidebar" position="right">
                <button
                  onClick={onToggle}
                  className="p-1.5 hover:bg-accent rounded-md transition-colors group"
                >
                  <PanelLeft className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground" />
                </button>
              </Tooltip>
            </div>
          )}
          {!collapsed && !compact && (
            <Tooltip content="Collapse sidebar" position="right">
              <button
                onClick={onToggle}
                className="p-1.5 hover:bg-accent rounded-md transition-colors group"
              >
                <PanelLeft className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground" />
              </button>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Ask Cy Search - Only show when not collapsed */}
      {!collapsed && (
        <div className="px-3 pb-3 flex-shrink-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: 0.2, 
              ease: [0.25, 0.46, 0.45, 0.94] 
            }}
            className="relative"
          >
            <input
              type="text"
              placeholder="Ask Cy"
              className="w-full pl-8 pr-3 py-2 bg-gray-100 border-0 text-sm font-normal tracking-tight text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-0 transition-all rounded-full"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3">
              <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="M21 21l-4.35-4.35"/>
              </svg>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main Navigation - Fixed */}
      <div className={`${compact ? 'px-1.5 py-1.5' : 'px-2 py-2'} flex-shrink-0`}>
        {/* Primary Navigation */}
        <div className="space-y-1 mb-4">

          {navigationItems.map((item) => {
            const IconComponent = item.icon;
            const isDefaultView = !currentRoute && !currentPage && !currentAIEmployee && !currentProject;
            const isActive = currentRoute === item.id || 
                           (item.id === 'new-task' && (showQuickTask || isDefaultView));
            const isDisabled = isTaskRunning;
            

            
            // Regular navigation items
            const tooltipContent = {
              'home': 'Navigate to workspace home',
              'canvas': 'Access and manage projects',
              'resources': 'Browse knowledge resources',
              'insights': 'View analytics and insights'
            }[item.id] || item.label;

            return (
              <Tooltip 
                key={item.id} 
                content={collapsed ? tooltipContent : ""} 
                position="right"
                disabled={!collapsed}
                className="block w-full"
              >
                <motion.button
                  onClick={isDisabled ? undefined : item.action}
                  whileHover={isDisabled ? {} : { scale: 1.01 }}
                  whileTap={isDisabled ? {} : { scale: 0.99 }}
                  disabled={isDisabled}
                  className={cn(
                    "w-full flex items-center rounded-md text-left transition-colors",
                    collapsed ? "justify-center px-2 py-1.5" : "gap-2 px-2 py-1.5",
                    isDisabled
                      ? "opacity-50 cursor-not-allowed"
                      : isActive 
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <IconComponent className="w-4 h-4 flex-shrink-0" />
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-body-small"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </motion.button>
              </Tooltip>
            );
          })}
        </div>
      </div>

      {/* Scrollable Content Area */}
      {!collapsed && (
        <div className={`flex-1 overflow-y-auto overflow-x-visible min-h-0 scrollbar-thin ${compact ? 'px-1.5 py-0' : 'px-2 py-0'}`} style={{ position: 'relative' }}>
          <div className={`pb-4 ${compact ? 'mt-2' : 'mt-4'}`}>
            {/* Recent Projects - Empty for new users, populated dynamically */}
            {/* TODO: Backend integration - fetch real projects from API */}
            {/* When backend is connected, show actual user projects here */}
          </div>
        </div>
      )}

      {/* Spacer for collapsed state */}
      {collapsed && <div className="flex-1"></div>}

      {/* Bottom Navigation - Fixed */}
      <div className={`${compact ? 'px-1.5 py-1.5' : 'px-2 py-2'} flex-shrink-0`}>
        <nav className="space-y-1 relative">
          {bottomItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentRoute === item.id;
            
            // Special handling for profile item
            if (item.id === 'user') {
              return (
                <div key={item.id} className="relative" ref={profileMenuRef}>
                  <Tooltip 
                    content={collapsed ? "User profile and settings" : ""} 
                    position="right"
                    disabled={!collapsed}
                  >
                    <motion.button
                      onClick={item.action}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={cn(
                    "w-full flex items-center rounded-md text-left transition-colors",
                    collapsed ? "justify-center px-2 py-1.5" : "gap-2 px-2 py-1.5",
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                    >
                      <div className={cn(
                        "flex-shrink-0 flex items-center justify-center",
                        collapsed ? "w-9 h-9" : "w-9 h-9"
                      )}>
                        <IconComponent />
                      </div>
                      {!collapsed && showProfileMenu && (
                        <ChevronUp className="w-4 h-4 ml-auto" />
                      )}
                    </motion.button>
                  </Tooltip>
                  
                  {/* Profile Dropdown Menu */}
                  {showProfileMenu && !collapsed && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-full left-0 w-40 bg-background border border-border shadow-sm mb-1 z-50 rounded-md"
                    >
                      {/* User Profile Section */}
                      {user && (
                        <div className="px-2 py-1.5 border-b border-border">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-black p-0.5 flex items-center justify-center flex-shrink-0">
                              <img 
                                src={CyrenzaLogo} 
                                alt="Cyrenza" 
                                className="w-5 h-5 object-contain filter brightness-0 invert"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-medium text-foreground truncate leading-tight">
                                {user.name || 'User'}
                              </p>
                              <p className="text-[10px] text-muted-foreground truncate leading-tight">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                      <button
                        onClick={() => {
                          openSettingsModal();
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-1.5 px-2 py-1 text-left text-[11px] hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        <Settings className="w-3 h-3" />
                        Settings
                      </button>
                      <button
                        onClick={() => {
                          openConnectionsModal();
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-1.5 px-2 py-1 text-left text-[11px] hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        <Link className="w-3 h-3" />
                        Connections
                      </button>
                      <button
                        onClick={() => {
                          openTeamspacesModal();
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-1.5 px-2 py-1 text-left text-[11px] hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        <Layers className="w-3 h-3" />
                        Teamspaces
                      </button>
                      <button
                        onClick={() => {
                          openImportModal();
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-1.5 px-2 py-1 text-left text-[11px] hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        <Upload className="w-3 h-3" />
                        Import
                      </button>
                      <button
                        onClick={() => {
                          openBillingModal();
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-1.5 px-2 py-1 text-left text-[11px] hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        <Wallet className="w-3 h-3" />
                        Billing
                      </button>
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-1.5 px-2 py-1 text-left text-[11px] hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        <LogOut className="w-3 h-3" />
                        Sign out
                      </button>
                    </motion.div>
                  )}
                </div>
              );
            }
            
            // Since we only have the profile item now, this shouldn't be reached
            // but keeping it for future items that might be added
            return (
              <motion.button
                key={item.id}
                onClick={item.action}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <div className="w-4 h-4 flex-shrink-0">
                  <IconComponent />
                </div>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-body-small"
                  >
                    {item.label}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>
      
      {/* Create Task Modal */}
      {showCreateTaskModal && (
        <CreateTaskModal 
          isOpen={showCreateTaskModal}
          onClose={() => setShowCreateTaskModal(false)}
          onCreateTask={(taskData) => {
            // Add the task to the store
            addTask(taskData);
            setShowCreateTaskModal(false);
          }}
        />
      )}
    </motion.div>
  );
}
