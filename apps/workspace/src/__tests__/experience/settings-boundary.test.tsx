import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceHeader } from '@/components/workspace/WorkspaceHeader';
import { FirmIntelligence } from '@/components/workspace/FirmIntelligence';

const mocks = vi.hoisted(() => ({ navigate: vi.fn(), roles: ['user'], workspaceRole: 'viewer', listStandards: vi.fn() }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock('@/lib/workspace-navigation', () => ({ navigateWorkspace: mocks.navigate }));
vi.mock('@/hooks/useChatConversations', () => ({ useFlatConversations: () => ({ conversations: [] }) }));
vi.mock('@/components/workspace/ConversationDeliverablesButton', () => ({ ConversationDeliverablesButton: () => null }));
vi.mock('@/lib/api/cre', () => ({ creApi: { listFirmStandards: mocks.listStandards } }));
vi.mock('@/stores', () => ({
  useAuthStore: (select: (state: unknown) => unknown) => select({ currentWorkspaceId: 'ws', user: { roles: mocks.roles } }),
  useWorkspacesStore: (select: (state: unknown) => unknown) => select({ workspaces: new Map([['ws', { user_role: mocks.workspaceRole }]]) }),
  useUIStore: (select: (state: unknown) => unknown) => select({ navigation: { breadcrumbTrail: [] }, setBreadcrumbTrail: () => {}, triggerBreadcrumbReset: () => {} }),
  useChatStore: (select: (state: unknown) => unknown) => select({ currentConversationId: null, conversations: new Map(), messagesByConversation: new Map(), streaming: { isStreaming: false } }),
}));
beforeEach(() => {
  vi.clearAllMocks(); mocks.roles = ['user']; mocks.workspaceRole = 'viewer';
  mocks.listStandards.mockResolvedValue({ standards: [], total: 0, has_more: false });
});
afterEach(cleanup);

describe('personal settings boundary', () => {
  it('offers only account and connected-source settings', () => {
    render(<WorkspaceHeader activeRoute="settings" />);
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Account', 'Connected sources']);
    fireEvent.click(screen.getByRole('tab', { name: 'Connected sources' }));
    expect(mocks.navigate).toHaveBeenCalledWith('/settings/connectors');
  });
  it.each(['firm-intelligence'] as const)('does not place the existing %s destination in personal settings tabs', (section) => {
    render(<WorkspaceHeader activeRoute="settings" settingsSection={section} />);
    expect(screen.queryByRole('tablist', { name: 'Settings sections' })).not.toBeInTheDocument();
  });
});

describe('firm library governance access', () => {
  it('renders clearly labelled controlled publication and failure UI states without creating a Standard', async () => {
    mocks.listStandards.mockResolvedValueOnce({ standards: [{ policy_version_id: 'fixture-only',
      name: 'CONTROLLED UI FIXTURE — publication layout', description: 'Synthetic publication appearance only.',
      effective_from: null }], total: 1, has_more: false });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const view = render(<QueryClientProvider client={client}><FirmIntelligence family="standards" /></QueryClientProvider>);
    expect(await screen.findByText('CONTROLLED UI FIXTURE — publication layout')).toBeVisible();
    expect(screen.getByText('Synthetic publication appearance only.')).toBeVisible();
    view.unmount();
    client.clear();

    mocks.listStandards.mockRejectedValueOnce(new Error('Controlled fixture storage failure'));
    const failureClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={failureClient}><FirmIntelligence family="standards" /></QueryClientProvider>);
    expect(await screen.findByText('Firm Intelligence unavailable')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
    failureClient.clear();
  });

  it.each([
    { roles: ['user'], workspaceRole: 'viewer', visible: false },
    { roles: ['admin'], workspaceRole: 'viewer', visible: true },
    { roles: ['user'], workspaceRole: 'admin', visible: true },
  ])('preserves the existing review eligibility: $roles / $workspaceRole', async ({ roles, workspaceRole, visible }) => {
    mocks.roles = roles; mocks.workspaceRole = workspaceRole;
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><FirmIntelligence family="standards" /></QueryClientProvider>);
    await screen.findByText('No published Standards');
    const action = screen.queryByRole('button', { name: 'Review proposed Standards' });
    if (visible) {
      expect(action).toBeVisible(); fireEvent.click(action!);
      expect(mocks.navigate).toHaveBeenCalledWith('/settings/firm-intelligence');
    } else expect(action).not.toBeInTheDocument();
  });
});
