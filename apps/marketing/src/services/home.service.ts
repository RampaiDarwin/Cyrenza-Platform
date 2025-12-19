/**
 * Home Service (Chat Interface & AI Employees)
 * Unified service for chat conversations, messages, and AI employee interactions
 * 
 * @version 2.1.0 - Enhanced with AI Employee capabilities
 */

import { callService } from './unified-service';
import type { Agent, AgentExecutionStatus } from './agents.service';

// Types
export interface ChatMessage {
  id: string;
  conversation_id: string;
  content: string;
  role: 'user' | 'assistant';
  created_at: string;
  attachments?: string[];
  task_created?: boolean;
  task_id?: string;
  agent_id?: string;
  agent_name?: string;
}

export interface Conversation {
  id: string;
  title: string;
  participants: string[];
  created_at: string;
  updated_at: string;
  archived?: boolean;
}

export interface DashboardData {
  workspaces: any[];
  recent_activity: any[];
  quick_stats: {
    total_workspaces: number;
    total_projects: number;
    total_tasks: number;
    pending_tasks: number;
  };
}

/**
 * Home Service - Chat Interface & AI Employee Operations
 */
export const homeService = {
  // ==================== Original Actions ====================
  
  /**
   * Get dashboard data (home view)
   */
  async getDashboard() {
    try {
      const response = await callService<undefined, DashboardData>('home', 'dashboard');
      return response.data || null;
    } catch (error) {
      console.error('[Home] Failed to get dashboard:', error);
      return null;
    }
  },

  /**
   * Get recent activity
   */
  async getRecentActivity(limit?: number) {
    try {
      const response = await callService<any, any[]>(
        'home',
        'recent_activity',
        {},
        { limit: limit || 20 }
      );
      return response.data || [];
    } catch (error) {
      console.error('[Home] Failed to get recent activity:', error);
      return [];
    }
  },

  /**
   * Get quick stats
   */
  async getQuickStats() {
    try {
      const response = await callService<undefined, any>('home', 'quick_stats');
      return response.data || null;
    } catch (error) {
      console.error('[Home] Failed to get quick stats:', error);
      return null;
    }
  },

  /**
   * Get notifications
   */
  async getNotifications(unread_only?: boolean) {
    try {
      const response = await callService<any, any[]>(
        'home',
        'notifications',
        { unread_only: unread_only || false }
      );
      return response.data || [];
    } catch (error) {
      console.error('[Home] Failed to get notifications:', error);
      return [];
    }
  },

  /**
   * Search across workspace
   */
  async search(query: string, filters?: any) {
    try {
      const response = await callService<any, any[]>(
        'home',
        'search',
        { query, filters }
      );
      return response.data || [];
    } catch (error) {
      console.error('[Home] Failed to search:', error);
      return [];
    }
  },

  /**
   * Get AI insights
   */
  async getInsights() {
    try {
      const response = await callService<undefined, any[]>('home', 'get_insights');
      return response.data || [];
    } catch (error) {
      console.error('[Home] Failed to get insights:', error);
      return [];
    }
  },

  /**
   * Create task (for AI chat)
   */
  async createTask(data: { content: string; attachments?: any[] }): Promise<any> {
    return (await callService('home', 'create_task', {
      title: data.content,
      description: data.content,
      attachments: data.attachments || [],
    })).data;
  },

  // ==================== NEW: AI Employee Actions ====================

  /**
   * Send message to a specific AI employee and trigger execution
   * Primary method for AI chat interface
   * 
   * @param agent_id - Agent identifier
   * @param message - User message
   * @param context - Current workspace context
   */
  async sendMessageToAgent(
    agent_id: string,
    message: string,
    context?: {
      workspace_id?: string;
      project_id?: string;
      canvas_id?: string;
      conversation_id?: string;
    }
  ): Promise<{
    message_id: string;
    execution_id: string;
    agent_name: string;
    status: string;
  }> {
    const response = await callService<any, any>(
      'home',
      'send_message_to_agent',
      { agent_id, message, context }
    );
    return response.data;
  },

  /**
   * Ask a question to an AI employee (quick query without full task execution)
   * 
   * @param agent_id - Agent identifier
   * @param question - User question
   * @param context - Current context
   */
  async askAgent(
    agent_id: string,
    question: string,
    context?: Record<string, any>
  ): Promise<{
    answer: string;
    agent_name: string;
    confidence: number;
    sources?: any[];
  }> {
    const response = await callService<any, any>(
      'home',
      'ask_agent',
      { agent_id, question, context }
    );
    return response.data;
  },

  /**
   * Get AI agent suggestions based on current context
   * Used to recommend which agents to use for current task
   * 
   * @param context - Current workspace context
   */
  async getAgentSuggestions(context: {
    workspace_id?: string;
    current_page?: string;
    recent_activity?: string[];
    user_input?: string;
  }): Promise<Agent[]> {
    const response = await callService<any, { agents: Agent[] }>(
      'home',
      'get_agent_suggestions',
      context
    );
    return response.data?.agents || [];
  },

  /**
   * Execute a quick task with an AI employee
   * For simple, one-off tasks from the chat interface
   * 
   * @param agent_id - Agent identifier
   * @param task_description - Natural language task description
   */
  async executeQuickTask(
    agent_id: string,
    task_description: string
  ): Promise<{
    execution_id: string;
    status: string;
    estimated_completion?: string;
  }> {
    const response = await callService<any, any>(
      'home',
      'execute_quick_task',
      { agent_id, task_description }
    );
    return response.data;
  },

  /**
   * Get all active agent tasks for current user
   * Shows what AI employees are currently working on
   */
  async getActiveAgentTasks(): Promise<Array<{
    execution_id: string;
    agent_id: string;
    agent_name: string;
    task_description: string;
    status: string;
    progress: number;
    started_at: string;
  }>> {
    const response = await callService<undefined, any>(
      'home',
      'get_active_agent_tasks'
    );
    return response.data?.tasks || [];
  },

  /**
   * Get execution status for an agent task
   * Used for real-time progress updates in chat
   * 
   * @param execution_id - Execution identifier
   */
  async getAgentExecutionStatus(execution_id: string): Promise<AgentExecutionStatus> {
    const response = await callService<{ execution_id: string }, { status: AgentExecutionStatus }>(
      'home',
      'get_agent_execution_status',
      { execution_id }
    );
    return response.data?.status!;
  },

  /**
   * Cancel a running agent execution
   * 
   * @param execution_id - Execution identifier
   */
  async cancelAgentExecution(execution_id: string): Promise<{
    success: boolean;
    message: string;
  }> {
    const response = await callService<{ execution_id: string }, any>(
      'home',
      'cancel_agent_execution',
      { execution_id }
    );
    return response.data;
  },

  /**
   * Search for AI employees from chat interface
   * Quick agent discovery without leaving chat
   * 
   * @param query - Search query
   * @param industry - Optional industry filter
   * @param capabilities - Optional capability filters
   */
  async searchAgents(
    query: string,
    industry?: string,
    capabilities?: string[]
  ): Promise<Agent[]> {
    const response = await callService<any, { agents: Agent[] }>(
      'home',
      'search_agents',
      { query, industry, capabilities }
    );
    return response.data?.agents || [];
  },

  /**
   * Get recommended agents for current context
   * Smart suggestions based on what user is trying to do
   * 
   * @param context - Current workspace context
   */
  async getRecommendedAgents(context: {
    workspace_id?: string;
    recent_messages?: string[];
    current_task?: string;
  }): Promise<Agent[]> {
    const response = await callService<any, { agents: Agent[] }>(
      'home',
      'get_recommended_agents',
      context
    );
    return response.data?.agents || [];
  },
};

export default homeService;
