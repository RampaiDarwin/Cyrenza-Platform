/**
 * Cyrenza Agents API (v4)
 *
 * AI Agent discovery endpoints.
 *
 * v4 changes:
 *   - GET /agents?industry=... returns flat AgentInfo[]
 *   - GET /agents/{agent_id} returns AgentInfo
 *   - AgentInfo has tools[] instead of capabilities[]
 *   - Removed: /agents/catalog, /agents/async, /agents/{id}/execute
 *   - 80 agents across 8 industries (general-assistant and productivity-analysis removed)
 */

import { get } from './client';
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
 * v4 AgentInfo: { agent_id, name, description, industry, archetype, tools[], status }
 * Frontend Agent: { id, name, description, industry, category, capabilities, tools, status, ... }
 */
function normalizeAgent(raw: Record<string, unknown>): Agent {
  // v4 has tools[] instead of capabilities[] — map both ways
  const tools = (raw.tools ?? []) as string[];
  const capabilities = (raw.capabilities ?? tools) as string[];

  return {
    id: (raw.agent_id ?? raw.id ?? '') as string,
    name: (raw.name ?? '') as string,
    description: (raw.description ?? '') as string,
    industry: (raw.industry ?? raw.domain ?? '') as string,
    category: (raw.archetype ?? raw.category ?? '') as string,
    avatar_url: (raw.avatar_url as string) ?? undefined,
    capabilities,
    tools,
    input_schema: raw.input_schema as Record<string, unknown> | undefined,
    output_types: (raw.output_types ?? []) as string[],
    status: (raw.status as Agent['status']) ?? 'available',
    created_at: (raw.created_at ?? new Date().toISOString()) as string,
  };
}

function normalizeAgents(rawItems: unknown[]): Agent[] {
  return rawItems.map((item) => normalizeAgent(item as Record<string, unknown>));
}

// =============================================================================
// V4 STUB HELPER
// =============================================================================

function v4Stub(name: string): never {
  console.warn(`[v4] agentsApi.${name} is not available in Cyrenza v4`);
  throw new Error(`[v4] ${name} endpoint removed`);
}

export const agentsApi = {
  /**
   * List all available agents.
   * v4: GET /agents?industry=...&workspace_id=... → flat AgentInfo[]
   *
   * Pass `workspaceId` to filter by the workspace's per-workspace
   * `disabled_agents` allowlist (in addition to tenant-level filters).
   */
  async list(
    industry?: string,
    _page = 1,
    _pageSize = 100,
    workspaceId?: string
  ): Promise<AgentListResponse> {
    const raw = await get<unknown>('/agents', {
      industry: industry || undefined,
      workspace_id: workspaceId || undefined,
    });

    // v4 returns flat array; v3 returned { agents, total }
    let rawItems: unknown[];
    if (Array.isArray(raw)) {
      rawItems = raw;
    } else {
      const obj = raw as Record<string, unknown>;
      rawItems = (obj.agents ?? obj.items ?? []) as unknown[];
    }

    const items = normalizeAgents(rawItems);
    return { items, total: items.length, page: 1, page_size: items.length, has_more: false };
  },

  /**
   * Get agent by ID.
   * v4: GET /agents/{agent_id}?workspace_id=... → AgentInfo
   *
   * Pass `workspaceId` so the backend applies workspace-level disabled_agents
   * (call returns 403 if the agent is disabled for the workspace).
   */
  async get(agentId: string, workspaceId?: string): Promise<Agent> {
    const raw = await get<Record<string, unknown>>(
      `/agents/${agentId}`,
      workspaceId ? { workspace_id: workspaceId } : undefined
    );
    return normalizeAgent(raw);
  },

  /**
   * List industries with agent counts.
   * v4: Derived from list() — no dedicated endpoint.
   */
  async listIndustries(): Promise<IndustryListResponse> {
    const response = await this.list();
    const industries = new Map<string, number>();
    response.items.forEach((agent: Agent) => {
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
   * Get agents by industry.
   * v4: Uses list() with industry filter.
   */
  async getByIndustry(industry: string): Promise<Agent[]> {
    const response = await this.list(industry);
    return response.items;
  },

  /**
   * Search agents by query.
   * v4: Client-side filter on list() results.
   */
  async search(query: string, industry?: string): Promise<Agent[]> {
    const response = await this.list(industry);
    const lowerQuery = query.toLowerCase();
    return response.items.filter(
      (a) =>
        a.name.toLowerCase().includes(lowerQuery) ||
        a.description.toLowerCase().includes(lowerQuery)
    );
  },

  // =========================================================================
  // STUBBED ENDPOINTS (not available in v4)
  // =========================================================================

  async execute(_agentId: string, _request: AgentExecuteRequest): Promise<AgentExecuteResponse> {
    return v4Stub('execute');
  },

  async startAsync(_request: AgentExecuteRequest): Promise<AgentExecuteResponse> {
    return v4Stub('startAsync');
  },

  async listAsync(): Promise<{ items: AgentExecuteResponse[] }> {
    console.warn('[v4] agentsApi.listAsync is not available');
    return { items: [] };
  },

  async getExecution(_jobId: string): Promise<AgentExecuteResponse> {
    return v4Stub('getExecution');
  },

  async cancelExecution(_jobId: string): Promise<void> {
    return v4Stub('cancelExecution');
  },

  async retryExecution(_jobId: string): Promise<void> {
    return v4Stub('retryExecution');
  },

  getStreamUrl(_agentId: string): string {
    console.warn('[v4] Agent streaming endpoint removed — use chat/completions with agent_id');
    return '';
  },
};
