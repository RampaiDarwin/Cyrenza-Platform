import { beforeEach, describe, expect, it, vi } from 'vitest';

const client = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  del: vi.fn(),
  download: vi.fn(),
  getApiBaseUrl: () => '/api/backend/v1',
}));
vi.mock('@/lib/api/client', () => client);

import { tabularApi } from '@/lib/api/tabular';

describe('canonical Tabular API', () => {
  beforeEach(() => vi.clearAllMocks());

  it('keeps one global Tabular identity focused on rendered results', async () => {
    client.get.mockResolvedValue({ items: [] });
    client.post.mockResolvedValue({ tabular_id: 'table-1' });
    await tabularApi.list({ workspace_id: 'workspace-1' });
    await tabularApi.grid('table-1');
    await tabularApi.queryGrid('table-1', { offset: 0, limit: 50 });
    expect(client.get).toHaveBeenNthCalledWith(1, '/tabular', { workspace_id: 'workspace-1' });
    expect(client.get).toHaveBeenNthCalledWith(2, '/tabular/table-1/grid', {}, { signal: undefined, dedupe: false });
    expect(client.post).toHaveBeenCalledWith('/tabular/table-1/grid/query', { offset: 0, limit: 50 }, { signal: undefined });
  });

  it('passes cancellation through without sharing another view\'s request', async () => {
    const controller = new AbortController();
    await tabularApi.get('table-1', controller.signal);
    await tabularApi.grid('table-1', { offset: 100 }, controller.signal);
    expect(client.get).toHaveBeenLastCalledWith('/tabular/table-1/grid', { offset: 100 }, { signal: controller.signal, dedupe: false });
  });
});
