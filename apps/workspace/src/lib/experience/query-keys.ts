import type {
  DealListParams,
  FirmIntelligenceListParams,
  FirmStandardListParams,
  OutcomeComparisonListParams,
  StandardCandidateListParams,
  UnderwritingPrecedentListParams,
} from '@/lib/api/cre';

export const experienceKeys = {
  all: ['cyrenza-experience'] as const,

  workspace: (workspaceId: string) =>
    [...experienceKeys.all, 'workspace', workspaceId] as const,

  deals: {
    all: (workspaceId: string) =>
      [...experienceKeys.workspace(workspaceId), 'deals'] as const,
    lists: (workspaceId: string) =>
      [...experienceKeys.deals.all(workspaceId), 'list'] as const,
    list: (workspaceId: string, params: DealListParams = {}) =>
      [...experienceKeys.deals.lists(workspaceId), params] as const,
    deal: (workspaceId: string, dealId: string) =>
      [...experienceKeys.deals.all(workspaceId), dealId] as const,
    position: (workspaceId: string, dealId: string) =>
      [...experienceKeys.deals.deal(workspaceId, dealId), 'position'] as const,
    properties: (workspaceId: string, dealId: string) =>
      [
        ...experienceKeys.deals.deal(workspaceId, dealId),
        'properties',
      ] as const,
    work: (workspaceId: string, dealId: string) =>
      [...experienceKeys.deals.deal(workspaceId, dealId), 'work'] as const,
    workDetail: (
      workspaceId: string,
      dealId: string,
      professionalWorkId: string,
    ) =>
      [
        ...experienceKeys.deals.work(workspaceId, dealId),
        professionalWorkId,
      ] as const,
    tabular: (workspaceId: string, dealId: string) =>
      [
        ...experienceKeys.deals.deal(workspaceId, dealId),
        'tabular',
      ] as const,
    tabularReview: (
      workspaceId: string,
      dealId: string,
      reviewId: string,
    ) =>
      [
        ...experienceKeys.deals.tabular(workspaceId, dealId),
        reviewId,
      ] as const,
    tabularGrid: (
      workspaceId: string,
      dealId: string,
      reviewId: string,
      params: { offset?: number; limit?: number; search?: string } = {},
    ) =>
      [
        ...experienceKeys.deals.tabularReview(workspaceId, dealId, reviewId),
        'grid',
        params,
      ] as const,
    tabularRun: (
      workspaceId: string,
      dealId: string,
      reviewId: string,
      runId: string,
    ) =>
      [
        ...experienceKeys.deals.tabularReview(workspaceId, dealId, reviewId),
        'runs',
        runId,
      ] as const,
    production: (workspaceId: string, dealId: string) =>
      [
        ...experienceKeys.deals.deal(workspaceId, dealId),
        'production',
      ] as const,
    productionDeliverable: (
      workspaceId: string,
      dealId: string,
      deliverableId: string,
    ) =>
      [
        ...experienceKeys.deals.production(workspaceId, dealId),
        deliverableId,
      ] as const,
    productionVersion: (
      workspaceId: string,
      dealId: string,
      deliverableId: string,
      versionId: string,
    ) =>
      [
        ...experienceKeys.deals.productionDeliverable(
          workspaceId,
          dealId,
          deliverableId,
        ),
        'versions',
        versionId,
      ] as const,
    room: (workspaceId: string, dealId: string) =>
      [...experienceKeys.deals.deal(workspaceId, dealId), 'room'] as const,
    evidenceFile: (workspaceId: string, dealId: string, fileId: string) =>
      [
        ...experienceKeys.deals.room(workspaceId, dealId),
        'files',
        fileId,
      ] as const,
    decisions: (workspaceId: string, dealId: string) =>
      [...experienceKeys.deals.deal(workspaceId, dealId), 'decisions'] as const,
    decision: (
      workspaceId: string,
      dealId: string,
      decisionPackageId: string,
    ) =>
      [
        ...experienceKeys.deals.decisions(workspaceId, dealId),
        decisionPackageId,
      ] as const,
    decisionActivity: (
      workspaceId: string,
      dealId: string,
      decisionPackageId: string,
    ) =>
      [
        ...experienceKeys.deals.decision(
          workspaceId,
          dealId,
          decisionPackageId,
        ),
        'activity',
      ] as const,
  },

  firmIntelligence: {
    all: (workspaceId: string) =>
      [...experienceKeys.workspace(workspaceId), 'firm-intelligence'] as const,
    standards: (workspaceId: string, params: FirmStandardListParams = {}) =>
      [
        ...experienceKeys.firmIntelligence.all(workspaceId),
        'standards',
        params,
      ] as const,
    standard: (workspaceId: string, standardId: string) =>
      [
        ...experienceKeys.firmIntelligence.all(workspaceId),
        'standards',
        standardId,
      ] as const,
    standardCandidates: (
      workspaceId: string,
      params: StandardCandidateListParams = {},
    ) =>
      [
        ...experienceKeys.firmIntelligence.all(workspaceId),
        'standard-candidates',
        params,
      ] as const,
    precedent: (
      workspaceId: string,
      recordParams: FirmIntelligenceListParams = {},
      underwritingParams: UnderwritingPrecedentListParams = {},
    ) =>
      [
        ...experienceKeys.firmIntelligence.all(workspaceId),
        'precedent',
        recordParams,
        underwritingParams,
      ] as const,
    record: (workspaceId: string, recordId: string) =>
      [
        ...experienceKeys.firmIntelligence.all(workspaceId),
        'precedent',
        'records',
        recordId,
      ] as const,
    underwritingPrecedent: (workspaceId: string, precedentId: string) =>
      [
        ...experienceKeys.firmIntelligence.all(workspaceId),
        'precedent',
        'underwriting',
        precedentId,
      ] as const,
    performance: (
      workspaceId: string,
      recordParams: FirmIntelligenceListParams = {},
      comparisonParams: OutcomeComparisonListParams = {},
    ) =>
      [
        ...experienceKeys.firmIntelligence.all(workspaceId),
        'performance',
        recordParams,
        comparisonParams,
      ] as const,
    outcomeComparison: (workspaceId: string, comparisonId: string) =>
      [
        ...experienceKeys.firmIntelligence.all(workspaceId),
        'performance',
        'comparisons',
        comparisonId,
      ] as const,
  },
};
