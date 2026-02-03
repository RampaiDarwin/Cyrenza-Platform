(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/workspace/src/lib/api/errors.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza API Error Classes
 * 
 * Typed error classes for consistent error handling across the application.
 */ /**
 * Base API Error class
 */ __turbopack_context__.s([
    "ApiError",
    ()=>ApiError,
    "AuthError",
    ()=>AuthError,
    "NetworkError",
    ()=>NetworkError,
    "RateLimitError",
    ()=>RateLimitError,
    "TimeoutError",
    ()=>TimeoutError,
    "ValidationError",
    ()=>ValidationError,
    "isApiError",
    ()=>isApiError,
    "isAuthError",
    ()=>isAuthError,
    "isNetworkError",
    ()=>isNetworkError,
    "isRateLimitError",
    ()=>isRateLimitError,
    "isTimeoutError",
    ()=>isTimeoutError,
    "isValidationError",
    ()=>isValidationError
]);
class ApiError extends Error {
    code;
    status;
    details;
    constructor(message, code, status, details){
        super(message), this.code = code, this.status = status, this.details = details;
        this.name = 'ApiError';
    }
    toJSON() {
        return {
            name: this.name,
            message: this.message,
            code: this.code,
            status: this.status,
            details: this.details
        };
    }
}
class AuthError extends ApiError {
    constructor(message, code){
        super(message, code, 401);
        this.name = 'AuthError';
    }
}
class ValidationError extends ApiError {
    fieldErrors;
    constructor(message, fieldErrors){
        super(message, 'VALIDATION_ERROR', 422, fieldErrors), this.fieldErrors = fieldErrors;
        this.name = 'ValidationError';
    }
    getFieldError(field) {
        return this.fieldErrors[field]?.[0];
    }
}
class RateLimitError extends ApiError {
    retryAfterSeconds;
    constructor(message, retryAfterSeconds){
        super(message, 'RATE_LIMIT_EXCEEDED', 429), this.retryAfterSeconds = retryAfterSeconds;
        this.name = 'RateLimitError';
    }
}
class NetworkError extends ApiError {
    constructor(message, code){
        super(message, code, undefined);
        this.name = 'NetworkError';
    }
}
class TimeoutError extends ApiError {
    constructor(message = 'Request timed out'){
        super(message, 'TIMEOUT', undefined);
        this.name = 'TimeoutError';
    }
}
function isApiError(error) {
    return error instanceof ApiError;
}
function isAuthError(error) {
    return error instanceof AuthError;
}
function isValidationError(error) {
    return error instanceof ValidationError;
}
function isRateLimitError(error) {
    return error instanceof RateLimitError;
}
function isNetworkError(error) {
    return error instanceof NetworkError;
}
function isTimeoutError(error) {
    return error instanceof TimeoutError;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/interceptors.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza API Interceptors
 * 
 * Request/Response interceptors for authentication, error handling, and context injection.
 */ __turbopack_context__.s([
    "clearTokens",
    ()=>clearTokens,
    "getAccessToken",
    ()=>getAccessToken,
    "getTenantId",
    ()=>getTenantId,
    "getWorkspaceId",
    ()=>getWorkspaceId,
    "setAccessToken",
    ()=>setAccessToken,
    "setTenantId",
    ()=>setTenantId,
    "setWorkspaceId",
    ()=>setWorkspaceId,
    "setupInterceptors",
    ()=>setupInterceptors
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/errors.ts [app-client] (ecmascript)");
;
// =============================================================================
// SSR-SAFE STORAGE HELPERS
// =============================================================================
const isBrowser = ("TURBOPACK compile-time value", "object") !== 'undefined';
function safeGetItem(key) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return localStorage.getItem(key);
}
function safeSetItem(key, value) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    localStorage.setItem(key, value);
}
function safeRemoveItem(key) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    localStorage.removeItem(key);
}
// =============================================================================
// TOKEN MANAGEMENT
// =============================================================================
let accessToken = null;
let refreshPromise = null;
function setAccessToken(token) {
    accessToken = token;
    if (token) {
        safeSetItem('access_token', token);
    } else {
        safeRemoveItem('access_token');
    }
}
function getAccessToken() {
    if (!accessToken) {
        accessToken = safeGetItem('access_token');
    }
    return accessToken;
}
function clearTokens() {
    accessToken = null;
    safeRemoveItem('access_token');
    safeRemoveItem('refresh_token');
}
// =============================================================================
// CONTEXT HEADERS
// =============================================================================
let tenantId = null;
let workspaceId = null;
function setTenantId(id) {
    tenantId = id;
    if (id) {
        safeSetItem('tenant_id', id);
    } else {
        safeRemoveItem('tenant_id');
    }
}
function getTenantId() {
    if (!tenantId) {
        tenantId = safeGetItem('tenant_id');
    }
    return tenantId;
}
function setWorkspaceId(id) {
    workspaceId = id;
    if (id) {
        safeSetItem('workspace_id', id);
    } else {
        safeRemoveItem('workspace_id');
    }
}
function getWorkspaceId() {
    if (!workspaceId) {
        workspaceId = safeGetItem('workspace_id');
    }
    return workspaceId;
}
// =============================================================================
// REFRESH TOKEN LOGIC
// =============================================================================
async function refreshAccessToken() {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
        throw new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AuthError"]('No refresh token available', 'AUTH_NO_REFRESH_TOKEN');
    }
    const { getApiUrl } = await __turbopack_context__.A("[project]/apps/workspace/src/lib/env.ts [app-client] (ecmascript, async loader)");
    const baseUrl = getApiUrl();
    const response = await fetch(`${baseUrl}/v1/auth/refresh`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            refresh_token: refreshToken
        })
    });
    if (!response.ok) {
        clearTokens();
        throw new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AuthError"]('Token refresh failed', 'AUTH_REFRESH_FAILED');
    }
    const data = await response.json();
    setAccessToken(data.access_token);
    if (data.refresh_token) {
        localStorage.setItem('refresh_token', data.refresh_token);
    }
    return data.access_token;
}
function setupInterceptors(client) {
    // -------------------------------------------------------------------------
    // REQUEST INTERCEPTOR
    // -------------------------------------------------------------------------
    client.interceptors.request.use({
        "setupInterceptors.use": async (config)=>{
            // Skip auth for public endpoints
            if (config.headers?.['X-Skip-Auth']) {
                delete config.headers['X-Skip-Auth'];
                return config;
            }
            // Add access token
            const token = getAccessToken();
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            // Add tenant and workspace context
            const currentTenantId = getTenantId();
            const currentWorkspaceId = getWorkspaceId();
            if (currentTenantId) {
                config.headers['X-Tenant-ID'] = currentTenantId;
            }
            if (currentWorkspaceId) {
                config.headers['X-Workspace-ID'] = currentWorkspaceId;
            }
            // Add request ID for tracing
            config.headers['X-Request-ID'] = crypto.randomUUID();
            return config;
        }
    }["setupInterceptors.use"], {
        "setupInterceptors.use": (error)=>Promise.reject(error)
    }["setupInterceptors.use"]);
    // -------------------------------------------------------------------------
    // RESPONSE INTERCEPTOR
    // -------------------------------------------------------------------------
    client.interceptors.response.use({
        "setupInterceptors.use": (response)=>response
    }["setupInterceptors.use"], {
        "setupInterceptors.use": async (error)=>{
            const originalRequest = error.config;
            // Network error - backend not reachable
            if (!error.response) {
                const isBackendDown = error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED';
                const message = isBackendDown ? 'Unable to connect to server. Please check if the backend is running.' : error.message || 'Network error occurred';
                console.warn('[API] Network error:', message);
                throw new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NetworkError"](message, error.code || 'NETWORK_ERROR');
            }
            const status = error.response.status;
            const data = error.response.data;
            const errorData = data?.error;
            // Handle 401 - Token expired
            if (status === 401 && !originalRequest._retry) {
                originalRequest._retry = true;
                try {
                    // Prevent multiple refresh calls
                    if (!refreshPromise) {
                        refreshPromise = refreshAccessToken().finally({
                            "setupInterceptors.use": ()=>{
                                refreshPromise = null;
                            }
                        }["setupInterceptors.use"]);
                    }
                    const newToken = await refreshPromise;
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    return client(originalRequest);
                } catch  {
                    // Refresh failed - dispatch logout event
                    clearTokens();
                    window.dispatchEvent(new CustomEvent('auth:logout', {
                        detail: {
                            reason: 'token_expired'
                        }
                    }));
                    throw new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AuthError"]('Session expired', 'AUTH_SESSION_EXPIRED');
                }
            }
            // Handle 403 - Forbidden
            if (status === 403) {
                throw new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AuthError"](errorData?.message || 'Access forbidden', errorData?.code || 'AUTH_FORBIDDEN');
            }
            // Handle 404 - Not Found
            if (status === 404) {
                throw new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiError"](errorData?.message || 'Resource not found', errorData?.code || 'NOT_FOUND', 404);
            }
            // Handle 422 - Validation Error
            if (status === 422) {
                throw new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ValidationError"](errorData?.message || 'Validation error', errorData?.details || {});
            }
            // Handle 429 - Rate Limit
            if (status === 429) {
                const retryAfter = error.response.headers['retry-after'];
                throw new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RateLimitError"](errorData?.message || 'Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60);
            }
            // Handle 5xx - Server Error
            if (status >= 500) {
                throw new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiError"](errorData?.message || 'Server error occurred', errorData?.code || 'SERVER_ERROR', status);
            }
            // Default error
            throw new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiError"](errorData?.message || 'Request failed', errorData?.code || 'UNKNOWN_ERROR', status, errorData?.details);
        }
    }["setupInterceptors.use"]);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "apiClient",
    ()=>apiClient,
    "clearInflightRequests",
    ()=>clearInflightRequests,
    "default",
    ()=>__TURBOPACK__default__export__,
    "del",
    ()=>del,
    "download",
    ()=>download,
    "get",
    ()=>get,
    "getApiBaseUrl",
    ()=>getApiBaseUrl,
    "patch",
    ()=>patch,
    "post",
    ()=>post,
    "put",
    ()=>put,
    "upload",
    ()=>upload
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza API Client
 * 
 * Core HTTP client with request helpers, deduplication, and file handling.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$axios$40$1$2e$13$2e$2$2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/axios@1.13.2/node_modules/axios/lib/axios.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/interceptors.ts [app-client] (ecmascript)");
;
;
// =============================================================================
// CONFIGURATION
// =============================================================================
/**
 * Get API URL from environment
 */ const getApiUrl = ()=>{
    return ("TURBOPACK compile-time value", "http://localhost:8000") || 'http://localhost:8000';
};
const API_BASE_URL = getApiUrl();
const API_VERSION = '/v1';
const DEFAULT_TIMEOUT = 30000; // 30 seconds
// =============================================================================
// CREATE CLIENT
// =============================================================================
function createApiClient(config = {}) {
    const client = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$axios$40$1$2e$13$2e$2$2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].create({
        baseURL: `${config.baseURL || API_BASE_URL}${API_VERSION}`,
        timeout: config.timeout || DEFAULT_TIMEOUT,
        headers: {
            'Content-Type': 'application/json',
            ...config.headers
        },
        withCredentials: true
    });
    // Setup interceptors for auth, error handling, retry
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setupInterceptors"])(client);
    return client;
}
const apiClient = createApiClient();
// Track in-flight requests for deduplication
const inflightRequests = new Map();
async function get(url, params, options = {}) {
    const config = {
        ...options,
        params
    };
    // Add skip auth header if needed
    if (options.skipAuth) {
        config.headers = {
            ...config.headers,
            'X-Skip-Auth': 'true'
        };
    }
    // Deduplication
    if (options.dedupe !== false) {
        const key = options.dedupeKey || `GET:${url}:${JSON.stringify(params)}`;
        const existing = inflightRequests.get(key);
        if (existing) {
            return existing;
        }
        const promise = apiClient.get(url, config).then((res)=>{
            inflightRequests.delete(key);
            return res.data;
        }).catch((err)=>{
            inflightRequests.delete(key);
            throw err;
        });
        inflightRequests.set(key, promise);
        return promise;
    }
    const response = await apiClient.get(url, config);
    return response.data;
}
async function post(url, data, options = {}) {
    const config = {
        ...options
    };
    if (options.skipAuth) {
        config.headers = {
            ...config.headers,
            'X-Skip-Auth': 'true'
        };
    }
    const response = await apiClient.post(url, data, config);
    return response.data;
}
async function put(url, data, options = {}) {
    const config = {
        ...options
    };
    if (options.skipAuth) {
        config.headers = {
            ...config.headers,
            'X-Skip-Auth': 'true'
        };
    }
    const response = await apiClient.put(url, data, config);
    return response.data;
}
async function patch(url, data, options = {}) {
    const config = {
        ...options
    };
    if (options.skipAuth) {
        config.headers = {
            ...config.headers,
            'X-Skip-Auth': 'true'
        };
    }
    const response = await apiClient.patch(url, data, config);
    return response.data;
}
async function del(url, options = {}) {
    const config = {
        ...options
    };
    if (options.skipAuth) {
        config.headers = {
            ...config.headers,
            'X-Skip-Auth': 'true'
        };
    }
    const response = await apiClient.delete(url, config);
    return response.data;
}
async function upload(url, formData, onProgress, options = {}) {
    const response = await apiClient.post(url, formData, {
        ...options,
        headers: {
            ...options.headers,
            'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (event)=>{
            if (onProgress && event.total) {
                onProgress(Math.round(event.loaded * 100 / event.total));
            }
        }
    });
    return response.data;
}
async function download(url, options = {}) {
    const response = await apiClient.get(url, {
        ...options,
        responseType: 'blob'
    });
    return response.data;
}
function getApiBaseUrl() {
    return `${API_BASE_URL}${API_VERSION}`;
}
function clearInflightRequests() {
    inflightRequests.clear();
}
const __TURBOPACK__default__export__ = {
    get,
    post,
    put,
    patch,
    delete: del,
    upload,
    download,
    client: apiClient,
    getApiBaseUrl,
    clearInflightRequests
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/errorHandler.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getErrorMessage",
    ()=>getErrorMessage,
    "handleApiError",
    ()=>handleApiError,
    "isNetworkRelatedError",
    ()=>isNetworkRelatedError,
    "requiresReauth",
    ()=>requiresReauth,
    "setToastFunction",
    ()=>setToastFunction
]);
/**
 * Cyrenza API Error Handler
 * 
 * Centralized error handling with toast notifications and custom callbacks.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/errors.ts [app-client] (ecmascript)");
;
// =============================================================================
// DEFAULT TOAST (console fallback)
// =============================================================================
const defaultToast = (options)=>{
    console.error(`[${options.type.toUpperCase()}] ${options.title}${options.description ? `: ${options.description}` : ''}`);
};
// =============================================================================
// DEFAULT HANDLERS
// =============================================================================
const defaultHandlers = {
    onAuthError: (error)=>{
        if (error.code === 'AUTH_SESSION_EXPIRED') {
            // Let the interceptor handle the redirect
            console.warn('[Auth] Session expired, redirecting to login...');
        }
    },
    onValidationError: (error)=>{
        console.error('[Validation Error]', error.fieldErrors);
    },
    onRateLimitError: (error)=>{
        console.warn(`[Rate Limit] Retry after ${error.retryAfterSeconds} seconds`);
    },
    onApiError: (error)=>{
        console.error('[API Error]', error.message, error.code);
    },
    onUnknownError: (error)=>{
        console.error('[Unknown Error]', error);
    },
    showToast: true,
    toastFn: defaultToast
};
function handleApiError(error, handlers = {}) {
    const mergedHandlers = {
        ...defaultHandlers,
        ...handlers
    };
    const toast = mergedHandlers.toastFn || defaultToast;
    // Auth Error
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAuthError"])(error)) {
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
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isValidationError"])(error)) {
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
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isRateLimitError"])(error)) {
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
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isApiError"])(error)) {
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
function setToastFunction(fn) {
    defaultHandlers.toastFn = fn;
}
function getErrorMessage(error) {
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isApiError"])(error)) {
        return error.message;
    }
    if (error instanceof Error) {
        return error.message;
    }
    return 'An unexpected error occurred';
}
function isNetworkRelatedError(error) {
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isApiError"])(error)) {
        return error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT';
    }
    return false;
}
function requiresReauth(error) {
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAuthError"])(error)) {
        return [
            'AUTH_SESSION_EXPIRED',
            'AUTH_REFRESH_FAILED',
            'AUTH_FORBIDDEN'
        ].includes(error.code);
    }
    return false;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/auth.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "authApi",
    ()=>authApi
]);
/**
 * Cyrenza Auth API
 * 
 * Authentication endpoints: login, register, refresh, logout.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/interceptors.ts [app-client] (ecmascript)");
;
;
const authApi = {
    /**
   * Login with email and password
   */ async login (request) {
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/auth/login', request, {
            skipAuth: true
        });
        // Store tokens
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAccessToken"])(response.access_token);
        if (response.refresh_token) {
            localStorage.setItem('refresh_token', response.refresh_token);
        }
        // Set context from user
        if (response.user?.tenant_id) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setTenantId"])(response.user.tenant_id);
        }
        if (response.user?.workspaces?.[0]) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(response.user.workspaces[0]);
        }
        return response;
    },
    /**
   * Register new user
   */ async register (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/auth/register', request, {
            skipAuth: true
        });
    },
    /**
   * Refresh access token
   */ async refresh (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/auth/refresh', request, {
            skipAuth: true
        });
    },
    /**
   * Get current authenticated user
   */ async me () {
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/auth/me');
        return response.user;
    },
    /**
   * Logout current session
   */ async logout () {
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/auth/logout', {});
        } finally{
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clearTokens"])();
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setTenantId"])(null);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(null);
        }
    },
    /**
   * Request password reset
   */ async forgotPassword (email) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/auth/forgot-password', {
            email
        }, {
            skipAuth: true
        });
    },
    /**
   * Reset password with token
   */ async resetPassword (token, password) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/auth/reset-password', {
            token,
            password
        }, {
            skipAuth: true
        });
    },
    /**
   * Verify email with token
   */ async verifyEmail (token) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/auth/verify-email', {
            token
        }, {
            skipAuth: true
        });
    },
    /**
   * Resend verification email
   */ async resendVerification (email) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/auth/resend-verification', {
            email
        }, {
            skipAuth: true
        });
    },
    /**
   * Update current user profile
   */ async updateProfile (updates) {
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/auth/profile', updates);
        return response.user;
    },
    /**
   * Change password
   */ async changePassword (currentPassword, newPassword) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/auth/change-password', {
            current_password: currentPassword,
            new_password: newPassword
        });
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/chat.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "chatApi",
    ()=>chatApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza Chat API
 * 
 * Chat and conversation endpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const chatApi = {
    /**
   * Send a chat message (non-streaming)
   */ async sendMessage (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/chat', {
            ...request,
            stream: false
        });
    },
    /**
   * Get conversation by ID with messages
   */ async getConversation (conversationId, limit = 50) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/chat/${conversationId}`, {
            limit
        });
    },
    /**
   * List all conversations
   */ async listConversations (page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/chat/conversations', {
            page,
            page_size: pageSize
        });
    },
    /**
   * Create a new conversation
   * NOTE: Backend creates conversations implicitly when sending first message.
   * This method returns a temporary local conversation that will be replaced
   * when the first message is sent. Title will be auto-generated via SSE event.
   */ createConversation (title, agentId) {
        const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        return {
            id: tempId,
            title: title || '',
            agent_id: agentId,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            message_count: 0
        };
    },
    /**
   * Update conversation title (manual rename)
   * Endpoint: PATCH /v1/conversations/{conversation_id}
   * @returns {conversation_id, title, previous_title}
   */ async updateConversation (conversationId, title) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["patch"])(`/conversations/${conversationId}`, {
            title
        });
    },
    /**
   * Delete a conversation
   */ async deleteConversation (conversationId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/chat/${conversationId}`);
    },
    /**
   * Get messages for a conversation
   */ async getMessages (conversationId, page = 1, pageSize = 50) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/chat/${conversationId}/messages`, {
            page,
            page_size: pageSize
        });
    },
    /**
   * Regenerate the last assistant message
   */ async regenerateMessage (conversationId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/chat/${conversationId}/regenerate`, {});
    },
    /**
   * Get streaming URL for SSE chat completions
   * Endpoint: POST /v1/chat/completions (SSE)
   */ getStreamUrl () {
        const baseUrl = ("TURBOPACK compile-time value", "http://localhost:8000") || 'http://localhost:8000';
        return `${baseUrl}/v1/chat/completions`;
    },
    /**
   * Cancel an active stream
   * Endpoint: POST /v1/chat/completions/{stream_id}/cancel
   */ async cancelStream (streamId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/chat/completions/${streamId}/cancel`, {});
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/agents.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "agentsApi",
    ()=>agentsApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza Agents API
 * 
 * AI Agent discovery and execution endpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const agentsApi = {
    /**
   * List all available agents
   */ async list (industry, page = 1, pageSize = 50) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/agents', {
            industry,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get agent by ID
   */ async get (agentId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/agents/${agentId}`);
    },
    /**
   * List industries with agent counts
   * Note: Industries extracted from /agents/catalog response
   */ async listIndustries () {
        // Backend doesn't have /agents/industries - derive from catalog
        const catalog = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/agents/catalog');
        const industries = new Map();
        catalog.items.forEach((agent)=>{
            if (agent.industry) {
                industries.set(agent.industry, (industries.get(agent.industry) || 0) + 1);
            }
        });
        const industryItems = Array.from(industries.entries()).map(([name, count])=>({
                id: name.toLowerCase().replace(/\s+/g, '-'),
                name,
                description: `${name} AI Employees`,
                agent_count: count
            }));
        return {
            items: industryItems,
            total: industryItems.length,
            page: 1,
            page_size: industryItems.length,
            has_more: false
        };
    },
    /**
   * Get agents by industry
   */ async getByIndustry (industry) {
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/agents', {
            industry
        });
        return response.items;
    },
    /**
   * Search agents by query
   * Note: Uses catalog endpoint with search param - /agents/search doesn't exist
   */ async search (query, industry) {
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/agents/catalog', {
            search: query,
            industry
        });
        return response.items;
    },
    /**
   * Execute an agent (non-streaming)
   */ async execute (agentId, request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/agents/${agentId}/execute`, {
            ...request,
            stream: false
        });
    },
    /**
   * Get async job status
   * Backend uses /agents/async/{job_id} pattern
   */ async getExecution (jobId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/agents/async/${jobId}`);
    },
    /**
   * Cancel an async job
   * Backend uses DELETE /agents/async/{job_id}
   */ async cancelExecution (jobId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/agents/async/${jobId}`);
    },
    /**
   * Retry a failed async job
   */ async retryExecution (jobId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/agents/async/${jobId}/retry`, {});
    },
    /**
   * Get streaming URL for agent execution
   */ getStreamUrl (agentId) {
        const baseUrl = ("TURBOPACK compile-time value", "http://localhost:8000") || 'http://localhost:8000';
        return `${baseUrl}/v1/agents/${agentId}/execute`;
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/vault.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "vaultApi",
    ()=>vaultApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza Vault API
 * 
 * File storage, folders, and document review endpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const vaultApi = {
    // =========================================================================
    // FILES
    // =========================================================================
    /**
   * List files
   */ async listFiles (folderId, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/vault/files', {
            folder_id: folderId,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get file metadata
   */ async getFile (fileId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/vault/files/${fileId}`);
    },
    /**
   * Upload a file
   */ async uploadFile (file, folderId, metadata, onProgress) {
        const formData = new FormData();
        formData.append('file', file);
        if (folderId) formData.append('folder_id', folderId);
        if (metadata) formData.append('metadata', JSON.stringify(metadata));
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["upload"])('/vault/files', formData, onProgress);
    },
    /**
   * Upload multiple files
   */ async uploadFiles (files, folderId, onProgress) {
        const results = [];
        for(let i = 0; i < files.length; i++){
            const result = await this.uploadFile(files[i], folderId, undefined, (progress)=>onProgress?.(i, progress));
            results.push(result);
        }
        return results;
    },
    /**
   * Download a file
   */ async downloadFile (fileId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["download"])(`/vault/files/${fileId}/download`);
    },
    /**
   * Delete a file
   */ async deleteFile (fileId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/vault/files/${fileId}`);
    },
    /**
   * Move file to folder
   */ async moveFile (fileId, folderId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/vault/files/${fileId}/move`, {
            folder_id: folderId
        });
    },
    /**
   * Update file metadata
   */ async updateFile (fileId, updates) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/vault/files/${fileId}`, updates);
    },
    // =========================================================================
    // FOLDERS
    // =========================================================================
    /**
   * List folders
   */ async listFolders (parentId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/vault/folders', {
            parent_id: parentId
        });
    },
    /**
   * Get folder by ID
   */ async getFolder (folderId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/vault/folders/${folderId}`);
    },
    /**
   * Create a folder
   */ async createFolder (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/vault/folders', request);
    },
    /**
   * Rename a folder
   * Backend: PUT /v1/vault/folders/{folder_id}
   */ async renameFolder (folderId, name) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/vault/folders/${folderId}`, {
            name
        });
    },
    /**
   * Update folder
   * Backend: PUT /v1/vault/folders/{folder_id}
   */ async updateFolder (folderId, updates) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/vault/folders/${folderId}`, updates);
    },
    /**
   * Get folder contents (files and subfolders)
   * Backend: GET /v1/vault/folders/{folder_id}/contents
   */ async getFolderContents (folderId, page = 1, pageSize = 50) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/vault/folders/${folderId}/contents`, {
            page,
            page_size: pageSize
        });
    },
    /**
   * Move folder to parent
   */ async moveFolder (folderId, parentId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/vault/folders/${folderId}`, {
            parent_id: parentId
        });
    },
    /**
   * Delete a folder
   */ async deleteFolder (folderId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/vault/folders/${folderId}`);
    },
    // =========================================================================
    // REVIEWS
    // =========================================================================
    /**
   * Start a vault review (AI document analysis)
   */ async startReview (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/vault/review', request);
    },
    /**
   * Get review status and results
   */ async getReview (reviewId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/vault/review/${reviewId}`);
    },
    /**
   * List reviews
   */ async listReviews (page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/vault/reviews', {
            page,
            page_size: pageSize
        });
    },
    /**
   * Cancel a review
   */ async cancelReview (reviewId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/vault/review/${reviewId}`);
    },
    /**
   * Delete a review (alias for cancelReview)
   */ async deleteReview (reviewId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/vault/review/${reviewId}`);
    },
    /**
   * Get streaming URL for review progress
   */ getReviewStreamUrl (reviewId) {
        const baseUrl = ("TURBOPACK compile-time value", "http://localhost:8000") || 'http://localhost:8000';
        return `${baseUrl}/v1/vault/review/${reviewId}/stream`;
    },
    // =========================================================================
    // SEARCH
    // =========================================================================
    /**
   * Search vault files
   * POST /v1/vault/search
   */ async search (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/vault/search', request);
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/sources.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "sourcesApi",
    ()=>sourcesApi
]);
/**
 * Cyrenza Sources API
 * 
 * Data source management endpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const sourcesApi = {
    /**
   * List all sources
   */ async list (type, status, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/sources', {
            type,
            status,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get source by ID
   */ async get (sourceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/sources/${sourceId}`);
    },
    /**
   * Create a new source
   */ async create (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/sources', request);
    },
    /**
   * Update source
   */ async update (sourceId, updates) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/sources/${sourceId}`, updates);
    },
    /**
   * Delete source
   */ async delete (sourceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/sources/${sourceId}`);
    },
    /**
   * Sync source data
   */ async sync (sourceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/sources/${sourceId}/sync`, {});
    },
    /**
   * Test source connection
   */ async test (sourceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/sources/${sourceId}/test`, {});
    },
    /**
   * Get source schema/structure
   */ async getSchema (sourceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/sources/${sourceId}/schema`);
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/connections.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "connectionsApi",
    ()=>connectionsApi
]);
/**
 * Cyrenza Integrations API
 * 
 * Third-party integration management endpoints.
 * Backend: /v1/integrations/*
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const connectionsApi = {
    /**
   * List available integrations
   * Backend: GET /v1/integrations/available
   */ async listAvailable () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/integrations/available');
    },
    /**
   * List connected integrations
   * Backend: GET /v1/integrations/connected
   */ async listConnected () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/integrations/connected');
    },
    /**
   * Get integration info
   * Backend: GET /v1/integrations/{integration_type}
   */ async get (integrationType) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/integrations/${integrationType}`);
    },
    /**
   * Initiate OAuth connection
   * Backend: POST /v1/integrations/connect
   */ async connect (integrationType, options) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/integrations/connect', {
            integration_type: integrationType,
            ...options
        });
    },
    /**
   * OAuth callback handler
   * Backend: POST /v1/integrations/callback/{integration_type}
   */ async callback (integrationType, code, state) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/integrations/callback/${integrationType}`, {
            code,
            state
        });
    },
    /**
   * Disconnect integration
   * Backend: DELETE /v1/integrations/disconnect?integration_type=xxx
   */ async disconnect (integrationType) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/integrations/disconnect?integration_type=${encodeURIComponent(integrationType)}`);
    },
    /**
   * List integration tools
   * Backend: GET /v1/integrations/{integration_type}/tools
   */ async listTools (integrationType) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/integrations/${integrationType}/tools`);
    },
    /**
   * Execute integration tool
   * Backend: POST /v1/integrations/{integration_type}/execute
   */ async executeTool (integrationType, toolId, parameters) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/integrations/${integrationType}/execute`, {
            tool_id: toolId,
            parameters
        });
    },
    /**
   * Get integration status
   * Backend: GET /v1/integrations/{integration_type}/status
   */ async getStatus (integrationType) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/integrations/${integrationType}/status`);
    },
    // ==========================================================================
    // CONVENIENCE METHODS (use backend endpoints)
    // ==========================================================================
    /**
   * List all connections (alias for listConnected)
   */ async list () {
        return this.listConnected();
    },
    /**
   * List available providers (alias for listAvailable)
   */ async listProviders () {
        const response = await this.listAvailable();
        return {
            providers: response.items
        };
    },
    // ==========================================================================
    // BACKWARD COMPATIBILITY: Store expects old API methods
    // ==========================================================================
    /**
   * @deprecated Use connect() instead. Compatibility stub for getAuthUrl.
   */ async getAuthUrl (provider, redirectUri) {
        return this.connect(provider, {
            redirect_uri: redirectUri
        });
    },
    /**
   * @deprecated Use callback() instead. Compatibility stub for completeAuth.
   */ async completeAuth (provider, code, state) {
        return this.callback(provider, code, state);
    },
    /**
   * @deprecated Backend doesn't support settings update. Stub.
   */ async updateSettings (_connectionId, _settings) {
        console.warn('[ConnectionsAPI] updateSettings() not supported by backend');
        return Promise.resolve();
    },
    /**
   * @deprecated Backend doesn't have sync endpoint. Stub.
   */ async sync (connectionId) {
        console.warn('[ConnectionsAPI] sync() not supported - getting status instead');
        const integrationType = connectionId; // Assume connectionId is the integration type
        const status = await this.getStatus(integrationType);
        return {
            status: status.connected ? 'synced' : 'error',
            message: status.error || 'Sync not available'
        };
    },
    /**
   * @deprecated Backend doesn't have test endpoint. Uses status instead.
   */ async test (connectionId) {
        const integrationType = connectionId;
        const status = await this.getStatus(integrationType);
        return {
            success: status.connected,
            message: status.connected ? 'Connection active' : status.error || 'Not connected'
        };
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/knowledge.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "knowledgeApi",
    ()=>knowledgeApi
]);
/**
 * Cyrenza Knowledge API
 * 
 * Knowledge extraction and pattern discovery endpoints.
 * Backend: /v1/knowledge/*
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const knowledgeApi = {
    /**
   * List extracted patterns
   * Backend: GET /v1/knowledge/patterns
   */ async listPatterns (page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/knowledge/patterns', {
            page,
            page_size: pageSize
        });
    },
    /**
   * Get pattern details
   * Backend: GET /v1/knowledge/patterns/{id}
   */ async getPattern (patternId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/knowledge/patterns/${patternId}`);
    },
    /**
   * Trigger knowledge extraction
   * Backend: POST /v1/knowledge/extract
   */ async extract (options) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/knowledge/extract', options || {});
    },
    /**
   * Submit feedback on pattern
   * Backend: POST /v1/knowledge/patterns/{id}/feedback
   */ async submitFeedback (patternId, feedback) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/knowledge/patterns/${patternId}/feedback`, feedback);
    },
    /**
   * Get extraction statistics
   * Backend: GET /v1/knowledge/stats
   */ async getStats () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/knowledge/stats');
    },
    /**
   * Run ML-based discovery
   * Backend: POST /v1/knowledge/discover
   */ async discover (options) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/knowledge/discover', options || {});
    },
    /**
   * List extraction runs
   * Backend: GET /v1/knowledge/runs
   */ async listRuns (page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/knowledge/runs', {
            page,
            page_size: pageSize
        });
    },
    /**
   * Delete extraction run
   * Backend: DELETE /v1/knowledge/runs/{id}
   */ async deleteRun (runId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/knowledge/runs/${runId}`);
    },
    /**
   * Link pattern to encyclopedia
   * Backend: POST /v1/knowledge/patterns/{id}/encyclopedia
   */ async linkToEncyclopedia (patternId, options) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/knowledge/patterns/${patternId}/encyclopedia`, options || {});
    },
    /**
   * Health check
   * Backend: GET /v1/knowledge/health
   */ async health () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/knowledge/health');
    },
    // ==========================================================================
    // BACKWARD COMPATIBILITY: Store expects article-based API
    // These stubs allow the store to work until UI is updated
    // ==========================================================================
    /**
   * @deprecated Use listPatterns instead. Store compatibility stub.
   */ async list (_category, _status, page = 1, pageSize = 20) {
        // Map patterns as "articles" for backward compatibility
        return this.listPatterns(page, pageSize);
    },
    /**
   * @deprecated Use getPattern instead. Store compatibility stub.
   */ async get (id) {
        return this.getPattern(id);
    },
    /**
   * @deprecated Backend doesn't support article creation. Stub returns mock.
   */ async create (request) {
        console.warn('[KnowledgeAPI] create() not supported - use extract/discover for pattern creation');
        return Promise.resolve({
            id: 'temp-' + Date.now(),
            name: request.title,
            description: request.content,
            type: 'manual',
            confidence: 1.0,
            source_count: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            // Backward compatibility
            title: request.title,
            content: request.content,
            category: request.category || 'uncategorized',
            tags: request.tags || [],
            author_id: 'system',
            status: 'draft'
        });
    },
    /**
   * @deprecated Backend doesn't support article updates. Stub returns mock.
   */ async update (id, updates) {
        console.warn('[KnowledgeAPI] update() not supported - patterns are read-only');
        const pattern = await this.getPattern(id);
        return {
            ...pattern,
            name: updates.title || pattern.name,
            title: updates.title || pattern.title,
            content: updates.content || pattern.content,
            category: updates.category || pattern.category,
            tags: updates.tags || pattern.tags
        };
    },
    /**
   * @deprecated Use deleteRun instead. Stub for backward compatibility.
   */ async delete (id) {
        console.warn('[KnowledgeAPI] delete() called - attempting to delete pattern run');
        return this.deleteRun(id);
    },
    /**
   * @deprecated Backend doesn't have categories. Returns empty list.
   */ async listCategories () {
        // Derive from pattern types
        const stats = await this.getStats();
        const categories = Object.keys(stats.patterns_by_type || {});
        return {
            categories
        };
    },
    /**
   * @deprecated Use listPatterns with search. Stub for backward compatibility.
   */ async search (query, _category) {
        // Basic search - filter patterns by name/description
        const response = await this.listPatterns(1, 100);
        const lowerQuery = query.toLowerCase();
        return response.items.filter((p)=>p.name.toLowerCase().includes(lowerQuery) || p.description?.toLowerCase().includes(lowerQuery));
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/artifacts.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "artifactsApi",
    ()=>artifactsApi
]);
/**
 * Cyrenza Artifacts API
 * 
 * AI-generated artifact management endpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const artifactsApi = {
    /**
   * List artifacts
   */ async list (type, agentId, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/artifacts', {
            type,
            agent_id: agentId,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get artifact by ID
   */ async get (artifactId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/artifacts/${artifactId}`);
    },
    /**
   * Delete artifact
   */ async delete (artifactId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/artifacts/${artifactId}`);
    },
    /**
   * Download artifact as file
   */ async download (artifactId, format) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["download"])(`/artifacts/${artifactId}/download${format ? `?format=${format}` : ''}`);
    },
    /**
   * Export artifact to different format
   */ async export (artifactId, format) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["download"])(`/artifacts/${artifactId}/export?format=${format}`);
    },
    /**
   * Share artifact
   */ async share (artifactId, options) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/artifacts/${artifactId}/share`, options || {});
    },
    /**
   * Get artifacts from conversation
   */ async getByConversation (conversationId) {
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/artifacts', {
            conversation_id: conversationId
        });
        return response.items;
    },
    /**
   * Get artifacts by agent
   */ async getByAgent (agentId) {
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/artifacts', {
            agent_id: agentId
        });
        return response.items;
    },
    /**
   * Search artifacts
   */ async search (query, type) {
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/artifacts/search', {
            q: query,
            type
        });
        return response.items;
    },
    /**
   * Pin artifact for quick access
   * Backend: POST /v1/artifacts/{artifact_id}/pin
   */ async pin (artifactId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/artifacts/${artifactId}/pin`, {});
    },
    /**
   * Unpin artifact
   * Backend: DELETE /v1/artifacts/{artifact_id}/pin
   */ async unpin (artifactId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/artifacts/${artifactId}/pin`);
    },
    /**
   * Get pinned artifacts
   */ async getPinned () {
        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/artifacts/pinned');
        return response.items;
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/workspaces.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "workspacesApi",
    ()=>workspacesApi
]);
/**
 * Cyrenza Workspaces API
 * 
 * User API (/v1/workspaces) - For regular users managing their own workspaces.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/interceptors.ts [app-client] (ecmascript)");
;
;
const workspacesApi = {
    // ===========================================================================
    // WORKSPACE CRUD
    // ===========================================================================
    /**
   * List workspaces user can access
   * GET /workspaces
   */ async list (options) {
        const params = new URLSearchParams();
        if (options?.shared !== undefined) {
            params.append('shared', String(options.shared));
        }
        const queryString = params.toString();
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/workspaces${queryString ? `?${queryString}` : ''}`);
    },
    /**
   * Get workspace details
   * GET /workspaces/{id}
   */ async get (workspaceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/workspaces/${workspaceId}`);
    },
    /**
   * Create shared workspace
   * POST /workspaces
   */ async create (data) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/workspaces', data);
    },
    /**
   * Update workspace
   * PUT /workspaces/{id}
   */ async update (workspaceId, updates) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/workspaces/${workspaceId}`, updates);
    },
    /**
   * Delete workspace (owner only)
   * DELETE /workspaces/{id}
   */ async delete (workspaceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/workspaces/${workspaceId}`);
    },
    // ===========================================================================
    // WORKSPACE ACTIONS
    // ===========================================================================
    /**
   * Archive workspace (soft delete)
   * POST /workspaces/{id}/archive
   */ async archive (workspaceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workspaces/${workspaceId}/archive`, {});
    },
    /**
   * Leave workspace (non-owners)
   * POST /workspaces/{id}/leave
   */ async leave (workspaceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workspaces/${workspaceId}/leave`, {});
    },
    /**
   * Transfer ownership
   * POST /workspaces/{id}/transfer
   */ async transfer (workspaceId, data) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workspaces/${workspaceId}/transfer`, data);
    },
    /**
   * Duplicate workspace
   * POST /workspaces/{id}/duplicate
   */ async duplicate (workspaceId, data) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workspaces/${workspaceId}/duplicate`, data);
    },
    /**
   * Switch to workspace (sets context header)
   */ async switchTo (workspaceId) {
        const workspace = await this.get(workspaceId);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(workspaceId);
        return workspace;
    },
    // ===========================================================================
    // MEMBER MANAGEMENT
    // ===========================================================================
    /**
   * List members
   * GET /workspaces/{id}/members
   */ async listMembers (workspaceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/workspaces/${workspaceId}/members`);
    },
    /**
   * Add member
   * POST /workspaces/{id}/members
   */ async addMember (workspaceId, data) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workspaces/${workspaceId}/members`, data);
    },
    /**
   * Update member role
   * PATCH /workspaces/{id}/members/{user_id}
   */ async updateMemberRole (workspaceId, userId, data) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["patch"])(`/workspaces/${workspaceId}/members/${userId}`, data);
    },
    /**
   * Remove member
   * DELETE /workspaces/{id}/members/{user_id}
   */ async removeMember (workspaceId, userId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/workspaces/${workspaceId}/members/${userId}`);
    },
    // ===========================================================================
    // INVITES (Legacy - for backward compatibility)
    // ===========================================================================
    /**
   * Invite user to workspace (uses addMember)
   */ async invite (workspaceId, email, role = 'viewer') {
        return this.addMember(workspaceId, {
            email,
            role
        });
    },
    /**
   * List pending invites
   */ async listInvites (workspaceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/workspaces/${workspaceId}/invites`);
    },
    /**
   * Cancel invite
   */ async cancelInvite (workspaceId, inviteId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/workspaces/${workspaceId}/invites/${inviteId}`);
    },
    /**
   * Accept invite (for invited user)
   */ async acceptInvite (token) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/workspaces/accept-invite', {
            token
        });
    },
    // ===========================================================================
    // WORKSPACE TEMPLATES
    // ===========================================================================
    /**
   * List workspace templates
   * GET /workspaces/templates
   */ async listTemplates () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/workspaces/templates');
    },
    /**
   * List template categories
   * GET /workspaces/templates/categories
   */ async listTemplateCategories () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/workspaces/templates/categories');
    },
    /**
   * Get workspace template
   * GET /workspaces/templates/{template_id}
   */ async getTemplate (templateId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/workspaces/templates/${templateId}`);
    },
    /**
   * Create workspace from template
   * POST /workspaces/templates/create-workspace
   */ async createFromTemplate (templateId, name) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/workspaces/templates/create-workspace', {
            template_id: templateId,
            name
        });
    },
    // ===========================================================================
    // ALIAS METHODS (for consistent naming)
    // ===========================================================================
    /**
   * Alias for listMembers
   */ async getMembers (workspaceId) {
        return this.listMembers(workspaceId);
    },
    /**
   * Alias for transfer
   */ async transferOwnership (workspaceId, data) {
        return this.transfer(workspaceId, data);
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/workflows.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "workflowCheckpointsApi",
    ()=>workflowCheckpointsApi,
    "workflowRunsApi",
    ()=>workflowRunsApi,
    "workflowTemplatesApi",
    ()=>workflowTemplatesApi,
    "workflowsApi",
    ()=>workflowsApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza Prompt-Based Workflows API
 * 
 * API client for the conversational, human-supervised AI work execution system.
 * This is NOT a traditional visual workflow builder - it uses natural language
 * and AI-driven execution with human checkpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const workflowTemplatesApi = {
    /**
   * List workflow templates
   */ async list (industry, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/workflows/templates', {
            industry,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get template by ID
   */ async get (templateId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/workflows/templates/${templateId}`);
    },
    /**
   * Create a new workflow template
   */ async create (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/workflows/templates', request);
    },
    /**
   * Update a workflow template
   */ async update (templateId, request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/workflows/templates/${templateId}`, request);
    },
    /**
   * Delete a workflow template (soft delete)
   */ async delete (templateId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/workflows/templates/${templateId}`);
    },
    /**
   * Publish a draft template (make it active)
   */ async publish (templateId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workflows/templates/${templateId}/publish`, {});
    }
};
const workflowRunsApi = {
    /**
   * Start a new workflow run
   */ async start (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/workflows/runs', request);
    },
    /**
   * List workflow runs
   */ async list (templateId, status, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/workflows/runs', {
            template_id: templateId,
            status,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get a specific run
   */ async get (runId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/workflows/runs/${runId}`);
    },
    /**
   * Send a message in a run (conversational)
   */ async sendMessage (runId, request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workflows/runs/${runId}/messages`, request);
    },
    /**
   * Get messages for a run
   */ async getMessages (runId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/workflows/runs/${runId}/messages`);
    },
    /**
   * Pause an active run
   */ async pause (runId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workflows/runs/${runId}/pause`, {});
    },
    /**
   * Resume a paused run
   */ async resume (runId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workflows/runs/${runId}/resume`, {});
    },
    /**
   * Cancel an active run
   */ async cancel (runId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workflows/runs/${runId}/cancel`, {});
    },
    /**
   * Get artifacts for a run
   */ async getArtifacts (runId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/workflows/runs/${runId}/artifacts`);
    },
    /**
   * Get streaming URL for a run (SSE endpoint)
   */ getStreamUrl (runId) {
        const baseUrl = ("TURBOPACK compile-time value", "http://localhost:8000") || 'http://localhost:8000';
        return `${baseUrl}/v1/workflows/runs/${runId}/stream`;
    }
};
const workflowCheckpointsApi = {
    /**
   * Get checkpoints for a run
   */ async getForRun (runId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/workflows/runs/${runId}/checkpoints`);
    },
    /**
   * Respond to a checkpoint
   */ async respond (runId, checkpointId, request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/workflows/runs/${runId}/checkpoints/${checkpointId}/respond`, request);
    },
    /**
   * Get all pending checkpoints for the current user
   */ async getPending () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/workflows/checkpoints/pending');
    }
};
const workflowsApi = {
    // Map old methods to new template API
    async list (_status, page = 1, pageSize = 20) {
        const response = await workflowTemplatesApi.list(undefined, page, pageSize);
        return {
            items: response.items.map(mapTemplateToLegacyWorkflow),
            total: response.total,
            page: response.page,
            page_size: response.page_size
        };
    },
    async get (workflowId) {
        const template = await workflowTemplatesApi.get(workflowId);
        return mapTemplateToLegacyWorkflow(template);
    },
    async create (request) {
        const template = await workflowTemplatesApi.create({
            name: request.name,
            description: request.description,
            industry: 'business',
            instructions: request.description || '',
            reference_materials: [],
            data_sources: [],
            agents: [],
            expected_outputs: []
        });
        return mapTemplateToLegacyWorkflow(template);
    },
    async update (workflowId, request) {
        const template = await workflowTemplatesApi.update(workflowId, {
            name: request.name,
            description: request.description
        });
        return mapTemplateToLegacyWorkflow(template);
    },
    async delete (workflowId) {
        return workflowTemplatesApi.delete(workflowId);
    },
    async publish (workflowId) {
        const template = await workflowTemplatesApi.publish(workflowId);
        return mapTemplateToLegacyWorkflow(template);
    },
    async pause (workflowId) {
        // No direct equivalent - archive instead
        return this.get(workflowId);
    },
    async activate (workflowId) {
        return this.publish(workflowId);
    },
    async archive (workflowId) {
        return this.delete(workflowId);
    },
    async duplicate (workflowId, name) {
        const original = await workflowTemplatesApi.get(workflowId);
        return workflowTemplatesApi.create({
            name: name || `${original.name} (Copy)`,
            description: original.description,
            industry: original.industry,
            instructions: original.instructions,
            reference_materials: original.reference_materials,
            data_sources: original.data_sources,
            agents: original.agents,
            expected_outputs: original.expected_outputs
        });
    },
    async execute (workflowId, request) {
        const run = await workflowRunsApi.start({
            template_id: workflowId,
            initial_context: request?.inputs
        });
        return {
            instance: mapRunToLegacyInstance(run)
        };
    },
    async getInstance (instanceId) {
        const run = await workflowRunsApi.get(instanceId);
        return mapRunToLegacyInstance(run);
    },
    async listInstances (workflowId, status, page = 1, pageSize = 20) {
        const response = await workflowRunsApi.list(workflowId, status, page, pageSize);
        return {
            items: response.items.map(mapRunToLegacyInstance),
            total: response.total,
            page: response.page,
            page_size: response.page_size
        };
    },
    async cancelInstance (instanceId) {
        await workflowRunsApi.cancel(instanceId);
    },
    async retryStep (_instanceId, _stepId) {
        // No direct equivalent in new system
        throw new Error('retryStep is not supported in prompt-based workflows');
    },
    async skipStep (_instanceId, _stepId) {
        // No direct equivalent in new system
        throw new Error('skipStep is not supported in prompt-based workflows');
    },
    async listVersions (_workflowId) {
        // No versioning in new system yet
        return {
            items: []
        };
    },
    async getVersion (_workflowId, _version) {
        throw new Error('getVersion is not supported in prompt-based workflows');
    },
    async restoreVersion (_workflowId, _version) {
        throw new Error('restoreVersion is not supported in prompt-based workflows');
    },
    async listTemplates (category) {
        const industry = category;
        return workflowTemplatesApi.list(industry);
    },
    async getTemplate (templateId) {
        return workflowTemplatesApi.get(templateId);
    },
    async createFromTemplate (templateId, name) {
        const run = await workflowRunsApi.start({
            template_id: templateId,
            title: name
        });
        return run;
    },
    async validate (_request) {
        return {
            valid: true,
            errors: []
        };
    },
    getStreamUrl (instanceId) {
        return workflowRunsApi.getStreamUrl(instanceId);
    }
};
// =============================================================================
// HELPERS
// =============================================================================
function mapTemplateToLegacyWorkflow(template) {
    return {
        id: template.template_id,
        name: template.name,
        description: template.description,
        status: template.status === 'active' ? 'published' : template.status,
        version: 1,
        steps: [],
        trigger: undefined,
        created_at: template.created_at,
        updated_at: template.updated_at
    };
}
function mapRunToLegacyInstance(run) {
    return {
        id: run.run_id,
        workflow_id: run.template_id,
        workflow_version: 1,
        status: mapRunStatusToLegacy(run.status),
        started_at: run.started_at,
        completed_at: run.completed_at,
        step_results: {},
        error: run.error,
        current_step_id: undefined
    };
}
function mapRunStatusToLegacy(status) {
    switch(status){
        case 'draft':
        case 'initializing':
            return 'pending';
        case 'in_progress':
        case 'awaiting_input':
            return 'running';
        case 'paused':
            return 'running';
        case 'completed':
            return 'completed';
        case 'cancelled':
            return 'cancelled';
        case 'failed':
            return 'failed';
        default:
            return 'pending';
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/automations.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "automationsApi",
    ()=>automationsApi
]);
/**
 * Cyrenza Automations API
 * 
 * Automation rules and scheduled tasks endpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const automationsApi = {
    /**
   * List automations
   */ async list (status, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/automations', {
            status,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get automation by ID
   */ async get (automationId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/automations/${automationId}`);
    },
    /**
   * Create automation
   */ async create (data) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/automations', data);
    },
    /**
   * Update automation
   */ async update (automationId, updates) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/automations/${automationId}`, updates);
    },
    /**
   * Delete automation
   */ async delete (automationId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/automations/${automationId}`);
    },
    /**
   * Activate automation
   */ async activate (automationId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/automations/${automationId}/activate`, {});
    },
    /**
   * Pause automation
   */ async pause (automationId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/automations/${automationId}/pause`, {});
    },
    /**
   * Run automation manually
   */ async run (automationId, triggerData) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/automations/${automationId}/run`, {
            trigger_data: triggerData
        });
    },
    /**
   * List automation runs
   */ async listRuns (automationId, status, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/automations/${automationId}/runs`, {
            status,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get run details
   */ async getRun (automationId, runId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/automations/${automationId}/runs/${runId}`);
    },
    /**
   * Test automation (dry run)
   */ async test (automationId, testData) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/automations/${automationId}/test`, {
            test_data: testData
        });
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/triggers.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "triggersApi",
    ()=>triggersApi
]);
/**
 * Cyrenza Triggers API
 * 
 * Webhook and event trigger management endpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const triggersApi = {
    /**
   * List triggers
   */ async list (type, status, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/triggers', {
            type,
            status,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get trigger by ID
   */ async get (triggerId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/triggers/${triggerId}`);
    },
    /**
   * Create trigger
   */ async create (data) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/triggers', data);
    },
    /**
   * Update trigger
   */ async update (triggerId, updates) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/triggers/${triggerId}`, updates);
    },
    /**
   * Delete trigger
   */ async delete (triggerId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/triggers/${triggerId}`);
    },
    /**
   * Activate trigger
   */ async activate (triggerId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/triggers/${triggerId}/activate`, {});
    },
    /**
   * Deactivate trigger
   */ async deactivate (triggerId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/triggers/${triggerId}/deactivate`, {});
    },
    /**
   * Test trigger manually
   */ async test (triggerId, testPayload) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/triggers/${triggerId}/test`, {
            payload: testPayload
        });
    },
    /**
   * Regenerate webhook secret
   */ async regenerateSecret (triggerId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/triggers/${triggerId}/regenerate-secret`, {});
    },
    /**
   * List trigger executions
   */ async listExecutions (triggerId, status, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/triggers/${triggerId}/executions`, {
            status,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get execution details
   */ async getExecution (triggerId, executionId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/triggers/${triggerId}/executions/${executionId}`);
    },
    /**
   * Get available event types
   */ async listEventTypes () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/triggers/event-types');
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/billing.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "billingApi",
    ()=>billingApi
]);
/**
 * Cyrenza Billing API
 * 
 * Subscription, usage, and payment endpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const billingApi = {
    // =========================================================================
    // USAGE (ADMIN, OWNER)
    // =========================================================================
    /**
   * Get current billing period usage
   * @auth ADMIN, OWNER
   */ async getUsage () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/billing/usage');
    },
    /**
   * Get usage history
   * @auth ADMIN, OWNER
   * @param months Number of months of history (default 6)
   */ async getUsageHistory (months = 6) {
        const data = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/billing/usage/history', {
            months
        });
        return data.history;
    },
    // =========================================================================
    // SUBSCRIPTION
    // =========================================================================
    /**
   * Get current subscription details
   * @auth ADMIN, OWNER
   */ async getSubscription () {
        const data = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/billing/subscription');
        return data.subscription;
    },
    /**
   * Create new subscription
   * @auth OWNER only
   */ async createSubscription (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/billing/subscription', request);
    },
    /**
   * Upgrade to higher tier
   * @auth OWNER only
   */ async upgradeSubscription (planId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/billing/subscription/upgrade', {
            plan_id: planId
        });
    },
    /**
   * Cancel subscription
   * @auth OWNER only
   * @param immediate If true, cancel immediately; otherwise cancel at period end
   */ async cancelSubscription (immediate = false) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/billing/subscription/cancel', {
            immediate
        });
    },
    /**
   * Resume cancelled subscription (legacy support)
   */ async resumeSubscription () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/billing/resume', {});
    },
    // =========================================================================
    // INVOICES
    // =========================================================================
    /**
   * Preview upcoming invoice
   * @auth ADMIN, OWNER
   */ async getInvoicePreview () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/billing/invoice/preview');
    },
    /**
   * List invoices
   */ async listInvoices (page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/billing/invoices', {
            page,
            page_size: pageSize
        });
    },
    /**
   * Download invoice PDF
   */ async downloadInvoice (invoiceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["download"])(`/billing/invoices/${invoiceId}/download`);
    },
    // =========================================================================
    // PRICING (PUBLIC)
    // =========================================================================
    /**
   * Get all pricing tiers
   * @auth Public
   */ async getPricing () {
        const data = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/billing/pricing');
        return data.tiers;
    },
    /**
   * Get available plans (legacy)
   */ async getPlans () {
        const data = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/billing/plans');
        return data.plans;
    },
    // =========================================================================
    // PORTAL (OWNER only)
    // =========================================================================
    /**
   * Get Stripe/Paddle customer portal URL
   * @auth OWNER only
   */ async getPortalUrl (returnUrl) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/billing/portal', {
            return_url: returnUrl
        });
    },
    // =========================================================================
    // PAYMENT METHODS
    // =========================================================================
    /**
   * List payment methods
   */ async listPaymentMethods () {
        const data = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/billing/payment-methods');
        return data.payment_methods;
    },
    /**
   * Add payment method
   * Returns a Stripe setup intent client secret for frontend processing
   */ async addPaymentMethod () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/billing/payment-methods/setup', {});
    },
    /**
   * Confirm payment method after Stripe setup
   */ async confirmPaymentMethod (paymentMethodId, setDefault = true) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/billing/payment-methods/confirm', {
            payment_method_id: paymentMethodId,
            set_default: setDefault
        });
    },
    /**
   * Set default payment method
   */ async setDefaultPaymentMethod (paymentMethodId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/billing/payment-methods/${paymentMethodId}/default`, {});
    },
    /**
   * Remove payment method
   */ async removePaymentMethod (paymentMethodId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/billing/payment-methods/${paymentMethodId}`);
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/models.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "modelsApi",
    ()=>modelsApi
]);
/**
 * Cyrenza Models API
 * 
 * AI model configuration and management endpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const modelsApi = {
    /**
   * List available models
   * Backend: GET /v1/models/models
   */ async list (provider, type) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/models/models', {
            provider,
            type
        });
    },
    /**
   * Get model by ID
   * Backend: GET /v1/models/models/{model_id}
   */ async get (modelId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/models/models/${modelId}`);
    },
    /**
   * Get default model config for workspace
   */ async getConfig () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/models/config');
    },
    /**
   * Update default model config
   */ async updateConfig (config) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/models/config', config);
    },
    /**
   * Get model usage statistics
   * Backend: GET /v1/models/models/stats/summary
   */ async getUsage (period = 'month') {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/models/models/stats/summary', {
            period
        });
    },
    /**
   * Test model with a prompt
   * Backend: POST /v1/models/models/validate
   */ async test (modelId, prompt, config) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/models/models/validate', {
            model_id: modelId,
            prompt,
            ...config
        });
    },
    /**
   * List providers
   * Backend: GET /v1/models/models/providers
   */ async listProviders () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/models/models/providers');
    },
    /**
   * Get recommended model for use case
   * Backend: GET /v1/models/models/suggestions
   */ async recommend (useCase) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/models/models/suggestions', {
            use_case: useCase
        });
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/documents.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "documentsApi",
    ()=>documentsApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza Documents API
 * 
 * Document processing and extraction endpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const documentsApi = {
    /**
   * Upload document for processing
   */ async upload (file, options, onProgress) {
        const formData = new FormData();
        formData.append('file', file);
        if (options) {
            formData.append('options', JSON.stringify(options));
        }
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["upload"])('/documents', formData, onProgress);
    },
    /**
   * Get document by ID
   */ async get (documentId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/documents/${documentId}`);
    },
    /**
   * Get document processing status
   */ async getStatus (documentId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/documents/${documentId}/status`);
    },
    /**
   * Get extracted content
   */ async getExtraction (documentId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/documents/${documentId}/extraction`);
    },
    /**
   * Get document chunks
   */ async getChunks (documentId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/documents/${documentId}/chunks`);
    },
    /**
   * Search within document
   */ async search (documentId, query) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/documents/${documentId}/search`, {
            q: query
        });
    },
    /**
   * Ask question about document
   */ async ask (documentId, question) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/documents/${documentId}/ask`, {
            question
        });
    },
    /**
   * Summarize document
   */ async summarize (documentId, options) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/documents/${documentId}/summarize`, options || {});
    },
    /**
   * Extract specific entities
   */ async extractEntities (documentId, entityTypes) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/documents/${documentId}/extract-entities`, {
            entity_types: entityTypes
        });
    },
    /**
   * Compare two documents
   */ async compare (documentId1, documentId2) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/documents/compare', {
            document_id_1: documentId1,
            document_id_2: documentId2
        });
    },
    /**
   * Get processing stream URL
   */ getProcessingStreamUrl (documentId) {
        const baseUrl = ("TURBOPACK compile-time value", "http://localhost:8000") || 'http://localhost:8000';
        return `${baseUrl}/v1/documents/${documentId}/stream`;
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/governance.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "governanceApi",
    ()=>governanceApi
]);
/**
 * Cyrenza Governance API
 * 
 * Approvals, audit, compliance, policies, and risk management endpoints.
 * Backend: /v1/governance/*
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const governanceApi = {
    // ===========================================================================
    // APPROVALS
    // ===========================================================================
    /**
   * List approvals
   * GET /governance/approvals
   */ async listApprovals (status, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/governance/approvals', {
            status,
            page,
            page_size: pageSize
        });
    },
    /**
   * Create approval request
   * POST /governance/approvals
   */ async createApproval (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/governance/approvals', request);
    },
    /**
   * Approve an approval request
   * POST /governance/approvals/{approval_id}/approve
   */ async approve (approvalId, request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/governance/approvals/${approvalId}/approve`, request || {});
    },
    /**
   * Reject an approval request
   * POST /governance/approvals/{approval_id}/reject
   */ async reject (approvalId, request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/governance/approvals/${approvalId}/reject`, request || {});
    },
    // ===========================================================================
    // AUDIT
    // ===========================================================================
    /**
   * Get audit logs
   * GET /governance/audit/logs
   */ async getAuditLogs (filters) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/governance/audit/logs', filters);
    },
    /**
   * Generate audit report
   * POST /governance/audit/reports
   */ async generateAuditReport (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/governance/audit/reports', request);
    },
    // ===========================================================================
    // COMPLIANCE
    // ===========================================================================
    /**
   * List compliance frameworks
   * GET /governance/compliance
   */ async listFrameworks () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/governance/compliance');
    },
    /**
   * Get compliance framework
   * GET /governance/compliance/{framework}
   */ async getFramework (frameworkId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/governance/compliance/${frameworkId}`);
    },
    /**
   * Get framework controls
   * GET /governance/compliance/{framework}/controls
   */ async getFrameworkControls (frameworkId, status, page = 1, pageSize = 50) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/governance/compliance/${frameworkId}/controls`, {
            status,
            page,
            page_size: pageSize
        });
    },
    // ===========================================================================
    // POLICIES
    // ===========================================================================
    /**
   * List policies
   * GET /governance/policies
   */ async listPolicies (type, status, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/governance/policies', {
            type,
            status,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get policy
   * GET /governance/policies/{policy_id}
   */ async getPolicy (policyId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/governance/policies/${policyId}`);
    },
    /**
   * Create policy
   * POST /governance/policies
   */ async createPolicy (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/governance/policies', request);
    },
    // ===========================================================================
    // RISKS
    // ===========================================================================
    /**
   * List risks
   * GET /governance/risks
   */ async listRisks (category, status, page = 1, pageSize = 20) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/governance/risks', {
            category,
            status,
            page,
            page_size: pageSize
        });
    },
    /**
   * Get risk
   * GET /governance/risks/{risk_id}
   */ async getRisk (riskId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/governance/risks/${riskId}`);
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/admin.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "adminActivityApi",
    ()=>adminActivityApi,
    "adminAgentsApi",
    ()=>adminAgentsApi,
    "adminAnalyticsApi",
    ()=>adminAnalyticsApi,
    "adminBillingApi",
    ()=>adminBillingApi,
    "adminConnectionsApi",
    ()=>adminConnectionsApi,
    "adminExportsApi",
    ()=>adminExportsApi,
    "adminGroupsApi",
    ()=>adminGroupsApi,
    "adminModelsApi",
    ()=>adminModelsApi,
    "adminOrganizationApi",
    ()=>adminOrganizationApi,
    "adminPoliciesApi",
    ()=>adminPoliciesApi,
    "adminRolesApi",
    ()=>adminRolesApi,
    "adminSSOApi",
    ()=>adminSSOApi,
    "adminSharingApi",
    ()=>adminSharingApi,
    "adminUsersApi",
    ()=>adminUsersApi,
    "adminWorkspacesApi",
    ()=>adminWorkspacesApi,
    "default",
    ()=>__TURBOPACK__default__export__
]);
/**
 * Cyrenza Admin API
 * 
 * Admin API (/v1/admin) - For org admins managing ALL resources across the organization.
 * 
 * This module provides comprehensive organization management capabilities including:
 * - User & group management
 * - Workspace administration
 * - AI agent & model configuration
 * - Policies & governance
 * - Integrations & connections
 * - Analytics & activity logs
 * - SSO configuration
 * - Export settings
 * - Billing management
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
;
const adminWorkspacesApi = {
    // ===========================================================================
    // WORKSPACE CRUD
    // ===========================================================================
    /**
   * List ALL org workspaces
   * GET /admin/workspaces
   */ async list (options) {
        const params = new URLSearchParams();
        if (options?.shared !== undefined) {
            params.append('shared', String(options.shared));
        }
        const queryString = params.toString();
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/admin/workspaces${queryString ? `?${queryString}` : ''}`);
    },
    /**
   * Get workspace details
   * GET /admin/workspaces/{id}
   */ async get (workspaceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/admin/workspaces/${workspaceId}`);
    },
    /**
   * Create workspace (for any user)
   * POST /admin/workspaces
   */ async create (data) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/admin/workspaces', data);
    },
    /**
   * Update workspace
   * PATCH /admin/workspaces/{id}
   */ async update (workspaceId, updates) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["patch"])(`/admin/workspaces/${workspaceId}`, updates);
    },
    /**
   * Archive workspace (soft delete)
   * DELETE /admin/workspaces/{id}
   */ async archive (workspaceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/admin/workspaces/${workspaceId}`);
    },
    // ===========================================================================
    // MEMBER MANAGEMENT
    // ===========================================================================
    /**
   * List members
   * GET /admin/workspaces/{id}/members
   */ async listMembers (workspaceId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/admin/workspaces/${workspaceId}/members`);
    },
    /**
   * Add member
   * POST /admin/workspaces/{id}/members
   */ async addMember (workspaceId, data) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/admin/workspaces/${workspaceId}/members`, data);
    },
    /**
   * Update member role
   * PATCH /admin/workspaces/{id}/members/{user_id}
   */ async updateMemberRole (workspaceId, userId, data) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["patch"])(`/admin/workspaces/${workspaceId}/members/${userId}`, data);
    },
    /**
   * Remove member
   * DELETE /admin/workspaces/{id}/members/{user_id}
   */ async removeMember (workspaceId, userId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/admin/workspaces/${workspaceId}/members/${userId}`);
    }
};
const adminUsersApi = {
    /**
   * List all users in organization
   * GET /admin/users
   */ async list (page = 1, pageSize = 20, filters) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/users', {
            page,
            page_size: pageSize,
            ...filters
        });
    },
    /**
   * Get user details
   * GET /admin/users/{id}
   */ async get (userId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/admin/users/${userId}`);
    },
    /**
   * Invite a new user
   * POST /admin/users/invite
   */ async invite (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/admin/users/invite', request);
    },
    /**
   * Update user role
   * PATCH /admin/users/{user_id}/role
   */ async updateRole (userId, role) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["patch"])(`/admin/users/${userId}/role`, {
            role
        });
    },
    /**
   * Remove user from organization
   * DELETE /admin/users/{id}
   */ async remove (userId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/admin/users/${userId}`);
    }
};
const adminGroupsApi = {
    /**
   * List all groups
   * GET /admin/groups
   */ async list () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/groups');
    },
    /**
   * Get group details
   * GET /admin/groups/{group_id}
   */ async get (groupId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/admin/groups/${groupId}`);
    },
    /**
   * Create a group
   * POST /admin/groups
   */ async create (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/admin/groups', request);
    },
    /**
   * Update a group
   * PUT /admin/groups/{group_id}
   */ async update (groupId, request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/admin/groups/${groupId}`, request);
    },
    /**
   * Delete a group
   * DELETE /admin/groups/{group_id}
   */ async delete (groupId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/admin/groups/${groupId}`);
    },
    /**
   * Add member to group
   * POST /admin/groups/{group_id}/members/{user_id}
   */ async addMember (groupId, userId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/admin/groups/${groupId}/members/${userId}`, {});
    },
    /**
   * Remove member from group
   * DELETE /admin/groups/{group_id}/members/{user_id}
   */ async removeMember (groupId, userId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/admin/groups/${groupId}/members/${userId}`);
    }
};
const adminAgentsApi = {
    /**
   * List managed agents
   * GET /admin/agents
   */ async list (page = 1, pageSize = 50, filters) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/agents', {
            page,
            page_size: pageSize,
            ...filters
        });
    },
    /**
   * Get agent details
   * GET /admin/agents/{agent_id}
   */ async get (agentId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/admin/agents/${agentId}`);
    },
    /**
   * Toggle agent enabled/disabled
   * PUT /admin/agents/{agent_id}/toggle
   */ async toggle (agentId, enabled) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/admin/agents/${agentId}/toggle`, {
            enabled
        });
    }
};
const adminModelsApi = {
    /**
   * List managed models
   * GET /admin/models
   */ async list () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/models');
    },
    /**
   * Toggle model enabled/disabled
   * PUT /admin/models/{model_id}/toggle
   */ async toggle (modelId, enabled) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/admin/models/${modelId}/toggle`, {
            enabled
        });
    },
    /**
   * Set default model
   * PUT /admin/models/default
   */ async setDefault (modelId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])('/admin/models/default', {
            model_id: modelId
        });
    }
};
const adminPoliciesApi = {
    /**
   * List policies
   * GET /admin/policies
   */ async list (page = 1, pageSize = 20, filters) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/policies', {
            page,
            page_size: pageSize,
            ...filters
        });
    },
    /**
   * Get policy details
   * GET /admin/policies/{policy_id}
   */ async get (policyId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/admin/policies/${policyId}`);
    },
    /**
   * Create policy
   * POST /admin/policies
   */ async create (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/admin/policies', request);
    },
    /**
   * Update policy
   * PUT /admin/policies/{policy_id}
   */ async update (policyId, request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/admin/policies/${policyId}`, request);
    },
    /**
   * Delete policy
   * DELETE /admin/policies/{policy_id}
   */ async delete (policyId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/admin/policies/${policyId}`);
    },
    /**
   * Toggle policy active/inactive
   * PUT /admin/policies/{policy_id}/toggle
   */ async toggle (policyId, active) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/admin/policies/${policyId}/toggle`, {
            active
        });
    }
};
const adminRolesApi = {
    /**
   * List roles
   * GET /admin/roles
   */ async list () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/roles');
    },
    /**
   * Create role
   * POST /admin/roles
   */ async create (request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/admin/roles', request);
    },
    /**
   * Update role
   * PUT /admin/roles/{role_id}
   */ async update (roleId, request) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/admin/roles/${roleId}`, request);
    },
    /**
   * Delete role
   * DELETE /admin/roles/{role_id}
   */ async delete (roleId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/admin/roles/${roleId}`);
    }
};
const adminConnectionsApi = {
    /**
   * List all connections in org
   * GET /admin/connections
   */ async list () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/connections');
    },
    /**
   * Get connection details
   * GET /admin/connections/{connection_id}
   */ async get (connectionId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])(`/admin/connections/${connectionId}`);
    },
    /**
   * Delete connection
   * DELETE /admin/connections/{connection_id}
   */ async delete (connectionId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])(`/admin/connections/${connectionId}`);
    },
    /**
   * Trigger sync for connection
   * POST /admin/connections/{connection_id}/sync
   */ async sync (connectionId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])(`/admin/connections/${connectionId}/sync`, {});
    }
};
const adminSSOApi = {
    /**
   * Get SSO configuration
   * GET /admin/sso
   */ async get () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/sso');
    },
    /**
   * Update SSO configuration
   * PUT /admin/sso
   */ async update (config) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])('/admin/sso', config);
    },
    /**
   * Delete SSO configuration
   * DELETE /admin/sso
   */ async delete () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["del"])('/admin/sso');
    },
    /**
   * Test SSO configuration
   * POST /admin/sso/test
   */ async test () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["post"])('/admin/sso/test', {});
    }
};
const adminSharingApi = {
    /**
   * Get sharing settings
   * GET /admin/sharing
   */ async get () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/sharing');
    },
    /**
   * Update sharing settings
   * PUT /admin/sharing
   */ async update (settings) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])('/admin/sharing', settings);
    }
};
const adminExportsApi = {
    /**
   * Get export settings
   * GET /admin/exports
   */ async get () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/exports');
    },
    /**
   * Update export settings
   * PUT /admin/exports
   */ async update (settings) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])('/admin/exports', settings);
    },
    /**
   * Toggle export format
   * PUT /admin/exports/formats/{format_id}/toggle
   */ async toggleFormat (formatId, enabled) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])(`/admin/exports/formats/${formatId}/toggle`, {
            enabled
        });
    }
};
const adminActivityApi = {
    /**
   * Get activity logs
   * GET /admin/activity
   */ async list (page = 1, pageSize = 50, filters) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/activity', {
            page,
            page_size: pageSize,
            ...filters
        });
    }
};
const adminAnalyticsApi = {
    /**
   * Get analytics overview
   * GET /admin/analytics
   */ async getOverview (period) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/analytics', period);
    },
    /**
   * Get agent analytics
   * GET /admin/analytics/agents
   */ async getAgentAnalytics (period) {
        const data = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/analytics/agents', period);
        return data.agents;
    },
    /**
   * Get user analytics
   * GET /admin/analytics/users
   */ async getUserAnalytics (period) {
        const data = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/analytics/users', period);
        return data.users;
    }
};
const adminBillingApi = {
    /**
   * Get billing info
   * GET /admin/billing
   */ async get () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/billing');
    }
};
const adminOrganizationApi = {
    /**
   * Get organization settings
   * GET /admin/organization
   */ async get () {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["get"])('/admin/organization');
    },
    /**
   * Update organization settings
   * PUT /admin/organization
   */ async update (updates) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["put"])('/admin/organization', updates);
    }
};
const __TURBOPACK__default__export__ = {
    workspaces: adminWorkspacesApi,
    users: adminUsersApi,
    groups: adminGroupsApi,
    agents: adminAgentsApi,
    models: adminModelsApi,
    policies: adminPoliciesApi,
    roles: adminRolesApi,
    connections: adminConnectionsApi,
    sso: adminSSOApi,
    sharing: adminSharingApi,
    exports: adminExportsApi,
    activity: adminActivityApi,
    analytics: adminAnalyticsApi,
    billing: adminBillingApi,
    organization: adminOrganizationApi
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/devAuth.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "fetchDevToken",
    ()=>fetchDevToken,
    "isDevMode",
    ()=>isDevMode,
    "isDevTokenAvailable",
    ()=>isDevTokenAvailable
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza Dev Auth
 * 
 * Development-only authentication for testing without login flow.
 * Uses the backend /v1/auth/dev-token endpoint.
 */ // =============================================================================
// ENVIRONMENT CHECK
// =============================================================================
/**
 * Check if running in development mode
 */ const isDev = ("TURBOPACK compile-time value", "development") === 'development';
function isDevMode() {
    return isDev;
}
/**
 * Get API URL for both Next.js and Vite environments
 */ function getApiUrl() {
    return ("TURBOPACK compile-time value", "http://localhost:8000") || 'http://localhost:8000';
}
async function fetchDevToken() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const apiUrl = getApiUrl();
    try {
        const response = await fetch(`${apiUrl}/v1/auth/dev-token`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) {
            if (response.status === 404) {
                console.warn('[DevAuth] Dev token endpoint not available (backend may not be in dev mode)');
            } else {
                console.warn(`[DevAuth] Failed to fetch dev token: ${response.status}`);
            }
            return null;
        }
        const data = await response.json();
        console.log('🔧 [DevAuth] Dev token fetched successfully');
        return data;
    } catch (error) {
        console.warn('[DevAuth] Failed to fetch dev token:', error);
        return null;
    }
}
async function isDevTokenAvailable() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const apiUrl = getApiUrl();
    try {
        const response = await fetch(`${apiUrl}/v1/auth/dev-token`, {
            method: 'HEAD'
        });
        return response.ok;
    } catch  {
        return false;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza API Client
 * 
 * Unified export for all API modules.
 * 
 * @example
 * import { authApi, chatApi, vaultApi } from '@/lib/api';
 * 
 * await authApi.login({ email, password });
 * const conversations = await chatApi.listConversations();
 */ // =============================================================================
// Core Client
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/client.ts [app-client] (ecmascript)");
// =============================================================================
// Interceptors
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/interceptors.ts [app-client] (ecmascript)");
// =============================================================================
// Errors
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/errors.ts [app-client] (ecmascript)");
// =============================================================================
// Error Handler
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$errorHandler$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/errorHandler.ts [app-client] (ecmascript)");
// =============================================================================
// API Modules
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/auth.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/chat.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/agents.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/vault.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$sources$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/sources.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/connections.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/knowledge.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$artifacts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/artifacts.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/workspaces.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/workflows.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$automations$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/automations.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$triggers$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/triggers.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/billing.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$models$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/models.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$documents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/documents.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/governance.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/admin.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$devAuth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/devAuth.ts [app-client] (ecmascript)");
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/sse.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "streamAgentExecution",
    ()=>streamAgentExecution,
    "streamChat",
    ()=>streamChat,
    "streamChatMessage",
    ()=>streamChatMessage
]);
/**
 * Cyrenza SSE Client
 * 
 * Server-Sent Events client for streaming chat and agent responses.
 * Handles all 25 backend stream event types.
 * 
 * Endpoint: POST /v1/chat/completions (SSE)
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/interceptors.ts [app-client] (ecmascript)");
;
function streamChat(options) {
    const controller = new AbortController();
    const signal = options.signal || controller.signal;
    let state = 'connecting';
    const updateState = (newState)=>{
        state = newState;
        options.onStateChange?.(newState);
    };
    // Build headers
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
        ...options.headers
    };
    // Add auth headers
    const token = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAccessToken"])();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    const tenantId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getTenantId"])();
    if (tenantId) {
        headers['X-Tenant-ID'] = tenantId;
    }
    const workspaceId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getWorkspaceId"])();
    if (workspaceId) {
        headers['X-Workspace-ID'] = workspaceId;
    }
    headers['X-Request-ID'] = crypto.randomUUID();
    // Make the streaming request
    (async ()=>{
        try {
            const response = await fetch(options.url, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    ...options.body,
                    stream: true
                }),
                signal
            });
            if (!response.ok) {
                const errorData = await response.json().catch(()=>({}));
                updateState('error');
                options.onError?.({
                    code: errorData.error?.code || 'STREAM_ERROR',
                    message: errorData.error?.message || `HTTP ${response.status}`,
                    details: errorData.error?.details
                });
                return;
            }
            updateState('connected');
            const reader = response.body?.getReader();
            if (!reader) {
                updateState('error');
                options.onError?.({
                    code: 'NO_STREAM',
                    message: 'Response body is not readable'
                });
                return;
            }
            const decoder = new TextDecoder();
            let buffer = '';
            let currentEventType = '';
            while(true){
                const { done, value } = await reader.read();
                if (done) {
                    updateState('disconnected');
                    break;
                }
                buffer += decoder.decode(value, {
                    stream: true
                });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';
                for (const line of lines){
                    // Handle event type line
                    if (line.startsWith('event: ')) {
                        currentEventType = line.slice(7).trim();
                    } else if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            // Backend sends: event: token, data: {"content": "..."}
                            // Convert to our internal format
                            if (currentEventType) {
                                handleEventWithType(currentEventType, data, options);
                                currentEventType = ''; // Reset for next event
                            } else if (data.type) {
                                // Legacy format: data: {"type": "chunk", "data": {...}}
                                handleEvent(data, options);
                            }
                        } catch  {
                        // Skip malformed JSON
                        }
                    } else if (line === '') {
                        currentEventType = '';
                    }
                }
            }
        } catch (error) {
            if (signal.aborted) {
                updateState('disconnected');
                return;
            }
            updateState('error');
            options.onError?.({
                code: 'STREAM_ERROR',
                message: error instanceof Error ? error.message : 'Stream error occurred'
            });
        }
    })();
    return {
        abort: ()=>controller.abort(),
        get state () {
            return state;
        }
    };
}
/**
 * Handle backend SSE events (25 event types)
 * Maps backend event types to our callback handlers
 */ function handleEventWithType(eventType, data, options) {
    switch(eventType){
        // ==========================================================================
        // STREAM LIFECYCLE
        // ==========================================================================
        case 'stream_start':
        case 'start':
            options._conversationId = data.conversation_id;
            options._streamId = data.stream_id;
            options.onStreamStart?.({
                stream_id: data.stream_id,
                conversation_id: data.conversation_id,
                agent_id: data.agent_id
            });
            break;
        case 'stream_end':
        case 'done':
            {
                const doneEvent = {
                    message_id: data.message_id || '',
                    conversation_id: options._conversationId || data.conversation_id || '',
                    tokens_used: data.tokens_used,
                    full_content: data.full_content
                };
                options.onStreamEnd?.(doneEvent);
                options.onDone?.(doneEvent);
                break;
            }
        case 'stream_error':
        case 'error':
            options.onError?.({
                code: data.code || 'STREAM_ERROR',
                message: data.message || 'An error occurred',
                recoverable: data.recoverable,
                details: data.details
            });
            break;
        case 'heartbeat':
            options.onHeartbeat?.({
                sequence: data.sequence || 0
            });
            break;
        // ==========================================================================
        // CONTENT EVENTS
        // ==========================================================================
        case 'content_chunk':
        case 'token':
            options.onChunk?.({
                content: data.content,
                is_final: data.is_final
            });
            break;
        case 'content_complete':
            options.onContentComplete?.(data.content);
            break;
        // ==========================================================================
        // REASONING EVENTS (4)
        // ==========================================================================
        case 'thinking':
            options.onThinking?.({
                status: data.status || 'thinking',
                phase: data.phase,
                text: data.text || data.content,
                progress: data.progress
            });
            break;
        case 'reasoning_start':
            options.onReasoningStart?.({
                reasoning_type: data.reasoning_type,
                estimated_tokens: data.estimated_tokens
            });
            break;
        case 'reasoning_chunk':
            options.onReasoningChunk?.({
                content: data.content,
                index: data.index
            });
            break;
        case 'reasoning_complete':
            options.onReasoningComplete?.({
                full_text: data.full_text,
                chunk_count: data.chunk_count,
                token_count: data.token_count
            });
            break;
        case 'routing':
            options.onThinking?.({
                status: 'thinking',
                text: data.step || data.text || 'Routing...'
            });
            break;
        // ==========================================================================
        // EXECUTION EVENTS (4)
        // ==========================================================================
        case 'plan_update':
            options.onPlanUpdate?.({
                version: data.version || 1,
                steps: data.steps || [],
                current_step: data.current_step,
                status: data.status || 'executing'
            });
            break;
        case 'tool_call_start':
        case 'tool_start':
            options.onToolCallStart?.({
                tool_id: data.tool_id,
                tool_name: data.tool_name,
                args_preview: data.args_preview,
                context_message: data.context_message
            });
            // Legacy support
            options.onToolStart?.({
                tool_id: data.tool_id,
                tool_name: data.tool_name,
                status: 'start',
                input: data.input
            });
            break;
        case 'tool_result_chunk':
            options.onToolResultChunk?.({
                tool_id: data.tool_id,
                content: data.content,
                index: data.index
            });
            break;
        case 'tool_call_end':
        case 'tool_end':
            options.onToolCallEnd?.({
                tool_id: data.tool_id,
                tool_name: data.tool_name,
                success: data.success ?? !data.error,
                duration_ms: data.duration_ms,
                result_preview: data.result_preview,
                error: data.error
            });
            // Legacy support
            options.onToolEnd?.({
                tool_id: data.tool_id,
                tool_name: data.tool_name,
                status: 'end',
                output: data.output,
                error: data.error,
                duration_ms: data.duration_ms
            });
            break;
        case 'tool_call':
            {
                const toolData = {
                    tool_id: data.tool_id,
                    tool_name: data.tool_name,
                    status: data.status,
                    input: data.input,
                    output: data.output,
                    error: data.error,
                    duration_ms: data.duration_ms
                };
                options.onToolCall?.(toolData);
                if (toolData.status === 'start') {
                    options.onToolStart?.(toolData);
                } else {
                    options.onToolEnd?.(toolData);
                }
                break;
            }
        // ==========================================================================
        // SEARCH/RAG EVENTS (3)
        // ==========================================================================
        case 'search_start':
            options.onSearchStart?.({
                query: data.query,
                search_type: data.search_type,
                sources: data.sources,
                estimated_results: data.estimated_results
            });
            break;
        case 'search_result':
            options.onSearchResult?.({
                source_id: data.source_id,
                title: data.title,
                snippet: data.snippet,
                relevance_score: data.relevance_score,
                deep_link_uri: data.deep_link_uri,
                rank: data.rank,
                source_type: data.source_type,
                page: data.page,
                section: data.section
            });
            break;
        case 'search_complete':
            options.onSearchComplete?.({
                total_found: data.total_found,
                total_returned: data.total_returned,
                duration_ms: data.duration_ms,
                sources_searched: data.sources_searched,
                query_tokens: data.query_tokens
            });
            break;
        // ==========================================================================
        // SUMMARY EVENTS (3)
        // ==========================================================================
        case 'summary_start':
            options.onSummaryStart?.({
                document_ids: data.document_ids,
                document_title: data.document_title,
                summary_type: data.summary_type,
                target_length: data.target_length,
                estimated_tokens: data.estimated_tokens
            });
            break;
        case 'summary_chunk':
            options.onSummaryChunk?.({
                content: data.content,
                index: data.index,
                section_name: data.section_name
            });
            break;
        case 'summary_complete':
            options.onSummaryComplete?.({
                full_text: data.full_text,
                chunk_count: data.chunk_count,
                token_count: data.token_count,
                compression_ratio: data.compression_ratio,
                duration_ms: data.duration_ms
            });
            break;
        // ==========================================================================
        // PROVENANCE & CITATION EVENTS (3)
        // ==========================================================================
        case 'provenance':
            options.onProvenance?.({
                sources: data.sources
            });
            break;
        case 'citation_inline':
            options.onCitationInline?.({
                marker: data.marker,
                position: data.position,
                source: data.source
            });
            break;
        case 'citation_map':
            options.onCitationMap?.({
                citations: data.citations
            });
            break;
        case 'citation':
            options.onCitation?.({
                text: data.text,
                source_id: data.source_id,
                source_title: data.source_title,
                page: data.page
            });
            break;
        case 'source_added':
            options.onSourceAdded?.({
                source_id: data.source_id,
                source_title: data.source_title,
                source_type: data.source_type,
                url: data.url,
                snippet: data.snippet,
                relevance_score: data.relevance_score,
                page: data.page
            });
            break;
        // ==========================================================================
        // ARTIFACT EVENTS (5)
        // ==========================================================================
        case 'artifact_start':
        case 'chat:artifact_start':
            options.onArtifactStart?.({
                artifact_id: data.artifact_id,
                type: data.type,
                title: data.title,
                format: data.format,
                description: data.description,
                estimated_tokens: data.estimated_tokens
            });
            break;
        case 'artifact_chunk':
        case 'chat:artifact_token':
        case 'artifact_token':
            options.onArtifactChunk?.({
                artifact_id: data.artifact_id,
                content: data.content,
                index: data.index ?? 0,
                section_name: data.section_name
            });
            // Legacy support
            options.onArtifactToken?.(data.artifact_id, data.content);
            break;
        case 'artifact_progress':
            options.onArtifactProgress?.({
                artifact_id: data.artifact_id,
                percent: data.percent,
                current_step: data.current_step,
                steps_completed: data.steps_completed,
                total_steps: data.total_steps
            });
            break;
        case 'artifact_complete':
        case 'chat:artifact_done':
        case 'artifact_done':
            options.onArtifactComplete?.({
                artifact_id: data.artifact_id,
                type: data.type,
                title: data.title,
                format: data.format,
                download_url: data.download_url,
                preview_url: data.preview_url,
                thumbnail_url: data.thumbnail_url,
                file_size_bytes: data.file_size_bytes,
                page_count: data.page_count,
                duration_ms: data.duration_ms,
                sources: data.sources
            });
            // Legacy support
            options.onArtifactDone?.(data);
            break;
        case 'artifact_error':
            options.onArtifactError?.({
                artifact_id: data.artifact_id,
                code: data.code,
                message: data.message,
                recoverable: data.recoverable
            });
            break;
        case 'chat:artifact_section':
        case 'artifact_section':
            options.onArtifactSection?.(data);
            break;
        case 'artifact_created':
        case 'artifact':
            options.onArtifact?.({
                artifact_id: data.artifact_id,
                type: data.type,
                title: data.title,
                content: data.content,
                format: data.format
            });
            break;
        // ==========================================================================
        // SYSTEM EVENTS (3)
        // ==========================================================================
        case 'context_used':
            options.onContextUsed?.({
                context_version_id: data.context_version_id,
                total_tokens: data.total_tokens,
                element_count: data.element_count,
                memory_included: data.memory_included,
                workspace_context_used: data.workspace_context_used,
                conversation_turns: data.conversation_turns
            });
            break;
        case 'rate_limit_warning':
            options.onRateLimitWarning?.({
                limit_type: data.limit_type,
                current_usage: data.current_usage,
                max_limit: data.max_limit,
                reset_at: data.reset_at,
                message: data.message
            });
            break;
        case 'conversation_title':
            options.onConversationTitle?.({
                conversation_id: data.conversation_id,
                title: data.title
            });
            break;
        // ==========================================================================
        // LEGACY EVENTS
        // ==========================================================================
        case 'agent_routing':
            options.onAgentRouting?.({
                status: 'routing',
                candidates: data.candidates,
                strategy: data.strategy
            });
            break;
        case 'agent_selected':
            options.onAgentSelected?.({
                agent_id: data.agent_id,
                agent_name: data.agent_name,
                agent_type: data.agent_type || data.industry || 'general',
                confidence: data.confidence || 1.0,
                reason: data.reason
            });
            break;
        case 'component':
            options.onComponent?.(data);
            break;
    }
}
/**
 * Handle individual SSE events (legacy format: {"type": "...", "data": {...}})
 * Routes to the new handleEventWithType for consistency
 */ function handleEvent(event, options) {
    // Route to the unified handler
    handleEventWithType(event.type, event.data, options);
}
async function streamChatMessage(url, message, conversationId, onText = ()=>{}, signal) {
    return new Promise((resolve, reject)=>{
        let fullText = '';
        const connection = streamChat({
            url,
            body: {
                message,
                conversation_id: conversationId
            },
            onChunk: ({ content, is_final })=>{
                fullText += content;
                onText(fullText, is_final || false);
            },
            onError: (error)=>{
                reject(new Error(error.message));
            },
            onDone: (done)=>{
                resolve(done);
            },
            signal
        });
        // Handle abort
        signal?.addEventListener('abort', ()=>{
            connection.abort();
            resolve(null);
        });
    });
}
async function streamAgentExecution(url, prompt, options = {}) {
    return new Promise((resolve, reject)=>{
        let fullText = '';
        const connection = streamChat({
            url,
            body: {
                prompt,
                context: options.context,
                attachments: options.attachments
            },
            onChunk: ({ content })=>{
                fullText += content;
                options.onText?.(fullText);
            },
            onThinking: options.onThinking,
            onToolStart: options.onTool,
            onToolEnd: options.onTool,
            onArtifact: options.onArtifact,
            onError: (error)=>{
                reject(new Error(error.message));
            },
            onDone: (done)=>{
                resolve(done);
            },
            signal: options.signal
        });
        options.signal?.addEventListener('abort', ()=>{
            connection.abort();
            resolve(null);
        });
    });
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/websocket.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "WebSocketClient",
    ()=>WebSocketClient,
    "disconnectWebSocket",
    ()=>disconnectWebSocket,
    "getWebSocketClient",
    ()=>getWebSocketClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza WebSocket Client
 * 
 * Real-time WebSocket client for notifications, presence, and live updates.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/interceptors.ts [app-client] (ecmascript)");
;
class WebSocketClient {
    socket = null;
    options;
    state = 'disconnected';
    reconnectAttempts = 0;
    reconnectTimer = null;
    heartbeatTimer = null;
    eventHandlers = new Map();
    stateChangeHandlers = new Set();
    constructor(options = {}){
        const wsUrl = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_WS_URL;
        const apiUrl = ("TURBOPACK compile-time value", "http://localhost:8000");
        const baseUrl = wsUrl || apiUrl?.replace('http', 'ws') || 'ws://localhost:8000';
        this.options = {
            url: options.url || `${baseUrl}/v1/ws/collaboration`,
            autoConnect: options.autoConnect ?? true,
            reconnect: options.reconnect ?? true,
            reconnectInterval: options.reconnectInterval ?? 3000,
            maxReconnectAttempts: options.maxReconnectAttempts ?? 5,
            heartbeatInterval: options.heartbeatInterval ?? 30000
        };
        if (this.options.autoConnect) {
            this.connect();
        }
    }
    // ===========================================================================
    // CONNECTION
    // ===========================================================================
    connect() {
        if (this.socket?.readyState === WebSocket.OPEN) {
            return;
        }
        this.updateState('connecting');
        // Build URL with auth params
        const url = new URL(this.options.url);
        const token = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAccessToken"])();
        if (token) {
            url.searchParams.set('token', token);
        }
        const tenantId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getTenantId"])();
        if (tenantId) {
            url.searchParams.set('tenant_id', tenantId);
        }
        const workspaceId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getWorkspaceId"])();
        if (workspaceId) {
            url.searchParams.set('workspace_id', workspaceId);
        }
        try {
            this.socket = new WebSocket(url.toString());
            this.setupSocketHandlers();
        } catch (error) {
            this.updateState('error');
            this.scheduleReconnect();
        }
    }
    disconnect() {
        this.options.reconnect = false;
        this.cleanup();
        this.socket?.close();
        this.socket = null;
        this.updateState('disconnected');
    }
    setupSocketHandlers() {
        if (!this.socket) return;
        this.socket.onopen = ()=>{
            this.reconnectAttempts = 0;
            this.updateState('connected');
            this.startHeartbeat();
            this.emit('connected', {});
        };
        this.socket.onclose = ()=>{
            this.cleanup();
            this.updateState('disconnected');
            this.emit('disconnected', {});
            this.scheduleReconnect();
        };
        this.socket.onerror = ()=>{
            this.updateState('error');
        };
        this.socket.onmessage = (event)=>{
            try {
                const message = JSON.parse(event.data);
                this.handleMessage(message);
            } catch  {
                console.error('[WebSocket] Failed to parse message');
            }
        };
    }
    handleMessage(message) {
        if (message.type === 'pong') {
            return; // Heartbeat response
        }
        this.emit(message.type, message.payload);
    }
    scheduleReconnect() {
        if (!this.options.reconnect) return;
        if (this.reconnectAttempts >= this.options.maxReconnectAttempts) {
            console.error('[WebSocket] Max reconnect attempts reached');
            return;
        }
        this.reconnectAttempts++;
        this.updateState('reconnecting');
        const delay = this.options.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);
        this.reconnectTimer = setTimeout(()=>{
            this.connect();
        }, delay);
    }
    startHeartbeat() {
        this.heartbeatTimer = setInterval(()=>{
            this.send('ping', {});
        }, this.options.heartbeatInterval);
    }
    cleanup() {
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        if (this.heartbeatTimer) {
            clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
    }
    updateState(newState) {
        this.state = newState;
        this.stateChangeHandlers.forEach((handler)=>handler(newState));
    }
    // ===========================================================================
    // MESSAGING
    // ===========================================================================
    send(type, payload) {
        if (this.socket?.readyState !== WebSocket.OPEN) {
            console.warn('[WebSocket] Cannot send - not connected');
            return;
        }
        const message = {
            type,
            payload,
            timestamp: Date.now(),
            id: crypto.randomUUID()
        };
        this.socket.send(JSON.stringify(message));
    }
    // ===========================================================================
    // EVENT HANDLING
    // ===========================================================================
    on(event, handler) {
        if (!this.eventHandlers.has(event)) {
            this.eventHandlers.set(event, new Set());
        }
        this.eventHandlers.get(event).add(handler);
        return ()=>this.off(event, handler);
    }
    off(event, handler) {
        this.eventHandlers.get(event)?.delete(handler);
    }
    emit(event, payload) {
        this.eventHandlers.get(event)?.forEach((handler)=>{
            try {
                handler(payload);
            } catch (error) {
                console.error(`[WebSocket] Error in ${event} handler:`, error);
            }
        });
    }
    onStateChange(handler) {
        this.stateChangeHandlers.add(handler);
        return ()=>this.stateChangeHandlers.delete(handler);
    }
    // ===========================================================================
    // TYPED SUBSCRIPTIONS
    // ===========================================================================
    onNotification(handler) {
        return this.on('notification', handler);
    }
    onWorkflowUpdate(handler) {
        return this.on('workflow_update', handler);
    }
    onTaskUpdate(handler) {
        return this.on('task_update', handler);
    }
    onPresence(handler) {
        return this.on('presence', handler);
    }
    // ===========================================================================
    // PRESENCE
    // ===========================================================================
    updatePresence(status, currentPage) {
        this.send('presence', {
            status,
            current_page: currentPage
        });
    }
    // ===========================================================================
    // GETTERS
    // ===========================================================================
    getState() {
        return this.state;
    }
    isConnected() {
        return this.state === 'connected';
    }
}
// =============================================================================
// SINGLETON INSTANCE
// =============================================================================
let wsClient = null;
function getWebSocketClient(options) {
    if (!wsClient) {
        wsClient = new WebSocketClient(options);
    }
    return wsClient;
}
function disconnectWebSocket() {
    wsClient?.disconnect();
    wsClient = null;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/handlers/agentHandler.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AgentStreamHandler",
    ()=>AgentStreamHandler,
    "executeAgentStream",
    ()=>executeAgentStream
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza Agent Stream Handler
 *
 * Handles SSE streaming for agent execution with tool calls and artifacts.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/agents/agentsStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$sse$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/sse.ts [app-client] (ecmascript)");
;
;
;
class AgentStreamHandler {
    connection = null;
    callbacks;
    executionId = '';
    content = '';
    artifacts = [];
    sources = [];
    startTime = 0;
    model = '';
    constructor(callbacks = {}){
        this.callbacks = callbacks;
    }
    /**
   * Start agent execution stream
   */ start(request) {
        this.reset();
        this.startTime = Date.now();
        const baseUrl = ("TURBOPACK compile-time value", "http://localhost:8000") || 'https://api.cyrenza.com';
        const url = `${baseUrl}/v1/agents/${request.agentId}/execute/stream`;
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgentsStore"].setState({
            isExecuting: true
        });
        this.connection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$sse$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["streamChat"])({
            url,
            body: {
                input: request.input,
                context: request.context,
                conversation_id: request.conversationId,
                workspace_id: request.workspaceId,
                tools: request.tools,
                stream: true
            },
            onChunk: (chunk)=>{
                this.content += chunk.content;
                this.callbacks.onToken?.(chunk.content, this.content);
            },
            onThinking: (thinking)=>{
                if (thinking.text) {
                    this.callbacks.onThinking?.(thinking.text);
                }
            },
            onToolStart: (tool)=>{
                this.callbacks.onToolCall?.(tool.tool_name, 'start', tool.input);
            },
            onToolEnd: (tool)=>{
                this.callbacks.onToolCall?.(tool.tool_name, 'end', tool.output);
            },
            onArtifact: (artifact)=>{
                const art = {
                    id: artifact.artifact_id,
                    type: artifact.type,
                    title: artifact.title
                };
                this.artifacts.push(art);
                this.callbacks.onArtifact?.(art);
            },
            onCitation: (citation)=>{
                this.sources.push({
                    source_id: citation.source_id,
                    title: citation.source_title,
                    snippet: citation.text
                });
            },
            onDone: (done)=>{
                const durationMs = Date.now() - this.startTime;
                const result = {
                    executionId: this.executionId,
                    output: this.content,
                    artifacts: this.artifacts,
                    sources: this.sources,
                    metadata: {
                        durationMs,
                        tokensUsed: done.tokens_used || 0,
                        model: this.model || 'unknown'
                    }
                };
                this.callbacks.onDone?.(result);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgentsStore"].setState({
                    isExecuting: false
                });
                // Emit artifact event
                if (this.artifacts.length > 0) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('artifact:created', {
                        artifactId: this.artifacts[0].id,
                        type: this.artifacts[0].type
                    });
                }
            },
            onError: (error)=>{
                const err = new Error(error.message);
                this.callbacks.onError?.(err);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgentsStore"].setState({
                    isExecuting: false,
                    error: error.message
                });
            },
            onStateChange: (state)=>{
                if (state === 'connected') {
                    this.executionId = `exec-${Date.now()}`;
                    this.callbacks.onStart?.(this.executionId);
                }
            }
        });
    }
    /**
   * Cancel execution
   */ cancel() {
        if (this.connection) {
            this.connection.abort();
            this.connection = null;
        }
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgentsStore"].setState({
            isExecuting: false
        });
    }
    /**
   * Clean up
   */ destroy() {
        this.cancel();
    }
    // ===========================================================================
    // PRIVATE METHODS
    // ===========================================================================
    reset() {
        this.executionId = '';
        this.content = '';
        this.artifacts = [];
        this.sources = [];
        this.startTime = 0;
        this.model = '';
    }
}
function executeAgentStream(request, callbacks) {
    const handler = new AgentStreamHandler(callbacks);
    handler.start(request);
    return handler;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/handlers/workflowHandler.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "WorkflowStreamHandler",
    ()=>WorkflowStreamHandler,
    "subscribeToWorkflow",
    ()=>subscribeToWorkflow
]);
/**
 * Cyrenza Workflow Stream Handler
 *
 * Handles WebSocket streaming for workflow instance progress.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workflows$2f$workflowsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/workflows/workflowsStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$websocket$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/websocket.ts [app-client] (ecmascript)");
;
;
;
class WorkflowStreamHandler {
    wsClient;
    instanceId;
    workflowId;
    callbacks;
    unsubscribe = null;
    constructor(instanceId, workflowId, callbacks = {}){
        this.instanceId = instanceId;
        this.workflowId = workflowId;
        this.callbacks = callbacks;
        this.wsClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$websocket$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getWebSocketClient"])();
    }
    /**
   * Get workflow ID (used in event handlers)
   */ getWorkflowId() {
        return this.workflowId;
    }
    /**
   * Start subscribing to workflow updates
   */ subscribe() {
        // Ensure connected
        const wsState = this.wsClient.getState?.();
        if (!wsState || wsState !== 'connected') {
            this.wsClient.connect();
        }
        // Subscribe to workflow channel
        this.unsubscribe = this.wsClient.on('workflow_update', (payload)=>{
            if (payload.instance_id === this.instanceId) {
                this.handleEvent(payload);
            }
        });
    }
    /**
   * Stop subscribing
   */ unsubscribeFromWorkflow() {
        if (this.unsubscribe) {
            this.unsubscribe();
            this.unsubscribe = null;
        }
    }
    /**
   * Clean up
   */ destroy() {
        this.unsubscribeFromWorkflow();
    }
    // ===========================================================================
    // PRIVATE METHODS
    // ===========================================================================
    handleEvent(event) {
        switch(event.type){
            case 'started':
                this.handleStarted(event);
                break;
            case 'step_started':
                this.handleStepStarted(event);
                break;
            case 'step_completed':
                this.handleStepCompleted(event);
                break;
            case 'step_failed':
                this.handleStepFailed(event);
                break;
            case 'completed':
                this.handleCompleted(event);
                break;
            case 'failed':
                this.handleFailed(event);
                break;
        }
    }
    handleStarted(event) {
        this.callbacks.onStarted?.(event.instance_id, event.workflow_id);
        // Update workflow store - runs Map uses run_id as key
        const { runs } = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workflows$2f$workflowsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkflowsStore"].getState();
        const existingRun = runs.get(event.instance_id);
        if (existingRun) {
            const updatedRun = {
                ...existingRun,
                status: 'running',
                started_at: new Date().toISOString()
            };
            const newRuns = new Map(runs);
            newRuns.set(event.instance_id, updatedRun);
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workflows$2f$workflowsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkflowsStore"].setState({
                runs: newRuns
            });
        }
        // Emit for integrations
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:run_started', {
            workflowId: event.workflow_id,
            runId: event.instance_id
        });
    }
    handleStepStarted(event) {
        if (event.step_id && event.step_name) {
            this.callbacks.onStepStarted?.(event.step_id, event.step_name);
        }
    }
    handleStepCompleted(event) {
        if (event.step_id && event.step_name) {
            this.callbacks.onStepCompleted?.(event.step_id, event.step_name, event.outputs || {});
            // Emit step completed event
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:run_step_completed', {
                workflowId: event.workflow_id,
                runId: event.instance_id,
                stepId: event.step_id
            });
        }
    }
    handleStepFailed(event) {
        if (event.step_id && event.step_name) {
            this.callbacks.onStepFailed?.(event.step_id, event.step_name, event.error || 'Unknown error');
        }
    }
    handleCompleted(event) {
        this.callbacks.onCompleted?.(event.instance_id, event.outputs || {});
        // Update workflow store - runs Map uses run_id as key
        const { runs } = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workflows$2f$workflowsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkflowsStore"].getState();
        const existingRun = runs.get(event.instance_id);
        if (existingRun) {
            const updatedRun = {
                ...existingRun,
                status: 'completed',
                completed_at: new Date().toISOString()
            };
            const newRuns = new Map(runs);
            newRuns.set(event.instance_id, updatedRun);
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workflows$2f$workflowsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkflowsStore"].setState({
                runs: newRuns
            });
        }
        // Emit completed event
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:run_completed', {
            workflowId: event.workflow_id,
            runId: event.instance_id
        });
        // Auto-unsubscribe on completion
        this.unsubscribeFromWorkflow();
    }
    handleFailed(event) {
        this.callbacks.onFailed?.(event.instance_id, event.error || 'Unknown error');
        // Update workflow store - runs Map uses run_id as key
        const { runs } = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workflows$2f$workflowsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkflowsStore"].getState();
        const existingRun = runs.get(event.instance_id);
        if (existingRun) {
            const updatedRun = {
                ...existingRun,
                status: 'failed',
                completed_at: new Date().toISOString()
            };
            const newRuns = new Map(runs);
            newRuns.set(event.instance_id, updatedRun);
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workflows$2f$workflowsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkflowsStore"].setState({
                runs: newRuns,
                error: event.error || null
            });
        }
        // Emit failed event
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:run_failed', {
            workflowId: event.workflow_id,
            runId: event.instance_id,
            error: event.error || 'Unknown error'
        });
        // Auto-unsubscribe on failure
        this.unsubscribeFromWorkflow();
    }
}
function subscribeToWorkflow(instanceId, workflowId, callbacks) {
    const handler = new WorkflowStreamHandler(instanceId, workflowId, callbacks);
    handler.subscribe();
    return handler;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/handlers/vaultHandler.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "VaultReviewHandler",
    ()=>VaultReviewHandler,
    "subscribeToVaultReview",
    ()=>subscribeToVaultReview
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza Vault Review Handler
 *
 * Handles SSE streaming for vault file review progress.
 * Note: Review state management is handled through callbacks only.
 * The VaultStore doesn't track review state directly.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/vault/vaultStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$sse$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/sse.ts [app-client] (ecmascript)");
;
;
;
class VaultReviewHandler {
    connection = null;
    reviewId;
    callbacks;
    results = [];
    review = null;
    constructor(reviewId, callbacks = {}){
        this.reviewId = reviewId;
        this.callbacks = callbacks;
    }
    /**
   * Start subscribing to review updates
   */ subscribe() {
        const baseUrl = ("TURBOPACK compile-time value", "http://localhost:8000") || 'https://api.cyrenza.com';
        const url = `${baseUrl}/v1/vault/reviews/${this.reviewId}/stream`;
        this.connection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$sse$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["streamChat"])({
            url,
            onChunk: (chunk)=>{
                // Handle different event types based on content
                this.handleEvent(chunk);
            },
            onDone: (_done)=>{
                if (this.review) {
                    this.review.status = 'completed';
                    this.review.completed_at = new Date().toISOString();
                    this.callbacks.onCompleted?.(this.review, this.results);
                }
                this.unsubscribe();
            },
            onError: (error)=>{
                this.callbacks.onFailed?.(error.message);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVaultStore"].setState({
                    error: error.message
                });
                this.unsubscribe();
            }
        });
    }
    /**
   * Cancel subscription
   */ unsubscribe() {
        if (this.connection) {
            this.connection.abort();
            this.connection = null;
        }
    }
    /**
   * Clean up
   */ destroy() {
        this.unsubscribe();
    }
    // ===========================================================================
    // PRIVATE METHODS
    // ===========================================================================
    handleEvent(data) {
        try {
            const parsed = JSON.parse(data.content);
            if (parsed.type === 'review_started') {
                this.handleStarted(parsed.data);
            } else if (parsed.type === 'file_processed') {
                this.handleFileProcessed(parsed.data);
            } else if (parsed.type === 'progress') {
                this.handleProgress(parsed.data);
            }
        } catch  {
        // Not JSON, ignore
        }
    }
    handleStarted(data) {
        this.review = data;
        this.callbacks.onStarted?.(data);
        // Emit event for integrations
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('vault:file_updated', {
            fileId: data.folder_id
        });
    }
    handleFileProcessed(data) {
        this.results.push(data);
        this.callbacks.onFileProcessed?.(data);
        // Emit event for file update
        if (data.file_id) {
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('vault:file_updated', {
                fileId: data.file_id
            });
        }
    }
    handleProgress(data) {
        this.callbacks.onProgress?.(data);
        if (this.review) {
            this.review.completed = data.completed;
            this.review.progress_percent = data.percent;
        }
    }
}
function subscribeToVaultReview(reviewId, callbacks) {
    const handler = new VaultReviewHandler(reviewId, callbacks);
    handler.subscribe();
    return handler;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/handlers/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Streaming Handlers
 *
 * Export all stream handlers for agent, workflow, and vault.
 * Note: Chat streaming is handled directly via lib/streaming/sse.ts streamChat() in chatStore.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$handlers$2f$agentHandler$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/handlers/agentHandler.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$handlers$2f$workflowHandler$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/handlers/workflowHandler.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$handlers$2f$vaultHandler$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/handlers/vaultHandler.ts [app-client] (ecmascript)");
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/notifications.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "notificationManager",
    ()=>notificationManager,
    "requestNotificationPermission",
    ()=>requestNotificationPermission
]);
/**
 * Cyrenza Notification Manager
 *
 * Manages real-time push notifications via WebSocket.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$websocket$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/websocket.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/ui/uiStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
// =============================================================================
// NOTIFICATION MANAGER
// =============================================================================
class NotificationManager {
    isInitialized = false;
    unsubscribe = null;
    /**
   * Initialize notification listener
   */ init() {
        if (this.isInitialized) return;
        const wsClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$websocket$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getWebSocketClient"])();
        // Ensure connected
        const wsState = wsClient.getState?.();
        if (!wsState || wsState !== 'connected') {
            wsClient.connect();
        }
        // Subscribe to notifications
        this.unsubscribe = wsClient.on('notification', (notification)=>{
            this.handleNotification(notification);
        });
        this.isInitialized = true;
    }
    /**
   * Disconnect notification listener
   */ destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
            this.unsubscribe = null;
        }
        this.isInitialized = false;
    }
    // ===========================================================================
    // PRIVATE METHODS
    // ===========================================================================
    handleNotification(notification) {
        // Show toast using UI store
        const store = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUIStore"].getState();
        if ('showToast' in store && typeof store.showToast === 'function') {
            const toastType = this.mapNotificationType(notification.type);
            const message = notification.message ? `${notification.title}: ${notification.message}` : notification.title;
            const duration = notification.type === 'error' ? 10000 : 5000;
            store.showToast(message, toastType, duration);
        }
        // Handle specific notification types
        switch(notification.type){
            case 'workflow_completed':
                this.handleWorkflowCompleted(notification);
                break;
            case 'artifact_ready':
                this.handleArtifactReady(notification);
                break;
            case 'mention':
                // Trigger browser notification for mentions
                this.showBrowserNotification(notification);
                break;
        }
        // Emit generic UI notification event
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('ui:notification_shown', {
            id: notification.id,
            type: notification.type,
            message: notification.title
        });
    }
    handleWorkflowCompleted(notification) {
        const data = notification.data || {};
        const workflowId = typeof data.workflow_id === 'string' ? data.workflow_id : '';
        const runId = typeof data.instance_id === 'string' ? data.instance_id : '';
        if (workflowId && runId) {
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:run_completed', {
                workflowId,
                runId
            });
        }
    }
    handleArtifactReady(notification) {
        const data = notification.data || {};
        const artifactId = typeof data.artifact_id === 'string' ? data.artifact_id : '';
        if (artifactId) {
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('artifact:created', {
                artifactId,
                type: 'unknown'
            });
        }
    }
    mapNotificationType(type) {
        switch(type){
            case 'success':
            case 'workflow_completed':
            case 'artifact_ready':
                return 'success';
            case 'error':
                return 'error';
            case 'warning':
                return 'warning';
            default:
                return 'info';
        }
    }
    showBrowserNotification(notification) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(notification.title, {
                body: notification.message,
                icon: '/favicon.ico',
                tag: notification.id
            });
        }
    }
}
const notificationManager = new NotificationManager();
async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        return false;
    }
    if (Notification.permission === 'granted') {
        return true;
    }
    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }
    return false;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/connectionManager.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "connectionManager",
    ()=>connectionManager
]);
/**
 * Cyrenza Connection Manager
 *
 * Unified connection lifecycle management for real-time features.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$websocket$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/websocket.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$notifications$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/notifications.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$auth$2f$authStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/auth/authStore.ts [app-client] (ecmascript)");
;
;
;
;
// =============================================================================
// CONNECTION MANAGER
// =============================================================================
class ConnectionManager {
    wsClient = null;
    isInitialized = false;
    authUnsubscribe = null;
    /**
   * Initialize real-time connections
   */ init() {
        if (this.isInitialized) return;
        // Get WebSocket client
        this.wsClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$websocket$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getWebSocketClient"])();
        // Connect if authenticated
        const { isAuthenticated } = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$auth$2f$authStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuthStore"].getState();
        if (isAuthenticated) {
            this.connect();
        }
        // Listen for auth changes
        this.authUnsubscribe = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:login', ()=>{
            this.connect();
        });
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
            this.disconnect();
        });
        this.isInitialized = true;
    }
    /**
   * Connect WebSocket and start notification listener
   */ connect() {
        if (this.wsClient) {
            this.wsClient.connect();
        }
        // Start notification manager
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$notifications$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["notificationManager"].init();
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('connection:websocket_connected', undefined);
    }
    /**
   * Disconnect all real-time connections
   */ disconnect() {
        if (this.wsClient) {
            this.wsClient.disconnect();
        }
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$notifications$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["notificationManager"].destroy();
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('connection:websocket_disconnected', undefined);
    }
    /**
   * Get connection status
   */ getStatus() {
        const wsState = this.wsClient?.getState?.();
        return {
            websocket: wsState === 'connected',
            notifications: true
        };
    }
    /**
   * Force reconnect
   */ reconnect() {
        this.disconnect();
        setTimeout(()=>{
            this.connect();
        }, 1000);
    }
    /**
   * Clean up
   */ destroy() {
        this.disconnect();
        if (this.authUnsubscribe) {
            this.authUnsubscribe();
            this.authUnsubscribe = null;
        }
        this.isInitialized = false;
    }
}
const connectionManager = new ConnectionManager();
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/hooks/useSSE.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useSSE",
    ()=>useSSE
]);
/**
 * Cyrenza useSSE Hook
 *
 * React hook for SSE streaming connections.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$sse$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/sse.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
;
;
function useSSE(options) {
    _s();
    const { url, body, autoConnect = false, onChunk, onDone, onError, onStateChange } = options;
    const connectionRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        state: 'disconnected',
        lastConnected: undefined,
        reconnectAttempts: 0,
        error: undefined
    });
    const [content, setContent] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const [isStreaming, setIsStreaming] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // Connect function
    const connect = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSSE.useCallback[connect]": (bodyOverride)=>{
            // Disconnect existing connection
            if (connectionRef.current) {
                connectionRef.current.abort();
            }
            // Reset state
            setContent('');
            setIsStreaming(true);
            setStatus({
                "useSSE.useCallback[connect]": (s)=>({
                        ...s,
                        state: 'connecting'
                    })
            }["useSSE.useCallback[connect]"]);
            // Create new connection
            connectionRef.current = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$sse$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["streamChat"])({
                url,
                body: bodyOverride || body,
                onChunk: {
                    "useSSE.useCallback[connect]": ({ content: chunk })=>{
                        setContent({
                            "useSSE.useCallback[connect]": (prev)=>prev + chunk
                        }["useSSE.useCallback[connect]"]);
                        onChunk?.(chunk);
                    }
                }["useSSE.useCallback[connect]"],
                onDone: {
                    "useSSE.useCallback[connect]": ({ conversation_id, message_id, tokens_used })=>{
                        setIsStreaming(false);
                        setStatus({
                            "useSSE.useCallback[connect]": (s)=>({
                                    ...s,
                                    state: 'disconnected'
                                })
                        }["useSSE.useCallback[connect]"]);
                        onDone?.({
                            conversationId: conversation_id,
                            messageId: message_id,
                            tokensUsed: tokens_used
                        });
                    }
                }["useSSE.useCallback[connect]"],
                onError: {
                    "useSSE.useCallback[connect]": (error)=>{
                        setIsStreaming(false);
                        setStatus({
                            "useSSE.useCallback[connect]": (s)=>({
                                    ...s,
                                    state: 'error',
                                    error: error.message
                                })
                        }["useSSE.useCallback[connect]"]);
                        onError?.(error);
                    }
                }["useSSE.useCallback[connect]"],
                onStateChange: {
                    "useSSE.useCallback[connect]": (state)=>{
                        setStatus({
                            "useSSE.useCallback[connect]": (s)=>({
                                    ...s,
                                    state,
                                    lastConnected: state === 'connected' ? new Date() : s.lastConnected
                                })
                        }["useSSE.useCallback[connect]"]);
                        onStateChange?.(state);
                    }
                }["useSSE.useCallback[connect]"]
            });
        }
    }["useSSE.useCallback[connect]"], [
        url,
        body,
        onChunk,
        onDone,
        onError,
        onStateChange
    ]);
    // Disconnect function
    const disconnect = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSSE.useCallback[disconnect]": ()=>{
            if (connectionRef.current) {
                connectionRef.current.abort();
                connectionRef.current = null;
            }
            setIsStreaming(false);
            setStatus({
                "useSSE.useCallback[disconnect]": (s)=>({
                        ...s,
                        state: 'disconnected'
                    })
            }["useSSE.useCallback[disconnect]"]);
        }
    }["useSSE.useCallback[disconnect]"], []);
    // Reset function
    const reset = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSSE.useCallback[reset]": ()=>{
            disconnect();
            setContent('');
        }
    }["useSSE.useCallback[reset]"], [
        disconnect
    ]);
    // Auto connect
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useSSE.useEffect": ()=>{
            if (autoConnect) {
                connect();
            }
        }
    }["useSSE.useEffect"], [
        autoConnect,
        connect
    ]);
    // Cleanup on unmount
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useSSE.useEffect": ()=>{
            return ({
                "useSSE.useEffect": ()=>{
                    if (connectionRef.current) {
                        connectionRef.current.abort();
                    }
                }
            })["useSSE.useEffect"];
        }
    }["useSSE.useEffect"], []);
    return {
        status,
        isConnected: status.state === 'connected',
        isStreaming,
        content,
        connect,
        disconnect,
        reset
    };
}
_s(useSSE, "xr1ry2xs4Gqk0gHiQlm8rbHzt5U=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/hooks/useWebSocket.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useWebSocket",
    ()=>useWebSocket
]);
/**
 * Cyrenza useWebSocket Hook
 *
 * React hook for WebSocket connections and subscriptions.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$websocket$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/websocket.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
;
;
function useWebSocket(options = {}) {
    _s();
    const { autoConnect = true, channels = [], onMessage, onStateChange } = options;
    const clientRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$websocket$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getWebSocketClient"])());
    const [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        state: 'disconnected',
        lastConnected: undefined,
        reconnectAttempts: 0,
        error: undefined
    });
    // Update status periodically
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWebSocket.useEffect": ()=>{
            const updateStatus = {
                "useWebSocket.useEffect.updateStatus": ()=>{
                    const state = clientRef.current.getState?.() || 'disconnected';
                    setStatus({
                        "useWebSocket.useEffect.updateStatus": (prev)=>({
                                ...prev,
                                state,
                                lastConnected: state === 'connected' ? new Date() : prev.lastConnected
                            })
                    }["useWebSocket.useEffect.updateStatus"]);
                }
            }["useWebSocket.useEffect.updateStatus"];
            const interval = setInterval(updateStatus, 1000);
            updateStatus();
            return ({
                "useWebSocket.useEffect": ()=>clearInterval(interval)
            })["useWebSocket.useEffect"];
        }
    }["useWebSocket.useEffect"], []);
    // Auto connect
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWebSocket.useEffect": ()=>{
            if (autoConnect) {
                clientRef.current.connect();
            }
        }
    }["useWebSocket.useEffect"], [
        autoConnect
    ]);
    // State change handler
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWebSocket.useEffect": ()=>{
            if (!onStateChange) return;
            const unsubscribe = clientRef.current.onStateChange?.(onStateChange);
            return unsubscribe;
        }
    }["useWebSocket.useEffect"], [
        onStateChange
    ]);
    // Message handler
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWebSocket.useEffect": ()=>{
            if (!onMessage) return;
            // Subscribe to all message types
            const unsubscribes = [];
            const messageTypes = [
                'notification',
                'workflow_update',
                'task_update',
                'presence'
            ];
            messageTypes.forEach({
                "useWebSocket.useEffect": (type)=>{
                    const unsub = clientRef.current.on(type, {
                        "useWebSocket.useEffect.unsub": (payload)=>{
                            onMessage(type, payload);
                        }
                    }["useWebSocket.useEffect.unsub"]);
                    if (unsub) unsubscribes.push(unsub);
                }
            }["useWebSocket.useEffect"]);
            return ({
                "useWebSocket.useEffect": ()=>{
                    unsubscribes.forEach({
                        "useWebSocket.useEffect": (unsub)=>unsub()
                    }["useWebSocket.useEffect"]);
                }
            })["useWebSocket.useEffect"];
        }
    }["useWebSocket.useEffect"], [
        onMessage
    ]);
    // Channel subscriptions
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWebSocket.useEffect": ()=>{
            if (channels.length === 0) return;
            // For now, channels are handled via event types
            // Future: implement channel-based subscriptions
            return;
        }
    }["useWebSocket.useEffect"], [
        channels
    ]);
    // Connect function
    const connect = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWebSocket.useCallback[connect]": ()=>{
            clientRef.current.connect();
        }
    }["useWebSocket.useCallback[connect]"], []);
    // Disconnect function
    const disconnect = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWebSocket.useCallback[disconnect]": ()=>{
            clientRef.current.disconnect();
        }
    }["useWebSocket.useCallback[disconnect]"], []);
    // Send function
    const send = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWebSocket.useCallback[send]": (type, payload)=>{
            clientRef.current.send(type, payload);
        }
    }["useWebSocket.useCallback[send]"], []);
    // Subscribe function
    const subscribe = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWebSocket.useCallback[subscribe]": (event, handler)=>{
            return clientRef.current.on(event, handler);
        }
    }["useWebSocket.useCallback[subscribe]"], []);
    return {
        status,
        isConnected: status.state === 'connected',
        connect,
        disconnect,
        send,
        subscribe
    };
}
_s(useWebSocket, "DteO3XJFEubjT6cAmGiT2FmrCgY=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/hooks/useAgentStream.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useAgentStream",
    ()=>useAgentStream
]);
/**
 * Cyrenza useAgentStream Hook
 *
 * Convenience hook for agent execution streaming.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$handlers$2f$agentHandler$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/handlers/agentHandler.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
;
;
function useAgentStream(callbacks) {
    _s();
    const handlerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        isExecuting: false,
        executionId: null,
        content: '',
        thinking: '',
        artifacts: [],
        sources: [],
        error: null,
        result: null
    });
    const execute = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAgentStream.useCallback[execute]": (request)=>{
            // Cancel previous execution
            if (handlerRef.current) {
                handlerRef.current.cancel();
            }
            // Reset state
            setState({
                isExecuting: true,
                executionId: null,
                content: '',
                thinking: '',
                artifacts: [],
                sources: [],
                error: null,
                result: null
            });
            // Start new execution
            handlerRef.current = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$handlers$2f$agentHandler$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["executeAgentStream"])(request, {
                ...callbacks,
                onStart: {
                    "useAgentStream.useCallback[execute]": (executionId)=>{
                        setState({
                            "useAgentStream.useCallback[execute]": (s)=>({
                                    ...s,
                                    executionId
                                })
                        }["useAgentStream.useCallback[execute]"]);
                        callbacks?.onStart?.(executionId);
                    }
                }["useAgentStream.useCallback[execute]"],
                onToken: {
                    "useAgentStream.useCallback[execute]": (token, fullContent)=>{
                        setState({
                            "useAgentStream.useCallback[execute]": (s)=>({
                                    ...s,
                                    content: fullContent
                                })
                        }["useAgentStream.useCallback[execute]"]);
                        callbacks?.onToken?.(token, fullContent);
                    }
                }["useAgentStream.useCallback[execute]"],
                onThinking: {
                    "useAgentStream.useCallback[execute]": (thought)=>{
                        setState({
                            "useAgentStream.useCallback[execute]": (s)=>({
                                    ...s,
                                    thinking: thought
                                })
                        }["useAgentStream.useCallback[execute]"]);
                        callbacks?.onThinking?.(thought);
                    }
                }["useAgentStream.useCallback[execute]"],
                onArtifact: {
                    "useAgentStream.useCallback[execute]": (artifact)=>{
                        setState({
                            "useAgentStream.useCallback[execute]": (s)=>({
                                    ...s,
                                    artifacts: [
                                        ...s.artifacts,
                                        artifact
                                    ]
                                })
                        }["useAgentStream.useCallback[execute]"]);
                        callbacks?.onArtifact?.(artifact);
                    }
                }["useAgentStream.useCallback[execute]"],
                onDone: {
                    "useAgentStream.useCallback[execute]": (result)=>{
                        setState({
                            "useAgentStream.useCallback[execute]": (s)=>({
                                    ...s,
                                    isExecuting: false,
                                    result,
                                    sources: result.sources
                                })
                        }["useAgentStream.useCallback[execute]"]);
                        callbacks?.onDone?.(result);
                    }
                }["useAgentStream.useCallback[execute]"],
                onError: {
                    "useAgentStream.useCallback[execute]": (error)=>{
                        setState({
                            "useAgentStream.useCallback[execute]": (s)=>({
                                    ...s,
                                    isExecuting: false,
                                    error: error.message
                                })
                        }["useAgentStream.useCallback[execute]"]);
                        callbacks?.onError?.(error);
                    }
                }["useAgentStream.useCallback[execute]"]
            });
        }
    }["useAgentStream.useCallback[execute]"], [
        callbacks
    ]);
    const cancel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAgentStream.useCallback[cancel]": ()=>{
            if (handlerRef.current) {
                handlerRef.current.cancel();
                handlerRef.current = null;
            }
            setState({
                "useAgentStream.useCallback[cancel]": (s)=>({
                        ...s,
                        isExecuting: false
                    })
            }["useAgentStream.useCallback[cancel]"]);
        }
    }["useAgentStream.useCallback[cancel]"], []);
    const reset = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAgentStream.useCallback[reset]": ()=>{
            cancel();
            setState({
                isExecuting: false,
                executionId: null,
                content: '',
                thinking: '',
                artifacts: [],
                sources: [],
                error: null,
                result: null
            });
        }
    }["useAgentStream.useCallback[reset]"], [
        cancel
    ]);
    return {
        ...state,
        execute,
        cancel,
        reset
    };
}
_s(useAgentStream, "qgWmpiV4Soa3g0JydbRAWPwOPcU=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/hooks/useWorkflowStream.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useWorkflowStream",
    ()=>useWorkflowStream
]);
/**
 * Cyrenza useWorkflowStream Hook
 *
 * Hook for subscribing to workflow instance updates.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$handlers$2f$workflowHandler$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/handlers/workflowHandler.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
;
;
function useWorkflowStream(options) {
    _s();
    const { instanceId, workflowId, autoSubscribe = true, callbacks } = options;
    const handlerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        isSubscribed: false,
        status: 'idle',
        currentStep: null,
        completedSteps: [],
        outputs: {},
        error: null
    });
    const subscribe = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkflowStream.useCallback[subscribe]": ()=>{
            // Unsubscribe existing
            if (handlerRef.current) {
                handlerRef.current.destroy();
            }
            // Subscribe to workflow
            handlerRef.current = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$handlers$2f$workflowHandler$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["subscribeToWorkflow"])(instanceId, workflowId, {
                ...callbacks,
                onStarted: {
                    "useWorkflowStream.useCallback[subscribe]": (instId, wfId)=>{
                        setState({
                            "useWorkflowStream.useCallback[subscribe]": (s)=>({
                                    ...s,
                                    isSubscribed: true,
                                    status: 'running'
                                })
                        }["useWorkflowStream.useCallback[subscribe]"]);
                        callbacks?.onStarted?.(instId, wfId);
                    }
                }["useWorkflowStream.useCallback[subscribe]"],
                onStepStarted: {
                    "useWorkflowStream.useCallback[subscribe]": (stepId, stepName)=>{
                        setState({
                            "useWorkflowStream.useCallback[subscribe]": (s)=>({
                                    ...s,
                                    currentStep: {
                                        id: stepId,
                                        name: stepName
                                    }
                                })
                        }["useWorkflowStream.useCallback[subscribe]"]);
                        callbacks?.onStepStarted?.(stepId, stepName);
                    }
                }["useWorkflowStream.useCallback[subscribe]"],
                onStepCompleted: {
                    "useWorkflowStream.useCallback[subscribe]": (stepId, stepName, outputs)=>{
                        setState({
                            "useWorkflowStream.useCallback[subscribe]": (s)=>({
                                    ...s,
                                    completedSteps: [
                                        ...s.completedSteps,
                                        stepId
                                    ],
                                    currentStep: null
                                })
                        }["useWorkflowStream.useCallback[subscribe]"]);
                        callbacks?.onStepCompleted?.(stepId, stepName, outputs);
                    }
                }["useWorkflowStream.useCallback[subscribe]"],
                onStepFailed: {
                    "useWorkflowStream.useCallback[subscribe]": (stepId, stepName, error)=>{
                        setState({
                            "useWorkflowStream.useCallback[subscribe]": (s)=>({
                                    ...s,
                                    currentStep: null,
                                    error: `Step "${stepName}" failed: ${error}`
                                })
                        }["useWorkflowStream.useCallback[subscribe]"]);
                        callbacks?.onStepFailed?.(stepId, stepName, error);
                    }
                }["useWorkflowStream.useCallback[subscribe]"],
                onCompleted: {
                    "useWorkflowStream.useCallback[subscribe]": (instId, outputs)=>{
                        setState({
                            "useWorkflowStream.useCallback[subscribe]": (s)=>({
                                    ...s,
                                    isSubscribed: false,
                                    status: 'completed',
                                    currentStep: null,
                                    outputs
                                })
                        }["useWorkflowStream.useCallback[subscribe]"]);
                        callbacks?.onCompleted?.(instId, outputs);
                    }
                }["useWorkflowStream.useCallback[subscribe]"],
                onFailed: {
                    "useWorkflowStream.useCallback[subscribe]": (instId, error)=>{
                        setState({
                            "useWorkflowStream.useCallback[subscribe]": (s)=>({
                                    ...s,
                                    isSubscribed: false,
                                    status: 'failed',
                                    currentStep: null,
                                    error
                                })
                        }["useWorkflowStream.useCallback[subscribe]"]);
                        callbacks?.onFailed?.(instId, error);
                    }
                }["useWorkflowStream.useCallback[subscribe]"]
            });
            setState({
                "useWorkflowStream.useCallback[subscribe]": (s)=>({
                        ...s,
                        isSubscribed: true
                    })
            }["useWorkflowStream.useCallback[subscribe]"]);
        }
    }["useWorkflowStream.useCallback[subscribe]"], [
        instanceId,
        workflowId,
        callbacks
    ]);
    const unsubscribe = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkflowStream.useCallback[unsubscribe]": ()=>{
            if (handlerRef.current) {
                handlerRef.current.destroy();
                handlerRef.current = null;
            }
            setState({
                "useWorkflowStream.useCallback[unsubscribe]": (s)=>({
                        ...s,
                        isSubscribed: false
                    })
            }["useWorkflowStream.useCallback[unsubscribe]"]);
        }
    }["useWorkflowStream.useCallback[unsubscribe]"], []);
    // Auto subscribe
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWorkflowStream.useEffect": ()=>{
            if (autoSubscribe && instanceId && workflowId) {
                subscribe();
            }
            return ({
                "useWorkflowStream.useEffect": ()=>{
                    if (handlerRef.current) {
                        handlerRef.current.destroy();
                    }
                }
            })["useWorkflowStream.useEffect"];
        }
    }["useWorkflowStream.useEffect"], [
        autoSubscribe,
        instanceId,
        workflowId,
        subscribe
    ]);
    return {
        ...state,
        subscribe,
        unsubscribe
    };
}
_s(useWorkflowStream, "luz7aNHF5BBepVpFOzSnKrd9zVQ=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/hooks/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Streaming Hooks
 *
 * Export all React hooks for streaming.
 * Note: Chat streaming is handled directly via chatStore.sendMessage() using lib/streaming/sse.ts
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$hooks$2f$useSSE$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/hooks/useSSE.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$hooks$2f$useWebSocket$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/hooks/useWebSocket.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$hooks$2f$useAgentStream$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/hooks/useAgentStream.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$hooks$2f$useWorkflowStream$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/hooks/useWorkflowStream.ts [app-client] (ecmascript)");
;
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/lib/streaming/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Streaming Module
 *
 * SSE and WebSocket clients for real-time communication.
 */ // =============================================================================
// SSE CLIENT
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$sse$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/sse.ts [app-client] (ecmascript)");
// =============================================================================
// WEBSOCKET CLIENT
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$websocket$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/websocket.ts [app-client] (ecmascript)");
// =============================================================================
// STREAM HANDLERS
// Note: ChatStreamHandler removed - chat streaming handled directly via streamChat() in chatStore
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$handlers$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/handlers/index.ts [app-client] (ecmascript) <locals>");
// =============================================================================
// NOTIFICATIONS & CONNECTION MANAGER
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$notifications$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/notifications.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$connectionManager$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/connectionManager.ts [app-client] (ecmascript)");
// =============================================================================
// REACT HOOKS
// Note: useChatStream removed - chat streaming handled directly via chatStore
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$hooks$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/hooks/index.ts [app-client] (ecmascript) <locals>");
;
;
;
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=apps_workspace_src_lib_c3530d04._.js.map