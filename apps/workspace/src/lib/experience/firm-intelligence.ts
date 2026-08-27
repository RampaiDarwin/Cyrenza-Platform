import {
  creApi,
  type DealPrecedentDetailContract,
  type DealPrecedentListContract,
  type DealPrecedentListParams,
  type FirmIntelligenceRecord,
  type FirmStandardDetailContract,
  type FirmStandardListContract,
  type FirmStandardListParams,
  type OutcomeComparisonContract,
  type PerformanceLearningDetailContract,
  type PerformanceLearningListContract,
  type PerformanceLearningListParams,
  type StandardCandidateListContract,
} from '@/lib/api/cre';

export interface FirmStandardsExperience {
  standards: FirmStandardListContract;
}

export interface DealPrecedentExperience {
  precedents: DealPrecedentListContract;
}

export interface PerformanceLearningExperience {
  performance: PerformanceLearningListContract;
}

export function loadFirmStandards(
  params: FirmStandardListParams = {},
): Promise<FirmStandardsExperience> {
  return creApi.listFirmStandards(params).then((standards) => ({ standards }));
}

export function loadFirmStandard(
  standardId: string,
): Promise<FirmStandardDetailContract> {
  return creApi.getFirmStandard(standardId);
}

export function loadStandardCandidates(
  params: Parameters<typeof creApi.listStandardCandidates>[0] = {},
): Promise<StandardCandidateListContract> {
  return creApi.listStandardCandidates(params);
}

export async function loadDealPrecedent(
  params: DealPrecedentListParams = {},
): Promise<DealPrecedentExperience> {
  return { precedents: await creApi.listDealPrecedent(params) };
}

export function loadDealPrecedentRecord(
  recordId: string,
): Promise<FirmIntelligenceRecord> {
  return creApi
    .getFirmIntelligenceRecord(recordId)
    .then((envelope) => envelope.record);
}

export function loadUnderwritingPrecedent(
  precedentId: string,
): Promise<DealPrecedentDetailContract> {
  // Compatibility: durable underwriting-precedent URLs now resolve the
  // canonical Deal Precedent record rather than a second visible product.
  return creApi.getDealPrecedent(precedentId);
}

export async function loadPerformanceLearning(
  params: PerformanceLearningListParams = {},
): Promise<PerformanceLearningExperience> {
  return { performance: await creApi.listPerformanceLearning(params) };
}

export async function loadOutcomeComparison(
  comparisonId: string,
): Promise<PerformanceLearningDetailContract | OutcomeComparisonContract> {
  // New links use performance IDs. Keep the older comparison response as a
  // fallback for links created before the canonical Performance view existed.
  try {
    return await creApi.getPerformanceLearning(comparisonId);
  } catch {
    return creApi.getOutcomeComparison(comparisonId);
  }
}
