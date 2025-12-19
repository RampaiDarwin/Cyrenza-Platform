/**
 * Cyrenza Backend API Endpoints Configuration
 * Total: 325 Endpoints
 * Base URL: https://api.cyrenza.com (update with actual backend URL)
 */

// Base API URL - Update this with your actual backend URL
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.cyrenza.com';

// API Version
export const API_VERSION = 'v1';

/**
 * 🔐 Authentication & Authorization (23 endpoints)
 */
export const AUTH_ENDPOINTS = {
  // Basic Authentication
  LOGIN: '/login',
  LOGOUT: '/logout',
  LOGOUT_ALL: '/logout-all',
  REFRESH: '/refresh',
  ME: '/me',
  
  // OAuth Integration
  GOOGLE_URL: '/google/url',
  GOOGLE_CALLBACK: '/google/callback',
  GOOGLE_STATUS: '/google/status',
  GOOGLE_LINK: '/google/link',
  GOOGLE_UNLINK: '/google/unlink',
  LOGIN_OAUTH: '/login/oauth',
  
  // Session Management
  SESSIONS: '/sessions',
  SESSION_DELETE: (sessionId: string) => `/sessions/${sessionId}`,
  
  // Development Features
  AUTO_LOGIN: '/auto-login',
  AUTO_LOGIN_SETTINGS: '/auto-login/settings',
  
  // Status
  STATUS: '/status',
  ADMIN: '/admin',
  LOGIN_DEMO: '/login-demo',
} as const;

/**
 * 🤖 AI Knowledge Workers - 62 Agents (16 endpoints)
 */
export const AI_AGENTS_ENDPOINTS = {
  // Agent Registry
  LIST_ALL: '/cy-agents/',
  GET_AGENT: (agentType: string) => `/cy-agents/agent/${agentType}`,
  PROCESS_TASK: (agentType: string) => `/cy-agents/agent/${agentType}/process`,
  CAPABILITIES: '/cy-agents/capabilities',
  INDUSTRIES: '/cy-agents/industries',
  WORKFLOWS: '/cy-agents/workflows',
  BY_INDUSTRY: (industry: string) => `/cy-agents/by-industry/${industry}`,
  BY_WORKFLOW: (workflowType: string) => `/cy-agents/by-workflow/${workflowType}`,
  STATS: '/cy-agents/stats',
  
  // Agent CRUD
  API_LIST: '/api/agents/',
  API_CREATE: '/api/agents/',
  API_GET: (agentId: string) => `/api/agents/${agentId}`,
  API_UPDATE: (agentId: string) => `/api/agents/${agentId}`,
  API_DELETE: (agentId: string) => `/api/agents/${agentId}`,
  API_CLONE: (agentId: string) => `/api/agents/${agentId}/clone`,
  API_RECORD_TASK: (agentId: string) => `/api/agents/${agentId}/record-task`,
  API_STATS: (agentId: string) => `/api/agents/${agentId}/stats`,
  
  // Agent Tasks
  ACTIVE_TASKS: (agentType: string) => `/agents/${agentType}/tasks/active`,
  PENDING_TASKS: (agentType: string) => `/agents/${agentType}/tasks/pending`,
  QUEUE: (agentType: string) => `/agents/${agentType}/queue`,
  TASK_SUMMARY: (agentType: string) => `/agents/${agentType}/task-summary`,
  PROJECTS: (agentType: string) => `/agents/${agentType}/projects`,
  AGENT_WORKFLOWS: (agentType: string) => `/agents/${agentType}/workflows`,
} as const;

/**
 * 📄 Document Generation - 70+ Types (8 endpoints)
 */
export const DOCUMENT_ENDPOINTS = {
  GENERATE: '/documents/generate',
  LEGAL_CONTRACT: '/documents/legal/contract',
  FINANCIAL_INCOME_STATEMENT: '/documents/financial/income-statement',
  CONSULTING_PROPOSAL: '/documents/consulting/proposal',
  INSURANCE_POLICY: '/documents/insurance/policy',
  REAL_ESTATE_VALUATION: '/documents/real-estate/valuation',
  TYPES: '/documents/types',
  STYLES: '/documents/styles',
} as const;

/**
 *  Project Management (15 endpoints)
 */
export const PROJECT_ENDPOINTS = {
  // Project CRUD
  LIST: '/projects',
  CREATE: '/projects',
  GET: (projectId: string) => `/projects/${projectId}`,
  UPDATE: (projectId: string) => `/projects/${projectId}`,
  GET_BY_CODE: (projectCode: string) => `/projects/code/${projectCode}`,
  
  // Project Lifecycle
  START: (projectId: string) => `/projects/${projectId}/start`,
  COMPLETE: (projectId: string) => `/projects/${projectId}/complete`,
  STATISTICS: (projectId: string) => `/projects/${projectId}/statistics`,
  
  // Project Structure
  ADD_PHASE: (projectId: string) => `/projects/${projectId}/phases`,
  ADD_MILESTONE: (projectId: string) => `/projects/${projectId}/milestones`,
  ADD_TASK: (projectId: string) => `/projects/${projectId}/tasks`,
  
  // Canvas Integration
  LIST_CANVASES: (projectId: string) => `/api/v1/projects/${projectId}/canvases`,
  CREATE_CANVAS: (projectId: string) => `/api/v1/projects/${projectId}/canvases`,
} as const;

/**
 *  Task Management (16 endpoints)
 */
export const TASK_ENDPOINTS = {
  // Task CRUD
  LIST: '/tasks',
  CREATE: '/tasks',
  GET: (taskId: string) => `/tasks/${taskId}`,
  GET_BY_CODE: (taskCode: string) => `/tasks/code/${taskCode}`,
  
  // Task Execution
  START: (taskId: string) => `/tasks/${taskId}/start`,
  COMPLETE: (taskId: string) => `/tasks/${taskId}/complete`,
  CANCEL: (taskId: string) => `/tasks/${taskId}/cancel`,
  DELEGATE: (taskId: string) => `/tasks/${taskId}/delegate`,
  
  // Task API
  API_LIST: '/api/tasks/',
  API_CREATE: '/api/tasks/',
  API_GET: (taskId: string) => `/api/tasks/${taskId}`,
  API_UPDATE: (taskId: string) => `/api/tasks/${taskId}`,
  API_DELETE: (taskId: string) => `/api/tasks/${taskId}`,
  API_ASSIGN: (taskId: string) => `/api/tasks/${taskId}/assign`,
  API_UNASSIGN: (taskId: string) => `/api/tasks/${taskId}/unassign`,
  API_UPDATE_STATUS: (taskId: string) => `/api/tasks/${taskId}/status`,
  API_UPDATE_PROGRESS: (taskId: string) => `/api/tasks/${taskId}/progress`,
  API_STATS: (taskId: string) => `/api/tasks/${taskId}/stats`,
} as const;

/**
 * 💬 Agent Communication (8 endpoints)
 */
export const COMMUNICATION_ENDPOINTS = {
  LIST: '/communications',
  CREATE: '/communications',
  GET: (commId: string) => `/communications/${commId}`,
  SEND_EMAIL: '/communications/email',
  EXECUTIVE_SUMMARY: '/communications/email/executive-summary',
  GENERATE_PRESENTATION: '/communications/presentation',
  GENERATE_REPORT: '/communications/report',
} as const;

/**
 *  Workflow Orchestration (30 endpoints)
 */
export const WORKFLOW_ENDPOINTS = {
  // Workflow Execution
  LIST: '/workflows',
  CREATE: '/workflows',
  GET: (workflowId: string) => `/workflows/${workflowId}`,
  GET_BY_CODE: (workflowCode: string) => `/workflows/code/${workflowCode}`,
  START: (workflowId: string) => `/workflows/${workflowId}/start`,
  EXECUTE_NEXT: (workflowId: string) => `/workflows/${workflowId}/execute-next`,
  GET_STEPS: (workflowId: string) => `/workflows/${workflowId}/steps`,
  
  // Workflow Templates
  LIST_TEMPLATES: '/workflows/templates',
  EXECUTE_TEMPLATE: '/workflows/execute-template',
  TEMPLATES: '/workflow-templates',
  CREATE_TEMPLATE: '/workflow-templates',
  GET_TEMPLATE: (templateCode: string) => `/workflow-templates/${templateCode}`,
  
  // Workflow Steps
  COMPLETE_STEP: (stepId: string) => `/workflow-steps/${stepId}/complete`,
  FAIL_STEP: (stepId: string) => `/workflow-steps/${stepId}/fail`,
  
  // Workflow API
  API_DEFINITIONS: '/api/workflows/definitions',
  API_CREATE_DEFINITION: '/api/workflows/definitions',
  API_GET_DEFINITION: (definitionId: string) => `/api/workflows/definitions/${definitionId}`,
  API_UPDATE_DEFINITION: (definitionId: string) => `/api/workflows/definitions/${definitionId}`,
  API_EXECUTIONS: '/api/workflows/executions',
  API_START_EXECUTION: '/api/workflows/executions/start',
  API_GET_EXECUTION: (executionId: string) => `/api/workflows/executions/${executionId}`,
  API_UPDATE_EXECUTION_STATUS: (executionId: string) => `/api/workflows/executions/${executionId}/status`,
  API_GET_EXECUTION_STEPS: (executionId: string) => `/api/workflows/executions/${executionId}/steps`,
  API_UPDATE_STEP_STATUS: (stepId: string) => `/api/workflows/steps/${stepId}/status`,
  API_STATS: '/api/workflows/stats/overview',
  
  // Advanced
  CREATE_DEFINITION: '/workflows/definitions',
  EXECUTE: '/workflows/execute',
  GET_EXECUTION_STATUS: (executionId: string) => `/workflows/executions/${executionId}/status`,
  CANCEL_EXECUTION: (executionId: string) => `/workflows/executions/${executionId}/cancel`,
} as const;

/**
 * 📝 Template Management (6 endpoints)
 */
export const TEMPLATE_ENDPOINTS = {
  LIST: '/communication-templates',
  CREATE: '/communication-templates',
  GET: (templateCode: string) => `/communication-templates/${templateCode}`,
  LOAD: '/api/v1/templates/load',
  STATS: '/api/v1/templates/stats',
} as const;

/**
 * 📌 Document Annotations (8 endpoints)
 */
export const ANNOTATION_ENDPOINTS = {
  CREATE: '/api/v1/annotations/create',
  CREATE_CITATION: '/api/v1/annotations/create-citation',
  CREATE_ISSUE: '/api/v1/annotations/create-issue',
  CREATE_SUGGESTION: '/api/v1/annotations/create-suggestion',
  GET_BY_DOCUMENT: (documentId: string) => `/api/v1/annotations/document/${documentId}`,
  ACCEPT: (annotationId: string) => `/api/v1/annotations/accept/${annotationId}`,
  RESOLVE: (annotationId: string) => `/api/v1/annotations/resolve/${annotationId}`,
  EXPORT: (documentId: string) => `/api/v1/annotations/export/${documentId}`,
  REPORT: (documentId: string) => `/api/v1/annotations/report/${documentId}`,
} as const;

/**
 * 🎨 Canvas System (8 endpoints)
 */
export const CANVAS_ENDPOINTS = {
  FROM_DOCUMENT: '/api/v1/canvases/from-document',
  GET: (canvasId: string) => `/api/v1/canvases/${canvasId}`,
  UPDATE_CELLS: (canvasId: string) => `/api/v1/canvases/${canvasId}/cells`,
  ADD_ROW: (canvasId: string) => `/api/v1/canvases/${canvasId}/rows`,
  ADD_COLUMN: (canvasId: string) => `/api/v1/canvases/${canvasId}/columns`,
  AI_POPULATE: (canvasId: string) => `/api/v1/canvases/${canvasId}/ai-populate`,
  EXTRACT_PROPERTIES: (canvasId: string) => `/api/v1/canvases/${canvasId}/extract-properties`,
  ANALYTICS: (canvasId: string) => `/api/v1/canvases/${canvasId}/analytics`,
} as const;

/**
 * 📚 Wiki System (13 endpoints)
 */
export const WIKI_ENDPOINTS = {
  GENERATE: '/api/v1/wiki/generate',
  FROM_DOCUMENT: '/api/v1/wiki/from-document',
  GET_BY_ID: (pageId: string) => `/api/v1/wiki/id/${pageId}`,
  GET_BY_SLUG: (slug: string) => `/api/v1/wiki/${slug}`,
  UPDATE: (pageId: string) => `/api/v1/wiki/${pageId}`,
  DELETE: (pageId: string) => `/api/v1/wiki/${pageId}`,
  PUBLISH: (pageId: string) => `/api/v1/wiki/${pageId}/publish`,
  LINK_RELATED: (pageId: string) => `/api/v1/wiki/${pageId}/link-related`,
  EXTRACT_PROPERTIES: (pageId: string) => `/api/v1/wiki/${pageId}/extract-properties`,
  SEARCH: '/api/v1/wiki/search',
  ENCYCLOPEDIA: (industry: string) => `/api/v1/wiki/encyclopedia/${industry}`,
  ANALYTICS: '/api/v1/wiki/analytics',
} as const;

/**
 *  Insights System (10 endpoints)
 */
export const INSIGHTS_ENDPOINTS = {
  GET: (insightId: string) => `/api/v1/insights/${insightId}`,
  DELETE: (insightId: string) => `/api/v1/insights/${insightId}`,
  UPDATE_STATUS: (insightId: string) => `/api/v1/insights/${insightId}/status`,
  HIGH_PRIORITY: '/api/v1/insights/high-priority',
  PROJECT_INSIGHTS: (projectId: string) => `/api/v1/insights/project/${projectId}`,
  WORKSPACE_INSIGHTS: (pageType: string) => `/api/v1/insights/workspace/${pageType}`,
  GET_RECOMMENDATIONS: (insightId: string) => `/api/v1/insights/${insightId}/recommendations`,
  CREATE_RECOMMENDATION: (insightId: string) => `/api/v1/insights/${insightId}/recommendations`,
  IMPLEMENT_RECOMMENDATION: (recommendationId: string) => `/api/v1/insights/recommendations/${recommendationId}/implement`,
  EXTRACT_FROM_ANALYSIS: '/api/v1/insights/extract-from-analysis',
  ANALYTICS_OVERVIEW: '/api/v1/insights/analytics/overview',
  ANALYTICS_AGENT: (agentType: string) => `/api/v1/insights/analytics/agent/${agentType}`,
} as const;

/**
 * 💬 Chat System (13 endpoints)
 */
export const CHAT_ENDPOINTS = {
  // Conversations
  LIST_CONVERSATIONS: '/api/v1/chat/conversations',
  CREATE_CONVERSATION: '/api/v1/chat/conversations',
  GET_CONVERSATION: (conversationId: string) => `/api/v1/chat/conversations/${conversationId}`,
  UPDATE_CONVERSATION: (conversationId: string) => `/api/v1/chat/conversations/${conversationId}`,
  DELETE_CONVERSATION: (conversationId: string) => `/api/v1/chat/conversations/${conversationId}`,
  ARCHIVE_CONVERSATION: (conversationId: string) => `/api/v1/chat/conversations/${conversationId}/archive`,
  UNARCHIVE_CONVERSATION: (conversationId: string) => `/api/v1/chat/conversations/${conversationId}/unarchive`,
  
  // Messages
  SEND_MESSAGE: '/api/v1/chat/send',
  LIST_MESSAGES: (conversationId: string) => `/api/v1/chat/conversations/${conversationId}/messages`,
  GET_MESSAGE: (messageId: string) => `/api/v1/chat/messages/${messageId}`,
  DELETE_MESSAGE: (messageId: string) => `/api/v1/chat/messages/${messageId}`,
  
  // Features
  SEARCH: '/api/v1/chat/search',
  STATS: '/api/v1/chat/stats',
} as const;

/**
 * 🔍 RAG System (12 endpoints)
 */
export const RAG_ENDPOINTS = {
  // Document Indexing
  INDEX_DOCUMENT: '/api/v1/rag/index-document',
  BATCH_INDEX: '/api/v1/rag/batch-index',
  RETRIEVE_CONTEXT: '/api/v1/rag/retrieve-context',
  CROSS_INDUSTRY_SEARCH: '/api/v1/rag/cross-industry-search',
  
  // Agent Knowledge
  LIST_AGENTS: '/api/v1/rag/agents',
  AGENT_STATS: (agentName: string) => `/api/v1/rag/agent/${agentName}/stats`,
  DELETE_AGENT_DOCUMENTS: (agentName: string) => `/api/v1/rag/agent/${agentName}/documents`,
  OPTIMIZE_KNOWLEDGE: (agentName: string) => `/api/v1/rag/optimize/${agentName}`,
  
  // Configuration
  LIST_INDUSTRIES: '/api/v1/rag/industries',
  HEALTH: '/api/v1/rag/health',
} as const;

/**
 *  Dynamic Properties (14 endpoints)
 */
export const DYNAMIC_PROPERTIES_ENDPOINTS = {
  // Property Management
  CREATE: '/dynamic-properties/create',
  EXTRACT: '/dynamic-properties/extract',
  TRAIN: '/dynamic-properties/train',
  LIST: '/dynamic-properties/custom-properties',
  DELETE: (propertyName: string) => `/dynamic-properties/custom-properties/${propertyName}`,
  
  // Optimization
  OPTIMIZE: (propertyName: string) => `/dynamic-properties/optimize/${propertyName}`,
  SUGGESTIONS: '/dynamic-properties/suggestions',
  ANALYTICS: '/dynamic-properties/analytics',
  
  // Agent Integration
  AGENT_CAPABILITIES: (agentType: string) => `/dynamic-properties/agent/${agentType}/capabilities`,
  DETAILED_CAPABILITIES: (agentType: string) => `/dynamic-properties/agent-capabilities/${agentType}`,
  
  // Import/Export
  IMPORT: '/dynamic-properties/import',
  EXPORT: '/dynamic-properties/export',
} as const;

/**
 *  External Integrations - 25+ Services (21 endpoints)
 */
export const INTEGRATION_ENDPOINTS = {
  // Management
  LIST: '/api/v1/integrations/',
  CREATE: '/api/v1/integrations/',
  GET: (integrationId: string) => `/api/v1/integrations/${integrationId}`,
  STATUS: '/api/v1/integrations/status',
  
  // Providers
  LIST_PROVIDERS: '/api/v1/integrations/providers',
  GET_PROVIDER: (providerType: string) => `/api/v1/integrations/providers/${providerType}`,
  
  // Operations
  TEST_CONNECTION: '/api/v1/integrations/test-connection',
  TEST_INTEGRATION: (integrationId: string) => `/api/v1/integrations/${integrationId}/test`,
  SYNC: (integrationId: string) => `/api/v1/integrations/${integrationId}/sync`,
  SYNC_ALL: '/api/v1/integrations/sync-data',
  SYNC_JOBS: (integrationId: string) => `/api/v1/integrations/${integrationId}/sync-jobs`,
  
  // AI Agent Integration
  AI_CAPABILITIES: '/api/v1/integrations/ai-agents/capabilities',
  AI_PROMPT: '/api/v1/integrations/ai-agent-prompt',
  AI_WORKFLOW: '/api/v1/integrations/ai-agent-workflow',
  
  // Webhooks
  WEBHOOK: (integrationId: string, eventType: string) => `/api/v1/integrations/${integrationId}/webhooks/${eventType}`,
} as const;

/**
 * 📊 Usage & Billing (3 endpoints)
 */
export const USAGE_ENDPOINTS = {
  RECORD_EVENT: '/api/v1/usage/events',
  SUMMARY: '/api/v1/usage/summary',
} as const;

/**
 * 🚦 Rate Limiting (11 endpoints)
 */
export const RATE_LIMIT_ENDPOINTS = {
  // Management
  STATS: '/api/v1/rate-limits/stats',
  TENANT_STATS: '/api/v1/rate-limits/stats/tenant',
  TIER_STATS: '/api/v1/rate-limits/stats/tier',
  HEALTH: '/api/v1/rate-limits/health',
  LIST_TIERS: '/api/v1/rate-limits/tiers',
  
  // Bypass
  CREATE_BYPASS: '/api/v1/rate-limits/bypass',
  REMOVE_BYPASS: (userId: string) => `/api/v1/rate-limits/bypass/${userId}`,
  
  // Analytics
  ANALYTICS: '/api/v1/rate-limits/analytics',
  FORECAST: '/api/v1/rate-limits/forecast',
  ALERTS: '/api/v1/rate-limits/alerts',
} as const;

/**
 * 🔍 Audit & Compliance - SOC2/ISO/GDPR/HIPAA (17 endpoints)
 */
export const AUDIT_ENDPOINTS = {
  // Audit Trail
  TRAIL: '/api/v1/audit/trail',
  SEARCH: '/api/v1/audit/search',
  TIMELINE: '/api/v1/audit/timeline',
  EVENT_TYPES: '/api/v1/audit/events/types',
  
  // User Activity
  USER_ACTIVITY: (userId: string) => `/api/v1/audit/user-activity/${userId}`,
  ACTIVITY_SUMMARY: '/api/v1/audit/activity/summary',
  
  // Security
  SECURITY_EVENTS: '/api/v1/audit/security/events',
  
  // Compliance
  COMPLIANCE_REPORT: (framework: string) => `/api/v1/audit/compliance/${framework}`,
  
  // Alerts
  LIST_ALERTS: '/api/v1/audit/alerts',
  CREATE_ALERT: '/api/v1/audit/alerts',
  LIST_RULES: '/api/v1/audit/alerts/rules',
  DELETE_RULE: (ruleId: string) => `/api/v1/audit/alerts/${ruleId}`,
  
  // Export
  EXPORT: '/api/v1/audit/export',
  GENERATE_EXPORT: '/api/v1/audit/export',
} as const;

/**
 * 🗄 Cache Management (6 endpoints)
 */
export const CACHE_ENDPOINTS = {
  HEALTH: '/api/v1/cache/health',
  STATISTICS: '/api/v1/cache/statistics',
  LIST_KEYS: '/api/v1/cache/keys',
  CLEAR: '/api/v1/cache/clear',
  WARM: '/api/v1/cache/warm',
  RECOMMENDATIONS: '/api/v1/cache/recommendations',
} as const;

/**
 * 🚨 Alerts & Monitoring (7 endpoints)
 */
export const ALERTS_ENDPOINTS = {
  ACTIVE: '/api/v1/alerts/active',
  HISTORY: '/api/v1/alerts/history',
  TEST: '/api/v1/alerts/test',
  PROMETHEUS: '/api/v1/alerts/prometheus',
  ELASTICSEARCH: '/api/v1/alerts/elasticsearch',
  PAGERDUTY: '/api/v1/alerts/pagerduty',
  APPLICATION: '/api/v1/alerts/application',
} as const;

/**
 * 🌐 API Gateway (10 endpoints)
 */
export const GATEWAY_ENDPOINTS = {
  // Routing
  ROUTE: '/gateway/route',
  HEALTH: '/gateway/health',
  
  // Backends
  LIST_BACKENDS: '/gateway/backends',
  ADD_BACKEND: '/gateway/backends',
  REMOVE_BACKEND: (host: string, port: string) => `/gateway/backends/${host}/${port}`,
  CHECK_BACKEND: (host: string, port: string) => `/gateway/backends/${host}/${port}/health`,
  
  // Circuit Breakers
  LIST_CIRCUIT_BREAKERS: '/gateway/circuit-breakers',
  GET_CIRCUIT_BREAKER: (serviceName: string) => `/gateway/circuit-breakers/${serviceName}`,
  OPEN_CIRCUIT: (serviceName: string) => `/gateway/circuit-breakers/${serviceName}/open`,
  RESET_CIRCUIT: (serviceName: string) => `/gateway/circuit-breakers/${serviceName}/reset`,
} as const;

/**
 *  API Versioning (9 endpoints)
 */
export const VERSION_ENDPOINTS = {
  // Version Management
  LIST: '/api/versions/',
  CURRENT: '/api/versions/current',
  GET: (version: string) => `/api/versions/${version}`,
  CHANGELOG: '/api/versions/changelog',
  HEALTH: '/api/versions/health',
  
  // Migration
  MIGRATION_INSTRUCTIONS: (fromVersion: string, toVersion: string) => `/api/versions/migration/${fromVersion}/${toVersion}`,
  VALIDATE_MIGRATION: '/api/versions/migration/validate',
  MIGRATION_REPORT: (fromVersion: string, toVersion: string) => `/api/versions/migration/${fromVersion}/${toVersion}/report`,
  BREAKING_CHANGES: (fromVersion: string, toVersion: string) => `/api/versions/breaking-changes/${fromVersion}/${toVersion}`,
} as const;

/**
 * 🌐 Web Scraping (6 endpoints) ⭐ NEW
 */
export const SCRAPING_ENDPOINTS = {
  SCRAPE_SINGLE: '/api/v1/scraping/scrape',
  SCRAPE_MULTIPLE: '/api/v1/scraping/scrape-multiple',
  SCRAPE_NEWS: '/api/v1/scraping/news',
  PARSE_RSS: '/api/v1/scraping/rss',
  CONFIG: '/api/v1/scraping/config',
  HEALTH: '/api/v1/scraping/health',
} as const;

/**
 * 👥 User Management (11 endpoints)
 */
export const USER_ENDPOINTS = {
  // CRUD
  LIST: '/api/users/',
  CREATE: '/api/users/',
  GET: (userId: string) => `/api/users/${userId}`,
  UPDATE: (userId: string) => `/api/users/${userId}`,
  DELETE: (userId: string) => `/api/users/${userId}`,
  
  // Authentication
  LOGIN: '/api/users/login',
  CHANGE_PASSWORD: (userId: string) => `/api/users/${userId}/change-password`,
  RESET_PASSWORD: (userId: string) => `/api/users/${userId}/reset-password`,
  
  // Security
  LOCK: (userId: string) => `/api/users/${userId}/lock`,
  UNLOCK: (userId: string) => `/api/users/${userId}/unlock`,
  
  // Statistics
  STATS: '/api/users/stats/overview',
} as const;

/**
 * 📚 API Documentation (9 endpoints)
 */
export const DOCS_ENDPOINTS = {
  // Interactive
  MAIN: '/docs/',
  SWAGGER_UI: '/docs/swagger-ui',
  REDOC: '/docs/redoc',
  OAUTH2_REDIRECT: '/docs/oauth2-redirect',
  
  // Specifications
  OPENAPI_JSON: '/docs/openapi.json',
  OPENAPI_YAML: '/docs/openapi.yaml',
  POSTMAN: '/docs/postman',
  
  // Features
  SEARCH: '/docs/search',
  EXAMPLES: (language: string) => `/docs/examples/${language}`,
} as const;

/**
 * 🏠 Workspace & System (5 endpoints)
 */
export const SYSTEM_ENDPOINTS = {
  WORKSPACE: '/workspace',
  HEALTH: '/health',
  LIVE: '/live',
  READY: '/ready',
  METRICS: '/metrics',
} as const;

/**
 * 🔧 Additional Features (3 endpoints)
 */
export const ADDITIONAL_ENDPOINTS = {
  ACCEPT_DELEGATION: (delegationId: string) => `/delegations/${delegationId}/accept`,
  COMPLETE_MILESTONE: (milestoneId: string) => `/milestones/${milestoneId}/complete`,
  ROOT: '/',
} as const;

/**
 * Helper function to build full URL
 */
export const buildUrl = (endpoint: string): string => {
  return `${API_BASE_URL}${endpoint}`;
};

/**
 * All endpoints grouped by category for easy access
 */
export const API_ENDPOINTS = {
  AUTH: AUTH_ENDPOINTS,
  AI_AGENTS: AI_AGENTS_ENDPOINTS,
  DOCUMENTS: DOCUMENT_ENDPOINTS,
  PROJECTS: PROJECT_ENDPOINTS,
  TASKS: TASK_ENDPOINTS,
  COMMUNICATIONS: COMMUNICATION_ENDPOINTS,
  WORKFLOWS: WORKFLOW_ENDPOINTS,
  TEMPLATES: TEMPLATE_ENDPOINTS,
  ANNOTATIONS: ANNOTATION_ENDPOINTS,
  CANVAS: CANVAS_ENDPOINTS,
  WIKI: WIKI_ENDPOINTS,
  INSIGHTS: INSIGHTS_ENDPOINTS,
  CHAT: CHAT_ENDPOINTS,
  RAG: RAG_ENDPOINTS,
  DYNAMIC_PROPERTIES: DYNAMIC_PROPERTIES_ENDPOINTS,
  INTEGRATIONS: INTEGRATION_ENDPOINTS,
  USAGE: USAGE_ENDPOINTS,
  RATE_LIMITS: RATE_LIMIT_ENDPOINTS,
  AUDIT: AUDIT_ENDPOINTS,
  CACHE: CACHE_ENDPOINTS,
  ALERTS: ALERTS_ENDPOINTS,
  GATEWAY: GATEWAY_ENDPOINTS,
  VERSIONS: VERSION_ENDPOINTS,
  SCRAPING: SCRAPING_ENDPOINTS,
  USERS: USER_ENDPOINTS,
  DOCS: DOCS_ENDPOINTS,
  SYSTEM: SYSTEM_ENDPOINTS,
  ADDITIONAL: ADDITIONAL_ENDPOINTS,
} as const;

/**
 * Export all endpoint categories
 */
export default API_ENDPOINTS;
