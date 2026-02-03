module.exports = [
"[project]/apps/workspace/src/lib/env.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cyrenza Environment Utilities
 * 
 * Centralized environment variable access for Next.js
 */ /**
 * Check if code is running in browser
 */ __turbopack_context__.s([
    "getApiUrl",
    ()=>getApiUrl,
    "getEnvVar",
    ()=>getEnvVar,
    "getWsUrl",
    ()=>getWsUrl,
    "isBrowser",
    ()=>isBrowser,
    "isDev",
    ()=>isDev,
    "isProd",
    ()=>isProd
]);
const isBrowser = ("TURBOPACK compile-time value", "undefined") !== 'undefined';
function isDev() {
    return ("TURBOPACK compile-time value", "development") === 'development';
}
function isProd() {
    return ("TURBOPACK compile-time value", "development") === 'production';
}
function getApiUrl() {
    return ("TURBOPACK compile-time value", "http://localhost:8000") || 'http://localhost:8000';
}
function getWsUrl() {
    if (process.env.NEXT_PUBLIC_WS_URL) {
        return process.env.NEXT_PUBLIC_WS_URL;
    }
    // Derive from API URL
    const apiUrl = getApiUrl();
    return apiUrl.replace('http', 'ws');
}
function getEnvVar(key, defaultValue = '') {
    const envKey = `NEXT_PUBLIC_${key}`;
    return process.env[envKey] || defaultValue;
}
}),
];

//# sourceMappingURL=apps_workspace_src_lib_env_ts_a646b3fd._.js.map