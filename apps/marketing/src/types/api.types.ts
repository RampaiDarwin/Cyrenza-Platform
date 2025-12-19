/**
 * TypeScript Types for Unified Services API
 * @version 2.0.0
 */

// ==================== WORKSPACE ====================

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
  member_count?: number;
  is_archived?: boolean;
}

export interface WorkspaceMember {
  user_id: string;
  workspace_id: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  joined_at: string;
  user?: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
}

// ==================== PROJECTS ====================

export interface Project {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  status: 'active' | 'completed' | 'archived';
  owner_id: string;
  created_at: string;
  updated_at: string;
  task_count?: number;
  completion_percentage?: number;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignee_id?: string;
  due_date?: string;
  created_at: string;
  updated_at: string;
}

export interface Milestone {
  id: string;
  project_id: string;
  name: string;
  due_date: string;
  status: 'pending' | 'completed';
  created_at: string;
}

// ==================== WIKI ====================

export interface WikiPage {
  id: string;
  workspace_id: string;
  title: string;
  content: string;
  parent_id?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  version: number;
}

// ==================== INSIGHTS ====================

export interface Insight {
  id: string;
  workspace_id: string;
  type: 'FINDING' | 'RECOMMENDATION' | 'TREND' | 'ALERT';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  content: string;
  status: 'READ' | 'UNREAD';
  created_at: string;
  metadata?: Record<string, any>;
}

// ==================== CANVAS ====================

export interface Canvas {
  id: string;
  workspace_id: string;
  name: string;
  type: 'spreadsheet' | 'document' | 'table';
  content: any;
  created_at: string;
  updated_at: string;
}

// ==================== DASHBOARD ====================

export interface DashboardData {
  workspaces: Workspace[];
  recent_activity: ActivityItem[];
  quick_stats: {
    total_workspaces: number;
    total_projects: number;
    total_tasks: number;
    pending_tasks: number;
  };
}

export interface ActivityItem {
  id: string;
  type: string;
  title: string;
  description?: string;
  timestamp: string;
  user?: {
    name: string;
    avatar?: string;
  };
}

// ==================== SETTINGS ====================

export interface WorkspaceSettings {
  workspace_id: string;
  theme?: string;
  notifications?: boolean;
  [key: string]: any;
}

export interface Integration {
  id: string;
  workspace_id: string;
  provider: string;
  status: 'connected' | 'disconnected';
  config: Record<string, any>;
  connected_at?: string;
}

// ==================== BUILDER ====================

export interface WorkflowTemplate {
  id: string;
  name: string;
  description?: string;
  steps: any[];
  created_at: string;
}

export interface GeneratedContent {
  type: string;
  content: any;
  metadata?: Record<string, any>;
}
