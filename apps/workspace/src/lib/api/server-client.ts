/**
 * Cyrenza Server API Client
 * 
 * Server-side API client that injects Auth0 access tokens.
 * Use this in Server Components and API routes.
 */

import { auth0 } from '@/lib/auth0';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public data?: unknown
  ) {
    super(`API Error: ${status} ${statusText}`);
    this.name = 'ApiError';
  }
}

/**
 * Server-side fetch with Auth0 access token
 * 
 * @example
 * ```ts
 * // In a Server Component or API route
 * const data = await serverFetch<User>('/users/me');
 * ```
 */
export async function serverFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const session = await auth0.getSession();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (session?.accessToken) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${session.accessToken}`;
  }

  const res = await fetch(`${API_URL}/v1${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, res.statusText, data);
  }

  return res.json();
}

/**
 * Proxy fetch for API routes that need to forward requests
 * 
 * @example
 * ```ts
 * // In an API route handler
 * const data = await proxyFetch('/chat', accessToken, { method: 'POST', body: '...' });
 * ```
 */
export async function proxyFetch<T>(
  endpoint: string,
  accessToken: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_URL}/v1${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, res.statusText, data);
  }

  return res.json();
}
