// ========================================
// CENTRALIZED REDIRECT CONFIGURATION
// ========================================
// This is the ONLY place to define redirects
// All old redirect systems have been consolidated here

/**
 * Redirect mappings for legacy URLs and route changes
 * These are 301 permanent redirects for SEO
 */
export const redirects = [
  // === LEGACY ROUTE CLEANUP ===
  // Remove these problematic uppercase/lowercase variants
  { from: '/Authentication', to: '/contact', permanent: true },
  { from: '/authentication', to: '/contact', permanent: true },
  { from: '/Dashboard', to: '/', permanent: true },
  { from: '/Workspace', to: '/', permanent: true },
  { from: '/Data', to: '/', permanent: true },
  { from: '/Company', to: '/company/about', permanent: true },
  
  // === OLD URL STRUCTURE => NEW URL STRUCTURE ===
  // Company pages moved to /company/* directory
  { from: '/about', to: '/company/about', permanent: true },
  { from: '/pricing', to: '/company/pricing', permanent: true },
  { from: '/features', to: '/company/features', permanent: true },
  { from: '/blogs', to: '/company/blog', permanent: true },
  { from: '/resources', to: '/company/resources', permanent: true },
  
  // Legal pages moved to /legal/* directory  
  { from: '/terms', to: '/legal/terms', permanent: true },
  { from: '/terms-of-use', to: '/legal/terms', permanent: true },
  { from: '/privacy', to: '/legal/privacy', permanent: true },
  { from: '/privacy-policy', to: '/legal/privacy', permanent: true },
  { from: '/cookies', to: '/legal/cookies', permanent: true },
  { from: '/cookie-policy', to: '/legal/cookies', permanent: true },
  { from: '/security', to: '/legal/security', permanent: true },
  { from: '/security-policy', to: '/legal/security', permanent: true },
  { from: '/docs', to: '/legal/documentation', permanent: true },
  { from: '/documentation', to: '/legal/documentation', permanent: true },
  
  // Auth pages moved to /auth/* directory
  { from: '/login', to: '/auth/login', permanent: true },
  { from: '/register', to: '/auth/register', permanent: true },
  { from: '/signup', to: '/auth/register', permanent: true },
  { from: '/forgot-password', to: '/auth/forgot-password', permanent: true },
  { from: '/reset-password', to: '/auth/forgot-password', permanent: true },
  
  // Contact/Sales pages
  { from: '/talk-to-sales', to: '/contact/sales', permanent: true },
  { from: '/sales', to: '/contact/sales', permanent: true },
  
  // Demo pages
  { from: '/demo-landing', to: '/demo/interactive', permanent: true },
  { from: '/demo-onboarding', to: '/demo/onboarding', permanent: true },
  
  // === APP ROUTES (Workspace functionality) ===
  // All workspace features now under /app/*
  { from: '/dashboard', to: '/app/workspace', permanent: true },
  { from: '/workspace', to: '/app/workspace', permanent: true },
  { from: '/ai-employees', to: '/app/ai/employees', permanent: true },
  { from: '/ai-employee', to: '/app/ai/employees', permanent: true },
  { from: '/ai-activity-dashboard', to: '/app/ai/activity', permanent: true },
  { from: '/ai-activity', to: '/app/ai/activity', permanent: true },
  { from: '/tasks', to: '/app/workspace/tasks', permanent: true },
  { from: '/task-management', to: '/app/workspace/task-management', permanent: true },
  { from: '/conversations', to: '/app/data/conversations', permanent: true },
  { from: '/messages', to: '/app/data/messages', permanent: true },
  { from: '/analytics', to: '/app/data/analytics', permanent: true },
  { from: '/archive', to: '/app/data/archive', permanent: true },
  { from: '/files-documents', to: '/app/tools/files-documents', permanent: true },
  { from: '/files', to: '/app/tools/files-documents', permanent: true },
  { from: '/integrations', to: '/app/tools/integrations', permanent: true },
  
  // Profile & Settings
  { from: '/profile', to: '/app/profile', permanent: true },
  { from: '/settings', to: '/app/settings', permanent: true },
  
  // === BLOG POST URL CORRECTIONS ===
  // Short URLs => Full SEO-friendly URLs
  { from: '/blog/cyrenza-platform', to: '/blog/cyrenza-the-ultimate-ai-employee-platform-for-modern-businesses', permanent: true },
  { from: '/blog/ai-in-finance', to: '/blog/unleashing-the-power-of-ai-in-finance', permanent: true },
  { from: '/blog/future-of-work', to: '/blog/the-future-of-work-is-here-navigating-the-ai-revolution', permanent: true },
  { from: '/blog/ai-ethics', to: '/blog/ai-ethics-navigating-the-moral-landscape-of-intelligent-automation', permanent: true },
  { from: '/blog/why-businesses-replace-teams', to: '/blog/why-businesses-replace-teams-with-ai-employees', permanent: true },
  
  // === SOLUTIONS ===
  // Enterprise variant redirect
  { from: '/solutions/enterprise', to: '/solutions/enterprises', permanent: true },
  { from: '/solutions/agency', to: '/solutions/agencies', permanent: true },
];

/**
 * Check if current URL needs redirect
 * Returns the target URL or null
 */
export const checkForRedirect = (pathname: string): string | null => {
  const redirect = redirects.find(r => r.from === pathname);
  return redirect ? redirect.to : null;
};

/**
 * Get all redirect mappings for server-side 301 redirects
 * Use this for Express.js, Vercel, or other server configs
 */
export const getRedirectMap = (): Record<string, string> => {
  return redirects.reduce((map, redirect) => {
    map[redirect.from] = redirect.to;
    return map;
  }, {} as Record<string, string>);
};
