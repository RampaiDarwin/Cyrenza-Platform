import { get, patch, post } from './client';
import type { ApiSchema } from './contract';

export type PropertyPerformancePeriod = ApiSchema<'PerformancePeriodResponse'>;
export type PropertyCovenant = ApiSchema<'CovenantResponse'>;
export type PropertyCovenantResult = ApiSchema<'CovenantResultResponse'>;
export type PropertyAssetEvent = ApiSchema<'AssetEventResponse'>;
export type PropertyMilestone = ApiSchema<'MilestoneResponse'>;
export type PropertySurveillanceReview = ApiSchema<'SurveillanceResponse'>;
export type PropertyLifecycleDeal = ApiSchema<'LifecycleDealResponse'>;

export const propertyPerformanceApi = {
  listPeriods: (propertyId: string) =>
    get<PropertyPerformancePeriod[]>(`/properties/${propertyId}/performance-periods`),

  createPeriod: (propertyId: string, body: ApiSchema<'PerformancePeriodCreate'>) =>
    post<PropertyPerformancePeriod>(`/properties/${propertyId}/performance-periods`, body),

  approvePeriod: (propertyId: string, periodId: string) =>
    post<PropertyPerformancePeriod>(`/properties/${propertyId}/performance-periods/${periodId}/approve`),

  testCovenants: (propertyId: string, periodId: string) =>
    post<PropertyCovenantResult[]>(
      `/properties/${propertyId}/performance-periods/${periodId}/covenant-tests`,
    ),

  listCovenants: (propertyId: string) =>
    get<PropertyCovenant[]>(`/properties/${propertyId}/covenants`),

  createCovenant: (propertyId: string, body: ApiSchema<'CovenantCreate'>) =>
    post<PropertyCovenant>(`/properties/${propertyId}/covenants`, body),

  listAssetEvents: (propertyId: string) =>
    get<PropertyAssetEvent[]>(`/properties/${propertyId}/asset-events`),

  createAssetEvent: (propertyId: string, body: ApiSchema<'AssetEventCreate'>) =>
    post<PropertyAssetEvent>(`/properties/${propertyId}/asset-events`, body),

  listMilestones: (propertyId: string) =>
    get<PropertyMilestone[]>(`/properties/${propertyId}/business-plan-milestones`),

  createMilestone: (propertyId: string, body: ApiSchema<'MilestoneCreate'>) =>
    post<PropertyMilestone>(`/properties/${propertyId}/business-plan-milestones`, body),

  updateMilestone: (
    propertyId: string,
    milestoneId: string,
    body: ApiSchema<'MilestoneUpdate'>,
  ) => patch<PropertyMilestone>(
    `/properties/${propertyId}/business-plan-milestones/${milestoneId}`,
    body,
  ),

  listSurveillance: (propertyId: string) =>
    get<PropertySurveillanceReview[]>(`/properties/${propertyId}/surveillance-reviews`),

  runSurveillance: (propertyId: string, body: ApiSchema<'SurveillanceCreate'>) =>
    post<PropertySurveillanceReview>(`/properties/${propertyId}/surveillance-reviews`, body),

  openLifecycleDeal: (
    propertyId: string,
    reviewId: string,
    body: ApiSchema<'LifecycleDealCreate'>,
  ) => post<PropertyLifecycleDeal>(
    `/properties/${propertyId}/surveillance-reviews/${reviewId}/lifecycle-deal`,
    body,
  ),
};
