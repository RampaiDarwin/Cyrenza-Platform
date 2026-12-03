import type {
  DealListParams,
  DealPrecedentListParams,
  FirmStandardListParams,
  PerformanceLearningListParams,
  StandardCandidateListParams,
} from '@/lib/api/cre';

export const experienceKeys = {
  all: ['cyrenza-experience'] as const,
  workspace: (workspaceId: string) =>
    [...experienceKeys.all, 'workspace', workspaceId] as const,
  collections: {
    all: (workspaceId: string) => [...experienceKeys.workspace(workspaceId), 'collections'] as const,
    list: (workspaceId: string, includeArchived = false) => [...experienceKeys.collections.all(workspaceId), 'list', includeArchived] as const,
    selection: (workspaceId: string) => [...experienceKeys.collections.all(workspaceId), 'selection'] as const,
    collection: (workspaceId: string, collectionId: string) => [...experienceKeys.collections.all(workspaceId), collectionId] as const,
    files: (workspaceId: string, collectionId: string) => [...experienceKeys.collections.collection(workspaceId, collectionId), 'files'] as const,
    results: (workspaceId: string, collectionId: string) => [...experienceKeys.collections.collection(workspaceId, collectionId), 'results'] as const,
  },
  deals: {
    all: (workspaceId: string) =>
      [...experienceKeys.workspace(workspaceId), 'deals'] as const,
    lists: (workspaceId: string) =>
      [...experienceKeys.deals.all(workspaceId), 'list'] as const,
    list: (workspaceId: string, params: DealListParams = {}) =>
      [...experienceKeys.deals.lists(workspaceId), params] as const,
    deal: (workspaceId: string, dealId: string) =>
      [...experienceKeys.deals.all(workspaceId), dealId] as const,
  },
  tabular: {
    all: (workspaceId: string) =>
      [...experienceKeys.workspace(workspaceId), 'tabular'] as const,
    table: (workspaceId: string, tabularId: string) =>
      [...experienceKeys.tabular.all(workspaceId), tabularId] as const,
    grid: (workspaceId: string, tabularId: string) =>
      [...experienceKeys.tabular.table(workspaceId, tabularId), 'grid'] as const,
  },
  firmIntelligence: {
    all: (workspaceId: string) =>
      [...experienceKeys.workspace(workspaceId), 'firm-intelligence'] as const,
    standards: (workspaceId: string, params: FirmStandardListParams = {}) =>
      [...experienceKeys.firmIntelligence.all(workspaceId), 'standards', params] as const,
    standard: (workspaceId: string, standardId: string) =>
      [...experienceKeys.firmIntelligence.all(workspaceId), 'standards', standardId] as const,
    standardCandidates: (workspaceId: string, params: StandardCandidateListParams = {}) =>
      [...experienceKeys.firmIntelligence.all(workspaceId), 'standard-candidates', params] as const,
    precedent: (workspaceId: string, params: DealPrecedentListParams = {}) =>
      [...experienceKeys.firmIntelligence.all(workspaceId), 'precedent', params] as const,
    record: (workspaceId: string, recordId: string) =>
      [...experienceKeys.firmIntelligence.all(workspaceId), 'precedent', recordId] as const,
    performance: (workspaceId: string, params: PerformanceLearningListParams = {}) =>
      [...experienceKeys.firmIntelligence.all(workspaceId), 'performance', params] as const,
  },
};
