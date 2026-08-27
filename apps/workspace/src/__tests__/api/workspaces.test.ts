import { beforeEach, describe, expect, it, vi } from 'vitest';

const { del, get, patch, post } = vi.hoisted(() => ({
  del: vi.fn(),
  get: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({ del, get, patch, post }));

import { workspacesApi } from '@/lib/api/workspaces';

describe('workspace lifecycle API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('can include archived workspaces without changing the default list', async () => {
    get.mockResolvedValue([]);

    await workspacesApi.list();
    await workspacesApi.list({ includeArchived: true });

    expect(get).toHaveBeenNthCalledWith(1, '/workspaces', {
      include_archived: undefined,
    });
    expect(get).toHaveBeenNthCalledWith(2, '/workspaces', {
      include_archived: true,
    });
  });

  it('binds shared workspace and membership lifecycle mutations', async () => {
    workspacesApi.update('workspace-1', { name: 'Capital Markets' });
    workspacesApi.archive('workspace-1');
    workspacesApi.restore('workspace-1');
    workspacesApi.transferOwnership('workspace-1', { user_id: 'user-2' });
    workspacesApi.updateMember('workspace-1', 'user-3', { role: 'editor' });
    workspacesApi.removeMember('workspace-1', 'user-3');

    expect(patch).toHaveBeenNthCalledWith(
      1,
      '/workspaces/workspace-1',
      { name: 'Capital Markets' },
    );
    expect(post).toHaveBeenNthCalledWith(
      1,
      '/workspaces/workspace-1/archive',
      {},
    );
    expect(post).toHaveBeenNthCalledWith(
      2,
      '/workspaces/workspace-1/restore',
      {},
    );
    expect(post).toHaveBeenNthCalledWith(
      3,
      '/workspaces/workspace-1/transfer-ownership',
      { user_id: 'user-2' },
    );
    expect(patch).toHaveBeenNthCalledWith(
      2,
      '/workspaces/workspace-1/members/user-3',
      { role: 'editor' },
    );
    expect(del).toHaveBeenCalledWith(
      '/workspaces/workspace-1/members/user-3',
    );
  });
});
