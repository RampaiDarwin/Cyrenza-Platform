import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import {
  Settings,
  PanelLeft,
  LogOut,
  ChevronUp,
  Upload,
  Wallet,
  MessageCircle,
  MoreHorizontal,
  Trash2,
  Edit2
} from 'lucide-react';
import { LuLibraryBig } from 'react-icons/lu';
import { useWorkspace } from '@/store/workspace';
import { useTaskManagement } from '@/store/taskManagement';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store';
import { useThemeStore } from '@/store/theme';
import { cn } from '@/lib/utils';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';
import { CreateTaskModal } from '@/components/ui/CreateTaskModal';


interface WorkspaceSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  compact?: boolean;
}

export function WorkspaceSidebar({ collapsed = false, onToggle, compact = false }: WorkspaceSidebarProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useThemeStore();
  
  const { 
    setCurrentRoute,
    currentRoute,
    showQuickTask,
    currentPage,
    currentAIEmployee,
    currentProject,
    currentWorkspace,
    isTaskRunning
  } = useWorkspace();

  const { addTask } = useTaskManagement();
  const { user } = useAuthStore();

  // Chat store for conversations
  const {
    conversations,
    currentConversationId,
    conversationsLoading,
    fetchConversations,
    selectConversation,
    deleteConversation,
    startNewChat
  } = useChatStore();

  // State for conversation menu
  const [activeConversationMenu, setActiveConversationMenu] = useState<string | null>(null);
  const conversationMenuRef = useRef<HTMLDivElement>(null);

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Close conversation menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (conversationMenuRef.current && !conversationMenuRef.current.contains(event.target as Node)) {
        setActiveConversationMenu(null);
      }
    };

    if (activeConversationMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeConversationMenu]);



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
      label: 'New Chat',
      icon: MessageCircle,
      action: () => {
        startNewChat();
        setCurrentRoute('home');
      }
    },
    {
      id: 'records',
      label: 'Records',
      icon: LuLibraryBig,
      action: () => setCurrentRoute('records')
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
      animate={{ 
        width: collapsed ? 52 : (compact ? 256 : 280),
        opacity: collapsed ? 0 : 1
      }}
      transition={{ 
        type: "spring",
        damping: collapsed ? 35 : 28,
        stiffness: collapsed ? 200 : 280,
        mass: 0.8
      }}
      className={cn(
        "h-full flex flex-col transition-colors duration-200 relative",
        resolvedTheme === 'dark' ? 'bg-[#121212]' : (compact ? 'bg-white' : 'bg-card')
      )}
      style={{ overflow: 'hidden' }}
    >
      {/* Subtle right border */}
      {!compact && (
        <div 
          className={cn(
            "absolute right-0 top-0 bottom-0 w-px",
            resolvedTheme === 'dark' 
              ? 'bg-[#161616]' 
              : 'bg-gray-200/50'
          )}
        />
      )}
      {/* Header - Fixed */}
      <div className={`${compact ? 'p-2' : 'p-3'} flex-shrink-0`}>
        <div className="flex items-center justify-between">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ 
                type: "spring",
                damping: 30,
                stiffness: 300,
                mass: 0.8
              }}
              className="flex items-center min-w-0 flex-1 gap-2"
            >
              {/* Workspace Logo - Always show Cyrenza logo prominently */}
              <div className="flex-shrink-0">
                <div className={cn(
                  "w-6 h-6 rounded-full bg-black p-1 flex items-center justify-center border",
                  resolvedTheme === 'dark' ? 'border-[#2a2a2a]' : 'border-border'
                )}>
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
              <button
                onClick={onToggle}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-[#252525] rounded-md transition-colors group"
              >
                <PanelLeft className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground" />
              </button>
            </div>
          )}
          {!collapsed && !compact && (
            <button
              onClick={onToggle}
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-[#252525] rounded-md transition-colors group"
            >
              <PanelLeft className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground" />
            </button>
          )}
        </div>
      </div>

      {/* Ask Cy Search - Only show when not collapsed */}
      {!collapsed && (
        <div className="px-3 pb-3 flex-shrink-0">
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ 
              type: "spring",
              damping: 30,
              stiffness: 300,
              mass: 0.8
            }}
            className="relative"
          >
            <input
              type="text"
              placeholder="Ask Cy"
              className={cn(
                "w-full pl-8 pr-3 py-2 border-0 text-sm font-normal tracking-tight focus:outline-none focus:ring-0 transition-all",
                resolvedTheme === 'dark' 
                  ? 'bg-[#252525] text-gray-100 placeholder-gray-500' 
                  : 'bg-gray-50 text-gray-900 placeholder-gray-400'
              )}
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3">
              <svg className={cn(
                "w-4 h-4",
                resolvedTheme === 'dark' ? 'text-gray-500' : 'text-gray-400'
              )} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
            return (
              <motion.button
                key={item.id}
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
                      ? resolvedTheme === 'dark' ? "bg-[#252525] text-gray-100" : "bg-gray-100 text-foreground"
                      : resolvedTheme === 'dark' 
                        ? "text-gray-400 hover:bg-[#252525] hover:text-gray-100"
                        : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                )}
              >
                <IconComponent className="w-4 h-4 flex-shrink-0" />
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      type: "spring",
                      damping: 30,
                      stiffness: 300,
                      mass: 0.8
                    }}
                    className="text-body-small"
                  >
                    {item.label}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Content Area - Conversations */}
      {!collapsed && (
        <div className={`flex-1 overflow-y-auto overflow-x-visible min-h-0 scrollbar-thin ${compact ? 'px-1.5 py-0' : 'px-2 py-0'}`} style={{ position: 'relative' }}>
          <div className={`pb-4 ${compact ? 'mt-2' : 'mt-2'}`}>
            {/* Conversations List */}
            {conversationsLoading ? (
              <div className="px-2 py-4 text-center">
                <div className={cn(
                  "text-xs",
                  resolvedTheme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                )}>
                  Loading...
                </div>
              </div>
            ) : conversations.length === 0 ? (
              <div className="px-2 py-4 text-center">
                <p className={cn(
                  "text-xs",
                  resolvedTheme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                )}>
                  No conversations yet
                </p>
              </div>
            ) : (
              <div className="space-y-0.5">
                <AnimatePresence>
                  {conversations.slice(0, 20).map((conversation) => {
                    const isActive = currentConversationId === conversation.id;
                    const isMenuOpen = activeConversationMenu === conversation.id;
                    
                    return (
                      <motion.div
                        key={conversation.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{
                          type: "spring",
                          damping: 30,
                          stiffness: 300,
                          mass: 0.8
                        }}
                        className="relative group"
                      >
                        <button
                          onClick={() => {
                            selectConversation(conversation.id);
                            setCurrentRoute('home');
                          }}
                          className={cn(
                            "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors",
                            isActive 
                              ? resolvedTheme === 'dark' 
                                ? "bg-[#252525] text-gray-100" 
                                : "bg-gray-100 text-foreground"
                              : resolvedTheme === 'dark'
                                ? "text-gray-400 hover:bg-[#252525] hover:text-gray-100"
                                : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                          )}
                        >
                          <MessageCircle className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="text-xs truncate flex-1">
                            {conversation.title || 'New conversation'}
                          </span>
                          
                          {/* More options button - shows on hover */}
                          <div 
                            className={cn(
                              "flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity",
                              isMenuOpen && "opacity-100"
                            )}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveConversationMenu(isMenuOpen ? null : conversation.id);
                            }}
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </div>
                        </button>

                        {/* Conversation Context Menu */}
                        {isMenuOpen && (
                          <div 
                            ref={conversationMenuRef}
                            className={cn(
                              "absolute right-0 top-full mt-1 w-36 border shadow-lg rounded-md z-50 py-1",
                              resolvedTheme === 'dark' 
                                ? 'bg-[#1a1a1a] border-[#2a2a2a]' 
                                : 'bg-white border-gray-200'
                            )}
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                // TODO: Implement rename
                                setActiveConversationMenu(null);
                              }}
                              className={cn(
                                "w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left transition-colors",
                                resolvedTheme === 'dark'
                                  ? "hover:bg-[#252525] text-gray-300"
                                  : "hover:bg-gray-100 text-gray-700"
                              )}
                            >
                              <Edit2 className="w-3 h-3" />
                              Rename
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteConversation(conversation.id);
                                setActiveConversationMenu(null);
                              }}
                              className={cn(
                                "w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left transition-colors text-red-500",
                                resolvedTheme === 'dark'
                                  ? "hover:bg-[#252525]"
                                  : "hover:bg-gray-100"
                              )}
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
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
                  <motion.button
                    onClick={item.action}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={cn(
                      "w-full flex items-center rounded-md text-left transition-colors",
                      collapsed ? "justify-center px-2 py-1.5" : "gap-2 px-2 py-1.5",
                      isActive 
                        ? resolvedTheme === 'dark' ? "bg-[#252525] text-gray-100" : "bg-gray-100 text-foreground"
                        : "text-muted-foreground hover:bg-gray-100 dark:hover:bg-[#252525] hover:text-gray-900 dark:hover:text-gray-100"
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
                  
                  {/* Profile Dropdown Menu */}
                  {showProfileMenu && !collapsed && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{
                        type: "spring",
                        damping: 30,
                        stiffness: 300,
                        mass: 0.8
                      }}
                      className={cn(
                        "absolute bottom-full left-0 w-52 border shadow-md mb-1 z-50 rounded-md",
                        resolvedTheme === 'dark' ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-background border-border'
                      )}
                    >
                      {/* User Profile Section */}
                      {user && (
                        <div className={cn(
                          "px-3 py-2 border-b",
                          resolvedTheme === 'dark' ? 'border-[#2a2a2a]' : 'border-border'
                        )}>
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-black p-0.5 flex items-center justify-center flex-shrink-0">
                              <img 
                                src={CyrenzaLogo} 
                                alt="Cyrenza" 
                                className="w-6 h-6 object-contain filter brightness-0 invert"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-foreground truncate">
                                {user.name || 'User'}
                              </p>
                              <p className="text-[11px] text-muted-foreground truncate">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                      <button
                        onClick={() => {
                          setCurrentRoute('settings');
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-xs font-normal tracking-tighter hover:bg-gray-100 dark:hover:bg-[#252525] hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        Settings
                      </button>
                      <button
                        onClick={() => {
                          setCurrentRoute('import');
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-xs font-normal tracking-tighter hover:bg-gray-100 dark:hover:bg-[#252525] hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Import
                      </button>
                      <button
                        onClick={() => {
                          setCurrentRoute('billing');
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-xs font-normal tracking-tighter hover:bg-gray-100 dark:hover:bg-[#252525] hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                      >
                        <Wallet className="w-3.5 h-3.5" />
                        Billing
                      </button>
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-xs font-normal tracking-tighter hover:bg-gray-100 dark:hover:bg-[#252525] hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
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
                transition={{
                  type: "spring",
                  damping: 30,
                  stiffness: 300,
                  mass: 0.8
                }}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors",
                  isActive 
                    ? "bg-gray-100 text-foreground" 
                    : "text-muted-foreground hover:bg-gray-100 dark:hover:bg-[#252525] hover:text-gray-900 dark:hover:text-gray-100"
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
                    transition={{
                      type: "spring",
                      damping: 30,
                      stiffness: 300,
                      mass: 0.8
                    }}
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
