/**
 * Agents Service
 * 
 * Handles all AI agent-related operations using the unified service pattern.
 * Backend endpoint: POST /api/v1/service/agents
 */

import { unifiedServiceClient } from './unified-service';
import type {
  Agent,
  AgentExecution,
  ServiceResponse,
} from '@/types/services.types';

/**
 * Agents Service - AI Agent execution and management
 */
export const agentsService = {
  // ============================================================================
  // AGENT DISCOVERY
  // ============================================================================

  /**
   * List all available AI agents
   */
  listAgents: async (filters?: {
    category?: string;
    search?: string;
  }): Promise<ServiceResponse<Agent[]>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'list_agents',
      data: filters || {},
      options: {
        include_capabilities: true,
        sort: 'category:asc',
      },
    });
  },

  /**
   * Get a single agent by ID
   */
  getAgent: async (agentId: string): Promise<ServiceResponse<Agent>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'get_agent',
      data: { agent_id: agentId },
      options: {
        include_capabilities: true,
      },
    });
  },

  /**
   * Get agent capabilities
   */
  getAgentCapabilities: async (agentId: string): Promise<ServiceResponse<string[]>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'get_agent_capabilities',
      data: { agent_id: agentId },
    });
  },

  /**
   * Search for agents by keyword or capability
   */
  searchAgents: async (query: string): Promise<ServiceResponse<Agent[]>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'search_agents',
      data: { query },
    });
  },

  // ============================================================================
  // AGENT EXECUTION
  // ============================================================================

  /**
   * Execute an AI agent with given input
   */
  executeAgent: async (
    agentId: string,
    input: {
      task: string;
      context?: any;
      documents?: string[];
      options?: Record<string, any>;
    }
  ): Promise<ServiceResponse<AgentExecution>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'execute_agent',
      data: {
        agent_id: agentId,
        input: input,
      },
      options: {
        stream: false,
      },
    });
  },

  /**
   * Execute an AI agent with streaming response
   * Returns an execution ID that can be used to track progress
   */
  executeAgentStream: async (
    agentId: string,
    input: {
      task: string;
      context?: any;
      documents?: string[];
      options?: Record<string, any>;
    }
  ): Promise<ServiceResponse<{ execution_id: string }>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'execute_agent_stream',
      data: {
        agent_id: agentId,
        input: input,
      },
      options: {
        stream: true,
      },
    });
  },

  /**
   * Get execution status by ID
   */
  getExecutionStatus: async (executionId: string): Promise<ServiceResponse<AgentExecution>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'get_execution_status',
      data: { execution_id: executionId },
    });
  },

  /**
   * Cancel a running execution
   */
  cancelExecution: async (executionId: string): Promise<ServiceResponse<void>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'cancel_execution',
      data: { execution_id: executionId },
    });
  },

  // ============================================================================
  // EXECUTION HISTORY
  // ============================================================================

  /**
   * List execution history
   */
  listExecutions: async (filters?: {
    agent_id?: string;
    status?: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
    limit?: number;
  }): Promise<ServiceResponse<AgentExecution[]>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'list_executions',
      data: filters || {},
      options: {
        pagination: { page: 1, limit: filters?.limit || 50 },
        sort: 'started_at:desc',
      },
    });
  },

  /**
   * Get execution result by ID
   */
  getExecutionResult: async (executionId: string): Promise<ServiceResponse<AgentExecution>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'get_execution_result',
      data: { execution_id: executionId },
    });
  },

  /**
   * Delete an execution from history
   */
  deleteExecution: async (executionId: string): Promise<ServiceResponse<void>> => {
    return await unifiedServiceClient.call('agents', {
      action: 'delete_execution',
      data: { execution_id: executionId },
    });
  },

  // ============================================================================
  // CONVENIENCE METHODS
  // ============================================================================

  /**
   * Execute agent and wait for completion (polling)
   */
  executeAndWait: async (
    agentId: string,
    input: {
      task: string;
      context?: any;
      documents?: string[];
    },
    maxWaitTime: number = 300000 // 5 minutes default
  ): Promise<ServiceResponse<AgentExecution>> => {
    // Start execution
    const executeResponse = await agentsService.executeAgent(agentId, input);
    
    if (executeResponse.status !== 'success' || !executeResponse.data) {
      return executeResponse;
    }

    const executionId = executeResponse.data.id;
    const startTime = Date.now();
    const pollInterval = 2000; // Poll every 2 seconds

    // Poll for completion
    while (Date.now() - startTime < maxWaitTime) {
      const statusResponse = await agentsService.getExecutionStatus(executionId);
      
      if (statusResponse.status !== 'success' || !statusResponse.data) {
        return statusResponse;
      }

      const execution = statusResponse.data;

      // Check if completed
      if (execution.status === 'completed' || execution.status === 'failed' || execution.status === 'cancelled') {
        return statusResponse;
      }

      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }

    // Timeout
    return {
      status: 'error',
      message: 'Execution timeout - agent did not complete within the specified time',
      data: executeResponse.data,
    };
  },

  /**
   * Get all agents by category
   */
  getAgentsByCategory: async (): Promise<ServiceResponse<Record<string, Agent[]>>> => {
    const response = await agentsService.listAgents();
    
    if (response.status !== 'success' || !response.data) {
      return response as any;
    }

    // Group by category
    const byCategory: Record<string, Agent[]> = {};
    response.data.forEach(agent => {
      const category = agent.category || 'Other';
      if (!byCategory[category]) {
        byCategory[category] = [];
      }
      byCategory[category].push(agent);
    });

    return {
      status: 'success',
      data: byCategory,
    };
  },
};

/**
 * Export for convenience
 */
export default agentsService;
