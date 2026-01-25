/**
 * Cyrenza Dev Auth
 * 
 * Development-only authentication for testing without login flow.
 * Uses the backend /v1/auth/dev-token endpoint.
 */

// =============================================================================
// ENVIRONMENT CHECK
// =============================================================================

const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';

/**
 * Check if running in development mode
 */
export function isDevMode(): boolean {
  return isDev;
}

// =============================================================================
// DEV TOKEN
// =============================================================================

export interface DevTokenResponse {
  access_token: string;
  user_id: string;
  tenant_id: string;
  workspace_id?: string;
  expires_in: number;
  email?: string;
  roles?: string[];
}

/**
 * Fetch a development token from the backend
 * Only works when:
 * - Frontend is in DEV mode
 * - Backend has DEV_MODE=true
 * 
 * @returns Dev token data or null if unavailable
 */
export async function fetchDevToken(): Promise<DevTokenResponse | null> {
  if (!isDev) {
    console.warn('[DevAuth] Not in development mode, skipping dev token fetch');
    return null;
  }

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  try {
    const response = await fetch(`${apiUrl}/v1/auth/dev-token`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        console.warn('[DevAuth] Dev token endpoint not available (backend may not be in dev mode)');
      } else {
        console.warn(`[DevAuth] Failed to fetch dev token: ${response.status}`);
      }
      return null;
    }

    const data = await response.json();
    console.log('🔧 [DevAuth] Dev token fetched successfully');
    return data;
  } catch (error) {
    console.warn('[DevAuth] Failed to fetch dev token:', error);
    return null;
  }
}

/**
 * Check if dev token endpoint is available
 */
export async function isDevTokenAvailable(): Promise<boolean> {
  if (!isDev) return false;

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  try {
    const response = await fetch(`${apiUrl}/v1/auth/dev-token`, {
      method: 'HEAD',
    });
    return response.ok;
  } catch {
    return false;
  }
}
