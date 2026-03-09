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

// =============================================================================
// HELPERS — normalise backend agent shape → frontend Agent interface
// =============================================================================

/**
 * Backend agent shape (from /v1/agents and /v1/agents/catalog):
 *   agent_id, name, description, domain|industry, capabilities, required_scopes,
 *   version?, archetype?, source_path?, is_valid?
 *
 * Frontend Agent shape (types.ts):
 *   id, name, description, industry, category, avatar_url?, capabilities,
 *   input_schema?, output_types, status, created_at
 */
function normalizeAgent(raw: Record<string, unknown>): Agent {
  return {
    id: (raw.agent_id ?? raw.id ?? '') as string,
    name: (raw.name ?? '') as string,
    description: (raw.description ?? '') as string,
    industry: (raw.industry ?? raw.domain ?? '') as string,
    category: (raw.archetype ?? raw.category ?? '') as string,
    avatar_url: (raw.avatar_url as string) ?? undefined,
    capabilities: (raw.capabilities ?? []) as string[],
    input_schema: raw.input_schema as Record<string, unknown> | undefined,
    output_types: (raw.output_types ?? []) as string[],
    status: (raw.status as Agent['status']) ?? 'available',
    created_at: (raw.created_at ?? new Date().toISOString()) as string,
  };
}

function normalizeAgents(rawItems: unknown[]): Agent[] {
  return rawItems.map((item) => normalizeAgent(item as Record<string, unknown>));
}

export const agentsApi = {
  /**
   * List all available agents
   * Backend returns { agents, total }, frontend expects { items, ... }
   */
  async list(
    industry?: string,
    page = 1,
    pageSize = 50
  ): Promise<AgentListResponse> {
    const raw = await get<Record<string, unknown>>('/agents', { 
      industry, 
      page, 
      page_size: pageSize 
    });
    // Normalize: backend uses "agents", frontend expects "items"
    const rawItems = (raw.agents ?? raw.items ?? []) as unknown[];
    const items = normalizeAgents(rawItems);
    const total = (raw.total as number) ?? items.length;
    return { items, total, page, page_size: pageSize, has_more: page * pageSize < total };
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
    const raw = await get<Record<string, unknown>>('/agents/catalog');
    const agents = normalizeAgents((raw.agents ?? raw.items ?? []) as unknown[]);
    const industries = new Map<string, number>();
    agents.forEach((agent: Agent) => {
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
    const raw = await get<Record<string, unknown>>('/agents', { industry });
    return normalizeAgents((raw.agents ?? raw.items ?? []) as unknown[]);
  },

  /**
   * Search agents by query
   * Note: Uses catalog endpoint with search param - /agents/search doesn't exist
   */
  async search(query: string, industry?: string): Promise<Agent[]> {
    const raw = await get<Record<string, unknown>>('/agents/catalog', { 
      search: query, 
      industry 
    });
    return normalizeAgents((raw.agents ?? raw.items ?? []) as unknown[]);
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
