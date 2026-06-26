import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  LogOut,
  ChevronUp,
  ChevronDown,
  CloudUpload,
  MessageCirclePlus,
  FolderLock,
  BookMarked,
  Settings2,
  UserCog,
  Plus,
  Check,
  FolderOpen,
  Users,
  SlidersHorizontal,
  History as HistoryIcon,
} from 'lucide-react';
import { PanelLeft, Landmark } from 'lucide-react';
import { useWorkspacesStore, useChatStore, useAuthStore, useUIStore } from '@/stores';
import { useAdminOrganization } from '@/hooks/useAdmin';
import { cn, getUserAvatarUrl } from '@/lib/utils';
import { CreateWorkspaceModal } from '@/components/ui/overlay/create-workspace-modal';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { ErrorState } from '@/components/ui/feedback/error-state';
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
  
  // Current workspace from workspaces store
  const currentWorkspace = useWorkspacesStore((state) => 
    state.currentWorkspaceId ? state.workspaces.get(state.currentWorkspaceId) : null
  );
  const allWorkspaces = useWorkspacesStore((state) => state.workspaces);
  const switchWorkspace = useWorkspacesStore((state) => state.switchWorkspace);
  const fetchWorkspaces = useWorkspacesStore((state) => state.fetchWorkspaces);
  const workspacesError = useWorkspacesStore((state) => state.error);
  const isLoadingWorkspaces = useWorkspacesStore((state) => state.isLoading);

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

  // Sidebar still needs `createConversation` for the "New Session" nav item;
  // every other conversation operation (list, rename, delete, move/share)
  // moved to the History page.
  const startNewChat = useChatStore((state) => state.createConversation);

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

  // Navigation items.
  // Phase H reframe (2026-05): the matter primitive is backend infrastructure
  // — there is NO top-level Matters tab. Engagement awareness is felt inside
  // conversations via the right-rail inspector, the Daily Brief, and the
  // proactive Inbox. Sidebar order reflects this:
  //   Start fresh → Inbound intel → Past sessions → Reference → Reusable → Archive.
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
      id: 'history',
      label: 'History',
      icon: HistoryIcon,
      action: () => setCurrentRoute('history')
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
      icon: BookMarked,
      action: () => setCurrentRoute('workflows')
    },
    {
      id: 'firm-knowledge',
      label: 'Firm Knowledge',
      icon: Landmark,
      action: () => setCurrentRoute('firm-knowledge')
    }
  ], [startNewChat, setCurrentRoute]);
  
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
      {/* Header - Fixed, matches WorkspaceHeader h-[52px].
          When collapsed, the header padding mirrors the nav-items section
          below (`pl-2.5 pr-0`) so the toggle button uses the same horizontal
          frame and its icon lines up exactly with the nav-item icons. */}
      <div className={`${compact ? 'px-2' : collapsed ? 'pl-2.5 pr-0' : 'pl-3 pr-1.5'} h-[52px] flex items-center flex-shrink-0 overflow-visible`}>
        <div className={`flex items-center w-full ${collapsed ? '' : 'justify-between'}`}>
          {collapsed ? (
            /* Collapsed state — toggle button as a full-width row that mirrors
               the nav items: same w-10 icon slot, same flush-right hover bg,
               so the icon center aligns with every other icon in the rail. */
            <div className="relative group w-full">
              <button
                onClick={onToggle}
                className="w-full h-9 flex items-center rounded-md transition-colors text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
              >
                <div className="w-10 flex items-center justify-center flex-shrink-0">
                  <PanelLeft className="w-4 h-4" />
                </div>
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
                  {/* Hover bg dimensions + opacity mirror the collapsed-state
                      toggle (w-10 h-9 with bg-foreground/5) so toggling the
                      sidebar doesn't change the affordance's visual weight. */}
                  <button
                    onClick={onToggle}
                    className="w-10 h-9 flex items-center justify-center hover:bg-foreground/5 rounded-md transition-colors flex-shrink-0 text-muted-foreground hover:text-foreground"
                  >
                    <PanelLeft className="w-4 h-4" />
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
        <div className="pl-2.5 pr-0 pb-2 flex-shrink-0">
          <div className="relative group">
            {/* White pill, mirrors the expanded-state Create Workspace button
                so the primary action stays consistently styled across modes. */}
            <button
              onClick={handleOpenCreateWorkspace}
              className="w-full h-9 flex items-center justify-center rounded-md transition-colors bg-foreground text-background hover:bg-foreground/90"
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
        <div className={`${compact ? 'pl-2 pr-0' : 'pl-2.5 pr-0'} pb-2 flex-shrink-0 overflow-hidden`}>
          {/* Show dropdown only when user has multiple workspaces to switch between */}
          {workspacesError && workspacesList.length === 0 && !isLoadingWorkspaces ? (
            <ErrorState
              compact
              label="Workspaces unavailable"
              message="Couldn't load your workspaces."
              onRetry={() => {
                useWorkspacesStore.getState().setError(null);
                fetchWorkspaces();
              }}
            />
          ) : workspacesList.length > 1 ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={cn(
                    "w-full h-9 flex items-center gap-2 justify-between px-3 rounded-md transition-colors",
                    "bg-transparent text-foreground hover:bg-foreground/10 border border-border",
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
            /* Simple Create Workspace button when no workspaces exist —
               the app's primary-action treatment (bg-foreground/text-background,
               theme-aware so it can't go white-on-white in dark mode) so it pops
               against the muted sidebar surface in both themes. rounded-md matches
               the hover/active pill shape used by every nav/conversation item. */
            <button
              type="button"
              onClick={handleOpenCreateWorkspace}
              className={cn(
                "w-full h-9 flex items-center justify-center gap-2 px-3 rounded-md transition-colors",
                // Keep the size class (text-body-small) on the label span, not here —
                // tailwind-merge groups it with the text-background color and would
                // strip the color, leaving the label invisible on the pill.
                "bg-foreground text-background hover:bg-foreground/90"
              )}
            >
              <Plus className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="whitespace-nowrap text-body-small">Create Workspace</span>
            </button>
          )}
        </div>
      )}

      {/* Main Navigation - Fixed.
          Left padding 10px = same gap the sidebar has from the canvas; right
          padding 0 so the hover/active background extends flush to the
          sidebar's right edge (matching the user's "go up close to the
          container" intent). The active indicator reads as a "tab on a rail"
          that bleeds off the right edge into the desk gutter. */}
      <div className="pl-2.5 pr-0 py-2 flex-shrink-0 overflow-visible">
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
                          ? "bg-foreground/10 text-foreground border border-transparent"
                          : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground border border-transparent"
                    )}
                  >
                    <div className="w-10 flex items-center justify-center flex-shrink-0 relative">
                      <IconComponent className="w-4 h-4" />
                      {/* Collapsed state — show a tiny dot when there's an
                          unread count so the user has a signal without text. */}
                      {collapsed && 'badge' in item && (item as { badge?: number }).badge ? (
                        <span
                          aria-hidden
                          className="absolute top-1 right-2 w-1.5 h-1.5 rounded-full bg-foreground"
                        />
                      ) : null}
                    </div>
                    {!collapsed && (
                      <>
                        <span className="text-body-small truncate flex-1">
                          {item.label}
                        </span>
                        {'badge' in item && (item as { badge?: number }).badge ? (
                          <span
                            className="mr-2 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 text-[10px] font-medium tracking-[-0.07em] rounded-full bg-foreground text-background tabular-nums"
                            aria-label={`${(item as { badge?: number }).badge} unread`}
                          >
                            {/* Event-cadence reframe (2026-05): the daily
                                digest is gone, so a quiet weekend can leave
                                a 5–8 backlog without anything being wrong.
                                Cap the displayed value at "9+" to keep the
                                badge glanceable; the underlying count is
                                still accurate (read aria-label). */}
                            {((item as { badge?: number }).badge ?? 0) > 9
                              ? '9+'
                              : (item as { badge?: number }).badge}
                          </span>
                        ) : null}
                      </>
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

              </React.Fragment>
            );
          })}
        </div>
      </div>


      {/* Flex spacer pushing the bottom nav (profile / settings) to the
          bottom of the sidebar. Applies in both collapsed and expanded
          states now that conversations have moved to the History page. */}
      <div className="flex-1" />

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
                    ? "bg-foreground/10 text-foreground border border-transparent"
                    : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground border border-transparent"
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
