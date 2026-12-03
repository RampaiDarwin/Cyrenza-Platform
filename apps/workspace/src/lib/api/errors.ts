/**
 * Cyrenza API Error Classes
 * 
 * Typed error classes for consistent error handling across the application.
 * Error codes follow the E-series format from API Guide (Feb 2026).
 * 
 * Error Code Categories:
 * - E1xxx: General errors
 * - E2xxx: Validation errors
 * - E3xxx: Authentication errors
 * - E4xxx: Authorization errors
 * - E5xxx: Resource errors
 * - E6xxx: Conflict errors
 * - E7xxx: External service errors
 * - E8xxx: Transient errors
 * - E9xxx: Fatal errors
 */

// =============================================================================
// ERROR CODES REFERENCE
// =============================================================================

/**
 * General error codes (E1xxx)
 */
export const GeneralErrorCodes = {
  E1000: 'INTERNAL_ERROR',
  E1001: 'SERVICE_UNAVAILABLE',
  E1002: 'DATABASE_ERROR',
  E1003: 'CACHE_ERROR',
} as const;

/**
 * Validation error codes (E2xxx)
 */
export const ValidationErrorCodes = {
  E2000: 'VALIDATION_ERROR',
  E2001: 'INVALID_INPUT',
  E2002: 'MISSING_FIELD',
  E2003: 'INVALID_FORMAT',
  E2004: 'VALUE_OUT_OF_RANGE',
  E2005: 'PAYLOAD_TOO_LARGE',
} as const;

/**
 * Authentication error codes (E3xxx)
 */
export const AuthenticationErrorCodes = {
  E3000: 'UNAUTHENTICATED',
  E3001: 'INVALID_CREDENTIALS',
  E3002: 'TOKEN_EXPIRED',
  E3003: 'TOKEN_INVALID',
  E3004: 'SESSION_EXPIRED',
  E3005: 'MFA_REQUIRED',
} as const;

/**
 * Authorization error codes (E4xxx)
 */
export const AuthorizationErrorCodes = {
  E4000: 'FORBIDDEN',
  E4001: 'PERMISSION_DENIED',
  E4002: 'POLICY_VIOLATION',
  E4003: 'WORKSPACE_ACCESS_DENIED',
  E4004: 'TENANT_MISMATCH',
  E4005: 'RATE_LIMITED',
} as const;

/**
 * Resource error codes (E5xxx)
 */
export const ResourceErrorCodes = {
  E5000: 'NOT_FOUND',
  E5001: 'TENANT_NOT_FOUND',
  E5002: 'USER_NOT_FOUND',
  E5003: 'WORKSPACE_NOT_FOUND',
  E5004: 'AGENT_NOT_FOUND',
  E5005: 'FILE_NOT_FOUND',
} as const;

/**
 * Conflict error codes (E6xxx)
 */
export const ConflictErrorCodes = {
  E6000: 'CONFLICT',
  E6001: 'DUPLICATE_RESOURCE',
  E6002: 'OPTIMISTIC_LOCK',
  E6003: 'STATE_CONFLICT',
  E6004: 'CONCURRENT_MODIFICATION',
} as const;

/**
 * External service error codes (E7xxx)
 */
export const ExternalServiceErrorCodes = {
  E7000: 'EXTERNAL_SERVICE_ERROR',
  E7001: 'CCF_ERROR',
  E7002: 'MCP_ERROR',
  E7003: 'RAG_ERROR',
  E7004: 'VECTOR_STORE_ERROR',
  E7005: 'MODEL_PROVIDER_ERROR',
  E7006: 'STORAGE_ERROR',
  E7007: 'CONNECTOR_ERROR',
} as const;

/**
 * Transient error codes (E8xxx) - safe to retry
 */
export const TransientErrorCodes = {
  E8000: 'TRANSIENT_ERROR',
  E8001: 'CIRCUIT_OPEN',
  E8002: 'UPSTREAM_TIMEOUT',
  E8003: 'QUEUE_FULL',
} as const;

/**
 * Fatal error codes (E9xxx) - do not retry
 */
export const FatalErrorCodes = {
  E9000: 'FATAL_ERROR',
  E9001: 'DATA_CORRUPTION',
  E9002: 'CONFIGURATION_ERROR',
  E9003: 'SECURITY_VIOLATION',
} as const;

/**
 * All error codes mapped
 */
export const ErrorCodes = {
  ...GeneralErrorCodes,
  ...ValidationErrorCodes,
  ...AuthenticationErrorCodes,
  ...AuthorizationErrorCodes,
  ...ResourceErrorCodes,
  ...ConflictErrorCodes,
  ...ExternalServiceErrorCodes,
  ...TransientErrorCodes,
  ...FatalErrorCodes,
} as const;

export type ErrorCode = keyof typeof ErrorCodes;
export type ErrorName = (typeof ErrorCodes)[ErrorCode];

/**
 * Status codes that are retryable
 */
export const RETRYABLE_STATUS_CODES = [408, 429, 500, 502, 503, 504];

/**
 * Error codes that are retryable
 */
export const RETRYABLE_ERROR_CODES = ['E8000', 'E8001', 'E8002', 'E8003', 'E7000'];

// =============================================================================
// API ERROR RESPONSE STRUCTURE
// =============================================================================

/**
 * API error detail (for field-level errors)
 */
export interface APIErrorDetail {
  field?: string;                  // Field that caused error
  message: string;                 // Specific error message
  code?: string;                   // Specific error code
  value?: unknown;                 // The invalid value
}

/**
 * Standard API error response
 */
export interface APIErrorResponse {
  error_code: string;              // e.g., "E4005"
  message: string;                 // Human-readable message
  details?: APIErrorDetail[];      // Multiple issues
  trace_id?: string;               // For debugging/support
  documentation_url?: string;      // Link to docs
  retry_after_seconds?: number;    // For rate limits
  timestamp?: string;              // ISO 8601
}

// =============================================================================
// ERROR CLASSES
// =============================================================================

/**
 * Base API Error class
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status?: number,
    public details?: Record<string, unknown> | APIErrorDetail[],
    public traceId?: string,
    public retryAfter?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /**
   * Get error category from code (first 2 chars)
   */
  get category(): string {
    return this.code.substring(0, 2);
  }

  /**
   * Check if error is retryable
   */
  get isRetryable(): boolean {
    return (
      RETRYABLE_ERROR_CODES.includes(this.code) ||
      (this.status !== undefined && RETRYABLE_STATUS_CODES.includes(this.status))
    );
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      status: this.status,
      details: this.details,
      traceId: this.traceId,
      retryAfter: this.retryAfter,
    };
  }

  /**
   * Create from API response
   */
  static fromResponse(response: APIErrorResponse, status?: number): ApiError {
    return new ApiError(
      response.message,
      response.error_code,
      status,
      response.details,
      response.trace_id,
      response.retry_after_seconds
    );
  }
}

/**
 * Authentication Error (401, 403)
 */
export class AuthError extends ApiError {
  constructor(message: string, code: string = 'E3000', status: 401 | 403 = 401) {
    super(message, code, status);
    this.name = 'AuthError';
  }
}

/**
 * Validation Error (422)
 */
export class ValidationError extends ApiError {
  constructor(
    message: string,
    public fieldErrors: Record<string, string[]>,
    /**
     * Raw `detail` body from the response. Preserved so callers can inspect
     * domain-specific 422 envelopes (e.g. the catalog-run shape
     * `{ error: "invalid_run_inputs", missing, type_errors, unknown_keys }`)
     * that don't conform to the FastAPI per-field array.
     */
    public rawDetail?: unknown,
  ) {
    super(message, 'E2000', 422, fieldErrors);
    this.name = 'ValidationError';
  }

  getFieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0];
  }
}

/**
 * Rate Limit Error (429)
 */
export class RateLimitError extends ApiError {
  constructor(message: string, public retryAfterSeconds: number) {
    super(message, 'E4005', 429, undefined, undefined, retryAfterSeconds);
    this.name = 'RateLimitError';
  }
}

/**
 * Upload Locked Error (423) — vault uploads while a GDPR purge is in flight.
 * v4 April 2026 Vault remediation tranche 1. Backend returns
 * `HTTP 423 Locked` + `Retry-After` on `/vault/upload` and `/vault/upload/bulk`.
 */
export class UploadLockedError extends ApiError {
  constructor(message: string, public retryAfterSeconds: number) {
    super(message, 'E4023', 423, undefined, undefined, retryAfterSeconds);
    this.name = 'UploadLockedError';
  }
}

/**
 * Structured detail emitted on the new byte-budget 429 (Vault Tranche 5).
 * Identifies whether the cap hit was on the user's personal budget or the
 * shared tenant budget.
 */
export interface ByteBudgetDetail {
  axis: 'user' | 'tenant';
  requested_bytes: number;
  used_bytes: number;
  cap_bytes: number;
  window_seconds: number;
}

/**
 * Upload Byte-Budget Error (429 with structured body) — v4 April 2026 Vault
 * remediation tranche 5. Separate from the classic `RateLimitError` because
 * the FE needs to render axis-aware copy ("you" vs "your team").
 *
 * Defaults: 1 GB/min/user, 5 GB/min/tenant.
 */
export class UploadByteBudgetError extends ApiError {
  constructor(
    message: string,
    public detail: ByteBudgetDetail,
    public retryAfterSeconds: number,
  ) {
    super(
      message,
      'E4029_BUDGET',
      429,
      detail as unknown as Record<string, unknown>,
      undefined,
      retryAfterSeconds,
    );
    this.name = 'UploadByteBudgetError';
  }
}

/**
 * Network Error (no response)
 */
export class NetworkError extends ApiError {
  constructor(message: string, code: string = 'E1001') {
    super(message, code, undefined);
    this.name = 'NetworkError';
  }
}

/**
 * Backend Offline Error — thrown in dev mode when the backend is unreachable.
 * Stores catch this and silently fall back to empty/default state.
 * The `silent` flag lets isSilentError() identify it so stores don't re-throw.
 */
export class BackendOfflineError extends NetworkError {
  public readonly silent = true;
  constructor() {
    super('Backend offline', 'BACKEND_OFFLINE');
    this.name = 'BackendOfflineError';
  }
}

/**
 * Timeout Error
 */
export class TimeoutError extends ApiError {
  constructor(message: string = 'Request timed out') {
    super(message, 'E8002', undefined);
    this.name = 'TimeoutError';
  }
}

/**
 * Not Found Error (404)
 */
export class NotFoundError extends ApiError {
  constructor(message: string, resourceType?: string) {
    const code = resourceType === 'workspace' ? 'E5003' :
                 resourceType === 'user' ? 'E5002' :
                 resourceType === 'file' ? 'E5005' :
                 resourceType === 'agent' ? 'E5004' : 'E5000';
    super(message, code, 404);
    this.name = 'NotFoundError';
  }
}

/**
 * Conflict Error (409)
 */
export class ConflictError extends ApiError {
  constructor(message: string, code: string = 'E6000') {
    super(message, code, 409);
    this.name = 'ConflictError';
  }
}

/**
 * External Service Error (502, 503)
 */
export class ExternalServiceError extends ApiError {
  constructor(message: string, code: string = 'E7000') {
    super(message, code, 502);
    this.name = 'ExternalServiceError';
  }
}

// =============================================================================
// TYPE GUARDS
// =============================================================================

/**
 * Type guard for API errors
 */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * Type guard for auth errors
 */
export function isAuthError(error: unknown): error is AuthError {
  return error instanceof AuthError;
}

/**
 * Type guard for validation errors
 */
export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

/**
 * Type guard for rate limit errors
 */
export function isRateLimitError(error: unknown): error is RateLimitError {
  return error instanceof RateLimitError;
}

/**
 * Type guard for network errors
 */
export function isNetworkError(error: unknown): error is NetworkError {
  return error instanceof NetworkError;
}

/**
 * Type guard for timeout errors
 */
export function isTimeoutError(error: unknown): error is TimeoutError {
  return error instanceof TimeoutError;
}

/**
 * Type guard for not found errors
 */
export function isNotFoundError(error: unknown): error is NotFoundError {
  return error instanceof NotFoundError;
}

/**
 * Type guard for conflict errors
 */
export function isConflictError(error: unknown): error is ConflictError {
  return error instanceof ConflictError;
}

/**
 * Type guard for external service errors
 */
export function isExternalServiceError(error: unknown): error is ExternalServiceError {
  return error instanceof ExternalServiceError;
}

// =============================================================================
// ERROR CATEGORY HELPERS
// =============================================================================

/**
 * Check if error code is in a specific category
 */
export function isErrorCategory(code: string, category: 'E1' | 'E2' | 'E3' | 'E4' | 'E5' | 'E6' | 'E7' | 'E8' | 'E9'): boolean {
  return code.startsWith(category);
}

/**
 * Check if error requires re-authentication
 */
export function requiresReauth(error: unknown): boolean {
  if (!isApiError(error)) return false;
  return ['E3000', 'E3002', 'E3003', 'E3004'].includes(error.code);
}

/**
 * Check if error is a validation error (E2xxx)
 */
export function isValidationCategory(error: unknown): boolean {
  if (!isApiError(error)) return false;
  return isErrorCategory(error.code, 'E2');
}

/**
 * Check if error is a transient/retryable error
 */
export function isTransientError(error: unknown): boolean {
  if (!isApiError(error)) return false;
  return error.isRetryable;
}

/**
 * Get user-friendly message for error code
 */
export function getErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    // General
    E1000: 'An unexpected error occurred. Please try again.',
    E1001: 'Service is temporarily unavailable. Please try again later.',
    E1002: 'Database error occurred. Please try again.',
    E1003: 'Cache error occurred. Please refresh and try again.',
    
    // Validation
    E2000: 'Please check your input and try again.',
    E2001: 'Invalid input provided.',
    E2002: 'Required field is missing.',
    E2003: 'Invalid format provided.',
    E2004: 'Value is out of allowed range.',
    E2005: 'Request is too large.',
    
    // Authentication
    E3000: 'Please log in to continue.',
    E3001: 'Invalid email or password.',
    E3002: 'Your session has expired. Please log in again.',
    E3003: 'Invalid authentication token.',
    E3004: 'Session expired. Please log in again.',
    E3005: 'Two-factor authentication is required.',
    
    // Authorization
    E4000: 'Access denied.',
    E4001: 'You do not have permission for this action.',
    E4002: 'This action violates organization policy.',
    E4003: 'You are not a member of this workspace.',
    E4004: 'Resource belongs to a different organization.',
    E4005: 'Too many requests. Please wait and try again.',
    
    // Resources
    E5000: 'The requested resource was not found.',
    E5001: 'Organization not found.',
    E5002: 'User not found.',
    E5003: 'Workspace not found.',
    E5004: 'Agent not found.',
    E5005: 'File not found.',
    
    // Conflicts
    E6000: 'Request conflicts with current state.',
    E6001: 'This resource already exists.',
    E6002: 'Resource was modified. Please refresh and try again.',
    E6003: 'Invalid state transition.',
    E6004: 'Resource was modified by another request.',
    
    // External services
    E7000: 'External service error. Please try again.',
    E7001: 'Context service error. Please try again.',
    E7002: 'Tool execution error. Please try again.',
    E7003: 'Search error. Please try again.',
    E7004: 'Vector database error. Please try again.',
    E7005: 'AI model error. Please try again.',
    E7006: 'Storage service error. Please try again.',
    E7007: 'Data connector error. Please try again.',
    
    // Transient
    E8000: 'Temporary error. Retrying...',
    E8001: 'Service is recovering. Please wait.',
    E8002: 'Request timed out. Retrying...',
    E8003: 'Server is busy. Please wait and try again.',
    
    // Fatal
    E9000: 'A critical error occurred. Please contact support.',
    E9001: 'Data integrity issue detected. Please contact support.',
    E9002: 'Configuration error. Please contact support.',
    E9003: 'Security violation detected.',
  };
  
  return messages[code] || 'An error occurred. Please try again.';
}

/**
 * Check if an error is a BackendOfflineError that should be silently swallowed.
 * Use in catch blocks to suppress console noise AND prevent re-throwing.
 */
export function isSilentError(error: unknown): boolean {
  return (
    error instanceof BackendOfflineError ||
    (typeof error === 'object' && error !== null && 'silent' in error && (error as Record<string, unknown>).silent === true)
  );
}
