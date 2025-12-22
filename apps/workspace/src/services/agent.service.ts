/**
 * Agent Service
 * 
 * Handles AI agent operations
 */

import { apiClient } from './api-client';

interface Agent {
  id: string;
  name: string;
  description: string;
  category: string;
  status: 'available' | 'busy' | 'offline';
  capabilities: string[];
}

interface AgentStatus {
  agentId: string;
  status: 'idle' | 'thinking' | 'executing' | 'error';
  currentTask?: string;
  progress?: number;
}

export interface AgentExecutionStatus {
  task_id: string;
  agent_id: string;
  agent_name: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  current_step?: string;
  progress?: number;
  started_at?: string;
  completed_at?: string;
  error?: string;
  result?: {
    output?: string;
    content?: string;
    messages?: Array<{
      role: 'user' | 'assistant';
      content: string;
    }>;
  };
}

export const agentService = {
  /**
   * List all available agents
   */
  async listAgents(): Promise<Agent[]> {
    return apiClient.get('/agents');
  },

  /**
   * Get status of a specific agent
   */
  async getAgentStatus(agentId: string): Promise<AgentStatus> {
    return apiClient.get(`/agents/${agentId}/status`);
  },

  /**
   * Get agent details
   */
  async getAgent(agentId: string): Promise<Agent> {
    return apiClient.get(`/agents/${agentId}`);
  },

  /**
   * Execute a task with an agent
   */
  async executeTask(agentId: string, task: { prompt: string; context?: Record<string, unknown> }) {
    return apiClient.post(`/agents/${agentId}/execute`, task);
  },

  /**
   * Get execution status for a task
   */
  async getExecutionStatus(taskId: string): Promise<AgentExecutionStatus> {
    return apiClient.get(`/agents/executions/${taskId}`);
  }
};
