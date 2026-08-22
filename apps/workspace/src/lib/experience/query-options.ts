import { queryOptions } from '@tanstack/react-query';

import type {
  DealListParams,
  FirmIntelligenceListParams,
  FirmStandardListParams,
  OutcomeComparisonListParams,
  StandardCandidateListParams,
  UnderwritingPrecedentListParams,
} from '@/lib/api/cre';

import {
  loadDealDecisions,
  loadDealEvidenceFile,
  loadDealList,
  loadDealPosition,
  loadDealRoom,
  loadDealWork,
} from './deals';
import {
  loadDealPrecedent,
  loadDealPrecedentRecord,
  loadFirmStandard,
  loadFirmStandards,
  loadOutcomeComparison,
  loadPerformanceLearning,
  loadStandardCandidates,
  loadUnderwritingPrecedent,
} from './firm-intelligence';
import { experienceKeys } from './query-keys';
import {
  loadProductionAcceptance,
  loadProductionDeliverable,
} from './production-acceptance';
import {
  loadTabularReview,
  loadTabularRun,
  type TabularGridParams,
} from './tabular-review';

export function dealListQueryOptions({
  workspaceId,
  params = {},
}: {
  workspaceId: string;
  params?: DealListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.list(workspaceId, params),
    queryFn: () => loadDealList(workspaceId, params),
  });
}

export function dealPositionQueryOptions({
  workspaceId,
  dealId,
}: {
  workspaceId: string;
  dealId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.position(workspaceId, dealId),
    queryFn: () => loadDealPosition(dealId),
  });
}

export function dealWorkQueryOptions({
  workspaceId,
  dealId,
  professionalWorkId,
}: {
  workspaceId: string;
  dealId: string;
  professionalWorkId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.workDetail(
      workspaceId,
      dealId,
      professionalWorkId,
    ),
    queryFn: () => loadDealWork(dealId, professionalWorkId),
  });
}

export function dealRoomQueryOptions({
  workspaceId,
  dealId,
}: {
  workspaceId: string;
  dealId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.room(workspaceId, dealId),
    queryFn: () => loadDealRoom(dealId),
  });
}

export function dealEvidenceFileQueryOptions({
  workspaceId,
  dealId,
  fileId,
}: {
  workspaceId: string;
  dealId: string;
  fileId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.evidenceFile(workspaceId, dealId, fileId),
    queryFn: () => loadDealEvidenceFile(fileId),
  });
}

export function dealDecisionsQueryOptions({
  workspaceId,
  dealId,
  decisionPackageId,
}: {
  workspaceId: string;
  dealId: string;
  decisionPackageId?: string;
}) {
  const queryKey = decisionPackageId
    ? experienceKeys.deals.decision(workspaceId, dealId, decisionPackageId)
    : experienceKeys.deals.decisions(workspaceId, dealId);
  return queryOptions({
    queryKey,
    queryFn: () => loadDealDecisions(dealId, decisionPackageId),
  });
}

export function tabularReviewQueryOptions({
  workspaceId,
  dealId,
  reviewId,
  gridParams = {},
}: {
  workspaceId: string;
  dealId: string;
  reviewId: string;
  gridParams?: TabularGridParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.tabularGrid(
      workspaceId,
      dealId,
      reviewId,
      gridParams,
    ),
    queryFn: () => loadTabularReview(dealId, reviewId, gridParams),
  });
}

export function tabularRunQueryOptions({
  workspaceId,
  dealId,
  reviewId,
  runId,
}: {
  workspaceId: string;
  dealId: string;
  reviewId: string;
  runId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.tabularRun(
      workspaceId,
      dealId,
      reviewId,
      runId,
    ),
    queryFn: () => loadTabularRun(dealId, reviewId, runId),
  });
}

export function productionDeliverableQueryOptions({
  workspaceId,
  dealId,
  deliverableId,
}: {
  workspaceId: string;
  dealId: string;
  deliverableId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.productionDeliverable(
      workspaceId,
      dealId,
      deliverableId,
    ),
    queryFn: () => loadProductionDeliverable(dealId, deliverableId),
  });
}

export function productionAcceptanceQueryOptions({
  workspaceId,
  dealId,
  deliverableId,
  versionId,
}: {
  workspaceId: string;
  dealId: string;
  deliverableId: string;
  versionId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.productionVersion(
      workspaceId,
      dealId,
      deliverableId,
      versionId,
    ),
    queryFn: () => loadProductionAcceptance(
      dealId,
      deliverableId,
      versionId,
    ),
  });
}

export function firmStandardsQueryOptions({
  workspaceId,
  params = {},
}: {
  workspaceId: string;
  params?: FirmStandardListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.standards(workspaceId, params),
    queryFn: () => loadFirmStandards(params),
  });
}

export function firmStandardQueryOptions({
  workspaceId,
  standardId,
}: {
  workspaceId: string;
  standardId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.standard(workspaceId, standardId),
    queryFn: () => loadFirmStandard(standardId),
  });
}

export function standardCandidatesQueryOptions({
  workspaceId,
  params = {},
}: {
  workspaceId: string;
  params?: StandardCandidateListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.standardCandidates(
      workspaceId,
      params,
    ),
    queryFn: () => loadStandardCandidates(params),
  });
}

export function dealPrecedentQueryOptions({
  workspaceId,
  recordParams = {},
  underwritingParams = {},
}: {
  workspaceId: string;
  recordParams?: Omit<FirmIntelligenceListParams, 'family'>;
  underwritingParams?: UnderwritingPrecedentListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.precedent(
      workspaceId,
      recordParams,
      underwritingParams,
    ),
    queryFn: () => loadDealPrecedent({ recordParams, underwritingParams }),
  });
}

export function dealPrecedentRecordQueryOptions({
  workspaceId,
  recordId,
}: {
  workspaceId: string;
  recordId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.record(workspaceId, recordId),
    queryFn: () => loadDealPrecedentRecord(recordId),
  });
}

export function underwritingPrecedentQueryOptions({
  workspaceId,
  precedentId,
}: {
  workspaceId: string;
  precedentId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.underwritingPrecedent(
      workspaceId,
      precedentId,
    ),
    queryFn: () => loadUnderwritingPrecedent(precedentId),
  });
}

export function performanceLearningQueryOptions({
  workspaceId,
  recordParams = {},
  comparisonParams = {},
}: {
  workspaceId: string;
  recordParams?: Omit<FirmIntelligenceListParams, 'family'>;
  comparisonParams?: OutcomeComparisonListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.performance(
      workspaceId,
      recordParams,
      comparisonParams,
    ),
    queryFn: () => loadPerformanceLearning({ recordParams, comparisonParams }),
  });
}

export function outcomeComparisonQueryOptions({
  workspaceId,
  comparisonId,
}: {
  workspaceId: string;
  comparisonId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.outcomeComparison(
      workspaceId,
      comparisonId,
    ),
    queryFn: () => loadOutcomeComparison(comparisonId),
  });
}
