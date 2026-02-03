/**
 * Governance React Query Hooks
 * 
 * Data fetching hooks for approvals, audit, compliance, policies, and risks.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { governanceApi } from '@/lib/api';
import type {
  Approval,
  CreateApprovalRequest,
  ApprovalActionRequest,
  AuditLogFilters,
  AuditReportRequest,
  Policy,
  CreatePolicyRequest,
  ComplianceControl,
  Risk,
} from '@/lib/api/governance';

// =============================================================================
// QUERY KEYS
// =============================================================================

export const governanceKeys = {
  all: ['governance'] as const,
  // Approvals
  approvals: () => [...governanceKeys.all, 'approvals'] as const,
  approvalList: (status?: Approval['status']) => [...governanceKeys.approvals(), 'list', status] as const,
  // Audit
  audit: () => [...governanceKeys.all, 'audit'] as const,
  auditLogs: (filters?: AuditLogFilters) => [...governanceKeys.audit(), 'logs', filters] as const,
  // Compliance
  compliance: () => [...governanceKeys.all, 'compliance'] as const,
  frameworks: () => [...governanceKeys.compliance(), 'frameworks'] as const,
  framework: (id: string) => [...governanceKeys.compliance(), 'framework', id] as const,
  controls: (frameworkId: string) => [...governanceKeys.compliance(), 'controls', frameworkId] as const,
  // Policies
  policies: () => [...governanceKeys.all, 'policies'] as const,
  policyList: (filters?: { type?: string; status?: string }) => [...governanceKeys.policies(), 'list', filters] as const,
  policy: (id: string) => [...governanceKeys.policies(), 'detail', id] as const,
  // Risks
  risks: () => [...governanceKeys.all, 'risks'] as const,
  riskList: (filters?: { category?: string; status?: string }) => [...governanceKeys.risks(), 'list', filters] as const,
  risk: (id: string) => [...governanceKeys.risks(), 'detail', id] as const,
};

// =============================================================================
// APPROVAL QUERIES & MUTATIONS
// =============================================================================

/**
 * List approvals
 */
export function useApprovals(status?: Approval['status'], page = 1, pageSize = 20) {
  return useQuery({
    queryKey: governanceKeys.approvalList(status),
    queryFn: () => governanceApi.listApprovals(status, page, pageSize),
  });
}

/**
 * Create approval request
 */
export function useCreateApproval() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateApprovalRequest) => governanceApi.createApproval(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: governanceKeys.approvals() });
    },
  });
}

/**
 * Approve an approval request
 */
export function useApprove() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ approvalId, request }: { approvalId: string; request?: ApprovalActionRequest }) =>
      governanceApi.approve(approvalId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: governanceKeys.approvals() });
    },
  });
}

/**
 * Reject an approval request
 */
export function useReject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ approvalId, request }: { approvalId: string; request?: ApprovalActionRequest }) =>
      governanceApi.reject(approvalId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: governanceKeys.approvals() });
    },
  });
}

// =============================================================================
// AUDIT QUERIES & MUTATIONS
// =============================================================================

/**
 * Get audit logs
 */
export function useAuditLogs(filters?: AuditLogFilters) {
  return useQuery({
    queryKey: governanceKeys.auditLogs(filters),
    queryFn: () => governanceApi.getAuditLogs(filters),
  });
}

/**
 * Generate audit report
 */
export function useGenerateAuditReport() {
  return useMutation({
    mutationFn: (request: AuditReportRequest) => governanceApi.generateAuditReport(request),
  });
}

// =============================================================================
// COMPLIANCE QUERIES
// =============================================================================

/**
 * List compliance frameworks
 */
export function useComplianceFrameworks() {
  return useQuery({
    queryKey: governanceKeys.frameworks(),
    queryFn: () => governanceApi.listFrameworks(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Get compliance framework
 */
export function useComplianceFramework(frameworkId: string) {
  return useQuery({
    queryKey: governanceKeys.framework(frameworkId),
    queryFn: () => governanceApi.getFramework(frameworkId),
    enabled: !!frameworkId,
  });
}

/**
 * Get framework controls
 */
export function useComplianceControls(
  frameworkId: string,
  status?: ComplianceControl['status'],
  page = 1,
  pageSize = 50
) {
  return useQuery({
    queryKey: governanceKeys.controls(frameworkId),
    queryFn: () => governanceApi.getFrameworkControls(frameworkId, status, page, pageSize),
    enabled: !!frameworkId,
  });
}

// =============================================================================
// POLICY QUERIES & MUTATIONS
// =============================================================================

/**
 * List policies
 */
export function usePolicies(filters?: { type?: Policy['type']; status?: Policy['status'] }, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: governanceKeys.policyList(filters),
    queryFn: () => governanceApi.listPolicies(filters?.type, filters?.status, page, pageSize),
  });
}

/**
 * Get policy
 */
export function usePolicy(policyId: string) {
  return useQuery({
    queryKey: governanceKeys.policy(policyId),
    queryFn: () => governanceApi.getPolicy(policyId),
    enabled: !!policyId,
  });
}

/**
 * Create policy
 */
export function useCreatePolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreatePolicyRequest) => governanceApi.createPolicy(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: governanceKeys.policies() });
    },
  });
}

// =============================================================================
// RISK QUERIES
// =============================================================================

/**
 * List risks
 */
export function useRisks(
  filters?: { category?: Risk['category']; status?: Risk['status'] },
  page = 1,
  pageSize = 20
) {
  return useQuery({
    queryKey: governanceKeys.riskList(filters),
    queryFn: () => governanceApi.listRisks(filters?.category, filters?.status, page, pageSize),
  });
}

/**
 * Get risk
 */
export function useRisk(riskId: string) {
  return useQuery({
    queryKey: governanceKeys.risk(riskId),
    queryFn: () => governanceApi.getRisk(riskId),
    enabled: !!riskId,
  });
}
