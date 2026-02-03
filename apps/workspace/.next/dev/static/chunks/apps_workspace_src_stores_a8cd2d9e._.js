(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/workspace/src/stores/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Store Base Types
 * 
 * Common types and interfaces for all stores.
 */ // =============================================================================
// LOADING STATE
// =============================================================================
__turbopack_context__.s([
    "createInitialEntityState",
    ()=>createInitialEntityState,
    "createInitialListState",
    ()=>createInitialListState
]);
function createInitialListState() {
    return {
        loading: {
            isLoading: false
        },
        error: null,
        items: [],
        total: 0,
        page: 1,
        pageSize: 20,
        hasMore: false
    };
}
function createInitialEntityState() {
    return {
        ...createInitialListState(),
        selected: null,
        selectedId: null
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/auth/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Auth Store Types
 */ // =============================================================================
// USER
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/auth/authStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectCurrentWorkspaceId",
    ()=>selectCurrentWorkspaceId,
    "selectHasRole",
    ()=>selectHasRole,
    "selectIsAuthenticated",
    ()=>selectIsAuthenticated,
    "selectUser",
    ()=>selectUser,
    "selectUserRoles",
    ()=>selectUserRoles,
    "useAuthStore",
    ()=>useAuthStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Cyrenza Auth Store
 *
 * Manages authentication state, user session, and workspace context.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/auth.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/interceptors.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    accessToken: null,
    expiresAt: null,
    currentTenantId: null,
    currentWorkspaceId: null
};
const useAuthStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // AUTH ACTIONS
        // =====================================================================
        login: async (request)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authApi"].login(request);
                const expiresAt = Date.now() + response.expires_in * 1000;
                // Map API user to store user format
                const user = {
                    user_id: response.user.id,
                    email: response.user.email,
                    name: response.user.full_name,
                    avatar_url: response.user.avatar_url,
                    roles: [
                        response.user.role
                    ],
                    scopes: [],
                    tenant_id: response.user.tenant_id,
                    workspaces: response.user.workspaces,
                    default_workspace_id: response.user.workspaces[0],
                    preferences: {
                        theme: 'system',
                        notification_settings: {
                            email_enabled: true,
                            push_enabled: true,
                            workflow_completed: true,
                            agent_mentions: true
                        },
                        ui_settings: {
                            sidebar_collapsed: false,
                            chat_panel_width: 400
                        }
                    },
                    created_at: response.user.created_at
                };
                set({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                    accessToken: response.access_token,
                    expiresAt,
                    currentTenantId: user.tenant_id,
                    currentWorkspaceId: user.default_workspace_id || user.workspaces[0]
                });
                // Set context for API client
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setTenantId"])(user.tenant_id);
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(user.default_workspace_id || user.workspaces[0]);
                // Emit event for other stores
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('auth:login', {
                    userId: user.user_id
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        register: async (request)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authApi"].register({
                    email: request.email,
                    password: request.password,
                    first_name: request.name.split(' ')[0],
                    last_name: request.name.split(' ').slice(1).join(' ') || '',
                    company: request.company_name
                });
                set({
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        logout: async ()=>{
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authApi"].logout();
            } catch (error) {
                // Ignore logout errors, still clear state
                console.error('Logout error:', error);
            } finally{
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clearTokens"])();
                set(initialState);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('auth:logout', {
                    reason: 'user_initiated'
                });
            }
        },
        refreshToken: async ()=>{
            const refreshToken = localStorage.getItem('refresh_token');
            if (!refreshToken) {
                get().logout();
                return;
            }
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authApi"].refresh({
                    refresh_token: refreshToken
                });
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAccessToken"])(response.access_token);
                set({
                    accessToken: response.access_token,
                    expiresAt: Date.now() + response.expires_in * 1000
                });
            } catch  {
                get().logout();
            }
        },
        // =====================================================================
        // DEV AUTH (Development Only)
        // =====================================================================
        devLogin: async ()=>{
            const isDev = ("TURBOPACK compile-time value", "development") === 'development';
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            try {
                const apiUrl = ("TURBOPACK compile-time value", "http://localhost:8000") || 'http://localhost:8000';
                // Use AbortController for timeout
                const controller = new AbortController();
                const timeoutId = setTimeout(()=>controller.abort(), 5000);
                const response = await fetch(`${apiUrl}/v1/auth/dev-token`, {
                    signal: controller.signal
                }).catch((err)=>{
                    // Handle network errors gracefully
                    if (err.name === 'AbortError') {
                        console.warn('[AuthStore] Dev token request timed out');
                    } else {
                        console.warn('[AuthStore] Network error - backend may not be running:', err.message);
                    }
                    return null;
                }).finally(()=>{
                    clearTimeout(timeoutId);
                });
                if (!response || !response.ok) {
                    console.warn('[AuthStore] Dev token endpoint not available');
                    return false;
                }
                const data = await response.json();
                // Store tokens using same mechanism as normal login
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAccessToken"])(data.access_token);
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setTenantId"])(data.tenant_id);
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(data.workspace_id || 'dev-workspace-001');
                // Create dev user
                const devUser = {
                    user_id: data.user_id,
                    email: data.email || 'dev@cyrenza.com',
                    name: 'Dev User',
                    avatar_url: undefined,
                    roles: data.roles || [
                        'user',
                        'developer',
                        'admin'
                    ],
                    scopes: [
                        '*'
                    ],
                    tenant_id: data.tenant_id,
                    workspaces: [
                        data.workspace_id || 'dev-workspace-001'
                    ],
                    default_workspace_id: data.workspace_id || 'dev-workspace-001',
                    preferences: {
                        theme: 'system',
                        notification_settings: {
                            email_enabled: true,
                            push_enabled: true,
                            workflow_completed: true,
                            agent_mentions: true
                        },
                        ui_settings: {
                            sidebar_collapsed: false,
                            chat_panel_width: 400
                        }
                    },
                    created_at: new Date().toISOString()
                };
                set({
                    user: devUser,
                    isAuthenticated: true,
                    isLoading: false,
                    accessToken: data.access_token,
                    expiresAt: Date.now() + (data.expires_in || 86400) * 1000,
                    currentTenantId: data.tenant_id,
                    currentWorkspaceId: data.workspace_id || 'dev-workspace-001',
                    error: null
                });
                console.log('🔧 [AuthStore] Dev mode: Auto-authenticated as', devUser.email);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('auth:login', {
                    userId: devUser.user_id
                });
                return true;
            } catch (error) {
                console.warn('[AuthStore] Dev login failed:', error);
                return false;
            }
        },
        // =====================================================================
        // USER ACTIONS
        // =====================================================================
        fetchUser: async ()=>{
            set({
                isLoading: true
            });
            try {
                const apiUser = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authApi"].me();
                const user = {
                    user_id: apiUser.id,
                    email: apiUser.email,
                    name: apiUser.full_name,
                    avatar_url: apiUser.avatar_url,
                    roles: [
                        apiUser.role
                    ],
                    scopes: [],
                    tenant_id: apiUser.tenant_id,
                    workspaces: apiUser.workspaces,
                    default_workspace_id: apiUser.workspaces[0],
                    preferences: {
                        theme: 'system',
                        notification_settings: {
                            email_enabled: true,
                            push_enabled: true,
                            workflow_completed: true,
                            agent_mentions: true
                        },
                        ui_settings: {
                            sidebar_collapsed: false,
                            chat_panel_width: 400
                        }
                    },
                    created_at: apiUser.created_at
                };
                set({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                    currentTenantId: user.tenant_id,
                    currentWorkspaceId: user.default_workspace_id || user.workspaces[0]
                });
            } catch (error) {
                set({
                    isLoading: false
                });
                throw error;
            }
        },
        updatePreferences: async (preferences)=>{
            const { user } = get();
            if (!user) return;
            // Optimistic update
            set({
                user: {
                    ...user,
                    preferences: {
                        ...user.preferences,
                        ...preferences
                    }
                }
            });
            try {
            // API call would go here when backend supports it
            // await userApi.updatePreferences(preferences);
            } catch (error) {
                // Rollback on error
                set({
                    user
                });
                throw error;
            }
        },
        // =====================================================================
        // CONTEXT ACTIONS
        // =====================================================================
        setWorkspace: (workspaceId)=>{
            set({
                currentWorkspaceId: workspaceId
            });
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(workspaceId);
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workspace:changed', {
                workspaceId
            });
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setUser: (user)=>set({
                user,
                isAuthenticated: !!user
            }),
        setError: (error)=>set({
                error
            }),
        reset: ()=>{
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clearTokens"])();
            set(initialState);
        }
    }), {
    name: 'cyrenza-auth',
    partialize: (state)=>({
            user: state.user,
            isAuthenticated: state.isAuthenticated,
            currentTenantId: state.currentTenantId,
            currentWorkspaceId: state.currentWorkspaceId
        })
}), {
    name: 'AuthStore'
}));
const selectUser = (state)=>state.user;
const selectIsAuthenticated = (state)=>state.isAuthenticated;
const selectCurrentWorkspaceId = (state)=>state.currentWorkspaceId;
const selectUserRoles = (state)=>state.user?.roles ?? [];
const selectHasRole = (role)=>(state)=>state.user?.roles.includes(role) ?? false;
// =============================================================================
// AUTH EVENT LISTENER
// =============================================================================
// Listen for auth:logout events from interceptors
if ("TURBOPACK compile-time truthy", 1) {
    window.addEventListener('auth:logout', ()=>{
        useAuthStore.getState().reset();
    });
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/auth/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Auth Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$auth$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/auth/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$auth$2f$authStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/auth/authStore.ts [app-client] (ecmascript)");
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/chat/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Chat Store Types
 * 
 * Comprehensive types for chat state management with 25 SSE events.
 */ __turbopack_context__.s([
    "initialCitationState",
    ()=>initialCitationState,
    "initialReasoningState",
    ()=>initialReasoningState,
    "initialSearchState",
    ()=>initialSearchState,
    "initialStreamingState",
    ()=>initialStreamingState,
    "initialSummaryState",
    ()=>initialSummaryState,
    "initialSystemState",
    ()=>initialSystemState,
    "initialThinkingState",
    ()=>initialThinkingState
]);
const initialThinkingState = {
    isThinking: false,
    phase: null,
    text: null,
    progress: null
};
const initialReasoningState = {
    isStreaming: false,
    type: null,
    content: '',
    chunks: [],
    isExpanded: false
};
const initialSearchState = {
    isSearching: false,
    query: null,
    results: [],
    stats: null
};
const initialSummaryState = {
    isSummarizing: false,
    document_title: null,
    content: '',
    isExpanded: false
};
const initialCitationState = {
    sources: [],
    inlineCitations: new Map(),
    citationMap: [],
    isPanelOpen: false,
    selectedCitation: null
};
const initialSystemState = {
    rateLimitWarning: null,
    contextInfo: null
};
const initialStreamingState = {
    isStreaming: false,
    currentMessageId: null,
    streamedContent: '',
    streamId: null,
    thinking: initialThinkingState,
    reasoning: initialReasoningState,
    plan: null,
    toolCalls: [],
    activeToolId: null,
    search: initialSearchState,
    summary: initialSummaryState,
    citations: initialCitationState,
    artifacts: [],
    streamingArtifactId: null,
    agentRouting: null,
    system: initialSystemState,
    pendingTitle: null
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/agents/agentsStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectActiveExecution",
    ()=>selectActiveExecution,
    "selectActiveExecutions",
    ()=>selectActiveExecutions,
    "selectAgent",
    ()=>selectAgent,
    "selectAgentExecutions",
    ()=>selectAgentExecutions,
    "selectAgentsByIndustry",
    ()=>selectAgentsByIndustry,
    "selectAgentsList",
    ()=>selectAgentsList,
    "selectAvailableAgents",
    ()=>selectAvailableAgents,
    "selectFavoriteAgents",
    ()=>selectFavoriteAgents,
    "selectIsAgentBusy",
    ()=>selectIsAgentBusy,
    "selectSelectedAgent",
    ()=>selectSelectedAgent,
    "useAgentsStore",
    ()=>useAgentsStore
]);
/**
 * Cyrenza Agents Store
 *
 * Manages AI Knowledge Workers (agents) and their executions.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/agents.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    agents: new Map(),
    agentsByIndustry: new Map(),
    selectedAgentId: null,
    favoriteAgentIds: new Set(),
    activeExecutions: new Map(),
    executionHistory: [],
    isLoading: false,
    isExecuting: false,
    error: null
};
const useAgentsStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // FETCH ACTIONS
        // =====================================================================
        fetchAgents: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].list(undefined, 1, 100);
                const agents = new Map();
                const agentsByIndustry = new Map();
                response.items.forEach((apiAgent)=>{
                    const agent = {
                        agent_id: apiAgent.id,
                        name: apiAgent.name,
                        display_name: apiAgent.name,
                        description: apiAgent.description,
                        industry: apiAgent.industry,
                        capabilities: apiAgent.capabilities,
                        input_types: [],
                        output_types: apiAgent.output_types,
                        icon_url: apiAgent.avatar_url,
                        status: apiAgent.status,
                        config: {
                            model: '',
                            temperature: 0.7,
                            max_tokens: 4096,
                            tools: []
                        },
                        metadata: {},
                        created_at: apiAgent.created_at,
                        updated_at: apiAgent.created_at
                    };
                    agents.set(agent.agent_id, agent);
                    // Group by industry
                    const industryAgents = agentsByIndustry.get(agent.industry) || [];
                    industryAgents.push(agent);
                    agentsByIndustry.set(agent.industry, industryAgents);
                });
                set({
                    agents,
                    agentsByIndustry,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchAgentById: async (agentId)=>{
            const { agents } = get();
            // Return cached if available
            const cached = agents.get(agentId);
            if (cached) return cached;
            set({
                isLoading: true
            });
            try {
                const apiAgent = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].get(agentId);
                const agent = {
                    agent_id: apiAgent.id,
                    name: apiAgent.name,
                    display_name: apiAgent.name,
                    description: apiAgent.description,
                    industry: apiAgent.industry,
                    capabilities: apiAgent.capabilities,
                    input_types: [],
                    output_types: apiAgent.output_types,
                    icon_url: apiAgent.avatar_url,
                    status: apiAgent.status,
                    config: {
                        model: '',
                        temperature: 0.7,
                        max_tokens: 4096,
                        tools: []
                    },
                    metadata: {},
                    created_at: apiAgent.created_at,
                    updated_at: apiAgent.created_at
                };
                const newAgents = new Map(agents);
                newAgents.set(agentId, agent);
                set({
                    agents: newAgents,
                    isLoading: false
                });
                return agent;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchAgentsByIndustry: async (industry)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const industryAgentsData = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].getByIndustry(industry);
                const { agents, agentsByIndustry } = get();
                const newAgents = new Map(agents);
                const industryAgents = [];
                industryAgentsData.forEach((apiAgent)=>{
                    const agent = {
                        agent_id: apiAgent.id,
                        name: apiAgent.name,
                        display_name: apiAgent.name,
                        description: apiAgent.description,
                        industry: apiAgent.industry,
                        capabilities: apiAgent.capabilities,
                        input_types: [],
                        output_types: apiAgent.output_types,
                        icon_url: apiAgent.avatar_url,
                        status: apiAgent.status,
                        config: {
                            model: '',
                            temperature: 0.7,
                            max_tokens: 4096,
                            tools: []
                        },
                        metadata: {},
                        created_at: apiAgent.created_at,
                        updated_at: apiAgent.created_at
                    };
                    newAgents.set(agent.agent_id, agent);
                    industryAgents.push(agent);
                });
                const newAgentsByIndustry = new Map(agentsByIndustry);
                newAgentsByIndustry.set(industry, industryAgents);
                set({
                    agents: newAgents,
                    agentsByIndustry: newAgentsByIndustry,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // SELECTION ACTIONS
        // =====================================================================
        selectAgent: (agentId)=>{
            set({
                selectedAgentId: agentId
            });
        },
        toggleFavorite: (agentId)=>{
            const { favoriteAgentIds } = get();
            const newFavorites = new Set(favoriteAgentIds);
            if (newFavorites.has(agentId)) {
                newFavorites.delete(agentId);
            } else {
                newFavorites.add(agentId);
            }
            set({
                favoriteAgentIds: newFavorites
            });
        },
        // =====================================================================
        // EXECUTION ACTIONS
        // =====================================================================
        executeAgent: async (agentId, request)=>{
            set({
                isExecuting: true,
                error: null
            });
            try {
                // Convert input to prompt string if needed
                const promptString = typeof request.input === 'string' ? request.input : JSON.stringify(request.input);
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].execute(agentId, {
                    prompt: promptString,
                    context: request.context,
                    stream: request.stream
                });
                const execution = {
                    execution_id: response.execution_id,
                    agent_id: response.agent_id,
                    conversation_id: undefined,
                    status: response.status,
                    input: request.input,
                    output: response.result ? {
                        result: response.result
                    } : undefined,
                    error: undefined,
                    started_at: response.created_at,
                    completed_at: undefined,
                    duration_ms: undefined
                };
                const { activeExecutions, executionHistory } = get();
                if (execution.status === 'running' || execution.status === 'pending') {
                    const newActiveExecutions = new Map(activeExecutions);
                    newActiveExecutions.set(execution.execution_id, execution);
                    set({
                        activeExecutions: newActiveExecutions,
                        isExecuting: false
                    });
                } else {
                    set({
                        executionHistory: [
                            execution,
                            ...executionHistory
                        ],
                        isExecuting: false
                    });
                }
                // Emit event
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('agent:execution_completed', {
                    agentId,
                    executionId: execution.execution_id
                });
                return execution;
            } catch (error) {
                set({
                    isExecuting: false,
                    error: error.message
                });
                throw error;
            }
        },
        cancelExecution: async (executionId)=>{
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].cancelExecution(executionId);
                const { activeExecutions } = get();
                const newActiveExecutions = new Map(activeExecutions);
                const execution = newActiveExecutions.get(executionId);
                if (execution) {
                    newActiveExecutions.delete(executionId);
                    set({
                        activeExecutions: newActiveExecutions,
                        executionHistory: [
                            {
                                ...execution,
                                status: 'cancelled'
                            },
                            ...get().executionHistory
                        ]
                    });
                }
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        getExecutionStatus: async (executionId)=>{
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].getExecution(executionId);
                const execution = {
                    execution_id: response.execution_id,
                    agent_id: response.agent_id,
                    conversation_id: undefined,
                    status: response.status,
                    input: {},
                    output: response.result ? {
                        result: response.result
                    } : undefined,
                    error: undefined,
                    started_at: response.created_at,
                    completed_at: undefined,
                    duration_ms: undefined
                };
                const { activeExecutions, executionHistory } = get();
                if (execution.status === 'completed' || execution.status === 'failed') {
                    // Move from active to history
                    const newActiveExecutions = new Map(activeExecutions);
                    newActiveExecutions.delete(executionId);
                    set({
                        activeExecutions: newActiveExecutions,
                        executionHistory: [
                            execution,
                            ...executionHistory
                        ]
                    });
                } else {
                    // Update active execution
                    const newActiveExecutions = new Map(activeExecutions);
                    newActiveExecutions.set(executionId, execution);
                    set({
                        activeExecutions: newActiveExecutions
                    });
                }
                return execution;
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState)
    }), {
    name: 'cyrenza-agents',
    partialize: (state)=>({
            favoriteAgentIds: Array.from(state.favoriteAgentIds)
        }),
    merge: (persisted, current)=>({
            ...current,
            ...persisted,
            favoriteAgentIds: new Set(persisted?.favoriteAgentIds || [])
        })
}), {
    name: 'AgentsStore'
}));
const selectAgent = (agentId)=>(state)=>state.agents.get(agentId);
const selectAgentsList = (state)=>Array.from(state.agents.values());
const selectSelectedAgent = (state)=>{
    if (!state.selectedAgentId) return null;
    return state.agents.get(state.selectedAgentId) || null;
};
const selectAgentsByIndustry = (industry)=>(state)=>state.agentsByIndustry.get(industry) || [];
const selectFavoriteAgents = (state)=>Array.from(state.agents.values()).filter((agent)=>state.favoriteAgentIds.has(agent.agent_id));
const selectAvailableAgents = (state)=>Array.from(state.agents.values()).filter((agent)=>agent.status === 'available');
const selectActiveExecution = (executionId)=>(state)=>state.activeExecutions.get(executionId);
const selectActiveExecutions = (state)=>Array.from(state.activeExecutions.values());
const selectAgentExecutions = (agentId)=>(state)=>state.executionHistory.filter((exec)=>exec.agent_id === agentId);
const selectIsAgentBusy = (agentId)=>(state)=>Array.from(state.activeExecutions.values()).some((exec)=>exec.agent_id === agentId);
// =============================================================================
// EVENT LISTENERS
// =============================================================================
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('workspace:changed', ()=>{
    useAgentsStore.getState().reset();
});
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useAgentsStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/ui/uiStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectCommandPalette",
    ()=>selectCommandPalette,
    "selectIsCommandPaletteOpen",
    ()=>selectIsCommandPaletteOpen,
    "selectIsDarkMode",
    ()=>selectIsDarkMode,
    "selectIsGlobalLoading",
    ()=>selectIsGlobalLoading,
    "selectIsModalOpen",
    ()=>selectIsModalOpen,
    "selectIsPanelOpen",
    ()=>selectIsPanelOpen,
    "selectIsSidebarCollapsed",
    ()=>selectIsSidebarCollapsed,
    "selectModal",
    ()=>selectModal,
    "selectNotifications",
    ()=>selectNotifications,
    "selectPanel",
    ()=>selectPanel,
    "selectResolvedTheme",
    ()=>selectResolvedTheme,
    "selectSidebar",
    ()=>selectSidebar,
    "selectTheme",
    ()=>selectTheme,
    "selectToasts",
    ()=>selectToasts,
    "useUIStore",
    ()=>useUIStore
]);
/**
 * Cyrenza UI Store
 *
 * Manages UI state: theme, sidebar, panels, modals, notifications.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    theme: 'system',
    resolvedTheme: 'light',
    sidebar: {
        isCollapsed: false,
        width: 280,
        activeSection: null
    },
    panels: new Map(),
    modals: new Map(),
    commandPalette: {
        isOpen: false,
        query: ''
    },
    notifications: [],
    toasts: [],
    isGlobalLoading: false,
    globalLoadingMessage: undefined,
    focusedElementId: null,
    navigation: {
        currentRoute: 'session',
        currentPage: null,
        breadcrumbTrail: [],
        breadcrumbResetTrigger: 0
    },
    workspaceUI: {
        currentAIEmployee: null,
        currentProject: null,
        currentWorkspace: null,
        canvasTitle: '',
        currentCanvasType: null,
        currentWorkflowName: '',
        showTaskView: false,
        showQuickTask: false,
        activeTask: null,
        isTaskRunning: false,
        showDocPanel: false,
        docPanelContent: '',
        docPanelWidth: 400,
        docPanelDragging: false,
        showCitationPanel: false,
        showSidebarWithPanels: false,
        selectedCitation: null,
        selectedDocument: null,
        showImportModal: false,
        showBillingModal: false,
        sidebarHidden: false,
        workspaceViewMode: 'all'
    }
};
// =============================================================================
// HELPERS
// =============================================================================
function generateId() {
    return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
function getSystemTheme() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function resolveTheme(theme) {
    if (theme === 'system') {
        return getSystemTheme();
    }
    return theme;
}
const useUIStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // THEME ACTIONS
        // =====================================================================
        setTheme: (theme)=>{
            const resolvedTheme = resolveTheme(theme);
            set({
                theme,
                resolvedTheme
            });
            // Apply to document
            if (typeof document !== 'undefined') {
                document.documentElement.classList.remove('light', 'dark');
                document.documentElement.classList.add(resolvedTheme);
            }
        },
        // =====================================================================
        // SIDEBAR ACTIONS
        // =====================================================================
        toggleSidebar: ()=>{
            const { sidebar } = get();
            set({
                sidebar: {
                    ...sidebar,
                    isCollapsed: !sidebar.isCollapsed
                }
            });
        },
        setSidebarCollapsed: (collapsed)=>{
            const { sidebar } = get();
            set({
                sidebar: {
                    ...sidebar,
                    isCollapsed: collapsed
                }
            });
        },
        setSidebarWidth: (width)=>{
            const { sidebar } = get();
            set({
                sidebar: {
                    ...sidebar,
                    width: Math.max(200, Math.min(400, width))
                }
            });
        },
        setSidebarSection: (section)=>{
            const { sidebar } = get();
            set({
                sidebar: {
                    ...sidebar,
                    activeSection: section
                }
            });
        },
        // =====================================================================
        // PANEL ACTIONS
        // =====================================================================
        openPanel: (id, position = 'right')=>{
            const { panels } = get();
            const existing = panels.get(id);
            const panel = existing ? {
                ...existing,
                isOpen: true
            } : {
                id,
                position,
                isOpen: true,
                width: position === 'right' || position === 'left' ? 400 : undefined,
                height: position === 'bottom' ? 300 : undefined,
                minWidth: 300,
                minHeight: 200
            };
            const newPanels = new Map(panels);
            newPanels.set(id, panel);
            set({
                panels: newPanels
            });
        },
        closePanel: (id)=>{
            const { panels } = get();
            const panel = panels.get(id);
            if (panel) {
                const newPanels = new Map(panels);
                newPanels.set(id, {
                    ...panel,
                    isOpen: false
                });
                set({
                    panels: newPanels
                });
            }
        },
        togglePanel: (id)=>{
            const { panels } = get();
            const panel = panels.get(id);
            if (panel) {
                const newPanels = new Map(panels);
                newPanels.set(id, {
                    ...panel,
                    isOpen: !panel.isOpen
                });
                set({
                    panels: newPanels
                });
            } else {
                get().openPanel(id);
            }
        },
        resizePanel: (id, dimension)=>{
            const { panels } = get();
            const panel = panels.get(id);
            if (panel) {
                const newPanels = new Map(panels);
                newPanels.set(id, {
                    ...panel,
                    width: dimension.width ?? panel.width,
                    height: dimension.height ?? panel.height
                });
                set({
                    panels: newPanels
                });
            }
        },
        // =====================================================================
        // MODAL ACTIONS
        // =====================================================================
        openModal: (type, props)=>{
            const { modals } = get();
            const newModals = new Map(modals);
            newModals.set(type, {
                type,
                isOpen: true,
                props
            });
            set({
                modals: newModals
            });
        },
        closeModal: (type)=>{
            const { modals } = get();
            const modal = modals.get(type);
            if (modal) {
                const newModals = new Map(modals);
                newModals.set(type, {
                    ...modal,
                    isOpen: false
                });
                set({
                    modals: newModals
                });
            }
        },
        closeAllModals: ()=>{
            const { modals } = get();
            const newModals = new Map(modals);
            newModals.forEach((modal, type)=>{
                newModals.set(type, {
                    ...modal,
                    isOpen: false
                });
            });
            set({
                modals: newModals
            });
        },
        // =====================================================================
        // COMMAND PALETTE ACTIONS
        // =====================================================================
        openCommandPalette: (context)=>{
            set({
                commandPalette: {
                    isOpen: true,
                    query: '',
                    context
                }
            });
        },
        closeCommandPalette: ()=>{
            set({
                commandPalette: {
                    isOpen: false,
                    query: '',
                    context: undefined
                }
            });
        },
        setCommandPaletteQuery: (query)=>{
            const { commandPalette } = get();
            set({
                commandPalette: {
                    ...commandPalette,
                    query
                }
            });
        },
        // =====================================================================
        // NOTIFICATION ACTIONS
        // =====================================================================
        addNotification: (notification)=>{
            const id = generateId();
            const { notifications } = get();
            const newNotification = {
                ...notification,
                id,
                duration: notification.duration ?? 5000
            };
            set({
                notifications: [
                    ...notifications,
                    newNotification
                ]
            });
            // Auto-remove after duration
            if (newNotification.duration && newNotification.duration > 0) {
                setTimeout(()=>{
                    get().removeNotification(id);
                }, newNotification.duration);
            }
            return id;
        },
        removeNotification: (id)=>{
            const { notifications } = get();
            set({
                notifications: notifications.filter((n)=>n.id !== id)
            });
        },
        clearNotifications: ()=>{
            set({
                notifications: []
            });
        },
        // =====================================================================
        // TOAST ACTIONS
        // =====================================================================
        showToast: (message, type = 'info', duration = 3000)=>{
            const id = generateId();
            const { toasts } = get();
            const toast = {
                id,
                message,
                type,
                duration
            };
            set({
                toasts: [
                    ...toasts,
                    toast
                ]
            });
            // Auto-remove
            setTimeout(()=>{
                get().hideToast(id);
            }, duration);
            return id;
        },
        hideToast: (id)=>{
            const { toasts } = get();
            set({
                toasts: toasts.filter((t)=>t.id !== id)
            });
        },
        // =====================================================================
        // GLOBAL LOADING
        // =====================================================================
        setGlobalLoading: (loading, message)=>{
            set({
                isGlobalLoading: loading,
                globalLoadingMessage: loading ? message : undefined
            });
        },
        // =====================================================================
        // FOCUS
        // =====================================================================
        setFocusedElement: (id)=>{
            set({
                focusedElementId: id
            });
        },
        // =====================================================================
        // SIDEBAR HIDDEN
        // =====================================================================
        toggleSidebarHidden: ()=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    sidebarHidden: !workspaceUI.sidebarHidden
                }
            });
        },
        setSidebarHidden: (hidden)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    sidebarHidden: hidden
                }
            });
        },
        // =====================================================================
        // NAVIGATION ACTIONS
        // =====================================================================
        setCurrentRoute: (route)=>{
            const { navigation } = get();
            set({
                navigation: {
                    ...navigation,
                    currentRoute: route
                }
            });
        },
        setCurrentPage: (page)=>{
            const { navigation } = get();
            set({
                navigation: {
                    ...navigation,
                    currentPage: page
                }
            });
        },
        setBreadcrumbTrail: (trail)=>{
            const { navigation } = get();
            set({
                navigation: {
                    ...navigation,
                    breadcrumbTrail: trail
                }
            });
        },
        triggerBreadcrumbReset: ()=>{
            const { navigation } = get();
            set({
                navigation: {
                    ...navigation,
                    breadcrumbResetTrigger: navigation.breadcrumbResetTrigger + 1,
                    breadcrumbTrail: []
                }
            });
        },
        // =====================================================================
        // WORKSPACE UI ACTIONS
        // =====================================================================
        setCurrentAIEmployee: (id)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    currentAIEmployee: id
                }
            });
        },
        setCurrentProject: (id)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    currentProject: id
                }
            });
        },
        setCurrentWorkspace: (id)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    currentWorkspace: id
                }
            });
        },
        setCanvasTitle: (title)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    canvasTitle: title
                }
            });
        },
        setCurrentCanvasType: (type)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    currentCanvasType: type
                }
            });
        },
        setWorkflowName: (name)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    currentWorkflowName: name
                }
            });
        },
        setShowTaskView: (show)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    showTaskView: show
                }
            });
        },
        setShowQuickTask: (show)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    showQuickTask: show
                }
            });
        },
        setActiveTask: (task)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    activeTask: task
                }
            });
        },
        setIsTaskRunning: (running)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    isTaskRunning: running
                }
            });
        },
        createTaskFromChat: (_data)=>{
            // Placeholder for task creation logic
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    showQuickTask: true
                }
            });
        },
        setShowDocPanel: (show)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    showDocPanel: show
                }
            });
        },
        setDocPanelContent: (content)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    docPanelContent: content
                }
            });
        },
        updateDocPanelContent: (content)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    docPanelContent: content
                }
            });
        },
        setDocPanelWidth: (width)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    docPanelWidth: width
                }
            });
        },
        setDocPanelDragging: (dragging)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    docPanelDragging: dragging
                }
            });
        },
        setShowCitationPanel: (show)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    showCitationPanel: show
                }
            });
        },
        setSelectedCitation: (citation)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    selectedCitation: citation
                }
            });
        },
        setSelectedDocument: (document1)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    selectedDocument: document1
                }
            });
        },
        openCitationPanel: (citation)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    selectedCitation: citation,
                    showCitationPanel: true
                }
            });
        },
        openDocPanel: (document1)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    selectedDocument: document1,
                    docPanelContent: document1.content,
                    showDocPanel: true
                }
            });
        },
        setShowSidebarWithPanels: (show)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    showSidebarWithPanels: show
                }
            });
        },
        setShowImportModal: (show)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    showImportModal: show
                }
            });
        },
        closeImportModal: ()=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    showImportModal: false
                }
            });
        },
        setShowBillingModal: (show)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    showBillingModal: show
                }
            });
        },
        closeBillingModal: ()=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    showBillingModal: false
                }
            });
        },
        setWorkspaceViewMode: (mode)=>{
            const { workspaceUI } = get();
            set({
                workspaceUI: {
                    ...workspaceUI,
                    workspaceViewMode: mode
                }
            });
        },
        // =====================================================================
        // RESET
        // =====================================================================
        reset: ()=>set(initialState)
    }), {
    name: 'cyrenza-ui',
    partialize: (state)=>({
            theme: state.theme,
            sidebar: {
                isCollapsed: state.sidebar.isCollapsed,
                width: state.sidebar.width
            }
        }),
    merge: (persisted, current)=>{
        const persistedData = persisted;
        const theme = persistedData.theme || current.theme;
        return {
            ...current,
            theme,
            resolvedTheme: resolveTheme(theme),
            sidebar: {
                ...current.sidebar,
                isCollapsed: persistedData.sidebar?.isCollapsed ?? current.sidebar.isCollapsed,
                width: persistedData.sidebar?.width ?? current.sidebar.width
            }
        };
    }
}), {
    name: 'UIStore'
}));
const selectTheme = (state)=>state.theme;
const selectResolvedTheme = (state)=>state.resolvedTheme;
const selectIsDarkMode = (state)=>state.resolvedTheme === 'dark';
const selectSidebar = (state)=>state.sidebar;
const selectIsSidebarCollapsed = (state)=>state.sidebar.isCollapsed;
const selectPanel = (id)=>(state)=>state.panels.get(id);
const selectIsPanelOpen = (id)=>(state)=>state.panels.get(id)?.isOpen ?? false;
const selectModal = (type)=>(state)=>state.modals.get(type);
const selectIsModalOpen = (type)=>(state)=>state.modals.get(type)?.isOpen ?? false;
const selectCommandPalette = (state)=>state.commandPalette;
const selectIsCommandPaletteOpen = (state)=>state.commandPalette.isOpen;
const selectNotifications = (state)=>state.notifications;
const selectToasts = (state)=>state.toasts;
const selectIsGlobalLoading = (state)=>state.isGlobalLoading;
// =============================================================================
// SYSTEM THEME LISTENER
// =============================================================================
if ("TURBOPACK compile-time truthy", 1) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', ()=>{
        const { theme } = useUIStore.getState();
        if (theme === 'system') {
            useUIStore.getState().setTheme('system');
        }
    });
    // Apply theme on load
    const { theme, resolvedTheme } = useUIStore.getState();
    document.documentElement.classList.add(resolveTheme(theme) || resolvedTheme);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/workflows/workflowsStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectActiveRuns",
    ()=>selectActiveRuns,
    "selectActiveRunsList",
    ()=>selectActiveRunsList,
    "selectActiveTemplates",
    ()=>selectActiveTemplates,
    "selectActiveWorkflows",
    ()=>selectActiveWorkflows,
    "selectCurrentRun",
    ()=>selectCurrentRun,
    "selectCurrentRunMessages",
    ()=>selectCurrentRunMessages,
    "selectCurrentTemplate",
    ()=>selectCurrentTemplate,
    "selectCurrentWorkflow",
    ()=>selectCurrentWorkflow,
    "selectHasActiveRuns",
    ()=>selectHasActiveRuns,
    "selectIsStreaming",
    ()=>selectIsStreaming,
    "selectPendingCheckpointsList",
    ()=>selectPendingCheckpointsList,
    "selectRunsList",
    ()=>selectRunsList,
    "selectTemplatesList",
    ()=>selectTemplatesList,
    "selectWorkflowRuns",
    ()=>selectWorkflowRuns,
    "selectWorkflowsList",
    ()=>selectWorkflowsList,
    "useWorkflowsStore",
    ()=>useWorkflowsStore
]);
/**
 * Cyrenza Prompt-Based Workflows Store
 *
 * Manages the conversational, human-supervised AI work execution system.
 * This is NOT a traditional workflow builder - it uses natural language
 * and AI-driven execution with human checkpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/workflows.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/ui/uiStore.ts [app-client] (ecmascript)");
;
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialStreamingState = {
    isStreaming: false,
    currentRunId: null,
    streamedContent: '',
    thinking: null,
    currentAgent: undefined,
    streamingArtifact: undefined
};
const initialState = {
    templates: new Map(),
    runs: new Map(),
    messagesByRun: new Map(),
    activeRuns: new Set(),
    pendingCheckpoints: new Map(),
    currentTemplateId: null,
    currentRunId: null,
    streaming: initialStreamingState,
    isLoading: false,
    isSaving: false,
    isRunning: false,
    isSendingMessage: false,
    error: null
};
const useWorkflowsStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // TEMPLATE ACTIONS
        // =====================================================================
        fetchTemplates: async (industry)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].list(industry);
                const templates = new Map();
                if (response?.items && Array.isArray(response.items)) {
                    response.items.forEach((template)=>{
                        templates.set(template.template_id, template);
                    });
                }
                set({
                    templates,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                console.warn('Failed to fetch workflow templates:', error);
            }
        },
        fetchTemplate: async (templateId)=>{
            const { templates } = get();
            set({
                isLoading: true
            });
            try {
                const template = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].get(templateId);
                const newTemplates = new Map(templates);
                newTemplates.set(templateId, template);
                set({
                    templates: newTemplates,
                    isLoading: false
                });
                return template;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        createTemplate: async (request)=>{
            set({
                isSaving: true,
                error: null
            });
            try {
                const template = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].create(request);
                const { templates } = get();
                const newTemplates = new Map(templates);
                newTemplates.set(template.template_id, template);
                set({
                    templates: newTemplates,
                    currentTemplateId: template.template_id,
                    isSaving: false
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:template_created', {
                    templateId: template.template_id
                });
                return template;
            } catch (error) {
                set({
                    isSaving: false,
                    error: error.message
                });
                throw error;
            }
        },
        updateTemplate: async (templateId, request)=>{
            const { templates } = get();
            const template = templates.get(templateId);
            if (!template) return;
            // Optimistic update
            const updatedTemplate = {
                ...template,
                ...request,
                updated_at: new Date().toISOString()
            };
            const newTemplates = new Map(templates);
            newTemplates.set(templateId, updatedTemplate);
            set({
                templates: newTemplates,
                isSaving: true
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].update(templateId, request);
                set({
                    isSaving: false
                });
            } catch (error) {
                // Rollback
                set({
                    templates,
                    isSaving: false
                });
                throw error;
            }
        },
        deleteTemplate: async (templateId)=>{
            const { templates, currentTemplateId } = get();
            // Optimistic delete
            const newTemplates = new Map(templates);
            newTemplates.delete(templateId);
            set({
                templates: newTemplates,
                currentTemplateId: currentTemplateId === templateId ? null : currentTemplateId
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].delete(templateId);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:template_deleted', {
                    templateId
                });
            } catch (error) {
                // Rollback
                set({
                    templates,
                    currentTemplateId
                });
                throw error;
            }
        },
        publishTemplate: async (templateId)=>{
            const { templates } = get();
            const template = templates.get(templateId);
            if (!template) return;
            try {
                const updatedTemplate = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].publish(templateId);
                const newTemplates = new Map(templates);
                newTemplates.set(templateId, updatedTemplate);
                set({
                    templates: newTemplates
                });
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // RUN ACTIONS
        // =====================================================================
        startRun: async (request)=>{
            set({
                isRunning: true,
                error: null
            });
            try {
                const run = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].start(request);
                const { runs, activeRuns, messagesByRun } = get();
                const newRuns = new Map(runs);
                newRuns.set(run.run_id, run);
                const newActiveRuns = new Set(activeRuns);
                newActiveRuns.add(run.run_id);
                const newMessagesByRun = new Map(messagesByRun);
                newMessagesByRun.set(run.run_id, run.messages || []);
                set({
                    runs: newRuns,
                    activeRuns: newActiveRuns,
                    messagesByRun: newMessagesByRun,
                    currentRunId: run.run_id,
                    isRunning: false
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:run_started', {
                    workflowId: request.template_id,
                    runId: run.run_id
                });
                return run;
            } catch (error) {
                set({
                    isRunning: false,
                    error: error.message
                });
                throw error;
            }
        },
        /**
       * Start a workflow run and navigate to Session view
       * This is the primary action for launching a workflow from the Workflows page
       */ startWorkflowAndNavigate: async (templateId, title)=>{
            const { templates } = get();
            const template = templates.get(templateId);
            // Start the run
            const run = await get().startRun({
                template_id: templateId,
                title: title || template?.name || 'Workflow Run'
            });
            // Navigate to Session view
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUIStore"].getState().setCurrentRoute('session');
            return run;
        },
        /**
       * Clear current workflow run context (when exiting workflow mode)
       */ clearCurrentRun: ()=>{
            set({
                currentRunId: null,
                streaming: initialStreamingState
            });
        },
        fetchRuns: async (templateId)=>{
            set({
                isLoading: true
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].list(templateId);
                const { runs } = get();
                const newRuns = new Map(runs);
                if (response?.items && Array.isArray(response.items)) {
                    response.items.forEach((run)=>{
                        newRuns.set(run.run_id, run);
                    });
                }
                set({
                    runs: newRuns,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchRun: async (runId)=>{
            try {
                const run = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].get(runId);
                const { runs, messagesByRun } = get();
                const newRuns = new Map(runs);
                newRuns.set(runId, run);
                const newMessagesByRun = new Map(messagesByRun);
                newMessagesByRun.set(runId, run.messages || []);
                set({
                    runs: newRuns,
                    messagesByRun: newMessagesByRun
                });
                return run;
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        pauseRun: async (runId)=>{
            try {
                const run = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].pause(runId);
                const { runs, activeRuns } = get();
                const newRuns = new Map(runs);
                newRuns.set(runId, run);
                const newActiveRuns = new Set(activeRuns);
                newActiveRuns.delete(runId);
                set({
                    runs: newRuns,
                    activeRuns: newActiveRuns
                });
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        resumeRun: async (runId)=>{
            try {
                const run = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].resume(runId);
                const { runs, activeRuns } = get();
                const newRuns = new Map(runs);
                newRuns.set(runId, run);
                const newActiveRuns = new Set(activeRuns);
                newActiveRuns.add(runId);
                set({
                    runs: newRuns,
                    activeRuns: newActiveRuns
                });
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        cancelRun: async (runId)=>{
            try {
                const run = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].cancel(runId);
                const { runs, activeRuns } = get();
                const newRuns = new Map(runs);
                newRuns.set(runId, run);
                const newActiveRuns = new Set(activeRuns);
                newActiveRuns.delete(runId);
                set({
                    runs: newRuns,
                    activeRuns: newActiveRuns
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:run_cancelled', {
                    workflowId: run.template_id,
                    runId
                });
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // MESSAGE ACTIONS (Conversational)
        // =====================================================================
        sendMessage: async (runId, request)=>{
            set({
                isSendingMessage: true,
                error: null
            });
            // Add user message optimistically
            const userMessage = {
                message_id: `temp-${Date.now()}`,
                run_id: runId,
                role: 'user',
                content: request.message,
                created_at: new Date().toISOString()
            };
            const { messagesByRun } = get();
            const currentMessages = messagesByRun.get(runId) || [];
            const newMessagesByRun = new Map(messagesByRun);
            newMessagesByRun.set(runId, [
                ...currentMessages,
                userMessage
            ]);
            set({
                messagesByRun: newMessagesByRun
            });
            // Start streaming state
            get().startStream(runId);
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].sendMessage(runId, request);
                // Create assistant message from response
                const assistantMessage = {
                    message_id: `msg-${Date.now()}`,
                    run_id: runId,
                    role: 'assistant',
                    content: response.text,
                    components: response.components,
                    checkpoint: response.checkpoint,
                    phase_outputs: response.phase_outputs,
                    artifacts: response.artifacts,
                    created_at: new Date().toISOString()
                };
                // Update messages
                const updatedMessages = get().messagesByRun.get(runId) || [];
                const finalMessages = [
                    ...updatedMessages,
                    assistantMessage
                ];
                const finalMessagesByRun = new Map(get().messagesByRun);
                finalMessagesByRun.set(runId, finalMessages);
                // Update run state if there's a checkpoint
                if (response.checkpoint) {
                    const { pendingCheckpoints } = get();
                    const newPendingCheckpoints = new Map(pendingCheckpoints);
                    newPendingCheckpoints.set(response.checkpoint.checkpoint_id, response.checkpoint);
                    set({
                        pendingCheckpoints: newPendingCheckpoints
                    });
                }
                // Update run status
                const { runs } = get();
                const run = runs.get(runId);
                if (run) {
                    const updatedRun = {
                        ...run,
                        status: response.completed ? 'completed' : response.awaiting_checkpoint ? 'awaiting_input' : 'in_progress'
                    };
                    const newRuns = new Map(runs);
                    newRuns.set(runId, updatedRun);
                    set({
                        runs: newRuns
                    });
                }
                set({
                    messagesByRun: finalMessagesByRun,
                    isSendingMessage: false
                });
                get().finalizeStream();
                if (response.completed) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:run_completed', {
                        workflowId: run?.template_id || '',
                        runId
                    });
                }
            } catch (error) {
                set({
                    isSendingMessage: false,
                    error: error.message
                });
                get().finalizeStream();
                throw error;
            }
        },
        // =====================================================================
        // CHECKPOINT ACTIONS
        // =====================================================================
        fetchPendingCheckpoints: async ()=>{
            try {
                const checkpoints = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowCheckpointsApi"].getPending();
                const pendingCheckpoints = new Map();
                checkpoints.forEach((checkpoint)=>{
                    pendingCheckpoints.set(checkpoint.checkpoint_id, checkpoint);
                });
                set({
                    pendingCheckpoints
                });
            } catch (error) {
                console.warn('Failed to fetch pending checkpoints:', error);
            }
        },
        respondToCheckpoint: async (runId, checkpointId, request)=>{
            try {
                const run = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowCheckpointsApi"].respond(runId, checkpointId, request);
                const { runs, pendingCheckpoints } = get();
                const newRuns = new Map(runs);
                newRuns.set(runId, run);
                const newPendingCheckpoints = new Map(pendingCheckpoints);
                newPendingCheckpoints.delete(checkpointId);
                set({
                    runs: newRuns,
                    pendingCheckpoints: newPendingCheckpoints
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workflow:checkpoint_responded', {
                    runId,
                    checkpointId
                });
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // EDITOR ACTIONS
        // =====================================================================
        selectTemplate: (templateId)=>{
            set({
                currentTemplateId: templateId,
                currentRunId: null
            });
            if (templateId) {
                const { templates } = get();
                if (!templates.has(templateId)) {
                    get().fetchTemplate(templateId);
                }
            }
        },
        selectRun: (runId)=>{
            set({
                currentRunId: runId
            });
            if (runId) {
                const { runs, messagesByRun } = get();
                if (!runs.has(runId)) {
                    get().fetchRun(runId);
                } else if (!messagesByRun.has(runId)) {
                    // Fetch messages for this run
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].getMessages(runId).then((messages)=>{
                        const newMessagesByRun = new Map(get().messagesByRun);
                        newMessagesByRun.set(runId, messages);
                        set({
                            messagesByRun: newMessagesByRun
                        });
                    });
                }
            }
        },
        // =====================================================================
        // STREAMING ACTIONS
        // =====================================================================
        appendStreamChunk: (chunk)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        streamedContent: state.streaming.streamedContent + chunk
                    }
                }));
        },
        setThinking: (thinking)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        thinking
                    }
                }));
        },
        setStreamingAgent: (agent)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        currentAgent: agent
                    }
                }));
        },
        startArtifactStream: (artifact)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        streamingArtifact: {
                            ...artifact,
                            content: ''
                        }
                    }
                }));
        },
        appendArtifactToken: (token)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        streamingArtifact: state.streaming.streamingArtifact ? {
                            ...state.streaming.streamingArtifact,
                            content: state.streaming.streamingArtifact.content + token
                        } : undefined
                    }
                }));
        },
        finalizeArtifact: ()=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        streamingArtifact: undefined
                    }
                }));
        },
        startStream: (runId)=>{
            set({
                streaming: {
                    isStreaming: true,
                    currentRunId: runId,
                    streamedContent: '',
                    thinking: null,
                    currentAgent: undefined,
                    streamingArtifact: undefined
                }
            });
        },
        finalizeStream: ()=>{
            set({
                streaming: initialStreamingState
            });
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState)
    }), {
    name: 'WorkflowsStore'
}));
const selectTemplatesList = (state)=>Array.from(state.templates.values());
const selectActiveTemplates = (state)=>Array.from(state.templates.values()).filter((t)=>t.status === 'active');
const selectCurrentTemplate = (state)=>{
    if (!state.currentTemplateId) return null;
    return state.templates.get(state.currentTemplateId) || null;
};
const selectRunsList = (state)=>Array.from(state.runs.values());
const selectActiveRunsList = (state)=>Array.from(state.runs.values()).filter((r)=>state.activeRuns.has(r.run_id));
const selectCurrentRun = (state)=>{
    if (!state.currentRunId) return null;
    return state.runs.get(state.currentRunId) || null;
};
const selectCurrentRunMessages = (state)=>{
    if (!state.currentRunId) return [];
    return state.messagesByRun.get(state.currentRunId) || [];
};
const selectPendingCheckpointsList = (state)=>Array.from(state.pendingCheckpoints.values());
const selectHasActiveRuns = (state)=>state.activeRuns.size > 0;
const selectIsStreaming = (state)=>state.streaming.isStreaming;
const selectWorkflowsList = selectTemplatesList;
const selectActiveWorkflows = selectActiveTemplates;
const selectCurrentWorkflow = selectCurrentTemplate;
const selectWorkflowRuns = (_workflowId)=>(state)=>Array.from(state.runs.values()).filter((r)=>r.template_id === _workflowId);
const selectActiveRuns = selectActiveRunsList;
// =============================================================================
// EVENT LISTENERS
// =============================================================================
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('workspace:changed', ()=>{
    useWorkflowsStore.getState().reset();
});
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useWorkflowsStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/vault/vaultStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectBreadcrumbs",
    ()=>selectBreadcrumbs,
    "selectCurrentFiles",
    ()=>selectCurrentFiles,
    "selectCurrentFolder",
    ()=>selectCurrentFolder,
    "selectHasSelection",
    ()=>selectHasSelection,
    "selectSelectionCount",
    ()=>selectSelectionCount,
    "selectUploadProgress",
    ()=>selectUploadProgress,
    "useVaultStore",
    ()=>useVaultStore
]);
/**
 * Cyrenza Vault Store
 *
 * Manages secure document storage with folders and files.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/vault.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    folders: new Map(),
    rootFolders: [],
    currentFolderId: null,
    files: new Map(),
    filesByFolder: new Map(),
    selectedFileIds: new Set(),
    selectedFolderIds: new Set(),
    uploads: new Map(),
    recentImports: [],
    connectedSources: [],
    isDragging: false,
    urlInput: '',
    isImportingUrl: false,
    isLoading: false,
    isUploading: false,
    error: null
};
// =============================================================================
// HELPERS
// =============================================================================
// Helper to map API Folder to store VaultFolder
function mapApiFolder(apiFolder) {
    return {
        folder_id: apiFolder.folder_id,
        workspace_id: undefined,
        name: apiFolder.name,
        parent_folder_id: apiFolder.parent_id || null,
        path: apiFolder.path,
        item_count: apiFolder.file_count + (apiFolder.subfolder_count || 0),
        size_bytes: undefined,
        created_at: apiFolder.created_at,
        updated_at: apiFolder.updated_at,
        metadata: apiFolder.description ? {
            description: apiFolder.description
        } : undefined
    };
}
// Helper to map API VaultFile to store VaultFile
function mapApiFile(apiFile) {
    return {
        file_id: apiFile.id,
        folder_id: apiFile.folder_id,
        workspace_id: undefined,
        name: apiFile.name,
        mime_type: apiFile.mime_type,
        size_bytes: apiFile.size,
        status: 'ready',
        url: apiFile.url,
        thumbnail_url: undefined,
        created_at: apiFile.created_at,
        updated_at: apiFile.updated_at,
        uploaded_by: undefined,
        metadata: apiFile.metadata
    };
}
const useVaultStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // FOLDER ACTIONS
        // =====================================================================
        fetchFolders: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].listFolders();
                const folders = new Map();
                const rootFolders = [];
                // Backend returns { folders: [...], total: n }
                response.folders.forEach((apiFolder)=>{
                    const folder = mapApiFolder(apiFolder);
                    folders.set(folder.folder_id, folder);
                    if (!folder.parent_folder_id) {
                        rootFolders.push(folder);
                    }
                });
                set({
                    folders,
                    rootFolders,
                    isLoading: false
                });
            } catch (error) {
                console.warn('[VaultStore] Failed to fetch folders:', error);
                set({
                    isLoading: false,
                    error: error.message
                });
            // Don't throw - gracefully handle missing folders endpoint
            }
        },
        fetchFolderContents: async (folderId)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const [folderResponse, filesResponse] = await Promise.all([
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].getFolder(folderId),
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].listFiles(folderId)
                ]);
                const { folders, files, filesByFolder } = get();
                const newFolders = new Map(folders);
                const newFiles = new Map(files);
                const newFilesByFolder = new Map(filesByFolder);
                // Update folder - getFolder returns Folder directly
                const folder = mapApiFolder(folderResponse);
                newFolders.set(folderId, folder);
                // Update files
                const folderFiles = [];
                filesResponse.items.forEach((apiFile)=>{
                    const file = mapApiFile(apiFile);
                    newFiles.set(file.file_id, file);
                    folderFiles.push(file);
                });
                newFilesByFolder.set(folderId, folderFiles);
                set({
                    folders: newFolders,
                    files: newFiles,
                    filesByFolder: newFilesByFolder,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        createFolder: async (name, parentFolderId)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].createFolder({
                    name,
                    parent_id: parentFolderId
                });
                // createFolder returns FolderResponse with folder property
                const folder = mapApiFolder(response.folder);
                const { folders, rootFolders } = get();
                const newFolders = new Map(folders);
                newFolders.set(folder.folder_id, folder);
                const newRootFolders = !parentFolderId ? [
                    ...rootFolders,
                    folder
                ] : rootFolders;
                set({
                    folders: newFolders,
                    rootFolders: newRootFolders,
                    isLoading: false
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('vault:folder_created', {
                    folderId: folder.folder_id
                });
                return folder;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        renameFolder: async (folderId, name)=>{
            const { folders, rootFolders } = get();
            const folder = folders.get(folderId);
            if (!folder) return;
            // Optimistic update
            const newFolders = new Map(folders);
            newFolders.set(folderId, {
                ...folder,
                name
            });
            const newRootFolders = rootFolders.map((f)=>f.folder_id === folderId ? {
                    ...f,
                    name
                } : f);
            set({
                folders: newFolders,
                rootFolders: newRootFolders
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].renameFolder(folderId, name);
            } catch (error) {
                // Rollback
                set({
                    folders,
                    rootFolders
                });
                throw error;
            }
        },
        deleteFolder: async (folderId)=>{
            const { folders, rootFolders, currentFolderId } = get();
            // Optimistic delete
            const newFolders = new Map(folders);
            newFolders.delete(folderId);
            const newRootFolders = rootFolders.filter((f)=>f.folder_id !== folderId);
            set({
                folders: newFolders,
                rootFolders: newRootFolders,
                currentFolderId: currentFolderId === folderId ? null : currentFolderId
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].deleteFolder(folderId);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('vault:folder_deleted', {
                    folderId
                });
            } catch (error) {
                // Rollback
                set({
                    folders,
                    rootFolders,
                    currentFolderId
                });
                throw error;
            }
        },
        moveFolder: async (folderId, newParentId)=>{
            const { folders, rootFolders } = get();
            const folder = folders.get(folderId);
            if (!folder) return;
            // Optimistic update
            const updatedFolder = {
                ...folder,
                parent_folder_id: newParentId
            };
            const newFolders = new Map(folders);
            newFolders.set(folderId, updatedFolder);
            let newRootFolders = [
                ...rootFolders
            ];
            if (newParentId === null && !rootFolders.find((f)=>f.folder_id === folderId)) {
                newRootFolders = [
                    ...rootFolders,
                    updatedFolder
                ];
            } else if (newParentId !== null) {
                newRootFolders = rootFolders.filter((f)=>f.folder_id !== folderId);
            }
            set({
                folders: newFolders,
                rootFolders: newRootFolders
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].moveFolder(folderId, newParentId ?? null);
            } catch (error) {
                // Rollback
                set({
                    folders,
                    rootFolders
                });
                throw error;
            }
        },
        // =====================================================================
        // FILE ACTIONS
        // =====================================================================
        fetchFiles: async (folderId)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].listFiles(folderId);
                const { files, filesByFolder } = get();
                const newFiles = new Map(files);
                const newFilesByFolder = new Map(filesByFolder);
                const folderFiles = [];
                response.items.forEach((apiFile)=>{
                    const file = mapApiFile(apiFile);
                    newFiles.set(file.file_id, file);
                    folderFiles.push(file);
                });
                newFilesByFolder.set(folderId, folderFiles);
                set({
                    files: newFiles,
                    filesByFolder: newFilesByFolder,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        uploadFile: async (request)=>{
            const tempId = `upload_${Date.now()}`;
            // Add to uploads
            const upload = {
                file_id: tempId,
                file_name: request.file.name,
                progress: 0,
                status: 'pending'
            };
            const { uploads } = get();
            const newUploads = new Map(uploads);
            newUploads.set(tempId, upload);
            set({
                uploads: newUploads,
                isUploading: true
            });
            try {
                // Update status to uploading
                newUploads.set(tempId, {
                    ...upload,
                    status: 'uploading'
                });
                set({
                    uploads: new Map(newUploads)
                });
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].uploadFile(request.file, request.folder_id, undefined, (progress)=>{
                    const currentUploads = get().uploads;
                    const currentUpload = currentUploads.get(tempId);
                    if (currentUpload) {
                        const updatedUploads = new Map(currentUploads);
                        updatedUploads.set(tempId, {
                            ...currentUpload,
                            progress
                        });
                        set({
                            uploads: updatedUploads
                        });
                    }
                    request.on_progress?.(progress);
                });
                // uploadFile returns UploadResponse with file property
                const file = mapApiFile(response.file);
                // Update stores
                const { files, filesByFolder } = get();
                const newFiles = new Map(files);
                newFiles.set(file.file_id, file);
                const folderFiles = filesByFolder.get(request.folder_id) || [];
                const newFilesByFolder = new Map(filesByFolder);
                newFilesByFolder.set(request.folder_id, [
                    ...folderFiles,
                    file
                ]);
                // Mark upload as completed
                const finalUploads = new Map(get().uploads);
                finalUploads.set(tempId, {
                    ...upload,
                    progress: 100,
                    status: 'completed'
                });
                // Remove after delay
                setTimeout(()=>{
                    const currentUploads = get().uploads;
                    const cleanedUploads = new Map(currentUploads);
                    cleanedUploads.delete(tempId);
                    set({
                        uploads: cleanedUploads
                    });
                }, 2000);
                set({
                    files: newFiles,
                    filesByFolder: newFilesByFolder,
                    uploads: finalUploads,
                    isUploading: get().uploads.size > 1
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('vault:file_uploaded', {
                    fileId: file.file_id,
                    folderId: request.folder_id
                });
                return file;
            } catch (error) {
                // Update upload status to error
                const errorUploads = new Map(get().uploads);
                errorUploads.set(tempId, {
                    ...upload,
                    status: 'error',
                    error: error.message
                });
                set({
                    uploads: errorUploads,
                    isUploading: false
                });
                throw error;
            }
        },
        uploadFiles: async (files, folderId)=>{
            set({
                isUploading: true
            });
            const uploadPromises = files.map((file)=>get().uploadFile({
                    file,
                    folder_id: folderId
                }));
            try {
                await Promise.all(uploadPromises);
            } catch (error) {
                // Individual errors are handled in uploadFile
                console.error('Some uploads failed:', error);
            } finally{
                set({
                    isUploading: false
                });
            }
        },
        renameFile: async (fileId, name)=>{
            const { files, filesByFolder } = get();
            const file = files.get(fileId);
            if (!file) return;
            // Optimistic update
            const newFiles = new Map(files);
            newFiles.set(fileId, {
                ...file,
                name
            });
            const newFilesByFolder = new Map(filesByFolder);
            if (file.folder_id) {
                const folderFiles = newFilesByFolder.get(file.folder_id) || [];
                newFilesByFolder.set(file.folder_id, folderFiles.map((f)=>f.file_id === fileId ? {
                        ...f,
                        name
                    } : f));
            }
            set({
                files: newFiles,
                filesByFolder: newFilesByFolder
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].updateFile(fileId, {
                    name
                });
            } catch (error) {
                // Rollback
                set({
                    files,
                    filesByFolder
                });
                throw error;
            }
        },
        deleteFile: async (fileId)=>{
            const { files, filesByFolder } = get();
            const file = files.get(fileId);
            if (!file) return;
            // Optimistic delete
            const newFiles = new Map(files);
            newFiles.delete(fileId);
            const newFilesByFolder = new Map(filesByFolder);
            if (file.folder_id) {
                const folderFiles = newFilesByFolder.get(file.folder_id) || [];
                newFilesByFolder.set(file.folder_id, folderFiles.filter((f)=>f.file_id !== fileId));
            }
            set({
                files: newFiles,
                filesByFolder: newFilesByFolder
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].deleteFile(fileId);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('vault:file_deleted', {
                    fileId
                });
            } catch (error) {
                // Rollback
                set({
                    files,
                    filesByFolder
                });
                throw error;
            }
        },
        deleteFiles: async (fileIds)=>{
            await Promise.all(fileIds.map((id)=>get().deleteFile(id)));
        },
        moveFile: async (fileId, newFolderId)=>{
            const { files, filesByFolder } = get();
            const file = files.get(fileId);
            if (!file) return;
            const oldFolderId = file.folder_id;
            // Optimistic update
            const updatedFile = {
                ...file,
                folder_id: newFolderId
            };
            const newFiles = new Map(files);
            newFiles.set(fileId, updatedFile);
            const newFilesByFolder = new Map(filesByFolder);
            // Remove from old folder
            if (oldFolderId) {
                const oldFolderFiles = newFilesByFolder.get(oldFolderId) || [];
                newFilesByFolder.set(oldFolderId, oldFolderFiles.filter((f)=>f.file_id !== fileId));
            }
            // Add to new folder
            const newFolderFiles = newFilesByFolder.get(newFolderId) || [];
            newFilesByFolder.set(newFolderId, [
                ...newFolderFiles,
                updatedFile
            ]);
            set({
                files: newFiles,
                filesByFolder: newFilesByFolder
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].moveFile(fileId, newFolderId);
            } catch (error) {
                // Rollback
                set({
                    files,
                    filesByFolder
                });
                throw error;
            }
        },
        moveFiles: async (fileIds, newFolderId)=>{
            await Promise.all(fileIds.map((id)=>get().moveFile(id, newFolderId)));
        },
        downloadFile: async (fileId)=>{
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].downloadFile(fileId);
                // Create download link
                const blob = new Blob([
                    response
                ]);
                const url = window.URL.createObjectURL(blob);
                const file = get().files.get(fileId);
                const link = document.createElement('a');
                link.href = url;
                link.download = file?.name || 'download';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // NAVIGATION
        // =====================================================================
        navigateToFolder: (folderId)=>{
            set({
                currentFolderId: folderId,
                selectedFileIds: new Set(),
                selectedFolderIds: new Set()
            });
            if (folderId) {
                get().fetchFolderContents(folderId);
            } else {
                get().fetchFolders();
            }
        },
        navigateUp: ()=>{
            const { currentFolderId, folders } = get();
            if (!currentFolderId) return;
            const currentFolder = folders.get(currentFolderId);
            get().navigateToFolder(currentFolder?.parent_folder_id || null);
        },
        // =====================================================================
        // SELECTION
        // =====================================================================
        selectFile: (fileId, multi = false)=>{
            const { selectedFileIds } = get();
            if (multi) {
                const newSelection = new Set(selectedFileIds);
                if (newSelection.has(fileId)) {
                    newSelection.delete(fileId);
                } else {
                    newSelection.add(fileId);
                }
                set({
                    selectedFileIds: newSelection
                });
            } else {
                set({
                    selectedFileIds: new Set([
                        fileId
                    ]),
                    selectedFolderIds: new Set()
                });
            }
        },
        selectFolder: (folderId, multi = false)=>{
            const { selectedFolderIds } = get();
            if (multi) {
                const newSelection = new Set(selectedFolderIds);
                if (newSelection.has(folderId)) {
                    newSelection.delete(folderId);
                } else {
                    newSelection.add(folderId);
                }
                set({
                    selectedFolderIds: newSelection
                });
            } else {
                set({
                    selectedFolderIds: new Set([
                        folderId
                    ]),
                    selectedFileIds: new Set()
                });
            }
        },
        clearSelection: ()=>{
            set({
                selectedFileIds: new Set(),
                selectedFolderIds: new Set()
            });
        },
        selectAll: ()=>{
            const { currentFolderId, filesByFolder, folders } = get();
            if (!currentFolderId) {
                // Select all root folders
                set({
                    selectedFolderIds: new Set(Array.from(folders.values()).filter((f)=>!f.parent_folder_id).map((f)=>f.folder_id))
                });
            } else {
                // Select all files in current folder
                const files = filesByFolder.get(currentFolderId) || [];
                set({
                    selectedFileIds: new Set(files.map((f)=>f.file_id))
                });
            }
        },
        // =====================================================================
        // IMPORT ACTIONS
        // =====================================================================
        fetchImportData: async ()=>{
        // Fetch recent imports - API call would go here
        // For now, maintain current state
        },
        removeImport: async (importId)=>{
            set((state)=>({
                    recentImports: state.recentImports.filter((item)=>item.id !== importId)
                }));
        },
        importFromUrl: async (url)=>{
            set({
                isImportingUrl: true
            });
            try {
                const importItem = {
                    id: `import-${Date.now()}-${Math.random().toString(36).substring(7)}`,
                    name: url,
                    type: 'url',
                    status: 'processing',
                    uploadedAt: new Date().toISOString(),
                    createdAt: new Date().toISOString()
                };
                set((state)=>({
                        recentImports: [
                            importItem,
                            ...state.recentImports
                        ],
                        urlInput: ''
                    }));
                // API call would go here
                await new Promise((resolve)=>setTimeout(resolve, 1500));
                set((state)=>({
                        recentImports: state.recentImports.map((item)=>item.id === importItem.id ? {
                                ...item,
                                status: 'completed',
                                importedAt: new Date().toISOString()
                            } : item),
                        isImportingUrl: false
                    }));
            } catch (error) {
                console.error('Failed to import from URL:', error);
                set({
                    isImportingUrl: false
                });
            }
        },
        setUrlInput: (url)=>{
            set({
                urlInput: url
            });
        },
        connectSource: async (sourceId)=>{
            set((state)=>({
                    connectedSources: state.connectedSources.map((source)=>source.id === sourceId ? {
                            ...source,
                            isConnected: true,
                            lastSyncedAt: new Date().toISOString()
                        } : source)
                }));
        },
        disconnectSource: async (sourceId)=>{
            set((state)=>({
                    connectedSources: state.connectedSources.map((source)=>source.id === sourceId ? {
                            ...source,
                            isConnected: false
                        } : source)
                }));
        },
        importFromSource: async (sourceId)=>{
            const { connectedSources } = get();
            const source = connectedSources.find((s)=>s.id === sourceId);
            if (!source) return;
            const importItem = {
                id: `import-${Date.now()}-${Math.random().toString(36).substring(7)}`,
                name: `Import from ${source.name}`,
                type: 'source',
                status: 'processing',
                uploadedAt: new Date().toISOString(),
                createdAt: new Date().toISOString()
            };
            set((state)=>({
                    recentImports: [
                        importItem,
                        ...state.recentImports
                    ]
                }));
            // API call would go here
            await new Promise((resolve)=>setTimeout(resolve, 2000));
            set((state)=>({
                    recentImports: state.recentImports.map((item)=>item.id === importItem.id ? {
                            ...item,
                            status: 'completed',
                            importedAt: new Date().toISOString()
                        } : item)
                }));
        },
        setIsDragging: (isDragging)=>{
            set({
                isDragging
            });
        },
        retryFailedImport: async (importId)=>{
            const { recentImports } = get();
            const importItem = recentImports.find((item)=>item.id === importId);
            if (!importItem) return;
            set((state)=>({
                    recentImports: state.recentImports.map((item)=>item.id === importId ? {
                            ...item,
                            status: 'processing',
                            error: undefined
                        } : item)
                }));
            // API call would go here
            await new Promise((resolve)=>setTimeout(resolve, 1000));
            set((state)=>({
                    recentImports: state.recentImports.map((item)=>item.id === importId ? {
                            ...item,
                            status: 'completed',
                            importedAt: new Date().toISOString()
                        } : item)
                }));
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState)
    }), {
    name: 'VaultStore'
}));
const selectCurrentFolder = (state)=>{
    if (!state.currentFolderId) return null;
    return state.folders.get(state.currentFolderId) || null;
};
const selectCurrentFiles = (state)=>{
    if (!state.currentFolderId) return [];
    return state.filesByFolder.get(state.currentFolderId) || [];
};
const selectBreadcrumbs = (state)=>{
    const breadcrumbs = [];
    let currentId = state.currentFolderId;
    while(currentId){
        const folder = state.folders.get(currentId);
        if (folder) {
            breadcrumbs.unshift(folder);
            currentId = folder.parent_folder_id;
        } else {
            break;
        }
    }
    return breadcrumbs;
};
const selectUploadProgress = (state)=>Array.from(state.uploads.values());
const selectHasSelection = (state)=>state.selectedFileIds.size > 0 || state.selectedFolderIds.size > 0;
const selectSelectionCount = (state)=>state.selectedFileIds.size + state.selectedFolderIds.size;
// =============================================================================
// EVENT LISTENERS
// =============================================================================
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('workspace:changed', ()=>{
    useVaultStore.getState().reset();
});
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useVaultStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/ui/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza UI Store Types
 */ // =============================================================================
// NAVIGATION STATE
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/ui/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza UI Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/ui/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/ui/uiStore.ts [app-client] (ecmascript)");
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/chat/chatStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectConversation",
    ()=>selectConversation,
    "selectConversationMessages",
    ()=>selectConversationMessages,
    "selectConversationsList",
    ()=>selectConversationsList,
    "selectCurrentConversation",
    ()=>selectCurrentConversation,
    "selectCurrentMessages",
    ()=>selectCurrentMessages,
    "selectIsStreaming",
    ()=>selectIsStreaming,
    "selectStreamedContent",
    ()=>selectStreamedContent,
    "selectStreamingConversationId",
    ()=>selectStreamingConversationId,
    "selectThinking",
    ()=>selectThinking,
    "useChatStore",
    ()=>useChatStore
]);
/**
 * Cyrenza Chat Store
 *
 * Manages conversations, messages, and real-time streaming.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/chat.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$sse$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/streaming/sse.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$auth$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/auth/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$auth$2f$authStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/auth/authStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/ui/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/ui/uiStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$chat$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/chat/types.ts [app-client] (ecmascript)");
;
;
;
;
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    conversations: new Map(),
    currentConversationId: null,
    messagesByConversation: new Map(),
    streaming: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$chat$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["initialStreamingState"],
    isLoading: false,
    isSending: false,
    error: null,
    hasMoreConversations: true,
    conversationsCursor: null
};
// =============================================================================
// HELPERS
// =============================================================================
function generateTempId() {
    return `temp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
const useChatStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // CONVERSATION ACTIONS
        // =====================================================================
        fetchConversations: async (limit = 20)=>{
            // Skip if not authenticated (prevents race condition on startup)
            const token = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$auth$2f$authStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuthStore"].getState().accessToken;
            if (!token) {
                console.log('[ChatStore] Skipping fetchConversations - not authenticated yet');
                return;
            }
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chatApi"].listConversations(1, limit);
                const conversations = new Map();
                const messagesByConversation = new Map();
                response.items.forEach((conv)=>{
                    const conversation = {
                        id: conv.id,
                        title: conv.title,
                        agent_id: conv.agent_id,
                        messages: [],
                        created_at: conv.created_at,
                        updated_at: conv.updated_at,
                        is_pinned: false,
                        metadata: {
                            total_messages: conv.message_count
                        }
                    };
                    conversations.set(conv.id, conversation);
                    messagesByConversation.set(conv.id, []);
                });
                set({
                    conversations,
                    messagesByConversation,
                    isLoading: false,
                    hasMoreConversations: response.has_more
                });
            } catch (error) {
                console.warn('Failed to fetch conversations - server may be unavailable:', error.message);
                set({
                    isLoading: false,
                    error: error.message
                });
            // Don't throw - gracefully handle missing server
            }
        },
        fetchMoreConversations: async ()=>{
            const { hasMoreConversations, isLoading, conversations } = get();
            if (!hasMoreConversations || isLoading) return;
            set({
                isLoading: true
            });
            try {
                const currentPage = Math.ceil(conversations.size / 20) + 1;
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chatApi"].listConversations(currentPage, 20);
                const { messagesByConversation } = get();
                const newConversations = new Map(conversations);
                const newMessagesByConversation = new Map(messagesByConversation);
                response.items.forEach((conv)=>{
                    const conversation = {
                        id: conv.id,
                        title: conv.title,
                        agent_id: conv.agent_id,
                        messages: [],
                        created_at: conv.created_at,
                        updated_at: conv.updated_at,
                        is_pinned: false,
                        metadata: {
                            total_messages: conv.message_count
                        }
                    };
                    newConversations.set(conv.id, conversation);
                    newMessagesByConversation.set(conv.id, []);
                });
                set({
                    conversations: newConversations,
                    messagesByConversation: newMessagesByConversation,
                    isLoading: false,
                    hasMoreConversations: response.has_more
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
            }
        },
        createConversation: (title, agentId)=>{
            // Create a local temporary conversation ID
            // Real conversation is created by backend when first message is sent
            // Don't add to sidebar until first message - backend will provide real ID and title
            const tempConversation = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chatApi"].createConversation(title, agentId);
            const { messagesByConversation } = get();
            const newMessagesByConversation = new Map(messagesByConversation);
            // Only track messages for temp conversation, don't add to conversations map (sidebar)
            newMessagesByConversation.set(tempConversation.id, []);
            set({
                messagesByConversation: newMessagesByConversation,
                currentConversationId: tempConversation.id
            });
            return tempConversation.id;
        },
        selectConversation: (conversationId)=>{
            set({
                currentConversationId: conversationId
            });
            if (conversationId) {
                const { messagesByConversation } = get();
                const messages = messagesByConversation.get(conversationId);
                // Fetch messages if not loaded yet
                if (!messages || messages.length === 0) {
                    get().fetchMessages(conversationId);
                }
            }
        },
        deleteConversation: async (conversationId)=>{
            const { conversations, messagesByConversation, currentConversationId } = get();
            // Optimistic delete
            const newConversations = new Map(conversations);
            const newMessagesByConversation = new Map(messagesByConversation);
            newConversations.delete(conversationId);
            newMessagesByConversation.delete(conversationId);
            set({
                conversations: newConversations,
                messagesByConversation: newMessagesByConversation,
                currentConversationId: currentConversationId === conversationId ? null : currentConversationId
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chatApi"].deleteConversation(conversationId);
            } catch (error) {
                // Rollback
                set({
                    conversations,
                    messagesByConversation,
                    currentConversationId
                });
                throw error;
            }
        },
        updateConversationTitle: async (conversationId, title)=>{
            const { conversations } = get();
            const conversation = conversations.get(conversationId);
            if (!conversation) return;
            // Optimistic update
            const newConversations = new Map(conversations);
            newConversations.set(conversationId, {
                ...conversation,
                title
            });
            set({
                conversations: newConversations
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chatApi"].updateConversation(conversationId, title);
            } catch (error) {
                // Rollback
                set({
                    conversations
                });
                throw error;
            }
        },
        /**
       * Update conversation title from SSE stream event (no API call needed).
       * Called when backend auto-generates title after first message.
       * Fires immediately after stream_start, before any AI response content.
       */ setConversationTitleFromStream: (conversationId, title)=>{
            const { conversations } = get();
            const conversation = conversations.get(conversationId);
            if (!conversation) {
                // Conversation doesn't exist yet - this can happen when:
                // 1. We're using a temp conversation that hasn't been replaced yet
                // 2. The conversation was just created by the backend
                // Store the title in streaming state to apply when conversation is created
                console.log(`[ChatStore] Storing pending title "${title}" for conversation ${conversationId}`);
                set((state)=>({
                        streaming: {
                            ...state.streaming,
                            pendingTitle: {
                                conversationId,
                                title
                            }
                        }
                    }));
                return;
            }
            // Only update if title is different (avoid unnecessary rerenders)
            if (conversation.title === title) return;
            const newConversations = new Map(conversations);
            newConversations.set(conversationId, {
                ...conversation,
                title
            });
            set({
                conversations: newConversations
            });
            console.log(`[ChatStore] Auto-generated title set: "${title}" for conversation ${conversationId}`);
        },
        pinConversation: async (conversationId, isPinned)=>{
            const { conversations } = get();
            const conversation = conversations.get(conversationId);
            if (!conversation) return;
            // Optimistic update
            const newConversations = new Map(conversations);
            newConversations.set(conversationId, {
                ...conversation,
                is_pinned: isPinned
            });
            set({
                conversations: newConversations
            });
        // Note: Pin functionality would need API support - for now just local state
        },
        // =====================================================================
        // MESSAGE ACTIONS
        // =====================================================================
        fetchMessages: async (conversationId)=>{
            set({
                isLoading: true
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chatApi"].getMessages(conversationId, 1, 50);
                const messages = response.messages.map((msg)=>({
                        message_id: msg.id,
                        conversation_id: conversationId,
                        role: msg.role,
                        content: msg.content,
                        created_at: msg.created_at,
                        status: 'sent',
                        metadata: msg.metadata
                    }));
                const { messagesByConversation } = get();
                const newMessagesByConversation = new Map(messagesByConversation);
                newMessagesByConversation.set(conversationId, messages);
                set({
                    messagesByConversation: newMessagesByConversation,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
            }
        },
        sendMessage: async (request)=>{
            const { currentConversationId, messagesByConversation } = get();
            let conversationId = currentConversationId;
            // Create local conversation if needed
            if (!conversationId) {
                conversationId = get().createConversation();
            }
            // Check if this is a temp conversation (starts with 'temp-')
            const isTempConversation = conversationId.startsWith('temp-');
            set({
                isSending: true,
                error: null
            });
            // Create optimistic user message
            const tempMessageId = generateTempId();
            const userMessage = {
                message_id: tempMessageId,
                conversation_id: conversationId,
                role: 'user',
                content: request.content,
                created_at: new Date().toISOString(),
                status: 'sending'
            };
            // Add user message optimistically
            const messages = messagesByConversation.get(conversationId) || [];
            const newMessagesByConversation = new Map(messagesByConversation);
            newMessagesByConversation.set(conversationId, [
                ...messages,
                userMessage
            ]);
            set({
                messagesByConversation: newMessagesByConversation
            });
            try {
                // Start streaming
                const assistantMessageId = generateTempId();
                set({
                    streaming: {
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$chat$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["initialStreamingState"],
                        isStreaming: true,
                        currentMessageId: assistantMessageId
                    }
                });
                // Add placeholder assistant message
                const assistantMessage = {
                    message_id: assistantMessageId,
                    conversation_id: conversationId,
                    role: 'assistant',
                    content: '',
                    created_at: new Date().toISOString(),
                    status: 'streaming',
                    metadata: {
                        agent_id: request.agent_id
                    }
                };
                const currentMessages = get().messagesByConversation.get(conversationId) || [];
                const updatedMessages = new Map(get().messagesByConversation);
                updatedMessages.set(conversationId, [
                    ...currentMessages,
                    assistantMessage
                ]);
                set({
                    messagesByConversation: updatedMessages
                });
                // Get auth token
                const token = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$auth$2f$authStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuthStore"].getState().accessToken;
                // Use streamChat from streaming module with ALL handlers
                const abortController = new AbortController();
                // Build request body in OpenAI-compatible format
                const streamBody = {
                    model: request.model || request.agent_id,
                    messages: [
                        {
                            role: 'user',
                            content: request.content
                        }
                    ],
                    stream: true
                };
                // Always include conversation_id for title tracking
                // For new conversations, backend will generate one and return it in stream_start
                if (!isTempConversation) {
                    streamBody.conversation_id = conversationId;
                }
                const connection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$streaming$2f$sse$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["streamChat"])({
                    url: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chatApi"].getStreamUrl(),
                    body: streamBody,
                    headers: token ? {
                        Authorization: `Bearer ${token}`
                    } : undefined,
                    // Stream lifecycle
                    onStreamStart: (event)=>{
                        if (event.stream_id) {
                            get().startStream(event.stream_id, event.conversation_id);
                        }
                    },
                    // Content streaming
                    onChunk: (chunk)=>{
                        get().appendStreamChunk(chunk.content);
                    },
                    // Reasoning with stage support
                    onThinking: (thinking)=>{
                        get().setThinking(thinking.phase ?? null, thinking.text || undefined, thinking.progress);
                    },
                    // Plan updates (multi-step reasoning)
                    onPlanUpdate: (plan)=>{
                        const currentStepId = typeof plan.current_step === 'string' ? plan.current_step : plan.steps[plan.current_step]?.step_id;
                        get().updatePlan({
                            version: plan.version,
                            steps: plan.steps,
                            currentStepId,
                            status: plan.status
                        });
                    },
                    // Tool execution (new handlers)
                    onToolCallStart: (tool)=>{
                        get().startToolCall(tool.tool_id, tool.tool_name, tool.context_message);
                    },
                    onToolResultChunk: (chunk)=>{
                        get().appendToolResult(chunk.tool_id, chunk.content);
                    },
                    onToolCallEnd: (tool)=>{
                        get().endToolCall(tool.tool_id, tool.success, tool.result_preview, tool.error, tool.duration_ms);
                    },
                    // Legacy: complete artifact in single event
                    onArtifact: (artifact)=>{
                        get().addArtifact({
                            artifact_id: artifact.artifact_id,
                            type: artifact.type,
                            title: artifact.title,
                            content: artifact.content,
                            format: artifact.format,
                            isStreaming: false
                        });
                    },
                    // Streaming artifact: start
                    onArtifactStart: (artifact)=>{
                        get().startArtifactStream({
                            artifact_id: artifact.artifact_id,
                            type: artifact.type,
                            title: artifact.title,
                            format: artifact.format
                        });
                    },
                    // Streaming artifact: token
                    onArtifactToken: (artifactId, token)=>{
                        get().appendArtifactToken(artifactId, token);
                    },
                    // Streaming artifact: complete
                    onArtifactDone: (artifact)=>{
                        get().finalizeArtifact({
                            artifact_id: artifact.artifact_id,
                            type: artifact.type,
                            title: artifact.title,
                            content: artifact.content,
                            format: artifact.format,
                            isStreaming: false
                        });
                    },
                    // Agent routing: system is selecting an agent
                    onAgentRouting: (routing)=>{
                        get().setAgentRouting({
                            candidates: routing.candidates,
                            strategy: routing.strategy
                        });
                    },
                    // Agent routing: agent has been selected
                    onAgentSelected: (agent)=>{
                        get().setAgentSelected({
                            agent_id: agent.agent_id,
                            agent_name: agent.agent_name,
                            agent_type: agent.agent_type,
                            confidence: agent.confidence,
                            reason: agent.reason
                        });
                    },
                    onCitation: (citation)=>{
                        // Legacy citation event - add to provenance sources
                        get().setProvenance([
                            ...get().streaming.citations.sources,
                            {
                                source_id: citation.source_id,
                                title: citation.source_title,
                                source_type: 'document',
                                location: {
                                    page: citation.page,
                                    text_excerpt: citation.text || ''
                                }
                            }
                        ]);
                    },
                    // Reasoning events (4)
                    onReasoningStart: (reasoning)=>{
                        get().startReasoning(reasoning.reasoning_type);
                    },
                    onReasoningChunk: (chunk)=>{
                        get().appendReasoningChunk(chunk.content);
                    },
                    onReasoningComplete: (reasoning)=>{
                        get().completeReasoning(reasoning.full_text);
                    },
                    // Search/RAG events (3)
                    onSearchStart: (search)=>{
                        get().startSearch(search.query);
                    },
                    onSearchResult: (result)=>{
                        get().addSearchResult(result);
                    },
                    onSearchComplete: (search)=>{
                        get().completeSearch(search.total_found, search.duration_ms);
                    },
                    // Summary events (3)
                    onSummaryStart: (summary)=>{
                        get().startSummary(summary.document_title || 'Summary');
                    },
                    onSummaryChunk: (chunk)=>{
                        get().appendSummaryChunk(chunk.content);
                    },
                    onSummaryComplete: ()=>{
                        get().completeSummary();
                    },
                    // Provenance & Citation events (3)
                    onProvenance: (provenance)=>{
                        get().setProvenance(provenance.sources);
                    },
                    onCitationInline: (citation)=>{
                        get().addInlineCitation(citation.marker, {
                            marker: citation.marker,
                            source_id: citation.source.source_id,
                            title: citation.source.title,
                            source_type: citation.source.source_type,
                            location: citation.source.location
                        });
                    },
                    onCitationMap: (citationMap)=>{
                        get().setCitationMap(citationMap.citations);
                    },
                    // Artifact events (5) - new handlers
                    onArtifactChunk: (chunk)=>{
                        get().appendArtifactChunk(chunk.artifact_id, chunk.content);
                    },
                    onArtifactProgress: (progress)=>{
                        get().updateArtifactProgress(progress.artifact_id, progress);
                    },
                    onArtifactComplete: (artifact)=>{
                        get().completeArtifact(artifact.artifact_id, artifact.download_url, artifact.preview_url);
                    },
                    onArtifactError: (error)=>{
                        get().setArtifactError(error.artifact_id, error);
                    },
                    // System events (4)
                    onContextUsed: (context)=>{
                        get().setContextInfo(context.total_tokens, context.element_count);
                    },
                    onRateLimitWarning: (warning)=>{
                        const usagePercent = warning.current_usage / warning.max_limit * 100;
                        get().setRateLimitWarning(warning.message, usagePercent);
                    },
                    // Conversation title auto-generation
                    onConversationTitle: (event)=>{
                        // Update the conversation title in sidebar
                        // Use the real conversation ID if available, otherwise the current one
                        const targetConversationId = event.conversation_id || (isTempConversation ? conversationId : event.conversation_id);
                        if (targetConversationId) {
                            get().setConversationTitleFromStream(targetConversationId, event.title);
                        }
                    },
                    onDone: (done)=>{
                        const realConversationId = done.conversation_id;
                        // If we were using a temp conversation, create the real one in sidebar
                        if (isTempConversation && realConversationId && realConversationId !== conversationId) {
                            const { conversations, messagesByConversation, streaming } = get();
                            // Get the temp messages (temp conversation is not in sidebar)
                            const tempMessages = messagesByConversation.get(conversationId) || [];
                            // Create new maps
                            const newConversations = new Map(conversations);
                            const newMessagesByConversation = new Map(messagesByConversation);
                            // Remove temp conversation messages
                            newMessagesByConversation.delete(conversationId);
                            // Get title from pending or use empty (will show fallback)
                            const pendingTitle = streaming.pendingTitle;
                            const title = pendingTitle?.conversationId === realConversationId ? pendingTitle.title : '';
                            // Create real conversation in sidebar (first time it appears!)
                            newConversations.set(realConversationId, {
                                id: realConversationId,
                                title,
                                agent_id: request.agent_id,
                                messages: [],
                                created_at: new Date().toISOString(),
                                updated_at: new Date().toISOString(),
                                is_pinned: false
                            });
                            // Update messages with real conversation_id
                            const updatedMessages = tempMessages.map((msg)=>({
                                    ...msg,
                                    conversation_id: realConversationId
                                }));
                            newMessagesByConversation.set(realConversationId, updatedMessages);
                            set({
                                conversations: newConversations,
                                messagesByConversation: newMessagesByConversation,
                                currentConversationId: realConversationId
                            });
                            console.log(`✅ [ChatStore] Created conversation ${realConversationId} in sidebar with title: "${title}"`);
                        }
                        get().finalizeStream(done.message_id || assistantMessageId, get().streaming.streamedContent);
                    },
                    onError: (error)=>{
                        set({
                            error: error.message || 'Stream error',
                            streaming: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$chat$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["initialStreamingState"],
                            isSending: false
                        });
                    },
                    signal: abortController.signal
                });
                // Store abort controller for potential cancellation
                get()._connection = connection;
            } catch (error) {
                set({
                    isSending: false,
                    error: error.message,
                    streaming: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$chat$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["initialStreamingState"]
                });
                throw error;
            }
        },
        regenerateMessage: async (_messageId)=>{
            const { currentConversationId } = get();
            if (!currentConversationId) return;
            set({
                isSending: true,
                error: null
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chatApi"].regenerateMessage(currentConversationId);
                set({
                    isSending: false
                });
            } catch (error) {
                set({
                    isSending: false,
                    error: error.message
                });
                throw error;
            }
        },
        editMessage: async (messageId, newContent)=>{
            const { currentConversationId, messagesByConversation } = get();
            if (!currentConversationId) return;
            const messages = messagesByConversation.get(currentConversationId) || [];
            const messageIndex = messages.findIndex((m)=>m.message_id === messageId);
            if (messageIndex === -1) return;
            // Update the message content locally
            const updatedMessages = messages.slice(0, messageIndex + 1).map((m, idx)=>idx === messageIndex ? {
                    ...m,
                    content: newContent
                } : m);
            const newMessagesByConversation = new Map(messagesByConversation);
            newMessagesByConversation.set(currentConversationId, updatedMessages);
            set({
                messagesByConversation: newMessagesByConversation
            });
            // Resend the message to get a new response
            const agentId = messages[messageIndex].metadata?.agent_id;
            await get().sendMessage({
                content: newContent,
                agent_id: agentId
            });
        },
        deleteMessage: async (messageId)=>{
            const { currentConversationId, messagesByConversation } = get();
            if (!currentConversationId) return;
            const messages = messagesByConversation.get(currentConversationId) || [];
            const messageIndex = messages.findIndex((m)=>m.message_id === messageId);
            if (messageIndex === -1) return;
            // Optimistic delete - API doesn't support individual message deletion
            const newMessages = messages.filter((m)=>m.message_id !== messageId);
            const newMessagesByConversation = new Map(messagesByConversation);
            newMessagesByConversation.set(currentConversationId, newMessages);
            set({
                messagesByConversation: newMessagesByConversation
            });
        },
        // =====================================================================
        // STREAMING ACTIONS
        // =====================================================================
        appendStreamChunk: (chunk)=>{
            const { streaming, currentConversationId, messagesByConversation } = get();
            if (!streaming.isStreaming || !currentConversationId) return;
            const newContent = streaming.streamedContent + chunk;
            // Update streaming state
            set({
                streaming: {
                    ...streaming,
                    streamedContent: newContent
                }
            });
            // Update message content
            const messages = messagesByConversation.get(currentConversationId) || [];
            const updatedMessages = messages.map((msg)=>msg.message_id === streaming.currentMessageId ? {
                    ...msg,
                    content: newContent
                } : msg);
            const newMessagesByConversation = new Map(messagesByConversation);
            newMessagesByConversation.set(currentConversationId, updatedMessages);
            set({
                messagesByConversation: newMessagesByConversation
            });
        },
        setThinking: (phase, text, progress)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        thinking: {
                            isThinking: phase !== null,
                            phase: phase ?? null,
                            text: text ?? null,
                            progress: progress ?? null
                        }
                    }
                }));
        },
        // Legacy thinking for backward compat
        setThinkingLegacy: (thinking)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        thinking: {
                            isThinking: !!thinking,
                            phase: null,
                            text: thinking,
                            progress: null
                        }
                    }
                }));
        },
        updatePlan: (plan)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        plan: {
                            version: plan.version,
                            steps: plan.steps,
                            currentStepId: plan.currentStepId || null,
                            status: plan.status,
                            isExpanded: state.streaming.plan?.isExpanded ?? true
                        }
                    }
                }));
        },
        updatePlanStep: (stepId, updates)=>{
            set((state)=>{
                if (!state.streaming.plan) return state;
                return {
                    streaming: {
                        ...state.streaming,
                        plan: {
                            ...state.streaming.plan,
                            steps: state.streaming.plan.steps.map((step)=>step.step_id === stepId ? {
                                    ...step,
                                    ...updates
                                } : step),
                            currentStepId: updates.status === 'running' ? stepId : state.streaming.plan.currentStepId
                        }
                    }
                };
            });
        },
        togglePlanExpanded: ()=>{
            set((state)=>{
                if (!state.streaming.plan) return state;
                return {
                    streaming: {
                        ...state.streaming,
                        plan: {
                            ...state.streaming.plan,
                            isExpanded: !state.streaming.plan.isExpanded
                        }
                    }
                };
            });
        },
        startStream: (streamId, conversationId)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        streamId
                    },
                    currentConversationId: conversationId || state.currentConversationId
                }));
        },
        addToolCall: (toolCall)=>{
            const newTool = {
                tool_id: toolCall.tool_id,
                tool_name: toolCall.tool_name,
                status: toolCall.status,
                started_at: toolCall.started_at,
                result_chunks: []
            };
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        toolCalls: [
                            ...state.streaming.toolCalls,
                            newTool
                        ],
                        activeToolId: toolCall.tool_id
                    }
                }));
        },
        updateToolCall: (toolId, updates)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        toolCalls: state.streaming.toolCalls.map((tc)=>tc.tool_id === toolId ? {
                                ...tc,
                                ...updates
                            } : tc)
                    }
                }));
        },
        // Legacy: complete artifact in single event
        addArtifact: (artifact)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        artifacts: [
                            ...state.streaming.artifacts,
                            artifact
                        ]
                    }
                }));
            // Auto-open DocPanel when artifact streams in
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUIStore"].getState().openDocPanel({
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                content: artifact.content,
                format: artifact.format
            });
        },
        // Streaming artifact: start
        startArtifactStream: (artifact)=>{
            const streamingArtifact = {
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                format: artifact.format,
                content: '',
                isStreaming: true
            };
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        artifacts: [
                            ...state.streaming.artifacts,
                            streamingArtifact
                        ],
                        streamingArtifactId: artifact.artifact_id
                    }
                }));
            // Open DocPanel immediately so user sees content building
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUIStore"].getState().openDocPanel({
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                content: '',
                format: artifact.format
            });
        },
        // Streaming artifact: append token
        appendArtifactToken: (artifactId, token)=>{
            set((state)=>{
                const artifacts = state.streaming.artifacts.map((a)=>a.artifact_id === artifactId ? {
                        ...a,
                        content: a.content + token
                    } : a);
                return {
                    streaming: {
                        ...state.streaming,
                        artifacts
                    }
                };
            });
            // Update DocPanel content in real-time
            const artifact = get().streaming.artifacts.find((a)=>a.artifact_id === artifactId);
            if (artifact) {
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUIStore"].getState().setDocPanelContent(artifact.content + token);
            }
        },
        // Streaming artifact: complete
        finalizeArtifact: (artifact)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        artifacts: state.streaming.artifacts.map((a)=>a.artifact_id === artifact.artifact_id ? {
                                ...artifact,
                                isStreaming: false
                            } : a),
                        streamingArtifactId: null
                    }
                }));
            // Update DocPanel with final content
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUIStore"].getState().setSelectedDocument({
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                content: artifact.content,
                format: artifact.format
            });
        },
        // Citation actions (3 events)
        setProvenance: (sources)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        citations: {
                            ...state.streaming.citations,
                            sources
                        }
                    }
                }));
        },
        addInlineCitation: (marker, citation)=>{
            set((state)=>{
                const newInlineCitations = new Map(state.streaming.citations.inlineCitations);
                newInlineCitations.set(marker, citation);
                return {
                    streaming: {
                        ...state.streaming,
                        citations: {
                            ...state.streaming.citations,
                            inlineCitations: newInlineCitations
                        }
                    }
                };
            });
        },
        setCitationMap: (citationMap)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        citations: {
                            ...state.streaming.citations,
                            citationMap
                        }
                    }
                }));
        },
        toggleCitationPanel: ()=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        citations: {
                            ...state.streaming.citations,
                            isPanelOpen: !state.streaming.citations.isPanelOpen
                        }
                    }
                }));
        },
        selectCitation: (citation)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        citations: {
                            ...state.streaming.citations,
                            selectedCitation: citation
                        }
                    }
                }));
        },
        // Legacy addCitation for backward compat - adds to sources
        addCitation: (citation)=>{
            const source = {
                source_id: citation.source_id,
                title: citation.source_title,
                source_type: 'document',
                location: {
                    page: citation.page,
                    text_excerpt: citation.text || ''
                }
            };
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        citations: {
                            ...state.streaming.citations,
                            sources: [
                                ...state.streaming.citations.sources,
                                source
                            ]
                        }
                    }
                }));
        },
        // Agent routing: system is selecting an agent
        setAgentRouting: (routing)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        agentRouting: {
                            isRouting: true,
                            candidates: routing.candidates,
                            strategy: routing.strategy
                        }
                    }
                }));
        },
        // Agent routing: agent has been selected
        setAgentSelected: (agent)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        agentRouting: {
                            isRouting: false,
                            ...state.streaming.agentRouting,
                            selectedAgent: {
                                agent_id: agent.agent_id,
                                agent_name: agent.agent_name,
                                agent_type: agent.agent_type,
                                confidence: agent.confidence,
                                reason: agent.reason
                            }
                        }
                    }
                }));
            // Emit event for UI components that want to show agent selection
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('chat:agent_selected', {
                agentId: agent.agent_id,
                agentName: agent.agent_name,
                agentType: agent.agent_type,
                confidence: agent.confidence
            });
        },
        finalizeStream: (messageId, fullContent)=>{
            const { currentConversationId, messagesByConversation, streaming } = get();
            if (!currentConversationId) return;
            // Update message with final content and status
            const messages = messagesByConversation.get(currentConversationId) || [];
            const updatedMessages = messages.map((msg)=>msg.message_id === streaming.currentMessageId ? {
                    ...msg,
                    message_id: messageId,
                    content: fullContent,
                    status: 'sent'
                } : msg);
            const newMessagesByConversation = new Map(messagesByConversation);
            newMessagesByConversation.set(currentConversationId, updatedMessages);
            set({
                messagesByConversation: newMessagesByConversation,
                streaming: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$chat$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["initialStreamingState"],
                isSending: false
            });
            // Emit event
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('chat:message_received', {
                messageId,
                conversationId: currentConversationId,
                content: fullContent
            });
        },
        cancelStream: async ()=>{
            const { streaming } = get();
            const streamId = streaming.streamId;
            // Abort client-side connection
            const connection = get()._connection;
            if (connection) {
                connection.abort();
            }
            // Call cancel API if we have a stream ID
            if (streamId) {
                try {
                    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$chat$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chatApi"].cancelStream(streamId);
                } catch (error) {
                    // Log but don't throw - client already aborted
                    console.warn('[ChatStore] Failed to cancel stream on server:', error.message);
                }
            }
            set({
                streaming: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$chat$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["initialStreamingState"],
                isSending: false
            });
        },
        // =====================================================================
        // NEW STREAMING ACTIONS (25 SSE Events)
        // =====================================================================
        // Reasoning actions (4 events)
        startReasoning: (type)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        reasoning: {
                            isStreaming: true,
                            type,
                            content: '',
                            chunks: [],
                            isExpanded: false
                        }
                    }
                }));
        },
        appendReasoningChunk: (content)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        reasoning: {
                            ...state.streaming.reasoning,
                            content: state.streaming.reasoning.content + content,
                            chunks: [
                                ...state.streaming.reasoning.chunks,
                                content
                            ]
                        }
                    }
                }));
        },
        completeReasoning: (fullText)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        reasoning: {
                            ...state.streaming.reasoning,
                            isStreaming: false,
                            content: fullText
                        }
                    }
                }));
        },
        toggleReasoningExpanded: ()=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        reasoning: {
                            ...state.streaming.reasoning,
                            isExpanded: !state.streaming.reasoning.isExpanded
                        }
                    }
                }));
        },
        // Tool actions (4 events)
        startToolCall: (toolId, toolName, contextMessage)=>{
            const newTool = {
                tool_id: toolId,
                tool_name: toolName,
                status: 'running',
                context_message: contextMessage,
                result_chunks: [],
                started_at: new Date().toISOString()
            };
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        toolCalls: [
                            ...state.streaming.toolCalls,
                            newTool
                        ],
                        activeToolId: toolId
                    }
                }));
        },
        appendToolResult: (toolId, content)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        toolCalls: state.streaming.toolCalls.map((tc)=>tc.tool_id === toolId ? {
                                ...tc,
                                result_chunks: [
                                    ...tc.result_chunks,
                                    content
                                ]
                            } : tc)
                    }
                }));
        },
        endToolCall: (toolId, success, resultPreview, error, durationMs)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        toolCalls: state.streaming.toolCalls.map((tc)=>tc.tool_id === toolId ? {
                                ...tc,
                                status: success ? 'completed' : 'failed',
                                result_preview: resultPreview,
                                error,
                                duration_ms: durationMs,
                                completed_at: new Date().toISOString()
                            } : tc),
                        activeToolId: null
                    }
                }));
        },
        // Search actions (3 events)
        startSearch: (query)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        search: {
                            isSearching: true,
                            query,
                            results: [],
                            stats: null
                        }
                    }
                }));
        },
        addSearchResult: (result)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        search: {
                            ...state.streaming.search,
                            results: [
                                ...state.streaming.search.results,
                                result
                            ]
                        }
                    }
                }));
        },
        completeSearch: (totalFound, durationMs)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        search: {
                            ...state.streaming.search,
                            isSearching: false,
                            stats: {
                                total_found: totalFound,
                                duration_ms: durationMs
                            }
                        }
                    }
                }));
        },
        // Summary actions (3 events)
        startSummary: (documentTitle)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        summary: {
                            isSummarizing: true,
                            document_title: documentTitle,
                            content: '',
                            isExpanded: true
                        }
                    }
                }));
        },
        appendSummaryChunk: (content)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        summary: {
                            ...state.streaming.summary,
                            content: state.streaming.summary.content + content
                        }
                    }
                }));
        },
        completeSummary: ()=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        summary: {
                            ...state.streaming.summary,
                            isSummarizing: false
                        }
                    }
                }));
        },
        toggleSummaryExpanded: ()=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        summary: {
                            ...state.streaming.summary,
                            isExpanded: !state.streaming.summary.isExpanded
                        }
                    }
                }));
        },
        // Artifact actions (5 events)
        startArtifact: (artifact)=>{
            const newArtifact = {
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                format: artifact.format,
                content: '',
                isStreaming: true
            };
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        artifacts: [
                            ...state.streaming.artifacts,
                            newArtifact
                        ],
                        streamingArtifactId: artifact.artifact_id
                    }
                }));
            // Open DocPanel immediately
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUIStore"].getState().openDocPanel({
                artifact_id: artifact.artifact_id,
                type: artifact.type,
                title: artifact.title,
                content: '',
                format: artifact.format
            });
        },
        appendArtifactChunk: (artifactId, content)=>{
            set((state)=>{
                const artifacts = state.streaming.artifacts.map((a)=>a.artifact_id === artifactId ? {
                        ...a,
                        content: a.content + content
                    } : a);
                return {
                    streaming: {
                        ...state.streaming,
                        artifacts
                    }
                };
            });
            // Update DocPanel in real-time
            const artifact = get().streaming.artifacts.find((a)=>a.artifact_id === artifactId);
            if (artifact) {
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUIStore"].getState().setDocPanelContent(artifact.content + content);
            }
        },
        updateArtifactProgress: (artifactId, progress)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        artifacts: state.streaming.artifacts.map((a)=>a.artifact_id === artifactId ? {
                                ...a,
                                progress
                            } : a)
                    }
                }));
        },
        completeArtifact: (artifactId, downloadUrl, previewUrl)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        artifacts: state.streaming.artifacts.map((a)=>a.artifact_id === artifactId ? {
                                ...a,
                                isStreaming: false,
                                download_url: downloadUrl,
                                preview_url: previewUrl
                            } : a),
                        streamingArtifactId: null
                    }
                }));
        },
        setArtifactError: (artifactId, error)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        artifacts: state.streaming.artifacts.map((a)=>a.artifact_id === artifactId ? {
                                ...a,
                                isStreaming: false,
                                error
                            } : a),
                        streamingArtifactId: null
                    }
                }));
        },
        // System actions (3 events)
        setRateLimitWarning: (message, usagePercent)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        system: {
                            ...state.streaming.system,
                            rateLimitWarning: {
                                message,
                                usage_percent: usagePercent
                            }
                        }
                    }
                }));
        },
        setContextInfo: (totalTokens, elementCount)=>{
            set((state)=>({
                    streaming: {
                        ...state.streaming,
                        system: {
                            ...state.streaming.system,
                            contextInfo: {
                                total_tokens: totalTokens,
                                element_count: elementCount
                            }
                        }
                    }
                }));
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState)
    }), {
    name: 'ChatStore'
}));
const selectConversation = (conversationId)=>(state)=>state.conversations.get(conversationId);
const selectCurrentConversation = (state)=>{
    if (!state.currentConversationId) return null;
    return state.conversations.get(state.currentConversationId) || null;
};
const selectConversationMessages = (conversationId)=>(state)=>state.messagesByConversation.get(conversationId) || [];
const selectCurrentMessages = (state)=>{
    if (!state.currentConversationId) return [];
    return state.messagesByConversation.get(state.currentConversationId) || [];
};
const selectConversationsList = (state)=>{
    return Array.from(state.conversations.values()).sort((a, b)=>{
        // Pinned first, then by updated_at
        if (a.is_pinned && !b.is_pinned) return -1;
        if (!a.is_pinned && b.is_pinned) return 1;
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
};
const selectIsStreaming = (state)=>state.streaming.isStreaming;
const selectStreamedContent = (state)=>state.streaming.streamedContent;
const selectThinking = (state)=>state.streaming.thinking;
const selectStreamingConversationId = (state)=>state.streaming.isStreaming ? state.currentConversationId : null;
// =============================================================================
// EVENT LISTENERS
// =============================================================================
// Listen for workspace changes
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('workspace:changed', ()=>{
    useChatStore.getState().reset();
});
// Listen for logout
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useChatStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/chat/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Chat Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$chat$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/chat/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$chat$2f$chatStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/chat/chatStore.ts [app-client] (ecmascript)");
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/agents/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Agents Store Types
 */ // =============================================================================
// AGENT
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/agents/agentsUIStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useAgentsUIStore",
    ()=>useAgentsUIStore
]);
/**
 * Cyrenza Agents UI Store
 *
 * CLIENT STATE ONLY - What the user is doing with agents in the UI
 * Server state (agent list, capabilities) is managed by React Query hooks
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    // View
    currentView: 'catalog',
    industryFilter: null,
    searchQuery: '',
    agentFilter: 'all',
    // Selection
    selectedAgentId: null,
    expandedAgentIds: new Set(),
    // Agent detail panel
    showAgentDetail: false,
    detailAgentId: null,
    // Execution
    showExecuteModal: false,
    executingAgentId: null,
    executeInput: {},
    // Job tracking
    activeJobs: new Map(),
    showJobsPanel: false,
    // Catalog filters
    catalogFilters: {
        industry: [],
        capability: [],
        status: []
    },
    // Modals
    showCancelJobModal: false,
    cancellingJobId: null,
    // Processing
    isExecuting: false,
    isCancelling: false
};
const useAgentsUIStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // VIEW
        // =====================================================================
        setCurrentView: (view)=>{
            set({
                currentView: view
            });
        },
        setIndustryFilter: (industry)=>{
            set({
                industryFilter: industry
            });
        },
        setSearchQuery: (query)=>{
            set({
                searchQuery: query
            });
        },
        setAgentFilter: (filter)=>{
            set({
                agentFilter: filter
            });
        },
        // =====================================================================
        // SELECTION
        // =====================================================================
        selectAgent: (agentId)=>{
            set({
                selectedAgentId: agentId
            });
        },
        toggleAgentExpanded: (agentId)=>{
            const { expandedAgentIds } = get();
            const newExpanded = new Set(expandedAgentIds);
            if (newExpanded.has(agentId)) {
                newExpanded.delete(agentId);
            } else {
                newExpanded.add(agentId);
            }
            set({
                expandedAgentIds: newExpanded
            });
        },
        expandAgent: (agentId)=>{
            const { expandedAgentIds } = get();
            const newExpanded = new Set(expandedAgentIds);
            newExpanded.add(agentId);
            set({
                expandedAgentIds: newExpanded
            });
        },
        collapseAgent: (agentId)=>{
            const { expandedAgentIds } = get();
            const newExpanded = new Set(expandedAgentIds);
            newExpanded.delete(agentId);
            set({
                expandedAgentIds: newExpanded
            });
        },
        // =====================================================================
        // AGENT DETAIL PANEL
        // =====================================================================
        openAgentDetail: (agentId)=>{
            set({
                showAgentDetail: true,
                detailAgentId: agentId
            });
        },
        closeAgentDetail: ()=>{
            set({
                showAgentDetail: false,
                detailAgentId: null
            });
        },
        // =====================================================================
        // EXECUTION
        // =====================================================================
        openExecuteModal: (agentId)=>{
            set({
                showExecuteModal: true,
                executingAgentId: agentId,
                executeInput: {}
            });
        },
        closeExecuteModal: ()=>{
            set({
                showExecuteModal: false,
                executingAgentId: null,
                executeInput: {}
            });
        },
        setExecuteInput: (input)=>{
            set({
                executeInput: input
            });
        },
        updateExecuteInput: (key, value)=>{
            const { executeInput } = get();
            set({
                executeInput: {
                    ...executeInput,
                    [key]: value
                }
            });
        },
        clearExecuteInput: ()=>{
            set({
                executeInput: {}
            });
        },
        // =====================================================================
        // JOB TRACKING
        // =====================================================================
        addJob: (job)=>{
            const { activeJobs } = get();
            const newJobs = new Map(activeJobs);
            newJobs.set(job.job_id, job);
            set({
                activeJobs: newJobs,
                showJobsPanel: true
            });
        },
        updateJobProgress: (jobId, progress, message)=>{
            const { activeJobs } = get();
            const job = activeJobs.get(jobId);
            if (job) {
                const newJobs = new Map(activeJobs);
                newJobs.set(jobId, {
                    ...job,
                    progress,
                    message
                });
                set({
                    activeJobs: newJobs
                });
            }
        },
        updateJobStatus: (jobId, status)=>{
            const { activeJobs } = get();
            const job = activeJobs.get(jobId);
            if (job) {
                const newJobs = new Map(activeJobs);
                newJobs.set(jobId, {
                    ...job,
                    status
                });
                set({
                    activeJobs: newJobs
                });
            }
        },
        removeJob: (jobId)=>{
            const { activeJobs } = get();
            const newJobs = new Map(activeJobs);
            newJobs.delete(jobId);
            set({
                activeJobs: newJobs
            });
        },
        clearCompletedJobs: ()=>{
            const { activeJobs } = get();
            const newJobs = new Map(activeJobs);
            for (const [id, job] of newJobs){
                if (job.status === 'completed' || job.status === 'failed' || job.status === 'cancelled') {
                    newJobs.delete(id);
                }
            }
            set({
                activeJobs: newJobs
            });
        },
        toggleJobsPanel: ()=>{
            set((state)=>({
                    showJobsPanel: !state.showJobsPanel
                }));
        },
        setShowJobsPanel: (show)=>{
            set({
                showJobsPanel: show
            });
        },
        // =====================================================================
        // CATALOG FILTERS
        // =====================================================================
        setCatalogFilters: (filters)=>{
            const { catalogFilters } = get();
            set({
                catalogFilters: {
                    ...catalogFilters,
                    ...filters
                }
            });
        },
        clearCatalogFilters: ()=>{
            set({
                catalogFilters: {
                    industry: [],
                    capability: [],
                    status: []
                }
            });
        },
        // =====================================================================
        // MODALS
        // =====================================================================
        openCancelJobModal: (jobId)=>{
            set({
                showCancelJobModal: true,
                cancellingJobId: jobId
            });
        },
        closeCancelJobModal: ()=>{
            set({
                showCancelJobModal: false,
                cancellingJobId: null
            });
        },
        // =====================================================================
        // PROCESSING
        // =====================================================================
        setIsExecuting: (isExecuting)=>{
            set({
                isExecuting
            });
        },
        setIsCancelling: (isCancelling)=>{
            set({
                isCancelling
            });
        },
        // =====================================================================
        // RESET
        // =====================================================================
        reset: ()=>{
            set(initialState);
        }
    }), {
    name: 'agents-ui-store'
}));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/agents/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Agents Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/agents/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/agents/agentsStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/agents/agentsUIStore.ts [app-client] (ecmascript)");
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/vault/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Vault Store Types
 */ // =============================================================================
// FOLDER
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/vault/vaultUIStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useVaultUIStore",
    ()=>useVaultUIStore
]);
/**
 * Cyrenza Vault UI Store
 *
 * CLIENT STATE ONLY - What the user is doing in the UI
 * Server state (folders, files) is managed by React Query hooks
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    // Navigation
    currentFolderId: null,
    expandedFolderIds: new Set(),
    breadcrumb: [],
    // Selection
    selectedFileIds: new Set(),
    selectedFolderIds: new Set(),
    // Drag & Drop
    isDragging: false,
    dragTarget: null,
    // Upload tracking
    uploads: new Map(),
    isUploading: false,
    // Import UI
    urlInput: '',
    isImportingUrl: false,
    showImportModal: false,
    // View
    viewMode: 'grid',
    sortBy: 'name',
    sortOrder: 'asc',
    // Modals
    showNewFolderModal: false,
    showRenameModal: false,
    showDeleteConfirm: false,
    renamingItemId: null,
    deletingItemIds: [],
    // Search
    searchQuery: '',
    isSearching: false
};
const useVaultUIStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // NAVIGATION
        // =====================================================================
        setCurrentFolder: (folderId)=>{
            set({
                currentFolderId: folderId
            });
        },
        toggleFolderExpanded: (folderId)=>{
            const { expandedFolderIds } = get();
            const newExpanded = new Set(expandedFolderIds);
            if (newExpanded.has(folderId)) {
                newExpanded.delete(folderId);
            } else {
                newExpanded.add(folderId);
            }
            set({
                expandedFolderIds: newExpanded
            });
        },
        setBreadcrumb: (breadcrumb)=>{
            set({
                breadcrumb
            });
        },
        // =====================================================================
        // SELECTION
        // =====================================================================
        selectFile: (fileId)=>{
            const { selectedFileIds } = get();
            const newSelected = new Set(selectedFileIds);
            newSelected.add(fileId);
            set({
                selectedFileIds: newSelected
            });
        },
        selectFiles: (fileIds)=>{
            set({
                selectedFileIds: new Set(fileIds)
            });
        },
        deselectFile: (fileId)=>{
            const { selectedFileIds } = get();
            const newSelected = new Set(selectedFileIds);
            newSelected.delete(fileId);
            set({
                selectedFileIds: newSelected
            });
        },
        toggleFileSelection: (fileId)=>{
            const { selectedFileIds } = get();
            const newSelected = new Set(selectedFileIds);
            if (newSelected.has(fileId)) {
                newSelected.delete(fileId);
            } else {
                newSelected.add(fileId);
            }
            set({
                selectedFileIds: newSelected
            });
        },
        selectFolder: (folderId)=>{
            const { selectedFolderIds } = get();
            const newSelected = new Set(selectedFolderIds);
            newSelected.add(folderId);
            set({
                selectedFolderIds: newSelected
            });
        },
        deselectFolder: (folderId)=>{
            const { selectedFolderIds } = get();
            const newSelected = new Set(selectedFolderIds);
            newSelected.delete(folderId);
            set({
                selectedFolderIds: newSelected
            });
        },
        toggleFolderSelection: (folderId)=>{
            const { selectedFolderIds } = get();
            const newSelected = new Set(selectedFolderIds);
            if (newSelected.has(folderId)) {
                newSelected.delete(folderId);
            } else {
                newSelected.add(folderId);
            }
            set({
                selectedFolderIds: newSelected
            });
        },
        clearSelection: ()=>{
            set({
                selectedFileIds: new Set(),
                selectedFolderIds: new Set()
            });
        },
        selectAll: (fileIds)=>{
            set({
                selectedFileIds: new Set(fileIds)
            });
        },
        // =====================================================================
        // DRAG & DROP
        // =====================================================================
        setDragging: (isDragging)=>{
            set({
                isDragging
            });
        },
        setDragTarget: (target)=>{
            set({
                dragTarget: target
            });
        },
        // =====================================================================
        // UPLOAD TRACKING
        // =====================================================================
        addUpload: (upload)=>{
            const { uploads } = get();
            const newUploads = new Map(uploads);
            newUploads.set(upload.file_id, upload);
            set({
                uploads: newUploads,
                isUploading: true
            });
        },
        updateUploadProgress: (fileId, progress)=>{
            const { uploads } = get();
            const upload = uploads.get(fileId);
            if (upload) {
                const newUploads = new Map(uploads);
                newUploads.set(fileId, {
                    ...upload,
                    progress
                });
                set({
                    uploads: newUploads
                });
            }
        },
        setUploadStatus: (fileId, status, error)=>{
            const { uploads } = get();
            const upload = uploads.get(fileId);
            if (upload) {
                const newUploads = new Map(uploads);
                newUploads.set(fileId, {
                    ...upload,
                    status,
                    error
                });
                // Check if any uploads are still in progress
                const stillUploading = Array.from(newUploads.values()).some((u)=>u.status === 'pending' || u.status === 'uploading' || u.status === 'processing');
                set({
                    uploads: newUploads,
                    isUploading: stillUploading
                });
            }
        },
        removeUpload: (fileId)=>{
            const { uploads } = get();
            const newUploads = new Map(uploads);
            newUploads.delete(fileId);
            const stillUploading = Array.from(newUploads.values()).some((u)=>u.status === 'pending' || u.status === 'uploading' || u.status === 'processing');
            set({
                uploads: newUploads,
                isUploading: stillUploading
            });
        },
        clearCompletedUploads: ()=>{
            const { uploads } = get();
            const newUploads = new Map(uploads);
            for (const [id, upload] of newUploads){
                if (upload.status === 'completed' || upload.status === 'error') {
                    newUploads.delete(id);
                }
            }
            set({
                uploads: newUploads
            });
        },
        // =====================================================================
        // IMPORT UI
        // =====================================================================
        setUrlInput: (url)=>{
            set({
                urlInput: url
            });
        },
        setIsImportingUrl: (isImporting)=>{
            set({
                isImportingUrl: isImporting
            });
        },
        setShowImportModal: (show)=>{
            set({
                showImportModal: show
            });
        },
        // =====================================================================
        // VIEW
        // =====================================================================
        setViewMode: (mode)=>{
            set({
                viewMode: mode
            });
        },
        setSortBy: (sortBy)=>{
            set({
                sortBy
            });
        },
        setSortOrder: (order)=>{
            set({
                sortOrder: order
            });
        },
        // =====================================================================
        // MODALS
        // =====================================================================
        openNewFolderModal: ()=>{
            set({
                showNewFolderModal: true
            });
        },
        closeNewFolderModal: ()=>{
            set({
                showNewFolderModal: false
            });
        },
        openRenameModal: (itemId)=>{
            set({
                showRenameModal: true,
                renamingItemId: itemId
            });
        },
        closeRenameModal: ()=>{
            set({
                showRenameModal: false,
                renamingItemId: null
            });
        },
        openDeleteConfirm: (itemIds)=>{
            set({
                showDeleteConfirm: true,
                deletingItemIds: itemIds
            });
        },
        closeDeleteConfirm: ()=>{
            set({
                showDeleteConfirm: false,
                deletingItemIds: []
            });
        },
        // =====================================================================
        // SEARCH
        // =====================================================================
        setSearchQuery: (query)=>{
            set({
                searchQuery: query
            });
        },
        setIsSearching: (isSearching)=>{
            set({
                isSearching
            });
        },
        // =====================================================================
        // RESET
        // =====================================================================
        reset: ()=>{
            set(initialState);
        }
    }), {
    name: 'vault-ui-store'
}));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/vault/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Vault Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/vault/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/vault/vaultStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/vault/vaultUIStore.ts [app-client] (ecmascript)"); // Note: UploadProgress is exported from types.ts, vaultUIStore has its own local version
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/sources/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Sources Store Types
 */ // =============================================================================
// SOURCE
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/sources/sourcesStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectProcessingSources",
    ()=>selectProcessingSources,
    "selectReadySources",
    ()=>selectReadySources,
    "selectSelectedSources",
    ()=>selectSelectedSources,
    "selectSourceStats",
    ()=>selectSourceStats,
    "selectSourcesByType",
    ()=>selectSourcesByType,
    "selectSourcesList",
    ()=>selectSourcesList,
    "useSourcesStore",
    ()=>useSourcesStore
]);
/**
 * Cyrenza Sources Store
 *
 * Manages knowledge sources for RAG and context.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$sources$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/sources.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    sources: new Map(),
    sourcesByType: new Map(),
    searchResults: [],
    lastSearchQuery: null,
    selectedSourceIds: new Set(),
    processingSourceIds: new Set(),
    isLoading: false,
    isSearching: false,
    error: null
};
// =============================================================================
// HELPERS
// =============================================================================
// Map API Source to store Source
function mapApiSource(apiSource) {
    return {
        source_id: apiSource.id,
        workspace_id: undefined,
        name: apiSource.title,
        type: apiSource.type,
        status: apiSource.status === 'active' ? 'ready' : apiSource.status === 'error' ? 'failed' : 'pending',
        url: apiSource.url,
        description: undefined,
        content_hash: undefined,
        chunk_count: undefined,
        token_count: undefined,
        last_indexed_at: apiSource.last_synced,
        created_at: apiSource.created_at,
        updated_at: apiSource.created_at,
        metadata: apiSource.metadata
    };
}
function groupByType(sources) {
    const grouped = new Map();
    sources.forEach((source)=>{
        const existing = grouped.get(source.type) || [];
        existing.push(source);
        grouped.set(source.type, existing);
    });
    return grouped;
}
const useSourcesStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // FETCH ACTIONS
        // =====================================================================
        fetchSources: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$sources$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sourcesApi"].list();
                const sources = new Map();
                const sourcesList = [];
                response.items.forEach((apiSource)=>{
                    const source = mapApiSource(apiSource);
                    sources.set(source.source_id, source);
                    sourcesList.push(source);
                });
                set({
                    sources,
                    sourcesByType: groupByType(sourcesList),
                    isLoading: false
                });
            } catch (error) {
                console.warn('Failed to fetch sources - server may be unavailable:', error.message);
                set({
                    isLoading: false,
                    error: error.message
                });
            // Don't throw - gracefully handle missing server
            }
        },
        fetchSource: async (sourceId)=>{
            const { sources } = get();
            // Return cached if available and ready
            const cached = sources.get(sourceId);
            if (cached && cached.status === 'ready') return cached;
            set({
                isLoading: true
            });
            try {
                const apiSource = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$sources$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sourcesApi"].get(sourceId);
                const source = mapApiSource(apiSource);
                const newSources = new Map(sources);
                newSources.set(sourceId, source);
                set({
                    sources: newSources,
                    isLoading: false
                });
                return source;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        refreshSource: async (sourceId)=>{
            const { processingSourceIds } = get();
            // Mark as processing
            const newProcessing = new Set(processingSourceIds);
            newProcessing.add(sourceId);
            set({
                processingSourceIds: newProcessing
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$sources$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sourcesApi"].sync(sourceId);
                // Poll for completion
                const pollStatus = async ()=>{
                    const source = await get().fetchSource(sourceId);
                    if (source.status === 'ready' || source.status === 'failed') {
                        const currentProcessing = get().processingSourceIds;
                        const updatedProcessing = new Set(currentProcessing);
                        updatedProcessing.delete(sourceId);
                        set({
                            processingSourceIds: updatedProcessing
                        });
                        if (source.status === 'ready') {
                            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('source:indexed', {
                                sourceId,
                                chunkCount: source.chunk_count || 0
                            });
                        }
                    } else {
                        setTimeout(pollStatus, 2000);
                    }
                };
                pollStatus();
            } catch (error) {
                const currentProcessing = get().processingSourceIds;
                const updatedProcessing = new Set(currentProcessing);
                updatedProcessing.delete(sourceId);
                set({
                    processingSourceIds: updatedProcessing,
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // CRUD ACTIONS
        // =====================================================================
        createSource: async (request)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                // Use the create API method
                const apiSource = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$sources$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sourcesApi"].create({
                    title: request.name,
                    url: request.url || '',
                    type: request.type
                });
                const source = mapApiSource(apiSource);
                const { sources } = get();
                const newSources = new Map(sources);
                newSources.set(source.source_id, source);
                set({
                    sources: newSources,
                    sourcesByType: groupByType(Array.from(newSources.values())),
                    isLoading: false
                });
                // Add to processing if indexing
                if (source.status === 'pending' || source.status === 'indexing') {
                    const newProcessing = new Set(get().processingSourceIds);
                    newProcessing.add(source.source_id);
                    set({
                        processingSourceIds: newProcessing
                    });
                }
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('source:created', {
                    sourceId: source.source_id,
                    type: source.type
                });
                return source;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        updateSource: async (sourceId, updates)=>{
            const { sources } = get();
            const source = sources.get(sourceId);
            if (!source) return;
            // Optimistic update
            const updatedSource = {
                ...source,
                ...updates
            };
            const newSources = new Map(sources);
            newSources.set(sourceId, updatedSource);
            set({
                sources: newSources,
                sourcesByType: groupByType(Array.from(newSources.values()))
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$sources$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sourcesApi"].update(sourceId, {
                    title: updates.name
                });
            } catch (error) {
                // Rollback
                set({
                    sources,
                    sourcesByType: groupByType(Array.from(sources.values()))
                });
                throw error;
            }
        },
        deleteSource: async (sourceId)=>{
            const { sources, selectedSourceIds } = get();
            // Optimistic delete
            const newSources = new Map(sources);
            newSources.delete(sourceId);
            const newSelection = new Set(selectedSourceIds);
            newSelection.delete(sourceId);
            set({
                sources: newSources,
                sourcesByType: groupByType(Array.from(newSources.values())),
                selectedSourceIds: newSelection
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$sources$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sourcesApi"].delete(sourceId);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('source:deleted', {
                    sourceId
                });
            } catch (error) {
                // Rollback
                set({
                    sources,
                    sourcesByType: groupByType(Array.from(sources.values())),
                    selectedSourceIds
                });
                throw error;
            }
        },
        deleteSources: async (sourceIds)=>{
            await Promise.all(sourceIds.map((id)=>get().deleteSource(id)));
        },
        // =====================================================================
        // SEARCH ACTIONS
        // =====================================================================
        searchSources: async (request)=>{
            set({
                isSearching: true,
                error: null,
                lastSearchQuery: request.query
            });
            try {
                // Note: Search functionality may need a separate API endpoint
                // For now, filter locally from loaded sources
                const { sources } = get();
                const query = request.query.toLowerCase();
                const results = Array.from(sources.values()).filter((source)=>source.name.toLowerCase().includes(query) || source.description?.toLowerCase().includes(query)).map((source)=>({
                        chunk_id: source.source_id,
                        source_id: source.source_id,
                        source_name: source.name,
                        content: source.description || source.name,
                        score: 1.0,
                        metadata: undefined
                    }));
                set({
                    searchResults: results,
                    isSearching: false
                });
                return results;
            } catch (error) {
                set({
                    isSearching: false,
                    error: error.message
                });
                throw error;
            }
        },
        clearSearchResults: ()=>{
            set({
                searchResults: [],
                lastSearchQuery: null
            });
        },
        // =====================================================================
        // SELECTION ACTIONS
        // =====================================================================
        selectSource: (sourceId, multi = false)=>{
            const { selectedSourceIds } = get();
            if (multi) {
                const newSelection = new Set(selectedSourceIds);
                if (newSelection.has(sourceId)) {
                    newSelection.delete(sourceId);
                } else {
                    newSelection.add(sourceId);
                }
                set({
                    selectedSourceIds: newSelection
                });
            } else {
                set({
                    selectedSourceIds: new Set([
                        sourceId
                    ])
                });
            }
        },
        clearSelection: ()=>{
            set({
                selectedSourceIds: new Set()
            });
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState)
    }), {
    name: 'SourcesStore'
}));
const selectSourcesList = (state)=>Array.from(state.sources.values());
const selectReadySources = (state)=>Array.from(state.sources.values()).filter((s)=>s.status === 'ready');
const selectSourcesByType = (type)=>(state)=>state.sourcesByType.get(type) || [];
const selectProcessingSources = (state)=>Array.from(state.sources.values()).filter((s)=>state.processingSourceIds.has(s.source_id));
const selectSelectedSources = (state)=>Array.from(state.sources.values()).filter((s)=>state.selectedSourceIds.has(s.source_id));
const selectSourceStats = (state)=>{
    const sources = Array.from(state.sources.values());
    return {
        total: sources.length,
        ready: sources.filter((s)=>s.status === 'ready').length,
        processing: sources.filter((s)=>s.status === 'indexing' || s.status === 'pending').length,
        error: sources.filter((s)=>s.status === 'error').length,
        totalChunks: sources.reduce((sum, s)=>sum + (s.chunk_count ?? 0), 0),
        totalTokens: sources.reduce((sum, s)=>sum + (s.token_count ?? 0), 0)
    };
};
// =============================================================================
// EVENT LISTENERS
// =============================================================================
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('workspace:changed', ()=>{
    useSourcesStore.getState().reset();
});
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useSourcesStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/sources/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Sources Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$sources$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/sources/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$sources$2f$sourcesStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/sources/sourcesStore.ts [app-client] (ecmascript)");
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/connections/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Connections Store Types
 */ // =============================================================================
// CONNECTION
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/connections/connectionsStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectActiveConnections",
    ()=>selectActiveConnections,
    "selectConnectionsByCategory",
    ()=>selectConnectionsByCategory,
    "selectConnectionsByProvider",
    ()=>selectConnectionsByProvider,
    "selectConnectionsList",
    ()=>selectConnectionsList,
    "selectDatabaseConnections",
    ()=>selectDatabaseConnections,
    "selectHasConnection",
    ()=>selectHasConnection,
    "selectProvidersByCategory",
    ()=>selectProvidersByCategory,
    "selectStorageConnections",
    ()=>selectStorageConnections,
    "useConnectionsStore",
    ()=>useConnectionsStore
]);
/**
 * Cyrenza Connections Store
 *
 * Manages external integrations and data connections.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/connections.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    connections: new Map(),
    connectionsByProvider: new Map(),
    connectionsByCategory: new Map(),
    availableProviders: [],
    pendingOAuth: null,
    isLoading: false,
    isTesting: false,
    error: null
};
// =============================================================================
// HELPERS
// =============================================================================
// Map API Integration to store Connection
// Handles both old and new backend API response formats
function mapApiConnection(apiConnection) {
    const category = apiConnection.category || 'other';
    const provider = apiConnection.provider || apiConnection.type || apiConnection.name;
    const status = apiConnection.status === 'connected' ? 'connected' : apiConnection.status === 'error' ? 'error' : 'disconnected';
    return {
        connection_id: apiConnection.id,
        workspace_id: undefined,
        provider,
        name: apiConnection.name,
        status,
        category,
        config: apiConnection.scopes ? {
            scopes: apiConnection.scopes
        } : undefined,
        last_synced_at: apiConnection.last_synced || apiConnection.last_sync_at,
        created_at: apiConnection.created_at || apiConnection.connected_at || new Date().toISOString(),
        updated_at: apiConnection.created_at || apiConnection.connected_at || new Date().toISOString(),
        metadata: apiConnection.account_email ? {
            account_email: apiConnection.account_email
        } : undefined
    };
}
function groupByProvider(connections) {
    const grouped = new Map();
    connections.forEach((conn)=>{
        const existing = grouped.get(conn.provider) || [];
        existing.push(conn);
        grouped.set(conn.provider, existing);
    });
    return grouped;
}
function groupByCategory(connections) {
    const grouped = new Map();
    connections.forEach((conn)=>{
        const existing = grouped.get(conn.category) || [];
        existing.push(conn);
        grouped.set(conn.category, existing);
    });
    return grouped;
}
const useConnectionsStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // FETCH ACTIONS
        // =====================================================================
        fetchConnections: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["connectionsApi"].list();
                const connections = new Map();
                const connectionsList = [];
                response.items.forEach((apiConn)=>{
                    const connection = mapApiConnection(apiConn);
                    connections.set(connection.connection_id, connection);
                    connectionsList.push(connection);
                });
                set({
                    connections,
                    connectionsByProvider: groupByProvider(connectionsList),
                    connectionsByCategory: groupByCategory(connectionsList),
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchConnection: async (connectionId)=>{
            const { connections } = get();
            set({
                isLoading: true
            });
            try {
                const apiConn = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["connectionsApi"].get(connectionId);
                const connection = mapApiConnection(apiConn);
                const newConnections = new Map(connections);
                newConnections.set(connectionId, connection);
                set({
                    connections: newConnections,
                    connectionsByProvider: groupByProvider(Array.from(newConnections.values())),
                    connectionsByCategory: groupByCategory(Array.from(newConnections.values())),
                    isLoading: false
                });
                return connection;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchAvailableProviders: async ()=>{
            set({
                isLoading: true
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["connectionsApi"].listProviders();
                const providers = response.providers.map((p)=>({
                        provider: p.type || p.id || p.name,
                        name: p.name,
                        category: p.category || 'other',
                        description: p.description || '',
                        icon_url: p.icon_url,
                        auth_type: 'oauth2',
                        required_scopes: p.scopes || [],
                        optional_scopes: [],
                        documentation_url: undefined
                    }));
                set({
                    availableProviders: providers,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // OAUTH ACTIONS
        // =====================================================================
        startOAuth: async (request)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["connectionsApi"].getAuthUrl(request.provider, request.redirect_uri);
                set({
                    pendingOAuth: {
                        provider: request.provider,
                        state: response.state
                    },
                    isLoading: false
                });
                return {
                    auth_url: response.auth_url,
                    state: response.state
                };
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        completeOAuth: async (request)=>{
            const { pendingOAuth } = get();
            if (!pendingOAuth || pendingOAuth.state !== request.state) {
                throw new Error('Invalid OAuth state');
            }
            set({
                isLoading: true,
                error: null
            });
            try {
                const apiConn = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["connectionsApi"].completeAuth(request.provider, request.code, request.state);
                const connection = mapApiConnection(apiConn);
                const { connections } = get();
                const newConnections = new Map(connections);
                newConnections.set(connection.connection_id, connection);
                set({
                    connections: newConnections,
                    connectionsByProvider: groupByProvider(Array.from(newConnections.values())),
                    connectionsByCategory: groupByCategory(Array.from(newConnections.values())),
                    pendingOAuth: null,
                    isLoading: false
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('connections:connected', {
                    connectionId: connection.connection_id,
                    provider: connection.provider
                });
                return connection;
            } catch (error) {
                set({
                    pendingOAuth: null,
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        cancelOAuth: ()=>{
            set({
                pendingOAuth: null
            });
        },
        // =====================================================================
        // CRUD ACTIONS
        // =====================================================================
        createConnection: async (_request)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                // Note: The current API only supports OAuth-based connections
                // For non-OAuth connections, use startOAuth/completeOAuth flow
                throw new Error('Direct connection creation not supported. Use OAuth flow.');
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        updateConnection: async (connectionId, updates)=>{
            const { connections } = get();
            const connection = connections.get(connectionId);
            if (!connection) return;
            // Optimistic update
            const updatedConnection = {
                ...connection,
                ...updates
            };
            const newConnections = new Map(connections);
            newConnections.set(connectionId, updatedConnection);
            set({
                connections: newConnections,
                connectionsByProvider: groupByProvider(Array.from(newConnections.values())),
                connectionsByCategory: groupByCategory(Array.from(newConnections.values()))
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["connectionsApi"].updateSettings(connectionId, {
                    sync_frequency: updates.config?.sync_frequency
                });
            } catch (error) {
                // Rollback
                set({
                    connections,
                    connectionsByProvider: groupByProvider(Array.from(connections.values())),
                    connectionsByCategory: groupByCategory(Array.from(connections.values()))
                });
                throw error;
            }
        },
        deleteConnection: async (connectionId)=>{
            const { connections } = get();
            // Optimistic delete
            const newConnections = new Map(connections);
            newConnections.delete(connectionId);
            set({
                connections: newConnections,
                connectionsByProvider: groupByProvider(Array.from(newConnections.values())),
                connectionsByCategory: groupByCategory(Array.from(newConnections.values()))
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["connectionsApi"].disconnect(connectionId);
                const connection = connections.get(connectionId);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('connections:disconnected', {
                    connectionId,
                    provider: connection?.provider || ''
                });
            } catch (error) {
                // Rollback
                set({
                    connections,
                    connectionsByProvider: groupByProvider(Array.from(connections.values())),
                    connectionsByCategory: groupByCategory(Array.from(connections.values()))
                });
                throw error;
            }
        },
        // =====================================================================
        // SYNC ACTIONS
        // =====================================================================
        syncConnection: async (connectionId)=>{
            const { connections } = get();
            const connection = connections.get(connectionId);
            if (!connection) return;
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["connectionsApi"].sync(connectionId);
                // Poll for completion
                const pollSync = async ()=>{
                    const updated = await get().fetchConnection(connectionId);
                    if (updated.status === 'connected' || updated.status === 'active') {
                        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('connections:sync_completed', {
                            connectionId
                        });
                    } else if (updated.status === 'error') {
                        set({
                            error: updated.metadata?.last_error || 'Sync failed'
                        });
                    } else {
                        setTimeout(pollSync, 3000);
                    }
                };
                pollSync();
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        testConnection: async (request)=>{
            set({
                isTesting: true,
                error: null
            });
            try {
                if (!request.connection_id) {
                    throw new Error('Connection ID is required');
                }
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$connections$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["connectionsApi"].test(request.connection_id);
                set({
                    isTesting: false
                });
                return {
                    success: response.success,
                    message: response.message,
                    latency_ms: undefined
                };
            } catch (error) {
                set({
                    isTesting: false,
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState)
    }), {
    name: 'ConnectionsStore'
}));
const selectConnectionsList = (state)=>Array.from(state.connections.values());
const selectActiveConnections = (state)=>Array.from(state.connections.values()).filter((c)=>c.status === 'active');
const selectConnectionsByProvider = (provider)=>(state)=>state.connectionsByProvider.get(provider) || [];
const selectConnectionsByCategory = (category)=>(state)=>state.connectionsByCategory.get(category) || [];
const selectStorageConnections = (state)=>state.connectionsByCategory.get('storage') || [];
const selectDatabaseConnections = (state)=>state.connectionsByCategory.get('database') || [];
const selectProvidersByCategory = (category)=>(state)=>state.availableProviders.filter((p)=>p.category === category);
const selectHasConnection = (provider)=>(state)=>(state.connectionsByProvider.get(provider)?.length || 0) > 0;
// =============================================================================
// EVENT LISTENERS
// =============================================================================
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('workspace:changed', ()=>{
    useConnectionsStore.getState().reset();
});
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useConnectionsStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/connections/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Connections Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$connections$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/connections/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$connections$2f$connectionsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/connections/connectionsStore.ts [app-client] (ecmascript)");
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/knowledge/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Knowledge Store Types
 */ // =============================================================================
// ENCYCLOPEDIA ARTICLE
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/knowledge/knowledgeStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectArticlesInCategory",
    ()=>selectArticlesInCategory,
    "selectArticlesList",
    ()=>selectArticlesList,
    "selectCategoryTree",
    ()=>selectCategoryTree,
    "selectCurrentArticle",
    ()=>selectCurrentArticle,
    "selectCurrentCategory",
    ()=>selectCurrentCategory,
    "selectPublishedArticles",
    ()=>selectPublishedArticles,
    "selectRecentArticles",
    ()=>selectRecentArticles,
    "useKnowledgeStore",
    ()=>useKnowledgeStore
]);
/**
 * Cyrenza Knowledge Store
 *
 * Manages Encyclopedia articles and knowledge base content.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/knowledge.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    articles: new Map(),
    articlesByCategory: new Map(),
    categories: new Map(),
    rootCategories: [],
    searchResults: [],
    lastSearchQuery: null,
    currentArticleId: null,
    currentCategoryId: null,
    isLoading: false,
    isSaving: false,
    error: null,
    hasMoreArticles: true,
    articlesCursor: null
};
// =============================================================================
// HELPERS
// =============================================================================
// Map API KnowledgePattern/KnowledgeArticle to store EncyclopediaArticle
// Handles both new pattern-based API and old article-based API
function mapApiArticle(apiArticle) {
    // Map pattern fields to article fields for compatibility
    const title = apiArticle.title || apiArticle.name || 'Untitled';
    const content = apiArticle.content || apiArticle.description || '';
    const category = apiArticle.category || apiArticle.type || 'uncategorized';
    const status = apiArticle.status || 'published';
    return {
        article_id: apiArticle.id,
        workspace_id: undefined,
        title,
        slug: apiArticle.id,
        content,
        excerpt: content.substring(0, 200),
        category_id: category,
        status,
        author_id: apiArticle.author_id || 'system',
        author_name: undefined,
        tags: apiArticle.tags || [],
        view_count: 0,
        created_at: apiArticle.created_at || new Date().toISOString(),
        updated_at: apiArticle.updated_at || new Date().toISOString(),
        published_at: status === 'published' ? apiArticle.updated_at || new Date().toISOString() : undefined,
        metadata: apiArticle.confidence !== undefined ? {
            confidence: apiArticle.confidence
        } : undefined
    };
}
// Map category string to KnowledgeCategory
function mapCategory(categoryName, index) {
    return {
        category_id: categoryName,
        workspace_id: undefined,
        name: categoryName,
        slug: categoryName.toLowerCase().replace(/\s+/g, '-'),
        description: undefined,
        parent_category_id: undefined,
        article_count: 0,
        color: undefined,
        icon: undefined,
        order: index,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
}
function groupArticlesByCategory(articles) {
    const grouped = new Map();
    articles.forEach((article)=>{
        const categoryId = article.category_id || 'uncategorized';
        const existing = grouped.get(categoryId) || [];
        existing.push(article);
        grouped.set(categoryId, existing);
    });
    return grouped;
}
const useKnowledgeStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // ARTICLE ACTIONS
        // =====================================================================
        fetchArticles: async (categoryId, limit = 20)=>{
            set({
                isLoading: true,
                error: null,
                currentCategoryId: categoryId || null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["knowledgeApi"].list(categoryId, undefined, 1, limit);
                const articles = new Map();
                const articlesList = [];
                response.items.forEach((apiArticle)=>{
                    const article = mapApiArticle(apiArticle);
                    articles.set(article.article_id, article);
                    articlesList.push(article);
                });
                set({
                    articles,
                    articlesByCategory: groupArticlesByCategory(articlesList),
                    isLoading: false,
                    hasMoreArticles: response.has_more || false,
                    articlesCursor: null
                });
            } catch (error) {
                console.warn('Failed to fetch articles - server may be unavailable:', error.message);
                set({
                    isLoading: false,
                    error: error.message
                });
            // Don't throw - gracefully handle missing server
            }
        },
        fetchMoreArticles: async ()=>{
            const { hasMoreArticles, isLoading, currentCategoryId, articles } = get();
            if (!hasMoreArticles || isLoading) return;
            set({
                isLoading: true
            });
            try {
                const currentPage = Math.ceil(articles.size / 20) + 1;
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["knowledgeApi"].list(currentCategoryId || undefined, undefined, currentPage, 20);
                const newArticles = new Map(articles);
                const allArticles = [];
                response.items.forEach((apiArticle)=>{
                    const article = mapApiArticle(apiArticle);
                    newArticles.set(article.article_id, article);
                });
                newArticles.forEach((article)=>allArticles.push(article));
                set({
                    articles: newArticles,
                    articlesByCategory: groupArticlesByCategory(allArticles),
                    isLoading: false,
                    hasMoreArticles: response.has_more || false,
                    articlesCursor: null
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
            }
        },
        fetchArticle: async (articleId)=>{
            const { articles } = get();
            // Return cached if available
            const cached = articles.get(articleId);
            if (cached) return cached;
            set({
                isLoading: true
            });
            try {
                const apiArticle = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["knowledgeApi"].get(articleId);
                const article = mapApiArticle(apiArticle);
                const newArticles = new Map(articles);
                newArticles.set(articleId, article);
                set({
                    articles: newArticles,
                    isLoading: false
                });
                return article;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchArticleBySlug: async (slug)=>{
            const { articles } = get();
            // Check cache by slug
            for (const article of articles.values()){
                if (article.slug === slug) return article;
            }
            // Try to fetch by ID (slug is ID in our mapping)
            set({
                isLoading: true
            });
            try {
                const apiArticle = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["knowledgeApi"].get(slug);
                const article = mapApiArticle(apiArticle);
                const newArticles = new Map(articles);
                newArticles.set(article.article_id, article);
                set({
                    articles: newArticles,
                    isLoading: false
                });
                return article;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        createArticle: async (request)=>{
            set({
                isSaving: true,
                error: null
            });
            try {
                const apiArticle = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["knowledgeApi"].create({
                    title: request.title,
                    content: request.content,
                    category: request.category_id || '',
                    tags: request.tags
                });
                const article = mapApiArticle(apiArticle);
                const { articles } = get();
                const newArticles = new Map(articles);
                newArticles.set(article.article_id, article);
                const allArticles = Array.from(newArticles.values());
                set({
                    articles: newArticles,
                    articlesByCategory: groupArticlesByCategory(allArticles),
                    currentArticleId: article.article_id,
                    isSaving: false
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('knowledge:article_created', {
                    articleId: article.article_id
                });
                return article;
            } catch (error) {
                set({
                    isSaving: false,
                    error: error.message
                });
                throw error;
            }
        },
        updateArticle: async (articleId, request)=>{
            const { articles } = get();
            const article = articles.get(articleId);
            if (!article) return;
            // Optimistic update
            const updatedArticle = {
                ...article,
                ...request,
                tags: request.tags || article.tags,
                updated_at: new Date().toISOString()
            };
            const newArticles = new Map(articles);
            newArticles.set(articleId, updatedArticle);
            set({
                articles: newArticles,
                articlesByCategory: groupArticlesByCategory(Array.from(newArticles.values())),
                isSaving: true
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["knowledgeApi"].update(articleId, {
                    title: request.title,
                    content: request.content,
                    category: request.category_id,
                    tags: request.tags
                });
                set({
                    isSaving: false
                });
            } catch (error) {
                // Rollback
                set({
                    articles,
                    articlesByCategory: groupArticlesByCategory(Array.from(articles.values())),
                    isSaving: false
                });
                throw error;
            }
        },
        deleteArticle: async (articleId)=>{
            const { articles, currentArticleId } = get();
            // Optimistic delete
            const newArticles = new Map(articles);
            newArticles.delete(articleId);
            set({
                articles: newArticles,
                articlesByCategory: groupArticlesByCategory(Array.from(newArticles.values())),
                currentArticleId: currentArticleId === articleId ? null : currentArticleId
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["knowledgeApi"].delete(articleId);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('knowledge:article_deleted', {
                    articleId
                });
            } catch (error) {
                // Rollback
                set({
                    articles,
                    articlesByCategory: groupArticlesByCategory(Array.from(articles.values())),
                    currentArticleId
                });
                throw error;
            }
        },
        publishArticle: async (articleId)=>{
            await get().updateArticle(articleId, {
                status: 'published'
            });
        },
        archiveArticle: async (articleId)=>{
            await get().updateArticle(articleId, {
                status: 'archived'
            });
        },
        // =====================================================================
        // CATEGORY ACTIONS
        // =====================================================================
        fetchCategories: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["knowledgeApi"].listCategories();
                const categories = new Map();
                const rootCategories = [];
                response.categories.forEach((categoryName, index)=>{
                    const category = mapCategory(categoryName, index);
                    categories.set(category.category_id, category);
                    rootCategories.push(category);
                });
                // Sort by order
                rootCategories.sort((a, b)=>a.order - b.order);
                set({
                    categories,
                    rootCategories,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        createCategory: async (name, _parentId)=>{
            // Note: Current API doesn't support creating categories
            // Categories are created when articles are created with new category names
            const { categories, rootCategories } = get();
            const category = mapCategory(name, categories.size);
            const newCategories = new Map(categories);
            newCategories.set(category.category_id, category);
            set({
                categories: newCategories,
                rootCategories: [
                    ...rootCategories,
                    category
                ].sort((a, b)=>a.order - b.order)
            });
            return category;
        },
        updateCategory: async (categoryId, updates)=>{
            const { categories, rootCategories } = get();
            const category = categories.get(categoryId);
            if (!category) return;
            // Local update only - API doesn't support category updates
            const updatedCategory = {
                ...category,
                ...updates
            };
            const newCategories = new Map(categories);
            newCategories.set(categoryId, updatedCategory);
            const newRootCategories = rootCategories.map((c)=>c.category_id === categoryId ? updatedCategory : c);
            set({
                categories: newCategories,
                rootCategories: newRootCategories
            });
        },
        deleteCategory: async (categoryId)=>{
            const { categories, rootCategories, currentCategoryId } = get();
            // Local delete only - API doesn't support category deletion
            const newCategories = new Map(categories);
            newCategories.delete(categoryId);
            const newRootCategories = rootCategories.filter((c)=>c.category_id !== categoryId);
            set({
                categories: newCategories,
                rootCategories: newRootCategories,
                currentCategoryId: currentCategoryId === categoryId ? null : currentCategoryId
            });
        },
        // =====================================================================
        // SEARCH ACTIONS
        // =====================================================================
        searchArticles: async (request)=>{
            set({
                isLoading: true,
                error: null,
                lastSearchQuery: request.query
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$knowledge$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["knowledgeApi"].search(request.query, request.category_id);
                const results = response.map(mapApiArticle);
                set({
                    searchResults: results,
                    isLoading: false
                });
                return results;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        clearSearchResults: ()=>{
            set({
                searchResults: [],
                lastSearchQuery: null
            });
        },
        // =====================================================================
        // NAVIGATION ACTIONS
        // =====================================================================
        selectArticle: (articleId)=>{
            set({
                currentArticleId: articleId
            });
            if (articleId) {
                const { articles } = get();
                if (!articles.has(articleId)) {
                    get().fetchArticle(articleId);
                }
            }
        },
        selectCategory: (categoryId)=>{
            set({
                currentCategoryId: categoryId
            });
            get().fetchArticles(categoryId || undefined);
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState)
    }), {
    name: 'KnowledgeStore'
}));
const selectArticlesList = (state)=>Array.from(state.articles.values());
const selectPublishedArticles = (state)=>Array.from(state.articles.values()).filter((a)=>a.status === 'published');
const selectCurrentArticle = (state)=>{
    if (!state.currentArticleId) return null;
    return state.articles.get(state.currentArticleId) || null;
};
const selectCurrentCategory = (state)=>{
    if (!state.currentCategoryId) return null;
    return state.categories.get(state.currentCategoryId) || null;
};
const selectArticlesInCategory = (categoryId)=>(state)=>state.articlesByCategory.get(categoryId) || [];
const selectCategoryTree = (state)=>{
    const buildTree = (parentId)=>{
        return Array.from(state.categories.values()).filter((c)=>c.parent_category_id === parentId).sort((a, b)=>a.order - b.order);
    };
    return buildTree(null);
};
const selectRecentArticles = (limit = 10)=>(state)=>Array.from(state.articles.values()).sort((a, b)=>new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()).slice(0, limit);
// =============================================================================
// EVENT LISTENERS
// =============================================================================
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('workspace:changed', ()=>{
    useKnowledgeStore.getState().reset();
});
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useKnowledgeStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/knowledge/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Knowledge Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$knowledge$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/knowledge/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$knowledge$2f$knowledgeStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/knowledge/knowledgeStore.ts [app-client] (ecmascript)");
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/artifacts/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Artifacts Store Types
 */ // =============================================================================
// ARTIFACT
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/artifacts/artifactsStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectArtifactVersions",
    ()=>selectArtifactVersions,
    "selectArtifactsByConversation",
    ()=>selectArtifactsByConversation,
    "selectArtifactsByType",
    ()=>selectArtifactsByType,
    "selectArtifactsList",
    ()=>selectArtifactsList,
    "selectReadyArtifacts",
    ()=>selectReadyArtifacts,
    "selectRecentArtifacts",
    ()=>selectRecentArtifacts,
    "selectSelectedArtifact",
    ()=>selectSelectedArtifact,
    "useArtifactsStore",
    ()=>useArtifactsStore
]);
/**
 * Cyrenza Artifacts Store
 *
 * Manages AI-generated outputs and documents.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$artifacts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/artifacts.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    artifacts: new Map(),
    artifactsByType: new Map(),
    artifactsByConversation: new Map(),
    versions: new Map(),
    selectedArtifactId: null,
    isLoading: false,
    isSaving: false,
    isExporting: false,
    error: null,
    hasMoreArtifacts: true,
    artifactsCursor: null
};
// =============================================================================
// HELPERS
// =============================================================================
// Map format from API to store format
function mapFormat(format) {
    switch(format){
        case 'pdf':
            return 'plain';
        default:
            return format;
    }
}
// Map API Artifact to store Artifact
function mapApiArtifact(apiArtifact) {
    return {
        artifact_id: apiArtifact.id,
        conversation_id: apiArtifact.conversation_id,
        agent_id: apiArtifact.agent_id,
        name: apiArtifact.title,
        type: apiArtifact.type,
        status: 'ready',
        content: apiArtifact.content,
        content_format: mapFormat(apiArtifact.format),
        created_at: apiArtifact.created_at,
        updated_at: apiArtifact.created_at,
        metadata: apiArtifact.metadata
    };
}
function groupByType(artifacts) {
    const grouped = new Map();
    artifacts.forEach((artifact)=>{
        const existing = grouped.get(artifact.type) || [];
        existing.push(artifact);
        grouped.set(artifact.type, existing);
    });
    return grouped;
}
function groupByConversation(artifacts) {
    const grouped = new Map();
    artifacts.forEach((artifact)=>{
        if (artifact.conversation_id) {
            const existing = grouped.get(artifact.conversation_id) || [];
            existing.push(artifact);
            grouped.set(artifact.conversation_id, existing);
        }
    });
    return grouped;
}
const useArtifactsStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // FETCH ACTIONS
        // =====================================================================
        fetchArtifacts: async (limit = 20)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$artifacts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["artifactsApi"].list(undefined, undefined, 1, limit);
                const artifacts = new Map();
                const artifactsList = [];
                response.items.forEach((apiArtifact)=>{
                    const artifact = mapApiArtifact(apiArtifact);
                    artifacts.set(artifact.artifact_id, artifact);
                    artifactsList.push(artifact);
                });
                set({
                    artifacts,
                    artifactsByType: groupByType(artifactsList),
                    artifactsByConversation: groupByConversation(artifactsList),
                    isLoading: false,
                    hasMoreArtifacts: response.has_more || false,
                    artifactsCursor: null
                });
            } catch (error) {
                console.warn('Failed to fetch artifacts - server may be unavailable:', error.message);
                set({
                    isLoading: false,
                    error: error.message
                });
            // Don't throw - gracefully handle missing server
            }
        },
        fetchMoreArtifacts: async ()=>{
            const { hasMoreArtifacts, isLoading, artifacts } = get();
            if (!hasMoreArtifacts || isLoading) return;
            set({
                isLoading: true
            });
            try {
                const currentPage = Math.ceil(artifacts.size / 20) + 1;
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$artifacts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["artifactsApi"].list(undefined, undefined, currentPage, 20);
                const newArtifacts = new Map(artifacts);
                const allArtifacts = [];
                response.items.forEach((apiArtifact)=>{
                    const artifact = mapApiArtifact(apiArtifact);
                    newArtifacts.set(artifact.artifact_id, artifact);
                });
                newArtifacts.forEach((artifact)=>allArtifacts.push(artifact));
                set({
                    artifacts: newArtifacts,
                    artifactsByType: groupByType(allArtifacts),
                    artifactsByConversation: groupByConversation(allArtifacts),
                    isLoading: false,
                    hasMoreArtifacts: response.has_more || false,
                    artifactsCursor: null
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
            }
        },
        fetchArtifact: async (artifactId)=>{
            const { artifacts } = get();
            // Return cached if available
            const cached = artifacts.get(artifactId);
            if (cached && cached.status === 'ready') return cached;
            set({
                isLoading: true
            });
            try {
                const apiArtifact = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$artifacts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["artifactsApi"].get(artifactId);
                const artifact = mapApiArtifact(apiArtifact);
                const newArtifacts = new Map(artifacts);
                newArtifacts.set(artifactId, artifact);
                set({
                    artifacts: newArtifacts,
                    isLoading: false
                });
                return artifact;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchArtifactsByConversation: async (conversationId)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$artifacts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["artifactsApi"].getByConversation(conversationId);
                const { artifacts, artifactsByConversation } = get();
                const newArtifacts = new Map(artifacts);
                const conversationArtifacts = [];
                response.forEach((apiArtifact)=>{
                    const artifact = mapApiArtifact(apiArtifact);
                    newArtifacts.set(artifact.artifact_id, artifact);
                    conversationArtifacts.push(artifact);
                });
                const newByConversation = new Map(artifactsByConversation);
                newByConversation.set(conversationId, conversationArtifacts);
                set({
                    artifacts: newArtifacts,
                    artifactsByConversation: newByConversation,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchVersions: async (_artifactId)=>{
            // Note: Versions API not available - return empty array
            return [];
        },
        // =====================================================================
        // CRUD ACTIONS
        // =====================================================================
        createArtifact: async (_request)=>{
            // Note: Create artifact API not available - artifacts are created by agents
            throw new Error('Artifacts can only be created by AI agents');
        },
        updateArtifact: async (artifactId, request)=>{
            const { artifacts } = get();
            const artifact = artifacts.get(artifactId);
            if (!artifact) return;
            // Note: Update artifact API not available - local update only
            const updatedArtifact = {
                ...artifact,
                ...request,
                updated_at: new Date().toISOString()
            };
            const newArtifacts = new Map(artifacts);
            newArtifacts.set(artifactId, updatedArtifact);
            const allArtifacts = Array.from(newArtifacts.values());
            set({
                artifacts: newArtifacts,
                artifactsByType: groupByType(allArtifacts),
                artifactsByConversation: groupByConversation(allArtifacts)
            });
        },
        deleteArtifact: async (artifactId)=>{
            const { artifacts, selectedArtifactId } = get();
            // Optimistic delete
            const newArtifacts = new Map(artifacts);
            newArtifacts.delete(artifactId);
            const allArtifacts = Array.from(newArtifacts.values());
            set({
                artifacts: newArtifacts,
                artifactsByType: groupByType(allArtifacts),
                artifactsByConversation: groupByConversation(allArtifacts),
                selectedArtifactId: selectedArtifactId === artifactId ? null : selectedArtifactId
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$artifacts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["artifactsApi"].delete(artifactId);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('artifact:deleted', {
                    artifactId
                });
            } catch (error) {
                // Rollback
                set({
                    artifacts,
                    artifactsByType: groupByType(Array.from(artifacts.values())),
                    artifactsByConversation: groupByConversation(Array.from(artifacts.values())),
                    selectedArtifactId
                });
                throw error;
            }
        },
        archiveArtifact: async (artifactId)=>{
            const { artifacts } = get();
            const artifact = artifacts.get(artifactId);
            if (!artifact) return;
            // Note: Archive API not available - local update only
            const updatedArtifact = {
                ...artifact,
                status: 'archived'
            };
            const newArtifacts = new Map(artifacts);
            newArtifacts.set(artifactId, updatedArtifact);
            set({
                artifacts: newArtifacts
            });
        },
        restoreVersion: async (_artifactId, _versionId)=>{
            // Note: Version restore API not available
            throw new Error('Version restore not available');
        },
        // =====================================================================
        // EXPORT ACTIONS
        // =====================================================================
        exportArtifact: async (artifactId, request)=>{
            set({
                isExporting: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$artifacts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["artifactsApi"].export(artifactId, request.format);
                // Create download link
                const blob = new Blob([
                    response
                ]);
                const url = window.URL.createObjectURL(blob);
                const artifact = get().artifacts.get(artifactId);
                const link = document.createElement('a');
                link.href = url;
                link.download = `${artifact?.name || 'artifact'}.${request.format}`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
                set({
                    isExporting: false
                });
            } catch (error) {
                set({
                    isExporting: false,
                    error: error.message
                });
                throw error;
            }
        },
        copyToClipboard: async (artifactId)=>{
            const artifact = get().artifacts.get(artifactId);
            if (!artifact) return;
            try {
                await navigator.clipboard.writeText(artifact.content);
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // SELECTION ACTIONS
        // =====================================================================
        selectArtifact: (artifactId)=>{
            set({
                selectedArtifactId: artifactId
            });
            if (artifactId) {
                const { artifacts } = get();
                if (!artifacts.has(artifactId)) {
                    get().fetchArtifact(artifactId);
                }
            }
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState)
    }), {
    name: 'ArtifactsStore'
}));
const selectArtifactsList = (state)=>Array.from(state.artifacts.values());
const selectReadyArtifacts = (state)=>Array.from(state.artifacts.values()).filter((a)=>a.status === 'ready');
const selectSelectedArtifact = (state)=>{
    if (!state.selectedArtifactId) return null;
    return state.artifacts.get(state.selectedArtifactId) || null;
};
const selectArtifactsByType = (type)=>(state)=>state.artifactsByType.get(type) || [];
const selectArtifactsByConversation = (conversationId)=>(state)=>state.artifactsByConversation.get(conversationId) || [];
const selectRecentArtifacts = (limit = 10)=>(state)=>Array.from(state.artifacts.values()).filter((a)=>a.status === 'ready').sort((a, b)=>new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, limit);
const selectArtifactVersions = (artifactId)=>(state)=>state.versions.get(artifactId) || [];
// =============================================================================
// EVENT LISTENERS
// =============================================================================
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('workspace:changed', ()=>{
    useArtifactsStore.getState().reset();
});
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useArtifactsStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/artifacts/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Artifacts Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$artifacts$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/artifacts/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$artifacts$2f$artifactsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/artifacts/artifactsStore.ts [app-client] (ecmascript)");
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/workspaces/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Workspaces Store Types
 * 
 * User API (/v1/workspaces) - For regular users managing their own workspaces.
 */ // =============================================================================
// MEMBER ROLES
// =============================================================================
// API Member roles: viewer, editor, owner
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/workspaces/workspacesStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectCurrentWorkspace",
    ()=>selectCurrentWorkspace,
    "selectCurrentWorkspaceMembers",
    ()=>selectCurrentWorkspaceMembers,
    "selectPendingInvitations",
    ()=>selectPendingInvitations,
    "selectWorkspaceMembers",
    ()=>selectWorkspaceMembers,
    "selectWorkspaceStats",
    ()=>selectWorkspaceStats,
    "selectWorkspacesList",
    ()=>selectWorkspacesList,
    "useWorkspacesStore",
    ()=>useWorkspacesStore
]);
/**
 * Cyrenza Workspaces Store
 *
 * Manages workspaces, members, and invitations.
 * User API (/v1/workspaces) - For regular users managing their own workspaces.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/workspaces.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/interceptors.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    workspaces: new Map(),
    currentWorkspaceId: null,
    members: new Map(),
    pendingInvitations: [],
    isLoading: false,
    isSaving: false,
    error: null
};
// =============================================================================
// HELPERS
// =============================================================================
// Map API WorkspaceResponse to store Workspace
function mapApiWorkspace(apiWorkspace) {
    return {
        workspace_id: apiWorkspace.workspace_id,
        name: apiWorkspace.name,
        description: apiWorkspace.description,
        shared: apiWorkspace.shared,
        is_personal: apiWorkspace.is_personal,
        created_at: apiWorkspace.created_at,
        updated_at: apiWorkspace.updated_at,
        owner_id: apiWorkspace.owner_id,
        owner_email: apiWorkspace.owner_email,
        member_count: apiWorkspace.member_count,
        document_count: apiWorkspace.document_count,
        artifact_count: apiWorkspace.artifact_count,
        is_archived: apiWorkspace.is_archived,
        user_role: apiWorkspace.user_role,
        settings: apiWorkspace.settings,
        // Legacy fields
        type: apiWorkspace.shared ? 'team' : 'personal'
    };
}
// Map legacy role to new MemberRole
function mapToMemberRole(role) {
    switch(role){
        case 'owner':
            return 'owner';
        case 'admin':
        case 'member':
            return 'editor';
        case 'viewer':
        default:
            return 'viewer';
    }
}
const useWorkspacesStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // WORKSPACE CRUD
        // =====================================================================
        fetchWorkspaces: async (options)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].list(options);
                const workspaces = new Map();
                response.workspaces.forEach((apiWorkspace)=>{
                    const workspace = mapApiWorkspace(apiWorkspace);
                    workspaces.set(workspace.workspace_id, workspace);
                });
                const { currentWorkspaceId } = get();
                // Set default workspace if none selected
                // Priority: 1) Personal workspace, 2) First available workspace
                if (!currentWorkspaceId && workspaces.size > 0) {
                    // Find personal workspace first
                    const personalWorkspace = Array.from(workspaces.values()).find((ws)=>ws.is_personal);
                    const defaultWorkspace = personalWorkspace || workspaces.values().next().value;
                    if (defaultWorkspace) {
                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(defaultWorkspace.workspace_id);
                        set({
                            workspaces,
                            currentWorkspaceId: defaultWorkspace.workspace_id,
                            isLoading: false
                        });
                        return;
                    }
                }
                set({
                    workspaces,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchWorkspace: async (workspaceId)=>{
            const { workspaces } = get();
            set({
                isLoading: true
            });
            try {
                const apiWorkspace = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].get(workspaceId);
                const workspace = mapApiWorkspace(apiWorkspace);
                const newWorkspaces = new Map(workspaces);
                newWorkspaces.set(workspaceId, workspace);
                set({
                    workspaces: newWorkspaces,
                    isLoading: false
                });
                return workspace;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        createWorkspace: async (request)=>{
            set({
                isSaving: true,
                error: null
            });
            try {
                const apiWorkspace = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].create(request);
                const workspace = mapApiWorkspace(apiWorkspace);
                const { workspaces } = get();
                const newWorkspaces = new Map(workspaces);
                newWorkspaces.set(workspace.workspace_id, workspace);
                set({
                    workspaces: newWorkspaces,
                    currentWorkspaceId: workspace.workspace_id,
                    isSaving: false
                });
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(workspace.workspace_id);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workspace:changed', {
                    workspaceId: workspace.workspace_id
                });
                return workspace;
            } catch (error) {
                set({
                    isSaving: false,
                    error: error.message
                });
                throw error;
            }
        },
        updateWorkspace: async (workspaceId, request)=>{
            const { workspaces } = get();
            const workspace = workspaces.get(workspaceId);
            if (!workspace) return;
            // Optimistic update
            const updatedWorkspace = {
                ...workspace,
                ...request,
                settings: {
                    ...workspace.settings,
                    ...request.settings
                },
                updated_at: new Date().toISOString()
            };
            const newWorkspaces = new Map(workspaces);
            newWorkspaces.set(workspaceId, updatedWorkspace);
            set({
                workspaces: newWorkspaces,
                isSaving: true
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].update(workspaceId, request);
                set({
                    isSaving: false
                });
            } catch (error) {
                // Rollback
                set({
                    workspaces,
                    isSaving: false
                });
                throw error;
            }
        },
        deleteWorkspace: async (workspaceId)=>{
            const { workspaces, currentWorkspaceId } = get();
            // Optimistic delete
            const newWorkspaces = new Map(workspaces);
            newWorkspaces.delete(workspaceId);
            // Switch to another workspace if current is deleted
            let newCurrentId = currentWorkspaceId;
            if (currentWorkspaceId === workspaceId) {
                const firstWorkspace = newWorkspaces.values().next().value;
                newCurrentId = firstWorkspace?.workspace_id || null;
            }
            set({
                workspaces: newWorkspaces,
                currentWorkspaceId: newCurrentId
            });
            if (newCurrentId) {
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(newCurrentId);
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workspace:changed', {
                    workspaceId: newCurrentId
                });
            }
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].delete(workspaceId);
            } catch (error) {
                // Rollback
                set({
                    workspaces,
                    currentWorkspaceId
                });
                throw error;
            }
        },
        switchWorkspace: (workspaceId)=>{
            const { workspaces, currentWorkspaceId } = get();
            if (workspaceId === currentWorkspaceId) return;
            if (!workspaces.has(workspaceId)) return;
            set({
                currentWorkspaceId: workspaceId
            });
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(workspaceId);
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workspace:changed', {
                workspaceId
            });
        },
        // =====================================================================
        // WORKSPACE ACTIONS
        // =====================================================================
        archiveWorkspace: async (workspaceId)=>{
            const { workspaces, currentWorkspaceId } = get();
            set({
                isSaving: true,
                error: null
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].archive(workspaceId);
                // Remove from local state
                const newWorkspaces = new Map(workspaces);
                newWorkspaces.delete(workspaceId);
                // Switch to another workspace if current is archived
                let newCurrentId = currentWorkspaceId;
                if (currentWorkspaceId === workspaceId) {
                    const firstWorkspace = newWorkspaces.values().next().value;
                    newCurrentId = firstWorkspace?.workspace_id || null;
                }
                set({
                    workspaces: newWorkspaces,
                    currentWorkspaceId: newCurrentId,
                    isSaving: false
                });
                if (newCurrentId) {
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(newCurrentId);
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workspace:changed', {
                        workspaceId: newCurrentId
                    });
                }
            } catch (error) {
                set({
                    isSaving: false,
                    error: error.message
                });
                throw error;
            }
        },
        leaveWorkspace: async (workspaceId)=>{
            const { workspaces, currentWorkspaceId } = get();
            set({
                isSaving: true,
                error: null
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].leave(workspaceId);
                // Remove from local state
                const newWorkspaces = new Map(workspaces);
                newWorkspaces.delete(workspaceId);
                // Switch to another workspace if current is left
                let newCurrentId = currentWorkspaceId;
                if (currentWorkspaceId === workspaceId) {
                    const firstWorkspace = newWorkspaces.values().next().value;
                    newCurrentId = firstWorkspace?.workspace_id || null;
                }
                set({
                    workspaces: newWorkspaces,
                    currentWorkspaceId: newCurrentId,
                    isSaving: false
                });
                if (newCurrentId) {
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$interceptors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setWorkspaceId"])(newCurrentId);
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('workspace:changed', {
                        workspaceId: newCurrentId
                    });
                }
            } catch (error) {
                set({
                    isSaving: false,
                    error: error.message
                });
                throw error;
            }
        },
        transferOwnership: async (workspaceId, request)=>{
            set({
                isSaving: true,
                error: null
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].transfer(workspaceId, request);
                // Refresh workspace to get updated ownership info
                await get().fetchWorkspace(workspaceId);
                set({
                    isSaving: false
                });
            } catch (error) {
                set({
                    isSaving: false,
                    error: error.message
                });
                throw error;
            }
        },
        duplicateWorkspace: async (workspaceId, request)=>{
            set({
                isSaving: true,
                error: null
            });
            try {
                const apiWorkspace = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].duplicate(workspaceId, request);
                const workspace = mapApiWorkspace(apiWorkspace);
                const { workspaces } = get();
                const newWorkspaces = new Map(workspaces);
                newWorkspaces.set(workspace.workspace_id, workspace);
                set({
                    workspaces: newWorkspaces,
                    isSaving: false
                });
                return workspace;
            } catch (error) {
                set({
                    isSaving: false,
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // MEMBER MANAGEMENT
        // =====================================================================
        fetchMembers: async (workspaceId)=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].listMembers(workspaceId);
                const membersList = response.members.map((m)=>({
                        user_id: m.user_id,
                        email: m.email,
                        name: m.name,
                        role: m.role,
                        joined_at: m.joined_at,
                        invited_by: m.invited_by
                    }));
                const { members } = get();
                const newMembers = new Map(members);
                newMembers.set(workspaceId, membersList);
                set({
                    members: newMembers,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        addMember: async (workspaceId, request)=>{
            set({
                isSaving: true,
                error: null
            });
            try {
                const newMember = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].addMember(workspaceId, request);
                const { members } = get();
                const workspaceMembers = members.get(workspaceId) || [];
                const updatedMembers = [
                    ...workspaceMembers,
                    {
                        user_id: newMember.user_id,
                        email: newMember.email,
                        name: newMember.name,
                        role: newMember.role,
                        joined_at: newMember.joined_at,
                        invited_by: newMember.invited_by
                    }
                ];
                const newMembers = new Map(members);
                newMembers.set(workspaceId, updatedMembers);
                set({
                    members: newMembers,
                    isSaving: false
                });
            } catch (error) {
                set({
                    isSaving: false,
                    error: error.message
                });
                throw error;
            }
        },
        // Legacy inviteMember - uses addMember under the hood
        inviteMember: async (workspaceId, request)=>{
            set({
                isSaving: true,
                error: null
            });
            try {
                const memberRole = mapToMemberRole(request.role);
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].addMember(workspaceId, {
                    email: request.email,
                    role: memberRole
                });
                // Refresh members
                await get().fetchMembers(workspaceId);
                set({
                    isSaving: false
                });
            } catch (error) {
                set({
                    isSaving: false,
                    error: error.message
                });
                throw error;
            }
        },
        updateMemberRole: async (workspaceId, userId, role)=>{
            const { members } = get();
            const workspaceMembers = members.get(workspaceId) || [];
            const memberIndex = workspaceMembers.findIndex((m)=>m.user_id === userId);
            if (memberIndex === -1) return;
            // Optimistic update
            const updatedMembers = [
                ...workspaceMembers
            ];
            updatedMembers[memberIndex] = {
                ...updatedMembers[memberIndex],
                role
            };
            const newMembers = new Map(members);
            newMembers.set(workspaceId, updatedMembers);
            set({
                members: newMembers,
                isSaving: true
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].updateMemberRole(workspaceId, userId, {
                    role
                });
                set({
                    isSaving: false
                });
            } catch (error) {
                // Rollback
                set({
                    members,
                    isSaving: false
                });
                throw error;
            }
        },
        removeMember: async (workspaceId, userId)=>{
            const { members } = get();
            const workspaceMembers = members.get(workspaceId) || [];
            // Optimistic delete
            const updatedMembers = workspaceMembers.filter((m)=>m.user_id !== userId);
            const newMembers = new Map(members);
            newMembers.set(workspaceId, updatedMembers);
            set({
                members: newMembers
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].removeMember(workspaceId, userId);
            } catch (error) {
                // Rollback
                set({
                    members
                });
                throw error;
            }
        },
        // =====================================================================
        // INVITATION ACTIONS (Legacy)
        // =====================================================================
        fetchInvitations: async (workspaceId)=>{
            set({
                isLoading: true
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].listInvites(workspaceId);
                // Map legacy invite roles to MemberRole
                const mapInviteRole = (role)=>{
                    switch(role){
                        case 'admin':
                        case 'member':
                            return 'editor';
                        case 'viewer':
                        default:
                            return 'viewer';
                    }
                };
                const invitations = response.invites.map((inv)=>({
                        invitation_id: inv.id,
                        workspace_id: workspaceId,
                        email: inv.email,
                        role: mapInviteRole(inv.role),
                        status: inv.status,
                        expires_at: inv.expires_at
                    }));
                set({
                    pendingInvitations: invitations.filter((inv)=>inv.status === 'pending'),
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        revokeInvitation: async (invitationId, workspaceId)=>{
            const { pendingInvitations, currentWorkspaceId } = get();
            const wsId = workspaceId || currentWorkspaceId;
            if (!wsId) return;
            // Optimistic delete
            const updatedInvitations = pendingInvitations.filter((inv)=>inv.invitation_id !== invitationId);
            set({
                pendingInvitations: updatedInvitations
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].cancelInvite(wsId, invitationId);
            } catch (error) {
                // Rollback
                set({
                    pendingInvitations
                });
                throw error;
            }
        },
        resendInvitation: async (_invitationId)=>{
            // Note: Resend invitation API not available - must cancel and re-invite
            throw new Error('Resend invitation not available - please cancel and re-invite');
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState)
    }), {
    name: 'cyrenza-workspaces',
    partialize: (state)=>({
            currentWorkspaceId: state.currentWorkspaceId
        })
}), {
    name: 'WorkspacesStore'
}));
const selectWorkspacesList = (state)=>Array.from(state.workspaces.values());
const selectCurrentWorkspace = (state)=>{
    if (!state.currentWorkspaceId) return null;
    return state.workspaces.get(state.currentWorkspaceId) || null;
};
const selectWorkspaceMembers = (workspaceId)=>(state)=>state.members.get(workspaceId) || [];
const selectCurrentWorkspaceMembers = (state)=>{
    if (!state.currentWorkspaceId) return [];
    return state.members.get(state.currentWorkspaceId) || [];
};
const selectPendingInvitations = (state)=>state.pendingInvitations;
const selectWorkspaceStats = (state)=>{
    const workspace = selectCurrentWorkspace(state);
    return workspace?.stats || null;
};
// =============================================================================
// EVENT LISTENERS
// =============================================================================
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useWorkspacesStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/workspaces/workspacesUIStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useWorkspacesUIStore",
    ()=>useWorkspacesUIStore
]);
/**
 * Cyrenza Workspaces UI Store
 *
 * CLIENT STATE ONLY - What the user is doing in the workspaces UI
 * Server state (workspaces list, members) is managed by React Query hooks
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    // Current workspace
    currentWorkspaceId: null,
    // Navigation
    activeTab: 'overview',
    viewMode: 'grid',
    // Sidebar
    isSidebarExpanded: true,
    expandedSections: new Set([
        'workspaces',
        'recent'
    ]),
    // Search & Filter
    searchQuery: '',
    filterShared: null,
    sortBy: 'updated',
    sortOrder: 'desc',
    // Modals
    showCreateModal: false,
    showDeleteModal: false,
    showInviteModal: false,
    showSettingsModal: false,
    showTransferModal: false,
    showArchiveModal: false,
    showLeaveModal: false,
    showDuplicateModal: false,
    // Selected items
    selectedWorkspaceId: null,
    selectedMemberIds: new Set(),
    // Member invite form
    inviteEmails: [],
    inviteRole: 'viewer',
    // Processing states
    isCreating: false,
    isDeleting: false,
    isArchiving: false,
    isTransferring: false,
    isInviting: false,
    // Templates
    selectedTemplateId: null,
    showTemplates: false
};
const useWorkspacesUIStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // CURRENT WORKSPACE
        // =====================================================================
        setCurrentWorkspace: (workspaceId)=>{
            set({
                currentWorkspaceId: workspaceId
            });
        },
        switchWorkspace: (workspaceId)=>{
            set({
                currentWorkspaceId: workspaceId,
                activeTab: 'overview',
                selectedMemberIds: new Set()
            });
        },
        // =====================================================================
        // NAVIGATION
        // =====================================================================
        setActiveTab: (tab)=>{
            set({
                activeTab: tab
            });
        },
        setViewMode: (mode)=>{
            set({
                viewMode: mode
            });
        },
        // =====================================================================
        // SIDEBAR
        // =====================================================================
        toggleSidebar: ()=>{
            set((state)=>({
                    isSidebarExpanded: !state.isSidebarExpanded
                }));
        },
        setSidebarExpanded: (expanded)=>{
            set({
                isSidebarExpanded: expanded
            });
        },
        toggleSection: (section)=>{
            const { expandedSections } = get();
            const newSections = new Set(expandedSections);
            if (newSections.has(section)) {
                newSections.delete(section);
            } else {
                newSections.add(section);
            }
            set({
                expandedSections: newSections
            });
        },
        // =====================================================================
        // SEARCH & FILTER
        // =====================================================================
        setSearchQuery: (query)=>{
            set({
                searchQuery: query
            });
        },
        setFilterShared: (filter)=>{
            set({
                filterShared: filter
            });
        },
        setSortBy: (sortBy)=>{
            set({
                sortBy
            });
        },
        setSortOrder: (order)=>{
            set({
                sortOrder: order
            });
        },
        // =====================================================================
        // MODALS
        // =====================================================================
        openCreateModal: ()=>{
            set({
                showCreateModal: true
            });
        },
        closeCreateModal: ()=>{
            set({
                showCreateModal: false,
                selectedTemplateId: null,
                showTemplates: false
            });
        },
        openDeleteModal: (workspaceId)=>{
            set({
                showDeleteModal: true,
                selectedWorkspaceId: workspaceId
            });
        },
        closeDeleteModal: ()=>{
            set({
                showDeleteModal: false,
                selectedWorkspaceId: null
            });
        },
        openInviteModal: ()=>{
            set({
                showInviteModal: true
            });
        },
        closeInviteModal: ()=>{
            const { resetInviteForm } = get();
            resetInviteForm();
            set({
                showInviteModal: false
            });
        },
        openSettingsModal: ()=>{
            set({
                showSettingsModal: true
            });
        },
        closeSettingsModal: ()=>{
            set({
                showSettingsModal: false
            });
        },
        openTransferModal: (workspaceId)=>{
            set({
                showTransferModal: true,
                selectedWorkspaceId: workspaceId
            });
        },
        closeTransferModal: ()=>{
            set({
                showTransferModal: false,
                selectedWorkspaceId: null
            });
        },
        openArchiveModal: (workspaceId)=>{
            set({
                showArchiveModal: true,
                selectedWorkspaceId: workspaceId
            });
        },
        closeArchiveModal: ()=>{
            set({
                showArchiveModal: false,
                selectedWorkspaceId: null
            });
        },
        openLeaveModal: (workspaceId)=>{
            set({
                showLeaveModal: true,
                selectedWorkspaceId: workspaceId
            });
        },
        closeLeaveModal: ()=>{
            set({
                showLeaveModal: false,
                selectedWorkspaceId: null
            });
        },
        openDuplicateModal: (workspaceId)=>{
            set({
                showDuplicateModal: true,
                selectedWorkspaceId: workspaceId
            });
        },
        closeDuplicateModal: ()=>{
            set({
                showDuplicateModal: false,
                selectedWorkspaceId: null
            });
        },
        // =====================================================================
        // MEMBER SELECTION
        // =====================================================================
        selectMember: (memberId)=>{
            const { selectedMemberIds } = get();
            const newSelected = new Set(selectedMemberIds);
            newSelected.add(memberId);
            set({
                selectedMemberIds: newSelected
            });
        },
        deselectMember: (memberId)=>{
            const { selectedMemberIds } = get();
            const newSelected = new Set(selectedMemberIds);
            newSelected.delete(memberId);
            set({
                selectedMemberIds: newSelected
            });
        },
        toggleMemberSelection: (memberId)=>{
            const { selectedMemberIds } = get();
            const newSelected = new Set(selectedMemberIds);
            if (newSelected.has(memberId)) {
                newSelected.delete(memberId);
            } else {
                newSelected.add(memberId);
            }
            set({
                selectedMemberIds: newSelected
            });
        },
        clearMemberSelection: ()=>{
            set({
                selectedMemberIds: new Set()
            });
        },
        // =====================================================================
        // INVITE FORM
        // =====================================================================
        setInviteEmails: (emails)=>{
            set({
                inviteEmails: emails
            });
        },
        addInviteEmail: (email)=>{
            const { inviteEmails } = get();
            if (!inviteEmails.includes(email)) {
                set({
                    inviteEmails: [
                        ...inviteEmails,
                        email
                    ]
                });
            }
        },
        removeInviteEmail: (email)=>{
            const { inviteEmails } = get();
            set({
                inviteEmails: inviteEmails.filter((e)=>e !== email)
            });
        },
        setInviteRole: (role)=>{
            set({
                inviteRole: role
            });
        },
        resetInviteForm: ()=>{
            set({
                inviteEmails: [],
                inviteRole: 'viewer'
            });
        },
        // =====================================================================
        // PROCESSING STATES
        // =====================================================================
        setIsCreating: (isCreating)=>{
            set({
                isCreating
            });
        },
        setIsDeleting: (isDeleting)=>{
            set({
                isDeleting
            });
        },
        setIsArchiving: (isArchiving)=>{
            set({
                isArchiving
            });
        },
        setIsTransferring: (isTransferring)=>{
            set({
                isTransferring
            });
        },
        setIsInviting: (isInviting)=>{
            set({
                isInviting
            });
        },
        // =====================================================================
        // TEMPLATES
        // =====================================================================
        selectTemplate: (templateId)=>{
            set({
                selectedTemplateId: templateId
            });
        },
        setShowTemplates: (show)=>{
            set({
                showTemplates: show
            });
        },
        // =====================================================================
        // RESET
        // =====================================================================
        reset: ()=>{
            const { currentWorkspaceId } = get();
            set({
                ...initialState,
                currentWorkspaceId
            }); // Preserve current workspace
        }
    }), {
    name: 'workspaces-ui-storage',
    partialize: (state)=>({
            currentWorkspaceId: state.currentWorkspaceId,
            viewMode: state.viewMode,
            isSidebarExpanded: state.isSidebarExpanded
        })
}), {
    name: 'workspaces-ui-store'
}));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/workspaces/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Workspaces Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workspaces$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/workspaces/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workspaces$2f$workspacesStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/workspaces/workspacesStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workspaces$2f$workspacesUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/workspaces/workspacesUIStore.ts [app-client] (ecmascript)");
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/workflows/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Prompt-Based Workflow System Types
 * 
 * This is a human-in-the-loop conversational AI work execution system.
 * Unlike traditional visual workflow builders, this system uses natural language
 * prompts and AI-driven execution with human checkpoints.
 */ // =============================================================================
// INDUSTRIES
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/workflows/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Workflows Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workflows$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/workflows/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workflows$2f$workflowsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/workflows/workflowsStore.ts [app-client] (ecmascript)");
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/billing/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Billing Store Types
 */ // =============================================================================
// SUBSCRIPTION
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/billing/billingStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectCurrentPlan",
    ()=>selectCurrentPlan,
    "selectCurrentUsage",
    ()=>selectCurrentUsage,
    "selectDefaultPaymentMethod",
    ()=>selectDefaultPaymentMethod,
    "selectIsPastDue",
    ()=>selectIsPastDue,
    "selectIsTrialing",
    ()=>selectIsTrialing,
    "selectPlanTier",
    ()=>selectPlanTier,
    "selectSubscription",
    ()=>selectSubscription,
    "selectUnpaidInvoices",
    ()=>selectUnpaidInvoices,
    "selectUsagePercentage",
    ()=>selectUsagePercentage,
    "useBillingStore",
    ()=>useBillingStore
]);
/**
 * Cyrenza Billing Store
 *
 * Manages subscriptions, usage, invoices, and payment methods.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/billing.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    subscription: null,
    availablePlans: [],
    currentUsage: null,
    usageHistory: [],
    invoices: [],
    paymentMethods: [],
    isLoading: false,
    isChangingPlan: false,
    error: null,
    // Component compatibility aliases
    plans: [],
    usage: null,
    isUpdatingPlan: false,
    isUpdatingPayment: false
};
// =============================================================================
// HELPERS
// =============================================================================
// Map API Subscription to store Subscription
function mapApiSubscription(apiSub) {
    if (!apiSub) return null;
    // Map 'incomplete' to 'past_due' for store compatibility
    const status = apiSub.status === 'incomplete' ? 'past_due' : apiSub.status;
    return {
        subscription_id: apiSub.id,
        plan: {
            plan_id: apiSub.plan.id,
            name: apiSub.plan.name,
            tier: 'professional',
            price_monthly: apiSub.plan.price_monthly,
            price_yearly: apiSub.plan.price_yearly,
            currency: 'USD',
            features: apiSub.plan.features,
            limits: apiSub.plan.limits
        },
        status,
        current_period_start: apiSub.current_period_start,
        current_period_end: apiSub.current_period_end,
        cancel_at_period_end: apiSub.cancel_at_period_end
    };
}
const useBillingStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // SUBSCRIPTION ACTIONS
        // =====================================================================
        fetchSubscription: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const apiSub = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].getSubscription();
                const subscription = mapApiSubscription(apiSub);
                set({
                    subscription,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchPlans: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const apiPlans = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].getPlans();
                const plans = apiPlans.map((p)=>({
                        plan_id: p.id,
                        name: p.name,
                        tier: 'professional',
                        price_monthly: p.price_monthly,
                        price_yearly: p.price_yearly,
                        currency: 'USD',
                        features: p.features,
                        limits: p.limits
                    }));
                set({
                    availablePlans: plans,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        changePlan: async (request)=>{
            set({
                isChangingPlan: true,
                error: null
            });
            try {
                const apiSub = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].upgradeSubscription(request.plan_id);
                // Map the changed subscription - the upgradeSubscription API returns just the Subscription
                const subscription = {
                    subscription_id: apiSub.id,
                    plan: {
                        plan_id: apiSub.plan.id,
                        name: apiSub.plan.name,
                        tier: 'professional',
                        price_monthly: apiSub.plan.price_monthly,
                        price_yearly: apiSub.plan.price_yearly,
                        currency: 'USD',
                        features: apiSub.plan.features,
                        limits: apiSub.plan.limits
                    },
                    status: apiSub.status === 'incomplete' ? 'past_due' : apiSub.status,
                    current_period_start: apiSub.current_period_start,
                    current_period_end: apiSub.current_period_end,
                    cancel_at_period_end: apiSub.cancel_at_period_end
                };
                set({
                    subscription,
                    isChangingPlan: false
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].emit('billing:plan_changed', {
                    fromPlan: '',
                    toPlan: request.plan_id
                });
            } catch (error) {
                set({
                    isChangingPlan: false,
                    error: error.message
                });
                throw error;
            }
        },
        cancelSubscription: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].cancelSubscription();
                const { subscription } = get();
                if (subscription) {
                    set({
                        subscription: {
                            ...subscription,
                            cancel_at_period_end: true
                        },
                        isLoading: false
                    });
                }
                return true;
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                return false;
            }
        },
        resumeSubscription: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].resumeSubscription();
                const { subscription } = get();
                if (subscription) {
                    set({
                        subscription: {
                            ...subscription,
                            cancel_at_period_end: false,
                            cancelled_at: undefined
                        },
                        isLoading: false
                    });
                }
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // USAGE ACTIONS
        // =====================================================================
        fetchUsage: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const apiUsage = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].getUsage();
                const usage = {
                    ai_tasks_used: apiUsage.runs_used,
                    ai_tasks_limit: apiUsage.runs_limit,
                    storage_used_bytes: apiUsage.storage_used_bytes,
                    storage_limit_bytes: apiUsage.storage_limit_bytes,
                    team_members: apiUsage.team_members,
                    team_members_limit: apiUsage.team_members_limit
                };
                set({
                    currentUsage: usage,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchUsageHistory: async ()=>{
            // Note: Usage history API not available - use current usage only
            set({
                usageHistory: []
            });
        },
        // =====================================================================
        // INVOICE ACTIONS
        // =====================================================================
        fetchInvoices: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].listInvoices();
                const invoices = response.invoices.map((inv)=>({
                        invoice_id: inv.id,
                        status: inv.status,
                        amount: inv.amount,
                        currency: inv.currency,
                        invoice_date: inv.invoice_date,
                        pdf_url: inv.pdf_url,
                        created_at: inv.invoice_date,
                        // Component compatibility aliases
                        id: inv.id,
                        date: inv.invoice_date
                    }));
                set({
                    invoices,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        downloadInvoice: async (invoiceId)=>{
            try {
                const invoice = get().invoices.find((inv)=>inv.invoice_id === invoiceId);
                if (invoice?.pdf_url) {
                    window.open(invoice.pdf_url, '_blank');
                } else {
                    const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].downloadInvoice(invoiceId);
                    const blob = new Blob([
                        response
                    ], {
                        type: 'application/pdf'
                    });
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `invoice-${invoiceId}.pdf`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);
                }
            } catch (error) {
                set({
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // PAYMENT METHOD ACTIONS
        // =====================================================================
        fetchPaymentMethods: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const apiMethods = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].listPaymentMethods();
                const paymentMethods = apiMethods.map((pm)=>({
                        payment_method_id: pm.id,
                        type: pm.type,
                        is_default: pm.is_default,
                        card: pm.brand && pm.last4 ? {
                            brand: pm.brand,
                            last4: pm.last4,
                            exp_month: pm.exp_month || 0,
                            exp_year: pm.exp_year || 0
                        } : undefined,
                        created_at: new Date().toISOString(),
                        // Component compatibility aliases
                        id: pm.id,
                        isDefault: pm.is_default,
                        brand: pm.brand,
                        last4: pm.last4,
                        expiryMonth: pm.exp_month,
                        expiryYear: pm.exp_year
                    }));
                set({
                    paymentMethods,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        addPaymentMethod: async (_request)=>{
            set({
                isLoading: true,
                isUpdatingPayment: true,
                error: null
            });
            try {
                // The addPaymentMethod API returns a client_secret for Stripe setup
                // We need to use this with Stripe.js on the frontend
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].addPaymentMethod();
                // Refresh payment methods
                await get().fetchPaymentMethods();
                set({
                    isLoading: false,
                    isUpdatingPayment: false
                });
                return true;
            } catch (error) {
                set({
                    isLoading: false,
                    isUpdatingPayment: false,
                    error: error.message
                });
                return false;
            }
        },
        removePaymentMethod: async (paymentMethodId)=>{
            const { paymentMethods } = get();
            // Optimistic delete
            const newMethods = paymentMethods.filter((pm)=>pm.payment_method_id !== paymentMethodId);
            set({
                paymentMethods: newMethods
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].removePaymentMethod(paymentMethodId);
            } catch (error) {
                // Rollback
                set({
                    paymentMethods
                });
                throw error;
            }
        },
        setDefaultPaymentMethod: async (paymentMethodId)=>{
            const { paymentMethods } = get();
            // Optimistic update
            const newMethods = paymentMethods.map((pm)=>({
                    ...pm,
                    is_default: pm.payment_method_id === paymentMethodId
                }));
            set({
                paymentMethods: newMethods
            });
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].setDefaultPaymentMethod(paymentMethodId);
            } catch (error) {
                // Rollback
                set({
                    paymentMethods
                });
                throw error;
            }
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState),
        // =====================================================================
        // COMPONENT COMPATIBILITY ACTIONS
        // =====================================================================
        fetchBillingData: async ()=>{
            const { fetchSubscription, fetchPlans, fetchUsage, fetchInvoices, fetchPaymentMethods } = get();
            set({
                isLoading: true
            });
            try {
                await Promise.all([
                    fetchSubscription(),
                    fetchPlans(),
                    fetchUsage(),
                    fetchInvoices(),
                    fetchPaymentMethods()
                ]);
                // Sync compatibility aliases
                const { availablePlans, currentUsage, subscription } = get();
                // Map plans with id alias
                const plansWithId = availablePlans.map((p)=>({
                        ...p,
                        id: p.plan_id
                    }));
                // Map subscription with compatibility aliases
                const mappedSubscription = subscription ? {
                    ...subscription,
                    planId: subscription.plan.plan_id,
                    currentPeriodEnd: subscription.current_period_end
                } : null;
                set({
                    plans: plansWithId,
                    usage: currentUsage,
                    subscription: mappedSubscription,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
            }
        },
        selectPlan: async (planId)=>{
            set({
                isUpdatingPlan: true
            });
            try {
                await get().changePlan({
                    plan_id: planId,
                    billing_period: 'monthly'
                });
                set({
                    isUpdatingPlan: false
                });
                return true;
            } catch (error) {
                set({
                    isUpdatingPlan: false,
                    error: error.message
                });
                return false;
            }
        }
    }), {
    name: 'BillingStore'
}));
const selectSubscription = (state)=>state.subscription;
const selectCurrentPlan = (state)=>state.subscription?.plan || null;
const selectPlanTier = (state)=>state.subscription?.plan.tier || 'free';
const selectIsTrialing = (state)=>state.subscription?.status === 'trialing';
const selectIsPastDue = (state)=>state.subscription?.status === 'past_due';
const selectCurrentUsage = (state)=>state.currentUsage;
const selectUsagePercentage = (metric)=>(state)=>{
        if (!state.currentUsage?.metrics) return 0;
        const metricData = state.currentUsage.metrics[metric];
        return metricData?.percentage || 0;
    };
const selectDefaultPaymentMethod = (state)=>state.paymentMethods.find((pm)=>pm.is_default) || null;
const selectUnpaidInvoices = (state)=>state.invoices.filter((inv)=>inv.status === 'open');
// =============================================================================
// EVENT LISTENERS
// =============================================================================
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useBillingStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/billing/billingUIStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useBillingUIStore",
    ()=>useBillingUIStore
]);
/**
 * Cyrenza Billing UI Store
 *
 * CLIENT STATE ONLY - What the user is doing in the billing UI
 * Server state (subscription, invoices, usage) is managed by React Query hooks
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    // Navigation
    activeTab: 'overview',
    // Plan selection
    selectedPlanId: null,
    billingInterval: 'monthly',
    showPlanCompare: false,
    // Modals
    showChangePlanModal: false,
    showCancelModal: false,
    showAddPaymentModal: false,
    showConfirmUpgrade: false,
    // Payment form
    isAddingPayment: false,
    paymentError: null,
    // Usage period
    usagePeriod: 'current',
    usageStartDate: null,
    usageEndDate: null,
    // Invoice filters
    invoiceFilter: 'all',
    invoiceSearchQuery: '',
    // Processing states
    isChangingPlan: false,
    isCancelling: false,
    isDownloading: null
};
const useBillingUIStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set)=>({
        ...initialState,
        // =====================================================================
        // NAVIGATION
        // =====================================================================
        setActiveTab: (tab)=>{
            set({
                activeTab: tab
            });
        },
        // =====================================================================
        // PLAN SELECTION
        // =====================================================================
        selectPlan: (planId)=>{
            set({
                selectedPlanId: planId
            });
        },
        setBillingInterval: (interval)=>{
            set({
                billingInterval: interval
            });
        },
        setShowPlanCompare: (show)=>{
            set({
                showPlanCompare: show
            });
        },
        // =====================================================================
        // MODALS
        // =====================================================================
        openChangePlanModal: (planId)=>{
            set({
                showChangePlanModal: true,
                selectedPlanId: planId || null
            });
        },
        closeChangePlanModal: ()=>{
            set({
                showChangePlanModal: false,
                selectedPlanId: null
            });
        },
        openCancelModal: ()=>{
            set({
                showCancelModal: true
            });
        },
        closeCancelModal: ()=>{
            set({
                showCancelModal: false
            });
        },
        openAddPaymentModal: ()=>{
            set({
                showAddPaymentModal: true,
                paymentError: null
            });
        },
        closeAddPaymentModal: ()=>{
            set({
                showAddPaymentModal: false,
                isAddingPayment: false,
                paymentError: null
            });
        },
        openConfirmUpgrade: (planId)=>{
            set({
                showConfirmUpgrade: true,
                selectedPlanId: planId
            });
        },
        closeConfirmUpgrade: ()=>{
            set({
                showConfirmUpgrade: false
            });
        },
        // =====================================================================
        // PAYMENT FORM
        // =====================================================================
        setIsAddingPayment: (isAdding)=>{
            set({
                isAddingPayment: isAdding
            });
        },
        setPaymentError: (error)=>{
            set({
                paymentError: error
            });
        },
        // =====================================================================
        // USAGE PERIOD
        // =====================================================================
        setUsagePeriod: (period)=>{
            set({
                usagePeriod: period
            });
        },
        setUsageDateRange: (start, end)=>{
            set({
                usageStartDate: start,
                usageEndDate: end,
                usagePeriod: 'custom'
            });
        },
        // =====================================================================
        // INVOICE FILTERS
        // =====================================================================
        setInvoiceFilter: (filter)=>{
            set({
                invoiceFilter: filter
            });
        },
        setInvoiceSearchQuery: (query)=>{
            set({
                invoiceSearchQuery: query
            });
        },
        // =====================================================================
        // PROCESSING STATES
        // =====================================================================
        setIsChangingPlan: (isChanging)=>{
            set({
                isChangingPlan: isChanging
            });
        },
        setIsCancelling: (isCancelling)=>{
            set({
                isCancelling: isCancelling
            });
        },
        setIsDownloading: (invoiceId)=>{
            set({
                isDownloading: invoiceId
            });
        },
        // =====================================================================
        // RESET
        // =====================================================================
        reset: ()=>{
            set(initialState);
        }
    }), {
    name: 'billing-ui-store'
}));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/billing/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Billing Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$billing$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/billing/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$billing$2f$billingStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/billing/billingStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$billing$2f$billingUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/billing/billingUIStore.ts [app-client] (ecmascript)");
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/models/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Models Store Types
 */ // =============================================================================
// MODEL
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/models/modelsStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "selectAvailableModels",
    ()=>selectAvailableModels,
    "selectChatModels",
    ()=>selectChatModels,
    "selectDefaultModel",
    ()=>selectDefaultModel,
    "selectEmbeddingModels",
    ()=>selectEmbeddingModels,
    "selectModelUsageByModel",
    ()=>selectModelUsageByModel,
    "selectModelsByProvider",
    ()=>selectModelsByProvider,
    "selectModelsList",
    ()=>selectModelsList,
    "selectSelectedModel",
    ()=>selectSelectedModel,
    "selectTotalModelCost",
    ()=>selectTotalModelCost,
    "useModelsStore",
    ()=>useModelsStore
]);
/**
 * Cyrenza Models Store
 *
 * Manages AI models and their configurations.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$models$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/models.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/eventBus.ts [app-client] (ecmascript)");
;
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    models: new Map(),
    modelsByProvider: new Map(),
    selectedModelId: null,
    defaultModelId: null,
    modelConfigs: new Map(),
    modelUsage: [],
    isLoading: false,
    error: null
};
// =============================================================================
// HELPERS
// =============================================================================
function getDefaultConfig(model) {
    return {
        model_id: model.model_id,
        temperature: 0.7,
        max_tokens: Math.min(4096, model.max_output_tokens),
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0
    };
}
function mapApiModel(apiModel) {
    return {
        model_id: apiModel.id,
        provider: apiModel.provider,
        name: apiModel.name,
        display_name: apiModel.name,
        description: apiModel.description,
        capabilities: apiModel.capabilities,
        context_window: apiModel.context_window,
        max_output_tokens: apiModel.context_window / 4,
        pricing: {
            input_per_1k_tokens: apiModel.pricing.input_per_1k,
            output_per_1k_tokens: apiModel.pricing.output_per_1k,
            currency: 'USD'
        },
        is_available: apiModel.status === 'available' || apiModel.status === 'beta',
        is_default: false
    };
}
function groupByProvider(models) {
    const grouped = new Map();
    models.forEach((model)=>{
        const existing = grouped.get(model.provider) || [];
        existing.push(model);
        grouped.set(model.provider, existing);
    });
    return grouped;
}
const useModelsStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set, get)=>({
        ...initialState,
        // =====================================================================
        // FETCH ACTIONS
        // =====================================================================
        fetchModels: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$models$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["modelsApi"].list();
                const models = new Map();
                const modelsList = [];
                let defaultId = null;
                response.models.forEach((apiModel)=>{
                    const model = mapApiModel(apiModel);
                    models.set(model.model_id, model);
                    modelsList.push(model);
                    if (model.is_default) {
                        defaultId = model.model_id;
                    }
                });
                const { defaultModelId, selectedModelId } = get();
                set({
                    models,
                    modelsByProvider: groupByProvider(modelsList),
                    defaultModelId: defaultId || defaultModelId,
                    selectedModelId: selectedModelId || defaultId,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        fetchModelUsage: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$models$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["modelsApi"].getUsage();
                const usage = response.usage.map((u)=>({
                        model_id: u.model_id,
                        period: u.period,
                        input_tokens: u.input_tokens,
                        output_tokens: u.output_tokens,
                        total_cost: u.cost,
                        request_count: u.requests
                    }));
                set({
                    modelUsage: usage,
                    isLoading: false
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error: error.message
                });
                throw error;
            }
        },
        // =====================================================================
        // SELECTION ACTIONS
        // =====================================================================
        selectModel: (modelId)=>{
            set({
                selectedModelId: modelId
            });
        },
        setDefaultModel: (modelId)=>{
            const { models } = get();
            if (!models.has(modelId)) return;
            set({
                defaultModelId: modelId
            });
        },
        // =====================================================================
        // CONFIG ACTIONS
        // =====================================================================
        getModelConfig: (modelId)=>{
            const { modelConfigs, models } = get();
            // Return existing config
            const existing = modelConfigs.get(modelId);
            if (existing) return existing;
            // Create default config
            const model = models.get(modelId);
            if (!model) {
                return {
                    model_id: modelId,
                    temperature: 0.7,
                    max_tokens: 4096,
                    top_p: 1,
                    frequency_penalty: 0,
                    presence_penalty: 0
                };
            }
            const defaultConfig = getDefaultConfig(model);
            // Store for future use
            const newConfigs = new Map(modelConfigs);
            newConfigs.set(modelId, defaultConfig);
            set({
                modelConfigs: newConfigs
            });
            return defaultConfig;
        },
        updateModelConfig: (modelId, config)=>{
            const { modelConfigs } = get();
            const existing = get().getModelConfig(modelId);
            const updated = {
                ...existing,
                ...config
            };
            const newConfigs = new Map(modelConfigs);
            newConfigs.set(modelId, updated);
            set({
                modelConfigs: newConfigs
            });
        },
        resetModelConfig: (modelId)=>{
            const { models, modelConfigs } = get();
            const model = models.get(modelId);
            if (model) {
                const defaultConfig = getDefaultConfig(model);
                const newConfigs = new Map(modelConfigs);
                newConfigs.set(modelId, defaultConfig);
                set({
                    modelConfigs: newConfigs
                });
            }
        },
        // =====================================================================
        // STATE ACTIONS
        // =====================================================================
        setError: (error)=>set({
                error
            }),
        reset: ()=>set(initialState)
    }), {
    name: 'cyrenza-models',
    partialize: (state)=>({
            defaultModelId: state.defaultModelId,
            selectedModelId: state.selectedModelId,
            modelConfigs: Array.from(state.modelConfigs.entries())
        }),
    merge: (persisted, current)=>{
        const persistedData = persisted;
        return {
            ...current,
            defaultModelId: persistedData.defaultModelId || current.defaultModelId,
            selectedModelId: persistedData.selectedModelId || current.selectedModelId,
            modelConfigs: new Map(persistedData.modelConfigs || [])
        };
    }
}), {
    name: 'ModelsStore'
}));
const selectModelsList = (state)=>Array.from(state.models.values());
const selectAvailableModels = (state)=>Array.from(state.models.values()).filter((m)=>m.is_available);
const selectSelectedModel = (state)=>{
    if (!state.selectedModelId) return null;
    return state.models.get(state.selectedModelId) || null;
};
const selectDefaultModel = (state)=>{
    if (!state.defaultModelId) return null;
    return state.models.get(state.defaultModelId) || null;
};
const selectModelsByProvider = (provider)=>(state)=>state.modelsByProvider.get(provider) || [];
const selectChatModels = (state)=>Array.from(state.models.values()).filter((m)=>m.is_available && m.capabilities.includes('chat'));
const selectEmbeddingModels = (state)=>Array.from(state.models.values()).filter((m)=>m.is_available && m.capabilities.includes('embedding'));
const selectModelUsageByModel = (modelId)=>(state)=>state.modelUsage.filter((u)=>u.model_id === modelId);
const selectTotalModelCost = (state)=>state.modelUsage.reduce((sum, u)=>sum + u.total_cost, 0);
// =============================================================================
// EVENT LISTENERS
// =============================================================================
__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$eventBus$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventBus"].on('auth:logout', ()=>{
    useModelsStore.getState().reset();
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/models/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Models Store Index
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$models$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/models/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$models$2f$modelsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/models/modelsStore.ts [app-client] (ecmascript)");
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/settings/settingsStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__,
    "useSettingsStore",
    ()=>useSettingsStore
]);
/**
 * Cyrenza Settings Store
 * 
 * Manages user profile, notification preferences, and security settings.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialNotifications = {
    email_task_completions: true,
    desktop_notifications: true,
    weekly_summary: true,
    mention_alerts: true,
    project_updates: true,
    emailTaskCompletions: true,
    desktopNotifications: true,
    weeklySummary: true,
    mentionAlerts: true,
    projectUpdates: true
};
const initialSecurity = {
    two_factor_enabled: false,
    twoFactorEnabled: false,
    login_alerts: false,
    loginAlerts: false,
    lastPasswordChange: undefined
};
const initialState = {
    profile: null,
    notifications: initialNotifications,
    security: initialSecurity,
    isLoading: false,
    isSaving: false,
    hasUnsavedChanges: false,
    showPasswordModal: false,
    error: null
};
const useSettingsStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =========================================================================
        // FETCH SETTINGS
        // =========================================================================
        fetchSettings: async ()=>{
            set({
                isLoading: true,
                error: null
            });
            try {
                // In production, this would fetch from the API
                // For now, simulate a delay and use mock data
                await new Promise((resolve)=>setTimeout(resolve, 500));
                const mockProfile = {
                    user_id: 'user-1',
                    full_name: 'John Doe',
                    email: 'john@example.com',
                    job_title: 'Software Engineer',
                    timezone: 'America/New_York',
                    // Component compatibility aliases
                    displayName: 'John Doe',
                    jobTitle: 'Software Engineer'
                };
                set({
                    profile: mockProfile,
                    isLoading: false
                });
            } catch (error) {
                set({
                    error: error instanceof Error ? error.message : 'Failed to fetch settings',
                    isLoading: false
                });
            }
        },
        // =========================================================================
        // PROFILE
        // =========================================================================
        updateProfile: (updates)=>{
            const { profile } = get();
            if (!profile) return;
            // Sync camelCase and snake_case properties
            const syncedUpdates = {
                ...updates
            };
            if ('displayName' in updates && updates.displayName !== undefined) {
                syncedUpdates.full_name = updates.displayName;
            }
            if ('jobTitle' in updates && updates.jobTitle !== undefined) {
                syncedUpdates.job_title = updates.jobTitle;
            }
            set({
                profile: {
                    ...profile,
                    ...syncedUpdates
                },
                hasUnsavedChanges: true
            });
        },
        saveProfile: async ()=>{
            set({
                isSaving: true
            });
            try {
                // In production, this would save to the API
                await new Promise((resolve)=>setTimeout(resolve, 500));
                set({
                    isSaving: false,
                    hasUnsavedChanges: false
                });
                return true;
            } catch (error) {
                set({
                    error: error instanceof Error ? error.message : 'Failed to save profile',
                    isSaving: false
                });
                return false;
            }
        },
        // =========================================================================
        // NOTIFICATIONS
        // =========================================================================
        updateNotifications: (updates)=>{
            const { notifications } = get();
            // Sync snake_case and camelCase properties
            const syncedUpdates = {
                ...updates
            };
            if ('emailTaskCompletions' in updates) {
                syncedUpdates.email_task_completions = updates.emailTaskCompletions;
            }
            if ('desktopNotifications' in updates) {
                syncedUpdates.desktop_notifications = updates.desktopNotifications;
            }
            if ('weeklySummary' in updates) {
                syncedUpdates.weekly_summary = updates.weeklySummary;
            }
            if ('mentionAlerts' in updates) {
                syncedUpdates.mention_alerts = updates.mentionAlerts;
            }
            if ('projectUpdates' in updates) {
                syncedUpdates.project_updates = updates.projectUpdates;
            }
            set({
                notifications: {
                    ...notifications,
                    ...syncedUpdates
                },
                hasUnsavedChanges: true
            });
        },
        saveNotifications: async ()=>{
            set({
                isSaving: true
            });
            try {
                await new Promise((resolve)=>setTimeout(resolve, 500));
                set({
                    isSaving: false,
                    hasUnsavedChanges: false
                });
                return true;
            } catch (error) {
                set({
                    error: error instanceof Error ? error.message : 'Failed to save notifications',
                    isSaving: false
                });
                return false;
            }
        },
        // =========================================================================
        // SECURITY
        // =========================================================================
        updateSecurity: (updates)=>{
            const { security } = get();
            // Sync snake_case and camelCase properties
            const syncedUpdates = {
                ...updates
            };
            if ('twoFactorEnabled' in updates) {
                syncedUpdates.two_factor_enabled = updates.twoFactorEnabled;
            }
            if ('loginAlerts' in updates) {
                syncedUpdates.login_alerts = updates.loginAlerts;
            }
            if ('lastPasswordChange' in updates) {
                syncedUpdates.last_password_change = updates.lastPasswordChange;
            }
            set({
                security: {
                    ...security,
                    ...syncedUpdates
                },
                hasUnsavedChanges: true
            });
        },
        saveSecurity: async ()=>{
            set({
                isSaving: true
            });
            try {
                await new Promise((resolve)=>setTimeout(resolve, 500));
                set({
                    isSaving: false,
                    hasUnsavedChanges: false
                });
                return true;
            } catch (error) {
                set({
                    error: error instanceof Error ? error.message : 'Failed to save security settings',
                    isSaving: false
                });
                return false;
            }
        },
        changePassword: async (currentPassword, newPassword)=>{
            set({
                isSaving: true
            });
            try {
                // In production, this would call the API to change password
                // Validate current password and update
                await new Promise((resolve)=>setTimeout(resolve, 1000));
                // For demo, we'll just check if current password is not empty
                if (!currentPassword || !newPassword) {
                    throw new Error('Invalid password');
                }
                set({
                    isSaving: false
                });
                return true;
            } catch (error) {
                set({
                    error: error instanceof Error ? error.message : 'Failed to change password',
                    isSaving: false
                });
                return false;
            }
        },
        // =========================================================================
        // GENERAL
        // =========================================================================
        saveAllSettings: async ()=>{
            set({
                isSaving: true
            });
            try {
                // Save all settings in parallel
                await Promise.all([
                    get().saveProfile(),
                    get().saveNotifications(),
                    get().saveSecurity()
                ]);
                set({
                    isSaving: false,
                    hasUnsavedChanges: false
                });
                return true;
            } catch (error) {
                set({
                    error: error instanceof Error ? error.message : 'Failed to save settings',
                    isSaving: false
                });
                return false;
            }
        },
        setShowPasswordModal: (show)=>{
            set({
                showPasswordModal: show
            });
        },
        // =========================================================================
        // RESET
        // =========================================================================
        reset: ()=>{
            set(initialState);
        }
    }), {
    name: 'SettingsStore'
}));
const __TURBOPACK__default__export__ = useSettingsStore;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/settings/types.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Settings Store Types
 */ // =============================================================================
// PROFILE
// =============================================================================
__turbopack_context__.s([]);
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/settings/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Settings Store
 * 
 * User profile, notification preferences, and security settings management.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$settings$2f$settingsStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/settings/settingsStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$settings$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/settings/types.ts [app-client] (ecmascript)");
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/admin/adminStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useAdminStore",
    ()=>useAdminStore
]);
/**
 * Cyrenza Admin Store
 * Zustand store for admin settings management
 * 
 * Admin API (/v1/admin) - For org admins managing ALL resources across the organization.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zustand@5.0.9_@types+react@19.2.7_immer@11.1.0_react@19.2.3_use-sync-external-store@1.6.0_react@19.2.3_/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/admin.ts [app-client] (ecmascript)");
;
;
;
// =============================================================================
// INITIAL STATE
// =============================================================================
const initialState = {
    organization: null,
    users: [],
    usersLoading: false,
    roles: [],
    permissions: [],
    rolesLoading: false,
    groups: [],
    groupsLoading: false,
    ssoProviders: [],
    ssoLoading: false,
    workspaces: [],
    workspacesLoading: false,
    agents: [],
    agentsLoading: false,
    models: [],
    modelsLoading: false,
    policies: [],
    policiesLoading: false,
    connections: [],
    connectionsLoading: false,
    sharingRules: [],
    sharedLinks: [],
    sharingLoading: false,
    exportJobs: [],
    scheduledExports: [],
    exportsLoading: false,
    analyticsOverview: null,
    analyticsTimeSeries: [],
    analyticsAgentUsage: [],
    analyticsModelUsage: [],
    analyticsUserActivity: [],
    analyticsPeriod: '30d',
    analyticsLoading: false,
    activityLog: [],
    activityLoading: false,
    activeTab: 'organization',
    isLoading: false,
    isSaving: false,
    error: null
};
const useAdminStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zustand$40$5$2e$0$2e$9_$40$types$2b$react$40$19$2e$2$2e$7_immer$40$11$2e$1$2e$0_react$40$19$2e$2$2e$3_use$2d$sync$2d$external$2d$store$40$1$2e$6$2e$0_react$40$19$2e$2$2e$3_$2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["devtools"])((set, get)=>({
        ...initialState,
        // =========================================================================
        // TAB NAVIGATION
        // =========================================================================
        setActiveTab: (tab)=>{
            set({
                activeTab: tab
            }, false, 'setActiveTab');
        },
        // =========================================================================
        // ORGANIZATION
        // =========================================================================
        fetchOrganization: async ()=>{
            set({
                isLoading: true,
                error: null
            }, false, 'fetchOrganization/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminOrganizationApi"].get();
                // Map API response to OrganizationProfile
                const organization = {
                    id: response.id,
                    name: response.name,
                    logo_url: response.logo_url,
                    branding: {
                        primary_color: '#000000',
                        secondary_color: '#ffffff',
                        accent_color: '#666666'
                    },
                    settings: {
                        allow_member_workspace_creation: true
                    },
                    created_at: response.created_at,
                    updated_at: response.updated_at
                };
                set({
                    organization,
                    isLoading: false
                }, false, 'fetchOrganization/success');
            } catch (error) {
                console.error('Failed to fetch organization:', error);
                set({
                    organization: null,
                    isLoading: false
                }, false, 'fetchOrganization/fallback');
            }
        },
        updateOrganization: async (updates)=>{
            const { organization } = get();
            if (!organization) return false;
            set({
                isSaving: true,
                error: null
            }, false, 'updateOrganization/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminOrganizationApi"].update({
                    name: updates.name,
                    logo_url: updates.logo_url
                });
                const updatedOrg = {
                    ...organization,
                    ...updates,
                    updated_at: new Date().toISOString()
                };
                set({
                    organization: updatedOrg,
                    isSaving: false
                }, false, 'updateOrganization/success');
                return true;
            } catch (error) {
                console.error('Failed to update organization:', error);
                set({
                    error: 'Failed to update organization',
                    isSaving: false
                }, false, 'updateOrganization/error');
                return false;
            }
        },
        uploadLogo: async (file)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'uploadLogo/start');
            try {
                // TODO: Replace with actual upload
                await new Promise((resolve)=>setTimeout(resolve, 800));
                // Create a fake URL for demo
                const fakeUrl = URL.createObjectURL(file);
                const { organization } = get();
                if (organization) {
                    set({
                        organization: {
                            ...organization,
                            logo_url: fakeUrl
                        },
                        isSaving: false
                    }, false, 'uploadLogo/success');
                }
                return fakeUrl;
            } catch (error) {
                set({
                    error: 'Failed to upload logo',
                    isSaving: false
                }, false, 'uploadLogo/error');
                return null;
            }
        },
        removeLogo: async ()=>{
            const { organization } = get();
            if (!organization) return false;
            set({
                isSaving: true,
                error: null
            }, false, 'removeLogo/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 300));
                set({
                    organization: {
                        ...organization,
                        logo_url: undefined
                    },
                    isSaving: false
                }, false, 'removeLogo/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to remove logo',
                    isSaving: false
                }, false, 'removeLogo/error');
                return false;
            }
        },
        toggleMemberWorkspaceCreation: async (enabled)=>{
            const { organization } = get();
            if (!organization) return false;
            set({
                isSaving: true,
                error: null
            }, false, 'toggleMemberWorkspaceCreation/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 300));
                const updatedOrg = {
                    ...organization,
                    settings: {
                        ...organization.settings,
                        allow_member_workspace_creation: enabled
                    },
                    updated_at: new Date().toISOString()
                };
                set({
                    organization: updatedOrg,
                    isSaving: false
                }, false, 'toggleMemberWorkspaceCreation/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to update workspace policy',
                    isSaving: false
                }, false, 'toggleMemberWorkspaceCreation/error');
                return false;
            }
        },
        // =========================================================================
        // USERS
        // =========================================================================
        fetchUsers: async ()=>{
            set({
                usersLoading: true,
                error: null
            }, false, 'fetchUsers/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminUsersApi"].list();
                // Map API response to AdminUser format
                const users = response.items.map((user)=>({
                        id: user.id,
                        email: user.email,
                        name: user.full_name || `${user.first_name} ${user.last_name}`.trim(),
                        avatar_url: user.avatar_url,
                        role: user.role,
                        status: user.status,
                        created_at: user.created_at,
                        last_active: user.last_active_at,
                        workspace_count: user.workspace_count
                    }));
                set({
                    users,
                    usersLoading: false
                }, false, 'fetchUsers/success');
            } catch (error) {
                console.error('Failed to fetch users:', error);
                set({
                    users: [],
                    usersLoading: false
                }, false, 'fetchUsers/fallback');
            }
        },
        inviteUser: async (invite)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'inviteUser/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminUsersApi"].invite({
                    email: invite.email,
                    role: invite.role
                });
                const newUser = {
                    id: response.id,
                    email: response.email,
                    name: response.full_name || response.email.split('@')[0],
                    role: response.role,
                    status: 'pending',
                    created_at: response.created_at
                };
                const { users } = get();
                set({
                    users: [
                        ...users,
                        newUser
                    ],
                    isSaving: false
                }, false, 'inviteUser/success');
                return true;
            } catch (error) {
                console.error('Failed to invite user:', error);
                set({
                    error: 'Failed to invite user',
                    isSaving: false
                }, false, 'inviteUser/error');
                return false;
            }
        },
        updateUserRole: async (userId, role)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updateUserRole/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminUsersApi"].updateRole(userId, role);
                const { users } = get();
                const updatedUsers = users.map((user)=>user.id === userId ? {
                        ...user,
                        role
                    } : user);
                set({
                    users: updatedUsers,
                    isSaving: false
                }, false, 'updateUserRole/success');
                return true;
            } catch (error) {
                console.error('Failed to update user role:', error);
                set({
                    error: 'Failed to update user role',
                    isSaving: false
                }, false, 'updateUserRole/error');
                return false;
            }
        },
        removeUser: async (userId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'removeUser/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminUsersApi"].remove(userId);
                const { users } = get();
                const filteredUsers = users.filter((user)=>user.id !== userId);
                set({
                    users: filteredUsers,
                    isSaving: false
                }, false, 'removeUser/success');
                return true;
            } catch (error) {
                console.error('Failed to remove user:', error);
                set({
                    error: 'Failed to remove user',
                    isSaving: false
                }, false, 'removeUser/error');
                return false;
            }
        },
        resendInvite: async (_userId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'resendInvite/start');
            try {
                // TODO: Replace with actual API call - would use _userId
                await new Promise((resolve)=>setTimeout(resolve, 300));
                set({
                    isSaving: false
                }, false, 'resendInvite/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to resend invite',
                    isSaving: false
                }, false, 'resendInvite/error');
                return false;
            }
        },
        // =========================================================================
        // ROLES
        // =========================================================================
        fetchRoles: async ()=>{
            set({
                rolesLoading: true,
                error: null
            }, false, 'fetchRoles/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminRolesApi"].list();
                const roles = response.items.map((role)=>({
                        id: role.id,
                        name: role.name,
                        description: role.description || '',
                        permissions: role.permissions,
                        is_system: role.is_system,
                        user_count: role.user_count,
                        created_at: role.created_at,
                        updated_at: role.created_at
                    }));
                set({
                    roles,
                    permissions: [],
                    rolesLoading: false
                }, false, 'fetchRoles/success');
            } catch (error) {
                console.error('Failed to fetch roles:', error);
                set({
                    roles: [],
                    permissions: [],
                    rolesLoading: false
                }, false, 'fetchRoles/fallback');
            }
        },
        createRole: async (roleData)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'createRole/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminRolesApi"].create({
                    name: roleData.name,
                    description: roleData.description,
                    permissions: roleData.permissions
                });
                const newRole = {
                    id: response.id,
                    name: response.name,
                    description: response.description || '',
                    permissions: response.permissions,
                    is_system: response.is_system,
                    user_count: response.user_count,
                    created_at: response.created_at,
                    updated_at: response.created_at
                };
                const { roles } = get();
                set({
                    roles: [
                        ...roles,
                        newRole
                    ],
                    isSaving: false
                }, false, 'createRole/success');
                return true;
            } catch (error) {
                console.error('Failed to create role:', error);
                set({
                    error: 'Failed to create role',
                    isSaving: false
                }, false, 'createRole/error');
                return false;
            }
        },
        updateRole: async (roleId, updates)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updateRole/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminRolesApi"].update(roleId, {
                    name: updates.name,
                    description: updates.description,
                    permissions: updates.permissions
                });
                const { roles } = get();
                const updatedRoles = roles.map((role)=>role.id === roleId ? {
                        ...role,
                        ...updates,
                        updated_at: new Date().toISOString()
                    } : role);
                set({
                    roles: updatedRoles,
                    isSaving: false
                }, false, 'updateRole/success');
                return true;
            } catch (error) {
                console.error('Failed to update role:', error);
                set({
                    error: 'Failed to update role',
                    isSaving: false
                }, false, 'updateRole/error');
                return false;
            }
        },
        deleteRole: async (roleId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'deleteRole/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminRolesApi"].delete(roleId);
                const { roles } = get();
                const filteredRoles = roles.filter((role)=>role.id !== roleId);
                set({
                    roles: filteredRoles,
                    isSaving: false
                }, false, 'deleteRole/success');
                return true;
            } catch (error) {
                console.error('Failed to delete role:', error);
                set({
                    error: 'Failed to delete role',
                    isSaving: false
                }, false, 'deleteRole/error');
                return false;
            }
        },
        // =========================================================================
        // GROUPS
        // =========================================================================
        fetchGroups: async ()=>{
            set({
                groupsLoading: true,
                error: null
            }, false, 'fetchGroups/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].list();
                const groups = response.items.map((group)=>({
                        id: group.id,
                        name: group.name,
                        description: group.description || '',
                        member_ids: [],
                        created_at: group.created_at,
                        updated_at: group.updated_at
                    }));
                set({
                    groups,
                    groupsLoading: false
                }, false, 'fetchGroups/success');
            } catch (error) {
                console.error('Failed to fetch groups:', error);
                set({
                    groups: [],
                    groupsLoading: false
                }, false, 'fetchGroups/fallback');
            }
        },
        createGroup: async (groupData)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'createGroup/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].create({
                    name: groupData.name,
                    description: groupData.description
                });
                const newGroup = {
                    id: response.id,
                    name: response.name,
                    description: response.description || '',
                    member_ids: groupData.member_ids || [],
                    created_at: response.created_at,
                    updated_at: response.updated_at
                };
                const { groups } = get();
                set({
                    groups: [
                        ...groups,
                        newGroup
                    ],
                    isSaving: false
                }, false, 'createGroup/success');
                return true;
            } catch (error) {
                console.error('Failed to create group:', error);
                set({
                    error: 'Failed to create group',
                    isSaving: false
                }, false, 'createGroup/error');
                return false;
            }
        },
        updateGroup: async (groupId, updates)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updateGroup/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].update(groupId, {
                    name: updates.name,
                    description: updates.description
                });
                const { groups } = get();
                const updatedGroups = groups.map((group)=>group.id === groupId ? {
                        ...group,
                        ...updates,
                        updated_at: new Date().toISOString()
                    } : group);
                set({
                    groups: updatedGroups,
                    isSaving: false
                }, false, 'updateGroup/success');
                return true;
            } catch (error) {
                console.error('Failed to update group:', error);
                set({
                    error: 'Failed to update group',
                    isSaving: false
                }, false, 'updateGroup/error');
                return false;
            }
        },
        deleteGroup: async (groupId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'deleteGroup/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].delete(groupId);
                const { groups } = get();
                const filteredGroups = groups.filter((group)=>group.id !== groupId);
                set({
                    groups: filteredGroups,
                    isSaving: false
                }, false, 'deleteGroup/success');
                return true;
            } catch (error) {
                console.error('Failed to delete group:', error);
                set({
                    error: 'Failed to delete group',
                    isSaving: false
                }, false, 'deleteGroup/error');
                return false;
            }
        },
        addUserToGroup: async (groupId, userId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'addUserToGroup/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].addMember(groupId, userId);
                const { groups } = get();
                const updatedGroups = groups.map((group)=>group.id === groupId && !group.member_ids.includes(userId) ? {
                        ...group,
                        member_ids: [
                            ...group.member_ids,
                            userId
                        ],
                        updated_at: new Date().toISOString()
                    } : group);
                set({
                    groups: updatedGroups,
                    isSaving: false
                }, false, 'addUserToGroup/success');
                return true;
            } catch (error) {
                console.error('Failed to add user to group:', error);
                set({
                    error: 'Failed to add user to group',
                    isSaving: false
                }, false, 'addUserToGroup/error');
                return false;
            }
        },
        removeUserFromGroup: async (groupId, userId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'removeUserFromGroup/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].removeMember(groupId, userId);
                const { groups } = get();
                const updatedGroups = groups.map((group)=>group.id === groupId ? {
                        ...group,
                        member_ids: group.member_ids.filter((id)=>id !== userId),
                        updated_at: new Date().toISOString()
                    } : group);
                set({
                    groups: updatedGroups,
                    isSaving: false
                }, false, 'removeUserFromGroup/success');
                return true;
            } catch (error) {
                console.error('Failed to remove user from group:', error);
                set({
                    error: 'Failed to remove user from group',
                    isSaving: false
                }, false, 'removeUserFromGroup/error');
                return false;
            }
        },
        // =========================================================================
        // SSO
        // =========================================================================
        fetchSSOProviders: async ()=>{
            set({
                ssoLoading: true,
                error: null
            }, false, 'fetchSSOProviders/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSSOApi"].get();
                // API returns single config, convert to array for UI
                const ssoProviders = response ? [
                    {
                        id: response.id,
                        name: response.provider,
                        type: response.provider,
                        status: response.status === 'enabled' ? 'active' : 'inactive',
                        domain: response.domain || '',
                        metadata_url: response.metadata_url,
                        client_id: response.client_id,
                        auto_provision: false,
                        default_role: 'member',
                        user_count: 0,
                        created_at: response.created_at,
                        updated_at: response.updated_at
                    }
                ] : [];
                set({
                    ssoProviders,
                    ssoLoading: false
                }, false, 'fetchSSOProviders/success');
            } catch (error) {
                console.error('Failed to fetch SSO providers:', error);
                set({
                    ssoProviders: [],
                    ssoLoading: false
                }, false, 'fetchSSOProviders/fallback');
            }
        },
        createSSOProvider: async (providerData)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'createSSOProvider/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSSOApi"].update({
                    provider: providerData.type,
                    client_id: providerData.client_id,
                    metadata_url: providerData.metadata_url,
                    domain: providerData.domain
                });
                const newProvider = {
                    id: response.id,
                    name: providerData.name,
                    type: providerData.type,
                    status: providerData.status,
                    domain: providerData.domain,
                    metadata_url: providerData.metadata_url,
                    client_id: providerData.client_id,
                    issuer_url: providerData.issuer_url,
                    auto_provision: providerData.auto_provision,
                    default_role: providerData.default_role,
                    user_count: 0,
                    created_at: response.created_at,
                    updated_at: response.updated_at
                };
                const { ssoProviders } = get();
                set({
                    ssoProviders: [
                        ...ssoProviders,
                        newProvider
                    ],
                    isSaving: false
                }, false, 'createSSOProvider/success');
                return true;
            } catch (error) {
                console.error('Failed to create SSO provider:', error);
                set({
                    error: 'Failed to create SSO provider',
                    isSaving: false
                }, false, 'createSSOProvider/error');
                return false;
            }
        },
        updateSSOProvider: async (providerId, updates)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updateSSOProvider/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSSOApi"].update({
                    provider: updates.type,
                    client_id: updates.client_id,
                    metadata_url: updates.metadata_url,
                    domain: updates.domain
                });
                const { ssoProviders } = get();
                const updatedProviders = ssoProviders.map((provider)=>provider.id === providerId ? {
                        ...provider,
                        ...updates,
                        updated_at: new Date().toISOString()
                    } : provider);
                set({
                    ssoProviders: updatedProviders,
                    isSaving: false
                }, false, 'updateSSOProvider/success');
                return true;
            } catch (error) {
                console.error('Failed to update SSO provider:', error);
                set({
                    error: 'Failed to update SSO provider',
                    isSaving: false
                }, false, 'updateSSOProvider/error');
                return false;
            }
        },
        deleteSSOProvider: async (providerId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'deleteSSOProvider/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSSOApi"].delete();
                const { ssoProviders } = get();
                const filteredProviders = ssoProviders.filter((provider)=>provider.id !== providerId);
                set({
                    ssoProviders: filteredProviders,
                    isSaving: false
                }, false, 'deleteSSOProvider/success');
                return true;
            } catch (error) {
                console.error('Failed to delete SSO provider:', error);
                set({
                    error: 'Failed to delete SSO provider',
                    isSaving: false
                }, false, 'deleteSSOProvider/error');
                return false;
            }
        },
        toggleSSOProvider: async (providerId, enabled)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'toggleSSOProvider/start');
            try {
                // Get current provider to update
                const { ssoProviders } = get();
                const provider = ssoProviders.find((p)=>p.id === providerId);
                if (!provider) throw new Error('Provider not found');
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSSOApi"].update({
                    provider: provider.type,
                    client_id: provider.client_id,
                    domain: provider.domain
                });
                const updatedProviders = ssoProviders.map((p)=>p.id === providerId ? {
                        ...p,
                        status: enabled ? 'active' : 'inactive',
                        updated_at: new Date().toISOString()
                    } : p);
                set({
                    ssoProviders: updatedProviders,
                    isSaving: false
                }, false, 'toggleSSOProvider/success');
                return true;
            } catch (error) {
                console.error('Failed to toggle SSO provider:', error);
                set({
                    error: 'Failed to toggle SSO provider',
                    isSaving: false
                }, false, 'toggleSSOProvider/error');
                return false;
            }
        },
        // =========================================================================
        // WORKSPACES - Admin API (/v1/admin/workspaces)
        // =========================================================================
        fetchWorkspaces: async ()=>{
            set({
                workspacesLoading: true,
                error: null
            }, false, 'fetchWorkspaces/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminWorkspacesApi"].list();
                // Map API response to AdminWorkspace format
                const workspaces = response.workspaces.map((ws)=>({
                        id: ws.workspace_id,
                        name: ws.name,
                        description: '',
                        slug: ws.name.toLowerCase().replace(/\s+/g, '-'),
                        status: 'active',
                        owner_id: ws.owner_id,
                        owner_email: ws.owner_email,
                        shared: ws.shared,
                        member_count: ws.member_count,
                        storage_used: 0,
                        storage_limit: 10 * 1024 * 1024 * 1024,
                        created_at: ws.created_at,
                        updated_at: ws.created_at,
                        last_activity: ws.last_activity
                    }));
                set({
                    workspaces,
                    workspacesLoading: false
                }, false, 'fetchWorkspaces/success');
            } catch (error) {
                // Fallback to empty array on error
                console.error('Failed to fetch workspaces from API:', error);
                set({
                    workspaces: [],
                    workspacesLoading: false
                }, false, 'fetchWorkspaces/fallback');
            }
        },
        createWorkspace: async (workspaceData)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'createWorkspace/start');
            try {
                const request = {
                    name: workspaceData.name,
                    shared: workspaceData.shared ?? true,
                    description: workspaceData.description,
                    owner_id: workspaceData.owner_id
                };
                const createdWorkspace = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminWorkspacesApi"].create(request);
                const newWorkspace = {
                    id: createdWorkspace.workspace_id,
                    name: createdWorkspace.name,
                    description: createdWorkspace.description || '',
                    slug: createdWorkspace.name.toLowerCase().replace(/\s+/g, '-'),
                    status: 'active',
                    owner_id: createdWorkspace.owner_id,
                    shared: createdWorkspace.shared,
                    member_count: createdWorkspace.members?.length || 0,
                    document_count: createdWorkspace.document_count,
                    artifact_count: createdWorkspace.artifact_count,
                    storage_used: 0,
                    storage_limit: workspaceData.storage_limit || 10 * 1024 * 1024 * 1024,
                    created_at: createdWorkspace.created_at,
                    updated_at: createdWorkspace.created_at,
                    last_activity: createdWorkspace.last_activity
                };
                const { workspaces } = get();
                set({
                    workspaces: [
                        ...workspaces,
                        newWorkspace
                    ],
                    isSaving: false
                }, false, 'createWorkspace/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to create workspace',
                    isSaving: false
                }, false, 'createWorkspace/error');
                return false;
            }
        },
        updateWorkspace: async (workspaceId, updates)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updateWorkspace/start');
            try {
                const request = {
                    name: updates.name,
                    description: updates.description,
                    shared: updates.shared
                };
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminWorkspacesApi"].update(workspaceId, request);
                const { workspaces } = get();
                const updatedWorkspaces = workspaces.map((workspace)=>workspace.id === workspaceId ? {
                        ...workspace,
                        ...updates,
                        updated_at: new Date().toISOString()
                    } : workspace);
                set({
                    workspaces: updatedWorkspaces,
                    isSaving: false
                }, false, 'updateWorkspace/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to update workspace',
                    isSaving: false
                }, false, 'updateWorkspace/error');
                return false;
            }
        },
        deleteWorkspace: async (workspaceId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'deleteWorkspace/start');
            try {
                // Admin API uses archive (soft delete) for DELETE
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminWorkspacesApi"].archive(workspaceId);
                const { workspaces } = get();
                const filteredWorkspaces = workspaces.filter((workspace)=>workspace.id !== workspaceId);
                set({
                    workspaces: filteredWorkspaces,
                    isSaving: false
                }, false, 'deleteWorkspace/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to delete workspace',
                    isSaving: false
                }, false, 'deleteWorkspace/error');
                return false;
            }
        },
        archiveWorkspace: async (workspaceId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'archiveWorkspace/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminWorkspacesApi"].archive(workspaceId);
                const { workspaces } = get();
                const updatedWorkspaces = workspaces.map((workspace)=>workspace.id === workspaceId ? {
                        ...workspace,
                        status: 'archived',
                        updated_at: new Date().toISOString()
                    } : workspace);
                set({
                    workspaces: updatedWorkspaces,
                    isSaving: false
                }, false, 'archiveWorkspace/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to archive workspace',
                    isSaving: false
                }, false, 'archiveWorkspace/error');
                return false;
            }
        },
        // =========================================================================
        // AGENTS
        // =========================================================================
        fetchAgents: async ()=>{
            set({
                agentsLoading: true,
                error: null
            }, false, 'fetchAgents/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAgentsApi"].list();
                const agents = response.items.map((agent, index)=>({
                        id: index + 1,
                        name: agent.name,
                        description: agent.description,
                        industry: agent.industry,
                        category: agent.category,
                        status: agent.status === 'enabled' ? 'active' : 'inactive',
                        usage_count: agent.usage_count,
                        last_used: agent.last_used_at,
                        created_at: agent.created_at,
                        updated_at: agent.created_at
                    }));
                set({
                    agents,
                    agentsLoading: false
                }, false, 'fetchAgents/success');
            } catch (error) {
                console.error('Failed to fetch agents:', error);
                set({
                    agents: [],
                    agentsLoading: false
                }, false, 'fetchAgents/fallback');
            }
        },
        updateAgent: async (agentId, updates)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updateAgent/start');
            try {
                const isEnabled = updates.status === 'active';
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAgentsApi"].toggle(String(agentId), isEnabled);
                const { agents } = get();
                const updatedAgents = agents.map((a)=>a.id === agentId ? {
                        ...a,
                        ...updates,
                        updated_at: new Date().toISOString()
                    } : a);
                set({
                    agents: updatedAgents,
                    isSaving: false
                }, false, 'updateAgent/success');
                return true;
            } catch (error) {
                console.error('Failed to update agent:', error);
                set({
                    error: 'Failed to update agent',
                    isSaving: false
                }, false, 'updateAgent/error');
                return false;
            }
        },
        toggleAgentStatus: async (agentId, status)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'toggleAgentStatus/start');
            try {
                const isEnabled = status === 'active';
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAgentsApi"].toggle(String(agentId), isEnabled);
                const { agents } = get();
                const updatedAgents = agents.map((agent)=>agent.id === agentId ? {
                        ...agent,
                        status,
                        updated_at: new Date().toISOString()
                    } : agent);
                set({
                    agents: updatedAgents,
                    isSaving: false
                }, false, 'toggleAgentStatus/success');
                return true;
            } catch (error) {
                console.error('Failed to toggle agent status:', error);
                set({
                    error: 'Failed to toggle agent status',
                    isSaving: false
                }, false, 'toggleAgentStatus/error');
                return false;
            }
        },
        // =========================================================================
        // MODELS
        // =========================================================================
        fetchModels: async ()=>{
            set({
                modelsLoading: true,
                error: null
            }, false, 'fetchModels/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminModelsApi"].list();
                const models = response.items.map((model)=>({
                        id: model.id,
                        name: model.name,
                        display_name: model.name,
                        model_id: model.id,
                        provider: model.provider,
                        description: model.description || '',
                        capabilities: model.capabilities,
                        status: model.status === 'enabled' ? 'enabled' : 'disabled',
                        is_default: model.is_default,
                        cost_per_1k_input: model.cost_per_1k_tokens || 0,
                        cost_per_1k_output: model.cost_per_1k_tokens || 0,
                        context_window: model.context_window,
                        max_output_tokens: 4096,
                        usage_count: 0,
                        total_tokens_used: 0,
                        created_at: model.created_at,
                        updated_at: model.created_at
                    }));
                set({
                    models,
                    modelsLoading: false
                }, false, 'fetchModels/success');
            } catch (error) {
                console.error('Failed to fetch models:', error);
                set({
                    models: [],
                    modelsLoading: false
                }, false, 'fetchModels/fallback');
            }
        },
        updateModel: async (modelId, updates)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updateModel/start');
            try {
                if (updates.status) {
                    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminModelsApi"].toggle(modelId, updates.status === 'enabled');
                }
                const { models } = get();
                const updatedModels = models.map((model)=>model.id === modelId ? {
                        ...model,
                        ...updates,
                        updated_at: new Date().toISOString()
                    } : model);
                set({
                    models: updatedModels,
                    isSaving: false
                }, false, 'updateModel/success');
                return true;
            } catch (error) {
                console.error('Failed to update model:', error);
                set({
                    error: 'Failed to update model',
                    isSaving: false
                }, false, 'updateModel/error');
                return false;
            }
        },
        toggleModelStatus: async (modelId, status)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'toggleModelStatus/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminModelsApi"].toggle(modelId, status === 'enabled');
                const { models } = get();
                const updatedModels = models.map((model)=>model.id === modelId ? {
                        ...model,
                        status,
                        updated_at: new Date().toISOString()
                    } : model);
                set({
                    models: updatedModels,
                    isSaving: false
                }, false, 'toggleModelStatus/success');
                return true;
            } catch (error) {
                console.error('Failed to toggle model status:', error);
                set({
                    error: 'Failed to toggle model status',
                    isSaving: false
                }, false, 'toggleModelStatus/error');
                return false;
            }
        },
        setDefaultModel: async (modelId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'setDefaultModel/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminModelsApi"].setDefault(modelId);
                const { models } = get();
                const updatedModels = models.map((model)=>({
                        ...model,
                        is_default: model.id === modelId,
                        updated_at: new Date().toISOString()
                    }));
                set({
                    models: updatedModels,
                    isSaving: false
                }, false, 'setDefaultModel/success');
                return true;
            } catch (error) {
                console.error('Failed to set default model:', error);
                set({
                    error: 'Failed to set default model',
                    isSaving: false
                }, false, 'setDefaultModel/error');
                return false;
            }
        },
        // =========================================================================
        // POLICIES
        // =========================================================================
        fetchPolicies: async ()=>{
            set({
                policiesLoading: true,
                error: null
            }, false, 'fetchPolicies/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].list();
                const policies = response.items.map((policy)=>({
                        id: policy.id,
                        name: policy.name,
                        description: policy.description,
                        type: policy.type,
                        content: '',
                        scope: {
                            agents: [
                                'all'
                            ],
                            industries: [
                                'all'
                            ]
                        },
                        enabled: policy.status === 'active',
                        created_by: '',
                        created_at: policy.created_at,
                        updated_at: policy.updated_at
                    }));
                set({
                    policies,
                    policiesLoading: false
                }, false, 'fetchPolicies/success');
            } catch (error) {
                console.error('Failed to fetch policies:', error);
                set({
                    policies: [],
                    policiesLoading: false
                }, false, 'fetchPolicies/fallback');
            }
        },
        createPolicy: async (policyData)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'createPolicy/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].create({
                    name: policyData.name,
                    description: policyData.description,
                    type: policyData.type,
                    rules: []
                });
                const newPolicy = {
                    id: response.id,
                    name: response.name,
                    description: response.description,
                    type: policyData.type,
                    content: policyData.content || '',
                    scope: policyData.scope || 'organization',
                    enabled: response.status === 'active',
                    created_by: policyData.created_by || '',
                    created_at: response.created_at,
                    updated_at: response.updated_at
                };
                const { policies } = get();
                set({
                    policies: [
                        ...policies,
                        newPolicy
                    ],
                    isSaving: false
                }, false, 'createPolicy/success');
                return true;
            } catch (error) {
                console.error('Failed to create policy:', error);
                set({
                    error: 'Failed to create policy',
                    isSaving: false
                }, false, 'createPolicy/error');
                return false;
            }
        },
        updatePolicy: async (policyId, updates)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updatePolicy/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].update(policyId, {
                    name: updates.name,
                    description: updates.description
                });
                const { policies } = get();
                const updatedPolicies = policies.map((policy)=>policy.id === policyId ? {
                        ...policy,
                        ...updates,
                        updated_at: new Date().toISOString()
                    } : policy);
                set({
                    policies: updatedPolicies,
                    isSaving: false
                }, false, 'updatePolicy/success');
                return true;
            } catch (error) {
                console.error('Failed to update policy:', error);
                set({
                    error: 'Failed to update policy',
                    isSaving: false
                }, false, 'updatePolicy/error');
                return false;
            }
        },
        deletePolicy: async (policyId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'deletePolicy/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].delete(policyId);
                const { policies } = get();
                set({
                    policies: policies.filter((p)=>p.id !== policyId),
                    isSaving: false
                }, false, 'deletePolicy/success');
                return true;
            } catch (error) {
                console.error('Failed to delete policy:', error);
                set({
                    error: 'Failed to delete policy',
                    isSaving: false
                }, false, 'deletePolicy/error');
                return false;
            }
        },
        togglePolicyStatus: async (policyId, enabled)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'togglePolicyStatus/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].toggle(policyId, enabled);
                const { policies } = get();
                const updatedPolicies = policies.map((policy)=>policy.id === policyId ? {
                        ...policy,
                        enabled,
                        status: enabled ? 'active' : 'inactive',
                        updated_at: new Date().toISOString()
                    } : policy);
                set({
                    policies: updatedPolicies,
                    isSaving: false
                }, false, 'togglePolicyStatus/success');
                return true;
            } catch (error) {
                console.error('Failed to toggle policy status:', error);
                set({
                    error: 'Failed to toggle policy status',
                    isSaving: false
                }, false, 'togglePolicyStatus/error');
                return false;
            }
        },
        // =========================================================================
        // CONNECTIONS
        // =========================================================================
        fetchConnections: async ()=>{
            set({
                connectionsLoading: true,
                error: null
            }, false, 'fetchConnections/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminConnectionsApi"].list();
                const connections = response.items.map((conn)=>({
                        id: conn.id,
                        name: conn.name,
                        type: conn.type,
                        category: 'productivity',
                        status: conn.status,
                        connected_by: conn.connected_by,
                        connected_at: conn.connected_at,
                        last_sync: conn.last_sync_at,
                        description: '',
                        logo: '',
                        permissions: []
                    }));
                set({
                    connections,
                    connectionsLoading: false
                }, false, 'fetchConnections/success');
            } catch (error) {
                console.error('Failed to fetch connections:', error);
                set({
                    connections: [],
                    connectionsLoading: false
                }, false, 'fetchConnections/fallback');
            }
        },
        connectIntegration: async (connectionId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'connectIntegration/start');
            try {
                // Trigger sync which effectively connects/refreshes the integration
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminConnectionsApi"].sync(connectionId);
                const { connections } = get();
                const updatedConnections = connections.map((conn)=>conn.id === connectionId ? {
                        ...conn,
                        status: 'connected',
                        connected_at: new Date().toISOString(),
                        last_sync: new Date().toISOString()
                    } : conn);
                set({
                    connections: updatedConnections,
                    isSaving: false
                }, false, 'connectIntegration/success');
                return true;
            } catch (error) {
                console.error('Failed to connect integration:', error);
                set({
                    error: 'Failed to connect integration',
                    isSaving: false
                }, false, 'connectIntegration/error');
                return false;
            }
        },
        disconnectIntegration: async (connectionId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'disconnectIntegration/start');
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminConnectionsApi"].delete(connectionId);
                const { connections } = get();
                const updatedConnections = connections.map((conn)=>conn.id === connectionId ? {
                        ...conn,
                        status: 'disconnected',
                        connected_by: undefined,
                        connected_at: undefined,
                        last_sync: undefined
                    } : conn);
                set({
                    connections: updatedConnections,
                    isSaving: false
                }, false, 'disconnectIntegration/success');
                return true;
            } catch (error) {
                console.error('Failed to disconnect integration:', error);
                set({
                    error: 'Failed to disconnect integration',
                    isSaving: false
                }, false, 'disconnectIntegration/error');
                return false;
            }
        },
        updateConnectionConfig: async (connectionId, config)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updateConnectionConfig/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 400));
                const { connections } = get();
                const updatedConnections = connections.map((conn)=>conn.id === connectionId ? {
                        ...conn,
                        config: {
                            ...conn.config,
                            ...config
                        }
                    } : conn);
                set({
                    connections: updatedConnections,
                    isSaving: false
                }, false, 'updateConnectionConfig/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to update connection config',
                    isSaving: false
                }, false, 'updateConnectionConfig/error');
                return false;
            }
        },
        // =========================================================================
        // SHARING
        // =========================================================================
        fetchSharing: async ()=>{
            set({
                sharingLoading: true,
                error: null
            }, false, 'fetchSharing/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSharingApi"].get();
                // Convert sharing settings to rules format for UI
                const sharingRules = response.allow_external_sharing ? [
                    {
                        id: 'external-sharing',
                        name: 'External Sharing',
                        description: 'Allow external users to access shared content',
                        resource_type: 'workspace',
                        visibility: 'organization',
                        allow_external: response.allow_external_sharing,
                        require_approval: false,
                        enabled: response.allow_external_sharing,
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    }
                ] : [];
                set({
                    sharingRules,
                    sharedLinks: [],
                    sharingLoading: false
                }, false, 'fetchSharing/success');
            } catch (error) {
                console.error('Failed to fetch sharing settings:', error);
                set({
                    sharingRules: [],
                    sharedLinks: [],
                    sharingLoading: false
                }, false, 'fetchSharing/fallback');
            }
        },
        createSharingRule: async (ruleData)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'createSharingRule/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 400));
                const newRule = {
                    ...ruleData,
                    id: `rule-${Date.now()}`,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                };
                const { sharingRules } = get();
                set({
                    sharingRules: [
                        ...sharingRules,
                        newRule
                    ],
                    isSaving: false
                }, false, 'createSharingRule/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to create sharing rule',
                    isSaving: false
                }, false, 'createSharingRule/error');
                return false;
            }
        },
        updateSharingRule: async (ruleId, updates)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updateSharingRule/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 400));
                const { sharingRules } = get();
                const updatedRules = sharingRules.map((rule)=>rule.id === ruleId ? {
                        ...rule,
                        ...updates,
                        updated_at: new Date().toISOString()
                    } : rule);
                set({
                    sharingRules: updatedRules,
                    isSaving: false
                }, false, 'updateSharingRule/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to update sharing rule',
                    isSaving: false
                }, false, 'updateSharingRule/error');
                return false;
            }
        },
        deleteSharingRule: async (ruleId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'deleteSharingRule/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 300));
                const { sharingRules } = get();
                set({
                    sharingRules: sharingRules.filter((r)=>r.id !== ruleId),
                    isSaving: false
                }, false, 'deleteSharingRule/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to delete sharing rule',
                    isSaving: false
                }, false, 'deleteSharingRule/error');
                return false;
            }
        },
        toggleSharingRule: async (ruleId, enabled)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'toggleSharingRule/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 300));
                const { sharingRules } = get();
                const updatedRules = sharingRules.map((rule)=>rule.id === ruleId ? {
                        ...rule,
                        enabled,
                        updated_at: new Date().toISOString()
                    } : rule);
                set({
                    sharingRules: updatedRules,
                    isSaving: false
                }, false, 'toggleSharingRule/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to toggle sharing rule',
                    isSaving: false
                }, false, 'toggleSharingRule/error');
                return false;
            }
        },
        revokeSharedLink: async (linkId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'revokeSharedLink/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 300));
                const { sharedLinks } = get();
                const updatedLinks = sharedLinks.map((link)=>link.id === linkId ? {
                        ...link,
                        is_active: false
                    } : link);
                set({
                    sharedLinks: updatedLinks,
                    isSaving: false
                }, false, 'revokeSharedLink/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to revoke shared link',
                    isSaving: false
                }, false, 'revokeSharedLink/error');
                return false;
            }
        },
        // =========================================================================
        // EXPORTS ACTIONS
        // =========================================================================
        fetchExports: async ()=>{
            set({
                exportsLoading: true,
                error: null
            }, false, 'fetchExports/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminExportsApi"].get();
                // Map export settings to UI format
                const scheduledExports = response.enabled_formats.map((format)=>({
                        id: format.id,
                        name: format.name,
                        format: format.extension,
                        data_type: 'conversations',
                        frequency: 'daily',
                        recipients: [],
                        enabled: format.enabled,
                        next_run: new Date().toISOString(),
                        created_by: '',
                        created_at: new Date().toISOString()
                    }));
                set({
                    exportJobs: [],
                    scheduledExports,
                    exportsLoading: false
                }, false, 'fetchExports/success');
            } catch (error) {
                console.error('Failed to fetch exports:', error);
                set({
                    exportJobs: [],
                    scheduledExports: [],
                    exportsLoading: false
                }, false, 'fetchExports/fallback');
            }
        },
        createExport: async (exportConfig)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'createExport/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 500));
                const newExport = {
                    id: `exp-${Date.now()}`,
                    ...exportConfig,
                    status: 'pending',
                    created_at: new Date().toISOString()
                };
                const { exportJobs } = get();
                set({
                    exportJobs: [
                        newExport,
                        ...exportJobs
                    ],
                    isSaving: false
                }, false, 'createExport/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to create export',
                    isSaving: false
                }, false, 'createExport/error');
                return false;
            }
        },
        deleteExport: async (exportId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'deleteExport/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 300));
                const { exportJobs } = get();
                set({
                    exportJobs: exportJobs.filter((e)=>e.id !== exportId),
                    isSaving: false
                }, false, 'deleteExport/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to delete export',
                    isSaving: false
                }, false, 'deleteExport/error');
                return false;
            }
        },
        retryExport: async (exportId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'retryExport/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 400));
                const { exportJobs } = get();
                const updatedJobs = exportJobs.map((job)=>job.id === exportId ? {
                        ...job,
                        status: 'pending',
                        error_message: undefined
                    } : job);
                set({
                    exportJobs: updatedJobs,
                    isSaving: false
                }, false, 'retryExport/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to retry export',
                    isSaving: false
                }, false, 'retryExport/error');
                return false;
            }
        },
        createScheduledExport: async (schedule)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'createScheduledExport/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 500));
                const now = new Date();
                let nextRun;
                switch(schedule.frequency){
                    case 'daily':
                        nextRun = new Date(now.getTime() + 24 * 60 * 60 * 1000);
                        break;
                    case 'weekly':
                        nextRun = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
                        break;
                    case 'monthly':
                        nextRun = new Date(now.getFullYear(), now.getMonth() + 1, 1);
                        break;
                    default:
                        nextRun = new Date(now.getTime() + 24 * 60 * 60 * 1000);
                }
                const newSchedule = {
                    id: `sched-${Date.now()}`,
                    ...schedule,
                    next_run: nextRun.toISOString(),
                    created_at: now.toISOString()
                };
                const { scheduledExports } = get();
                set({
                    scheduledExports: [
                        newSchedule,
                        ...scheduledExports
                    ],
                    isSaving: false
                }, false, 'createScheduledExport/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to create scheduled export',
                    isSaving: false
                }, false, 'createScheduledExport/error');
                return false;
            }
        },
        updateScheduledExport: async (scheduleId, updates)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'updateScheduledExport/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 300));
                const { scheduledExports } = get();
                const updatedSchedules = scheduledExports.map((s)=>s.id === scheduleId ? {
                        ...s,
                        ...updates
                    } : s);
                set({
                    scheduledExports: updatedSchedules,
                    isSaving: false
                }, false, 'updateScheduledExport/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to update scheduled export',
                    isSaving: false
                }, false, 'updateScheduledExport/error');
                return false;
            }
        },
        deleteScheduledExport: async (scheduleId)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'deleteScheduledExport/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 300));
                const { scheduledExports } = get();
                set({
                    scheduledExports: scheduledExports.filter((s)=>s.id !== scheduleId),
                    isSaving: false
                }, false, 'deleteScheduledExport/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to delete scheduled export',
                    isSaving: false
                }, false, 'deleteScheduledExport/error');
                return false;
            }
        },
        toggleScheduledExport: async (scheduleId, enabled)=>{
            set({
                isSaving: true,
                error: null
            }, false, 'toggleScheduledExport/start');
            try {
                // TODO: Replace with actual API call
                await new Promise((resolve)=>setTimeout(resolve, 300));
                const { scheduledExports } = get();
                const updatedSchedules = scheduledExports.map((s)=>s.id === scheduleId ? {
                        ...s,
                        enabled
                    } : s);
                set({
                    scheduledExports: updatedSchedules,
                    isSaving: false
                }, false, 'toggleScheduledExport/success');
                return true;
            } catch (error) {
                set({
                    error: 'Failed to toggle scheduled export',
                    isSaving: false
                }, false, 'toggleScheduledExport/error');
                return false;
            }
        },
        // =========================================================================
        // ANALYTICS ACTIONS
        // =========================================================================
        fetchAnalytics: async (period)=>{
            const currentPeriod = period || get().analyticsPeriod;
            set({
                analyticsLoading: true,
                error: null,
                analyticsPeriod: currentPeriod
            }, false, 'fetchAnalytics/start');
            try {
                // Calculate date range from period
                const now = new Date();
                const days = currentPeriod === '7d' ? 7 : currentPeriod === '30d' ? 30 : 90;
                const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
                const periodRange = {
                    start: startDate.toISOString(),
                    end: now.toISOString()
                };
                const [overview, agentAnalytics, userAnalytics] = await Promise.all([
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAnalyticsApi"].getOverview(periodRange),
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAnalyticsApi"].getAgentAnalytics(periodRange),
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAnalyticsApi"].getUserAnalytics(periodRange)
                ]);
                // Map overview to store format
                const analyticsOverview = {
                    total_conversations: overview.agents.total_runs,
                    conversations_change: 0,
                    total_tokens: 0,
                    tokens_change: 0,
                    active_users: overview.users.active,
                    users_change: 0,
                    total_cost: 0,
                    cost_change: 0,
                    avg_response_time: 0,
                    response_time_change: 0,
                    artifacts_created: 0,
                    artifacts_change: 0
                };
                // Map agent analytics
                const analyticsAgentUsage = agentAnalytics.map((a)=>({
                        agent_id: Number(a.agent_id) || 0,
                        agent_name: a.agent_name,
                        industry: 'Business',
                        conversations: a.run_count,
                        tokens_used: a.total_tokens,
                        avg_rating: a.success_rate
                    }));
                // Map user analytics
                const analyticsUserActivity = userAnalytics.map((u)=>({
                        user_id: u.user_id,
                        user_name: u.user_name,
                        conversations: u.agent_runs,
                        tokens_used: 0,
                        last_active: u.last_active_at
                    }));
                set({
                    analyticsOverview,
                    analyticsTimeSeries: [],
                    analyticsAgentUsage,
                    analyticsModelUsage: [],
                    analyticsUserActivity,
                    analyticsLoading: false
                }, false, 'fetchAnalytics/success');
            } catch (error) {
                console.error('Failed to fetch analytics:', error);
                set({
                    analyticsOverview: null,
                    analyticsTimeSeries: [],
                    analyticsAgentUsage: [],
                    analyticsModelUsage: [],
                    analyticsUserActivity: [],
                    analyticsLoading: false
                }, false, 'fetchAnalytics/fallback');
            }
        },
        setAnalyticsPeriod: (period)=>{
            set({
                analyticsPeriod: period
            }, false, 'setAnalyticsPeriod');
            get().fetchAnalytics(period);
        },
        // =========================================================================
        // ACTIVITY LOG
        // =========================================================================
        fetchActivityLog: async (filters)=>{
            set({
                activityLoading: true
            }, false, 'fetchActivityLog/start');
            try {
                const response = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminActivityApi"].list(1, 50, {
                    event_type: filters?.category
                });
                const activityLog = response.items.map((entry)=>({
                        id: entry.id,
                        action: entry.action,
                        description: entry.action,
                        category: entry.resource_type,
                        severity: 'info',
                        user_id: entry.actor_id,
                        user_name: entry.actor_name,
                        user_email: entry.actor_email,
                        resource_type: entry.resource_type,
                        resource_id: entry.resource_id,
                        details: entry.details,
                        ip_address: entry.ip_address,
                        created_at: entry.created_at
                    }));
                set({
                    activityLog,
                    activityLoading: false
                }, false, 'fetchActivityLog/success');
            } catch (error) {
                console.error('Failed to fetch activity log:', error);
                set({
                    activityLog: [],
                    activityLoading: false
                }, false, 'fetchActivityLog/fallback');
            }
        },
        // =========================================================================
        // RESET
        // =========================================================================
        reset: ()=>{
            set(initialState, false, 'reset');
        }
    }), {
    name: 'admin-store'
}));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/admin/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$admin$2f$adminStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/admin/adminStore.ts [app-client] (ecmascript)");
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza Stores - Unified Barrel Export
 *
 * All Zustand stores for the Cyrenza Platform.
 * Import stores from here for consistent access across the application.
 */ // =============================================================================
// SHARED TYPES
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/types.ts [app-client] (ecmascript)");
// =============================================================================
// DOMAIN STORES
// =============================================================================
// Auth Store - User authentication, session management
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$auth$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/auth/index.ts [app-client] (ecmascript) <locals>");
// Chat Store - Conversations, messages, streaming
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$chat$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/chat/index.ts [app-client] (ecmascript) <locals>");
// Agents Store - AI employees, execution management
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/agents/index.ts [app-client] (ecmascript) <locals>");
// Vault Store - Folders, files, uploads
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/vault/index.ts [app-client] (ecmascript) <locals>");
// Sources Store - Knowledge sources, search, indexing
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$sources$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/sources/index.ts [app-client] (ecmascript) <locals>");
// Connections Store - OAuth, integrations
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$connections$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/connections/index.ts [app-client] (ecmascript) <locals>");
// Knowledge Store - Encyclopedia articles, categories
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$knowledge$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/knowledge/index.ts [app-client] (ecmascript) <locals>");
// Artifacts Store - AI-generated outputs, versions
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$artifacts$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/artifacts/index.ts [app-client] (ecmascript) <locals>");
// Workspaces Store - Workspace management, members, invitations
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workspaces$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/workspaces/index.ts [app-client] (ecmascript) <locals>");
// Workflows Store - Prompt-based workflow system, templates, runs, checkpoints
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workflows$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/workflows/index.ts [app-client] (ecmascript) <locals>");
// Billing Store - Subscriptions, usage, invoices
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$billing$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/billing/index.ts [app-client] (ecmascript) <locals>");
// Models Store - AI model configuration, usage
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$models$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/models/index.ts [app-client] (ecmascript) <locals>");
// UI Store - Theme, sidebar, panels, modals, notifications
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/ui/index.ts [app-client] (ecmascript) <locals>");
// Settings Store - User profile, notifications, security
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$settings$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/settings/index.ts [app-client] (ecmascript) <locals>");
// Admin Store - Organization, billing, users, security management
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$admin$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/admin/index.ts [app-client] (ecmascript) <locals>");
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
;
;
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/stores/vault/vaultStore.ts [app-client] (ecmascript) <export useVaultStore as useFileManagement>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useFileManagement",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVaultStore"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/vault/vaultStore.ts [app-client] (ecmascript)");
}),
"[project]/apps/workspace/src/stores/ui/uiStore.ts [app-client] (ecmascript) <export useUIStore as useThemeStore>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useThemeStore",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUIStore"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$ui$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/ui/uiStore.ts [app-client] (ecmascript)");
}),
"[project]/apps/workspace/src/stores/vault/vaultStore.ts [app-client] (ecmascript) <export useVaultStore as useImportStore>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useImportStore",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVaultStore"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/vault/vaultStore.ts [app-client] (ecmascript)");
}),
]);

//# sourceMappingURL=apps_workspace_src_stores_a8cd2d9e._.js.map