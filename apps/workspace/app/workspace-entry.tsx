'use client';

import { useEffect, useState } from 'react';
import { WorkspaceLayout } from '@/components/workspace/WorkspaceLayout';
import type { CyrenzaSessionUser } from '@/lib/auth/session';
import { useAuthStore, useUIStore } from '@/stores';

function WorkspaceFrame() {
  return (
    <div className="min-h-screen bg-background workspace-root h-screen overflow-hidden overscroll-none">
      <WorkspaceLayout />
    </div>
  );
}

export function AuthenticatedWorkspace({
  user,
  startOnHome = false,
}: {
  user: CyrenzaSessionUser;
  startOnHome?: boolean;
}) {
  useState(() => {
    useAuthStore.getState().hydrateAuth0User(user);
    if (startOnHome) {
      useUIStore.getState().setCurrentRoute('session');
    }
    return true;
  });

  useEffect(() => {
    if (!startOnHome) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('signedIn');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }, [startOnHome]);

  return <WorkspaceFrame />;
}

export function DevWorkspace() {
  const { devLogin, isAuthenticated, error } = useAuthStore();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    devLogin().finally(() => setInitialized(true));
  }, [devLogin]);

  if (!initialized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-5 w-5 rounded-full border border-border border-t-foreground animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
        <section className="w-full max-w-sm">
          <h1 className="text-xl tracking-[-0.07em]">Development session unavailable</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Start the backend and seed the configured development user.
          </p>
          {error && <p className="mt-3 text-xs text-red-600">{String(error)}</p>}
          <button
            onClick={() => window.location.reload()}
            className="mt-6 h-10 w-full rounded-md bg-foreground text-background text-sm"
          >
            Retry
          </button>
        </section>
      </main>
    );
  }

  return <WorkspaceFrame />;
}
