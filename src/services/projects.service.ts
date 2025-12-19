/**
 * Projects Service (Canvases, Tasks, Project Management)
 * Unified service for all project-related operations
 * 
 * @version 2.0.0
 */

import { callService } from './unified-service';
import type { Project, Task, Milestone } from '../types/api.types';
import type { AgentExecutionStatus } from './agents.service';

/**
 * Projects Service - All Project Operations
 */
export const projectsService = {
  // ==================== ORIGINAL ACTIONS (14) ====================

  /**
   * List projects
   */
  async list(workspace_id: string, filters?: any) {
    try {
      const response = await callService<any, Project[]>(
        'projects',
        'list',
        { workspace_id },
        { filters }
      );
      return response.data || [];
    } catch (error) {
      console.error('[Projects] Failed to list projects:', error);
      return [];
    }
  },

  /**
   * Get project by ID
   */
  async get(id: string) {
    try {
      const response = await callService<{ id: string }, Project>('projects', 'get', { id });
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to get project:', error);
      return null;
    }
  },

  /**
   * Create project
   */
  async create(workspace_id: string, data: { name: string; description?: string }) {
    try {
      const response = await callService<any, Project>(
        'projects',
        'create',
        { workspace_id, ...data }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to create project:', error);
      return null;
    }
  },

  /**
   * Update project
   */
  async update(id: string, updates: any) {
    try {
      const response = await callService<any, Project>(
        'projects',
        'update',
        { id, ...updates }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to update project:', error);
      return null;
    }
  },

  /**
   * Delete project
   */
  async delete(id: string) {
    try {
      await callService<{ id: string }, void>('projects', 'delete', { id });
      return true;
    } catch (error) {
      console.error('[Projects] Failed to delete project:', error);
      return false;
    }
  },

  /**
   * Create task in project
   */
  async createTask(project_id: string, data: { title: string; description?: string; assignee?: string }) {
    try {
      const response = await callService<any, Task>(
        'projects',
        'create_task',
        { project_id, ...data }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to create task:', error);
      return null;
    }
  },

  /**
   * Get tasks for project
   */
  async getTasks(project_id: string, filters?: any) {
    try {
      const response = await callService<any, Task[]>(
        'projects',
        'get_tasks',
        { project_id },
        { filters }
      );
      return response.data || [];
    } catch (error) {
      console.error('[Projects] Failed to get tasks:', error);
      return [];
    }
  },

  /**
   * Update task
   */
  async updateTask(task_id: string, updates: any) {
    try {
      const response = await callService<any, Task>(
        'projects',
        'update_task',
        { task_id, ...updates }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to update task:', error);
      return null;
    }
  },

  /**
   * Delete task
   */
  async deleteTask(task_id: string) {
    try {
      await callService<{ task_id: string }, void>('projects', 'delete_task', { task_id });
      return true;
    } catch (error) {
      console.error('[Projects] Failed to delete task:', error);
      return false;
    }
  },

  /**
   * Create milestone
   */
  async createMilestone(project_id: string, data: { name: string; due_date: string }) {
    try {
      const response = await callService<any, Milestone>(
        'projects',
        'create_milestone',
        { project_id, ...data }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to create milestone:', error);
      return null;
    }
  },

  /**
   * Get milestones for project
   */
  async getMilestones(project_id: string) {
    try {
      const response = await callService<{ project_id: string }, Milestone[]>(
        'projects',
        'get_milestones',
        { project_id }
      );
      return response.data || [];
    } catch (error) {
      console.error('[Projects] Failed to get milestones:', error);
      return [];
    }
  },

  /**
   * Get project timeline
   */
  async getTimeline(project_id: string) {
    try {
      const response = await callService<{ project_id: string }, any>(
        'projects',
        'get_timeline',
        { project_id }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to get timeline:', error);
      return null;
    }
  },

  /**
   * Get single task by ID
   */
  async getTask(task_id: string) {
    try {
      const response = await callService<{ task_id: string }, any>(
        'projects',
        'get_task',
        { task_id }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to get task:', error);
      return null;
    }
  },

  // ==================== NEW: AI EMPLOYEE ACTIONS (7) ====================

  /**
   * Generate project with AI Employee
   * Agent creates entire project structure from natural language description
   */
  async generateProjectWithAgent(
    workspace_id: string,
    agent_id: string,
    requirements: {
      description: string;
      goals?: string[];
      constraints?: string[];
      timeline?: string;
    }
  ) {
    try {
      const response = await callService<any, { project: Project; tasks: Task[]; execution_id: string }>(
        'projects',
        'generate_project_with_agent',
        {
          workspace_id,
          agent_id,
          requirements,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to generate project with agent:', error);
      return null;
    }
  },

  /**
   * Analyze project with AI Employee
   * Agent provides insights on project status, risks, and recommendations
   */
  async analyzeProjectWithAgent(project_id: string, agent_id: string, analysis_type?: 'status' | 'risks' | 'optimization' | 'full') {
    try {
      const response = await callService<any, {
        analysis: any;
        recommendations: string[];
        risks: any[];
        insights: string[];
        execution_id: string;
      }>(
        'projects',
        'analyze_project_with_agent',
        {
          project_id,
          agent_id,
          analysis_type: analysis_type || 'full',
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to analyze project with agent:', error);
      return null;
    }
  },

  /**
   * Assign AI Employee to task
   * Links specific agent to work on a task
   */
  async assignAgentToTask(task_id: string, agent_id: string, instructions?: string) {
    try {
      const response = await callService<any, { task: Task; execution_id: string; status: AgentExecutionStatus }>(
        'projects',
        'assign_agent_to_task',
        {
          task_id,
          agent_id,
          instructions,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to assign agent to task:', error);
      return null;
    }
  },

  /**
   * Get agent task recommendations
   * AI suggests which agents should work on which tasks
   */
  async getAgentTaskRecommendations(project_id: string) {
    try {
      const response = await callService<any, {
        recommendations: Array<{
          task_id: string;
          task_title: string;
          recommended_agents: Array<{
            agent_id: string;
            agent_name: string;
            match_score: number;
            reasoning: string;
          }>;
        }>;
      }>(
        'projects',
        'get_agent_task_recommendations',
        { project_id }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to get agent task recommendations:', error);
      return null;
    }
  },

  /**
   * Generate tasks with AI Employee
   * Agent breaks down project into detailed task list
   */
  async generateTasksWithAgent(
    project_id: string,
    agent_id: string,
    context?: {
      focus_area?: string;
      priority?: 'high' | 'medium' | 'low';
      milestone_id?: string;
    }
  ) {
    try {
      const response = await callService<any, {
        tasks: Task[];
        reasoning: string;
        dependencies: Array<{ task_id: string; depends_on: string[] }>;
        execution_id: string;
      }>(
        'projects',
        'generate_tasks_with_agent',
        {
          project_id,
          agent_id,
          context,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to generate tasks with agent:', error);
      return null;
    }
  },

  /**
   * Optimize project with AI Employee
   * Agent suggests improvements to project structure, timeline, resources
   */
  async optimizeProjectWithAgent(project_id: string, agent_id: string, optimization_goals?: string[]) {
    try {
      const response = await callService<any, {
        optimizations: Array<{
          type: 'timeline' | 'resources' | 'structure' | 'risk';
          current_state: string;
          suggested_change: string;
          expected_impact: string;
          priority: number;
        }>;
        estimated_improvement: {
          time_saved?: string;
          cost_saved?: string;
          risk_reduced?: string;
        };
        execution_id: string;
      }>(
        'projects',
        'optimize_project_with_agent',
        {
          project_id,
          agent_id,
          optimization_goals,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to optimize project with agent:', error);
      return null;
    }
  },

  /**
   * Get project insights from AI Employees
   * Aggregated insights from multiple agents about project health
   */
  async getProjectAgentInsights(project_id: string, agent_ids?: string[]) {
    try {
      const response = await callService<any, {
        insights: Array<{
          agent_id: string;
          agent_name: string;
          insight_type: 'progress' | 'blocker' | 'opportunity' | 'risk';
          message: string;
          confidence: number;
          timestamp: string;
        }>;
        overall_health: 'excellent' | 'good' | 'fair' | 'poor';
        summary: string;
      }>(
        'projects',
        'get_project_agent_insights',
        {
          project_id,
          agent_ids,
        }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Projects] Failed to get project agent insights:', error);
      return null;
    }
  },

};

export default projectsService;
