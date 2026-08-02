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
