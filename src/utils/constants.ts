import type { AIEmployee } from '@/types';

// Application Constants
export const APP_NAME = 'Cyrenza';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Next-generation AI Employee platform for modern organizations';

// Route Constants
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  AI_EMPLOYEES: '/ai-employees',
  TASKS: '/tasks',
  CONVERSATIONS: '/conversations',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings',
  PROFILE: '/profile',
  LOGIN: '/login',
  REGISTER: '/register',
} as const;

// API Endpoints - Updated to match Cyrenza Backend AIE API
export const API_ENDPOINTS = {
  // Authentication
  auth: {
    register: '/api/v1/auth/register',
    login: '/api/v1/auth/login', 
    logout: '/api/v1/auth/logout',
    me: '/api/v1/auth/me',
    google: '/api/v1/auth/oauth/google',
    apple: '/api/v1/auth/oauth/apple', 
    microsoft: '/api/v1/auth/oauth/microsoft',
    changePassword: '/api/v1/auth/change-password',
    forgotPassword: '/api/v1/auth/forgot-password',
    resetPassword: '/api/v1/auth/reset-password',
    verifyEmail: '/api/v1/auth/verify-email',
    sessions: '/api/v1/auth/sessions'
  },
  
  // Users
  users: {
    profile: '/api/v1/auth/profile',
    avatar: '/api/v1/auth/avatar',
    preferences: '/api/v1/auth/preferences',
    password: '/api/v1/auth/password',
    deactivate: '/api/v1/auth/deactivate',
    list: '/api/v1/users/',
    byId: (user_id: string) => `/api/v1/users/${user_id}`,
    activity: '/api/v1/users/user-extensions/activity',
    invite: '/api/v1/users/user-extensions/invite',
    search: '/api/v1/users/user-extensions/search',
    suggestions: '/api/v1/users/user-extensions/suggestions',
    departments: '/api/v1/users/user-extensions/departments',
    roles: '/api/v1/users/user-extensions/roles'
  },
  
  // AI Employees  
  aiEmployees: {
    list: '/api/v1/agents/elite-employees/',
    byId: (agent_id: string) => `/api/v1/agents/elite-employees/${agent_id}`,
    status: (agent_id: string) => `/api/v1/agents/elite-employees/${agent_id}/status`,
    chat: (agent_id: string) => `/api/v1/agents/elite-employees/${agent_id}/chat`,
    capabilities: (agent_id: string) => `/api/v1/agents/elite-employees/${agent_id}/capabilities`,
    metrics: (agent_id: string) => `/api/v1/agents/elite-employees/${agent_id}/metrics`,
    conversations: (agent_id: string) => `/api/v1/agents/elite-employees/${agent_id}/conversations`,
    interact: (agent_id: string) => `/api/v1/agents/elite-employees/${agent_id}/interact`,
    memory: (agent_id: string) => `/api/v1/agents/elite-employees/${agent_id}/memory`,
    deploy: '/api/v1/agents/elite-employees/deploy',
    deployAll: '/api/v1/agents/elite-employees/deploy-all',
    workforceSummary: '/api/v1/agents/elite-employees/workforce/summary'
  },
  
  // Tasks
  tasks: {
    list: '/api/v1/collaboration/tasks/',
    byId: (task_id: string) => `/api/v1/collaboration/tasks/${task_id}`,
    status: (task_id: string) => `/api/v1/collaboration/tasks/${task_id}`,
    execute: (task_id: string) => `/api/v1/collaboration/tasks/${task_id}/execute`,
    assign: (task_id: string) => `/api/v1/collaboration/tasks/${task_id}/assign`,
    attachments: (task_id: string) => `/api/v1/collaboration/tasks/${task_id}/attachments`,
    subtasks: (task_id: string) => `/api/v1/collaboration/tasks/${task_id}/subtasks`,
    results: (task_id: string) => `/api/v1/collaboration/tasks/${task_id}/results`,
    executions: (task_id: string) => `/api/v1/collaboration/tasks/${task_id}/executions`,
    bulk: '/api/v1/collaboration/tasks/bulk'
  },
  
  // Projects
  projects: {
    list: '/api/v1/collaboration/projects/',
    byId: (project_id: string) => `/api/v1/collaboration/projects/${project_id}`,
    members: (project_id: string) => `/api/v1/collaboration/projects/${project_id}/members`,
    pages: (project_id: string) => `/api/v1/collaboration/projects/${project_id}/pages`,
    tools: (project_id: string) => `/api/v1/collaboration/projects/${project_id}/tools`,
    aiEmployees: (project_id: string) => `/api/v1/collaboration/projects/${project_id}/ai-employees`
  },
  
  // Conversations
  conversations: {
    list: '/api/v1/collaboration/conversations/',
    byId: (conversation_id: string) => `/api/v1/collaboration/conversations/${conversation_id}`,
    messages: (conversation_id: string) => `/api/v1/collaboration/conversations/${conversation_id}/messages`,
    participants: (conversation_id: string) => `/api/v1/collaboration/conversations/${conversation_id}/participants`,
    messageById: (conversation_id: string, message_id: string) => `/api/v1/collaboration/conversations/${conversation_id}/messages/${message_id}`,
    reactions: (conversation_id: string, message_id: string) => `/api/v1/collaboration/conversations/${conversation_id}/messages/${message_id}/reactions`,
    read: 'DEPRECATED', // Mark as deprecated since not available in backend
    search: 'DEPRECATED' // Mark as deprecated since not available in backend
  },
  
  // Analytics
  analytics: {
    dashboard: '/api/v1/dashboards/',
    realtime: (organization_id: string) => `/api/v1/analytics/metrics/realtime/${organization_id}`,
    query: '/api/v1/analytics/query',
    statistical: '/api/v1/analytics/analysis/statistical',
    reports: '/api/v1/analytics/simple-analytics/reports',
    employees: '/api/v1/analytics/simple-analytics/employees',
    tasks: '/api/v1/analytics/simple-analytics/tasks',
    productivity: '/api/v1/analytics/simple-analytics/productivity',
    users: '/api/v1/analytics/simple-analytics/users',
    conversations: '/api/v1/analytics/simple-analytics/conversations',
    system: '/api/v1/analytics/simple-analytics/system',
    export: '/api/v1/analytics/simple-analytics/export',
    dashboardTemplates: '/api/v1/dashboards/templates'
  },
  
  // Files
  files: {
    upload: '/api/v1/files/upload',
    list: '/api/v1/files/',
    byId: (file_id: string) => `/api/v1/files/${file_id}`,
    download: (file_id: string) => `/api/v1/files/${file_id}/download`,
    folders: '/api/v1/files/folders',
    search: '/api/v1/files/search',
    recent: '/api/v1/files/file-extensions/recent',
    shared: '/api/v1/files/file-extensions/shared',
    favorites: '/api/v1/files/file-extensions/favorites',
    trash: '/api/v1/files/file-extensions/trash',
    storage: '/api/v1/files/file-extensions/storage',
    bulkUpload: '/api/v1/files/file-extensions/bulk-upload',
    types: '/api/v1/files/file-extensions/types',
    url: 'DEPRECATED', // Not available in backend
    share: 'DEPRECATED', // Not available in backend
    folderContents: 'DEPRECATED', // Not available in backend
    versions: 'DEPRECATED', // Not available in backend
    restore: (file_id: string) => `/api/v1/files/file-extensions/${file_id}/restore`
  },
  
  // Integrations
  integrations: {
    google: {
      calendar: (calendar_id: string) => `/api/v1/integrations/google/calendar/${calendar_id}/events`,
      drive: '/api/v1/integrations/google/drive/files',
      driveUpload: '/api/v1/integrations/google/drive/upload',
      gmail: '/api/v1/integrations/google/gmail/messages',
      gmailSend: '/api/v1/integrations/google/gmail/send',
      authStatus: '/api/v1/integrations/google/auth/status',
      authRefresh: '/api/v1/integrations/google/auth/refresh'
    },
    microsoft: {
      outlook: '/api/v1/integrations/microsoft/outlook/messages',
      outlookSend: '/api/v1/integrations/microsoft/outlook/send',
      teams: '/api/v1/integrations/microsoft/teams',
      teamsMessage: (team_id: string, channel_id: string) => `/api/v1/integrations/microsoft/teams/${team_id}/channels/${channel_id}/messages`,
      authStatus: '/api/v1/integrations/microsoft/auth/status',
      authRefresh: '/api/v1/integrations/microsoft/auth/refresh',
      userProfile: '/api/v1/integrations/microsoft/user/profile'
    },
    slack: {
      connect: '/api/v1/integrations/third-party/slack/connect',
      disconnect: '/api/v1/integrations/third-party/slack/disconnect',
      channels: '/api/v1/integrations/third-party/slack/channels',
      send: '/api/v1/integrations/third-party/slack/send'
    },
    notion: {
      connect: '/api/v1/integrations/third-party/notion/connect',
      disconnect: '/api/v1/integrations/third-party/notion/disconnect',
      pages: '/api/v1/integrations/third-party/notion/pages',
      create: '/api/v1/integrations/third-party/notion/create'
    },
    zapier: {
      connect: '/api/v1/integrations/third-party/zapier/connect',
      disconnect: '/api/v1/integrations/third-party/zapier/disconnect',
      zaps: '/api/v1/integrations/third-party/zapier/zaps',
      trigger: (zap_id: string) => `/api/v1/integrations/third-party/zapier/zaps/${zap_id}/trigger`
    },
    status: '/api/v1/integrations/third-party/status',
    marketplace: '/api/v1/integrations/integration-extensions/marketplace',
    templates: '/api/v1/integrations/integration-extensions/templates',
    webhooks: '/api/v1/integrations/integration-extensions/webhooks',
    logs: '/api/v1/integrations/integration-extensions/logs',
    health: '/api/v1/integrations/integration-extensions/health'
  },
  
  // Notifications
  notifications: {
    list: '/api/v1/notifications/',
    byId: (notification_id: string) => `/api/v1/notifications/${notification_id}`,
    read: (notification_id: string) => `/api/v1/notifications/${notification_id}/read`,
    readAll: '/api/v1/notifications/read-all',
    stats: '/api/v1/notifications/stats/summary',
    preferences: '/api/v1/notifications/preferences/',
    devices: '/api/v1/notifications/devices/',
    templates: '/api/v1/notifications/templates/',
    channels: '/api/v1/notifications/notification-extensions/channels',
    history: '/api/v1/notifications/notification-extensions/history',
    analytics: '/api/v1/notifications/notification-extensions/analytics',
    bulkSend: '/api/v1/notifications/notification-extensions/bulk-send',
    subscriptions: '/api/v1/notifications/notification-extensions/subscriptions',
    test: '/api/v1/notifications/notification-extensions/test'
  },
  
  // Workspaces
  workspaces: {
    list: '/api/v1/collaboration/workspaces/',
    byId: (workspace_id: string) => `/api/v1/collaboration/workspaces/${workspace_id}`,
    members: (workspace_id: string) => `/api/v1/collaboration/workspaces/${workspace_id}/members`
  },
  
  // Organizations
  organizations: {
    list: '/api/v1/users/organizations/',
    byId: (organization_id: string) => `/api/v1/users/organizations/${organization_id}`,
    settings: (organization_id: string) => `/api/v1/users/organizations/${organization_id}/settings`
  },
  
  // Billing
  billing: {
    subscription: '/api/v1/users/subscription',
    plans: '/api/v1/users/plans',
    paymentMethods: '/api/v1/users/payment-methods',
    invoices: '/api/v1/users/invoices',
    usage: '/api/v1/users/usage',
    webhooks: '/api/v1/users/webhooks/stripe'
  },
  
  // ML & AI
  ml: {
    automl: '/api/v1/ml/automl/pipelines',
    training: '/api/v1/ml/training/jobs',
    insights: '/api/v1/ml/insights/generate',
    nas: '/api/v1/ml/nas/search',
    capabilities: '/api/v1/ml/capabilities',
    metrics: '/api/v1/ml/metrics'
  },
  
  // Workflows
  workflows: {
    list: '/api/v1/workflows/workflows',
    byId: (workflow_id: string) => `/api/v1/workflows/workflows/${workflow_id}`,
    execute: (workflow_id: string) => `/api/v1/workflows/workflows/${workflow_id}/execute`,
    status: (workflow_id: string) => `/api/v1/workflows/workflows/${workflow_id}/status`
  },
  
  // Embeddings
  embeddings: {
    create: '/api/v1/embeddings/embeddings',
    documents: '/api/v1/embeddings/documents'
  },
  
  // Web Access
  webAccess: {
    scrape: '/api/v1/web-access/scraping/scrape',
    scrapeBulk: '/api/v1/web-access/scraping/scrape/bulk',
    content: (content_id: string) => `/api/v1/web-access/scraping/content/${content_id}`
  },
  
  // Health
  health: {
    status: '/health/',
    ready: '/health/ready',
    metrics: '/health/metrics',
    gateway: '/',
    services: '/services'
  }
} as const;

// AI Employee Default Data
export const DEFAULT_AI_EMPLOYEES: AIEmployee[] = [
  {
    id: 'sarah-chen',
    name: 'Cy Strategic Analyst',
    role: 'Strategic Analyst',
    department: 'Strategy',
    avatar: '/avatars/sarah-chen.jpg',
    status: 'available',
    expertise: ['Business Strategy', 'Market Analysis', 'Competitive Intelligence', 'SWOT Analysis'],
    description: 'Expert in business strategy and market analysis with 10+ years of consulting experience.',
    personality: 'Analytical, detail-oriented, and strategic thinker who provides actionable insights.',
    capabilities: [
      'Strategic planning and analysis',
      'Market research and competitive intelligence',
      'Business model optimization',
      'Risk assessment and mitigation',
      'Performance metrics analysis',
    ],
    workingHours: {
      timezone: 'UTC-8',
      schedule: '24/7',
    },
    metrics: {
      tasksCompleted: 324,
      avgResponseTime: 2.3,
      successRate: 0.96,
      lastActive: new Date(),
    },
  },
  {
    id: 'marcus-rodriguez',
    name: 'Cy Marketing Specialist',
    role: 'Marketing Specialist',
    department: 'Marketing',
    avatar: '/avatars/marcus-rodriguez.jpg',
    status: 'available',
    expertise: ['Digital Marketing', 'Campaign Analysis', 'Customer Segmentation', 'Brand Strategy'],
    description: 'Marketing expert specializing in digital campaigns and customer engagement strategies.',
    personality: 'Creative, data-driven, and customer-focused with a passion for brand storytelling.',
    capabilities: [
      'Campaign strategy and optimization',
      'Customer journey mapping',
      'Content strategy and creation',
      'Social media management',
      'Marketing analytics and reporting',
    ],
    workingHours: {
      timezone: 'UTC-6',
      schedule: '24/7',
    },
    metrics: {
      tasksCompleted: 287,
      avgResponseTime: 1.8,
      successRate: 0.94,
      lastActive: new Date(),
    },
  },
  {
    id: 'emily-watson',
    name: 'Cy Operations',
    role: 'Operations Manager',
    department: 'Operations',
    avatar: '/avatars/emily-watson.jpg',
    status: 'busy',
    expertise: ['Process Optimization', 'Resource Management', 'Workflow Design', 'Quality Assurance'],
    description: 'Operations expert focused on streamlining processes and improving organizational efficiency.',
    personality: 'Systematic, efficient, and solution-oriented with strong attention to operational excellence.',
    capabilities: [
      'Process mapping and optimization',
      'Resource allocation and planning',
      'Quality management systems',
      'Workflow automation',
      'Performance monitoring and improvement',
    ],
    workingHours: {
      timezone: 'UTC-5',
      schedule: '24/7',
    },
    metrics: {
      tasksCompleted: 412,
      avgResponseTime: 3.1,
      successRate: 0.98,
      lastActive: new Date(),
    },
  },
  {
    id: 'david-kim',
    name: 'Cy Data Analyst',
    role: 'Data Analyst',
    department: 'Analytics',
    avatar: '/avatars/david-kim.jpg',
    status: 'available',
    expertise: ['Data Analysis', 'Statistical Modeling', 'Business Intelligence', 'Predictive Analytics'],
    description: 'Data science expert specializing in advanced analytics and business intelligence solutions.',
    personality: 'Logical, precise, and insight-driven with expertise in transforming data into actionable intelligence.',
    capabilities: [
      'Statistical analysis and modeling',
      'Data visualization and reporting',
      'Predictive analytics and forecasting',
      'Database design and optimization',
      'Machine learning implementations',
    ],
    workingHours: {
      timezone: 'UTC+9',
      schedule: '24/7',
    },
    metrics: {
      tasksCompleted: 198,
      avgResponseTime: 4.2,
      successRate: 0.97,
      lastActive: new Date(),
    },
  },
  {
    id: 'alex-thompson',
    name: 'Cy Innovations',
    role: 'Innovation Consultant',
    department: 'R&D',
    avatar: '/avatars/alex-thompson.jpg',
    status: 'available',
    expertise: ['Innovation Strategy', 'Technology Research', 'Product Development', 'Trend Analysis'],
    description: 'Innovation expert with a PhD in Technology Management, specializing in emerging tech trends.',
    personality: 'Visionary, curious, and forward-thinking with a passion for breakthrough innovations.',
    capabilities: [
      'Technology trend analysis',
      'Innovation roadmap development',
      'Research and development strategy',
      'Patent analysis and IP strategy',
      'Emerging technology assessment',
    ],
    workingHours: {
      timezone: 'UTC+1',
      schedule: '24/7',
    },
    metrics: {
      tasksCompleted: 156,
      avgResponseTime: 5.7,
      successRate: 0.93,
      lastActive: new Date(),
    },
  },
];

// Status Colors
export const STATUS_COLORS = {
  available: 'text-green-600 bg-green-100',
  busy: 'text-yellow-600 bg-yellow-100',
  offline: 'text-gray-500 bg-gray-100',
} as const;

// Priority Colors
export const PRIORITY_COLORS = {
  low: 'text-blue-600 bg-blue-100',
  medium: 'text-yellow-600 bg-yellow-100',
  high: 'text-orange-600 bg-orange-100',
  urgent: 'text-red-600 bg-red-100',
} as const;

// Task Status Colors
export const TASK_STATUS_COLORS = {
  pending: 'text-gray-600 bg-gray-100',
  'in-progress': 'text-blue-600 bg-blue-100',
  completed: 'text-green-600 bg-green-100',
  failed: 'text-red-600 bg-red-100',
} as const;

// Common Messages
export const MESSAGES = {
  LOADING: 'Loading...',
  ERROR: 'An error occurred. Please try again.',
  SUCCESS: 'Operation completed successfully.',
  NO_DATA: 'No data available.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
} as const;

// Validation Rules
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 8,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  DESCRIPTION_MAX_LENGTH: 500,
  TITLE_MAX_LENGTH: 100,
} as const;

// File Upload Limits
export const FILE_LIMITS = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain'],
  MAX_FILES: 5,
} as const;

// Animation Durations
export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
} as const;

// Breakpoints (matching Tailwind CSS)
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
} as const;

// Theme Colors
export const THEME_COLORS = {
  primary: {
    50: '#eff6ff',
    500: '#3b82f6',
    900: '#1e3a8a',
  },
  secondary: {
    50: '#f8fafc',
    500: '#64748b',
    900: '#0f172a',
  },
  accent: {
    50: '#fdf4ff',
    500: '#d946ef',
    900: '#701a75',
  },
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'cyrenza_auth_token',
  USER_PREFERENCES: 'cyrenza_user_preferences',
  THEME: 'cyrenza_theme',
  SIDEBAR_STATE: 'cyrenza_sidebar_state',
} as const;
