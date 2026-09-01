import { creApi, type DealDetail, type DealListContract, type DealListParams } from '@/lib/api/cre';

export function loadDealList(
  workspaceId: string,
  params: DealListParams = {},
): Promise<DealListContract> {
  return creApi.listDeals(workspaceId, params);
}

export function loadDeal(dealId: string): Promise<DealDetail> {
  return creApi.getDeal(dealId);
}
