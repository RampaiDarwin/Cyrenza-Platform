// Core workspace data structures for Notion-like AI workspace

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'member' | 'viewer';
  createdAt: Date;
  updatedAt: Date;
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  members: WorkspaceMember[];
  settings: WorkspaceSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkspaceMember {
  userId: string;
  role: 'admin' | 'member' | 'viewer';
  permissions: Permission[];
  joinedAt: Date;
}

export interface Permission {
  type: 'read' | 'write' | 'admin';
  scope: 'workspace' | 'page' | 'block';
  resourceId?: string;
}

export interface WorkspaceSettings {
  allowPublicPages: boolean;
  defaultPagePermissions: Permission[];
  aiEnabled: boolean;
  integrations: string[];
}

export interface Page {
  id: string;
  workspaceId: string;
  parentId?: string; // For nested pages
  title: string;
  icon?: string;
  coverImage?: string;
  content?: string; // Simple text content instead of blocks
  metadata: PageMetadata;
  permissions: Permission[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastEditedBy: string;
}

export interface PageMetadata {
  isTemplate: boolean;
  isArchived: boolean;
  isPublic: boolean;
  tags: string[];
  aiContext?: string; // AI-specific context about this page
  suggestedActions?: AIAction[];
}

// Rich text for content
export interface RichText {
  type: 'text' | 'mention' | 'equation' | 'date';
  text?: {
    content: string;
    link?: {
      url: string;
    };
  };
  mention?: {
    type: 'user' | 'page' | 'ai-employee';
    id: string;
  };
  equation?: {
    expression: string;
  };
  annotations: {
    bold?: boolean;
    italic?: boolean;
    strikethrough?: boolean;
    underline?: boolean;
    code?: boolean;
    color?: string;
    backgroundColor?: string;
  };
  href?: string;
}

export interface FileObject {
  name: string;
  type: string;
  size: number;
  url: string;
  caption?: RichText[];
}

export interface AIAction {
  id: string;
  type: 'summarize' | 'translate' | 'draft' | 'research' | 'automate' | 'custom';
  label: string;
  description: string;
  prompt: string;
  parameters?: { [key: string]: any };
  icon?: string;
  category: 'content' | 'analysis' | 'automation' | 'communication';
}

export interface AIWorkflow {
  id: string;
  name: string;
  description: string;
  steps: AIWorkflowStep[];
  triggers: AITrigger[];
  status: 'active' | 'paused' | 'completed';
  schedule?: string; // Cron expression for recurring workflows
}

export interface AIWorkflowStep {
  id: string;
  type: 'ai_action' | 'user_input' | 'condition' | 'notification';
  action?: AIAction;
  condition?: {
    field: string;
    operator: 'equals' | 'contains' | 'greater_than' | 'less_than';
    value: any;
  };
  order: number;
  dependencies: string[];
}

export interface AITrigger {
  type: 'manual' | 'schedule' | 'event' | 'webhook';
  event?: 'page_created' | 'mention' | 'deadline_approaching';
  schedule?: string;
  webhook?: { url: string; method: string };
}

export interface Comment {
  id: string;
  pageId: string;
  userId: string;
  content: RichText[];
  parentId?: string; // For threaded comments
  resolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AIRequest {
  id: string;
  workspaceId: string;
  pageId?: string;
  userId: string;
  type: 'chat' | 'action' | 'workflow';
  prompt: string;
  response?: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  metadata: {
    model: string;
    context: string[];
    tokens?: number;
    processingTime?: number;
  };
  createdAt: Date;
  completedAt?: Date;
}

export interface Event {
  id: string;
  workspaceId: string;
  type: 'page_created' | 'comment_added' | 'ai_response' | 'user_joined';
  resourceId: string; // pageId, etc.
  userId: string;
  data: { [key: string]: any };
  timestamp: Date;
}

// Real-time collaboration types
export interface Cursor {
  userId: string;
  pageId: string;
  position: number;
  selection?: {
    start: number;
    end: number;
  };
  lastSeen: Date;
}

export interface Presence {
  userId: string;
  pageId: string;
  cursor?: Cursor;
  status: 'active' | 'idle' | 'away';
  lastSeen: Date;
}

// Search and filtering
export interface SearchResult {
  type: 'page' | 'comment';
  id: string;
  title: string;
  content: string;
  pageId: string;
  workspaceId: string;
  relevance: number;
  highlights: string[];
}

export interface Filter {
  type: 'author' | 'date' | 'type' | 'tag' | 'ai_generated';
  operator: 'equals' | 'contains' | 'before' | 'after' | 'in';
  value: any;
}

// Navigation and tree structure
export interface NavigationItem {
  id: string;
  type: 'page' | 'workspace' | 'team' | 'ai_suggestion';
  title: string;
  icon?: string;
  href: string;
  children?: NavigationItem[];
  isExpanded?: boolean;
  hasChildren?: boolean;
  metadata?: {
    unreadComments?: number;
    aiSuggested?: boolean;
    lastModified?: Date;
  };
}

// Suggested AI actions and pages
export interface AISuggestion {
  id: string;
  type: 'page' | 'action' | 'workflow';
  title: string;
  description: string;
  confidence: number;
  context: string[];
  action?: AIAction;
  pageTemplate?: Partial<Page>;
  workflowTemplate?: Partial<AIWorkflow>;
  createdAt: Date;
}

// Project Management Types - Notion-like Project Management
export interface Project {
  id: string;
  name: string;
  description: string;
  icon?: string;
  status: 'planning' | 'in-progress' | 'review' | 'completed' | 'on-hold' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  teamMembers: ProjectMember[];
  startDate?: Date;
  dueDate?: Date;
  budget?: number;
  timeline?: string;
  createdAt: Date;
  updatedAt: Date;
  
  // Editable project content fields
  businessCase?: string;
  projectOverview?: string;
  charter?: string;
  managementPlan?: string;
  scope?: string;
  risks?: string;
  notes?: string;
  objectives?: string;
  deliverables?: string;
  
  // Custom content that users can freely edit
  customContent?: { [key: string]: string };
  
  // Customizable project tabs/pages
  customTabs?: ProjectTab[];
}

// Interface for user-customizable project tabs
export interface ProjectTab {
  id: string;
  name: string;
  icon?: string;
  order: number;
  content?: string;
  blocks?: ContentBlock[]; // Rich content blocks like Notion
}

// Rich content block system like Notion
export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  content: any; // Flexible content based on block type
  properties?: Record<string, any>;
  children?: ContentBlock[];
  createdAt: Date;
  updatedAt: Date;
}

export type ContentBlockType = 
  | 'text'
  | 'heading1'
  | 'heading2' 
  | 'heading3'
  | 'bulleted-list'
  | 'numbered-list'
  | 'checkbox'
  | 'quote'
  | 'divider'
  | 'table'
  | 'timeline'
  | 'kanban'
  | 'gallery'
  | 'image'
  | 'video'
  | 'audio'
  | 'file'
  | 'link-preview'
  | 'embed'
  | 'chart-bar'
  | 'chart-line'
  | 'chart-pie'
  | 'calendar'
  | 'database'
  | 'board'
  | 'list-view'
  | 'code'
  | 'math'
  | 'toggle'
  | 'callout';

// Execution Framework Types
export interface ProjectExecutionPlan {
  methodology: 'agile' | 'waterfall' | 'hybrid' | 'lean' | 'custom';
  phases: ProjectPhase[];
  governance: {
    steeringCommittee: string[];
    projectBoard: string[];
    reportingFrequency: 'daily' | 'weekly' | 'bi-weekly' | 'monthly';
    reviewCycles: ProjectReviewCycle[];
  };
  resources: {
    budget: {
      allocated: number;
      spent: number;
      currency: string;
    };
    timeAllocation: {
      totalHours: number;
      spentHours: number;
    };
    teamCapacity: {
      fullTimeEquivalent: number;
      peakCapacity: number;
    };
  };
}

export interface ProjectPhase {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  status: 'not-started' | 'in-progress' | 'completed' | 'delayed' | 'blocked';
  progress: number; // 0-100
  deliverables: string[]; // IDs of deliverables
  dependencies: string[]; // IDs of other phases
  criticalPath: boolean;
  owner: string;
  budget: number;
  actualSpent: number;
}

export interface ProjectMilestone {
  id: string;
  name: string;
  description: string;
  dueDate: Date;
  status: 'upcoming' | 'at-risk' | 'completed' | 'missed';
  criticalPath: boolean;
  deliverables: string[];
  dependencies: string[];
  stakeholders: string[];
  successCriteria: string[];
  completedAt?: Date;
  notes?: string;
}

export interface ProjectDeliverable {
  id: string;
  name: string;
  description: string;
  type: 'document' | 'software' | 'hardware' | 'service' | 'process' | 'data' | 'other';
  status: 'planned' | 'in-progress' | 'review' | 'approved' | 'delivered' | 'rejected';
  priority: 'critical' | 'high' | 'medium' | 'low';
  owner: string;
  reviewers: string[];
  dueDate: Date;
  deliveredAt?: Date;
  acceptanceCriteria: string[];
  qualityGates: QualityGate[];
  dependencies: string[];
  attachments: string[];
  approvals: DeliverableApproval[];
}

export interface QualityGate {
  id: string;
  name: string;
  criteria: string;
  status: 'pending' | 'passed' | 'failed';
  reviewer: string;
  reviewedAt?: Date;
  notes?: string;
}

export interface DeliverableApproval {
  id: string;
  approver: string;
  status: 'pending' | 'approved' | 'rejected' | 'conditional';
  approvedAt?: Date;
  comments?: string;
  conditions?: string[];
}

export interface ProjectRisk {
  id: string;
  title: string;
  description: string;
  category: 'technical' | 'business' | 'operational' | 'financial' | 'regulatory' | 'strategic';
  probability: 'very-low' | 'low' | 'medium' | 'high' | 'very-high';
  impact: 'very-low' | 'low' | 'medium' | 'high' | 'very-high';
  riskScore: number; // calculated from probability * impact
  status: 'identified' | 'monitoring' | 'mitigating' | 'resolved' | 'accepted';
  owner: string;
  identifiedBy: string;
  identifiedAt: Date;
  mitigationPlan: string;
  contingencyPlan: string;
  lastReviewed: Date;
  reviewNotes: string;
}

export interface ProjectKPI {
  id: string;
  name: string;
  description: string;
  category: 'schedule' | 'budget' | 'quality' | 'scope' | 'stakeholder' | 'business';
  metric: string;
  target: number;
  current: number;
  unit: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  trend: 'improving' | 'stable' | 'declining';
  status: 'on-track' | 'at-risk' | 'off-track';
  lastUpdated: Date;
  updatedBy: string;
  history: KPIDataPoint[];
}

export interface KPIDataPoint {
  date: Date;
  value: number;
  notes?: string;
}

export interface ProjectReviewCycle {
  id: string;
  name: string;
  frequency: 'weekly' | 'bi-weekly' | 'monthly' | 'quarterly';
  participants: string[];
  agenda: string[];
  lastReview?: Date;
  nextReview: Date;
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
