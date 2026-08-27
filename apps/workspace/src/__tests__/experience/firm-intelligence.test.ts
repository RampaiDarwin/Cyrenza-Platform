import { beforeEach, describe, expect, it, vi } from 'vitest';

const { creApi } = vi.hoisted(() => ({
  creApi: {
    listFirmStandards: vi.fn(),
    getFirmStandard: vi.fn(),
    listStandardCandidates: vi.fn(),
    listDealPrecedent: vi.fn(),
    getFirmIntelligenceRecord: vi.fn(),
    getDealPrecedent: vi.fn(),
    listPerformanceLearning: vi.fn(),
    getPerformanceLearning: vi.fn(),
    getOutcomeComparison: vi.fn(),
  },
}));

vi.mock('@/lib/api/cre', () => ({ creApi }));

import {
  loadDealPrecedent,
  loadDealPrecedentRecord,
  loadFirmStandard,
  loadFirmStandards,
  loadOutcomeComparison,
  loadPerformanceLearning,
  loadStandardCandidates,
  loadUnderwritingPrecedent,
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

  it('loads typed precedent details through their authoritative endpoint', async () => {
    creApi.getFirmIntelligenceRecord.mockResolvedValue({
      record: { record_id: 'record-1' },
    });
    creApi.getDealPrecedent.mockResolvedValue({
      precedent_id: 'precedent-1',
    });
    await expect(loadDealPrecedentRecord('record-1')).resolves.toEqual({
      record_id: 'record-1',
    });
    await expect(loadUnderwritingPrecedent('precedent-1')).resolves.toEqual({
      precedent_id: 'precedent-1',
    });
  });

  it('loads canonical Performance Learning and preserves old comparison links', async () => {
    creApi.listPerformanceLearning.mockResolvedValue({
      performance: [{ performance_id: 'performance-1' }],
    });
    creApi.getPerformanceLearning.mockRejectedValue(new Error('legacy link'));
    creApi.getOutcomeComparison.mockResolvedValue({
      record_id: 'comparison-2',
    });
    const result = await loadPerformanceLearning({ deal_type: 'acquisition' });
    expect(result.performance).toEqual({ performance: [{ performance_id: 'performance-1' }] });
    expect(creApi.listPerformanceLearning).toHaveBeenCalledWith({
      deal_type: 'acquisition',
    });

    await expect(loadOutcomeComparison('comparison-2')).resolves.toEqual({
      record_id: 'comparison-2',
    });
    expect(creApi.getOutcomeComparison).toHaveBeenCalledWith('comparison-2');
  });
});
