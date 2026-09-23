import { isApiError } from '@/lib/api/errors';

export type ExperienceErrorKind =
  | 'unauthenticated'
  | 'denied'
  | 'missing'
  | 'stale'
  | 'invalid'
  | 'rate_limited'
  | 'offline'
  | 'unavailable'
  | 'unexpected';

export interface ExperienceFailure {
  kind: ExperienceErrorKind;
  message: string;
  retryable: boolean;
  status?: number;
  traceId?: string;
  cause: unknown;
}

export type ExperienceResourceState<T> =
  | { kind: 'loading' }
  | { kind: 'ready'; data: T }
  | { kind: 'refreshing'; data: T }
  | { kind: 'empty'; data: T }
  | { kind: 'filtered_empty'; data: T }
  | { kind: 'partial'; data: T; failures: ExperienceFailure[] }
  | {
      kind:
        | 'unauthenticated'
        | 'denied'
        | 'missing'
        | 'stale'
        | 'invalid'
        | 'rate_limited'
        | 'offline'
        | 'unavailable'
        | 'failed';
      failure: ExperienceFailure;
    };

function failedResourceState<T>(
  failure: ExperienceFailure,
): ExperienceResourceState<T> {
  return {
    kind: failure.kind === 'unexpected' ? 'failed' : failure.kind,
    failure,
  };
}

function errorStatus(error: unknown): number | undefined {
  if (isApiError(error)) return error.status;
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    return typeof status === 'number' ? status : undefined;
  }
  return undefined;
}

export function classifyExperienceFailure(error: unknown): ExperienceFailure {
  const status = errorStatus(error);
  const name = error instanceof Error ? error.name : '';
  const message =
    error instanceof Error ? error.message : 'An unexpected error occurred.';

  let kind: ExperienceErrorKind = 'unexpected';
  if (status === 401 || name === 'AuthError') kind = 'unauthenticated';
  else if (status === 403) kind = 'denied';
  else if (status === 404 || name === 'NotFoundError') kind = 'missing';
  else if (status === 409 || name === 'ConflictError') kind = 'stale';
  else if (status === 422 || name === 'ValidationError') kind = 'invalid';
  else if (
    status === 429 ||
    name === 'RateLimitError' ||
    name === 'UploadByteBudgetError'
  ) {
    kind = 'rate_limited';
  } else if (name === 'NetworkError' || name === 'BackendOfflineError')
    kind = 'offline';
  else if (
    status === 502 ||
    status === 503 ||
    status === 504 ||
    name === 'ExternalServiceError' ||
    name === 'TimeoutError'
  ) {
    kind = 'unavailable';
  }

  return {
    kind,
    message,
    retryable: isApiError(error)
      ? error.isRetryable
      : kind === 'offline' || kind === 'unavailable' || kind === 'rate_limited',
    ...(status === undefined ? {} : { status }),
    ...(isApiError(error) && error.traceId ? { traceId: error.traceId } : {}),
    cause: error,
  };
}

export function resolveExperienceResource<T>({
  data,
  error,
  isLoading = false,
  isRefreshing = false,
  isEmpty = false,
  hasActiveFilters = false,
  partialErrors = [],
}: {
  data?: T;
  error?: unknown;
  isLoading?: boolean;
  isRefreshing?: boolean;
  isEmpty?: boolean;
  hasActiveFilters?: boolean;
  partialErrors?: unknown[];
}): ExperienceResourceState<T> {
  if (data === undefined && isLoading) return { kind: 'loading' };
  if (data === undefined && error !== undefined) {
    return failedResourceState(classifyExperienceFailure(error));
  }
  if (data === undefined) {
    return failedResourceState(
      classifyExperienceFailure(
        new Error('No application state was returned.'),
      ),
    );
  }
  const preservedFailures = [
    ...(error === undefined ? [] : [error]),
    ...partialErrors,
  ];
  if (preservedFailures.length > 0) {
    return {
      kind: 'partial',
      data,
      failures: preservedFailures.map(classifyExperienceFailure),
    };
  }
  if (isRefreshing) return { kind: 'refreshing', data };
  if (isEmpty) {
    return { kind: hasActiveFilters ? 'filtered_empty' : 'empty', data };
  }
  return { kind: 'ready', data };
}
