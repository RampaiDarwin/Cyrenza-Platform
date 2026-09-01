import {
  creApi,
  type DealPrecedentListContract,
  type DealPrecedentListParams,
  type FirmStandardDetailContract,
  type FirmStandardListContract,
  type FirmStandardListParams,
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

export async function loadPerformanceLearning(
  params: PerformanceLearningListParams = {},
): Promise<PerformanceLearningExperience> {
  return { performance: await creApi.listPerformanceLearning(params) };
}
