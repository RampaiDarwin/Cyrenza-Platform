/**
 * API Client
 * 
 * Core HTTP client for all backend communication
 * Implements the Cyrenza API contract with required headers
 */

import { API_BASE_URL } from '@/config/api-config';

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean>;
}

interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: object;
  };
  meta: {
    request_id: string;
    timestamp: string;
  };
}

class ApiError extends Error {
  code: string;
  details?: object;
  requestId?: string;

  constructor(code: string, message: string, details?: object, requestId?: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  /**
   * Get all required headers for API requests
   * Includes Authorization, X-Tenant-ID, and X-Workspace-ID
   */
  private getRequiredHeaders(): HeadersInit {
    const headers: Record<string, string> = {};
    
    // Authorization token
    const token = localStorage.getItem('cyrenza_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    // Tenant ID (organization context)
    const tenantId = localStorage.getItem('currentTenantId');
    if (tenantId) {
      headers['X-Tenant-ID'] = tenantId;
    }
    
    // Workspace ID (workspace context)
    const workspaceId = localStorage.getItem('currentWorkspaceId');
    if (workspaceId) {
      headers['X-Workspace-ID'] = workspaceId;
    }
    
    return headers;
  }

  private buildUrl(endpoint: string, params?: Record<string, string | number | boolean>): string {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }
    return url.toString();
  }

  /**
   * Parse error response according to API contract
   */
  private async handleErrorResponse(response: Response, endpoint: string): Promise<never> {
    let errorData: ApiErrorResponse | null = null;
    
    try {
      errorData = await response.json();
    } catch {
      // Response wasn't JSON
    }

    if (errorData?.error) {
      throw new ApiError(
        errorData.error.code,
        errorData.error.message,
        errorData.error.details,
        errorData.meta?.request_id
      );
    }

    throw new ApiError(
      `HTTP_${response.status}`,
      `${endpoint} failed: ${response.statusText}`
    );
  }

  async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    const url = this.buildUrl(endpoint, options?.params);
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...this.getRequiredHeaders(),
        ...options?.headers
      }
    });

    if (!response.ok) {
      await this.handleErrorResponse(response, endpoint);
    }

    return response.json();
  }

  async post<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    const response = await fetch(this.buildUrl(endpoint, options?.params), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.getRequiredHeaders(),
        ...options?.headers
      },
      body: data ? JSON.stringify(data) : undefined
    });

    if (!response.ok) {
      await this.handleErrorResponse(response, endpoint);
    }

    return response.json();
  }

  async put<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    const response = await fetch(this.buildUrl(endpoint, options?.params), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...this.getRequiredHeaders(),
        ...options?.headers
      },
      body: data ? JSON.stringify(data) : undefined
    });

    if (!response.ok) {
      await this.handleErrorResponse(response, endpoint);
    }

    return response.json();
  }

  async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    const response = await fetch(this.buildUrl(endpoint, options?.params), {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...this.getRequiredHeaders(),
        ...options?.headers
      }
    });

    if (!response.ok) {
      await this.handleErrorResponse(response, endpoint);
    }

    // Handle 204 No Content responses
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  async upload<T>(endpoint: string, formData: FormData, options?: RequestOptions): Promise<T> {
    const response = await fetch(this.buildUrl(endpoint, options?.params), {
      method: 'POST',
      headers: {
        ...this.getRequiredHeaders()
        // Don't set Content-Type for FormData - browser will set it with boundary
      },
      body: formData
    });

    if (!response.ok) {
      await this.handleErrorResponse(response, endpoint);
    }

    return response.json();
  }

  /**
   * Stream SSE response for chat endpoints
   * Parses SSE events according to the API contract
   */
  async stream(
    endpoint: string,
    data: unknown,
    callbacks: {
      onStart?: (data: { conversation_id: string }) => void;
      onToken?: (content: string) => void;
      onThinking?: (thought: string) => void;
      onToolCallStart?: (data: { tool: string; args: object }) => void;
      onToolCallEnd?: (data: { tool: string; result: object }) => void;
      onArtifactCreated?: (data: { artifact_id: string; title: string }) => void;
      onProvenance?: (data: { sources: object[] }) => void;
      onDone?: (data: { tokens_used: number }) => void;
      onError?: (error: Error) => void;
    }
  ): Promise<void> {
    try {
      const response = await fetch(this.buildUrl(endpoint), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          ...this.getRequiredHeaders()
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        await this.handleErrorResponse(response, endpoint);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('event:')) {
            // Event type is parsed from data payload's _event field
            continue;
          }
          
          if (line.startsWith('data:')) {
            const dataStr = line.slice(5).trim();
            if (!dataStr) continue;

            try {
              const eventData = JSON.parse(dataStr);
              const eventType = eventData._event || 'token';

              switch (eventType) {
                case 'start':
                  callbacks.onStart?.(eventData);
                  break;
                case 'token':
                  callbacks.onToken?.(eventData.content);
                  break;
                case 'thinking':
                  callbacks.onThinking?.(eventData.thought);
                  break;
                case 'tool_call_start':
                  callbacks.onToolCallStart?.(eventData);
                  break;
                case 'tool_call_end':
                  callbacks.onToolCallEnd?.(eventData);
                  break;
                case 'artifact_created':
                  callbacks.onArtifactCreated?.(eventData);
                  break;
                case 'provenance':
                  callbacks.onProvenance?.(eventData);
                  break;
                case 'done':
                  callbacks.onDone?.(eventData);
                  break;
                case 'error':
                  callbacks.onError?.(new Error(eventData.error));
                  break;
              }
            } catch {
              // If not valid JSON, treat as raw token
              callbacks.onToken?.(dataStr);
            }
          }
        }
      }
    } catch (error) {
      callbacks.onError?.(error instanceof Error ? error : new Error('Stream failed'));
    }
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
export { ApiError };
