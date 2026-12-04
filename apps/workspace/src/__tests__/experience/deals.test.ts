import { beforeEach, describe, expect, it, vi } from 'vitest';

const { creApi } = vi.hoisted(() => ({
  creApi: { listDeals: vi.fn(), getDeal: vi.fn() },
}));
vi.mock('@/lib/api/cre', () => ({ creApi }));

import { loadDeal, loadDealList } from '@/lib/experience/deals';

describe('Deal context loaders', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads the Deal register from one canonical endpoint', async () => {
    creApi.listDeals.mockResolvedValue({ deals: [], total: 0 });
    await expect(loadDealList('workspace-1', { status: 'active' })).resolves.toEqual({
      deals: [],
      total: 0,
    });
    expect(creApi.listDeals).toHaveBeenCalledWith('workspace-1', { status: 'active' });
  });

  it('loads one Deal as Assistant context without composing frontend modules', async () => {
    creApi.getDeal.mockResolvedValue({ deal: { deal_id: 'deal-1' } });
    await expect(loadDeal('deal-1')).resolves.toEqual({ deal: { deal_id: 'deal-1' } });
    expect(creApi.getDeal).toHaveBeenCalledOnce();
  });
});
