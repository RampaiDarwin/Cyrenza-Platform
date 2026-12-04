import { beforeEach, describe, expect, it, vi } from 'vitest';

const { creApi } = vi.hoisted(() => ({
  creApi: { getDeal: vi.fn(), listDealPrecedent: vi.fn() },
}));
vi.mock('@/lib/api/cre', () => ({ creApi }));

import { dealPrecedentQueryOptions, dealQueryOptions } from '@/lib/experience';

describe('canonical experience query options', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads one Deal under its workspace-scoped context key', async () => {
    creApi.getDeal.mockResolvedValue({ deal: { deal_id: 'deal-1' } });
    const options = dealQueryOptions({ workspaceId: 'workspace-1', dealId: 'deal-1' });
    expect(options.queryKey).toEqual([
      'cyrenza-experience', 'workspace', 'workspace-1', 'deals', 'deal-1',
    ]);
    await expect(options.queryFn?.({} as never)).resolves.toEqual({ deal: { deal_id: 'deal-1' } });
  });

  it('loads the governed precedent publication list', async () => {
    creApi.listDealPrecedent.mockResolvedValue({ precedents: [] });
    const options = dealPrecedentQueryOptions({
      workspaceId: 'workspace-1',
      params: { asset_class: 'retail' },
    });
    await expect(options.queryFn?.({} as never)).resolves.toEqual({
      precedents: { precedents: [] },
    });
  });
});
