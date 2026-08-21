import { get, post } from './client';
import type { ApiSchema } from './contract';

export type FirmPolicySet = ApiSchema<'PolicySetResponse'>;
export type FirmPolicyVersion = ApiSchema<'PolicyVersionResponse'>;
export type FirmPolicyVersionDetail = ApiSchema<'PolicyVersionDetailResponse'>;
export type FirmPolicyRule = ApiSchema<'PolicyRuleResponse'>;
export type DealPolicyEvaluation = ApiSchema<'PolicyEvaluationResponse'>;
export type DealPolicyException = ApiSchema<'PolicyExceptionResponse'>;

export const policyApi = {
  listSets: (workspaceId: string) =>
    get<FirmPolicySet[]>(`/workspaces/${workspaceId}/firm-policy-sets`),

  createSet: (workspaceId: string, body: ApiSchema<'PolicySetCreate'>) =>
    post<FirmPolicySet>(`/workspaces/${workspaceId}/firm-policy-sets`, body),

  createVersion: (
    workspaceId: string,
    policySetId: string,
    body: ApiSchema<'PolicyVersionCreate'>,
  ) => post<FirmPolicyVersion>(
    `/workspaces/${workspaceId}/firm-policy-sets/${policySetId}/versions`,
    body,
  ),

  listVersions: (workspaceId: string, policySetId: string) =>
    get<FirmPolicyVersion[]>(
      `/workspaces/${workspaceId}/firm-policy-sets/${policySetId}/versions`,
    ),

  getVersion: (workspaceId: string, policySetId: string, versionId: string) =>
    get<FirmPolicyVersionDetail>(
      `/workspaces/${workspaceId}/firm-policy-sets/${policySetId}/versions/${versionId}`,
    ),

  activateVersion: (
    workspaceId: string,
    policySetId: string,
    versionId: string,
    body: ApiSchema<'PolicyActivate'>,
  ) => post<FirmPolicyVersionDetail>(
    `/workspaces/${workspaceId}/firm-policy-sets/${policySetId}/versions/${versionId}/activate`,
    body,
  ),

  createRule: (
    workspaceId: string,
    policySetId: string,
    versionId: string,
    body: ApiSchema<'PolicyRuleCreate'>,
  ) => post<FirmPolicyRule>(
    `/workspaces/${workspaceId}/firm-policy-sets/${policySetId}/versions/${versionId}/rules`,
    body,
  ),

  listDealEvaluations: (dealId: string) =>
    get<DealPolicyEvaluation[]>(`/deals/${dealId}/policy-evaluations`),

  evaluateDeal: (dealId: string, body: ApiSchema<'DealPolicyEvaluationCreate'>) =>
    post<DealPolicyEvaluation>(`/deals/${dealId}/policy-evaluations`, body),

  requestException: (
    dealId: string,
    evaluationId: string,
    body: ApiSchema<'PolicyExceptionCreate'>,
  ) => post<DealPolicyException>(
    `/deals/${dealId}/policy-evaluations/${evaluationId}/exceptions`,
    body,
  ),

  listExceptions: (dealId: string, evaluationId: string) =>
    get<DealPolicyException[]>(
      `/deals/${dealId}/policy-evaluations/${evaluationId}/exceptions`,
    ),

  decideException: (
    dealId: string,
    evaluationId: string,
    exceptionId: string,
    body: ApiSchema<'PolicyExceptionDecision'>,
  ) => post<DealPolicyException>(
    `/deals/${dealId}/policy-evaluations/${evaluationId}/exceptions/${exceptionId}/decision`,
    body,
  ),
};
