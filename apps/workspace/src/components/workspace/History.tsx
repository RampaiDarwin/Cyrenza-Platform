/**
 * History — Sessions History page.
 *
 * Lists every conversation in the workspace, grouped by recency
 * (Today / Yesterday / Last 7 days / Last 30 days / Older). Page chrome
 * (description, search input, count row, empty-state card) follows the
 * Workflows / Briefs convention so the visual grammar is shared.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MoreHorizontal,
  Edit2,
  Trash2,
  Share2,
  ArrowRightLeft,
  MessageCirclePlus,
  X,
  Loader2,
  History as HistoryIcon,
} from 'lucide-react';
import { useFlatConversations } from '@/hooks/useChatConversations';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import { ErrorState } from '@/components/ui/feedback/error-state';
import { useChatStore, useUIStore, useWorkspacesStore } from '@/stores';
import { resolveConversationTitle, resolveTitleForEditing } from '@/lib/conversation/title';
import { formatRelativeTime } from '@/utils';
import { cn } from '@/lib/utils';

// =============================================================================
// GROUPING — bucket by recency
// =============================================================================

type Bucket = 'today' | 'yesterday' | 'week' | 'month' | 'older';

const BUCKET_LABEL: Record<Bucket, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  week: 'Last 7 days',
  month: 'Last 30 days',
  older: 'Older',
};

const BUCKET_ORDER: Bucket[] = ['today', 'yesterday', 'week', 'month', 'older'];

function bucketFor(updatedAt: string): Bucket {
  const ts = new Date(updatedAt).getTime();
  if (Number.isNaN(ts)) return 'older';
  const now = Date.now();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startOfYesterday = startOfToday.getTime() - 24 * 60 * 60 * 1000;
  if (ts >= startOfToday.getTime()) return 'today';
  if (ts >= startOfYesterday) return 'yesterday';
  if (now - ts < 7 * 24 * 60 * 60 * 1000) return 'week';
  if (now - ts < 30 * 24 * 60 * 60 * 1000) return 'month';
  return 'older';
}

// =============================================================================
// HISTORY PAGE
// =============================================================================

export function History() {
  const {
    conversations: rqConversations,
    isLoading,
    isError,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
  } = useFlatConversations();

  const zustandConversations = useChatStore((s) => s.conversations);
  const conversations = useMemo(() => {
    const serverConvs = rqConversations.map((c) => {
      const z = zustandConversations.get(c.id);
      return {
        id: c.id,
        title: z?.title || c.title,
        agent_id: c.agent_id,
        created_at: c.created_at,
        updated_at: z?.updated_at || c.updated_at,
        is_pinned: z?.is_pinned || false,
        last_message: c.last_message,
      };
    });
    const serverIds = new Set(serverConvs.map((c) => c.id));
    const localOnly = Array.from(zustandConversations.values())
      .filter((c) => c.id && !serverIds.has(c.id))
      .map((c) => ({
        id: c.id,
        title: c.title,
        agent_id: c.agent_id,
        created_at: c.created_at,
        updated_at: c.updated_at,
        is_pinned: c.is_pinned,
        last_message: c.metadata?.last_message_preview,
      }));
    return [...localOnly, ...serverConvs];
  }, [rqConversations, zustandConversations]);

  const streamingConversationId = useChatStore((s) =>
    s.streaming.isStreaming ? s.currentConversationId : null,
  );

  const selectConversation = useChatStore((s) => s.selectConversation);
  const deleteConversation = useChatStore((s) => s.deleteConversation);
  const updateConversationTitle = useChatStore((s) => s.updateConversationTitle);
  const createConversation = useChatStore((s) => s.createConversation);
  const setCurrentRoute = useUIStore((s) => s.setCurrentRoute);
  const currentWorkspaceId = useWorkspacesStore((s) => s.currentWorkspaceId);
  const allWorkspaces = useWorkspacesStore((s) => s.workspaces);
  const workspacesList = useMemo(
    () => Array.from(allWorkspaces.values()),
    [allWorkspaces],
  );

  // ===== Local state =====

  const [searchQuery, setSearchQuery] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [movePickerId, setMovePickerId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Close menu on outside click — same pattern Vault uses for its folder
  // 3-dot dropdown.
  useEffect(() => {
    if (!activeMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeMenu]);

  // ===== Filtered + grouped =====

  const grouped = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const match = (c: typeof conversations[number]) => {
      if (!q) return true;
      const title = resolveConversationTitle({
        title: c.title,
        lastMessage: c.last_message,
        isStreamingWithoutTitle: c.id === streamingConversationId,
      }).toLowerCase();
      return title.includes(q);
    };

    const buckets: Record<Bucket, typeof conversations> = {
      today: [],
      yesterday: [],
      week: [],
      month: [],
      older: [],
    };
    for (const c of conversations) {
      if (!match(c)) continue;
      buckets[bucketFor(c.updated_at)].push(c);
    }
    return buckets;
  }, [conversations, searchQuery, streamingConversationId]);

  const totalCount = useMemo(
    () =>
      grouped.today.length +
      grouped.yesterday.length +
      grouped.week.length +
      grouped.month.length +
      grouped.older.length,
    [grouped],
  );

  // ===== Handlers =====

  const handleOpen = useCallback(
    (id: string) => {
      selectConversation(id);
      setCurrentRoute('session');
    },
    [selectConversation, setCurrentRoute],
  );

  const handleStartNew = useCallback(() => {
    createConversation();
    setCurrentRoute('session');
  }, [createConversation, setCurrentRoute]);

  const handleSubmitRename = useCallback(
    (id: string, currentTitle: string) => {
      const trimmed = renameValue.trim();
      if (trimmed && trimmed !== currentTitle) {
        updateConversationTitle(id, trimmed);
      }
      setRenamingId(null);
      setRenameValue('');
    },
    [renameValue, updateConversationTitle],
  );

  // Infinite scroll — IntersectionObserver on a sentinel.
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const sentinelCallback = useCallback(
    (node: HTMLDivElement | null) => {
      sentinelRef.current = node;
      if (!node || !hasNextPage || isFetchingNextPage) return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) fetchNextPage();
        },
        { rootMargin: '200px' },
      );
      observer.observe(node);
      return () => observer.disconnect();
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage],
  );

  // ===== Render =====

  return (
    <div className="h-full overflow-y-auto overscroll-none transition-colors duration-200 bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Description — matches Workflows / Briefs */}
        <p className="text-sm font-normal tracking-[-0.07em] mb-6 text-muted-foreground">
          Every session you've started in this workspace. Search by title, jump back in, or clean up.
        </p>

        {/* Search + status row — pattern lifted from Workflows.tsx so the
            input chrome (bg-muted, no border, inset magnifying glass) is
            identical across pages. */}
        <div className="flex items-center justify-between mb-6">
          <div className="relative w-full md:w-[calc(33.333%-2px)]">
            <input
              type="text"
              placeholder="Find sessions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-[-0.07em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder:text-muted-foreground"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3">
              <svg
                className="w-4 h-4 text-muted-foreground"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </div>
          </div>

          <button
            onClick={handleStartNew}
            className="px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90 inline-flex items-center gap-1.5"
          >
            <MessageCirclePlus className="w-3.5 h-3.5" />
            New Session
          </button>
        </div>

        {/* Count row — same shape as Workflows' count + filters row. */}
        <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
          <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
            {isLoading && conversations.length === 0
              ? 'Loading…'
              : `${totalCount} session${totalCount !== 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Content — empty state mirrors Workflows' card-empty pattern;
            populated state shows grouped sections of rows. */}
        <div className="max-w-7xl">
          {isError && conversations.length === 0 ? (
            <ErrorState
              label="Sessions unavailable"
              title="Your history couldn't be loaded."
              message="This is a connection problem, not a data problem — your sessions are safe. Retry in a moment, or refresh the page."
              detail={String((error as Error)?.message ?? error ?? '')}
              onRetry={() => { void refetch(); }}
            />
          ) : isLoading && conversations.length === 0 ? (
            <div className="space-y-8" aria-busy="true" aria-label="Loading sessions">
              {[5, 4].map((rowCount, s) => (
                <div key={s} className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <ul className="space-y-px">
                    {Array.from({ length: rowCount }).map((_, i) => (
                      <li key={i} className="h-12 flex items-center gap-3 px-3">
                        <Skeleton className="h-4 flex-1 max-w-[18rem]" />
                        <Skeleton className="h-3 w-14 shrink-0" />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : totalCount === 0 ? (
            <div className="text-center py-20 border bg-card border-border">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                <HistoryIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                {searchQuery ? 'No sessions found' : 'No sessions yet'}
              </h3>
              <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
                {searchQuery ? (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="underline hover:text-foreground transition-colors"
                  >
                    Clear search
                  </button>
                ) : (
                  'Start a session to begin building your firm’s knowledge — every conversation lands here.'
                )}
              </p>
              {!searchQuery && (
                <button
                  onClick={handleStartNew}
                  className="px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90 inline-flex items-center gap-1.5"
                >
                  <MessageCirclePlus className="w-3.5 h-3.5" />
                  Start a session
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {BUCKET_ORDER.map((bucket) => {
                const items = grouped[bucket];
                if (items.length === 0) return null;
                return (
                  <section key={bucket}>
                    {/* Bucket label sits flush at x=0 of the content area
                        so it lines up with the count row above ("N sessions")
                        and the description, plus with each row's title
                        below. Same secondary typography ramp used for
                        count rows / column headers across Workflows,
                        Briefs, Vault — no uppercase, no wide tracking. */}
                    <h2 className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-2">
                      {BUCKET_LABEL[bucket]}
                    </h2>
                    <ul className="space-y-px">
                      {items.map((conv) => {
                        const title = resolveConversationTitle({
                          title: conv.title,
                          lastMessage: conv.last_message,
                          isStreamingWithoutTitle: conv.id === streamingConversationId,
                        });
                        const isRenaming = renamingId === conv.id;
                        const isMenuOpen = activeMenu === conv.id;
                        return (
                          <li
                            key={conv.id}
                            // No px-3 on the row so the title sits flush at
                            // x=0 — aligned with the bucket label above and
                            // the count row at the page top. Hover bg
                            // (`-mx-2 px-2`) extends slightly past the
                            // content for breathing room without adding a
                            // visible left inset to the title text itself.
                            className="group relative flex items-center gap-3 -mx-2 px-2 h-12 rounded-md hover:bg-foreground/5 transition-colors"
                          >
                            {isRenaming ? (
                              <input
                                type="text"
                                autoFocus
                                value={renameValue}
                                onChange={(e) => setRenameValue(e.target.value)}
                                onBlur={() => handleSubmitRename(conv.id, title)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleSubmitRename(conv.id, title);
                                  } else if (e.key === 'Escape') {
                                    setRenamingId(null);
                                    setRenameValue('');
                                  }
                                }}
                                className="flex-1 bg-transparent border-0 outline-none text-sm font-normal tracking-[-0.07em] text-foreground"
                              />
                            ) : (
                              <button
                                onClick={() => handleOpen(conv.id)}
                                className="flex-1 min-w-0 flex items-center gap-2 text-left"
                              >
                                <span className="text-sm font-normal tracking-[-0.07em] text-foreground truncate">
                                  {title}
                                </span>
                                <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground flex-shrink-0">
                                  {formatRelativeTime(conv.updated_at)}
                                </span>
                              </button>
                            )}

                            {/* 3-dot menu — pixel-matches the Vault folder
                                grid dropdown (Vault.tsx). Same container
                                shape (w-32, py-1, rounded-lg, shadow-lg,
                                border, bg-popover), same item styling
                                (mx-1.5 px-2 py-1, text-xs, gap-2.5,
                                rounded-lg, hover:bg-accent), same icon
                                size (w-3 h-3), same red-500 destructive
                                action. */}
                            {!isRenaming && (
                              <div
                                className="relative flex-shrink-0"
                                ref={isMenuOpen ? menuRef : null}
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenu(isMenuOpen ? null : conv.id);
                                  }}
                                  className={cn(
                                    'p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent',
                                    isMenuOpen && 'opacity-100',
                                  )}
                                >
                                  <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                                </button>
                                {isMenuOpen && (
                                  <div
                                    className="absolute right-0 top-full mt-1 w-32 py-1 rounded-lg shadow-lg border z-50 overflow-hidden bg-popover border-border"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setRenamingId(conv.id);
                                        setRenameValue(
                                          resolveTitleForEditing({
                                            title: conv.title,
                                            lastMessage: conv.last_message,
                                          }),
                                        );
                                        setActiveMenu(null);
                                      }}
                                      className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 rounded-lg transition-all hover:bg-accent text-foreground"
                                    >
                                      <Edit2 className="w-3 h-3" />
                                      Rename
                                    </button>
                                    {workspacesList.length > 1 && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setMovePickerId(conv.id);
                                          setActiveMenu(null);
                                        }}
                                        className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 rounded-lg transition-all hover:bg-accent text-foreground"
                                      >
                                        <ArrowRightLeft className="w-3 h-3" />
                                        Move to…
                                      </button>
                                    )}
                                    {workspacesList.length > 1 && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setMovePickerId(conv.id);
                                          setActiveMenu(null);
                                        }}
                                        className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 rounded-lg transition-all hover:bg-accent text-foreground"
                                      >
                                        <Share2 className="w-3 h-3" />
                                        Share to…
                                      </button>
                                    )}
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        void deleteConversation(conv.id);
                                        setActiveMenu(null);
                                      }}
                                      className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 rounded-lg transition-all text-red-500 hover:bg-accent"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            {movePickerId === conv.id && (
                              <div
                                className="absolute right-3 top-full z-40 mt-1 w-56 py-1 bg-popover border border-border rounded-md shadow-lg"
                                onMouseLeave={() => setMovePickerId(null)}
                              >
                                <p className="px-3 py-1 text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground">
                                  Move to
                                </p>
                                {workspacesList
                                  .filter((w) => w.workspace_id !== currentWorkspaceId)
                                  .map((w) => (
                                    <button
                                      key={w.workspace_id}
                                      onClick={async (e) => {
                                        e.stopPropagation();
                                        try {
                                          const { chatApi } = await import('@/lib/api/chat');
                                          await chatApi.moveConversation(conv.id, w.workspace_id);
                                          void deleteConversation(conv.id);
                                        } catch {
                                          /* silent */
                                        }
                                        setMovePickerId(null);
                                      }}
                                      className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors text-left"
                                    >
                                      <span className="truncate">{w.name}</span>
                                      {w.is_personal && (
                                        <span className="text-[10px] text-muted-foreground/60">(P)</span>
                                      )}
                                    </button>
                                  ))}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setMovePickerId(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors text-left border-t border-border/60 mt-1"
                                >
                                  <X className="w-3 h-3" />
                                  Cancel
                                </button>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}

              {/* Infinite scroll sentinel */}
              <div ref={sentinelCallback} className="h-4" />
              {isFetchingNextPage && (
                <div className="flex items-center justify-center py-4 text-muted-foreground">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
