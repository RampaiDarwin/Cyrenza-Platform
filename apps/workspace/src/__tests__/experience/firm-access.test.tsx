import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ listUsers: vi.fn(), listInvitations: vi.fn(), createInvitation: vi.fn(), updateUserRole: vi.fn(), updateUserStatus: vi.fn(), transferOwnership: vi.fn() }));
vi.mock('@/lib/api/org', () => ({ orgApi: mocks }));
vi.mock('@/stores', async () => { const { create } = await import('zustand'); return { useAuthStore: create(() => ({ user: { user_id: 'owner', tenant_id: 'firm', roles: ['owner'] }, setUser: vi.fn() })) }; });
import { FirmAccess } from '@/components/workspace/FirmAccess';
import { useAuthStore } from '@/stores';

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ user: { user_id: 'owner', tenant_id: 'firm', roles: ['owner'] } as never });
  mocks.listUsers.mockResolvedValue([{ user_id: 'colleague', email: 'maya@example.test', profile: { first_name: 'Maya' }, role: 'member', status: 'active' }]);
  mocks.listInvitations.mockResolvedValue([]);
  mocks.createInvitation.mockResolvedValue({ status: 'pending' });
});
afterEach(cleanup);
function show() { const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); return render(<QueryClientProvider client={client}><FirmAccess /></QueryClientProvider>); }

it('shows a pending deletion without offering access restoration or role changes', async () => {
  mocks.listUsers.mockResolvedValue([{ user_id: 'departing', email: 'departing@example.test', profile: { first_name: 'Departing colleague' }, role: 'member', status: 'deletion_pending' }]);
  show();
  expect(await screen.findByText('Account deletion requested')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Edit access for Departing colleague' })).not.toBeInTheDocument();
  expect(screen.queryByText('deletion_pending')).not.toBeInTheDocument();
  expect(mocks.updateUserStatus).not.toHaveBeenCalled();
});

it('invites a firm member without a workspace or Deal grant', async () => {
  show();
  await screen.findByText('Maya');
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Invite colleague' }));
  fireEvent.change(screen.getByLabelText('Work email'), { target: { value: 'new@example.test' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send invitation' }));
  await waitFor(() => expect(mocks.createInvitation).toHaveBeenCalledWith({ email: 'new@example.test', role: 'member' }));
  expect(screen.queryByText(/Create.*workspace/i)).not.toBeInTheDocument();
});

it('does not fetch firm administration or show mutation controls to a member', () => {
  useAuthStore.setState({ user: { user_id: 'member', tenant_id: 'firm', roles: ['user'] } as never });
  show();
  expect(screen.getByRole('alert')).toHaveTextContent('Only your firm’s administrators');
  expect(mocks.listUsers).not.toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: 'Send invitation' })).not.toBeInTheDocument();
});

it('requires deliberate confirmation before suspending access', async () => {
  mocks.updateUserStatus.mockResolvedValue({ status: 'suspended' });
  show();
  fireEvent.click(await screen.findByRole('button', { name: 'Edit access for Maya' }));
  fireEvent.click(screen.getByRole('button', { name: 'Suspend access' }));
  expect(mocks.updateUserStatus).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Confirm change' }));
  await waitFor(() => expect(mocks.updateUserStatus).toHaveBeenCalledWith('colleague', 'suspended'));
});

it('retains the confirmation and shows a failed access change for retry', async () => {
  mocks.updateUserStatus.mockRejectedValue(new Error('Access update failed'));
  show();
  fireEvent.click(await screen.findByRole('button', { name: 'Edit access for Maya' }));
  fireEvent.click(screen.getByRole('button', { name: 'Suspend access' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm change' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Access update failed');
  expect(screen.getByRole('dialog')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Confirm change' })).toBeEnabled();
});

it('does not expose ownership or role changes to an administrator', async () => {
  useAuthStore.setState({ user: { user_id: 'admin', tenant_id: 'firm', roles: ['admin'] } as never });
  show();
  fireEvent.click(await screen.findByRole('button', { name: 'Edit access for Maya' }));
  expect(screen.getByRole('button', { name: 'Suspend access' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Make administrator' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Transfer ownership' })).not.toBeInTheDocument();
});
