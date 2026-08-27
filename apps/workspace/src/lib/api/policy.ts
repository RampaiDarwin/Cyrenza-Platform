import { del, get, patch, post } from './client';
import type { ApiSchema } from './contract';

export type FirmPolicySet = ApiSchema<'PolicySetResponse'>;
export type FirmPolicyVersion = ApiSchema<'PolicyVersionResponse'>;
export type FirmPolicyVersionDetail = ApiSchema<'PolicyVersionDetailResponse'>;
export type FirmPolicyRule = ApiSchema<'PolicyRuleResponse'>;
export type DealPolicyEvaluation = ApiSchema<'PolicyEvaluationResponse'>;
export type DealPolicyException = ApiSchema<'PolicyExceptionResponse'>;
export type FirmPolicyVersionComparison = ApiSchema<'PolicyVersionComparisonResponse'>;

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

  updateDraftVersion: (
    workspaceId: string,
    policySetId: string,
    versionId: string,
    body: ApiSchema<'PolicyVersionPatch'>,
  ) => patch<FirmPolicyVersionDetail>(
    `/workspaces/${workspaceId}/firm-policy-sets/${policySetId}/versions/${versionId}`,
    body,
  ),

  compareVersions: (
    workspaceId: string,
    policySetId: string,
    fromVersionId: string,
    toVersionId: string,
  ) => get<FirmPolicyVersionComparison>(
    `/workspaces/${workspaceId}/firm-policy-sets/${policySetId}/versions/${fromVersionId}/compare/${toVersionId}`,
  ),

  retireVersion: (
    workspaceId: string,
    policySetId: string,
    versionId: string,
    body: ApiSchema<'PolicyRetire'>,
  ) => post<FirmPolicyVersionDetail>(
    `/workspaces/${workspaceId}/firm-policy-sets/${policySetId}/versions/${versionId}/retire`,
    body,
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

  updateDraftRule: (
    workspaceId: string,
    policySetId: string,
    versionId: string,
    ruleId: string,
    body: ApiSchema<'PolicyRulePatch'>,
  ) => patch<FirmPolicyRule>(
    `/workspaces/${workspaceId}/firm-policy-sets/${policySetId}/versions/${versionId}/rules/${ruleId}`,
    body,
  ),

  deleteDraftRule: (
    workspaceId: string,
    policySetId: string,
    versionId: string,
    ruleId: string,
  ) => del<void>(
    `/workspaces/${workspaceId}/firm-policy-sets/${policySetId}/versions/${versionId}/rules/${ruleId}`,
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
