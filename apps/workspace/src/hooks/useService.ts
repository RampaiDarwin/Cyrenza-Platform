/**
 * useService Hook - React hook for calling unified services
 * 
 * Provides loading/error states and easy service calling for React components
 * 
 * @example
 * function CanvasList({ projectId }: { projectId: string }) {
 *   const { data: canvases, loading, execute } = useService('projects', 'list_canvases')
 *   
 *   useEffect(() => {
 *     execute({ project_id: projectId })
 *   }, [projectId])
 *   
 *   if (loading) return <Spinner />
 *   if (!canvases) return null
 *   
 *   return (
 *     <div>
 *       {canvases.map(canvas => (
 *         <CanvasCard key={canvas.id} canvas={canvas} />
 *       ))}
 *     </div>
 *   )
 * }
 */

import { useState, useCallback } from 'react';
import { callService, type ServiceName, type ServiceRequest } from '@/services/unified-service';

interface UseServiceOptions {
  /**
   * Auto-execute on mount
   */
  autoExecute?: boolean;
  /**
   * Initial data
   */
  initialData?: any;
  /**
   * Callback on success
   */
  onSuccess?: (data: any) => void;
  /**
   * Callback on error
   */
  onError?: (error: Error) => void;
}

interface UseServiceResult<T = any> {
  /**
   * Response data
   */
  data: T | null;
  /**
   * Loading state
   */
  loading: boolean;
  /**
   * Error state
   */
  error: Error | null;
  /**
   * Execute the service call
   */
  execute: (requestData?: Record<string, any>, options?: ServiceRequest['options']) => Promise<T | null>;
  /**
   * Reset state
   */
  reset: () => void;
}

/**
 * Hook for calling unified services with loading/error states
 * 
 * @param service - Service name (workspace, home, projects, builder, wiki, insights, settings)
 * @param action - Action to perform (create, get, update, delete, list, etc.)
 * @param options - Hook options (autoExecute, initialData, callbacks)
 * @returns Service result with data, loading, error, execute, and reset
 */
export function useService<T = any>(
  service: ServiceName,
  action: string,
  options: UseServiceOptions = {}
): UseServiceResult<T> {
  const { initialData, onSuccess, onError } = options;
  
  const [data, setData] = useState<T | null>(initialData ?? null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  const execute = useCallback(async (
    requestData: Record<string, any> = {},
    requestOptions: ServiceRequest['options'] = {}
  ): Promise<T | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await callService<any, T>(service, {
        action,
        data: requestData,
        options: requestOptions
      });
      
      // Handle response format
      const responseData = result.success ? (result.data ?? null) : null;
      
      setData(responseData as T | null);
      
      if (onSuccess && responseData) {
        onSuccess(responseData);
      }
      
      return responseData as T | null;
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error(String(err));
      setError(errorObj);
      
      if (onError) {
        onError(errorObj);
      }
      
      return null;
    } finally {
      setLoading(false);
    }
  }, [service, action, onSuccess, onError]);
  
  const reset = useCallback(() => {
    setData(initialData ?? null);
    setLoading(false);
    setError(null);
  }, [initialData]);
  
  return { data, loading, error, execute, reset };
}

/**
 * Hook for list operations with pagination support
 */
export function useServiceList<T = any>(
  service: ServiceName,
  action: string = 'list',
  options: UseServiceOptions = {}
): UseServiceResult<T[]> & {
  page: number;
  hasMore: boolean;
  loadMore: () => Promise<void>;
} {
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [allData, setAllData] = useState<T[]>([]);
  
  const { loading, error, execute, reset } = useService<any>(service, action, options);
  
  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    
    const result = await execute({}, { page: page + 1, limit: 20 });
    
    if (result && result.data) {
      setAllData(prev => [...prev, ...result.data]);
      setPage(p => p + 1);
      setHasMore(result.metadata?.has_more ?? false);
    }
  }, [execute, loading, hasMore, page]);
  
  const resetList = useCallback(() => {
    reset();
    setPage(1);
    setHasMore(true);
    setAllData([]);
  }, [reset]);
  
  return {
    data: allData,
    loading,
    error,
    execute,
    reset: resetList,
    page,
    hasMore,
    loadMore
  };
}

/**
 * Hook for mutation operations (create, update, delete)
 */
export function useServiceMutation<T = any>(
  service: ServiceName,
  action: string,
  options: UseServiceOptions = {}
): UseServiceResult<T> & {
  mutate: (data: Record<string, any>) => Promise<T | null>;
  isSuccess: boolean;
} {
  const [isSuccess, setIsSuccess] = useState(false);
  
  const result = useService<T>(service, action, {
    ...options,
    onSuccess: (data) => {
      setIsSuccess(true);
      options.onSuccess?.(data);
    }
  });
  
  const mutate = useCallback(async (data: Record<string, any>) => {
    setIsSuccess(false);
    return result.execute(data);
  }, [result]);
  
  return {
    ...result,
    mutate,
    isSuccess
  };
}

export default useService;
