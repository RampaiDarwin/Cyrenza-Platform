import { fireEvent, render, screen, waitFor, cleanup, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import AccountSettingsSection from '@/components/admin/sections/AccountSettingsSection';
import { useUIStore } from '@/stores';
const mocks = vi.hoisted(() => ({ getMe: vi.fn(), updateMe: vi.fn(), error: vi.fn(), deletion: vi.fn(), refetch: vi.fn() }));
vi.mock('@/lib/api', () => ({ usersApi: mocks }));
vi.mock('@/lib/notify', () => ({ notify: { success: vi.fn(), error: mocks.error } }));
vi.mock('@/hooks/useGDPR', () => ({ useDeletionStatus: mocks.deletion, useRequestDeletion: () => ({}), useCancelDeletion: () => ({}), useExportData: () => ({}) }));
vi.mock('@/stores', async () => {
  const { create } = await import('zustand');
  return { useAuthStore: create(() => ({ user: { user_id: 'user' }, setUser: vi.fn() })), useUIStore: create<{ theme: string; setTheme: (value: string) => void }>((set) => ({ theme: 'system', setTheme: (theme) => set({ theme }) })) };
});
const profile = { user_id: 'user', username: 'Sam', email: 'sam@example.test', profile: { first_name: 'Sam', last_name: 'Case', timezone: 'UTC' }, preferences: { theme: 'system' } };
beforeEach(() => { vi.clearAllMocks(); mocks.getMe.mockResolvedValue(profile); mocks.deletion.mockReturnValue({ data: { status: 'active' } }); useUIStore.setState({ theme: 'system' }); });
afterEach(cleanup);
async function editProfile() {
  fireEvent.click(await screen.findByRole('button', { name: 'Edit profile' }));
  return screen.findByLabelText('First name');
}
async function editPrivacy() {
  fireEvent.click(await screen.findByRole('button', { name: 'Edit privacy and data' }));
  return within(screen.getByRole('dialog'));
}

it('does not require timezone setup or write device preferences on load', async () => {
  render(<AccountSettingsSection />);
  await screen.findByRole('region', { name: 'Account settings' });
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  expect(screen.queryByRole('combobox', { name: 'Timezone' })).not.toBeInTheDocument();
  expect(mocks.updateMe).not.toHaveBeenCalled();
});

it('shows a retryable load error instead of synthetic current profile data', async () => {
  mocks.getMe.mockRejectedValueOnce(new Error('Offline'));
  render(<AccountSettingsSection />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load your profile');
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await editProfile()).toHaveValue('Sam');
});

it('preserves unsaved profile input and reports save failure', async () => {
  mocks.updateMe.mockRejectedValue(new Error('Save failed'));
  render(<AccountSettingsSection />);
  fireEvent.change(await editProfile(), { target: { value: 'Alex' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save Profile' }));
  await waitFor(() => expect(mocks.error).toHaveBeenCalledWith('Save failed'));
  expect(screen.getByLabelText('First name')).toHaveValue('Alex');
  expect(screen.queryByText('Working details')).not.toBeInTheDocument();
});

it('restores the prior theme when the backend rejects a change', async () => {
  mocks.updateMe.mockRejectedValue(new Error('Offline'));
  render(<AccountSettingsSection />);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit appearance' }));
  fireEvent.click(screen.getByRole('button', { name: 'dark' }));
  expect(mocks.updateMe).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await waitFor(() => expect(mocks.error).toHaveBeenCalled());
  expect(useUIStore.getState().theme).toBe('system');
  expect(mocks.updateMe).toHaveBeenCalledWith({ preferences: { theme: 'dark' } });
});

it('saves the professional name without rewriting a legacy username', async () => {
  mocks.updateMe.mockResolvedValue({ ...profile, profile: { ...profile.profile, first_name: 'Alex' } });
  render(<AccountSettingsSection />);
  fireEvent.change(await editProfile(), { target: { value: 'Alex' } });
  expect(screen.queryByLabelText('Username')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Save Profile' }));
  await waitFor(() => expect(mocks.updateMe).toHaveBeenCalledWith({ profile: { first_name: 'Alex', last_name: 'Case' } }));
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Save Profile' })).not.toBeInTheDocument());
  await editProfile();
  expect(screen.getByLabelText('Email')).toHaveAttribute('readonly');
});

it.each(['loading', 'failed'])('does not offer deletion while status is %s', async (state) => {
  mocks.deletion.mockReturnValue({ data: undefined, isError: state === 'failed', refetch: mocks.refetch });
  render(<AccountSettingsSection />);
  await editPrivacy();
  expect(screen.queryByRole('button', { name: 'Delete my account' })).not.toBeInTheDocument();
  if (state === 'failed') {
    expect(screen.getByRole('alert')).toHaveTextContent('Could not check your deletion request');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(mocks.refetch).toHaveBeenCalledOnce();
  } else expect(screen.getByRole('status')).toHaveTextContent('Checking account status');
});

it('does not promise erasure of retained firm records on the waiting-period date', async () => {
  mocks.deletion.mockReturnValue({ data: { status: 'deletion_pending', purge_date: '2026-10-13T00:00:00Z' } });
  render(<AccountSettingsSection />);
  const menu = await editPrivacy();
  expect(menu.getByText(/Required firm records may delay deletion/)).toBeVisible();
  expect(screen.queryByText(/all data will be permanently deleted/)).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Cancel deletion' })).toBeVisible();
});

it('does not offer the firm owner a deletion action the backend rejects', async () => {
  mocks.getMe.mockResolvedValue({ ...profile, role: 'owner' });
  render(<AccountSettingsSection />);
  const menu = await editPrivacy();
  expect(screen.queryByRole('button', { name: 'Delete my account' })).not.toBeInTheDocument();
  expect(menu.getByText(/Firm ownership must be transferred/)).toBeVisible();
});

it('cancels a profile draft without writing and restores the saved name when reopened', async () => {
  render(<AccountSettingsSection />);
  fireEvent.change(await editProfile(), { target: { value: 'Discarded' } });
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(mocks.updateMe).not.toHaveBeenCalled();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(await editProfile()).toHaveValue('Sam');
});

it('cancels a theme draft without changing the workspace or saving a preference', async () => {
  render(<AccountSettingsSection />);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit appearance' }));
  fireEvent.click(screen.getByRole('button', { name: 'dark' }));
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(useUIStore.getState().theme).toBe('system');
  expect(mocks.updateMe).not.toHaveBeenCalled();
});
