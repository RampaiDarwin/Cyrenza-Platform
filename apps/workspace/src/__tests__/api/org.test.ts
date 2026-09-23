import { beforeEach, describe, expect, it, vi } from 'vitest';

const { del, get, patch, post } = vi.hoisted(() => ({
  del: vi.fn(),
  get: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({ del, get, patch, post }));

import { orgApi } from '@/lib/api/org';

describe('firm identity lifecycle API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uses the authoritative invitation contracts without a client-side token', () => {
    orgApi.createInvitation({
      email: 'analyst@example.com',
      role: 'member',
      workspace_assignments: [{ workspace_id: 'workspace-1', role: 'editor' }],
    });
    orgApi.listInvitations('pending');
    orgApi.cancelInvitation('invitation-1');

    expect(post).toHaveBeenCalledWith('/org/invitations', {
      email: 'analyst@example.com',
      role: 'member',
      workspace_assignments: [{ workspace_id: 'workspace-1', role: 'editor' }],
    });
    expect(get).toHaveBeenCalledWith('/org/invitations', { status: 'pending' });
    expect(del).toHaveBeenCalledWith('/org/invitations/invitation-1');
  });

  it('binds role, suspension, deprovisioning, and ownership transfer', () => {
    orgApi.updateUserRole('user-1', 'admin');
    orgApi.updateUserStatus('user-1', 'suspended');
    orgApi.removeUser('user-1');
    orgApi.transferOwnership('user-2');

    expect(patch).toHaveBeenNthCalledWith(
      1,
      '/org/users/user-1/role',
      { role: 'admin' },
    );
    expect(patch).toHaveBeenNthCalledWith(
      2,
      '/org/users/user-1/status',
      { status: 'suspended' },
    );
    expect(del).toHaveBeenCalledWith('/org/users/user-1');
    expect(post).toHaveBeenCalledWith('/org/ownership-transfer', {
      target_user_id: 'user-2',
    });
  });
});
