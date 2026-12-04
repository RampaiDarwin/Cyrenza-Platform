import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { LocalDevSessionError } from '@/lib/auth/localDevSession';
import PersistentWorkspaceLayout from '../../../app/(workspace)/layout';

const mocks = vi.hoisted(() => ({ session: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mocks.refresh }), redirect: vi.fn() }));
vi.mock('@/lib/auth0', () => ({ auth0: { getSession: vi.fn() } }));
vi.mock('@/lib/auth/localDevSession', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/auth/localDevSession')>(),
  localDevSessionEnabled: () => true,
  localDevSessionUser: mocks.session,
}));
vi.mock('../../../app/workspace-entry', () => ({
  PersistentAuthenticatedWorkspace: ({ user }: { user: { email: string } }) => <div>Workspace for {user.email}</div>,
}));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it('renders a retryable offline state, then opens the workspace after a successful retry', async () => {
  mocks.session.mockRejectedValueOnce(new LocalDevSessionError('Start the local backend and try again.'));
  const { rerender } = render(await PersistentWorkspaceLayout({ children: null }));
  expect(screen.getByRole('alert')).toHaveTextContent('Local workspace unavailable');
  fireEvent.click(screen.getByRole('button', { name: 'Retry workspace' }));
  expect(mocks.refresh).toHaveBeenCalledOnce();

  mocks.session.mockResolvedValueOnce({ email: 'dev@cyrenza.com', tenant_id: 'dev-tenant' });
  rerender(await PersistentWorkspaceLayout({ children: null }));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.getByText('Workspace for dev@cyrenza.com')).toBeVisible();
});

it('does not swallow unexpected programming errors', async () => {
  const bug = new Error('Unexpected bug');
  mocks.session.mockRejectedValueOnce(bug);
  await expect(PersistentWorkspaceLayout({ children: null })).rejects.toBe(bug);
});
