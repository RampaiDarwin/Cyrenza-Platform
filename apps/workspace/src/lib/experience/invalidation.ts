import type { QueryClient } from '@tanstack/react-query';

import { experienceKeys } from './query-keys';

export function invalidateWorkspaceExperience(
  queryClient: QueryClient,
  workspaceId: string,
) {
  return queryClient.invalidateQueries({
    queryKey: experienceKeys.workspace(workspaceId),
  });
}

export function invalidateDealExperience(
  queryClient: QueryClient,
  workspaceId: string,
  dealId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.lists(workspaceId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.deal(workspaceId, dealId),
    }),
  ]);
}

export function invalidateDealWork(
  queryClient: QueryClient,
  workspaceId: string,
  dealId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.lists(workspaceId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.position(workspaceId, dealId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.work(workspaceId, dealId),
    }),
  ]);
}

export function invalidateDealRoom(
  queryClient: QueryClient,
  workspaceId: string,
  dealId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.lists(workspaceId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.position(workspaceId, dealId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.room(workspaceId, dealId),
    }),
  ]);
}

export function invalidateTabularReview(
  queryClient: QueryClient,
  workspaceId: string,
  dealId: string,
  reviewId?: string,
) {
  const reviewKey = reviewId
    ? experienceKeys.deals.tabularReview(workspaceId, dealId, reviewId)
    : experienceKeys.deals.tabular(workspaceId, dealId);
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.lists(workspaceId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.position(workspaceId, dealId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.work(workspaceId, dealId),
    }),
    queryClient.invalidateQueries({ queryKey: reviewKey }),
  ]);
}

export function invalidateTabularRun(
  queryClient: QueryClient,
  workspaceId: string,
  dealId: string,
  reviewId: string,
  runId: string,
) {
  return Promise.all([
    invalidateTabularReview(
      queryClient,
      workspaceId,
      dealId,
      reviewId,
    ),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.tabularRun(
        workspaceId,
        dealId,
        reviewId,
        runId,
      ),
    }),
  ]);
}

export function invalidateProductionDeliverable(
  queryClient: QueryClient,
  workspaceId: string,
  dealId: string,
  deliverableId?: string,
) {
  const deliverableKey = deliverableId
    ? experienceKeys.deals.productionDeliverable(
        workspaceId,
        dealId,
        deliverableId,
      )
    : experienceKeys.deals.production(workspaceId, dealId);
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.lists(workspaceId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.position(workspaceId, dealId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.work(workspaceId, dealId),
    }),
    queryClient.invalidateQueries({ queryKey: deliverableKey }),
  ]);
}

export function invalidateProductionVersion(
  queryClient: QueryClient,
  workspaceId: string,
  dealId: string,
  deliverableId: string,
  versionId: string,
) {
  return Promise.all([
    invalidateProductionDeliverable(
      queryClient,
      workspaceId,
      dealId,
      deliverableId,
    ),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.productionVersion(
        workspaceId,
        dealId,
        deliverableId,
        versionId,
      ),
    }),
  ]);
}

export function invalidateDealDecisions(
  queryClient: QueryClient,
  workspaceId: string,
  dealId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.lists(workspaceId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.position(workspaceId, dealId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.deals.decisions(workspaceId, dealId),
    }),
    queryClient.invalidateQueries({
      queryKey: experienceKeys.firmIntelligence.all(workspaceId),
    }),
  ]);
}

export function invalidateFirmIntelligence(
  queryClient: QueryClient,
  workspaceId: string,
) {
  return queryClient.invalidateQueries({
    queryKey: experienceKeys.firmIntelligence.all(workspaceId),
  });
}
