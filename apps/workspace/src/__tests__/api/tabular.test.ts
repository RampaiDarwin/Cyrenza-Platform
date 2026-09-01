import { beforeEach, describe, expect, it, vi } from 'vitest';

const client = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  del: vi.fn(),
  download: vi.fn(),
}));
vi.mock('@/lib/api/client', () => client);

import { tabularApi } from '@/lib/api/tabular';

describe('canonical Tabular API', () => {
  beforeEach(() => vi.clearAllMocks());

  it('uses one global Tabular identity for lists, grids, and Assistant changes', async () => {
    client.get.mockResolvedValue({ items: [] });
    client.post.mockResolvedValue({ tabular_id: 'table-1' });
    await tabularApi.list({ workspace_id: 'workspace-1' });
    await tabularApi.grid('table-1');
    await tabularApi.applyChange('table-1', { action: 'sync_evidence' });
    expect(client.get).toHaveBeenNthCalledWith(1, '/tabular', { workspace_id: 'workspace-1' });
    expect(client.get).toHaveBeenNthCalledWith(2, '/tabular/table-1/grid', {});
    expect(client.post).toHaveBeenCalledWith('/tabular/table-1/changes', { action: 'sync_evidence' });
  });
});
