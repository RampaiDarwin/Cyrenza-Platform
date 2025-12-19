/**
 * Builder Service (Workflows, Canvases, Document Generation)
 * Unified service for building and generating content
 * 
 * @version 2.0.0
 */

import { callService } from './unified-service';

// Type definition for agent execution status
type AgentExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

/**
 * Builder Service - Content Creation & Generation
 */
export const builderService = {
  // ==================== ORIGINAL ACTIONS (10) ====================

  /**
   * Create canvas
   */
  async createCanvas(workspace_id: string, data: { name: string; type: 'spreadsheet' | 'document' | 'table' }) {
    try {
      const response = await callService<any, any>(
        'builder',
        'create_canvas',
        { workspace_id, ...data }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to create canvas:', error);
      return null;
    }
  },

  /**
   * Update canvas
   */
  async updateCanvas(canvas_id: string, updates: { name?: string; content?: any }) {
    try {
      const response = await callService<any, any>(
        'builder',
        'update_canvas',
        { canvas_id, ...updates }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to update canvas:', error);
      return null;
    }
  },

  /**
   * Create wiki page
   */
  async createWiki(workspace_id: string, data: { title: string; content: string }) {
    try {
      const response = await callService<any, any>(
        'builder',
        'create_wiki',
        { workspace_id, ...data }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to create wiki:', error);
      return null;
    }
  },

  /**
   * Generate content from document
   */
  async generateFromDocument(document_id: string, type: string) {
    try {
      const response = await callService<any, any>(
        'builder',
        'generate_from_document',
        { document_id, type }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to generate from document:', error);
      return null;
    }
  },

  /**
   * Extract properties from document
   */
  async extractProperties(document_id: string, properties: string[]) {
    try {
      const response = await callService<any, any>(
        'builder',
        'extract_properties',
        { document_id, properties }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to extract properties:', error);
      return null;
    }
  },

  /**
   * Create workflow
   */
  async createWorkflow(workspace_id: string, data: { name: string; steps: any[] }) {
    try {
      const response = await callService<any, any>(
        'builder',
        'create_workflow',
        { workspace_id, ...data }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to create workflow:', error);
      return null;
    }
  },

  /**
   * Apply template
   */
  async applyTemplate(template_id: string, workspace_id: string) {
    try {
      const response = await callService<any, any>(
        'builder',
        'apply_template',
        { template_id, workspace_id }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to apply template:', error);
      return null;
    }
  },

  /**
   * Scrape document from URL
   */
  async scrapeDocument(url: string, options?: any) {
    try {
      const response = await callService<any, any>(
        'builder',
        'scrape_document',
        { url, options }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to scrape document:', error);
      return null;
    }
  },

  /**
   * Execute/start workflow
   */
  async executeWorkflow(workflow_id: string, params?: any) {
    try {
      const response = await callService<any, any>(
        'builder',
        'execute_workflow',
        { workflow_id, params: params || {} }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to execute workflow:', error);
      return null;
    }
  },

  /**
   * List workflows
   */
  async list(workspace_id: string, filters?: any) {
    try {
      const response = await callService<any, any[]>(
        'builder',
        'list_workflows',
        { workspace_id, filters: filters || {} }
      );
      return response.data || [];
    } catch (error) {
      console.error('[Builder] Failed to list workflows:', error);
      return [];
    }
  },

  // ==================== NEW: AI EMPLOYEE ACTIONS (10) ====================

  /**
   * Generate workflow with AI Employee
   * Agent creates complete workflow from natural language description
   */
  async generateWorkflowWithAgent(
    workspace_id: string,
    agent_id: string,
    description: string,
    requirements?: {
      complexity?: 'simple' | 'medium' | 'complex';
      integration_points?: string[];
      output_type?: string;
    }
  ) {
    try {
      const response = await callService<any, {
        workflow: any;
        steps: any[];
        execution_id: string;
        explanation: string;
      }>(
        'builder',
        'generate_workflow_with_agent',
        {
          workspace_id,
          agent_id,
          description,
          requirements,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to generate workflow with agent:', error);
      return null;
    }
  },

  /**
   * Generate canvas with AI Employee
   * Agent creates canvas (spreadsheet/document/table) with content
   */
  async generateCanvasWithAgent(
    workspace_id: string,
    agent_id: string,
    canvas_type: 'spreadsheet' | 'document' | 'table',
    requirements: {
      topic: string;
      purpose?: string;
      data_sources?: string[];
      format?: string;
    }
  ) {
    try {
      const response = await callService<any, {
        canvas: any;
        content: any;
        execution_id: string;
        suggestions: string[];
      }>(
        'builder',
        'generate_canvas_with_agent',
        {
          workspace_id,
          agent_id,
          canvas_type,
          requirements,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to generate canvas with agent:', error);
      return null;
    }
  },

  /**
   * Generate wiki with AI Employee
   * Agent researches and creates comprehensive wiki page
   */
  async generateWikiWithAgent(
    workspace_id: string,
    agent_id: string,
    topic: string,
    options?: {
      depth?: 'overview' | 'detailed' | 'comprehensive';
      include_references?: boolean;
      related_topics?: string[];
    }
  ) {
    try {
      const response = await callService<any, {
        wiki: any;
        content: string;
        sections: Array<{ title: string; content: string }>;
        references?: string[];
        execution_id: string;
      }>(
        'builder',
        'generate_wiki_with_agent',
        {
          workspace_id,
          agent_id,
          topic,
          options,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to generate wiki with agent:', error);
      return null;
    }
  },

  /**
   * Execute multi-agent workflow
   * Coordinate multiple agents to complete complex workflow
   */
  async executeMultiAgentWorkflow(
    workflow_id: string,
    agent_assignments: Array<{
      step_id: string;
      agent_id: string;
      instructions?: string;
    }>,
    params?: any
  ) {
    try {
      const response = await callService<any, {
        execution_id: string;
        status: AgentExecutionStatus;
        step_statuses: Array<{
          step_id: string;
          agent_id: string;
          status: string;
          progress: number;
        }>;
      }>(
        'builder',
        'execute_multi_agent_workflow',
        {
          workflow_id,
          agent_assignments,
          params,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to execute multi-agent workflow:', error);
      return null;
    }
  },

  /**
   * Optimize workflow with AI Employee
   * Agent analyzes and suggests improvements to existing workflow
   */
  async optimizeWorkflowWithAgent(workflow_id: string, agent_id: string) {
    try {
      const response = await callService<any, {
        optimizations: Array<{
          step_id: string;
          current: string;
          suggested: string;
          impact: string;
          effort: 'low' | 'medium' | 'high';
        }>;
        estimated_improvement: {
          time_saved?: string;
          accuracy_increase?: string;
          cost_reduction?: string;
        };
        execution_id: string;
      }>(
        'builder',
        'optimize_workflow_with_agent',
        {
          workflow_id,
          agent_id,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to optimize workflow with agent:', error);
      return null;
    }
  },

  /**
   * Enhance document with AI Employee
   * Agent improves existing document (formatting, content, structure)
   */
  async enhanceDocumentWithAgent(
    document_id: string,
    agent_id: string,
    enhancement_type: 'content' | 'formatting' | 'structure' | 'all',
    instructions?: string
  ) {
    try {
      const response = await callService<any, {
        enhanced_document: any;
        changes_made: string[];
        suggestions: string[];
        execution_id: string;
      }>(
        'builder',
        'enhance_document_with_agent',
        {
          document_id,
          agent_id,
          enhancement_type,
          instructions,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to enhance document with agent:', error);
      return null;
    }
  },

  /**
   * Convert document with AI Employee
   * Agent converts document between formats with intelligent adaptation
   */
  async convertDocumentWithAgent(
    document_id: string,
    agent_id: string,
    target_format: 'pdf' | 'docx' | 'markdown' | 'html' | 'spreadsheet',
    conversion_options?: {
      preserve_formatting?: boolean;
      optimize_for?: 'print' | 'web' | 'mobile';
      include_metadata?: boolean;
    }
  ) {
    try {
      const response = await callService<any, {
        converted_document: any;
        format: string;
        adaptations_made: string[];
        execution_id: string;
      }>(
        'builder',
        'convert_document_with_agent',
        {
          document_id,
          agent_id,
          target_format,
          conversion_options,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to convert document with agent:', error);
      return null;
    }
  },

  /**
   * Get workflow recommendations from AI
   * Agent suggests workflows based on user's needs and context
   */
  async getWorkflowRecommendations(
    workspace_id: string,
    context: {
      goal?: string;
      industry?: string;
      current_workflows?: string[];
      pain_points?: string[];
    }
  ) {
    try {
      const response = await callService<any, {
        recommendations: Array<{
          workflow_name: string;
          description: string;
          recommended_agents: string[];
          estimated_time: string;
          complexity: 'simple' | 'medium' | 'complex';
          benefits: string[];
          match_score: number;
        }>;
      }>(
        'builder',
        'get_workflow_recommendations',
        {
          workspace_id,
          context,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to get workflow recommendations:', error);
      return null;
    }
  },

  /**
   * Generate template with AI Employee
   * Agent creates reusable template for workflows, documents, or canvases
   */
  async generateTemplateWithAgent(
    workspace_id: string,
    agent_id: string,
    template_type: 'workflow' | 'document' | 'canvas',
    requirements: {
      name: string;
      purpose: string;
      industry?: string;
      use_cases?: string[];
    }
  ) {
    try {
      const response = await callService<any, {
        template: any;
        variables: Array<{ name: string; type: string; description: string }>;
        usage_instructions: string;
        execution_id: string;
      }>(
        'builder',
        'generate_template_with_agent',
        {
          workspace_id,
          agent_id,
          template_type,
          requirements,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to generate template with agent:', error);
      return null;
    }
  },

  /**
   * Analyze workflow performance with AI
   * Agent analyzes workflow execution metrics and provides insights
   */
  async analyzeWorkflowPerformance(
    workflow_id: string,
    agent_id: string,
    timeframe?: { start: string; end: string }
  ) {
    try {
      const response = await callService<any, {
        metrics: {
          total_executions: number;
          success_rate: number;
          avg_duration: string;
          error_rate: number;
        };
        insights: Array<{
          type: 'bottleneck' | 'optimization' | 'error_pattern' | 'success_factor';
          message: string;
          impact: 'high' | 'medium' | 'low';
          recommendation: string;
        }>;
        trends: any[];
        execution_id: string;
      }>(
        'builder',
        'analyze_workflow_performance',
        {
          workflow_id,
          agent_id,
          timeframe,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Builder] Failed to analyze workflow performance:', error);
      return null;
    }
  },

};

export default builderService;
