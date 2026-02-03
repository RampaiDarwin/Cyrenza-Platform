/**
 * Cyrenza Governance API
 * 
 * Approvals, audit, compliance, policies, and risk management endpoints.
 * Backend: /v1/governance/*
 */

import { get, post } from './client';

// =============================================================================
// TYPES
// =============================================================================

// Approvals
export interface Approval {
  id: string;
  type: 'workflow' | 'access' | 'change' | 'expense' | 'custom';
  title: string;
  description?: string;
  requester_id: string;
  requester_name: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';
  resource_type?: string;
  resource_id?: string;
  metadata?: Record<string, unknown>;
  approvers: ApprovalApprover[];
  comments?: ApprovalComment[];
  created_at: string;
  updated_at: string;
  resolved_at?: string;
  due_date?: string;
}

export interface ApprovalApprover {
  user_id: string;
  user_name: string;
  user_email: string;
  status: 'pending' | 'approved' | 'rejected';
  responded_at?: string;
  comment?: string;
}

export interface ApprovalComment {
  id: string;
  user_id: string;
  user_name: string;
  content: string;
  created_at: string;
}

export interface CreateApprovalRequest {
  type: Approval['type'];
  title: string;
  description?: string;
  priority?: Approval['priority'];
  resource_type?: string;
  resource_id?: string;
  approver_ids: string[];
  due_date?: string;
  metadata?: Record<string, unknown>;
}

export interface ApprovalActionRequest {
  comment?: string;
}

// Audit
export interface AuditLog {
  id: string;
  event_type: string;
  actor_id: string;
  actor_name: string;
  actor_email: string;
  resource_type: string;
  resource_id: string;
  resource_name?: string;
  action: string;
  changes?: Record<string, { old: unknown; new: unknown }>;
  ip_address?: string;
  user_agent?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface AuditLogFilters {
  event_type?: string;
  actor_id?: string;
  resource_type?: string;
  resource_id?: string;
  action?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  page_size?: number;
}

export interface AuditReportRequest {
  title: string;
  start_date: string;
  end_date: string;
  filters?: Omit<AuditLogFilters, 'page' | 'page_size' | 'start_date' | 'end_date'>;
  format?: 'pdf' | 'csv' | 'json';
  include_details?: boolean;
}

export interface AuditReport {
  id: string;
  title: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
  download_url?: string;
  stats?: {
    total_events: number;
    events_by_type: Record<string, number>;
    events_by_actor: Record<string, number>;
  };
  created_at: string;
  completed_at?: string;
}

// Compliance
export interface ComplianceFramework {
  id: string;
  name: string;
  description: string;
  version: string;
  category: 'security' | 'privacy' | 'financial' | 'industry' | 'custom';
  status: 'active' | 'draft' | 'archived';
  control_count: number;
  compliant_count: number;
  compliance_score: number;
  last_assessed_at?: string;
  metadata?: Record<string, unknown>;
}

export interface ComplianceControl {
  id: string;
  framework_id: string;
  control_id: string;
  name: string;
  description: string;
  category: string;
  status: 'compliant' | 'non_compliant' | 'partial' | 'not_applicable' | 'not_assessed';
  severity: 'low' | 'medium' | 'high' | 'critical';
  evidence?: ComplianceEvidence[];
  remediation?: string;
  owner_id?: string;
  due_date?: string;
  last_assessed_at?: string;
}

export interface ComplianceEvidence {
  id: string;
  type: 'document' | 'screenshot' | 'log' | 'attestation';
  title: string;
  description?: string;
  file_id?: string;
  url?: string;
  uploaded_by: string;
  uploaded_at: string;
}

// Policies
export interface Policy {
  id: string;
  name: string;
  description: string;
  type: 'security' | 'data' | 'access' | 'usage' | 'custom';
  status: 'active' | 'draft' | 'archived';
  priority: number;
  rules: PolicyRule[];
  scope?: PolicyScope;
  enforcement: 'enforce' | 'audit' | 'disabled';
  created_by: string;
  created_at: string;
  updated_at: string;
  last_triggered_at?: string;
  trigger_count?: number;
}

export interface PolicyRule {
  id: string;
  condition: PolicyCondition;
  action: PolicyAction;
  enabled: boolean;
}

export interface PolicyCondition {
  type: string;
  operator: 'equals' | 'contains' | 'matches' | 'greater_than' | 'less_than' | 'in' | 'not_in';
  value: unknown;
  field?: string;
}

export interface PolicyAction {
  type: 'block' | 'warn' | 'log' | 'notify' | 'require_approval';
  config?: Record<string, unknown>;
}

export interface PolicyScope {
  workspaces?: string[];
  users?: string[];
  groups?: string[];
  resources?: string[];
}

export interface CreatePolicyRequest {
  name: string;
  description?: string;
  type: Policy['type'];
  rules: Omit<PolicyRule, 'id'>[];
  scope?: PolicyScope;
  enforcement?: Policy['enforcement'];
}

export interface UpdatePolicyRequest {
  name?: string;
  description?: string;
  rules?: PolicyRule[];
  scope?: PolicyScope;
  enforcement?: Policy['enforcement'];
}

// Risks
export interface Risk {
  id: string;
  title: string;
  description: string;
  category: 'security' | 'operational' | 'compliance' | 'financial' | 'reputational';
  status: 'identified' | 'assessed' | 'mitigating' | 'accepted' | 'closed';
  severity: 'low' | 'medium' | 'high' | 'critical';
  likelihood: 'rare' | 'unlikely' | 'possible' | 'likely' | 'almost_certain';
  impact: 'negligible' | 'minor' | 'moderate' | 'major' | 'severe';
  risk_score: number;
  owner_id?: string;
  owner_name?: string;
  mitigation_plan?: string;
  mitigating_controls?: string[];
  identified_at: string;
  due_date?: string;
  resolved_at?: string;
  metadata?: Record<string, unknown>;
}

// Paginated Response
interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

// =============================================================================
// API
// =============================================================================

export const governanceApi = {
  // ===========================================================================
  // APPROVALS
  // ===========================================================================

  /**
   * List approvals
   * GET /governance/approvals
   */
  async listApprovals(
    status?: Approval['status'],
    page = 1,
    pageSize = 20
  ): Promise<PaginatedResponse<Approval>> {
    return get('/governance/approvals', { status, page, page_size: pageSize });
  },

  /**
   * Create approval request
   * POST /governance/approvals
   */
  async createApproval(request: CreateApprovalRequest): Promise<Approval> {
    return post<Approval>('/governance/approvals', request);
  },

  /**
   * Approve an approval request
   * POST /governance/approvals/{approval_id}/approve
   */
  async approve(approvalId: string, request?: ApprovalActionRequest): Promise<Approval> {
    return post<Approval>(`/governance/approvals/${approvalId}/approve`, request || {});
  },

  /**
   * Reject an approval request
   * POST /governance/approvals/{approval_id}/reject
   */
  async reject(approvalId: string, request?: ApprovalActionRequest): Promise<Approval> {
    return post<Approval>(`/governance/approvals/${approvalId}/reject`, request || {});
  },

  // ===========================================================================
  // AUDIT
  // ===========================================================================

  /**
   * Get audit logs
   * GET /governance/audit/logs
   */
  async getAuditLogs(filters?: AuditLogFilters): Promise<PaginatedResponse<AuditLog>> {
    return get('/governance/audit/logs', filters as Record<string, unknown>);
  },

  /**
   * Generate audit report
   * POST /governance/audit/reports
   */
  async generateAuditReport(request: AuditReportRequest): Promise<AuditReport> {
    return post<AuditReport>('/governance/audit/reports', request);
  },

  // ===========================================================================
  // COMPLIANCE
  // ===========================================================================

  /**
   * List compliance frameworks
   * GET /governance/compliance
   */
  async listFrameworks(): Promise<PaginatedResponse<ComplianceFramework>> {
    return get('/governance/compliance');
  },

  /**
   * Get compliance framework
   * GET /governance/compliance/{framework}
   */
  async getFramework(frameworkId: string): Promise<ComplianceFramework> {
    return get<ComplianceFramework>(`/governance/compliance/${frameworkId}`);
  },

  /**
   * Get framework controls
   * GET /governance/compliance/{framework}/controls
   */
  async getFrameworkControls(
    frameworkId: string,
    status?: ComplianceControl['status'],
    page = 1,
    pageSize = 50
  ): Promise<PaginatedResponse<ComplianceControl>> {
    return get(`/governance/compliance/${frameworkId}/controls`, {
      status,
      page,
      page_size: pageSize,
    });
  },

  // ===========================================================================
  // POLICIES
  // ===========================================================================

  /**
   * List policies
   * GET /governance/policies
   */
  async listPolicies(
    type?: Policy['type'],
    status?: Policy['status'],
    page = 1,
    pageSize = 20
  ): Promise<PaginatedResponse<Policy>> {
    return get('/governance/policies', { type, status, page, page_size: pageSize });
  },

  /**
   * Get policy
   * GET /governance/policies/{policy_id}
   */
  async getPolicy(policyId: string): Promise<Policy> {
    return get<Policy>(`/governance/policies/${policyId}`);
  },

  /**
   * Create policy
   * POST /governance/policies
   */
  async createPolicy(request: CreatePolicyRequest): Promise<Policy> {
    return post<Policy>('/governance/policies', request);
  },

  // ===========================================================================
  // RISKS
  // ===========================================================================

  /**
   * List risks
   * GET /governance/risks
   */
  async listRisks(
    category?: Risk['category'],
    status?: Risk['status'],
    page = 1,
    pageSize = 20
  ): Promise<PaginatedResponse<Risk>> {
    return get('/governance/risks', { category, status, page, page_size: pageSize });
  },

  /**
   * Get risk
   * GET /governance/risks/{risk_id}
   */
  async getRisk(riskId: string): Promise<Risk> {
    return get<Risk>(`/governance/risks/${riskId}`);
  },
};
