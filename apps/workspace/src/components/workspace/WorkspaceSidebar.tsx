import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  LogOut,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  CloudUpload,
  MessageCirclePlus,
  MoreHorizontal,
  Trash2,
  Edit2,
  FolderLock,
  Workflow,
  Settings2,
  Blocks,
  UserCog,
  Plus,
  Check,
  Share2,
  ArrowRightLeft,
  FolderOpen,
  Users,
  SlidersHorizontal,
  Inbox,
} from 'lucide-react';
import { PanelLeft, Library } from 'lucide-react';
import { useWorkspacesStore, useChatStore, useAuthStore, useUIStore, useVaultUIStore } from '@/stores';
import { useAdminOrganization } from '@/hooks/useAdmin';
import { useFlatConversations } from '@/hooks/useChatConversations';
import { cn, getUserAvatarUrl } from '@/lib/utils';
import {
  resolveConversationTitle,
  resolveTitleForEditing,
} from '@/lib/conversation/title';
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
      className={cn("rounded-full bg-foreground text-background flex items-center justify-center font-normal", textSize)}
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

  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // Organization info via React Query (auto-fetches, cached)
  const { data: organization } = useAdminOrganization();

  // Conversations — server state via React Query, client actions via Zustand
  const { conversations: rqConversations, isLoading: conversationsLoading, hasNextPage, fetchNextPage } = useFlatConversations();
  // Merge React Query list with Zustand's active session conversations (temp + streaming)
  const zustandConversations = useChatStore((state) => state.conversations);
  const conversations = useMemo(() => {
    // Start with React Query data (sorted by recency), but prefer Zustand titles
    // (Zustand gets streaming title updates before React Query refetches)
    const serverConvs = rqConversations.map(c => {
      const zustandConv = zustandConversations.get(c.id);
      return {
        id: c.id,
        title: zustandConv?.title || c.title,
        agent_id: c.agent_id,
        messages: [],
        created_at: c.created_at,
        updated_at: zustandConv?.updated_at || c.updated_at,
        is_pinned: zustandConv?.is_pinned || false,
        // Preserve server preview so the sidebar fallback can show a snippet
        // of the most recent message when the title is missing.
        last_message: c.last_message,
      };
    });
    // Add any Zustand-only conversations (temp/new sessions not yet on server)
    const serverIds = new Set(serverConvs.map(c => c.id));
    const localOnly = Array.from(zustandConversations.values())
      .filter(c => c.id && !serverIds.has(c.id))
      .map(c => ({
        id: c.id,
        title: c.title,
        agent_id: c.agent_id,
        messages: c.messages,
        created_at: c.created_at,
        updated_at: c.updated_at,
        is_pinned: c.is_pinned,
        // Normalize so both server and local entries expose last_message
        // for the sidebar's title-fallback resolver.
        last_message: c.metadata?.last_message_preview,
      }));
    return [...localOnly, ...serverConvs].slice(0, 30);
  }, [rqConversations, zustandConversations]);
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const selectConversation = useChatStore((state) => state.selectConversation);
  const deleteConversation = useChatStore((state) => state.deleteConversation);
  const startNewChat = useChatStore((state) => state.createConversation);
  const updateConversationTitle = useChatStore((state) => state.updateConversationTitle);
  // Track which conversation is actively streaming so the sidebar can show a
  // "Generating title…" placeholder for brand-new conversations whose title
  // hasn't been emitted by the backend yet.
  const streamingConversationId = useChatStore((state) =>
    state.streaming.isStreaming ? state.currentConversationId : null,
  );

  // Vault tree state
  const [showVaultTree, setShowVaultTree] = useState(false);
  const setCurrentFolder = useVaultUIStore((s) => s.setCurrentFolder);
  const setBreadcrumb = useVaultUIStore((s) => s.setBreadcrumb);
  const openNewFolderModal = useVaultUIStore((s) => s.openNewFolderModal);



  // State for conversation menu and rename
  const [activeConversationMenu, setActiveConversationMenu] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const [renamingConversationId, setRenamingConversationId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const conversationMenuRef = useRef<HTMLDivElement>(null);

  // State for share/move workspace picker
  const [sharePickerConvId, setSharePickerConvId] = useState<string | null>(null);
  const [movePickerConvId, setMovePickerConvId] = useState<string | null>(null);

  // Current workspace ID for refetch dependency
  const currentWorkspaceId = useWorkspacesStore((state) => state.currentWorkspaceId);

  // Fetch org-level data (workspaces, organization) on auth
  useEffect(() => {
    if (isAuthenticated) {
      fetchWorkspaces();
      // Organization data auto-fetched by useAdminOrganization() React Query hook
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Conversations auto-fetched by useFlatConversations() React Query hook
  // (workspace switch invalidation handled by react-query.ts workspace:changed listener)

  // Debug: Log workspace state changes
  useEffect(() => {
    console.log('[WorkspaceSidebar] Workspace state:', {
      workspaceCount: workspacesList.length,
      currentWorkspaceId: currentWorkspace?.workspace_id,
      currentWorkspaceName: currentWorkspace?.name,
      allWorkspacesMap: allWorkspaces.size,
      workspacesList: workspacesList.map(w => ({ id: w.workspace_id, name: w.name, personal: w.is_personal }))
    });
  }, [workspacesList, currentWorkspace, allWorkspaces]);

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
      icon: MessageCirclePlus,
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
      id: 'briefs',
      label: 'Briefs',
      icon: Inbox,
      action: () => setCurrentRoute('briefs')
    },
    {
      id: 'records',
      label: 'Records',
      icon: RecordsIcon,
      action: () => setCurrentRoute('records')
    }
  ], [startNewChat, setCurrentRoute, currentRoute]);
  
  const logout = useAuthStore((state) => state.logout);

  // Stable callback for sign out
  const handleSignOut = useCallback(() => {
    setShowProfileMenu(false);
    logout();
  }, [logout]);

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
        "h-full flex flex-col relative w-full select-none"
      )}
    >
      {/* Right border — starts at header bottom, overlaps by 1px to close the corner gap */}
      {!compact && (
        <div
          className={cn(
            "absolute right-0 top-[51px] bottom-0 w-px",
            "bg-border/40"
          )}
        />
      )}
      {/* Header - Fixed, matches WorkspaceHeader h-[52px] */}
      <div className={`${compact ? 'px-2' : collapsed ? 'px-2' : 'pl-3 pr-1.5'} h-[52px] flex items-center flex-shrink-0 overflow-visible`}>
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
                  "absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-[-0.07em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]",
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
                  <div className="w-7 h-7 rounded-lg overflow-hidden flex-shrink-0 ring-1 ring-border/50 bg-muted">
                    <img
                      src={organization.logo_url}
                      alt={organization.name || 'Organization'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-foreground flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-normal text-background">
                      {(organization?.name || 'C')[0].toUpperCase()}
                    </span>
                  </div>
                )}
                {/* Display organization name dynamically */}
                <Tooltip content={organization?.name || 'Cyrenza'} position="right">
                  <span 
                    className="text-lg font-normal tracking-[-0.07em] text-foreground truncate max-w-[120px]"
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
                      "absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 text-xs font-normal tracking-[-0.07em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]",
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
                "absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-[-0.07em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]",
                "bg-foreground text-background"
              )}
            >
              Create Workspace
            </span>
          </div>
        </div>
      ) : (
        <div className={`${compact ? 'px-2' : 'px-1.5'} pb-2 flex-shrink-0 overflow-hidden`}>
          {/* Show dropdown only when user has multiple workspaces to switch between */}
          {workspacesList.length > 1 ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={cn(
                    "w-full h-9 flex items-center gap-2 justify-between px-3 transition-colors",
                    "bg-transparent text-foreground hover:bg-accent border border-border",
                    "text-xs font-normal tracking-[-0.07em] focus:outline-none"
                  )}
                >
                  {!currentWorkspace?.is_personal && (
                    <FolderOpen className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  )}
                  <span className="truncate flex-1 text-left">{currentWorkspace?.name || 'Workspace'}</span>
                  <ChevronDown className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={4}
                className="min-w-[var(--radix-dropdown-menu-trigger-width)] font-normal tracking-[-0.07em]"
              >
                {/* Personal workspace — always first */}
                {workspacesList.filter(w => w.is_personal).map((workspace) => (
                  <DropdownMenuItem
                    key={workspace.workspace_id}
                    onClick={() => switchWorkspace(workspace.workspace_id)}
                    className="text-xs"
                  >
                    <span className="truncate flex-1">My Workspace</span>
                    {currentWorkspace?.workspace_id === workspace.workspace_id && (
                      <Check className="w-3 h-3 ml-2 flex-shrink-0" />
                    )}
                  </DropdownMenuItem>
                ))}

                {/* Project workspaces */}
                {workspacesList.some(w => !w.is_personal) && (
                  <>
                    <DropdownMenuSeparator />
                    <div className="px-2 py-1.5">
                      <span className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground/60 uppercase">Projects</span>
                    </div>
                    {workspacesList.filter(w => !w.is_personal).map((workspace) => (
                      <DropdownMenuItem
                        key={workspace.workspace_id}
                        onClick={() => switchWorkspace(workspace.workspace_id)}
                        className="text-xs"
                      >
                        <FolderOpen className="w-3 h-3 mr-2 text-muted-foreground flex-shrink-0" />
                        <span className="truncate flex-1">{workspace.name}</span>
                        {workspace.member_count > 1 && (
                          <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground/60 ml-1">
                            <Users className="w-2.5 h-2.5" />
                            {workspace.member_count}
                          </span>
                        )}
                        {currentWorkspace?.workspace_id === workspace.workspace_id && (
                          <Check className="w-3 h-3 ml-2 flex-shrink-0" />
                        )}
                      </DropdownMenuItem>
                    ))}
                  </>
                )}

                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleOpenCreateWorkspace} className="text-xs">
                  <Plus className="w-3 h-3 mr-2" />
                  New Project Workspace
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            /* Simple Create Workspace button when no workspaces exist */
            <button
              type="button"
              onClick={handleOpenCreateWorkspace}
              className={cn(
                "w-full h-9 flex items-center justify-center gap-2 px-3 transition-colors",
                "bg-transparent text-foreground hover:bg-accent border border-border",
                "text-body-small"
              )}
            >
              <Plus className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="whitespace-nowrap">Create Workspace</span>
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
                        "absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-[-0.07em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]",
                        "bg-foreground text-background"
                      )}
                    >
                      {item.label}
                    </span>
                  )}


                </div>

                {/* Vault Tree - inline right after Vault nav item */}
                {item.id === 'vault' && !collapsed && (
                    showVaultTree && (
                      <div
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
                            onNavigateToTrash={() => {
                              setCurrentRoute('vault-trash');
                            }}
                          />
                        </div>
                      </div>
                    )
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
                  "text-xs font-normal tracking-[-0.07em]",
                  "text-muted-foreground"
                )}>
                  Loading...
                </div>
              </div>
            ) : conversations.length === 0 ? (
              <div className="px-2 py-4 text-center">
                <p className={cn(
                  "text-xs font-normal tracking-[-0.07em]",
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
                              className="flex-1 min-w-0 bg-transparent text-body-small font-normal tracking-[-0.07em] border-none outline-none focus:outline-none focus:ring-0"
                            />
                          ) : (
                            <span className="text-body-small truncate flex-1 min-w-0">
                              {resolveConversationTitle({
                                title: conversation.title,
                                lastMessage: conversation.last_message,
                                isStreamingWithoutTitle:
                                  conversation.id === streamingConversationId,
                              })}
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
                                // Store position for fixed menu
                                if (!isMenuOpen) {
                                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                                  setMenuPosition({ top: rect.bottom + 4, left: rect.right - 144 });
                                }
                              }
                            }}
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </div>
                        </button>

                        {/* Conversation Context Menu — fixed position to escape overflow clipping */}
                        {isMenuOpen && (
                          <div
                            ref={conversationMenuRef}
                            className={cn(
                              "fixed w-36 border shadow-lg rounded-lg z-[200] py-1",
                              "bg-popover border-border"
                            )}
                            style={{ top: menuPosition.top, left: menuPosition.left }}
                          >
                            <button
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                setRenamingConversationId(conversation.id);
                                setRenameValue(
                                  resolveTitleForEditing({
                                    title: conversation.title,
                                    lastMessage: conversation.last_message,
                                  }),
                                );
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
                            {/* Share to workspace */}
                            {workspacesList.length > 1 && (
                              <button
                                onClick={(e: React.MouseEvent) => {
                                  e.stopPropagation();
                                  setSharePickerConvId(conversation.id);
                                  setActiveConversationMenu(null);
                                }}
                                className={cn(
                                  "w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-xs text-left transition-all rounded-lg",
                                  "hover:bg-accent text-muted-foreground hover:text-foreground"
                                )}
                              >
                                <Share2 className="w-3 h-3" />
                                Share to...
                              </button>
                            )}
                            {/* Move to workspace */}
                            {workspacesList.length > 1 && (
                              <button
                                onClick={(e: React.MouseEvent) => {
                                  e.stopPropagation();
                                  setMovePickerConvId(conversation.id);
                                  setActiveConversationMenu(null);
                                }}
                                className={cn(
                                  "w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-xs text-left transition-all rounded-lg",
                                  "hover:bg-accent text-muted-foreground hover:text-foreground"
                                )}
                              >
                                <ArrowRightLeft className="w-3 h-3" />
                                Move to...
                              </button>
                            )}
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

                        {/* Share Workspace Picker — fixed position to escape overflow clipping */}
                        {sharePickerConvId === conversation.id && (
                          <div
                            className={cn(
                              "fixed w-48 border shadow-lg rounded-lg z-[200] py-1",
                              "bg-popover border-border"
                            )}
                            style={{ top: menuPosition.top, left: menuPosition.left - 48 }}
                          >
                            <p className="px-3 py-1 text-[10px] font-normal tracking-[-0.07em] text-muted-foreground uppercase">
                              Share copy to
                            </p>
                            {workspacesList
                              .filter((w) => w.workspace_id !== currentWorkspaceId)
                              .map((workspace) => (
                                <button
                                  key={workspace.workspace_id}
                                  onClick={async (e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    try {
                                      const { chatApi } = await import('@/lib/api/chat');
                                      await chatApi.shareConversation(conversation.id, workspace.workspace_id);
                                    } catch {
                                      // Silently handle - could add toast here
                                    }
                                    setSharePickerConvId(null);
                                  }}
                                  className={cn(
                                    "w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-xs text-left transition-all rounded-lg",
                                    "hover:bg-accent text-muted-foreground hover:text-foreground"
                                  )}
                                >
                                  <span className="truncate">{workspace.name}</span>
                                  {workspace.is_personal && <span className="text-[10px] text-muted-foreground">(P)</span>}
                                </button>
                              ))}
                            <button
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                setSharePickerConvId(null);
                              }}
                              className={cn(
                                "w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-xs text-left transition-all rounded-lg",
                                "hover:bg-accent text-muted-foreground hover:text-foreground mt-0.5 border-t border-border"
                              )}
                            >
                              Cancel
                            </button>
                          </div>
                        )}

                        {/* Move Workspace Picker — fixed position to escape overflow clipping */}
                        {movePickerConvId === conversation.id && (
                          <div
                            className={cn(
                              "fixed w-48 border shadow-lg rounded-lg z-[200] py-1",
                              "bg-popover border-border"
                            )}
                            style={{ top: menuPosition.top, left: menuPosition.left - 48 }}
                          >
                            <p className="px-3 py-1 text-[10px] font-normal tracking-[-0.07em] text-muted-foreground uppercase">
                              Move to
                            </p>
                            {workspacesList
                              .filter((w) => w.workspace_id !== currentWorkspaceId)
                              .map((workspace) => (
                                <button
                                  key={workspace.workspace_id}
                                  onClick={async (e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    try {
                                      const { chatApi } = await import('@/lib/api/chat');
                                      await chatApi.moveConversation(conversation.id, workspace.workspace_id);
                                      // Remove from current list since it's moved
                                      deleteConversation(conversation.id);
                                    } catch {
                                      // Silently handle
                                    }
                                    setMovePickerConvId(null);
                                  }}
                                  className={cn(
                                    "w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-xs text-left transition-all rounded-lg",
                                    "hover:bg-accent text-muted-foreground hover:text-foreground"
                                  )}
                                >
                                  <span className="truncate">{workspace.name}</span>
                                  {workspace.is_personal && <span className="text-[10px] text-muted-foreground">(P)</span>}
                                </button>
                              ))}
                            <button
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                setMovePickerConvId(null);
                              }}
                              className={cn(
                                "w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-xs text-left transition-all rounded-lg",
                                "hover:bg-accent text-muted-foreground hover:text-foreground mt-0.5 border-t border-border"
                              )}
                            >
                              Cancel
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
                        "absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-[-0.07em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]",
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
                      {/* Email only — no avatar, no name */}
                      {user?.email && (
                        <div className="mx-1.5 px-2 py-1.5 mb-1 border-b border-border">
                          <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground truncate">
                            {user.email}
                          </p>
                        </div>
                      )}
                      <button
                        onClick={() => {
                          setCurrentRoute('settings');
                          setShowProfileMenu(false);
                        }}
                        className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-body-small rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                      >
                        <Settings2 className="w-3.5 h-3.5" />
                        Settings
                      </button>
                      {currentWorkspace?.is_personal && (
                        <button
                          onClick={() => {
                            setCurrentRoute('personal-settings');
                            setShowProfileMenu(false);
                          }}
                          className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-body-small rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          Workspace Defaults
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          window.location.href = '/admin';
                        }}
                        className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-body-small rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                      >
                        <UserCog className="w-3.5 h-3.5" />
                        Admin
                      </button>
                      <button
                        onClick={() => {
                          setCurrentRoute('connections');
                          setShowProfileMenu(false);
                        }}
                        className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-body-small rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                      >
                        <Blocks className="w-3.5 h-3.5" />
                        Connections
                      </button>
                      <button
                        onClick={() => {
                          setCurrentRoute('import');
                          setShowProfileMenu(false);
                        }}
                        className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-body-small rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                      >
                        <CloudUpload className="w-3.5 h-3.5" />
                        Import
                      </button>
                      <button
                        onClick={handleSignOut}
                        className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-body-small rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              );
            }
            
            // Skip items without icons (profile is handled above)
            if (!item.icon) return <React.Fragment key={item.id} />;
            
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
