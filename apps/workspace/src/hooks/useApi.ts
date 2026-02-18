/**
 * Cyrenza API Hooks
 * 
 * React hooks for making authenticated API calls.
 * Uses the browser client which routes through the backend proxy.
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { clientFetch } from '@/lib/api/browser-client';

interface UseApiOptions {
  /** Whether to fetch immediately on mount */
  immediate?: boolean;
}

interface UseApiReturn<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
  execute: () => Promise<T>;
  refetch: () => Promise<T>;
}

/**
 * Hook for GET requests
 * 
 * @example
 * ```tsx
 * const { data, isLoading, error } = useApi<User[]>('users');
 * ```
 */
export function useApi<T>(
  endpoint: string, 
  options: UseApiOptions = {}
): UseApiReturn<T> {
  const { immediate = true } = options;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(immediate);

  const execute = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await clientFetch<T>(endpoint);
      setData(result);
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    if (immediate) {
      execute().catch(() => {
        // Error already set in state
      });
    }
  }, [immediate, execute]);

  return { data, error, isLoading, execute, refetch: execute };
}

interface UseMutationReturn<TData, TVariables> {
  data: TData | null;
  error: Error | null;
  isLoading: boolean;
  mutate: (variables: TVariables) => Promise<TData>;
  reset: () => void;
}

/**
 * Hook for mutation requests (POST, PUT, PATCH, DELETE)
 * 
 * @example
 * ```tsx
 * const { mutate, isLoading } = useMutation<User, CreateUserInput>('users');
 * 
 * const handleCreate = async () => {
 *   await mutate({ name: 'John', email: 'john@example.com' });
 * };
 * ```
 */
export function useMutation<TData, TVariables = unknown>(
  endpoint: string,
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST'
): UseMutationReturn<TData, TVariables> {
  const [data, setData] = useState<TData | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const mutate = useCallback(
    async (variables: TVariables) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await clientFetch<TData>(endpoint, {
          method,
          body: JSON.stringify(variables),
        });
        setData(result);
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [endpoint, method]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { data, error, isLoading, mutate, reset };
}

interface UseLazyApiReturn<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
  fetch: (params?: Record<string, string>) => Promise<T>;
}

/**
 * Hook for lazy GET requests with dynamic parameters
 * 
 * @example
 * ```tsx
 * const { fetch, isLoading } = useLazyApi<User>('users');
 * 
 * const handleSearch = async (query: string) => {
 *   await fetch({ q: query });
 * };
 * ```
 */
export function useLazyApi<T>(baseEndpoint: string): UseLazyApiReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetch = useCallback(
    async (params?: Record<string, string>) => {
      setIsLoading(true);
      setError(null);
      try {
        const queryString = params 
          ? '?' + new URLSearchParams(params).toString() 
          : '';
        const result = await clientFetch<T>(`${baseEndpoint}${queryString}`);
        setData(result);
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [baseEndpoint]
  );

  return { data, error, isLoading, fetch };
}
