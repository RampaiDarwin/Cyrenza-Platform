import { isAuth0Mode } from '@/lib/auth-mode';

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
 * Auth0 mode routes through the authenticated BFF. Explicit dev-auth mode
 * retains the raw local rewrite.
 */
export function getApiUrl(): string {
  if (typeof window !== 'undefined') {
    return isAuth0Mode
      ? `${window.location.origin}/api/backend`
      : `${window.location.origin}/api/proxy`;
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
 * SSE uses the authenticated BFF in Auth0 mode. The route returns the upstream
 * body directly, so evidence and assistant streams remain incremental.
 */
export function getStreamApiUrl(): string {
  if (typeof window !== 'undefined') {
    if (isAuth0Mode) {
      return `${window.location.origin}/api/backend`;
    }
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
