/**
 * Cyrenza Environment Utilities
 * 
 * Centralized environment variable access for Next.js
 */

/**
 * Check if code is running in browser
 */
export const isBrowser = typeof window !== 'undefined';

/**
 * Check if running in development mode
 */
export function isDev(): boolean {
  return process.env.NODE_ENV === 'development';
}

/**
 * Check if running in production mode
 */
export function isProd(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Get API URL.
 * When the app is accessed via a dev tunnel (not localhost), client-side API
 * calls are proxied through Next.js rewrites (/api/proxy → localhost:8000)
 * so the remote browser doesn't need direct access to the backend.
 */
export function getApiUrl(): string {
  if (typeof window !== 'undefined') {
    // Always proxy through Next.js to avoid CORS (browser → same-origin → backend)
    return `${window.location.origin}/api/proxy`;
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
}

/**
 * Get WebSocket URL
 */
export function getWsUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isRemote = host !== 'localhost' && host !== '127.0.0.1';
    if (isRemote) {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${proto}//${window.location.host}/api/proxy`;
    }
  }
  if (process.env.NEXT_PUBLIC_WS_URL) {
    return process.env.NEXT_PUBLIC_WS_URL;
  }
  // Derive from API URL
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  return apiUrl.replace('http', 'ws');
}

/**
 * Direct backend URL for SSE streams — bypasses Next.js rewrite proxy which buffers responses.
 * Regular REST calls continue through the proxy; only streaming needs the direct connection.
 */
export function getStreamApiUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isRemote = host !== 'localhost' && host !== '127.0.0.1';
    if (isRemote) {
      // Remote/tunnel: can't hit localhost:8000 from a remote browser,
      // fall back to proxy (production reverse proxies handle SSE correctly)
      return `${window.location.origin}/api/proxy`;
    }
  }
  return process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
}

/**
 * Get environment variable by key (with NEXT_PUBLIC_ prefix)
 */
export function getEnvVar(key: string, defaultValue: string = ''): string {
  const envKey = `NEXT_PUBLIC_${key}`;
  return process.env[envKey] || defaultValue;
}
