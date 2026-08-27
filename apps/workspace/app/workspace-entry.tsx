'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { WorkspaceLayout } from '@/components/workspace/WorkspaceLayout';
import type { CyrenzaSessionUser } from '@/lib/auth/session';
import { ExperienceRouteProvider } from '@/lib/experience/route-context';
import {
  workspaceRouteState,
  type DealDestination,
  type FirmIntelligenceFamilyRoute,
  type FirmIntelligenceRecordKind,
  type ProductRoute,
  type WorkspaceRouteState,
} from '@/lib/product-routes';
import { useAuthStore, useUIStore, useWorkspacesStore } from '@/stores';

function WorkspaceFrame({
  routeState,
}: {
  routeState: WorkspaceRouteState;
}) {
  const {
    route,
    dealId,
    dealDestination,
    professionalWorkId,
    decisionPackageId,
    folderId,
    recordId,
    firmIntelligenceFamily,
    firmIntelligenceRecordKind,
    creatingDeal,
    settingsSection,
  } = routeState;
  return (
    <ExperienceRouteProvider value={routeState}>
      <div className="min-h-screen bg-background workspace-root h-screen overflow-hidden overscroll-none">
        <WorkspaceLayout
          route={route}
          dealId={dealId}
          dealDestination={dealDestination}
          professionalWorkId={professionalWorkId}
          decisionPackageId={decisionPackageId}
          folderId={folderId}
          recordId={recordId}
          firmIntelligenceFamily={firmIntelligenceFamily}
          firmIntelligenceRecordKind={firmIntelligenceRecordKind}
          creatingDeal={creatingDeal}
          settingsSection={settingsSection}
        />
      </div>
    </ExperienceRouteProvider>
  );
}

export function AuthenticatedWorkspace({
  user,
  startOnHome = false,
  route = 'session',
  dealId,
  dealDestination,
  professionalWorkId,
  decisionPackageId,
  folderId,
  recordId,
  firmIntelligenceFamily,
  firmIntelligenceRecordKind,
  creatingDeal = false,
  settingsSection,
}: {
  user: CyrenzaSessionUser;
  startOnHome?: boolean;
  route?: ProductRoute;
  dealId?: string;
  dealDestination?: DealDestination;
  professionalWorkId?: string;
  decisionPackageId?: string;
  folderId?: string;
  recordId?: string;
  firmIntelligenceFamily?: FirmIntelligenceFamilyRoute;
  firmIntelligenceRecordKind?: FirmIntelligenceRecordKind;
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
      routeState={{
        route,
        dealId,
        dealDestination,
        professionalWorkId,
        decisionPackageId,
        folderId,
        recordId,
        firmIntelligenceFamily,
        firmIntelligenceRecordKind,
        creatingDeal,
        settingsSection,
      }}
    />
  );
}

export function PersistentAuthenticatedWorkspace({ user }: { user: CyrenzaSessionUser }) {
  const pathname = usePathname();
  const routeState = workspaceRouteState(pathname);

  return <AuthenticatedWorkspace user={user} {...routeState} />;
}
