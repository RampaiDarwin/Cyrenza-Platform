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

export function invalidateTabular(
  queryClient: QueryClient,
  workspaceId: string,
  tabularId: string,
) {
  return queryClient.invalidateQueries({
    queryKey: experienceKeys.tabular.table(workspaceId, tabularId),
  });
}
