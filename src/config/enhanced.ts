import { AppConfig } from '@/types/enhanced';

// Environment variable helpers
const getEnvVar = (key: string, defaultValue: string = ''): string => {
  return import.meta.env[key] || defaultValue;
};

const getBooleanEnvVar = (key: string, defaultValue: boolean = false): boolean => {
  const value = import.meta.env[key];
  return value ? value.toLowerCase() === 'true' : defaultValue;
};

const getNumberEnvVar = (key: string, defaultValue: number = 0): number => {
  const value = import.meta.env[key];
  return value ? parseInt(value, 10) : defaultValue;
};

// Application configuration
export const appConfig: AppConfig = {
  // API URLs
  apiBaseUrl: getEnvVar('VITE_API_URL', 'http://localhost:3001'),
  websocketUrl: getEnvVar('VITE_WS_URL', 'ws://localhost:8081'),
  mcpUrl: getEnvVar('VITE_MCP_URL', 'http://localhost:8002'),
  ragUrl: getEnvVar('VITE_RAG_URL', 'http://localhost:8003'),
  monitoringUrl: getEnvVar('VITE_MONITORING_URL', 'http://localhost:9091'),
  grafanaUrl: getEnvVar('VITE_GRAFANA_URL', 'http://localhost:3000'),

  // Feature flags
  features: {
    aiEmployeesEnabled: getBooleanEnvVar('VITE_AI_EMPLOYEES_ENABLED', true),
    enterpriseSecurityEnabled: getBooleanEnvVar('VITE_ENTERPRISE_MODE', true),
    realTimeSyncEnabled: getBooleanEnvVar('VITE_REAL_TIME_ENABLED', true),
    mfaEnabled: getBooleanEnvVar('VITE_MFA_ENABLED', true),
    monitoringEnabled: getBooleanEnvVar('VITE_MONITORING_ENABLED', true),
    dataClassificationEnabled: getBooleanEnvVar('VITE_ENABLE_DATA_CLASSIFICATION', true),
    auditTrailEnabled: getBooleanEnvVar('VITE_ENABLE_AUDIT_TRAIL', true),
  },

  // Security settings
  security: {
    sessionTimeout: getNumberEnvVar('VITE_SESSION_TIMEOUT', 30),
    enableDataClassification: getBooleanEnvVar('VITE_ENABLE_DATA_CLASSIFICATION', true),
    enableAuditTrail: getBooleanEnvVar('VITE_ENABLE_AUDIT_TRAIL', true),
  },

  // UI settings
  ui: {
    debugMode: getBooleanEnvVar('VITE_DEBUG_MODE', false),
    logLevel: (getEnvVar('VITE_LOG_LEVEL', 'info') as 'debug' | 'info' | 'warn' | 'error'),
  },
};

// API endpoints configuration - Updated to match Cyrenza Backend AIE API
export const API_ENDPOINTS = {
  // Authentication - Updated to v1 paths
  AUTH: {
    LOGIN: '/api/v1/auth/login',
    REGISTER: '/api/v1/auth/register',
    LOGOUT: '/api/v1/auth/logout',
    REFRESH: '/api/v1/auth/refresh',
    ME: '/api/v1/auth/me',
    GOOGLE: '/api/v1/auth/oauth/google',
    APPLE: '/api/v1/auth/oauth/apple',
    MICROSOFT: '/api/v1/auth/oauth/microsoft',
    CHANGE_PASSWORD: '/api/v1/auth/change-password',
    FORGOT_PASSWORD: '/api/v1/auth/forgot-password',
    RESET_PASSWORD: '/api/v1/auth/reset-password',
    VERIFY_EMAIL: '/api/v1/auth/verify-email',
    SESSIONS: '/api/v1/auth/sessions',
    PROFILE: '/api/v1/auth/profile',
    AVATAR: '/api/v1/auth/avatar',
    PREFERENCES: '/api/v1/auth/preferences',
  },

  // AI Employees - Enhanced with Elite Employees
  AI_EMPLOYEES: {
    BASE: '/api/v1/agents/elite-employees',
    GET_ALL: '/api/v1/agents/elite-employees/',
    GET_BY_ID: (id: string) => `/api/v1/agents/elite-employees/${id}`,
    INTERACT: (id: string) => `/api/v1/agents/elite-employees/${id}/chat`,
    STATUS: (id: string) => `/api/v1/agents/elite-employees/${id}/status`,
    METRICS: (id: string) => `/api/v1/agents/elite-employees/${id}/metrics`,
    CAPABILITIES: (id: string) => `/api/v1/agents/elite-employees/${id}/capabilities`,
    CONVERSATIONS: (id: string) => `/api/v1/agents/elite-employees/${id}/conversations`,
    MEMORY: (id: string) => `/api/v1/agents/elite-employees/${id}/memory`,
    DEPLOY: '/api/v1/agents/elite-employees/deploy',
    DEPLOY_ALL: '/api/v1/agents/elite-employees/deploy-all',
    WORKFORCE_SUMMARY: '/api/v1/agents/elite-employees/workforce/summary',
  },

  // Tasks - Enhanced with Collaboration Service
  TASKS: {
    BASE: '/api/v1/collaboration/tasks',
    GET_ALL: '/api/v1/collaboration/tasks/',
    GET_BY_ID: (id: string) => `/api/v1/collaboration/tasks/${id}`,
    CREATE: '/api/v1/collaboration/tasks/',
    UPDATE: (id: string) => `/api/v1/collaboration/tasks/${id}`,
    DELETE: (id: string) => `/api/v1/collaboration/tasks/${id}`,
    EXECUTE: (id: string) => `/api/v1/collaboration/tasks/${id}/execute`,
    ASSIGN: (id: string) => `/api/v1/collaboration/tasks/${id}/assign`,
    ATTACHMENTS: (id: string) => `/api/v1/collaboration/tasks/${id}/attachments`,
    SUBTASKS: (id: string) => `/api/v1/collaboration/tasks/${id}/subtasks`,
    RESULTS: (id: string) => `/api/v1/collaboration/tasks/${id}/results`,
    EXECUTIONS: (id: string) => `/api/v1/collaboration/tasks/${id}/executions`,
    BULK: '/api/v1/collaboration/tasks/bulk',
  },

  // Projects - New Collaboration Service
  PROJECTS: {
    BASE: '/api/v1/collaboration/projects',
    GET_ALL: '/api/v1/collaboration/projects/',
    GET_BY_ID: (id: string) => `/api/v1/collaboration/projects/${id}`,
    CREATE: '/api/v1/collaboration/projects/',
    UPDATE: (id: string) => `/api/v1/collaboration/projects/${id}`,
    DELETE: (id: string) => `/api/v1/collaboration/projects/${id}`,
    MEMBERS: (id: string) => `/api/v1/collaboration/projects/${id}/members`,
    PAGES: (id: string) => `/api/v1/collaboration/projects/${id}/pages`,
    TOOLS: (id: string) => `/api/v1/collaboration/projects/${id}/tools`,
    AI_EMPLOYEES: (id: string) => `/api/v1/collaboration/projects/${id}/ai-employees`,
  },

  // Conversations - Enhanced Collaboration
  CONVERSATIONS: {
    BASE: '/api/v1/collaboration/conversations',
    GET_ALL: '/api/v1/collaboration/conversations/',
    GET_BY_ID: (id: string) => `/api/v1/collaboration/conversations/${id}`,
    CREATE: '/api/v1/collaboration/conversations/',
    UPDATE: (id: string) => `/api/v1/collaboration/conversations/${id}`,
    DELETE: (id: string) => `/api/v1/collaboration/conversations/${id}`,
    MESSAGES: (id: string) => `/api/v1/collaboration/conversations/${id}/messages`,
    PARTICIPANTS: (id: string) => `/api/v1/collaboration/conversations/${id}/participants`,
    MESSAGE_BY_ID: (convId: string, msgId: string) => `/api/v1/collaboration/conversations/${convId}/messages/${msgId}`,
    REACTIONS: (convId: string, msgId: string) => `/api/v1/collaboration/conversations/${convId}/messages/${msgId}/reactions`,
  },

  // Workspaces - New Service
  WORKSPACES: {
    BASE: '/api/v1/collaboration/workspaces',
    GET_ALL: '/api/v1/collaboration/workspaces/',
    GET_BY_ID: (id: string) => `/api/v1/collaboration/workspaces/${id}`,
    CREATE: '/api/v1/collaboration/workspaces/',
    UPDATE: (id: string) => `/api/v1/collaboration/workspaces/${id}`,
    DELETE: (id: string) => `/api/v1/collaboration/workspaces/${id}`,
    MEMBERS: (id: string) => `/api/v1/collaboration/workspaces/${id}/members`,
  },

  // Real-time endpoints - Enhanced
  REALTIME: {
    WEBSOCKET: '/realtime-sync',
    MCP_WEBSOCKET: '/mcp-websocket',
    NOTIFICATIONS: '/realtime/notifications',
    STATUS: '/realtime/status',
    STREAMS: '/api/v1/analytics/realtime/streams',
    METRICS: '/api/v1/analytics/realtime/metrics',
  },

  // Monitoring and metrics - Gateway Health
  MONITORING: {
    HEALTH: '/health/',
    READY: '/health/ready',
    METRICS: '/health/metrics',
    GATEWAY: '/',
    SERVICES: '/services',
    SYSTEM_STATUS: '/api/v1/analytics/simple-analytics/system',
    ALERTS: '/api/v1/notifications/',
  },

  // Analytics - Enhanced BI Service
  ANALYTICS: {
    DASHBOARD: '/api/v1/dashboards/',
    QUERY: '/api/v1/analytics/query',
    STATISTICAL: '/api/v1/analytics/analysis/statistical',
    EMPLOYEES: '/api/v1/analytics/simple-analytics/employees',
    TASKS: '/api/v1/analytics/simple-analytics/tasks',
    PRODUCTIVITY: '/api/v1/analytics/simple-analytics/productivity',
    USERS: '/api/v1/analytics/simple-analytics/users',
    CONVERSATIONS: '/api/v1/analytics/simple-analytics/conversations',
    SYSTEM: '/api/v1/analytics/simple-analytics/system',
    REALTIME: (orgId: string) => `/api/v1/analytics/metrics/realtime/${orgId}`,
    EXPORT: '/api/v1/analytics/simple-analytics/export',
    TEMPLATES: '/api/v1/dashboards/templates',
  },

  // Security and audit - Extended
  SECURITY: {
    AUDIT_LOG: '/api/v1/notifications/notification-extensions/analytics',
    SESSIONS: '/api/v1/auth/sessions',
    PERMISSIONS: '/api/v1/users/user-extensions/roles',
    PRIVACY_DASHBOARD: '/api/v1/privacy/privacy-dashboard',
    CONSENT: (userId: string) => `/api/v1/privacy/consent/${userId}`,
  },

  // Files and uploads - Enhanced Files Service
  FILES: {
    BASE: '/api/v1/files',
    UPLOAD: '/api/v1/files/upload',
    BULK_UPLOAD: '/api/v1/files/file-extensions/bulk-upload',
    GET_ALL: '/api/v1/files/',
    GET_BY_ID: (id: string) => `/api/v1/files/${id}`,
    DOWNLOAD: (id: string) => `/api/v1/files/${id}/download`,
    DELETE: (id: string) => `/api/v1/files/${id}`,
    FOLDERS: '/api/v1/files/folders',
    SEARCH: '/api/v1/files/search',
    RECENT: '/api/v1/files/file-extensions/recent',
    SHARED: '/api/v1/files/file-extensions/shared',
    FAVORITES: '/api/v1/files/file-extensions/favorites',
    TRASH: '/api/v1/files/file-extensions/trash',
    STORAGE: '/api/v1/files/file-extensions/storage',
    TYPES: '/api/v1/files/file-extensions/types',
    RESTORE: (id: string) => `/api/v1/files/file-extensions/${id}/restore`,
  },

  // Integrations - Comprehensive Service
  INTEGRATIONS: {
    GOOGLE: {
      CALENDAR: (calId: string) => `/api/v1/integrations/google/calendar/${calId}/events`,
      DRIVE: '/api/v1/integrations/google/drive/files',
      DRIVE_UPLOAD: '/api/v1/integrations/google/drive/upload',
      GMAIL: '/api/v1/integrations/google/gmail/messages',
      GMAIL_SEND: '/api/v1/integrations/google/gmail/send',
      AUTH_STATUS: '/api/v1/integrations/google/auth/status',
      AUTH_REFRESH: '/api/v1/integrations/google/auth/refresh',
    },
    MICROSOFT: {
      OUTLOOK: '/api/v1/integrations/microsoft/outlook/messages',
      OUTLOOK_SEND: '/api/v1/integrations/microsoft/outlook/send',
      TEAMS: '/api/v1/integrations/microsoft/teams',
      TEAMS_MESSAGE: (teamId: string, channelId: string) => `/api/v1/integrations/microsoft/teams/${teamId}/channels/${channelId}/messages`,
      AUTH_STATUS: '/api/v1/integrations/microsoft/auth/status',
      AUTH_REFRESH: '/api/v1/integrations/microsoft/auth/refresh',
      USER_PROFILE: '/api/v1/integrations/microsoft/user/profile',
    },
    SLACK: {
      CONNECT: '/api/v1/integrations/third-party/slack/connect',
      DISCONNECT: '/api/v1/integrations/third-party/slack/disconnect',
      CHANNELS: '/api/v1/integrations/third-party/slack/channels',
      SEND: '/api/v1/integrations/third-party/slack/send',
    },
    NOTION: {
      CONNECT: '/api/v1/integrations/third-party/notion/connect',
      DISCONNECT: '/api/v1/integrations/third-party/notion/disconnect',
      PAGES: '/api/v1/integrations/third-party/notion/pages',
      CREATE: '/api/v1/integrations/third-party/notion/create',
    },
    ZAPIER: {
      CONNECT: '/api/v1/integrations/third-party/zapier/connect',
      DISCONNECT: '/api/v1/integrations/third-party/zapier/disconnect',
      ZAPS: '/api/v1/integrations/third-party/zapier/zaps',
      TRIGGER: (zapId: string) => `/api/v1/integrations/third-party/zapier/zaps/${zapId}/trigger`,
    },
    STATUS: '/api/v1/integrations/third-party/status',
    MARKETPLACE: '/api/v1/integrations/integration-extensions/marketplace',
    TEMPLATES: '/api/v1/integrations/integration-extensions/templates',
    WEBHOOKS: '/api/v1/integrations/integration-extensions/webhooks',
    LOGS: '/api/v1/integrations/integration-extensions/logs',
    HEALTH: '/api/v1/integrations/integration-extensions/health',
  },

  // Notifications - Enhanced Service
  NOTIFICATIONS: {
    BASE: '/api/v1/notifications',
    GET_ALL: '/api/v1/notifications/',
    GET_BY_ID: (id: string) => `/api/v1/notifications/${id}`,
    CREATE: '/api/v1/notifications/',
    UPDATE: (id: string) => `/api/v1/notifications/${id}`,
    DELETE: (id: string) => `/api/v1/notifications/${id}`,
    READ: (id: string) => `/api/v1/notifications/${id}/read`,
    READ_ALL: '/api/v1/notifications/read-all',
    STATS: '/api/v1/notifications/stats/summary',
    PREFERENCES: '/api/v1/notifications/preferences/',
    DEVICES: '/api/v1/notifications/devices/',
    TEMPLATES: '/api/v1/notifications/templates/',
    CHANNELS: '/api/v1/notifications/notification-extensions/channels',
    HISTORY: '/api/v1/notifications/notification-extensions/history',
    ANALYTICS: '/api/v1/notifications/notification-extensions/analytics',
    BULK_SEND: '/api/v1/notifications/notification-extensions/bulk-send',
    SUBSCRIPTIONS: '/api/v1/notifications/notification-extensions/subscriptions',
    TEST: '/api/v1/notifications/notification-extensions/test',
  },

  // Users - Enhanced Management
  USERS: {
    BASE: '/api/v1/users',
    GET_ALL: '/api/v1/users/',
    GET_BY_ID: (id: string) => `/api/v1/users/${id}`,
    REGISTER: '/api/v1/users/register',
    LOGIN: '/api/v1/users/login',
    ME: '/api/v1/users/me',
    UPDATE_STATUS: (id: string) => `/api/v1/users/${id}/status`,
    ACTIVITY: '/api/v1/users/user-extensions/activity',
    INVITE: '/api/v1/users/user-extensions/invite',
    SEARCH: '/api/v1/users/user-extensions/search',
    SUGGESTIONS: '/api/v1/users/user-extensions/suggestions',
    DEPARTMENTS: '/api/v1/users/user-extensions/departments',
    ROLES: '/api/v1/users/user-extensions/roles',
  },

  // Organizations
  ORGANIZATIONS: {
    BASE: '/api/v1/users/organizations',
    GET_ALL: '/api/v1/users/organizations/',
    GET_BY_ID: (id: string) => `/api/v1/users/organizations/${id}`,
    CREATE: '/api/v1/users/organizations/',
    UPDATE: (id: string) => `/api/v1/users/organizations/${id}`,
    DELETE: (id: string) => `/api/v1/users/organizations/${id}`,
    SETTINGS: (id: string) => `/api/v1/users/organizations/${id}/settings`,
  },

  // Billing & Subscriptions
  BILLING: {
    SUBSCRIPTION: '/api/v1/users/subscription',
    PLANS: '/api/v1/users/plans',
    PAYMENT_METHODS: '/api/v1/users/payment-methods',
    INVOICES: '/api/v1/users/invoices',
    USAGE: '/api/v1/users/usage',
    WEBHOOKS: '/api/v1/users/webhooks/stripe',
  },

  // ML & AI Enhancement
  ML: {
    AUTOML: '/api/v1/ml/automl/pipelines',
    TRAINING: '/api/v1/ml/training/jobs',
    INSIGHTS: '/api/v1/ml/insights/generate',
    NAS: '/api/v1/ml/nas/search',
    CAPABILITIES: '/api/v1/ml/capabilities',
    METRICS: '/api/v1/ml/metrics',
  },

  // Workflow Automation
  WORKFLOWS: {
    BASE: '/api/v1/workflows/workflows',
    GET_ALL: '/api/v1/workflows/workflows',
    GET_BY_ID: (id: string) => `/api/v1/workflows/workflows/${id}`,
    CREATE: '/api/v1/workflows/workflows',
    EXECUTE: (id: string) => `/api/v1/workflows/workflows/${id}/execute`,
    STATUS: (id: string) => `/api/v1/workflows/workflows/${id}/status`,
  },

  // Embeddings & AI
  EMBEDDINGS: {
    CREATE: '/api/v1/embeddings/embeddings',
    GET_BY_ID: (id: string) => `/api/v1/embeddings/embeddings/${id}`,
    DOCUMENTS: '/api/v1/embeddings/documents',
    DOCUMENT_BY_ID: (id: string) => `/api/v1/embeddings/documents/${id}`,
  },

  // Web Access & Vision
  WEB_ACCESS: {
    SCRAPE: '/api/v1/web-access/scraping/scrape',
    SCRAPE_BULK: '/api/v1/web-access/scraping/scrape/bulk',
    CONTENT: (id: string) => `/api/v1/web-access/scraping/content/${id}`,
  },

  // Inference Proxy
  INFERENCE: {
    EMBEDDINGS: '/api/v1/inference/embeddings',
    ADMIN_PROVIDERS: '/api/v1/inference/admin/providers',
  },
};

// WebSocket configuration
export const WEBSOCKET_CONFIG = {
  url: appConfig.websocketUrl,
  reconnectInterval: 5000,
  maxReconnectAttempts: 10,
  pingInterval: 30000,
  pongTimeout: 5000,
};

// MCP (Model Context Protocol) configuration
export const MCP_CONFIG = {
  url: appConfig.mcpUrl,
  websocketUrl: `${appConfig.mcpUrl.replace('http', 'ws')}/mcp-websocket`,
  timeout: 30000,
  retryAttempts: 3,
};

// RAG (Retrieval Augmented Generation) configuration
export const RAG_CONFIG = {
  url: appConfig.ragUrl,
  timeout: 45000,
  maxContextLength: 8000,
  enableSemantic: true,
};

// Monitoring configuration
export const MONITORING_CONFIG = {
  prometheusUrl: appConfig.monitoringUrl,
  grafanaUrl: appConfig.grafanaUrl,
  refreshInterval: 30000,
  enableAlerts: true,
  alertThresholds: {
    responseTime: 5000,
    errorRate: 0.05,
    cpuUsage: 0.8,
    memoryUsage: 0.85,
  },
};

// Data classification levels
export const DATA_CLASSIFICATION = {
  PUBLIC: {
    level: 'PUBLIC',
    color: 'green',
    description: 'Information that can be freely shared',
    restrictions: [],
  },
  INTERNAL: {
    level: 'INTERNAL',
    color: 'blue',
    description: 'Information for internal use only',
    restrictions: ['external_sharing'],
  },
  CONFIDENTIAL: {
    level: 'CONFIDENTIAL',
    color: 'orange',
    description: 'Sensitive information requiring protection',
    restrictions: ['external_sharing', 'bulk_export'],
  },
  RESTRICTED: {
    level: 'RESTRICTED',
    color: 'red',
    description: 'Highly sensitive information with strict access controls',
    restrictions: ['external_sharing', 'bulk_export', 'screenshot', 'print'],
  },
} as const;

// Export configuration checker
export const validateConfig = (): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Check required URLs
  if (!appConfig.apiBaseUrl) errors.push('API base URL is required');
  if (!appConfig.websocketUrl) errors.push('WebSocket URL is required');

  // Validate URL formats
  try {
    new URL(appConfig.apiBaseUrl);
  } catch {
    errors.push('Invalid API base URL format');
  }

  // Check feature flag consistency
  if (appConfig.features.realTimeSyncEnabled && !appConfig.websocketUrl) {
    errors.push('Real-time sync requires WebSocket URL');
  }

  if (appConfig.features.monitoringEnabled && !appConfig.monitoringUrl) {
    errors.push('Monitoring features require monitoring URL');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

export default appConfig;
