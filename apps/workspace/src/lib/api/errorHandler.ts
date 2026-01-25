/**
 * Cyrenza API Error Handler
 * 
 * Centralized error handling with toast notifications and custom callbacks.
 */

import { 
  isApiError, 
  isAuthError, 
  isValidationError, 
  isRateLimitError,
  type ApiError, 
  type AuthError, 
  type ValidationError,
  type RateLimitError
} from './errors';

// =============================================================================
// TYPES
// =============================================================================

type ErrorHandler = {
  onAuthError?: (error: AuthError) => void;
  onValidationError?: (error: ValidationError) => void;
  onRateLimitError?: (error: RateLimitError) => void;
  onApiError?: (error: ApiError) => void;
  onUnknownError?: (error: Error) => void;
  showToast?: boolean;
  toastFn?: (options: { type: 'error' | 'warning'; title: string; description?: string }) => void;
};

// =============================================================================
// DEFAULT TOAST (console fallback)
// =============================================================================

const defaultToast = (options: { type: 'error' | 'warning'; title: string; description?: string }) => {
  console.error(`[${options.type.toUpperCase()}] ${options.title}${options.description ? `: ${options.description}` : ''}`);
};

// =============================================================================
// DEFAULT HANDLERS
// =============================================================================

const defaultHandlers: ErrorHandler = {
  onAuthError: (error) => {
    if (error.code === 'AUTH_SESSION_EXPIRED') {
      // Let the interceptor handle the redirect
      console.warn('[Auth] Session expired, redirecting to login...');
    }
  },
  onValidationError: (error) => {
    console.error('[Validation Error]', error.fieldErrors);
  },
  onRateLimitError: (error) => {
    console.warn(`[Rate Limit] Retry after ${error.retryAfterSeconds} seconds`);
  },
  onApiError: (error) => {
    console.error('[API Error]', error.message, error.code);
  },
  onUnknownError: (error) => {
    console.error('[Unknown Error]', error);
  },
  showToast: true,
  toastFn: defaultToast,
};

// =============================================================================
// MAIN HANDLER
// =============================================================================

/**
 * Handle API errors with consistent behavior
 * 
 * @param error - The error to handle
 * @param handlers - Custom handlers to override defaults
 * 
 * @example
 * try {
 *   await authApi.login(credentials);
 * } catch (error) {
 *   handleApiError(error, {
 *     onValidationError: (err) => setFormErrors(err.fieldErrors),
 *     showToast: false,
 *   });
 * }
 */
export function handleApiError(
  error: unknown,
  handlers: ErrorHandler = {}
): void {
  const mergedHandlers = { ...defaultHandlers, ...handlers };
  const toast = mergedHandlers.toastFn || defaultToast;

  // Auth Error
  if (isAuthError(error)) {
    mergedHandlers.onAuthError?.(error);
    if (mergedHandlers.showToast) {
      toast({ 
        type: 'error', 
        title: 'Authentication Error', 
        description: error.message 
      });
    }
    return;
  }

  // Validation Error
  if (isValidationError(error)) {
    mergedHandlers.onValidationError?.(error);
    if (mergedHandlers.showToast) {
      const firstField = Object.keys(error.fieldErrors)[0];
      const firstError = error.fieldErrors[firstField]?.[0];
      toast({ 
        type: 'error', 
        title: 'Validation Error', 
        description: firstError || error.message 
      });
    }
    return;
  }

  // Rate Limit Error
  if (isRateLimitError(error)) {
    mergedHandlers.onRateLimitError?.(error);
    if (mergedHandlers.showToast) {
      toast({ 
        type: 'warning', 
        title: 'Rate Limit Exceeded', 
        description: `Please wait ${error.retryAfterSeconds} seconds before trying again.` 
      });
    }
    return;
  }

  // General API Error
  if (isApiError(error)) {
    mergedHandlers.onApiError?.(error);
    if (mergedHandlers.showToast) {
      toast({ 
        type: 'error', 
        title: 'Error', 
        description: error.message 
      });
    }
    return;
  }

  // Standard Error
  if (error instanceof Error) {
    mergedHandlers.onUnknownError?.(error);
    if (mergedHandlers.showToast) {
      toast({ 
        type: 'error', 
        title: 'Unexpected Error', 
        description: error.message 
      });
    }
    return;
  }

  // Unknown error type
  console.error('[handleApiError] Unknown error type:', error);
  if (mergedHandlers.showToast) {
    toast({ 
      type: 'error', 
      title: 'Something went wrong' 
    });
  }
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Set the global toast function (integrate with your toast library)
 * 
 * @example
 * import { toast } from 'sonner';
 * 
 * setToastFunction((options) => {
 *   if (options.type === 'error') {
 *     toast.error(options.title, { description: options.description });
 *   } else {
 *     toast.warning(options.title, { description: options.description });
 *   }
 * });
 */
export function setToastFunction(
  fn: (options: { type: 'error' | 'warning'; title: string; description?: string }) => void
): void {
  defaultHandlers.toastFn = fn;
}

/**
 * Get user-friendly error message from any error
 */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
}

/**
 * Check if error is a network/connectivity issue
 */
export function isNetworkRelatedError(error: unknown): boolean {
  if (isApiError(error)) {
    return error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT';
  }
  return false;
}

/**
 * Check if error indicates user should re-authenticate
 */
export function requiresReauth(error: unknown): boolean {
  if (isAuthError(error)) {
    return ['AUTH_SESSION_EXPIRED', 'AUTH_REFRESH_FAILED', 'AUTH_FORBIDDEN'].includes(error.code);
  }
  return false;
}
