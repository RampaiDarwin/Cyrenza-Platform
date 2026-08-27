import { queryOptions } from '@tanstack/react-query';

import type {
  DealListParams,
  DealPrecedentListParams,
  FirmStandardListParams,
  PerformanceLearningListParams,
  StandardCandidateListParams,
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
    // A filter or sort change should refine the visible list in place. Keeping
    // the previous result avoids a one-frame skeleton flash while the next
    // query key resolves.
    placeholderData: (previousData) => previousData,
    enabled: Boolean(workspaceId),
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
    enabled: Boolean(workspaceId && dealId),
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
    enabled: Boolean(workspaceId && dealId && professionalWorkId),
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
    enabled: Boolean(workspaceId && dealId),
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
    enabled: Boolean(workspaceId && dealId && fileId),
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
    enabled: Boolean(workspaceId && dealId),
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
    placeholderData: (previousData) => previousData,
    // The surface already exposes an explicit retry action. Avoid holding the
    // entire content area in a loading state through exponential 5xx retries.
    retry: false,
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
    placeholderData: (previousData) => previousData,
  });
}

export function dealPrecedentQueryOptions({
  workspaceId,
  params = {},
}: {
  workspaceId: string;
  params?: DealPrecedentListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.precedent(
      workspaceId,
      params,
      {},
    ),
    queryFn: () => loadDealPrecedent(params),
    placeholderData: (previousData) => previousData,
    retry: false,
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
  params = {},
}: {
  workspaceId: string;
  params?: PerformanceLearningListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.performance(
      workspaceId,
      params,
      {},
    ),
    queryFn: () => loadPerformanceLearning(params),
    placeholderData: (previousData) => previousData,
    retry: false,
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
