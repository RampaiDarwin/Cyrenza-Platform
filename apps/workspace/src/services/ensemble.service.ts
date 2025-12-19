/**
 * Ensemble Service - Pre-Coordinated AI Employee Teams
 * 
 * Use specialized teams of AI employees (ensembles) working together.
 * Each ensemble is a pre-configured group of agents optimized for specific industries.
 * 
 * Pattern: POST /api/v1/service/ensemble
 * 
 * @module ensemble.service
 * @version 1.0.0
 */

import { callService } from './unified-service';

// ==================== TYPES ====================

/**
 * Available ensemble types (8 total)
 */
export type EnsembleType =
  | 'financial_analysis'
  | 'healthcare_operations'
  | 'legal_advisory'
  | 'tech_product_development'
  | 'marketing_sales'
  | 'real_estate_management'
  | 'supply_chain_logistics'
  | 'education_learning';

/**
 * Ensemble execution status
 */
export type EnsembleExecutionStatus = 
  | 'queued' 
  | 'initializing' 
  | 'running' 
  | 'completed' 
  | 'failed' 
  | 'cancelled' 
  | 'paused';

/**
 * Agent in ensemble
 */
export interface EnsembleAgent {
  agent_id: string;
  agent_name: string;
  role: string;
  specialization: string;
  capabilities: string[];
}

/**
 * Ensemble definition
 */
export interface Ensemble {
  id: string;
  type: EnsembleType;
  name: string;
  description: string;
  agents: EnsembleAgent[];
  use_cases: string[];
  coordination_strategy: 'sequential' | 'parallel' | 'collaborative';
  typical_execution_time: string; // e.g., "5-10 minutes"
  complexity_level: 'simple' | 'moderate' | 'complex' | 'expert';
  industry: string;
  available: boolean;
}

/**
 * Ensemble execution request
 */
export interface ExecuteEnsembleRequest {
  ensemble_id: string;
  workspace_id: string;
  task: {
    type: string;
    description: string;
    documents?: string[]; // Document IDs
    canvases?: string[]; // Canvas IDs
    context?: Record<string, any>;
  };
  options?: {
    priority?: 'low' | 'normal' | 'high' | 'urgent';
    timeout?: number; // Seconds
    require_all_agents?: boolean;
    generate_report?: boolean;
    notify_on_completion?: boolean;
  };
}

/**
 * Agent execution status within ensemble
 */
export interface AgentExecutionStatus {
  agent_id: string;
  agent_name: string;
  role: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  progress: number; // 0-100
  current_step?: string;
  started_at?: string;
  completed_at?: string;
  output?: any;
  error?: string;
  metrics?: {
    documents_processed?: number;
    data_points_analyzed?: number;
    insights_generated?: number;
    [key: string]: number | undefined;
  };
}

/**
 * Ensemble execution details
 */
export interface EnsembleExecution {
  execution_id: string;
  ensemble_id: string;
  ensemble_name: string;
  workspace_id: string;
  status: EnsembleExecutionStatus;
  progress: number; // 0-100 (overall progress)
  agents: AgentExecutionStatus[];
  current_phase?: string;
  result?: {
    summary: string;
    key_findings?: string[];
    recommendations?: string[];
    outputs: Record<string, any>; // Agent outputs
    report_url?: string;
    canvas_created?: {
      canvas_id: string;
      canvas_name: string;
    };
  };
  error?: string;
  started_at: string;
  completed_at?: string;
  estimated_completion?: string;
  metadata?: {
    total_agents: number;
    agents_completed: number;
    agents_failed: number;
    total_documents_processed?: number;
    total_insights_generated?: number;
    [key: string]: any;
  };
}

/**
 * Ensemble list filters
 */
export interface EnsembleListFilters {
  type?: EnsembleType;
  industry?: string;
  complexity_level?: Ensemble['complexity_level'];
  available?: boolean;
  search?: string;
}

/**
 * Execution list filters
 */
export interface ExecutionListFilters {
  workspace_id?: string;
  ensemble_id?: string;
  status?: EnsembleExecutionStatus;
  date_from?: string;
  date_to?: string;
}

// ==================== 8 ENSEMBLE DEFINITIONS ====================

/**
 * Pre-defined ensemble configurations
 */
export const ENSEMBLES = {
  FINANCIAL_ANALYSIS: {
    id: 'financial_analysis_ensemble',
    type: 'financial_analysis' as EnsembleType,
    name: 'Financial Analysis Ensemble',
    description: '7 specialized financial agents for comprehensive investment analysis and financial modeling',
    agents: 7,
    use_cases: [
      'Investment analysis',
      'Portfolio optimization',
      'Financial forecasting',
      'Risk assessment',
      'Deal evaluation',
      'Market research'
    ]
  },
  HEALTHCARE_OPERATIONS: {
    id: 'healthcare_operations_ensemble',
    type: 'healthcare_operations' as EnsembleType,
    name: 'Healthcare Operations Ensemble',
    description: '7 healthcare specialists for patient care coordination and medical operations',
    agents: 7,
    use_cases: [
      'Patient care coordination',
      'Medical records management',
      'Compliance monitoring',
      'Resource allocation',
      'Quality assurance'
    ]
  },
  LEGAL_ADVISORY: {
    id: 'legal_advisory_ensemble',
    type: 'legal_advisory' as EnsembleType,
    name: 'Legal Advisory Ensemble',
    description: '7 legal experts for contract review, compliance, and advisory services',
    agents: 7,
    use_cases: [
      'Contract review and analysis',
      'Legal compliance checking',
      'Risk identification',
      'Due diligence',
      'Regulatory analysis',
      'Legal research'
    ]
  },
  TECH_PRODUCT_DEVELOPMENT: {
    id: 'tech_product_development_ensemble',
    type: 'tech_product_development' as EnsembleType,
    name: 'Tech Product Development Ensemble',
    description: '8 tech specialists for complete product design, development, and deployment',
    agents: 8,
    use_cases: [
      'Product requirements analysis',
      'System architecture design',
      'Development planning',
      'Quality assurance',
      'DevOps automation',
      'Security review'
    ]
  },
  MARKETING_SALES: {
    id: 'marketing_sales_ensemble',
    type: 'marketing_sales' as EnsembleType,
    name: 'Marketing & Sales Ensemble',
    description: '8 marketing and sales experts for comprehensive campaign management',
    agents: 8,
    use_cases: [
      'Campaign strategy',
      'Content creation',
      'Market analysis',
      'Lead generation',
      'Sales forecasting',
      'Performance analytics'
    ]
  },
  REAL_ESTATE_MANAGEMENT: {
    id: 'real_estate_management_ensemble',
    type: 'real_estate_management' as EnsembleType,
    name: 'Real Estate Management Ensemble',
    description: '8 real estate specialists for property management and transactions',
    agents: 8,
    use_cases: [
      'Property valuation',
      'Lease analysis',
      'Investment evaluation',
      'Market research',
      'Due diligence',
      'Portfolio management'
    ]
  },
  SUPPLY_CHAIN_LOGISTICS: {
    id: 'supply_chain_logistics_ensemble',
    type: 'supply_chain_logistics' as EnsembleType,
    name: 'Supply Chain & Logistics Ensemble',
    description: '8 logistics experts for supply chain optimization',
    agents: 8,
    use_cases: [
      'Supply chain optimization',
      'Inventory management',
      'Vendor management',
      'Cost optimization',
      'Route planning',
      'Demand forecasting'
    ]
  },
  EDUCATION_LEARNING: {
    id: 'education_learning_ensemble',
    type: 'education_learning' as EnsembleType,
    name: 'Education & Learning Ensemble',
    description: '9 education specialists for curriculum design and assessments',
    agents: 9,
    use_cases: [
      'Curriculum design',
      'Content development',
      'Assessment creation',
      'Learning analytics',
      'Student performance tracking'
    ]
  }
} as const;

// ==================== SERVICE ====================

/**
 * Ensemble Service
 * 
 * Work with pre-coordinated teams of AI employees optimized for specific industries.
 */
export const ensembleService = {
  // ==================== Ensemble Discovery ====================

  /**
   * List all available ensembles
   * 
   * @param filters - Optional filters
   * @returns List of ensembles
   * 
   * @example
   * ```typescript
   * // List all ensembles
   * const ensembles = await ensembleService.listEnsembles();
   * 
   * // Filter by industry
   * const financialEnsembles = await ensembleService.listEnsembles({
   *   industry: 'finance'
   * });
   * 
   * // Display ensembles
   * ensembles.forEach(ensemble => {
   *   console.log(ensemble.name);
   *   console.log(`- ${ensemble.agents.length} agents`);
   *   console.log(`- Use cases: ${ensemble.use_cases.join(', ')}`);
   * });
   * ```
   */
  async listEnsembles(filters?: EnsembleListFilters): Promise<Ensemble[]> {
    try {
      const response = await callService<EnsembleListFilters, { ensembles: Ensemble[] }>(
        'ensemble',
        'list_ensembles',
        filters || {}
      );
      return response.data?.ensembles || [];
    } catch (error) {
      console.error('[Ensemble] Failed to list ensembles:', error);
      return [];
    }
  },

  /**
   * Get detailed information about a specific ensemble
   * 
   * @param ensemble_id - Ensemble identifier
   * @returns Ensemble details with all agents
   * 
   * @example
   * ```typescript
   * const ensemble = await ensembleService.getEnsemble('financial_analysis_ensemble');
   * 
   * console.log('Ensemble:', ensemble.name);
   * console.log('Agents:');
   * ensemble.agents.forEach(agent => {
   *   console.log(`- ${agent.agent_name} (${agent.role})`);
   *   console.log(`  Specialization: ${agent.specialization}`);
   *   console.log(`  Capabilities: ${agent.capabilities.join(', ')}`);
   * });
   * ```
   */
  async getEnsemble(ensemble_id: string): Promise<Ensemble | null> {
    try {
      const response = await callService<{ ensemble_id: string }, { ensemble: Ensemble }>(
        'ensemble',
        'get_ensemble',
        { ensemble_id }
      );
      return response.data?.ensemble || null;
    } catch (error) {
      console.error('[Ensemble] Failed to get ensemble:', error);
      return null;
    }
  },

  // ==================== Ensemble Execution ====================

  /**
   * Execute an ensemble task
   * 
   * All agents in the ensemble work together on the task. Returns immediately with execution ID.
   * Use getExecutionStatus() to monitor progress.
   * 
   * @param request - Execution parameters
   * @returns Execution details
   * 
   * @example
   * ```typescript
   * // Financial Analysis Ensemble - Analyze Q3 portfolio
   * const execution = await ensembleService.executeEnsemble({
   *   ensemble_id: 'financial_analysis_ensemble',
   *   workspace_id: 'ws_123',
   *   task: {
   *     type: 'portfolio_analysis',
   *     description: 'Analyze Q3 portfolio performance and recommend optimizations',
   *     documents: ['doc_q3_report', 'doc_holdings', 'doc_market_data'],
   *     context: {
   *       quarter: 'Q3 2025',
   *       focus_areas: ['risk_assessment', 'diversification', 'growth_opportunities']
   *     }
   *   },
   *   options: {
   *     priority: 'high',
   *     generate_report: true,
   *     notify_on_completion: true
   *   }
   * });
   * 
   * console.log('Execution started:', execution.execution_id);
   * console.log('7 financial agents working together');
   * 
   * // Real Estate Ensemble - Property valuation
   * const reExecution = await ensembleService.executeEnsemble({
   *   ensemble_id: 'real_estate_management_ensemble',
   *   workspace_id: 'ws_123',
   *   task: {
   *     type: 'property_valuation',
   *     description: 'Comprehensive valuation of commercial property',
   *     documents: ['doc_property_listing', 'doc_market_comps'],
   *     context: {
   *       property_type: 'commercial',
   *       location: 'downtown'
   *     }
   *   }
   * });
   * 
   * // Legal Ensemble - Contract review
   * const legalExecution = await ensembleService.executeEnsemble({
   *   ensemble_id: 'legal_advisory_ensemble',
   *   workspace_id: 'ws_123',
   *   task: {
   *     type: 'contract_review',
   *     description: 'Review and analyze vendor contract for legal risks',
   *     documents: ['doc_vendor_contract'],
   *     context: {
   *       contract_type: 'vendor_agreement',
   *       jurisdiction: 'California'
   *     }
   *   },
   *   options: {
   *     generate_report: true
   *   }
   * });
   * ```
   */
  async executeEnsemble(request: ExecuteEnsembleRequest): Promise<EnsembleExecution | null> {
    try {
      const response = await callService<ExecuteEnsembleRequest, { execution: EnsembleExecution }>(
        'ensemble',
        'execute_ensemble',
        request
      );
      return response.data?.execution || null;
    } catch (error) {
      console.error('[Ensemble] Failed to execute ensemble:', error);
      return null;
    }
  },

  /**
   * Get ensemble execution status
   * 
   * Monitor the progress of a running ensemble. Shows status for each agent in the team.
   * 
   * @param execution_id - Execution identifier
   * @returns Execution status with agent progress
   * 
   * @example
   * ```typescript
   * const status = await ensembleService.getExecutionStatus('exec_789');
   * 
   * console.log(`Overall: ${status.progress}% complete`);
   * console.log(`Phase: ${status.current_phase}`);
   * console.log(`Status: ${status.status}`);
   * 
   * // Check each agent's progress
   * console.log('\nAgent Progress:');
   * status.agents.forEach(agent => {
   *   console.log(`${agent.agent_name} (${agent.role})`);
   *   console.log(`  Status: ${agent.status}`);
   *   console.log(`  Progress: ${agent.progress}%`);
   *   if (agent.current_step) {
   *     console.log(`  Current: ${agent.current_step}`);
   *   }
   *   if (agent.output) {
   *     console.log(`  Output: ${JSON.stringify(agent.output).slice(0, 100)}...`);
   *   }
   * });
   * 
   * if (status.status === 'completed') {
   *   console.log('\n✅ COMPLETED');
   *   console.log('Summary:', status.result?.summary);
   *   console.log('Key Findings:', status.result?.key_findings);
   *   console.log('Recommendations:', status.result?.recommendations);
   * }
   * 
   * // Use in React component with polling
   * useEffect(() => {
   *   const interval = setInterval(async () => {
   *     const status = await ensembleService.getExecutionStatus(executionId);
   *     setExecutionStatus(status);
   *     
   *     if (['completed', 'failed', 'cancelled'].includes(status.status)) {
   *       clearInterval(interval);
   *     }
   *   }, 3000); // Poll every 3 seconds
   *   
   *   return () => clearInterval(interval);
   * }, [executionId]);
   * ```
   */
  async getExecutionStatus(execution_id: string): Promise<EnsembleExecution | null> {
    try {
      const response = await callService<{ execution_id: string }, { execution: EnsembleExecution }>(
        'ensemble',
        'get_execution_status',
        { execution_id }
      );
      return response.data?.execution || null;
    } catch (error) {
      console.error('[Ensemble] Failed to get execution status:', error);
      return null;
    }
  },

  /**
   * Cancel a running ensemble execution
   * 
   * Stops all agents in the ensemble and marks execution as cancelled.
   * 
   * @param execution_id - Execution identifier
   * @returns Success status
   * 
   * @example
   * ```typescript
   * const cancelled = await ensembleService.cancelExecution('exec_789');
   * if (cancelled) {
   *   console.log('Ensemble execution cancelled - all agents stopped');
   * }
   * ```
   */
  async cancelExecution(execution_id: string): Promise<boolean> {
    try {
      const response = await callService<{ execution_id: string }, { success: boolean }>(
        'ensemble',
        'cancel_execution',
        { execution_id }
      );
      return response.data?.success || false;
    } catch (error) {
      console.error('[Ensemble] Failed to cancel execution:', error);
      return false;
    }
  },

  /**
   * Pause ensemble execution
   * 
   * Pauses all agents in the ensemble. Can be resumed later.
   * 
   * @param execution_id - Execution identifier
   * @returns Success status
   */
  async pauseExecution(execution_id: string): Promise<boolean> {
    try {
      const response = await callService<{ execution_id: string }, { success: boolean }>(
        'ensemble',
        'pause_execution',
        { execution_id }
      );
      return response.data?.success || false;
    } catch (error) {
      console.error('[Ensemble] Failed to pause execution:', error);
      return false;
    }
  },

  /**
   * Resume paused ensemble
   * 
   * Continues execution from where it was paused.
   * 
   * @param execution_id - Execution identifier
   * @returns Success status
   */
  async resumeExecution(execution_id: string): Promise<boolean> {
    try {
      const response = await callService<{ execution_id: string }, { success: boolean }>(
        'ensemble',
        'resume_execution',
        { execution_id }
      );
      return response.data?.success || false;
    } catch (error) {
      console.error('[Ensemble] Failed to resume execution:', error);
      return false;
    }
  },

  /**
   * List ensemble executions
   * 
   * @param filters - Optional filters
   * @param page - Page number
   * @param limit - Items per page
   * @returns List of executions
   * 
   * @example
   * ```typescript
   * // List all executions for workspace
   * const result = await ensembleService.listExecutions({
   *   workspace_id: 'ws_123'
   * });
   * 
   * // List executions for specific ensemble
   * const financialExecutions = await ensembleService.listExecutions({
   *   ensemble_id: 'financial_analysis_ensemble',
   *   status: 'completed'
   * });
   * 
   * // Recent executions with pagination
   * const recent = await ensembleService.listExecutions({}, 1, 10);
   * ```
   */
  async listExecutions(
    filters?: ExecutionListFilters,
    page = 1,
    limit = 20
  ): Promise<{ executions: EnsembleExecution[]; total: number; page: number; pages: number }> {
    try {
      const response = await callService<
        ExecutionListFilters,
        { executions: EnsembleExecution[]; total: number; page: number; pages: number }
      >(
        'ensemble',
        {
          action: 'list_executions',
          data: filters || {},
          options: { page, limit }
        }
      );
      return response.data || { executions: [], total: 0, page: 1, pages: 0 };
    } catch (error) {
      console.error('[Ensemble] Failed to list executions:', error);
      return { executions: [], total: 0, page: 1, pages: 0 };
    }
  },

  // ==================== Utility Methods ====================

  /**
   * Get execution history for an ensemble
   * 
   * @param ensemble_id - Ensemble identifier
   * @param limit - Number of recent executions
   * @returns Recent executions
   */
  async getEnsembleHistory(
    ensemble_id: string,
    limit = 10
  ): Promise<EnsembleExecution[]> {
    try {
      const response = await callService<
        { ensemble_id: string },
        { executions: EnsembleExecution[] }
      >(
        'ensemble',
        {
          action: 'get_ensemble_history',
          data: { ensemble_id },
          options: { limit }
        }
      );
      return response.data?.executions || [];
    } catch (error) {
      console.error('[Ensemble] Failed to get ensemble history:', error);
      return [];
    }
  },

  /**
   * Get execution report
   * 
   * Retrieve detailed report for completed execution.
   * 
   * @param execution_id - Execution identifier
   * @returns Report data
   */
  async getExecutionReport(execution_id: string): Promise<{
    summary: string;
    key_findings: string[];
    recommendations: string[];
    agent_contributions: Record<string, any>;
    metrics: Record<string, number>;
  } | null> {
    try {
      const response = await callService<
        { execution_id: string },
        {
          summary: string;
          key_findings: string[];
          recommendations: string[];
          agent_contributions: Record<string, any>;
          metrics: Record<string, number>;
        }
      >(
        'ensemble',
        'get_execution_report',
        { execution_id }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Ensemble] Failed to get execution report:', error);
      return null;
    }
  },

  /**
   * Get recommended ensemble for task
   * 
   * AI recommends which ensemble is best suited for a given task.
   * 
   * @param task_description - Description of the task
   * @param documents - Optional document IDs
   * @returns Recommended ensemble(s)
   */
  async getRecommendedEnsemble(
    task_description: string,
    documents?: string[]
  ): Promise<{ ensemble_id: string; confidence: number; reasoning: string }[]> {
    try {
      const response = await callService<
        { task_description: string; documents?: string[] },
        { recommendations: { ensemble_id: string; confidence: number; reasoning: string }[] }
      >(
        'ensemble',
        'get_recommended_ensemble',
        { task_description, documents }
      );
      return response.data?.recommendations || [];
    } catch (error) {
      console.error('[Ensemble] Failed to get recommendation:', error);
      return [];
    }
  },

  /**
   * Get ensemble statistics
   * 
   * Usage statistics for an ensemble.
   * 
   * @param ensemble_id - Ensemble identifier
   * @returns Statistics
   */
  async getEnsembleStats(ensemble_id: string): Promise<{
    total_executions: number;
    successful_executions: number;
    failed_executions: number;
    average_execution_time: string;
    success_rate: number;
    most_common_tasks: string[];
  } | null> {
    try {
      const response = await callService<
        { ensemble_id: string },
        {
          total_executions: number;
          successful_executions: number;
          failed_executions: number;
          average_execution_time: string;
          success_rate: number;
          most_common_tasks: string[];
        }
      >(
        'ensemble',
        'get_ensemble_stats',
        { ensemble_id }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Ensemble] Failed to get ensemble stats:', error);
      return null;
    }
  },
};

export default ensembleService;
