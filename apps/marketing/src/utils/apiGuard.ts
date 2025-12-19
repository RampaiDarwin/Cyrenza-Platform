/**
 * API Access Guard
 * Prevents marketing site from making private backend API calls
 */

const APP_TYPE = import.meta.env.VITE_APP_TYPE || 'workspace';
const IS_MARKETING = APP_TYPE === 'marketing';

/**
 * Private API endpoints that should ONLY be called from workspace app
 */
const PRIVATE_ENDPOINTS = [
  '/api/v1/agents',
  '/api/v1/workspaces',
  '/api/v1/users',
  '/api/v1/projects',
  '/api/v1/tasks',
  '/api/v1/builder',
  '/api/v1/finetuning',
  '/api/v1/home',
  '/ws', // WebSocket
] as const;

/**
 * Public endpoints allowed from marketing site
 */
const PUBLIC_ENDPOINTS = [
  '/api/v1/auth/google/url',
  '/api/v1/auth/apple/url',
  '/api/v1/auth/microsoft/url',
  '/api/v1/auth/callback',
] as const;

/**
 * Check if an endpoint is private (workspace-only)
 */
export function isPrivateEndpoint(url: string): boolean {
  return PRIVATE_ENDPOINTS.some(endpoint => url.includes(endpoint));
}

/**
 * Check if an endpoint is public (allowed from marketing)
 */
export function isPublicEndpoint(url: string): boolean {
  return PUBLIC_ENDPOINTS.some(endpoint => url.includes(endpoint));
}

/**
 * Guard: Throw error if marketing app tries to call private endpoint
 */
export function guardPrivateApiCall(url: string): void {
  if (IS_MARKETING && isPrivateEndpoint(url)) {
    const error = new Error(
      `🚫 BLOCKED: Marketing site cannot call private endpoint: ${url}\n` +
      `This endpoint is only available in the workspace app (app.cyrenza.com).`
    );
    
    console.error('🚫 API Access Denied:', {
      app: 'marketing',
      endpoint: url,
      message: 'Private endpoints are only accessible from workspace app',
      redirectTo: import.meta.env.VITE_WORKSPACE_URL || 'http://localhost:3001'
    });
    
    throw error;
  }
}

/**
 * Check if API calls are allowed in current app
 */
export function canMakeApiCall(url: string): boolean {
  // Workspace app: All calls allowed
  if (!IS_MARKETING) {
    return true;
  }
  
  // Marketing app: Only public endpoints allowed
  return isPublicEndpoint(url) || !isPrivateEndpoint(url);
}

/**
 * Get redirect URL for private actions
 */
export function getWorkspaceRedirectUrl(path: string = ''): string {
  const workspaceUrl = import.meta.env.VITE_WORKSPACE_URL || 'http://localhost:3001';
  return `${workspaceUrl}${path}`;
}

export const apiGuard = {
  isPrivateEndpoint,
  isPublicEndpoint,
  guardPrivateApiCall,
  canMakeApiCall,
  getWorkspaceRedirectUrl,
  IS_MARKETING,
  APP_TYPE,
};
