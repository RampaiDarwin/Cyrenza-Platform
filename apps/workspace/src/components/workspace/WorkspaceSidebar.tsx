import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Bank, ShieldCheck, DotsThree, PushPin, NotePencil, Archive, CaretDown as ChevronDown, CaretUp as ChevronUp, ClockCounterClockwise as HistoryIcon, SignOut as LogOut, Plus, SlidersHorizontal as Settings2 } from '@phosphor-icons/react';
import { useFirmProfile } from '@/hooks/useFirmProfile';
import { useConversationHistory } from '@/hooks/useConversationHistory';
import { resolveConversationTitle, resolveTitleForEditing } from '@/lib/conversation/title';
import { conversationPath, workspaceRouteState, type ProductRoute } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { cn, getUserAvatarUrl } from '@/lib/utils';
import { useAuthStore, useChatStore } from '@/stores';
import type { User } from '@/stores/auth/types';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/overlay/dropdown-menu';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { EditMenuDialog } from '@/components/ui/overlay/edit-menu-dialog';
import { Input } from '@/components/ui/primitives/input';
import { Button } from '@/components/ui/primitives/button';
import { chatApi } from '@/lib/api/chat';
import { notify } from '@/lib/notify';
import { queryClient } from '@/lib/react-query';
import { CollectionSidebarSection } from './CollectionSidebarSection';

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
  const activeCollectionId = workspaceRouteState(pathname).collectionId;
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const selectConversation = useChatStore((state) => state.selectConversation);
  const isStreaming = useChatStore((state) => state.streaming.isStreaming);
  const { conversations, refetch } = useConversationHistory();
  const recentConversations = conversations.slice(0, 4);
  const pinConversation = useChatStore((state) => state.pinConversation);
  const archiveConversation = useChatStore((state) => state.deleteConversation);
  const updateConversationTitle = useChatStore((state) => state.updateConversationTitle);
  const pointerDismissal = useRef(false);
  const [busyConversation, setBusyConversation] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<{ id: string; title: string } | null>(null);
  const [conversationName, setConversationName] = useState('');
  const [renameError, setRenameError] = useState('');
  const { data: organization } = useFirmProfile();

  const isCyrenzaBrandMark = organization?.logo_url
    ?.split('?', 1)[0]
    .endsWith('/cyrenza-logo.svg');
  const rowPaddingClassName = collapsed ? 'pl-[11px] pr-px' : 'px-1.5';
  const iconColumnClassName = collapsed ? 'w-[34px]' : '-mr-2 w-11';
  const sectionLabelClassName = 'ui-control-copy sidebar-section-label shrink-0 pl-[15px] text-muted-foreground';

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
  ], []);

  useEffect(() => {
    router.prefetch('/home');
    router.prefetch('/settings');
    router.prefetch('/history');
    navigationItems.forEach((item) => router.prefetch(item.href));
  }, [navigationItems, router]);

  const handleSignOut = useCallback(() => {
    setShowProfileMenu(false);
    logout();
  }, [logout]);

  const handlePin = async (id: string, pinned: boolean) => {
    setBusyConversation(id);
    try { await pinConversation(id, pinned); await queryClient.invalidateQueries({ queryKey: ['conversations'] }); }
    catch (error) { notify.error(error instanceof Error ? error.message : 'The conversation could not be pinned.'); }
    finally { setBusyConversation(null); }
  };

  const handleArchive = async (id: string) => {
    setBusyConversation(id);
    try {
      await archiveConversation(id);
      await refetch();
      if (id === currentConversationId) navigateWorkspace('/home');
      notify.success('Conversation archived. Its work is retained.', {
        duration: 8_000,
        action: { label: 'Undo', onClick: async () => {
          try { await chatApi.restoreConversation(id); await queryClient.invalidateQueries({ queryKey: ['conversations'] }); }
          catch (error) { notify.error(error instanceof Error ? error.message : 'The conversation could not be restored.'); }
        } },
      });
    } catch (error) { notify.error(error instanceof Error ? error.message : 'The conversation could not be archived.'); }
    finally { setBusyConversation(null); }
  };

  const handleRename = async () => {
    if (!renameTarget || !conversationName.trim()) return;
    setBusyConversation(renameTarget.id); setRenameError('');
    try { await updateConversationTitle(renameTarget.id, conversationName.trim()); await queryClient.invalidateQueries({ queryKey: ['conversations'] }); setRenameTarget(null); }
    catch (error) { setRenameError(error instanceof Error ? error.message : 'The conversation could not be renamed.'); }
    finally { setBusyConversation(null); }
  };


  return (
    <div className="h-full flex flex-col relative w-full select-none">
      <div className={cn(
        'flex h-[52px] flex-shrink-0 items-center overflow-visible',
        rowPaddingClassName,
      )}>
        {!collapsed && (
          <div className="flex w-full items-center justify-end">
            <div className="flex shrink-0 items-center">
              <div data-workspace-firm-logo="" className="flex w-[46px] flex-shrink-0 items-center justify-center">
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
          </div>
        )}
      </div>

      <nav className={cn('flex-shrink-0 space-y-px py-2', rowPaddingClassName)}>
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id && !activeCollectionId;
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
                  <Icon className="workspace-control-icon w-4 h-4" />
                </div>
                {!collapsed && <span className="ui-control-copy truncate">{item.label}</span>}
              </button>
              {collapsed && <SidebarTooltip label={item.label} />}
            </div>
          );
        })}
      </nav>

        <CollectionSidebarSection collapsed={collapsed} activeCollectionId={activeCollectionId} onExpandSidebar={onToggle} />

      {recentConversations.length > 0 && <section aria-label="Recents" className={cn('flex min-h-0 flex-col pt-2', rowPaddingClassName)}>
        <div className={cn('flex shrink-0 items-center', collapsed ? 'justify-center' : 'justify-between')}>
          {!collapsed && <p className={sectionLabelClassName}>Recents</p>}
          <DropdownMenu modal={false} onOpenChange={(open) => { if (open) pointerDismissal.current = false; }}>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="Recents menu" onPointerDownCapture={() => { pointerDismissal.current = true; }} className="ui-control-copy flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
                <DotsThree aria-hidden="true" className="workspace-control-icon h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side={collapsed ? 'right' : 'bottom'}
              onPointerDownOutside={() => { pointerDismissal.current = true; }}
              onCloseAutoFocus={(event) => { if (pointerDismissal.current) event.preventDefault(); }}>
              <DropdownMenuItem onSelect={() => navigateWorkspace('/history')} className="gap-2">
                <HistoryIcon aria-hidden="true" className="workspace-control-icon h-3.5 w-3.5" />View history
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {!collapsed && (
          <div className="min-h-0 overflow-y-auto overscroll-contain">
              <ul className="space-y-px">
                {recentConversations.map((conversation) => {
                  const active = activeRoute === 'session' && conversation.id === currentConversationId;
                  const title = resolveConversationTitle({
                    title: conversation.title,
                    lastMessage: conversation.last_message,
                    isStreamingWithoutTitle: isStreaming && conversation.id === currentConversationId,
                  });
                  return (
                    <li key={conversation.id} className={cn('recents-conversation-row group relative flex h-7 items-center rounded-md pr-1', active && 'bg-foreground/[0.05]')}>
                      <button
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        title={title}
                        onClick={() => {
                          selectConversation(conversation.id);
                          navigateWorkspace(conversationPath(conversation));
                        }}
                        className={cn(
                          'recents-conversation-title ui-control-copy flex h-7 min-w-0 flex-1 items-center rounded-md pl-[15px] pr-2 text-left transition-colors',
                          active ? 'text-foreground' : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
                        )}
                      >
                        <span className="truncate">{title}</span>
                      </button>
                      <div className="recents-conversation-actions absolute right-1 flex shrink-0 items-center gap-0.5">
                        <Tooltip content={conversation.is_pinned ? 'Unpin conversation' : 'Pin conversation'} usePortal position="top">
                          <button type="button" aria-label={`${conversation.is_pinned ? 'Unpin' : 'Pin'} ${title}`} aria-pressed={Boolean(conversation.is_pinned)}
                            disabled={busyConversation !== null || (isStreaming && conversation.id === currentConversationId)}
                            onClick={() => void handlePin(conversation.id, !conversation.is_pinned)}
                            className="ui-control-copy flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40">
                            <PushPin aria-hidden="true" weight={conversation.is_pinned ? 'fill' : 'regular'} className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip content="Rename conversation" usePortal position="top">
                          <button type="button" aria-label={`Rename ${title}`} disabled={busyConversation !== null || (isStreaming && conversation.id === currentConversationId)}
                            onClick={() => { setRenameTarget({ id: conversation.id, title }); setConversationName(resolveTitleForEditing({ title: conversation.title, lastMessage: conversation.last_message })); setRenameError(''); }}
                            className="ui-control-copy flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40">
                            <NotePencil aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip content="Archive conversation" usePortal position="top">
                          <button type="button" aria-label={`Archive ${title}`} disabled={busyConversation !== null || (isStreaming && conversation.id === currentConversationId)}
                            onClick={() => void handleArchive(conversation.id)}
                            className="ui-control-copy flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40">
                            <Archive aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                      </div>
                    </li>
                  );
                })}
              </ul>
          </div>
        )}
      </section>}

      <EditMenuDialog open={renameTarget !== null} onClose={() => setRenameTarget(null)} busy={busyConversation !== null}
        title="Rename conversation" description="Change its name without changing the conversation or its work.">
        <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); void handleRename(); }}>
          <label className="block text-sm text-muted-foreground">Name
            <Input aria-label="Conversation name" className="mt-1 h-9 border-0 bg-muted shadow-none" value={conversationName} maxLength={500}
              disabled={busyConversation !== null} onChange={(event) => setConversationName(event.target.value)} />
          </label>
          {renameError && <p role="alert" className="text-sm text-destructive">{renameError}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" disabled={busyConversation !== null} onClick={() => setRenameTarget(null)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={busyConversation !== null || !conversationName.trim()}>{busyConversation ? 'Saving…' : 'Save name'}</Button>
          </div>
        </form>
      </EditMenuDialog>

      <div className="flex-1" />


      <div className={cn('flex-shrink-0 py-2', rowPaddingClassName)} ref={profileMenuRef}>
        <div className="relative group">
          <button
            type="button"
            aria-label={user?.name || user?.email || 'Account'}
            onClick={() => setShowProfileMenu((current) => !current)}
            className="ui-control-copy flex w-full items-center rounded-md border border-transparent py-0.5 text-left"
          >
            <div className={cn('flex flex-shrink-0 items-center justify-center', collapsed ? 'w-[34px]' : 'w-11')}>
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
              'dropdown-reveal w-64 border border-border/40 shadow-md z-[100] overflow-hidden rounded-lg py-1 bg-popover',
              collapsed ? 'fixed bottom-14 left-1.5' : 'absolute bottom-full left-0 mb-1',
            )}>
              {user?.email && (
                <div className="mx-2 mb-1 border-b border-border/70 px-1 py-1.5">
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  navigateWorkspace('/settings');
                  setShowProfileMenu(false);
                }}
                className="ui-control-copy mx-1 flex min-h-8 w-[calc(100%-8px)] items-center gap-2 rounded-md px-2 py-1 text-left text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
              >
                <Settings2 className="workspace-control-icon h-3.5 w-3.5 text-muted-foreground" />
                Settings
              </button>
              <button type="button" onClick={() => { navigateWorkspace('/firm-intelligence'); setShowProfileMenu(false); }}
                className="ui-control-copy mx-1 flex min-h-8 w-[calc(100%-8px)] items-center gap-2 rounded-md px-2 py-1 text-left text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:outline-none">
                <Bank className="workspace-control-icon h-3.5 w-3.5 text-muted-foreground" />Firm Intelligence
              </button>
              {(user?.roles?.includes('owner') || user?.roles?.includes('admin')) && <button type="button" onClick={() => { navigateWorkspace('/settings/people'); setShowProfileMenu(false); }}
                className="ui-control-copy mx-1 flex min-h-8 w-[calc(100%-8px)] items-center gap-2 rounded-md px-2 py-1 text-left text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:outline-none">
                <ShieldCheck className="workspace-control-icon h-3.5 w-3.5 text-muted-foreground" />Firm access
              </button>}
              <div className="mx-2 my-1 h-px bg-border/70" />
              <button
                type="button"
                onClick={handleSignOut}
                className="ui-control-copy mx-1 flex min-h-8 w-[calc(100%-8px)] items-center gap-2 rounded-md px-2 py-1 text-left text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
              >
                <LogOut className="workspace-control-icon h-3.5 w-3.5 text-muted-foreground" />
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
