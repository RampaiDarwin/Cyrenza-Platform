import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bank, Briefcase, FolderLock, House } from '@phosphor-icons/react';
import { ChevronDown, ChevronUp, LogOut, PanelLeft, Plus, Settings2 } from 'lucide-react';
import { useFirmProfile } from '@/hooks/useFirmProfile';
import { cn, getUserAvatarUrl } from '@/lib/utils';
import { useAuthStore, useUIStore } from '@/stores';
import type { User } from '@/stores/auth/types';

interface ProfileAvatarProps {
  user: User | null;
  size?: number;
}

function ProfileAvatar({ user, size = 28 }: ProfileAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const avatarUrl = getUserAvatarUrl(
    user ? { email: user.email, avatar: user.avatar_url } : null,
    size,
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
  collapsed: boolean;
  onToggle: () => void;
}

export function WorkspaceSidebar({ collapsed, onToggle }: WorkspaceSidebarProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const setCurrentRoute = useUIStore((state) => state.setCurrentRoute);
  const currentRoute = useUIStore((state) => state.navigation.currentRoute);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { data: organization } = useFirmProfile();

  const isCyrenzaBrandMark = organization?.logo_url
    ?.split('?', 1)[0]
    .endsWith('/cyrenza-logo.svg');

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
    { id: 'session', label: 'Home', icon: House },
    { id: 'deals', label: 'Deals', icon: Briefcase },
    { id: 'vault', label: 'Vault', icon: FolderLock },
    { id: 'firm-knowledge', label: 'Firm Intelligence', icon: Bank },
  ], []);

  const handleSignOut = useCallback(() => {
    setShowProfileMenu(false);
    logout();
  }, [logout]);

  return (
    <div className="h-full flex flex-col relative w-full select-none">
      <div className={`${collapsed ? 'pl-2.5 pr-0' : 'pl-3 pr-1.5'} h-[52px] flex items-center flex-shrink-0 overflow-visible`}>
        {collapsed ? (
          <div className="relative group w-full">
            <button
              type="button"
              onClick={onToggle}
              aria-label="Expand sidebar"
              className="w-full h-9 flex items-center rounded-md transition-colors text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
            >
              <div className="w-10 flex items-center justify-center flex-shrink-0">
                <PanelLeft className="w-4 h-4" />
              </div>
            </button>
            <SidebarTooltip label="Expand sidebar" />
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center min-w-0 flex-1">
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
            <button
              type="button"
              onClick={onToggle}
              aria-label="Collapse sidebar"
              className="w-10 h-9 flex items-center justify-center hover:bg-foreground/5 rounded-md transition-colors text-muted-foreground hover:text-foreground"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="pl-2.5 pr-0 pb-2 flex-shrink-0">
        <div className="relative group">
          <button
            type="button"
            onClick={() => setCurrentRoute('deals')}
            className="w-full h-9 flex items-center rounded-md border border-border bg-background text-foreground hover:bg-accent transition-colors"
          >
            <div className="w-10 flex items-center justify-center flex-shrink-0">
              <Plus className="w-4 h-4" />
            </div>
            {!collapsed && <span className="text-body-small">New deal</span>}
          </button>
          {collapsed && <SidebarTooltip label="New deal" />}
        </div>
      </div>

      <nav className="pl-2.5 pr-0 py-2 flex-shrink-0 space-y-px">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = currentRoute === item.id;
          return (
            <div key={item.id} className="relative group">
              <button
                type="button"
                onClick={() => setCurrentRoute(item.id)}
                className={cn(
                  'w-full h-9 flex items-center rounded-md text-left transition-colors border border-transparent',
                  active
                    ? 'bg-foreground/[0.05] text-foreground'
                    : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
                )}
              >
                <div className="w-10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                {!collapsed && <span className="text-body-small truncate">{item.label}</span>}
              </button>
              {collapsed && <SidebarTooltip label={item.label} />}
            </div>
          );
        })}
      </nav>

      <div className="flex-1" />

      <div className="px-1.5 py-2 flex-shrink-0" ref={profileMenuRef}>
        <div className="relative group">
          <button
            type="button"
            onClick={() => setShowProfileMenu((current) => !current)}
            className="w-full flex items-center rounded-md text-left py-0.5 border border-transparent"
          >
            <div className="w-10 flex items-center justify-center flex-shrink-0">
              <ProfileAvatar user={user} />
            </div>
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1 truncate text-body-small tracking-[-0.07em] text-foreground">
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
              <button
                type="button"
                onClick={() => {
                  setCurrentRoute('settings');
                  setShowProfileMenu(false);
                }}
                className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-body-small rounded-lg hover:bg-accent text-muted-foreground"
              >
                <Settings2 className="w-3.5 h-3.5" />
                Settings
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-body-small rounded-lg hover:bg-accent text-muted-foreground"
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
    <span className="absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-[-0.025em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999] bg-foreground text-background">
      {label}
    </span>
  );
}
