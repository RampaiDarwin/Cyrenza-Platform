'use client';

import { useEffect, useState } from 'react';
import { useAuthStore, useConnectionsStore, useWorkspacesStore } from '@/stores';
import AccountSettingsSection from '@/components/admin/sections/AccountSettingsSection';
import { FirmAccess } from '@/components/workspace/FirmAccess';
import { StandardsGovernance } from '@/components/workspace/StandardsGovernance';
import { Connections } from '@/components/workspace/Connections';

/** Explicit development-only role story; requests are intercepted by browser tests. */
export function ControlledSettingsFixture({ role, section }: { role: string; section: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const workspace = 'controlled-settings-account';
    useConnectionsStore.getState().reset();
    useWorkspacesStore.setState({ workspaces: new Map(), currentWorkspaceId: workspace });
    useAuthStore.setState({ currentWorkspaceId: workspace, currentTenantId: 'controlled-settings-firm', user: {
      user_id: 'controlled-actor', tenant_id: 'controlled-settings-firm', email: 'fixture@example.test', name: 'Controlled Professional',
      roles: [role], scopes: [], workspaces: [workspace], created_at: '2026-10-14T00:00:00Z', preferences: {
        theme: 'system', notification_settings: { email_enabled: false, push_enabled: false, agent_mentions: false },
        ui_settings: { sidebar_collapsed: false, chat_panel_width: 440 },
      },
    } });
    setReady(true);
  }, [role]);
  return <main className="min-h-screen bg-background p-6 text-foreground">
    <p className="mb-6 text-sm text-muted-foreground">Controlled settings fixture · {role} · {section}. Synthetic identity and intercepted responses.</p>
    {ready && (section === 'account' ? <AccountSettingsSection /> : section === 'standards' ? <StandardsGovernance />
      : section === 'connections' ? <Connections /> : <FirmAccess />)}
  </main>;
}
