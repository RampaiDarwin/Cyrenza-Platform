import {
  creApi,
  type FirmIntelligenceListContract,
  type FirmIntelligenceListParams,
  type FirmIntelligenceRecord,
  type FirmStandardDetailContract,
  type FirmStandardListContract,
  type FirmStandardListParams,
  type OutcomeComparisonContract,
  type OutcomeComparisonListContract,
  type OutcomeComparisonListParams,
  type StandardCandidateListContract,
  type UnderwritingPrecedentDetailContract,
  type UnderwritingPrecedentListContract,
  type UnderwritingPrecedentListParams,
} from '@/lib/api/cre';

export interface FirmStandardsExperience {
  standards: FirmStandardListContract;
}

export interface DealPrecedentExperience {
  records: FirmIntelligenceListContract;
  underwritingPrecedents: UnderwritingPrecedentListContract;
}

export interface PerformanceLearningExperience {
  records: FirmIntelligenceListContract;
  comparisons: OutcomeComparisonListContract;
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

export async function loadDealPrecedent({
  recordParams = {},
  underwritingParams = {},
}: {
  recordParams?: Omit<FirmIntelligenceListParams, 'family'>;
  underwritingParams?: UnderwritingPrecedentListParams;
} = {}): Promise<DealPrecedentExperience> {
  const [records, underwritingPrecedents] = await Promise.all([
    creApi.listFirmIntelligence({ ...recordParams, family: 'precedents' }),
    creApi.listUnderwritingPrecedents(underwritingParams),
  ]);
  return { records, underwritingPrecedents };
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
): Promise<UnderwritingPrecedentDetailContract> {
  return creApi.getUnderwritingPrecedent(precedentId);
}

export async function loadPerformanceLearning({
  recordParams = {},
  comparisonParams = {},
}: {
  recordParams?: Omit<FirmIntelligenceListParams, 'family'>;
  comparisonParams?: OutcomeComparisonListParams;
} = {}): Promise<PerformanceLearningExperience> {
  const [records, comparisons] = await Promise.all([
    creApi.listFirmIntelligence({ ...recordParams, family: 'outcomes' }),
    creApi.listOutcomeComparisons(comparisonParams),
  ]);
  return { records, comparisons };
}

export async function loadOutcomeComparison(
  comparisonId: string,
): Promise<OutcomeComparisonContract> {
  return creApi.getOutcomeComparison(comparisonId);
}
