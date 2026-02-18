/**
 * Cyrenza Browser API Client
 * 
 * Client-side API client that routes through Next.js API proxy.
 * Auth tokens are handled automatically via cookies.
 */

const API_URL = '/api';

export class ClientApiError extends Error {
  constructor(
    public status: number,
    public data?: unknown
  ) {
    super(`Request failed with status ${status}`);
    this.name = 'ClientApiError';
  }
}

/**
 * Client-side fetch through the backend proxy
 * 
 * Routes through /api/backend/* which adds the Auth0 access token.
 * 
 * @example
 * ```tsx
 * // In a Client Component
 * const users = await clientFetch<User[]>('users');
 * ```
 */
export async function clientFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_URL}/backend/${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // Include cookies for session
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new ClientApiError(res.status, error);
  }

  return res.json();
}

/**
 * POST request helper
 */
export async function clientPost<T, D = unknown>(
  endpoint: string,
  data: D,
  options: RequestInit = {}
): Promise<T> {
  return clientFetch<T>(endpoint, {
    ...options,
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * PUT request helper
 */
export async function clientPut<T, D = unknown>(
  endpoint: string,
  data: D,
  options: RequestInit = {}
): Promise<T> {
  return clientFetch<T>(endpoint, {
    ...options,
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

/**
 * PATCH request helper
 */
export async function clientPatch<T, D = unknown>(
  endpoint: string,
  data: D,
  options: RequestInit = {}
): Promise<T> {
  return clientFetch<T>(endpoint, {
    ...options,
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

/**
 * DELETE request helper
 */
export async function clientDelete<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  return clientFetch<T>(endpoint, {
    ...options,
    method: 'DELETE',
  });
}
