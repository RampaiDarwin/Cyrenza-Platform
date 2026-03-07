/**
 * Cyrenza Agents API
 * 
 * AI Agent discovery and execution endpoints.
 */

import { get, post, del } from './client';
import type {
  Agent,
  AgentListResponse,
  AgentExecuteRequest,
  AgentExecuteResponse,
  IndustryListResponse,
} from './types';

export const agentsApi = {
  /**
   * List all available agents
   */
  async list(
    industry?: string,
    page = 1,
    pageSize = 50
  ): Promise<AgentListResponse> {
    return get<AgentListResponse>('/agents', { 
      industry, 
      page, 
      page_size: pageSize 
    });
  },

  /**
   * Get agent by ID
   */
  async get(agentId: string): Promise<Agent> {
    return get<Agent>(`/agents/${agentId}`);
  },

  /**
   * List industries with agent counts
   * Note: Industries extracted from /agents/catalog response
   */
  async listIndustries(): Promise<IndustryListResponse> {
    // Backend doesn't have /agents/industries - derive from catalog
    const catalog = await get<AgentListResponse>('/agents/catalog');
    const industries = new Map<string, number>();
    catalog.items.forEach((agent: Agent) => {
      if (agent.industry) {
        industries.set(agent.industry, (industries.get(agent.industry) || 0) + 1);
      }
    });
    const industryItems = Array.from(industries.entries()).map(([name, count]) => ({
      id: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      description: `${name} AI Employees`,
      agent_count: count,
    }));
    return {
      items: industryItems,
      total: industryItems.length,
      page: 1,
      page_size: industryItems.length,
      has_more: false,
    };
  },

  /**
   * Get agents by industry
   */
  async getByIndustry(industry: string): Promise<Agent[]> {
    const response = await get<AgentListResponse>('/agents', { industry });
    return response.items;
  },

  /**
   * Search agents by query
   * Note: Uses catalog endpoint with search param - /agents/search doesn't exist
   */
  async search(query: string, industry?: string): Promise<Agent[]> {
    const response = await get<AgentListResponse>('/agents/catalog', { 
      search: query, 
      industry 
    });
    return response.items;
  },

  /**
   * Execute an agent (non-streaming)
   */
  async execute(
    agentId: string,
    request: AgentExecuteRequest
  ): Promise<AgentExecuteResponse> {
    return post<AgentExecuteResponse>(`/agents/${agentId}/execute`, {
      ...request,
      stream: false,
    });
  },

  /**
   * Start async agent job
   * Backend: POST /v1/agents/async
   */
  async startAsync(request: AgentExecuteRequest): Promise<AgentExecuteResponse> {
    return post<AgentExecuteResponse>('/agents/async', request);
  },

  /**
   * List async agent jobs
   * Backend: GET /v1/agents/async
   */
  async listAsync(): Promise<{ items: AgentExecuteResponse[] }> {
    return get('/agents/async');
  },

  /**
   * Get async job status
   * Backend uses /agents/async/{job_id} pattern
   */
  async getExecution(jobId: string): Promise<AgentExecuteResponse> {
    return get<AgentExecuteResponse>(`/agents/async/${jobId}`);
  },

  /**
   * Cancel an async job
   * Backend uses DELETE /agents/async/{job_id}
   */
  async cancelExecution(jobId: string): Promise<void> {
    return del(`/agents/async/${jobId}`);
  },

  /**
   * Retry a failed async job
   */
  async retryExecution(jobId: string): Promise<void> {
    return post(`/agents/async/${jobId}/retry`, {});
  },

  /**
   * Get streaming URL for agent execution
   */
  getStreamUrl(agentId: string): string {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    return `${baseUrl}/v1/agents/${agentId}/execute`;
  },
};
