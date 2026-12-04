import { queryOptions } from '@tanstack/react-query';
import type {
  DealListParams,
  DealPrecedentListParams,
  FirmStandardListParams,
  PerformanceLearningListParams,
  StandardCandidateListParams,
} from '@/lib/api/cre';
import { loadDeal, loadDealList } from './deals';
import {
  loadDealPrecedent,
  loadFirmStandard,
  loadFirmStandards,
  loadPerformanceLearning,
  loadStandardCandidates,
} from './firm-intelligence';
import { experienceKeys } from './query-keys';

export function dealListQueryOptions({ workspaceId, params = {} }: {
  workspaceId: string;
  params?: DealListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.list(workspaceId, params),
    queryFn: () => loadDealList(workspaceId, params),
    placeholderData: (previousData) => previousData,
    enabled: Boolean(workspaceId),
  });
}

export function dealQueryOptions({ workspaceId, dealId }: {
  workspaceId: string;
  dealId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.deals.deal(workspaceId, dealId),
    queryFn: () => loadDeal(dealId),
    enabled: Boolean(workspaceId && dealId),
  });
}

export function firmStandardsQueryOptions({ workspaceId, params = {} }: {
  workspaceId: string;
  params?: FirmStandardListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.standards(workspaceId, params),
    queryFn: () => loadFirmStandards(params),
    placeholderData: (previousData) => previousData,
    retry: false,
  });
}

export function firmStandardQueryOptions({ workspaceId, standardId }: {
  workspaceId: string;
  standardId: string;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.standard(workspaceId, standardId),
    queryFn: () => loadFirmStandard(standardId),
  });
}

export function standardCandidatesQueryOptions({ workspaceId, params = {} }: {
  workspaceId: string;
  params?: StandardCandidateListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.standardCandidates(workspaceId, params),
    queryFn: () => loadStandardCandidates(params),
    placeholderData: (previousData) => previousData,
  });
}

export function dealPrecedentQueryOptions({ workspaceId, params = {} }: {
  workspaceId: string;
  params?: DealPrecedentListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.precedent(workspaceId, params),
    queryFn: () => loadDealPrecedent(params),
    placeholderData: (previousData) => previousData,
    retry: false,
  });
}

export function performanceLearningQueryOptions({ workspaceId, params = {} }: {
  workspaceId: string;
  params?: PerformanceLearningListParams;
}) {
  return queryOptions({
    queryKey: experienceKeys.firmIntelligence.performance(workspaceId, params),
    queryFn: () => loadPerformanceLearning(params),
    placeholderData: (previousData) => previousData,
    retry: false,
  });
}
