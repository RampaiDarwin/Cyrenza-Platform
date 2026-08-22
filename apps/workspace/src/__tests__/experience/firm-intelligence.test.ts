import { beforeEach, describe, expect, it, vi } from 'vitest';

const { creApi } = vi.hoisted(() => ({
  creApi: {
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

  it('keeps Deal records and deterministic underwriting precedents in one family without conflating identities', async () => {
    creApi.listFirmIntelligence.mockResolvedValue({
      records: [{ record_id: 'record-1' }],
    });
    creApi.listUnderwritingPrecedents.mockResolvedValue({
      precedents: [{ precedent_id: 'model-1' }],
    });
    const result = await loadDealPrecedent({
      recordParams: { asset_class: 'retail' },
    });
    expect(result).toEqual({
      records: { records: [{ record_id: 'record-1' }] },
      underwritingPrecedents: { precedents: [{ precedent_id: 'model-1' }] },
    });
    expect(creApi.listFirmIntelligence).toHaveBeenCalledWith({
      asset_class: 'retail',
      family: 'precedents',
    });
  });

  it('loads typed precedent details through their authoritative endpoint', async () => {
    creApi.getFirmIntelligenceRecord.mockResolvedValue({
      record: { record_id: 'record-1' },
    });
    creApi.getUnderwritingPrecedent.mockResolvedValue({
      precedent_id: 'model-1',
    });
    await expect(loadDealPrecedentRecord('record-1')).resolves.toEqual({
      record_id: 'record-1',
    });
    await expect(loadUnderwritingPrecedent('model-1')).resolves.toEqual({
      precedent_id: 'model-1',
    });
  });

  it('keeps Performance Learning grouped while preserving comparison identity', async () => {
    creApi.listFirmIntelligence.mockResolvedValue({
      records: [{ record_id: 'outcome-1' }],
    });
    creApi.listOutcomeComparisons.mockResolvedValue({
      comparisons: [
        { record_id: 'comparison-1' },
        { record_id: 'comparison-2' },
      ],
    });
    creApi.getOutcomeComparison.mockResolvedValue({
      record_id: 'comparison-2',
    });
    const result = await loadPerformanceLearning({
      recordParams: { deal_type: 'acquisition' },
    });
    expect(result.records).toEqual({ records: [{ record_id: 'outcome-1' }] });
    expect(result.comparisons.comparisons).toHaveLength(2);
    expect(creApi.listFirmIntelligence).toHaveBeenCalledWith({
      deal_type: 'acquisition',
      family: 'outcomes',
    });

    await expect(loadOutcomeComparison('comparison-2')).resolves.toEqual({
      record_id: 'comparison-2',
    });
    expect(creApi.getOutcomeComparison).toHaveBeenCalledWith('comparison-2');
  });
});
