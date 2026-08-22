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
