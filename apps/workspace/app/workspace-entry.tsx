'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { WorkspaceLayout } from '@/components/workspace/WorkspaceLayout';
import type { CyrenzaSessionUser } from '@/lib/auth/session';
import { workspaceRouteState, type ProductRoute } from '@/lib/product-routes';
import { useAuthStore, useUIStore, useWorkspacesStore } from '@/stores';

function WorkspaceFrame({
  route,
  dealId,
  folderId,
  recordId,
  creatingDeal,
  settingsSection,
}: {
  route: ProductRoute;
  dealId?: string;
  folderId?: string;
  recordId?: string;
  creatingDeal?: boolean;
  settingsSection?: 'connectors' | 'firm-intelligence';
}) {
  return (
    <div className="min-h-screen bg-background workspace-root h-screen overflow-hidden overscroll-none">
      <WorkspaceLayout
        route={route}
        dealId={dealId}
        folderId={folderId}
        recordId={recordId}
        creatingDeal={creatingDeal}
        settingsSection={settingsSection}
      />
    </div>
  );
}

export function AuthenticatedWorkspace({
  user,
  startOnHome = false,
  route = 'session',
  dealId,
  folderId,
  recordId,
  creatingDeal = false,
  settingsSection,
}: {
  user: CyrenzaSessionUser;
  startOnHome?: boolean;
  route?: ProductRoute;
  dealId?: string;
  folderId?: string;
  recordId?: string;
  creatingDeal?: boolean;
  settingsSection?: 'connectors' | 'firm-intelligence';
}) {
  useEffect(() => {
    useAuthStore.getState().hydrateAuth0User(user);
    if (startOnHome) {
      useUIStore.getState().setCurrentRoute('session');
    }
  }, [startOnHome, user]);

  useEffect(() => {
    const preferredWorkspaceId = useAuthStore.getState().currentWorkspaceId;
    void useWorkspacesStore
      .getState()
      .fetchWorkspaces({ preferredWorkspaceId })
      .catch((error) => {
        console.error('[AuthenticatedWorkspace] Workspace initialization failed:', error);
      });
  }, [user.user_id]);

  useEffect(() => {
    if (!startOnHome) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('signedIn');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }, [startOnHome]);

  return (
    <WorkspaceFrame
      route={route}
      dealId={dealId}
      folderId={folderId}
      recordId={recordId}
      creatingDeal={creatingDeal}
      settingsSection={settingsSection}
    />
  );
}

export function PersistentAuthenticatedWorkspace({ user }: { user: CyrenzaSessionUser }) {
  const pathname = usePathname();
  const routeState = workspaceRouteState(pathname);

  return <AuthenticatedWorkspace user={user} {...routeState} />;
}
