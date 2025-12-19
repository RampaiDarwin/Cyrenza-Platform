// SEO-optimized route definitions with logical directory structure
export const ROUTES = {
  // Core pages
  ROOT: '/',
  
  // Marketing pages for showcasing AI employees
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
  STARTUP_SOLUTIONS: '/solutions/startups',
  ENTERPRISE_SOLUTIONS: '/solutions/enterprises',
  AGENCY_SOLUTIONS: '/solutions/agencies',
  ECOMMERCE_SOLUTIONS: '/solutions/ecommerce',
  

  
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
  { path: ROUTES.AI_EMPLOYEES, name: 'AI Employees', category: 'ai' },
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
  { path: ROUTES.STARTUP_SOLUTIONS, name: 'Startup Solutions', category: 'solutions' },
  { path: ROUTES.ENTERPRISE_SOLUTIONS, name: 'Enterprise Solutions', category: 'solutions' },
  { path: ROUTES.AGENCY_SOLUTIONS, name: 'Agency Solutions', category: 'solutions' },
  { path: ROUTES.ECOMMERCE_SOLUTIONS, name: 'E-commerce Solutions', category: 'solutions' },
  

] as const;
