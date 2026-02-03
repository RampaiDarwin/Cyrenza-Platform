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
 * Get API URL
 */
export function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
}

/**
 * Get WebSocket URL
 */
export function getWsUrl(): string {
  if (process.env.NEXT_PUBLIC_WS_URL) {
    return process.env.NEXT_PUBLIC_WS_URL;
  }
  // Derive from API URL
  const apiUrl = getApiUrl();
  return apiUrl.replace('http', 'ws');
}

/**
 * Get environment variable by key (with NEXT_PUBLIC_ prefix)
 */
export function getEnvVar(key: string, defaultValue: string = ''): string {
  const envKey = `NEXT_PUBLIC_${key}`;
  return process.env[envKey] || defaultValue;
}
