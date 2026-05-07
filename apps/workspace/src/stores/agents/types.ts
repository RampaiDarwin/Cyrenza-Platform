/**
 * Cyrenza Agents Store Types
 */

// =============================================================================
// AGENT
// =============================================================================

export type AgentIndustry =
  | 'finance'
  | 'business'
  | 'consulting'
  | 'insurance'
  | 'residential_real_estate'
  | 'commercial_real_estate'
  | 'legal'
  | 'marketing';

export type AgentStatus = 'available' | 'busy' | 'offline' | 'maintenance';

export interface Agent {
  agent_id: string;
  name: string;
  display_name: string;
  description: string;
  industry: AgentIndustry;
  capabilities: string[];
  input_types: string[];
  output_types: string[];
  icon_url?: string;
  status: AgentStatus;
  config: AgentConfig;
  metadata?: AgentMetadata;
  created_at: string;
  updated_at: string;
}

export interface AgentConfig {
  model: string;
  temperature: number;
  max_tokens: number;
  system_prompt?: string;
  tools: string[];
}

export interface AgentMetadata {
  usage_count?: number;
  avg_response_time_ms?: number;
  success_rate?: number;
  last_used_at?: string;
}

// =============================================================================
// AGENT EXECUTION
// =============================================================================

export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface AgentExecution {
  execution_id: string;
  agent_id: string;
  conversation_id?: string;
  status: ExecutionStatus;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  error?: string;
  started_at: string;
  completed_at?: string;
  duration_ms?: number;
}

// =============================================================================
// AGENT REQUESTS
// =============================================================================

export interface ExecuteAgentRequest {
  input: Record<string, unknown>;
  context?: ExecutionContext;
  stream?: boolean;
}

export interface ExecutionContext {
  source_ids?: string[];
  conversation_id?: string;
  previous_outputs?: string[];
}

// =============================================================================
// AGENTS STORE
// =============================================================================

export interface AgentsState {
  // Agents
  agents: Map<string, Agent>;
  agentsByIndustry: Map<AgentIndustry, Agent[]>;

  // Selection
  selectedAgentId: string | null;
  favoriteAgentIds: Set<string>;

  // Executions
  activeExecutions: Map<string, AgentExecution>;
  executionHistory: AgentExecution[];

  // Loading
  isLoading: boolean;
  isExecuting: boolean;
  error: string | null;
}

export interface AgentsActions {
  // Fetch actions. `workspaceId` (when provided) applies the per-workspace
  // disabled_agents allowlist server-side.
  fetchAgents: (workspaceId?: string) => Promise<void>;
  fetchAgentById: (agentId: string, workspaceId?: string) => Promise<Agent | undefined>;
  fetchAgentsByIndustry: (industry: AgentIndustry, workspaceId?: string) => Promise<void>;

  // Selection actions
  selectAgent: (agentId: string | null) => void;
  toggleFavorite: (agentId: string) => void;

  // Execution actions
  executeAgent: (agentId: string, request: ExecuteAgentRequest) => Promise<AgentExecution | undefined>;
  cancelExecution: (executionId: string) => Promise<void>;
  getExecutionStatus: (executionId: string) => Promise<AgentExecution | undefined>;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type AgentsStore = AgentsState & AgentsActions;
