import { beforeEach, describe, expect, it, vi } from 'vitest';

const { creApi, productionApi, vaultApi } = vi.hoisted(() => ({
  creApi: {
    listDeals: vi.fn(),
    getDeal: vi.fn(),
    getDealBrief: vi.fn(),
    listDealProperties: vi.fn(),
    listProfessionalWork: vi.fn(),
    getProfessionalWorkContract: vi.fn(),
    getProfessionalWork: vi.fn(),
    listProfessionalWorkRevisions: vi.fn(),
    listDocuments: vi.fn(),
    listDecisionPackages: vi.fn(),
    getDecisionPackage: vi.fn(),
    getDecisionAuthority: vi.fn(),
    listFirmStandards: vi.fn(),
    getFirmStandard: vi.fn(),
    listStandardCandidates: vi.fn(),
    listFirmIntelligence: vi.fn(),
    listUnderwritingPrecedents: vi.fn(),
    getFirmIntelligenceRecord: vi.fn(),
    getUnderwritingPrecedent: vi.fn(),
    listOutcomeComparisons: vi.fn(),
    getOutcomeComparison: vi.fn(),
  },
  productionApi: { getDeliverable: vi.fn() },
  vaultApi: { getFile: vi.fn(), listVersions: vi.fn() },
}));

vi.mock('@/lib/api/cre', () => ({ creApi }));
vi.mock('@/lib/api/production', () => ({ productionApi }));
vi.mock('@/lib/api/vault', () => ({ vaultApi }));

import {
  dealPositionQueryOptions,
  dealPrecedentQueryOptions,
  dealRoomQueryOptions,
  outcomeComparisonQueryOptions,
} from '@/lib/experience';

describe('headless experience query options', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads the complete Deal position contract under a workspace-scoped key', async () => {
    creApi.getDeal.mockResolvedValue({ deal: { deal_id: 'deal-1' } });
    creApi.getDealBrief.mockResolvedValue({ brief: { deal_id: 'deal-1' } });
    creApi.listDealProperties.mockResolvedValue({ properties: [] });
    creApi.listProfessionalWork.mockResolvedValue({ professional_work: [] });
    creApi.getProfessionalWorkContract.mockResolvedValue({ statuses: [] });

    const options = dealPositionQueryOptions({
      workspaceId: 'workspace-1',
      dealId: 'deal-1',
    });
    expect(options.queryKey).toEqual([
      'cyrenza-experience',
      'workspace',
      'workspace-1',
      'deals',
      'deal-1',
      'position',
    ]);
    await expect(options.queryFn?.({} as never)).resolves.toMatchObject({
      detail: { deal: { deal_id: 'deal-1' } },
      properties: { properties: [] },
      work: { professional_work: [] },
    });
  });

  it('keeps Deal Room on its evidence-only loader', async () => {
    creApi.getDeal.mockResolvedValue({ deal: { deal_id: 'deal-1' } });
    creApi.listDocuments.mockResolvedValue({ documents: [] });
    const options = dealRoomQueryOptions({
      workspaceId: 'workspace-1',
      dealId: 'deal-1',
    });
    await expect(options.queryFn?.({} as never)).resolves.toEqual({
      detail: { deal: { deal_id: 'deal-1' } },
      documents: [],
    });
    expect(creApi.listProfessionalWork).not.toHaveBeenCalled();
  });

  it('loads the two authoritative Deal Precedent surfaces without merging IDs', async () => {
    creApi.listFirmIntelligence.mockResolvedValue({ records: [] });
    creApi.listUnderwritingPrecedents.mockResolvedValue({ precedents: [] });
    const options = dealPrecedentQueryOptions({
      workspaceId: 'workspace-1',
      recordParams: { asset_class: 'retail' },
    });
    await expect(options.queryFn?.({} as never)).resolves.toEqual({
      records: { records: [] },
      underwritingPrecedents: { precedents: [] },
    });
    expect(creApi.listFirmIntelligence).toHaveBeenCalledWith({
      asset_class: 'retail',
      family: 'precedents',
    });
  });

  it('uses the direct authoritative outcome-comparison detail contract', async () => {
    creApi.getOutcomeComparison.mockResolvedValue({
      record_id: 'comparison-1',
    });
    const options = outcomeComparisonQueryOptions({
      workspaceId: 'workspace-1',
      comparisonId: 'comparison-1',
    });
    await expect(options.queryFn?.({} as never)).resolves.toEqual({
      record_id: 'comparison-1',
    });
    expect(creApi.listOutcomeComparisons).not.toHaveBeenCalled();
  });
});
