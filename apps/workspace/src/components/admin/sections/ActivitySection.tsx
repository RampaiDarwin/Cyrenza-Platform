'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Loader2,
  History,
  Lock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { orgApi } from '@/lib/api/org';
import type { ActivityLogEntry } from '@/lib/api/org';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function timeAgo(dateString: string): string {
  const now = Date.now();
  const then = new Date(dateString).getTime();
  const diffMs = now - then;
  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);
  const months = Math.floor(days / 30);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return `${months} month${months === 1 ? '' : 's'} ago`;
}

function getInitials(email: string): string {
  const name = email.split('@')[0] ?? '';
  const parts = name.split(/[._-]/);
  if (parts.length >= 2) {
    return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function describeAction(entry: ActivityLogEntry): string {
  const actor = entry.actor_email?.split('@')[0] ?? 'Someone';
  const details = entry.details ?? {};

  switch (entry.action) {
    case 'user.invited':
      return `${actor} invited ${entry.resource_id} as ${(details.role as string) ?? 'member'}`;
    case 'user.bulk_invited':
      return `${actor} bulk invited ${(details.count as number) ?? '?'} users`;
    case 'role.changed':
      return `${actor} changed ${entry.resource_id}'s role to ${(details.new_role as string) ?? 'unknown'}`;
    case 'user.removed':
      return `${actor} removed ${entry.resource_id}`;
    case 'invitation.cancelled':
      return `${actor} cancelled invitation for ${entry.resource_id}`;
    case 'settings.updated':
      return `${actor} updated organization settings`;
    case 'industry.added':
      return `${actor} enabled ${(details.industry as string) ?? ''} vertical`;
    case 'industry.removed':
      return `${actor} disabled ${(details.industry as string) ?? ''} vertical`;
    default:
      return `${actor} performed ${entry.action}`;
  }
}

// ---------------------------------------------------------------------------
// Filter options
// ---------------------------------------------------------------------------

const ACTION_FILTERS: { value: string; label: string }[] = [
  { value: '', label: 'All Actions' },
  { value: 'user.invited', label: 'User Invited' },
  { value: 'user.bulk_invited', label: 'Bulk Invited' },
  { value: 'user.removed', label: 'User Removed' },
  { value: 'role.changed', label: 'Role Changed' },
  { value: 'invitation.cancelled', label: 'Invitation Cancelled' },
  { value: 'settings.updated', label: 'Settings Updated' },
  { value: 'industry.added', label: 'Industry Added' },
  { value: 'industry.removed', label: 'Industry Removed' },
];

const PAGE_SIZE = 30;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ActivitySection() {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState('');
  const [hasMore, setHasMore] = useState(true);

  // Filter dropdown
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // Data fetching
  // ---------------------------------------------------------------------------

  const fetchEntries = useCallback(
    async (pageNum: number, append: boolean) => {
      if (pageNum === 1) setIsLoading(true);
      else setIsLoadingMore(true);

      try {
        const result = await orgApi.getActivityLog({
          action: actionFilter || undefined,
          page: pageNum,
          page_size: PAGE_SIZE,
        });
        const data = Array.isArray(result) ? result : [];
        setHasMore(data.length >= PAGE_SIZE);
        setEntries((prev) => (append ? [...prev, ...data] : data));
      } catch {
        setToast('Failed to load activity');
        setTimeout(() => setToast(null), 3000);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [actionFilter],
  );

  // Reset and fetch on filter change
  useEffect(() => {
    setPage(1);
    fetchEntries(1, false);
  }, [fetchEntries]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchEntries(nextPage, true);
  };

  const selectedFilterLabel =
    ACTION_FILTERS.find((f) => f.value === actionFilter)?.label ?? 'All Actions';

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-1">
      {/* ------------------------------------------------------------------ */}
      {/* Header + Filters */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">Activity Log</h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {entries.length} entr{entries.length === 1 ? 'y' : 'ies'}
          </p>
        </div>

        {/* Filter dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowFilterDropdown((v) => !v)}
            className="flex items-center gap-2 px-0 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground border-b border-border"
          >
            {selectedFilterLabel}
            <ChevronDown className="w-3 h-3" />
          </button>

          {showFilterDropdown && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowFilterDropdown(false)}
              />
              <div className="dropdown-reveal absolute right-0 top-full mt-1 z-50 w-52 bg-card border border-border rounded-md shadow-lg py-1 max-h-64 overflow-y-auto">
                {ACTION_FILTERS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setActionFilter(opt.value);
                      setShowFilterDropdown(false);
                    }}
                    className={cn(
                      'w-full text-left px-3 py-2 text-xs font-normal tracking-[-0.025em] hover:bg-muted',
                      actionFilter === opt.value
                        ? 'text-foreground'
                        : 'text-muted-foreground',
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Timeline */}
      {/* ------------------------------------------------------------------ */}
      <div className="p-6 border bg-card border-border">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2">
            <History className="w-5 h-5 text-muted-foreground" />
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              No activity found
            </p>
          </div>
        ) : (
          <div>
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-3 py-3 border-b border-border/50 last:border-0"
              >
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs font-normal tracking-[-0.025em] text-foreground">
                    {getInitials(entry.actor_email)}
                  </span>
                </div>

                {/* Description */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-normal tracking-[-0.025em] text-foreground flex items-center gap-1.5">
                    {describeAction(entry)}
                    {entry.immutable && (
                      <Lock
                        className="w-3 h-3 text-muted-foreground flex-shrink-0"
                        aria-label="Immutable audit record"
                      />
                    )}
                  </p>
                </div>

                {/* Time */}
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground whitespace-nowrap shrink-0">
                  {timeAgo(entry.created_at)}
                </span>
              </div>
            ))}

            {/* Load More */}
            {hasMore && (
              <div className="pt-4 flex justify-center">
                <button
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className={cn(
                    'px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground border border-border rounded-md inline-flex items-center gap-1.5',
                    isLoadingMore && 'opacity-50 cursor-not-allowed',
                  )}
                >
                  {isLoadingMore && <Loader2 className="w-3 h-3 animate-spin" />}
                  Load more
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Toast */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background rounded-md shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
