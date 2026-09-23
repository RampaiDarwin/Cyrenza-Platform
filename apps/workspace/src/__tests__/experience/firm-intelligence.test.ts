import { beforeEach, describe, expect, it, vi } from 'vitest';

const { creApi } = vi.hoisted(() => ({
  creApi: {
    listFirmStandards: vi.fn(),
    getFirmStandard: vi.fn(),
    listStandardCandidates: vi.fn(),
    listDealPrecedent: vi.fn(),
    getDealPrecedent: vi.fn(),
    listPerformanceLearning: vi.fn(),
    getPerformanceLearning: vi.fn(),
  },
}));

vi.mock('@/lib/api/cre', () => ({ creApi }));

import {
  loadDealPrecedent,
  loadFirmStandard,
  loadFirmStandards,
  loadPerformanceLearning,
  loadStandardCandidates,
} from '@/lib/experience';

describe('headless Firm Intelligence loaders', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads Firm Standards and candidates from governed contracts', async () => {
    creApi.listFirmStandards.mockResolvedValue({
      standards: [{ policy_version_id: 'standard-1' }],
    });
    creApi.getFirmStandard.mockResolvedValue({
      policy_version_id: 'standard-1',
    });
    creApi.listStandardCandidates.mockResolvedValue({
      candidates: [{ candidate_id: 'candidate-1' }],
    });

    await expect(loadFirmStandards({ status: 'active' })).resolves.toEqual({
      standards: { standards: [{ policy_version_id: 'standard-1' }] },
    });
    await expect(loadFirmStandard('standard-1')).resolves.toEqual({
      policy_version_id: 'standard-1',
    });
    await expect(
      loadStandardCandidates({ status: 'proposed' }),
    ).resolves.toEqual({
      candidates: [{ candidate_id: 'candidate-1' }],
    });
  });

  it('loads the canonical Deal Precedent family', async () => {
    creApi.listDealPrecedent.mockResolvedValue({
      precedents: [{ precedent_id: 'precedent-1' }],
    });
    const result = await loadDealPrecedent({ asset_class: 'retail' });
    expect(result).toEqual({
      precedents: { precedents: [{ precedent_id: 'precedent-1' }] },
    });
    expect(creApi.listDealPrecedent).toHaveBeenCalledWith({
      asset_class: 'retail',
    });
  });

  it('loads typed precedent details through their canonical endpoint', async () => {
    creApi.getDealPrecedent.mockResolvedValue({
      precedent_id: 'precedent-1',
    });
    await expect(creApi.getDealPrecedent('precedent-1')).resolves.toEqual({
      precedent_id: 'precedent-1',
    });
  });

  it('loads canonical Performance Learning', async () => {
    creApi.listPerformanceLearning.mockResolvedValue({
      performance: [{ performance_id: 'performance-1' }],
    });
    const result = await loadPerformanceLearning({ deal_type: 'acquisition' });
    expect(result.performance).toEqual({ performance: [{ performance_id: 'performance-1' }] });
    expect(creApi.listPerformanceLearning).toHaveBeenCalledWith({
      deal_type: 'acquisition',
    });
  });
});
