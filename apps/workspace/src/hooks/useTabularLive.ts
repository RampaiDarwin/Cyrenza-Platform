import { useEffect, useState } from 'react';
import { isCancelledError, useQueryClient } from '@tanstack/react-query';
import { tabularApi } from '@/lib/api/tabular';
import { ApiError } from '@/lib/api/errors';
import { experienceKeys } from '@/lib/experience/query-keys';
import type { StreamErrorEvent } from '@/lib/streaming/types';

/** Live invalidations update the existing queries, not a second table store. */
export function useTabularLive(workspaceId: string, tabularId: string, enabled: boolean) {
  const queryClient = useQueryClient();
  const [attempt, setAttempt] = useState(0);
  const identity = `${workspaceId}:${tabularId}:${attempt}`;
  const [failure, setFailure] = useState<{ identity: string; error: StreamErrorEvent } | null>(null);

  useEffect(() => {
    if (!enabled || !workspaceId || !tabularId) return;
    const queryKey = experienceKeys.tabular.table(workspaceId, tabularId);
    let disposed = false;
    let blocked = false;
    let refreshing = false;
    let dirty = false;
    let retries = 0;
    let connection: { abort: () => void } | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    function fail(error: StreamErrorEvent) {
      if (disposed || blocked || retryTimer) return;
      connection?.abort();
      connection = undefined;
      dirty = false;
      setFailure({ identity, error });
      if (!error.recoverable) {
        blocked = true;
        // Cancel first so an old in-flight response cannot restore revoked data.
        void queryClient.cancelQueries({ queryKey }).then(() => {
          if (!disposed) queryClient.removeQueries({ queryKey });
        });
      } else if (retries < 5) {
        const delay = Math.max(Math.min(1000 * 2 ** retries++, 15_000), Math.min(error.retry_after_ms || 0, 60_000));
        retryTimer = setTimeout(() => {
          retryTimer = undefined;
          if (!disposed) connect();
        }, delay);
      }
    }

    async function refresh() {
      dirty = true;
      if (refreshing || disposed || blocked) return;
      refreshing = true;
      try {
        while (dirty && !disposed && !blocked) {
          dirty = false;
          // If a read started BEFORE this event, let it finish, then read again.
          // No concurrent refetches and no event can be lost behind that read.
          const alreadyFetching = queryClient.getQueryCache().findAll({ queryKey, type: 'active' })
            .some((query) => query.state.fetchStatus === 'fetching');
          await queryClient.invalidateQueries({ queryKey, refetchType: 'none' });
          await queryClient.refetchQueries({ queryKey, type: 'active' }, { cancelRefetch: false, throwOnError: true });
          if (alreadyFetching) dirty = true;
        }
        if (!disposed && !blocked && !retryTimer && connection) {
          retries = 0;
          setFailure(null);
        }
      } catch (error) {
        if (!disposed && !blocked && !isCancelledError(error)) {
          const denied = error instanceof ApiError && [401, 403, 404, 410].includes(error.status || 0);
          fail({ error_code: denied ? 'ACCESS_REVOKED' : 'TABULAR_REFRESH_FAILED',
            error_message: denied ? 'Access to this table is no longer available.' : 'The current table could not be retrieved.',
            recoverable: !denied, partial_content: false });
        }
      } finally {
        refreshing = false;
      }
    }

    function connect() {
      if (disposed || blocked) return;
      connection = tabularApi.subscribe(tabularId, {
        onChange: () => { void refresh(); },
        onError: fail,
      });
    }
    function online() {
      if (disposed || blocked || connection) return;
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = undefined;
      retries = 0;
      connect();
    }
    function offline() {
      fail({
        error_code: 'NETWORK_OFFLINE',
        error_message: 'The browser is offline. Showing the last retrieved table until the connection returns.',
        recoverable: true,
        partial_content: false,
      });
    }
    function restored(event: PageTransitionEvent) {
      if (!event.persisted || disposed || blocked) return;
      // A browser-preserved page returns without remounting this effect.
      // Reconnect the read-only subscription and receive its current resync.
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = undefined;
      connection?.abort();
      connection = undefined;
      retries = 0;
      connect();
    }
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    window.addEventListener('pageshow', restored);
    if (navigator.onLine) connect();
    else offline();
    return () => {
      disposed = true;
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
      window.removeEventListener('pageshow', restored);
      if (retryTimer) clearTimeout(retryTimer);
      connection?.abort();
    };
  }, [enabled, identity, queryClient, tabularId, workspaceId]);

  return {
    error: enabled && failure?.identity === identity ? failure.error : null,
    retry: () => setAttempt((value) => value + 1),
  };
}
