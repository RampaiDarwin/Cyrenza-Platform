// Core AI Employee Types
export interface AIEmployee {
  id: string;
  name: string;
  role: string;
  department: string;
  avatar: string;
  status: 'available' | 'busy' | 'offline';
  expertise: string[];
  description: string;
  personality: string;
  capabilities: string[];
  workingHours: {
    timezone: string;
    schedule: string;
  };
  metrics: {
    tasksCompleted: number;
    avgResponseTime: number;
    successRate: number;
    lastActive: Date;
  };
}

// Project Types - Notion-like Project Management
export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  icon?: string;
  coverImage?: string;
  status: 'planning' | 'in-progress' | 'review' | 'completed' | 'on-hold' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  
  // Team and permissions
  teamMembers: ProjectMember[];
  aiEmployees: string[]; // AI Employee IDs assigned to this project
  
  // Project settings
  settings: ProjectSettings;
  
  // Timeline
  startDate?: Date;
  dueDate?: Date;
  completedAt?: Date;
  
  // Resources
  attachedFiles: ProjectFile[];
  tools: ProjectTool[];
  
  // Project pages (Notion-like)
  pages: ProjectPage[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastEditedBy: string;
}

export interface ProjectMember {
  userId: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer' | 'commenter';
  permissions: ProjectPermission[];
  addedAt: Date;
  addedBy: string;
}

export interface ProjectPermission {
  type: 'pages' | 'files' | 'settings' | 'ai-employees' | 'analytics';
  access: 'read' | 'write' | 'admin';
}

export interface ProjectSettings {
  isPublic: boolean;
  allowGuests: boolean;
  requireApproval: boolean;
  notifications: {
    milestones: boolean;
    deadlines: boolean;
    aiUpdates: boolean;
    teamChanges: boolean;
  };
  aiInstructions: string;
  approvalWorkflow: {
    enabled: boolean;
    approvers: string[];
    stages: ApprovalStage[];
  };
}

export interface ApprovalStage {
  id: string;
  name: string;
  approvers: string[];
  required: boolean;
  order: number;
}

export interface ProjectFile {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedBy: string;
  uploadedAt: Date;
  isPublic: boolean;
}

export interface ProjectTool {
  id: string;
  name: string;
  type: 'integration' | 'api' | 'custom';
  description: string;
  config: Record<string, any>;
  enabled: boolean;
}

export interface ProjectPage {
  id: string;
  projectId: string;
  title: string;
  content: any[]; // Notion-like blocks
  icon?: string;
  coverImage?: string;
  parentId?: string;
  order: number;
  isTemplate: boolean;
  metadata: {
    template?: 'meeting-notes' | 'task-list' | 'roadmap' | 'retrospective' | 'custom';
    tags: string[];
    lastViewed?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastEditedBy: string;
}

// Task and Conversation Types
export interface Task {
  id: string;
  title: string;
  description: string;
  assignedEmployeeId: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  result?: TaskResult;
  estimatedDuration?: number;
  actualDuration?: number;
}

export interface TaskResult {
  summary: string;
  details: string;
  attachments?: File[];
  recommendations?: string[];
  nextSteps?: string[];
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: 'user' | 'ai-employee';
  content: string;
  timestamp: Date;
  type: 'text' | 'file' | 'task-assignment' | 'task-result';
  metadata?: {
    taskId?: string;
    fileAttachments?: File[];
    mentions?: string[];
  };
}

export interface Conversation {
  id: string;
  participantIds: string[];
  title: string;
  lastMessage?: Message;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  context?: string;
}

// User and Organization Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'employee' | 'viewer';
  avatar?: string;
  department: string;
  permissions: Permission[];
  preferences: UserPreferences;
  createdAt: Date;
  lastActive: Date;
}

export interface Permission {
  resource: string;
  actions: ('read' | 'write' | 'delete' | 'admin')[];
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  notifications: {
    email: boolean;
    push: boolean;
    desktop: boolean;
  };
  dashboard: {
    layout: 'grid' | 'list';
    widgets: string[];
  };
}

export interface Organization {
  id: string;
  name: string;
  plan: 'starter' | 'professional' | 'enterprise';
  settings: OrganizationSettings;
  branding?: {
    logo: string;
    primaryColor: string;
    secondaryColor: string;
  };
}

export interface OrganizationSettings {
  allowedDomains: string[];
  ssoEnabled: boolean;
  dataRetentionDays: number;
  maxAIEmployees: number;
  customInstructions?: string;
}

// Analytics and Metrics Types
export interface Analytics {
  period: 'day' | 'week' | 'month' | 'quarter' | 'year';
  metrics: {
    totalTasks: number;
    completedTasks: number;
    avgCompletionTime: number;
    userEngagement: number;
    aiEmployeeUtilization: number;
    cost: number;
  };
  trends: {
    taskVolume: DataPoint[];
    completionRate: DataPoint[];
    responseTime: DataPoint[];
  };
}

export interface DataPoint {
  timestamp: Date;
  value: number;
}

// UI State Types
export interface UIState {
  sidebarCollapsed: boolean;
  activeConversation?: string;
  selectedAIEmployee?: string;
  currentPage: string;
  modals: {
    [key: string]: boolean;
  };
  loading: {
    [key: string]: boolean;
  };
}

// API Response Types
export interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form Types
export interface CreateTaskForm {
  title: string;
  description: string;
  assigneeId: string;
  priority: Task['priority'];
  dueDate?: string;
}

export interface CreateAIEmployeeForm {
  name: string;
  role: string;
  department: string;
  expertise: string[];
  description: string;
  personality: string;
  capabilities: string[];
}

// Search and Filter Types
export interface SearchFilters {
  query?: string;
  department?: string;
  status?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  tags?: string[];
}

export interface SortOptions {
  field: string;
  direction: 'asc' | 'desc';
}
