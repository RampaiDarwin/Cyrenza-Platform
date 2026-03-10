import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  CloudUpload,
  MessageCircle,
  MoreHorizontal,
  Trash2,
  Edit2,
  FolderLock,
  Workflow,
  Settings2,
  Blocks,
  UserCog,
  Plus,
  Check
} from 'lucide-react';
import { PanelLeft, Library } from 'lucide-react';
import { useWorkspacesStore, useChatStore, useAuthStore, useUIStore, useAdminStore, useVaultUIStore } from '@/stores';
import { cn, getUserAvatarUrl } from '@/lib/utils';
import { CreateWorkspaceModal } from '@/components/ui/overlay/create-workspace-modal';
import { VaultTree } from '@/components/workspace/VaultTree';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import type { User } from '@/stores/auth/types';

// Profile Avatar Component - shows user's actual avatar
interface ProfileAvatarProps {
  user: User | null;
  size?: number;
}

const ProfileAvatar = ({ user, size = 36 }: ProfileAvatarProps) => {
  const avatarUrl = getUserAvatarUrl(
    user ? { email: user.email, avatar: user.avatar_url } : null,
    size
  );
  
  // Get initials for fallback
  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || 'U';

  const sizeStyle = { width: size, height: size };
  const textSize = size < 32 ? 'text-xs' : 'text-sm';

  if (avatarUrl) {
    return (
      <div 
        className="rounded-full overflow-hidden bg-muted flex items-center justify-center"
        style={sizeStyle}
      >
        <img
          src={avatarUrl}
          alt={user?.name || 'User'}
          className="w-full h-full object-cover"
          onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
            // On error, hide the image and show initials fallback
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>
    );
  }

  // Fallback to initials
  return (
    <div 
      className={cn("rounded-full bg-foreground text-background flex items-center justify-center font-medium", textSize)}
      style={sizeStyle}
    >
      {initials}
    </div>
  );
};

// Records Icon Component to avoid function creation in render
const RecordsIcon = (props: React.SVGProps<SVGSVGElement>) => <Library {...props} strokeWidth={1.5} />;


interface WorkspaceSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  compact?: boolean;
}

export function WorkspaceSidebar({ collapsed = false, onToggle, compact = false }: WorkspaceSidebarProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showCreateWorkspaceModal, setShowCreateWorkspaceModal] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  
  // UI Store for navigation and workspace UI state
  const setCurrentRoute = useUIStore((state) => state.setCurrentRoute);
  const currentRoute = useUIStore((state) => state.navigation.currentRoute);
  const showQuickTask = useUIStore((state) => state.workspaceUI.showQuickTask);
  const currentPage = useUIStore((state) => state.navigation.currentPage);
  const currentAIEmployee = useUIStore((state) => state.workspaceUI.currentAIEmployee);
  const currentProject = useUIStore((state) => state.workspaceUI.currentProject);
  const isTaskRunning = useUIStore((state) => state.workspaceUI.isTaskRunning);
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  
  // Current workspace from workspaces store
  const currentWorkspace = useWorkspacesStore((state) => 
    state.currentWorkspaceId ? state.workspaces.get(state.currentWorkspaceId) : null
  );
  const allWorkspaces = useWorkspacesStore((state) => state.workspaces);
  const switchWorkspace = useWorkspacesStore((state) => state.switchWorkspace);
  const fetchWorkspaces = useWorkspacesStore((state) => state.fetchWorkspaces);

  // Get sorted workspaces list (personal first, then by name)
  const workspacesList = useMemo(() => {
    const list = Array.from(allWorkspaces.values());
    return list.sort((a, b) => {
      // Personal workspace always first
      if (a.is_personal && !b.is_personal) return -1;
      if (!a.is_personal && b.is_personal) return 1;
      // Then sort by name
      return a.name.localeCompare(b.name);
    });
  }, [allWorkspaces]);

  const { user, isAuthenticated } = useAuthStore();

  // Admin store for organization info
  const organization = useAdminStore((state) => state.organization);
  const fetchOrganization = useAdminStore((state) => state.fetchOrganization);

  // Chat store for conversations
  const rawConversations = useChatStore((state) => state.conversations);
  const conversations = useMemo(() => Array.from(rawConversations.values()).slice(0, 20), [rawConversations]);
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const conversationsLoading = useChatStore((state) => state.isLoading);
  const fetchConversations = useChatStore((state) => state.fetchConversations);
  const selectConversation = useChatStore((state) => state.selectConversation);
  const deleteConversation = useChatStore((state) => state.deleteConversation);
  const startNewChat = useChatStore((state) => state.createConversation);
  const updateConversationTitle = useChatStore((state) => state.updateConversationTitle);

  // Vault tree state
  const [showVaultTree, setShowVaultTree] = useState(false);
  const setCurrentFolder = useVaultUIStore((s) => s.setCurrentFolder);
  const setBreadcrumb = useVaultUIStore((s) => s.setBreadcrumb);
  const openNewFolderModal = useVaultUIStore((s) => s.openNewFolderModal);



  // State for conversation menu and rename
  const [activeConversationMenu, setActiveConversationMenu] = useState<string | null>(null);
  const [renamingConversationId, setRenamingConversationId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const conversationMenuRef = useRef<HTMLDivElement>(null);

  // Fetch workspaces, conversations, and organization when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchWorkspaces();
      fetchConversations();
      if (!organization) {
        fetchOrganization();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Close conversation menu when clicking outside
  useEffect(() => {
    if (!activeConversationMenu) return;
    
    const handleClickOutside = (event: MouseEvent) => {
      if (conversationMenuRef.current && !conversationMenuRef.current.contains(event.target as Node)) {
        setActiveConversationMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeConversationMenu]);



  // Close profile menu when clicking outside
  useEffect(() => {
    if (!showProfileMenu) return;
    
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showProfileMenu]);

  // Close menus when sidebar collapse state changes
  useEffect(() => {
    if (collapsed) {
      setShowProfileMenu(false);
    }
  }, [collapsed]);

  // Navigation items
  const navigationItems = useMemo(() => [
    {
      id: 'session',
      label: 'New Session',
      icon: MessageCircle,
      action: () => {
        startNewChat();
        setCurrentRoute('session');
      }
    },
    {
      id: 'vault',
      label: 'Vault',
      icon: FolderLock,
      action: () => {
        setCurrentRoute('vault');
      }
    },
    {
      id: 'workflows',
      label: 'Workflows',
      icon: Workflow,
      action: () => setCurrentRoute('workflows')
    },
    {
      id: 'records',
      label: 'Records',
      icon: RecordsIcon,
      action: () => setCurrentRoute('records')
    }
  ], [startNewChat, setCurrentRoute, currentRoute]);
  
  // Stable callback for sign out
  const handleSignOut = useCallback(() => {
    // Add sign out logic here
    console.log('Signing out...');
    setShowProfileMenu(false);
  }, []);

  // Stable callback for opening Create Workspace modal
  const handleOpenCreateWorkspace = useCallback(() => {
    setShowCreateWorkspaceModal(true);
  }, []);

  // Stable callback for closing Create Workspace modal
  const handleCloseCreateWorkspace = useCallback(() => {
    setShowCreateWorkspaceModal(false);
  }, []);

  const bottomItems = useMemo<Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }> | null;
    action: () => void;
  }>>(() => [
    {
      id: 'user',
      label: '',
      icon: null, // Using ProfileAvatar directly in render
      action: () => setShowProfileMenu(prev => !prev)
    }
  ], []);

  return (
    <div
      className={cn(
        "h-full flex flex-col relative w-full"
      )}
    >
      {/* Subtle right border */}
      {!compact && (
        <div 
          className={cn(
            "absolute right-0 top-0 bottom-0 w-px",
            "bg-border/50"
          )}
        />
      )}
      {/* Header - Fixed, matches WorkspaceHeader h-12 (48px) */}
      <div className={`${compact ? 'px-2' : collapsed ? 'px-2' : 'px-3'} h-12 flex items-center flex-shrink-0 overflow-visible`}>
        <div className={`flex items-center ${collapsed ? 'justify-center w-full' : 'justify-between w-full'}`}>
          {collapsed ? (
            /* Collapsed state - show expand button */
            <div className="relative group">
              <button
                onClick={onToggle}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <PanelLeft className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
              </button>
              <span 
                className={cn(
                  "absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-tighter whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]",
                  "bg-foreground text-background"
                )}
              >
                Expand sidebar
              </span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {/* Organization logo */}
                {organization?.logo_url ? (
                  <img 
                    src={organization.logo_url} 
                    alt={organization.name || 'Organization'} 
                    className="w-7 h-7 rounded object-contain flex-shrink-0"
                  />
                ) : (
                  <div className="w-7 h-7 rounded bg-foreground flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-medium text-background">
                      {(organization?.name || 'C')[0].toUpperCase()}
                    </span>
                  </div>
                )}
                {/* Display organization name dynamically */}
                <Tooltip content={organization?.name || 'Cyrenza'} position="right">
                  <span 
                    className="text-lg font-normal tracking-tighter text-foreground truncate max-w-[120px]"
                  >
                    {organization?.name || 'Cyrenza'}
                  </span>
                </Tooltip>
              </div>
              {!compact && (
                <div className="relative group">
                  <button
                    onClick={onToggle}
                    className="p-1.5 hover:bg-accent rounded-md transition-colors flex-shrink-0"
                  >
                    <PanelLeft className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                  </button>
                  <span 
                    className={cn(
                      "absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 text-xs font-normal tracking-tighter whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]",
                      "bg-foreground text-background"
                    )}
                  >
                    Close sidebar
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Workspace Section */}
      {collapsed ? (
        <div className="px-1.5 pb-2 flex-shrink-0">
          <div className="relative group">
            <button
              onClick={handleOpenCreateWorkspace}
              className="w-full h-9 flex items-center justify-center rounded-md transition-colors text-muted-foreground hover:bg-accent hover:text-foreground border border-transparent"
            >
              <Plus className="w-4 h-4" />
            </button>
            <span
              className={cn(
                "absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-tighter whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]",
                "bg-foreground text-background"
              )}
            >
              Create Workspace
            </span>
          </div>
        </div>
      ) : (
        <div className={`${compact ? 'px-2' : 'px-3'} pb-3 flex-shrink-0`}>
          {/* Show dropdown only if user has shared workspaces */}
          {workspacesList.filter(ws => !ws.is_personal).length > 0 ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={cn(
                    "w-full h-8 flex items-center justify-between px-3 transition-colors",
                    "bg-transparent text-foreground hover:bg-accent border border-border",
                    "text-xs font-normal tracking-tighter"
                  )}
                >
                  <span className="truncate">{currentWorkspace?.name || 'Workspace'}</span>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align="start" 
                sideOffset={4}
                className="min-w-[var(--radix-dropdown-menu-trigger-width)] font-normal tracking-tighter"
              >
                {workspacesList.map((workspace) => (
                  <DropdownMenuItem
                    key={workspace.workspace_id}
                    onClick={() => switchWorkspace(workspace.workspace_id)}
                    className="text-xs"
                  >
                    <span className="truncate flex-1">{workspace.name}</span>
                    {currentWorkspace?.workspace_id === workspace.workspace_id && (
                      <Check className="w-3 h-3 ml-2" />
                    )}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleOpenCreateWorkspace} className="text-xs">
                  <Plus className="w-3 h-3 mr-2" />
                  Create Workspace
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            /* Simple Create Workspace button when no shared workspaces */
            <button
              type="button"
              onClick={handleOpenCreateWorkspace}
              className={cn(
                "w-full h-8 flex items-center justify-center gap-2 px-3 transition-colors",
                "bg-transparent text-foreground hover:bg-accent border border-border",
                "text-xs font-normal tracking-tighter"
              )}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Workspace</span>
            </button>
          )}
        </div>
      )}

      {/* Main Navigation - Fixed */}
      <div className="px-1.5 py-2 flex-shrink-0 overflow-visible">
        {/* Primary Navigation */}
        <div className="space-y-[1px] mb-4 overflow-visible">

          {navigationItems.map((item) => {
            const IconComponent = item.icon;
            const isDefaultView = !currentRoute && !currentPage && !currentAIEmployee && !currentProject;
            const isActive = currentRoute === item.id || 
                           (item.id === 'new-task' && (showQuickTask || isDefaultView));
            const isDisabled = isTaskRunning;
            

            
            // Regular navigation items
            return (
              <React.Fragment key={item.id}>
                <div 
                  className="relative group" 
                  style={{ overflow: 'visible' }}
                >
                  <button
                    onClick={isDisabled ? undefined : item.action}
                    disabled={isDisabled}
                    className={cn(
                      "w-full h-9 flex items-center rounded-md text-left transition-colors",
                      isDisabled
                        ? "opacity-50 cursor-not-allowed"
                        : isActive 
                          ? "bg-accent text-foreground border border-border"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground border border-transparent"
                    )}
                  >
                    <div className="w-10 flex items-center justify-center flex-shrink-0">
                      <IconComponent className="w-4 h-4" />
                    </div>
                    {!collapsed && (
                      <span className="text-body-small truncate flex-1">
                        {item.label}
                      </span>
                    )}
                    {/* Vault tree toggle chevron — appears on hover when expanded */}
                    {item.id === 'vault' && !collapsed && (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowVaultTree((prev) => !prev);
                        }}
                        className={cn(
                          "w-5 h-5 mr-1 flex items-center justify-center rounded-sm flex-shrink-0 transition-all duration-150",
                          showVaultTree
                            ? "opacity-100 text-foreground"
                            : "opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <ChevronRight
                          className="w-3 h-3 transition-transform duration-200 ease-out"
                          style={{ transform: showVaultTree ? 'rotate(90deg)' : 'rotate(0deg)' }}
                        />
                      </div>
                    )}
                  </button>
                  {/* Tooltip - only show when collapsed */}
                  {collapsed && (
                    <span 
                      className={cn(
                        "absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-tighter whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]",
                        "bg-foreground text-background"
                      )}
                    >
                      {item.label}
                    </span>
                  )}


                </div>

                {/* Vault Tree - inline right after Vault nav item */}
                {item.id === 'vault' && !collapsed && (
                  <AnimatePresence initial={false}>
                    {showVaultTree && (
                      <motion.div
                        key="vault-tree-inline"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div className="ml-1 my-0.5 max-h-[40vh] overflow-y-auto scrollbar-thin">
                          <VaultTree
                            onNavigateToFolder={(folderId, folderName) => {
                              setCurrentFolder(folderId);
                              setBreadcrumb([{ id: folderId, name: folderName }]);
                              setCurrentRoute('vault');
                            }}
                            onNavigateToFile={(file) => {
                              // Open file preview in DocPanel
                              const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
                              openDocPanel({
                                artifact_id: file.id,
                                type: ext,
                                title: file.name,
                                content: '',
                                format: file.mime_type,
                                source: 'vault',
                                fileId: file.id,
                                mimeType: file.mime_type,
                              });
                            }}
                            onCreateFolder={() => {
                              setCurrentRoute('vault');
                              openNewFolderModal();
                            }}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </React.Fragment>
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
                  "text-xs font-normal tracking-tighter",
                  "text-muted-foreground"
                )}>
                  Loading...
                </div>
              </div>
            ) : conversations.length === 0 ? (
              <div className="px-2 py-4 text-center">
                <p className={cn(
                  "text-xs font-normal tracking-tighter",
                  "text-muted-foreground"
                )}>
                  No sessions yet
                </p>
              </div>
            ) : (
              <div className="space-y-0.5">
                  {conversations.map((conversation) => {
                    const isActive = currentConversationId === conversation.id;
                    const isMenuOpen = activeConversationMenu === conversation.id;
                    const isRenaming = renamingConversationId === conversation.id;
                    
                    return (
                      <div
                        key={conversation.id}
                        className="relative group"
                      >
                        <button
                          onClick={() => {
                            if (!isRenaming) {
                              selectConversation(conversation.id);
                              setCurrentRoute('session');
                            }
                          }}
                          className={cn(
                            "w-full h-9 flex items-center gap-2 px-2 rounded-md text-left",
                            isActive 
                              ? "bg-accent text-foreground border border-border"
                              : "text-muted-foreground hover:bg-accent hover:text-foreground border border-transparent"
                          )}
                        >
                          {isRenaming ? (
                            <input
                              type="text"
                              value={renameValue}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRenameValue(e.target.value)}
                              onBlur={() => {
                                if (renameValue.trim() && renameValue !== conversation.title) {
                                  updateConversationTitle(conversation.id, renameValue.trim());
                                }
                                setRenamingConversationId(null);
                                setRenameValue('');
                              }}
                              onKeyDown={(e: React.KeyboardEvent) => {
                                if (e.key === 'Enter') {
                                  if (renameValue.trim() && renameValue !== conversation.title) {
                                    updateConversationTitle(conversation.id, renameValue.trim());
                                  }
                                  setRenamingConversationId(null);
                                  setRenameValue('');
                                } else if (e.key === 'Escape') {
                                  setRenamingConversationId(null);
                                  setRenameValue('');
                                }
                              }}
                              onClick={(e: React.MouseEvent) => e.stopPropagation()}
                              autoFocus
                              className="flex-1 min-w-0 bg-transparent text-body-small font-normal tracking-tighter border-none outline-none focus:outline-none focus:ring-0"
                            />
                          ) : (
                            <span className="text-body-small truncate flex-1 min-w-0">
                              {conversation.title || 'New conversation'}
                            </span>
                          )}
                          
                          {/* More options button - always in same position */}
                          <div 
                            className={cn(
                              "w-4 h-4 flex items-center justify-center flex-shrink-0",
                              isRenaming ? "invisible" : "opacity-0 group-hover:opacity-100",
                              isMenuOpen && "opacity-100"
                            )}
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              if (!isRenaming) {
                                setActiveConversationMenu(isMenuOpen ? null : conversation.id);
                              }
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
                              "absolute right-0 top-full mt-1 w-36 border shadow-lg rounded-lg z-50 py-1 overflow-hidden",
                              "bg-popover border-border"
                            )}
                          >
                            <button
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                setRenamingConversationId(conversation.id);
                                setRenameValue(conversation.title || 'Untitled');
                                setActiveConversationMenu(null);
                              }}
                              className={cn(
                                "w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-xs text-left transition-all rounded-lg",
                                "hover:bg-accent text-muted-foreground hover:text-foreground"
                              )}
                            >
                              <Edit2 className="w-3 h-3" />
                              Rename
                            </button>
                            <button
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                deleteConversation(conversation.id);
                                setActiveConversationMenu(null);
                              }}
                              className={cn(
                                "w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-xs text-left transition-all rounded-lg text-red-500",
                                "hover:bg-accent"
                              )}
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Spacer for collapsed state */}
      {collapsed && <div className="flex-1"></div>}

      {/* Bottom Navigation - Fixed */}
      <div className="px-1.5 py-2 flex-shrink-0 overflow-visible">
        <nav className="space-y-1 relative overflow-visible">
          {bottomItems.map((item) => {
            const isActive = currentRoute === item.id;
            
            // Special handling for profile item
            if (item.id === 'user') {
              const profileButton = (
                <button
                  onClick={item.action}
                  className={cn(
                    "w-full flex items-center rounded-md text-left transition-colors py-0.5",
                    "outline-none focus:outline-none focus-visible:outline-none",
                    "border border-transparent"
                  )}
                >
                  <div className="w-10 flex items-center justify-center flex-shrink-0">
                    <ProfileAvatar user={user} />
                  </div>
                  {!collapsed && showProfileMenu && (
                    <ChevronUp className="w-4 h-4 ml-auto mr-2" />
                  )}
                </button>
              );
              
              return (
                <div key={item.id} className="relative group" ref={profileMenuRef}>
                  {profileButton}
                  
                  {/* Tooltip for profile - matching navigation items style */}
                  {collapsed && (
                    <span 
                      className={cn(
                        "absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-tighter whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]",
                        "bg-foreground text-background"
                      )}
                    >
                      Profile
                    </span>
                  )}
                  
                  {/* Profile Dropdown Menu */}
                  {showProfileMenu && (
                    <div
                      className={cn(
                        "w-64 border shadow-lg z-[100] overflow-hidden rounded-lg py-1",
                        collapsed 
                          ? "fixed bottom-14 left-1.5" // When collapsed, fixed position above the avatar
                          : "absolute bottom-full left-0 mb-1", // When expanded, show above
                        "bg-popover border-border"
                      )}
                    >
                      {/* User Profile Section */}
                      {user && (
                        <div className={cn(
                          "mx-1.5 px-2 py-2 mb-1 border-b",
                          "border-border"
                        )}>
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 flex-shrink-0">
                              <ProfileAvatar user={user} size={28} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-normal tracking-tighter text-foreground truncate">
                                {user.name || 'User'}
                              </p>
                              <p className="text-[11px] font-normal tracking-tighter text-muted-foreground truncate">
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
                        className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-xs font-normal tracking-tighter rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                      >
                        <Settings2 className="w-3.5 h-3.5" />
                        Settings
                      </button>
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          window.location.href = '/admin';
                        }}
                        className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-xs font-normal tracking-tighter rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                      >
                        <UserCog className="w-3.5 h-3.5" />
                        Admin
                      </button>
                      <button
                        onClick={() => {
                          setCurrentRoute('connections');
                          setShowProfileMenu(false);
                        }}
                        className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-xs font-normal tracking-tighter rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                      >
                        <Blocks className="w-3.5 h-3.5" />
                        Connections
                      </button>
                      <button
                        onClick={() => {
                          setCurrentRoute('import');
                          setShowProfileMenu(false);
                        }}
                        className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-xs font-normal tracking-tighter rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                      >
                        <CloudUpload className="w-3.5 h-3.5" />
                        Import
                      </button>
                      <button
                        onClick={handleSignOut}
                        className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-xs font-normal tracking-tighter rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              );
            }
            
            // Skip items without icons (profile is handled above)
            if (!item.icon) return null;
            
            // For other bottom items that might be added in the future
            const IconComponent = item.icon;
            const itemButton = (
              <button
                key={item.id}
                onClick={item.action}
                className={cn(
                  "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors",
                  isActive 
                    ? "bg-accent text-foreground border border-border"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground border border-transparent"
                )}
              >
                <div className="w-4 h-4 flex-shrink-0">
                  <IconComponent />
                </div>
                {!collapsed && (
                  <span className="text-body-small">
                    {item.label}
                  </span>
                )}
              </button>
            );
            
            return collapsed ? (
              <Tooltip key={item.id} content={item.label} position="right">
                {itemButton}
              </Tooltip>
            ) : (
              itemButton
            );
          })}
        </nav>
      </div>

      {/* Create Workspace Modal - Only render when open */}
      {showCreateWorkspaceModal && (
        <CreateWorkspaceModal 
          isOpen={showCreateWorkspaceModal}
          onClose={handleCloseCreateWorkspace}
        />
      )}
    </div>
  );
}
