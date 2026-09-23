import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Bank, Briefcase, FolderLock } from '@phosphor-icons/react';
import { Check, ChevronDown, ChevronUp, LogOut, PanelLeft, Plus, Settings2 } from 'lucide-react';
import { useFirmProfile } from '@/hooks/useFirmProfile';
import type { ProductRoute } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { cn, getUserAvatarUrl } from '@/lib/utils';
import { useAuthStore, useWorkspacesStore } from '@/stores';
import type { User } from '@/stores/auth/types';

interface ProfileAvatarProps {
  user: User | null;
  size?: number;
}

function ProfileAvatar({ user, size = 28 }: ProfileAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const avatarUrl = getUserAvatarUrl(
    user ? { email: user.email, avatar: user.avatar_url } : null,
  );

  useEffect(() => setImageFailed(false), [avatarUrl]);

  const initials = user?.name
    ? user.name.split(' ').map((name) => name[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || 'U';

  if (avatarUrl && !imageFailed) {
    return (
      <div className="rounded-full overflow-hidden bg-muted flex items-center justify-center" style={{ width: size, height: size }}>
        <img
          src={avatarUrl}
          alt={user?.name || 'User'}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          onError={() => setImageFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className="rounded-full bg-foreground text-background flex items-center justify-center text-xs font-normal"
      style={{ width: size, height: size }}
    >
      {initials}
    </div>
  );
}

interface WorkspaceSidebarProps {
  activeRoute: ProductRoute;
  collapsed: boolean;
  onToggle: () => void;
  onNewInstruction: () => void;
}

export function WorkspaceSidebar({ activeRoute, collapsed, onToggle, onNewInstruction }: WorkspaceSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const workspaceMap = useWorkspacesStore((state) => state.workspaces);
  const workspaces = useMemo(() => Array.from(workspaceMap.values()), [workspaceMap]);
  const currentWorkspaceId = useWorkspacesStore((state) => state.currentWorkspaceId);
  const switchWorkspace = useWorkspacesStore((state) => state.switchWorkspace);
  const { data: organization } = useFirmProfile();

  const isCyrenzaBrandMark = organization?.logo_url
    ?.split('?', 1)[0]
    .endsWith('/cyrenza-logo.svg');
  const rowPaddingClassName = collapsed ? 'pl-[11px] pr-px' : 'px-1.5';
  const iconColumnClassName = collapsed ? 'w-[34px]' : '-mr-2 w-11';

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

  useEffect(() => {
    if (collapsed) setShowProfileMenu(false);
  }, [collapsed]);

  const navigationItems = useMemo(() => [
    { id: 'session' as const, label: 'New instruction', icon: Plus, href: '/home' },
    { id: 'deals' as const, label: 'Deals', icon: Briefcase, href: '/deals' },
    { id: 'vault' as const, label: 'Vault', icon: FolderLock, href: '/vault' },
    { id: 'firm-intelligence' as const, label: 'Firm Intelligence', icon: Bank, href: '/firm-intelligence' },
  ], []);

  useEffect(() => {
    router.prefetch('/home');
    router.prefetch('/settings');
    navigationItems.forEach((item) => router.prefetch(item.href));
  }, [navigationItems, router]);

  const handleSignOut = useCallback(() => {
    setShowProfileMenu(false);
    logout();
  }, [logout]);

  return (
    <div className="h-full flex flex-col relative w-full select-none">
      <div className={cn(
        'flex h-[52px] flex-shrink-0 items-center overflow-visible',
        rowPaddingClassName,
      )}>
        {collapsed ? (
          <div className="relative group w-full">
            <button
              type="button"
              onClick={onToggle}
              aria-label="Expand sidebar"
              className="ui-control-copy flex h-9 w-full items-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
            >
              <div className="flex w-9 flex-shrink-0 items-center justify-center">
                <PanelLeft className="w-4 h-4" />
              </div>
            </button>
            <SidebarTooltip label="Expand sidebar" />
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <div className="flex min-w-0 flex-1 items-center">
              <div className="flex w-[46px] flex-shrink-0 items-center justify-center">
                {organization?.logo_url ? (
                  <div className={cn(
                    'w-7 h-7 rounded-md overflow-hidden flex-shrink-0 ring-1 ring-border/60',
                    isCyrenzaBrandMark ? 'bg-foreground' : 'bg-white',
                  )}>
                    <img
                      src={organization.logo_url}
                      alt={organization.name || 'Firm'}
                      className={cn(
                        'w-full h-full object-contain',
                        isCyrenzaBrandMark ? 'p-1 brightness-0 invert dark:invert-0' : 'p-0.5',
                      )}
                    />
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-md bg-foreground text-background flex items-center justify-center text-sm font-normal">
                    {(organization?.name || 'C')[0].toUpperCase()}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggle}
              aria-label="Collapse sidebar"
              className="ui-control-copy w-10 h-9 flex items-center justify-center hover:bg-foreground/5 rounded-md transition-colors text-muted-foreground hover:text-foreground"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <nav className={cn('flex-shrink-0 space-y-px py-2', rowPaddingClassName)}>
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <div key={item.id} className="relative group">
              <button
                type="button"
                aria-label={item.label}
                onClick={() => {
                  if (item.id === 'session') {
                    onNewInstruction();
                    return;
                  }
                  if (pathname !== item.href) navigateWorkspace(item.href);
                }}
                aria-current={pathname === item.href ? 'page' : undefined}
                className={cn(
                  'ui-control-copy w-full h-9 flex items-center rounded-md text-left transition-colors border border-transparent',
                  active
                    ? 'bg-foreground/[0.05] text-foreground'
                    : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
                )}
              >
                <div className={cn('flex flex-shrink-0 items-center justify-center', iconColumnClassName)}>
                  <Icon className="w-4 h-4" />
                </div>
                {!collapsed && <span className="ui-control-copy truncate">{item.label}</span>}
              </button>
              {collapsed && <SidebarTooltip label={item.label} />}
            </div>
          );
        })}
      </nav>

      <div className="flex-1" />

      <div className={cn('flex-shrink-0 py-2', rowPaddingClassName)} ref={profileMenuRef}>
        <div className="relative group">
          <button
            type="button"
            aria-label={user?.name || user?.email || 'Account'}
            onClick={() => setShowProfileMenu((current) => !current)}
            className="ui-control-copy flex w-full items-center rounded-md border border-transparent py-0.5 text-left"
          >
            <div className={cn('flex flex-shrink-0 items-center justify-center', iconColumnClassName)}>
              <ProfileAvatar user={user} />
            </div>
            {!collapsed && (
              <>
                <span className="ui-control-copy min-w-0 flex-1 truncate text-foreground">
                  {user?.name || user?.email || 'Account'}
                </span>
                {showProfileMenu
                  ? <ChevronUp className="w-3.5 h-3.5 mx-2 text-muted-foreground" />
                  : <ChevronDown className="w-3.5 h-3.5 mx-2 text-muted-foreground" />}
              </>
            )}
          </button>
          {collapsed && <SidebarTooltip label={user?.name || 'Account'} />}

          {showProfileMenu && (
            <div className={cn(
              'dropdown-reveal w-64 border shadow-lg z-[100] overflow-hidden rounded-lg py-1 bg-popover border-border',
              collapsed ? 'fixed bottom-14 left-1.5' : 'absolute bottom-full left-0 mb-1',
            )}>
              {user?.email && (
                <div className="mx-1.5 px-2 py-1.5 mb-1 border-b border-border">
                  <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">{user.email}</p>
                </div>
              )}
              {workspaces.length > 1 && (
                <div className="mx-1.5 mb-1 border-b border-border pb-1">
                  <p className="px-2 py-1 text-[10px] uppercase tracking-wide text-muted-foreground">Workspaces</p>
                  {workspaces.map((workspace) => {
                    const active = workspace.workspace_id === currentWorkspaceId;
                    return (
                      <button
                        key={workspace.workspace_id}
                        type="button"
                        aria-current={active ? 'true' : undefined}
                        onClick={() => {
                          if (!active) switchWorkspace(workspace.workspace_id);
                          setShowProfileMenu(false);
                          navigateWorkspace('/home');
                        }}
                        className="ui-control-copy flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <span className="min-w-0 flex-1 truncate">{workspace.name}</span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  navigateWorkspace('/settings');
                  setShowProfileMenu(false);
                }}
                className="ui-control-copy w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left rounded-lg hover:bg-accent text-muted-foreground"
              >
                <Settings2 className="w-3.5 h-3.5" />
                Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  navigateWorkspace('/settings/firm-intelligence');
                  setShowProfileMenu(false);
                }}
                className="ui-control-copy w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left rounded-lg hover:bg-accent text-muted-foreground"
              >
                <Bank className="w-3.5 h-3.5" />
                Standards governance
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="ui-control-copy w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left rounded-lg hover:bg-accent text-muted-foreground"
              >
                <LogOut className="w-3.5 h-3.5" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SidebarTooltip({ label }: { label: string }) {
  return (
    <span className="absolute left-[calc(100%+0.5rem)] top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-[-0.025em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999] bg-foreground text-background">
      {label}
    </span>
  );
}
