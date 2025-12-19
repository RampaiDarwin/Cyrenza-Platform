import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { shouldRedirect } from '@/utils/seo';

/**
 * Component that handles redirects from legacy URLs to new SEO-optimized URLs
 * Should be placed early in the Router tree to catch redirects before rendering
 */
export const RedirectHandler: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const redirectTarget = shouldRedirect(location.pathname);
    if (redirectTarget) {
      // Use replace to avoid adding to browser history
      navigate(redirectTarget, { replace: true });
    }
  }, [location.pathname, navigate]);

  // If we're redirecting, don't render children
  const redirectTarget = shouldRedirect(location.pathname);
  if (redirectTarget) {
    return null;
  }

  return <>{children}</>;
};

/**
 * Component for handling 301 redirects at the server level
 * This creates a sitemap of redirects that can be used by Express.js
 */
export const generateRedirectMap = () => {
  // This can be imported by your server.js for handling redirects
  return {
    // AI marketing redirects - public facing
    '/knowledge-workers': '/knowledge-workers',
    '/meet-ai-employees': '/meet-ai-employees',
    
    // AI product redirects - now under /app
    '/ai-employees': '/app/ai/employees',
    '/ai-employee/:id': '/app/ai/employees/:id',
    '/ai-activity-dashboard': '/app/ai/activity',
    '/ai-employee-workspace': '/app/ai/workspace',
    
    // Workspace redirects - now under /app
    '/tasks': '/app/workspace/tasks',
    '/task-management': '/app/workspace/task-management',
    '/collaboration': '/app/workspace/collaboration',
    '/kanban': '/app/workspace/kanban',
    '/kanban-workspace': '/app/workspace/kanban-board',
    '/block-workspace': '/app/workspace/blocks',
    '/employee-workspace-output': '/app/workspace/outputs',
    '/workspace': '/app/workspace',
    
    // Data redirects - now under /app
    '/conversations': '/app/data/conversations',
    '/messages': '/app/data/messages',
    '/analytics': '/app/data/analytics',
    '/archive': '/app/data/archive',
    '/training-data': '/app/data/training',
    
    // Tools redirects - now under /app
    '/calendar': '/app/tools/calendar',
    '/simple-calendar': '/tools/simple-calendar',
    '/files-documents': '/tools/files-documents',
    '/integrations': '/tools/integrations',
    
    // Auth redirects
    '/login': '/auth/login',
    '/register': '/contact',
    '/forgot-password': '/auth/forgot-password',
    
    // Demo redirects
    '/demo-landing': '/demo/interactive',
    '/demo-onboarding': '/demo/onboarding',
    '/talk-to-sales': '/contact/sales',
    
    // Company redirects
    '/about': '/company/about',
    '/pricing': '/company/pricing',
    '/blogs': '/company/blog',
    '/resources': '/company/resources',
    
    // Legal redirects
    '/terms': '/legal/terms',
    '/privacy': '/legal/privacy',
    '/cookies': '/legal/cookies',
    '/security': '/legal/security',
    '/docs': '/legal/documentation',
  };
};
