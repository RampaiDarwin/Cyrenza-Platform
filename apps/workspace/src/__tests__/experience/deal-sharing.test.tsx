import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DealSharing } from '@/components/workspace/DealSharing';
import type { DealSharing as SharingState } from '@/lib/api/deal-sharing';

const mocks = vi.hoisted(() => ({ get: vi.fn(), share: vi.fn(), revoke: vi.fn() }));
vi.mock('@/lib/api/deal-sharing', () => ({ dealSharingApi: mocks }));
vi.mock('@/stores', () => ({ useAuthStore: (select: (state: unknown) => unknown) => select({ user: { user_id: 'owner', tenant_id: 'firm' } }) }));

let state: SharingState;
beforeEach(() => {
  vi.resetAllMocks();
  state = {
    shares: [], colleagues: [{ user_id: 'colleague', name: 'Casey', email: 'casey@example.test' }], more_colleagues: false,
    files: [{ file_id: 'proposal', name: 'Proposal.pdf', version: 1, basis: 'a'.repeat(64) }],
  };
  mocks.get.mockImplementation(async () => state);
  mocks.share.mockResolvedValue({}); mocks.revoke.mockResolvedValue(undefined);
});
afterEach(cleanup);

async function openSharing() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: 1 } } });
  render(<QueryClientProvider client={client}><DealSharing dealId="deal" name="Northbank" /></QueryClientProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Share Deal' }));
  await screen.findByRole('button', { name: /Casey.*casey@example.test/ });
  return client;
}
async function selectColleague() {
  fireEvent.click(await screen.findByRole('button', { name: /Casey.*casey@example.test/ }));
}

describe('explicit Deal sharing', () => {
  it('does not grant access until the owner confirms the colleague and files', async () => {
    await openSharing(); await selectColleague();
    const file = screen.getByRole('checkbox', { name: /Proposal.pdf/ });
    expect(file).not.toBeChecked(); expect(mocks.share).not.toHaveBeenCalled();
    expect(screen.getByText(/conversations and other files stay private/)).toBeVisible();
    fireEvent.click(file);
    fireEvent.click(screen.getByRole('button', { name: 'Share Deal and selected files' }));
    await screen.findByText('Deal shared. Conversations remain private.');
    expect(mocks.share).toHaveBeenCalledWith('deal', { user_id: 'colleague', expected_version: 0, files: [{ file_id: 'proposal', basis: 'a'.repeat(64) }] });
  });

  it('does not silently replace the reviewed file basis during background refresh', async () => {
    const client = await openSharing(); await selectColleague();
    fireEvent.click(screen.getByRole('checkbox', { name: /Proposal.pdf/ }));
    state = { ...state, files: [{ ...state.files[0], version: 2, basis: 'b'.repeat(64) }] };
    await client.invalidateQueries({ queryKey: ['deal-sharing'] });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Share Deal and selected files' })).toBeEnabled());
    expect(screen.getByText('Version 1')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Share Deal and selected files' }));
    await waitFor(() => expect(mocks.share).toHaveBeenCalledWith('deal', expect.objectContaining({ files: [{ file_id: 'proposal', basis: 'a'.repeat(64) }] })));
  });

  it('preserves the version of a revoked grant without preselecting its files', async () => {
    state.shares = [{ user_id: 'colleague', name: 'Casey', version: 2, file_ids: ['proposal'], active: false, updated_at: '2026-09-14T12:00:00Z' }];
    await openSharing(); await selectColleague();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Share Deal and selected files' }));
    await waitFor(() => expect(mocks.share).toHaveBeenCalledWith('deal', { user_id: 'colleague', files: [], expected_version: 2 }));
  });

  it('keeps a failed confirmation visible and offers a fresh review', async () => {
    mocks.share.mockRejectedValue(new Error('A selected file changed. Reload and review the files before sharing'));
    await openSharing(); await selectColleague();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Share Deal and selected files' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('A selected file changed');
    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(screen.queryByText('Deal shared. Conversations remain private.')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Refresh sharing' }));
    await screen.findByRole('button', { name: /Casey.*casey@example.test/ });
    expect(mocks.share).toHaveBeenCalledTimes(1);
  });

  it('removes a grant without changing private-workspace membership', async () => {
    state.shares = [{ user_id: 'colleague', name: 'Casey', version: 1, file_ids: ['proposal'], active: true, updated_at: '2026-09-14T12:00:00Z' }];
    await openSharing();
    fireEvent.click(screen.getByRole('button', { name: 'Remove access for Casey' }));
    await screen.findByText('Access removed.');
    expect(mocks.revoke).toHaveBeenCalledWith('deal', 'colleague');
    expect(mocks.share).not.toHaveBeenCalled();
  });
});
