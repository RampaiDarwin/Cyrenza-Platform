import {
  creApi,
  type TabularActivityContract,
  type TabularCommentContract,
  type TabularGridContract,
  type TabularReviewContract,
  type TabularRunContract,
} from '@/lib/api/cre';

export interface TabularReviewExperience {
  review: TabularReviewContract;
  grid: TabularGridContract;
  comments: TabularCommentContract[];
  activity: TabularActivityContract;
}

export interface TabularGridParams {
  offset?: number;
  limit?: number;
  search?: string;
}

export async function loadTabularReview(
  dealId: string,
  reviewId: string,
  gridParams: TabularGridParams = {},
): Promise<TabularReviewExperience> {
  const [review, grid, comments, activity] = await Promise.all([
    creApi.getTabularReview(dealId, reviewId),
    creApi.getTabularGrid(dealId, reviewId, gridParams),
    creApi.listTabularComments(dealId, reviewId),
    creApi.listTabularActivity(dealId, reviewId),
  ]);
  return { review, grid, comments, activity };
}

export function loadTabularRun(
  dealId: string,
  reviewId: string,
  runId: string,
): Promise<TabularRunContract> {
  return creApi.getTabularRun(dealId, reviewId, runId);
}
