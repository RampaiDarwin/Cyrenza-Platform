// SEO-optimized route definitions with logical directory structure
export const ROUTES = {
  // Core pages
  ROOT: '/',
  
  // Marketing pages for showcasing Knowledge Workers
  KNOWLEDGE_WORKERS: '/knowledge-workers',
  MEET_AI_EMPLOYEES: '/meet-ai-employees',
  
  // AI-related functionality - grouped under /app
  AI_EMPLOYEES: '/app/ai/employees',
  AI_EMPLOYEE_DETAIL: '/app/ai/employees/:id',
  AI_ACTIVITY_DASHBOARD: '/app/ai/activity',
  AI_EMPLOYEE_WORKSPACE: '/app/ai/workspace',
  DASHBOARD: '/app/dashboard',
  SEO_DASHBOARD: '/app/admin/seo',
  
  // Workspace and task management - grouped under /app
  WORKSPACE: '/app/workspace',
  CHAT: '/app/chat',
  TASKS: '/app/workspace/tasks',
  TASK_MANAGEMENT_NEW: '/app/workspace/task-management',
  COLLABORATION: '/app/collaboration',
  KANBAN: '/app/kanban',
  KANBAN_WORKSPACE: '/app/kanban-workspace',
  BLOCK_WORKSPACE: '/app/block-workspace',
  EMPLOYEE_WORKSPACE_INTEGRATION: '/app/employee-workspace-integration',
  EMPLOYEE_WORKSPACE_OUTPUT: '/app/employee-workspace-output',
  TRAINING_DATA: '/app/training-data',
  DEMO_ONBOARDING: '/app/demo-onboarding',
  
  // Communication and data - grouped under /app
  CONVERSATIONS: '/app/data/conversations',
  MESSAGES: '/app/data/messages',
  ANALYTICS: '/app/data/analytics',
  ARCHIVE: '/app/data/archive',
  
  // Tools and utilities - grouped under /app
  FILES_DOCUMENTS: '/app/tools/files-documents',
  INTEGRATIONS: '/app/tools/integrations',
  
  // User settings and profile - grouped under /app
  PROFILE: '/app/profile',
  SETTINGS: '/app/settings',
  
  // Authentication - grouped in /auth directory
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forgot-password',
  
  // Marketing and demo pages - grouped in /demo directory
  LANDING: '/landing',
  DEMO: '/demo',
  DEMO_LANDING: '/demo/interactive',

  // Sales and contact pages
  TALK_TO_SALES: '/contact/sales',
  
  // Company information - grouped in /company directory
  ABOUT: '/company/about',
  PRICING: '/company/pricing',
  FEATURES: '/company/features',
  BLOGS: '/company/blog',
  RESOURCES: '/company/resources',
  
  // Blog articles - individual blog posts
  BLOG_CYRENZA_PLATFORM: '/blog/cyrenza-the-ultimate-ai-employee-platform-for-modern-businesses',
  BLOG_WHY_BUSINESSES_REPLACE_TEAMS: '/blog/why-businesses-replace-teams-with-ai-employees',
  BLOG_HOW_AI_EMPLOYEES_TRANSFORM_WORK: '/blog/how-ai-employees-transform-work',
  BLOG_AI_IN_FINANCE: '/blog/unleashing-the-power-of-ai-in-finance',
  BLOG_FUTURE_OF_WORK: '/blog/the-future-of-work-is-here-navigating-the-ai-revolution',
  BLOG_AI_ETHICS: '/blog/ai-ethics-navigating-the-moral-landscape-of-intelligent-automation',
  
  // Additional blog posts (placeholder/coming soon)
  BLOG_WHAT_IS_CYRENZA: '/blog/what-is-cyrenza',
  BLOG_BIGGEST_AI_GAPS: '/blog/biggest-ai-gaps',
  BLOG_FIVE_SIGNS_READY: '/blog/five-signs-ready',
  BLOG_FUTURE_AI_LEADERSHIP: '/blog/future-ai-leadership',
  BLOG_PREPARE_BUSINESS_AI: '/blog/prepare-business-ai',
  
  // Solutions - grouped in /solutions directory  
  SOLUTIONS: '/solutions',
  BUSINESS_SOLUTIONS: '/solutions/business',
  CONSULTING_SOLUTIONS: '/solutions/consulting',
  INSURANCE_SOLUTIONS: '/solutions/insurance',
  FINANCE_SOLUTIONS: '/solutions/finance',
  LEGAL_SOLUTIONS: '/solutions/legal',
  REAL_ESTATE_SOLUTIONS: '/solutions/real-estate',
  COMMERCIAL_REAL_ESTATE_SOLUTIONS: '/solutions/commercial-real-estate',
  MARKETING_SOLUTIONS: '/solutions/marketing',

  // Platform pages - grouped in /platform directory
  PLATFORM_CHAT: '/platform/chat',
  PLATFORM_VAULT: '/platform/records/vault',
  PLATFORM_ARTIFACTS: '/platform/records/artifacts',
  PLATFORM_ENCYCLOPEDIA: '/platform/records/encyclopedia',
  PLATFORM_SOURCES: '/platform/records/sources',
  PLATFORM_INTEGRATIONS: '/platform/integrations',
  PLATFORM_MODELS: '/platform/models',

  // Resources pages
  RESOURCES_BLOG: '/resources/blog',
  RESOURCES_TRAINING: '/resources/training',
  RESOURCES_GUIDES: '/resources/guides',
  RESOURCES_WHITEPAPERS: '/resources/whitepapers',
  RESOURCES_ARCHITECTURE: '/resources/architecture',
  RESOURCES_GOVERNANCE: '/resources/governance',
  RESOURCES_INDUSTRY_NOTES: '/resources/industry-notes',
  RESOURCES_DOWNLOADS: '/resources/downloads',
  
  // Legal and policies - grouped in /legal directory
  TERMS: '/legal/terms',
  PRIVACY: '/legal/privacy',
  COOKIES: '/legal/cookies',
  SECURITY: '/legal/security',
  DOCS: '/legal/documentation',
} as const;

// SEO-optimized route metadata with organized navigation structure
export const routeConfigs = [
  // Core Application
  { path: ROUTES.ROOT, name: 'Home', category: 'core' },
  
  // AI Functionality
  { path: ROUTES.AI_EMPLOYEES, name: 'Knowledge Workers', category: 'ai' },
  { path: ROUTES.KNOWLEDGE_WORKERS, name: 'Knowledge Workers', category: 'ai' },
  { path: ROUTES.AI_ACTIVITY_DASHBOARD, name: 'AI Activity', category: 'ai' },
  
  // Admin Tools
  { path: ROUTES.SEO_DASHBOARD, name: 'SEO Dashboard', category: 'admin' },
  
  // Workspace Management
  { path: ROUTES.WORKSPACE, name: 'Workspace', category: 'workspace' },
  { path: ROUTES.TASK_MANAGEMENT_NEW, name: 'Task Management', category: 'workspace' },
  
  // Data and Analytics
  { path: ROUTES.ANALYTICS, name: 'Analytics', category: 'data' },
  { path: ROUTES.CONVERSATIONS, name: 'Conversations', category: 'data' },
  { path: ROUTES.ARCHIVE, name: 'Archive', category: 'data' },
  
  // Tools and Integrations
  { path: ROUTES.FILES_DOCUMENTS, name: 'Files & Documents', category: 'tools' },
  { path: ROUTES.INTEGRATIONS, name: 'Integrations', category: 'tools' },
  
  // Solutions
  { path: ROUTES.SOLUTIONS, name: 'Solutions', category: 'solutions' },
  { path: ROUTES.BUSINESS_SOLUTIONS, name: 'Business Solutions', category: 'solutions' },
  { path: ROUTES.CONSULTING_SOLUTIONS, name: 'Consulting Solutions', category: 'solutions' },
  { path: ROUTES.INSURANCE_SOLUTIONS, name: 'Insurance Solutions', category: 'solutions' },
  { path: ROUTES.FINANCE_SOLUTIONS, name: 'Finance Solutions', category: 'solutions' },
  { path: ROUTES.LEGAL_SOLUTIONS, name: 'Legal Solutions', category: 'solutions' },
  { path: ROUTES.REAL_ESTATE_SOLUTIONS, name: 'Real Estate Solutions', category: 'solutions' },
  { path: ROUTES.COMMERCIAL_REAL_ESTATE_SOLUTIONS, name: 'Commercial Real Estate Solutions', category: 'solutions' },
  { path: ROUTES.MARKETING_SOLUTIONS, name: 'Marketing Solutions', category: 'solutions' },
  

] as const;
