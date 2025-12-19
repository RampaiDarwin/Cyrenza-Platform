import { callService } from './unified-service';
import type { WorkspaceSettings, Integration } from '../types/api.types';

/**
 * Settings Service
 * Handles workspace settings, member management, integrations, and billing
 */
export const settingsService = {
  // ==================== ORIGINAL ACTIONS (10) ====================

  /**
   * Get workspace settings
   */
  async get(workspace_id: string): Promise<WorkspaceSettings> {
    return (await callService('settings', { action: 'get', data: { workspace_id } })).data;
  },

  /**
   * Update workspace settings
   */
  async update(workspace_id: string, settings: {
    name?: string;
    description?: string;
    avatar?: string;
    timezone?: string;
    language?: string;
    theme?: 'light' | 'dark' | 'auto';
    notifications?: {
      email?: boolean;
      push?: boolean;
      slack?: boolean;
    };
    features?: {
      ai_agents?: boolean;
      wiki?: boolean;
      insights?: boolean;
      workflows?: boolean;
    };
  }): Promise<WorkspaceSettings> {
    return (await callService('settings', { action: 'update', data: { workspace_id, ...settings } })).data;
  },

  /**
   * Get workspace members
   */
  async getMembers(workspace_id: string): Promise<Array<{
    user_id: string;
    email: string;
    name: string;
    role: 'owner' | 'admin' | 'member' | 'viewer';
    joined_at: string;
    last_active?: string;
  }>> {
    return (await callService('settings', { action: 'get_members', data: { workspace_id } })).data;
  },

  /**
   * Add a member to the workspace
   */
  async addMember(workspace_id: string, data: {
    email: string;
    role: 'admin' | 'member' | 'viewer';
    send_invite?: boolean;
  }): Promise<{
    user_id: string;
    invite_sent: boolean;
  }> {
    return (await callService('settings', { action: 'add_member', data: { workspace_id, ...data } })).data;
  },

  /**
   * Remove a member from the workspace
   */
  async removeMember(workspace_id: string, user_id: string): Promise<{ success: boolean }> {
    return (await callService('settings', { action: 'remove_member', data: { workspace_id, user_id } })).data;
  },

  /**
   * Update a member's role
   */
  async updateMemberRole(workspace_id: string, user_id: string, role: 'admin' | 'member' | 'viewer'): Promise<{
    success: boolean;
  }> {
    return (await callService('settings', { action: 'update_member_role', data: { workspace_id, user_id, role } })).data;
  },

  /**
   * Get all integrations for the workspace
   */
  async getIntegrations(workspace_id: string): Promise<Integration[]> {
    return (await callService('settings', { action: 'list_integrations', data: { workspace_id } })).data;
  },

  /**
   * Connect a new integration
   */
  async connectIntegration(workspace_id: string, data: {
    provider: string;
    config: Record<string, any>;
    enabled?: boolean;
  }): Promise<Integration> {
    return (await callService('settings', { action: 'connect_integration', data: { workspace_id, ...data } })).data;
  },

  /**
   * Disconnect an integration
   */
  async disconnectIntegration(workspace_id: string, integration_id: string): Promise<{ success: boolean }> {
    return (await callService('settings', { action: 'disconnect_integration', data: { workspace_id, integration_id } })).data;
  },

  /**
   * Get billing information and usage
   */
  async getBilling(workspace_id: string): Promise<{
    plan: string;
    status: 'active' | 'trial' | 'expired' | 'cancelled';
    usage: {
      ai_calls: number;
      storage_mb: number;
      members: number;
    };
    limits: {
      ai_calls: number;
      storage_mb: number;
      members: number;
    };
    billing_cycle_start: string;
    billing_cycle_end: string;
    next_invoice_date?: string;
  }> {
    return (await callService('settings', { action: 'get_billing', data: { workspace_id } })).data;
  },

  // ==================== NEW: AI EMPLOYEE ACTIONS (8) ====================

  /**
   * Configure AI Employees for workspace
   * Set up which agents are available and their permissions
   */
  async configureAgents(
    workspace_id: string,
    config: {
      enabled_agents?: string[];
      disabled_agents?: string[];
      agent_permissions?: Record<string, {
        can_access_documents?: boolean;
        can_create_content?: boolean;
        can_execute_workflows?: boolean;
        allowed_industries?: string[];
      }>;
      auto_assignment_rules?: Array<{
        trigger: string;
        agent_id: string;
        conditions: any;
      }>;
    }
  ): Promise<{
    configured_agents: number;
    active_agents: string[];
    configuration: any;
  }> {
    return (await callService('settings', {
      action: 'configure_agents',
      data: { workspace_id, ...config }
    })).data;
  },

  /**
   * Get agent usage statistics
   * View AI Employee usage, costs, and performance metrics
   */
  async getAgentUsageStats(
    workspace_id: string,
    time_range?: { start: string; end: string }
  ): Promise<{
    total_executions: number;
    total_cost: number;
    usage_by_agent: Array<{
      agent_id: string;
      agent_name: string;
      executions: number;
      success_rate: number;
      avg_duration: string;
      cost: number;
    }>;
    usage_by_user: Array<{
      user_id: string;
      user_name: string;
      executions: number;
      cost: number;
    }>;
    trending_agents: string[];
    cost_breakdown: Record<string, number>;
  }> {
    return (await callService('settings', {
      action: 'get_agent_usage_stats',
      data: { workspace_id, time_range }
    })).data;
  },

  /**
   * Set agent usage limits
   * Configure spending limits and execution quotas for AI Employees
   */
  async setAgentLimits(
    workspace_id: string,
    limits: {
      monthly_budget?: number;
      daily_execution_limit?: number;
      per_agent_limits?: Record<string, {
        daily_executions?: number;
        monthly_cost?: number;
      }>;
      per_user_limits?: Record<string, {
        daily_executions?: number;
        monthly_cost?: number;
      }>;
      auto_pause_on_limit?: boolean;
      alert_thresholds?: {
        budget_warning_percentage?: number;
        execution_warning_percentage?: number;
      };
    }
  ): Promise<{
    limits_applied: any;
    current_usage: any;
    alerts_configured: boolean;
  }> {
    return (await callService('settings', {
      action: 'set_agent_limits',
      data: { workspace_id, ...limits }
    })).data;
  },

  /**
   * Optimize workspace with AI
   * Agent analyzes workspace and suggests optimization strategies
   */
  async optimizeWorkspaceWithAgent(
    workspace_id: string,
    agent_id: string,
    optimization_areas?: string[]
  ): Promise<{
    current_state: {
      efficiency_score: number;
      cost_efficiency: number;
      member_utilization: number;
      agent_utilization: number;
    };
    recommendations: Array<{
      category: 'cost' | 'performance' | 'organization' | 'workflow';
      title: string;
      description: string;
      impact: {
        cost_savings?: string;
        time_savings?: string;
        efficiency_gain?: string;
      };
      effort: 'low' | 'medium' | 'high';
      priority: number;
      implementation_steps: string[];
    }>;
    quick_wins: string[];
    long_term_improvements: string[];
    execution_id: string;
  }> {
    return (await callService('settings', {
      action: 'optimize_workspace_with_agent',
      data: { workspace_id, agent_id, optimization_areas }
    })).data;
  },

  /**
   * Generate workspace report with AI
   * Agent creates comprehensive workspace analytics report
   */
  async generateWorkspaceReportWithAgent(
    workspace_id: string,
    agent_id: string,
    report_config: {
      report_type: 'usage' | 'performance' | 'cost' | 'comprehensive';
      time_period: { start: string; end: string };
      include_sections?: string[];
      format?: 'pdf' | 'html' | 'markdown';
    }
  ): Promise<{
    report: {
      id: string;
      title: string;
      generated_at: string;
      sections: Array<{
        title: string;
        content: string;
        charts?: any[];
        tables?: any[];
      }>;
      executive_summary: string;
      key_metrics: Record<string, any>;
    };
    download_url?: string;
    insights: string[];
    execution_id: string;
  }> {
    return (await callService('settings', {
      action: 'generate_workspace_report_with_agent',
      data: { workspace_id, agent_id, report_config }
    })).data;
  },

  /**
   * Setup agent automation with AI
   * Configure automated agent triggers and workflows
   */
  async setupAgentAutomation(
    workspace_id: string,
    automation_config: {
      name: string;
      trigger: {
        type: 'schedule' | 'event' | 'threshold' | 'manual';
        config: any;
      };
      agent_id: string;
      action: {
        type: string;
        parameters: any;
      };
      conditions?: Array<{
        field: string;
        operator: string;
        value: any;
      }>;
      enabled?: boolean;
    }
  ): Promise<{
    automation_id: string;
    status: 'active' | 'paused' | 'error';
    next_execution?: string;
    configuration: any;
  }> {
    return (await callService('settings', {
      action: 'setup_agent_automation',
      data: { workspace_id, ...automation_config }
    })).data;
  },

  /**
   * Get agent recommendations for workspace
   * AI suggests which agents to enable based on workspace activity
   */
  async getAgentRecommendations(
    workspace_id: string,
    context?: {
      industry?: string;
      team_size?: number;
      primary_use_cases?: string[];
      current_challenges?: string[];
    }
  ): Promise<{
    recommended_agents: Array<{
      agent_id: string;
      agent_name: string;
      industry: string;
      capabilities: string[];
      match_score: number;
      reasoning: string;
      estimated_value: {
        time_saved_per_week?: string;
        cost_efficiency?: string;
        use_cases?: string[];
      };
      setup_difficulty: 'easy' | 'medium' | 'advanced';
    }>;
    prioritization_rationale: string;
    implementation_roadmap: Array<{
      phase: number;
      agent_ids: string[];
      focus: string;
      estimated_time: string;
    }>;
  }> {
    return (await callService('settings', {
      action: 'get_agent_recommendations',
      data: { workspace_id, context }
    })).data;
  },

  /**
   * Audit workspace activity with AI
   * Agent reviews workspace activity for security, compliance, and optimization
   */
  async auditWorkspaceWithAgent(
    workspace_id: string,
    agent_id: string,
    audit_scope: {
      audit_type: 'security' | 'compliance' | 'usage' | 'performance' | 'comprehensive';
      time_range?: { start: string; end: string };
      focus_areas?: string[];
      compliance_standards?: string[];
    }
  ): Promise<{
    audit_report: {
      id: string;
      type: string;
      conducted_at: string;
      overall_score: number;
      status: 'passed' | 'warning' | 'failed';
    };
    findings: Array<{
      category: string;
      severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
      title: string;
      description: string;
      evidence: any[];
      remediation_steps: string[];
      compliance_impact?: string;
    }>;
    summary: string;
    recommendations: string[];
    action_items: Array<{
      priority: number;
      item: string;
      owner?: string;
      due_date?: string;
    }>;
    execution_id: string;
  }> {
    return (await callService('settings', {
      action: 'audit_workspace_with_agent',
      data: { workspace_id, agent_id, audit_scope }
    })).data;
  },

};
