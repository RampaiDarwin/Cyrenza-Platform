/**
 * Agent Service
 * 
 * Handles AI agent operations
 * Implements the Cyrenza API contract for agent endpoints
 */

import { apiClient } from './api-client';

// ============================================================================
// Types - API Contract
// ============================================================================

interface AgentDefinitionAPI {
  agent_id: string;
  name: string;
  industry: string;
  description: string;
  capabilities: string[];
  tools: string[];
  artifact_types: string[];
  requires_sources: boolean;
}

interface IndustryAPI {
  id: string;
  name: string;
  agent_count: number;
}

interface AgentRunAPI {
  run_id: string;
  agent_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  started_at?: string;
  completed_at?: string;
  result?: object;
  artifact_id?: string;
  error?: string;
}

interface ExecuteAgentRequest {
  agent_id: string;
  goal: string;
  workspace_id: string;
  parameters?: object;
  source_ids?: string[];
  artifact_output_type?: string;
}

interface ExecuteAgentResponse {
  run_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  result?: object;
  artifact_id?: string;
}

interface AgentsResponse {
  agents: AgentDefinitionAPI[];
  total: number;
}

interface IndustriesResponse {
  industries: IndustryAPI[];
}

interface RunsResponse {
  runs: AgentRunAPI[];
  total: number;
}

// ============================================================================
// Frontend Types (camelCase)
// ============================================================================

export interface AgentDefinition {
  id: string;
  name: string;
  industry: string;
  description: string;
  capabilities: string[];
  tools: string[];
  artifactTypes: string[];
  requiresSources: boolean;
}

export interface Industry {
  id: string;
  name: string;
  agentCount: number;
}

export interface AgentRun {
  runId: string;
  agentId: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  startedAt?: string;
  completedAt?: string;
  result?: object;
  artifactId?: string;
  error?: string;
}

export interface AgentExecutionStatus {
  runId: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  agent_name?: string;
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
  artifactId?: string;
}

// ============================================================================
// Mappers
// ============================================================================

const mapAgentFromAPI = (agent: AgentDefinitionAPI): AgentDefinition => ({
  id: agent.agent_id,
  name: agent.name,
  industry: agent.industry,
  description: agent.description,
  capabilities: agent.capabilities,
  tools: agent.tools,
  artifactTypes: agent.artifact_types,
  requiresSources: agent.requires_sources
});

const mapIndustryFromAPI = (industry: IndustryAPI): Industry => ({
  id: industry.id,
  name: industry.name,
  agentCount: industry.agent_count
});

const mapRunFromAPI = (run: AgentRunAPI): AgentRun => ({
  runId: run.run_id,
  agentId: run.agent_id,
  status: run.status,
  startedAt: run.started_at,
  completedAt: run.completed_at,
  result: run.result,
  artifactId: run.artifact_id,
  error: run.error
});

// ============================================================================
// Service
// ============================================================================

export const agentService = {
  /**
   * List all available agents
   * GET /agents
   */
  async listAgents(industry?: string): Promise<{
    agents: AgentDefinition[];
    total: number;
  }> {
    const response = await apiClient.get<AgentsResponse>('/agents', {
      params: industry ? { industry } : undefined
    });
    return {
      agents: response.agents.map(mapAgentFromAPI),
      total: response.total
    };
  },

  /**
   * Get agent details
   * GET /agents/{agent_id}
   */
  async getAgent(agentId: string): Promise<AgentDefinition> {
    const response = await apiClient.get<AgentDefinitionAPI>(`/agents/${agentId}`);
    return mapAgentFromAPI(response);
  },

  /**
   * List all industries
   * GET /agents/industries
   */
  async listIndustries(): Promise<Industry[]> {
    const response = await apiClient.get<IndustriesResponse>('/agents/industries');
    return response.industries.map(mapIndustryFromAPI);
  },

  /**
   * Execute an agent
   * POST /agents/execute
   */
  async executeAgent(request: {
    agentId: string;
    goal: string;
    workspaceId: string;
    parameters?: object;
    sourceIds?: string[];
    artifactOutputType?: string;
  }): Promise<AgentExecutionStatus> {
    const payload: ExecuteAgentRequest = {
      agent_id: request.agentId,
      goal: request.goal,
      workspace_id: request.workspaceId,
      parameters: request.parameters,
      source_ids: request.sourceIds,
      artifact_output_type: request.artifactOutputType
    };
    const response = await apiClient.post<ExecuteAgentResponse>('/agents/execute', payload);
    return {
      runId: response.run_id,
      status: response.status,
      result: response.result,
      artifactId: response.artifact_id
    };
  },

  /**
   * Get agent run history
   * GET /agents/{agent_id}/runs
   */
  async getRunHistory(agentId: string, page = 1, pageSize = 20): Promise<{
    runs: AgentRun[];
    total: number;
  }> {
    const response = await apiClient.get<RunsResponse>(`/agents/${agentId}/runs`, {
      params: { page, page_size: pageSize }
    });
    return {
      runs: response.runs.map(mapRunFromAPI),
      total: response.total
    };
  },

  /**
   * Get execution status for a specific run
   * GET /agents/runs/{run_id}
   */
  async getExecutionStatus(runId: string): Promise<AgentExecutionStatus> {
    const response = await apiClient.get<ExecuteAgentResponse>(`/agents/runs/${runId}`);
    return {
      runId: response.run_id,
      status: response.status,
      result: response.result,
      artifactId: response.artifact_id
    };
  }
};
