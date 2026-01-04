/**
 * Cyrenza API Configuration
 * Minimal configuration for unified services architecture
 */

// Base API URL - automatically uses environment variable
// Production: https://api.cyrenza.com/v1
// Local: http://localhost:8000/v1
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'https://api.cyrenza.com/v1';

// API Version
export const API_VERSION = 'v1';

/**
 * Build full URL from endpoint
 */
export const buildUrl = (endpoint: string): string => {
  return `${API_BASE_URL}${endpoint}`;
};

/**
 * Unified service endpoint
 */
export const UNIFIED_SERVICE_ENDPOINT = '/service';
