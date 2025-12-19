/**
 * Agents Service - AI Employee Management
 * 
 * Complete service for interacting with Cyrenza's 62 AI Knowledge Workers.
 * This is the PRIMARY service for AI employee functionality.
 * 
 * @module agents.service
 */

import { callService } from './unified-service';

/**
 * Agent Types (62 AI Knowledge Workers across 8 industries)
 */
export type AgentIndustry = 
  | 'finance'
  | 'legal'
  | 'business_consulting'
  | 'insurance'
  | 'marketing'
  | 'consulting'
  | 'commercial_real_estate'
  | 'real_estate';

export type AgentCapability =
  | 'document_generation'
  | 'data_analysis'
  | 'research'
  | 'writing'
  | 'planning'
  | 'strategy'
  | 'compliance'
  | 'risk_assessment'
  | 'financial_modeling'
  | 'contract_review'
  | 'market_analysis'
  | 'content_creation'
  | 'workflow_automation';

export interface Agent {
  id: string;
  name: string;
  agent_type: string;
  industry: AgentIndustry;
  capabilities: AgentCapability[];
  specializations: string[];
  description: string;
  status: 'active' | 'busy' | 'idle' | 'offline';
  performance_score?: number;
  tasks_completed?: number;
  success_rate?: number;
}

export interface AgentExecutionRequest {
  agent_id: string;
  task_data: {
    task_type: string;
    description: string;
    context?: Record<string, any>;
    workspace_id?: string;
    project_id?: string;
    canvas_id?: string;
  };
  context?: {
    workspace_id?: string;
    workspace_page?: string;
    available_tools?: string[];
    user_preferences?: Record<string, any>;
  };
  options?: {
    use_wiki_first?: boolean;
    require_citations?: boolean;
    max_execution_time?: number;
    priority?: 'low' | 'normal' | 'high' | 'urgent';
  };
}

export interface AgentExecutionStatus {
  execution_id: string;
  agent_id: string;
  agent_name: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';
  progress: number;
  current_step?: string;
  result?: any;
  error?: string;
  started_at?: string;
  completed_at?: string;
  estimated_completion?: string;
}

export interface MultiAgentTask {
  agent_ids: string[];
  task_config: {
    task_type: string;
    description: string;
    agent_roles?: Record<string, string>;
    coordination_strategy?: 'sequential' | 'parallel' | 'collaborative';
    context?: Record<string, any>;
  };
  options?: {
    timeout?: number;
    fail_on_single_agent_error?: boolean;
  };
}

export interface AgentTeam {
  team_id: string;
  name: string;
  agent_ids: string[];
  roles: Record<string, string>;
  coordination_strategy: 'sequential' | 'parallel' | 'collaborative';
  created_at: string;
}

/**
 * Agents Service
 * 
 * Primary service for all AI Employee operations
 */
export const agentsService = {
  // ==================== Discovery & Registry ====================
  
  /**
   * List all available AI employees
   * @param filters - Optional filters (industry, capability, status)
   */
  async listAllAgents(filters?: {
    industry?: AgentIndustry;
    capability?: AgentCapability;
    status?: string;
    search?: string;
  }): Promise<Agent[]> {
    const response = await callService('agents', { 
      action: 'list',
      data: filters || {}
    });
    return response.data?.agents || [];
  },

  /**
   * Get detailed information about a specific agent
   * @param agent_id - Agent identifier
   */
  async getAgent(agent_id: string): Promise<Agent> {
    const response = await callService('agents', { 
      action: 'get',
      data: { agent_id }
    });
    return response.data?.agent!;
  },

  /**
   * Search for agents by query
   * @param query - Search query (name, capability, specialization)
   * @param industry - Optional industry filter
   * @param capabilities - Optional capability filters
   */
  async searchAgents(
    query: string,
    industry?: AgentIndustry,
    capabilities?: AgentCapability[]
  ): Promise<Agent[]> {
    const response = await callService<{ agents: Agent[] }>(
      'agents',
      { action: 'search', data: { query, industry, capabilities } }
    );
    return response.data?.agents || [];
  },

  /**
   * Get all agents for a specific industry
   * @param industry - Industry type
   */
  async getAgentsByIndustry(industry: AgentIndustry): Promise<Agent[]> {
    const response = await callService<{ agents: Agent[] }>(
      'agents',
      { action: 'get_by_industry', data: { industry } }
    );
    return response.data?.agents || [];
  },

  /**
   * Get agents that have a specific capability
   * @param capability - Capability to filter by
   */
  async getAgentsByCapability(capability: AgentCapability): Promise<Agent[]> {
    const response = await callService<{ agents: Agent[] }>(
      'agents',
      { action: 'get_by_capability', data: { capability } }
    );
    return response.data?.agents || [];
  },

  /**
   * Get recommended agents based on context
   * @param context - Current workspace context
   */
  async getRecommendedAgents(context: {
    workspace_id?: string;
    project_id?: string;
    task_type?: string;
    recent_activity?: string[];
  }): Promise<Agent[]> {
    const response = await callService<{ agents: Agent[] }>(
      'agents',
      { action: 'get_recommended', data: context }
    );
    return response.data?.agents || [];
  },

  // ==================== Execution & Status ====================

  /**
   * Execute an AI agent with a task
   * @param request - Agent execution request
   */
  async executeAgent(request: AgentExecutionRequest): Promise<{
    execution_id: string;
    status: string;
    message: string;
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'execute', data: request }
    );
    return response.data;
  },

  /**
   * Execute multiple agents collaboratively
   * @param task - Multi-agent task configuration
   */
  async executeMultiAgentTask(task: MultiAgentTask): Promise<{
    execution_id: string;
    agent_executions: Record<string, string>;
    status: string;
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'execute_multi', data: task }
    );
    return response.data;
  },

  /**
   * Get the current status of an agent execution
   * @param execution_id - Execution identifier
   */
  async getExecutionStatus(execution_id: string): Promise<AgentExecutionStatus> {
    const response = await callService<{ status: AgentExecutionStatus }>(
      'agents',
      { action: 'get_execution_status', data: { execution_id } }
    );
    return response.data?.status!;
  },

  /**
   * Get execution history for a workspace
   * @param workspace_id - Workspace identifier
   * @param filters - Optional filters
   */
  async getExecutionHistory(
    workspace_id: string,
    filters?: {
      agent_id?: string;
      status?: string;
      date_from?: string;
      date_to?: string;
      limit?: number;
    }
  ): Promise<AgentExecutionStatus[]> {
    const response = await callService<{ executions: AgentExecutionStatus[] }>(
      'agents',
      { action: 'get_execution_history', data: { workspace_id, ...filters } }
    );
    return response.data?.executions || [];
  },

  /**
   * Cancel a running agent execution
   * @param execution_id - Execution identifier
   */
  async cancelExecution(execution_id: string): Promise<{ success: boolean; message: string }> {
    const response = await callService<any>(
      'agents',
      { action: 'cancel_execution', data: { execution_id } }
    );
    return response.data;
  },

  /**
   * Retry a failed agent execution
   * @param execution_id - Execution identifier
   */
  async retryExecution(execution_id: string): Promise<{
    new_execution_id: string;
    status: string;
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'retry_execution', data: { execution_id } }
    );
    return response.data;
  },

  /**
   * Pause a running agent execution
   * @param execution_id - Execution identifier
   */
  async pauseExecution(execution_id: string): Promise<{ success: boolean; message: string }> {
    const response = await callService<any>(
      'agents',
      { action: 'pause_execution', data: { execution_id } }
    );
    return response.data;
  },

  // ==================== Task Queue ====================

  /**
   * Get the task queue for a specific agent
   * @param agent_id - Agent identifier
   */
  async getAgentQueue(agent_id: string): Promise<{
    queue_length: number;
    tasks: any[];
    estimated_wait_time?: number;
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'get_queue', data: { agent_id } }
    );
    return response.data;
  },

  /**
   * Get all agent tasks for a workspace
   * @param workspace_id - Workspace identifier
   */
  async getWorkspaceAgentTasks(workspace_id: string): Promise<{
    active_tasks: any[];
    queued_tasks: any[];
    completed_tasks: any[];
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'get_workspace_tasks', data: { workspace_id } }
    );
    return response.data;
  },

  /**
   * Prioritize a task in the queue
   * @param task_id - Task identifier
   * @param priority - New priority level
   */
  async prioritizeTask(
    task_id: string,
    priority: 'low' | 'normal' | 'high' | 'urgent'
  ): Promise<{ success: boolean; message: string }> {
    const response = await callService<any>(
      'agents',
      { action: 'prioritize_task', data: { task_id, priority } }
    );
    return response.data;
  },

  /**
   * Assign a task to a specific agent
   * @param task_id - Task identifier
   * @param agent_id - Agent identifier
   */
  async assignTask(task_id: string, agent_id: string): Promise<{
    success: boolean;
    execution_id: string;
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'assign_task', data: { task_id, agent_id } }
    );
    return response.data;
  },

  // ==================== Context & State ====================

  /**
   * Get agent's current context for a workspace
   * @param agent_id - Agent identifier
   * @param workspace_id - Workspace identifier
   */
  async getAgentContext(agent_id: string, workspace_id: string): Promise<{
    context: Record<string, any>;
    last_updated: string;
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'get_context', data: { agent_id, workspace_id } }
    );
    return response.data;
  },

  /**
   * Update agent's context
   * @param agent_id - Agent identifier
   * @param context - Context data to update
   */
  async updateAgentContext(
    agent_id: string,
    context: Record<string, any>
  ): Promise<{ success: boolean }> {
    const response = await callService<any>(
      'agents',
      { action: 'update_context', data: { agent_id, context } }
    );
    return response.data;
  },

  /**
   * Get agent's memory/learning data
   * @param agent_id - Agent identifier
   * @param workspace_id - Workspace identifier
   */
  async getAgentMemory(agent_id: string, workspace_id: string): Promise<{
    memory: any[];
    patterns_learned: string[];
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'get_memory', data: { agent_id, workspace_id } }
    );
    return response.data;
  },

  /**
   * Clear agent's memory for a workspace
   * @param agent_id - Agent identifier
   * @param workspace_id - Workspace identifier
   */
  async clearAgentMemory(agent_id: string, workspace_id: string): Promise<{
    success: boolean;
    message: string;
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'clear_memory', data: { agent_id, workspace_id } }
    );
    return response.data;
  },

  // ==================== Collaboration ====================

  /**
   * Create a team of agents for collaborative tasks
   * @param agent_ids - Array of agent identifiers
   * @param team_config - Team configuration
   */
  async createAgentTeam(
    agent_ids: string[],
    team_config: {
      name: string;
      roles?: Record<string, string>;
      coordination_strategy?: 'sequential' | 'parallel' | 'collaborative';
      workspace_id: string;
    }
  ): Promise<AgentTeam> {
    const response = await callService<{ team: AgentTeam }>(
      'agents',
      { action: 'create_team', data: { agent_ids, ...team_config } }
    );
    return response.data?.team!;
  },

  /**
   * Coordinate agents in a team to work on a task
   * @param team_id - Team identifier
   * @param task - Task description
   */
  async coordinateAgents(
    team_id: string,
    task: {
      description: string;
      context?: Record<string, any>;
      priority?: string;
    }
  ): Promise<{
    execution_id: string;
    team_execution_ids: Record<string, string>;
    status: string;
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'coordinate_team', data: { team_id, task } }
    );
    return response.data;
  },

  /**
   * Get progress of a team execution
   * @param team_id - Team identifier
   */
  async getTeamProgress(team_id: string): Promise<{
    overall_progress: number;
    agent_progress: Record<string, number>;
    status: string;
    current_phase?: string;
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'get_team_progress', data: { team_id } }
    );
    return response.data;
  },

  // ==================== Analytics ====================

  /**
   * Get performance metrics for an agent
   * @param agent_id - Agent identifier
   * @param timeframe - Timeframe for metrics (e.g., "7d", "30d", "90d")
   */
  async getAgentPerformanceMetrics(
    agent_id: string,
    timeframe?: string
  ): Promise<{
    tasks_completed: number;
    success_rate: number;
    average_execution_time: number;
    quality_score: number;
    user_satisfaction: number;
    trends: Record<string, any>;
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'get_performance_metrics', data: { agent_id, timeframe: timeframe || '30d' } }
    );
    return response.data;
  },

  // ==================== NEW: CAPABILITY-SPECIFIC ACTIONS (15) - Phase 2.5 ====================

  /**
   * Execute specific capability directly
   * Invoke one of the 16 core capabilities or 4 advanced capabilities
   * @param agent_id - Agent to execute capability
   * @param capability - Capability name (e.g., 'EXTRACT_PARSE_DATA', 'COMPLIANCE_STANDARDS_CHECK')
   * @param input_data - Input data for the capability
   */
  async executeCapability(
    agent_id: string,
    capability: string,
    input_data: {
      context?: string;
      documents?: string[];
      parameters?: Record<string, any>;
      workspace_id?: string;
    }
  ): Promise<{
    result: any;
    capability_used: string;
    confidence: number;
    execution_id: string;
    metadata: Record<string, any>;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'execute_capability',
        data: {
          agent_id,
          capability,
          input_data,
        }
      }
    );
    return response.data;
  },

  /**
   * Search agents by multiple capabilities
   * Find agents that have ALL specified capabilities
   * @param capabilities - Array of capability names
   * @param filters - Additional filters (industry, etc.)
   */
  async getAgentsByMultipleCapabilities(
    capabilities: string[],
    filters?: {
      industry?: string;
      min_confidence?: number;
      workspace_id?: string;
    }
  ): Promise<Array<Agent & {
    matching_capabilities: string[];
    capability_scores: Record<string, number>;
  }>> {
    const response = await callService<any>(
      'agents',
      {
        action: 'get_agents_by_multiple_capabilities',
        data: {
          capabilities,
          filters,
        }
      }
    );
    return response.data;
  },

  /**
   * Get performance metrics for specific capability
   * Track how well an agent performs a particular capability
   * @param agent_id - Agent identifier
   * @param capability - Capability name
   * @param timeframe - Time period for metrics
   */
  async getCapabilityPerformance(
    agent_id: string,
    capability: string,
    timeframe?: string
  ): Promise<{
    capability: string;
    executions: number;
    success_rate: number;
    avg_execution_time: number;
    accuracy_score: number;
    usage_trend: Array<{ date: string; count: number }>;
    common_use_cases: string[];
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'get_capability_performance',
        data: {
          agent_id,
          capability,
          timeframe: timeframe || '30d',
        }
      }
    );
    return response.data;
  },

  /**
   * Recommend capability for a task
   * AI suggests which capability and agent to use
   * @param task_description - Natural language task description
   * @param context - Additional context
   */
  async recommendCapabilityForTask(
    task_description: string,
    context?: {
      workspace_id?: string;
      industry?: string;
      priority?: 'low' | 'medium' | 'high';
      available_agents?: string[];
    }
  ): Promise<{
    recommended_capability: string;
    recommended_agent: Agent;
    confidence: number;
    reasoning: string;
    alternative_options: Array<{
      capability: string;
      agent_id: string;
      match_score: number;
    }>;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'recommend_capability_for_task',
        data: {
          task_description,
          context,
        }
      }
    );
    return response.data;
  },

  /**
   * Validate agent capability
   * Check if agent can perform specific capability before execution
   * @param agent_id - Agent identifier
   * @param capability - Capability to validate
   */
  async validateAgentCapability(
    agent_id: string,
    capability: string,
    validation_context?: {
      required_accuracy?: number;
      estimated_complexity?: 'low' | 'medium' | 'high';
    }
  ): Promise<{
    is_capable: boolean;
    confidence: number;
    limitations?: string[];
    recommendations?: string[];
    estimated_performance: {
      success_probability: number;
      estimated_time: string;
    };
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'validate_agent_capability',
        data: {
          agent_id,
          capability,
          validation_context,
        }
      }
    );
    return response.data;
  },

  /**
   * Execute multiple capabilities across multiple agents
   * Batch execution for efficiency
   * @param requests - Array of capability execution requests
   */
  async executeBatchCapabilities(
    requests: Array<{
      agent_id: string;
      capability: string;
      input_data: any;
      priority?: number;
    }>
  ): Promise<{
    results: Array<{
      request_id: number;
      agent_id: string;
      capability: string;
      success: boolean;
      result?: any;
      error?: string;
      execution_time: number;
    }>;
    summary: {
      total: number;
      succeeded: number;
      failed: number;
      total_time: number;
    };
  }> {
    const response = await callService<any>(
      'agents',
      { action: 'execute_batch_capabilities', data: { requests } }
    );
    return response.data;
  },

  // ==================== DOCUMENT-SPECIFIC CAPABILITY ACTIONS (4) ====================

  /**
   * Extract data from document using EXTRACT_PARSE_DATA capability
   * @param document_id - Document to extract from
   * @param agent_id - Agent with extraction capability
   * @param extraction_config - What to extract
   */
  async extractDataFromDocument(
    document_id: string,
    agent_id: string,
    extraction_config: {
      extraction_type?: string;
      fields?: string[];
      format?: 'json' | 'csv' | 'structured';
      confidence_threshold?: number;
    }
  ): Promise<{
    extracted_data: Record<string, any>;
    confidence_scores: Record<string, number>;
    unextracted_fields?: string[];
    suggestions?: string[];
    execution_id: string;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'extract_data_from_document',
        data: {
          document_id,
          agent_id,
          extraction_config,
        }
      }
    );
    return response.data;
  },

  /**
   * Check document compliance using COMPLIANCE_STANDARDS_CHECK capability
   * @param document_id - Document to check
   * @param agent_id - Agent with compliance capability
   * @param compliance_config - Standards to check against
   */
  async checkDocumentCompliance(
    document_id: string,
    agent_id: string,
    compliance_config: {
      standards?: string[];
      regulations?: string[];
      industry?: string;
      strict_mode?: boolean;
    }
  ): Promise<{
    is_compliant: boolean;
    compliance_score: number;
    violations: Array<{
      standard: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
      location?: string;
      remediation: string;
    }>;
    passed_checks: string[];
    recommendations: string[];
    execution_id: string;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'check_document_compliance',
        data: {
          document_id,
          agent_id,
          compliance_config,
        }
      }
    );
    return response.data;
  },

  /**
   * Automate document generation using DOCUMENT_AUTOMATION capability
   * @param template_id - Template to use
   * @param agent_id - Agent with automation capability
   * @param generation_data - Data to populate document
   */
  async automateDocumentGeneration(
    template_id: string,
    agent_id: string,
    generation_data: {
      data: Record<string, any>;
      output_format?: 'pdf' | 'docx' | 'html' | 'markdown';
      customizations?: Record<string, any>;
      workspace_id?: string;
    }
  ): Promise<{
    document_id: string;
    document_url?: string;
    generated_sections: string[];
    warnings?: string[];
    metadata: Record<string, any>;
    execution_id: string;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'automate_document_generation',
        data: {
          template_id,
          agent_id,
          generation_data,
        }
      }
    );
    return response.data;
  },

  /**
   * Review document using REVIEW_CRITIQUE capability
   * @param document_id - Document to review
   * @param agent_id - Agent with review capability
   * @param review_criteria - What to review for
   */
  async reviewDocument(
    document_id: string,
    agent_id: string,
    review_criteria: {
      focus_areas?: string[];
      depth?: 'quick' | 'standard' | 'thorough';
      include_suggestions?: boolean;
      compare_to?: string; // Another document ID
    }
  ): Promise<{
    overall_rating: number;
    strengths: string[];
    weaknesses: string[];
    detailed_feedback: Array<{
      section: string;
      rating: number;
      comments: string;
      suggestions: string[];
    }>;
    summary: string;
    action_items: string[];
    execution_id: string;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'review_document',
        data: {
          document_id,
          agent_id,
          review_criteria,
        }
      }
    );
    return response.data;
  },

  // ==================== ANALYSIS-SPECIFIC CAPABILITY ACTIONS (5) ====================

  /**
   * Perform calculation using CALCULATION_ANALYSIS capability
   * @param data - Data to analyze
   * @param calculation_type - Type of calculation
   * @param agent_id - Agent with calculation capability
   */
  async performCalculation(
    data: Record<string, any> | Array<any>,
    calculation_type: string,
    agent_id: string,
    options?: {
      formula?: string;
      parameters?: Record<string, any>;
      precision?: number;
      include_visualization?: boolean;
    }
  ): Promise<{
    result: any;
    calculation_steps?: string[];
    confidence: number;
    visualization?: any;
    interpretation: string;
    execution_id: string;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'perform_calculation',
        data: {
          data,
          calculation_type,
          agent_id,
          options,
        }
      }
    );
    return response.data;
  },

  /**
   * Run simulation using SIMULATION_PREDICTION or SIMULATIONS capability
   * @param scenario - Scenario to simulate
   * @param agent_id - Agent with simulation capability
   * @param simulation_config - Simulation parameters
   */
  async runSimulation(
    scenario: {
      type: string;
      parameters: Record<string, any>;
      variables: Record<string, any>;
      constraints?: Record<string, any>;
    },
    agent_id: string,
    simulation_config?: {
      iterations?: number;
      time_horizon?: string;
      confidence_level?: number;
      include_sensitivity_analysis?: boolean;
    }
  ): Promise<{
    base_outcome: any;
    scenarios: Array<{
      name: string;
      probability: number;
      outcome: any;
      key_factors: string[];
    }>;
    sensitivity_analysis?: Record<string, any>;
    recommendations: string[];
    confidence: number;
    execution_id: string;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'run_simulation',
        data: {
          scenario,
          agent_id,
          simulation_config,
        }
      }
    );
    return response.data;
  },

  /**
   * Generate forecast using FORECASTING capability
   * @param data - Historical data
   * @param forecast_config - Forecast parameters
   * @param agent_id - Agent with forecasting capability
   */
  async generateForecast(
    data: Array<Record<string, any>>,
    forecast_config: {
      target_metric: string;
      forecast_periods: number;
      period_type: 'day' | 'week' | 'month' | 'quarter' | 'year';
      include_confidence_intervals?: boolean;
      external_factors?: Record<string, any>;
    },
    agent_id: string
  ): Promise<{
    forecast: Array<{
      period: string;
      predicted_value: number;
      lower_bound?: number;
      upper_bound?: number;
      confidence: number;
    }>;
    trend_analysis: string;
    key_drivers: string[];
    accuracy_estimate: number;
    recommendations: string[];
    execution_id: string;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'generate_forecast',
        data: {
          data,
          forecast_config,
          agent_id,
        }
      }
    );
    return response.data;
  },

  /**
   * Analyze risks using RISK_MONITORING_EARLY_WARNING capability
   * @param data - Data to analyze for risks
   * @param risk_config - Risk analysis parameters
   * @param agent_id - Agent with risk analysis capability
   */
  async analyzeRisks(
    data: Record<string, any>,
    risk_config: {
      risk_categories?: string[];
      time_horizon?: string;
      severity_threshold?: 'low' | 'medium' | 'high';
      include_mitigation_strategies?: boolean;
    },
    agent_id: string
  ): Promise<{
    risk_score: number;
    risk_level: 'low' | 'medium' | 'high' | 'critical';
    identified_risks: Array<{
      risk_id: string;
      category: string;
      description: string;
      probability: number;
      impact: number;
      severity: string;
      indicators: string[];
      mitigation_strategies?: string[];
    }>;
    early_warnings: Array<{
      indicator: string;
      current_value: any;
      threshold: any;
      trend: 'improving' | 'stable' | 'deteriorating';
      urgency: string;
    }>;
    recommendations: string[];
    execution_id: string;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'analyze_risks',
        data: {
          data,
          risk_config,
          agent_id,
        }
      }
    );
    return response.data;
  },

  /**
   * Validate quality using QUALITY_ASSURANCE_VALIDATION capability
   * @param target - What to validate (document, process, output, etc.)
   * @param validation_config - Validation criteria
   * @param agent_id - Agent with QA capability
   */
  async validateQuality(
    target: {
      type: 'document' | 'process' | 'data' | 'output' | 'workflow';
      id: string;
      content?: any;
    },
    validation_config: {
      quality_standards?: string[];
      check_types?: string[];
      thoroughness?: 'quick' | 'standard' | 'comprehensive';
      auto_fix?: boolean;
    },
    agent_id: string
  ): Promise<{
    is_valid: boolean;
    quality_score: number;
    passed_checks: string[];
    failed_checks: Array<{
      check: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
      location?: string;
      fix_suggestion?: string;
      auto_fixed?: boolean;
    }>;
    warnings: string[];
    recommendations: string[];
    execution_id: string;
  }> {
    const response = await callService<any>(
      'agents',
      {
        action: 'validate_quality',
        data: {
          target,
          validation_config,
          agent_id,
        }
      }
    );
    return response.data;
  },

};


export default agentsService;
