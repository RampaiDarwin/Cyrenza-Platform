(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/workspace/src/hooks/useAgents.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "agentKeys",
    ()=>agentKeys,
    "useAgent",
    ()=>useAgent,
    "useAgentCatalog",
    ()=>useAgentCatalog,
    "useAgentIndustries",
    ()=>useAgentIndustries,
    "useAgents",
    ()=>useAgents,
    "useAgentsByIndustry",
    ()=>useAgentsByIndustry,
    "useAsyncJob",
    ()=>useAsyncJob,
    "useCancelJob",
    ()=>useCancelJob,
    "useExecuteAgent",
    ()=>useExecuteAgent,
    "useRetryJob",
    ()=>useRetryJob,
    "useSearchAgents",
    ()=>useSearchAgents
]);
/**
 * Agents React Query Hooks
 * 
 * Data fetching hooks for AI agents and async jobs.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/agents.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature(), _s5 = __turbopack_context__.k.signature(), _s6 = __turbopack_context__.k.signature(), _s7 = __turbopack_context__.k.signature(), _s8 = __turbopack_context__.k.signature(), _s9 = __turbopack_context__.k.signature();
;
;
const agentKeys = {
    all: [
        'agents'
    ],
    lists: ()=>[
            ...agentKeys.all,
            'list'
        ],
    list: (filters)=>[
            ...agentKeys.lists(),
            filters
        ],
    details: ()=>[
            ...agentKeys.all,
            'detail'
        ],
    detail: (id)=>[
            ...agentKeys.details(),
            id
        ],
    catalog: ()=>[
            ...agentKeys.all,
            'catalog'
        ],
    industries: ()=>[
            ...agentKeys.all,
            'industries'
        ],
    jobs: ()=>[
            ...agentKeys.all,
            'jobs'
        ],
    job: (id)=>[
            ...agentKeys.jobs(),
            id
        ]
};
function useAgents(industry, page = 1, pageSize = 50) {
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.list({
            industry
        }),
        queryFn: {
            "useAgents.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].list(industry, page, pageSize)
        }["useAgents.useQuery"]
    });
}
_s(useAgents, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAgent(agentId) {
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.detail(agentId),
        queryFn: {
            "useAgent.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].get(agentId)
        }["useAgent.useQuery"],
        enabled: !!agentId
    });
}
_s1(useAgent, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAgentCatalog() {
    _s2();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.catalog(),
        queryFn: {
            "useAgentCatalog.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].list(undefined, 1, 100)
        }["useAgentCatalog.useQuery"],
        staleTime: 10 * 60 * 1000
    });
}
_s2(useAgentCatalog, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAgentIndustries() {
    _s3();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.industries(),
        queryFn: {
            "useAgentIndustries.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].listIndustries()
        }["useAgentIndustries.useQuery"],
        staleTime: 10 * 60 * 1000
    });
}
_s3(useAgentIndustries, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAgentsByIndustry(industry) {
    _s4();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.list({
            industry
        }),
        queryFn: {
            "useAgentsByIndustry.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].getByIndustry(industry)
        }["useAgentsByIndustry.useQuery"],
        enabled: !!industry
    });
}
_s4(useAgentsByIndustry, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAsyncJob(jobId) {
    _s5();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.job(jobId),
        queryFn: {
            "useAsyncJob.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].getExecution(jobId)
        }["useAsyncJob.useQuery"],
        enabled: !!jobId,
        refetchInterval: {
            "useAsyncJob.useQuery": (query)=>{
                // Poll while job is running
                const status = query.state.data?.status;
                if (status === 'pending' || status === 'running') {
                    return 2000; // Poll every 2 seconds
                }
                return false; // Stop polling when complete
            }
        }["useAsyncJob.useQuery"]
    });
}
_s5(useAsyncJob, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useExecuteAgent() {
    _s6();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useExecuteAgent.useMutation": ({ agentId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].execute(agentId, request)
        }["useExecuteAgent.useMutation"],
        onSuccess: {
            "useExecuteAgent.useMutation": ()=>{
                // Invalidate job queries to pick up new execution
                queryClient.invalidateQueries({
                    queryKey: agentKeys.jobs()
                });
            }
        }["useExecuteAgent.useMutation"]
    });
}
_s6(useExecuteAgent, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useCancelJob() {
    _s7();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCancelJob.useMutation": (jobId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].cancelExecution(jobId)
        }["useCancelJob.useMutation"],
        onSuccess: {
            "useCancelJob.useMutation": (_, jobId)=>{
                queryClient.invalidateQueries({
                    queryKey: agentKeys.job(jobId)
                });
            }
        }["useCancelJob.useMutation"]
    });
}
_s7(useCancelJob, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useRetryJob() {
    _s8();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useRetryJob.useMutation": (jobId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].retryExecution(jobId)
        }["useRetryJob.useMutation"],
        onSuccess: {
            "useRetryJob.useMutation": (_, jobId)=>{
                queryClient.invalidateQueries({
                    queryKey: agentKeys.job(jobId)
                });
            }
        }["useRetryJob.useMutation"]
    });
}
_s8(useRetryJob, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useSearchAgents(query, industry) {
    _s9();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: [
            ...agentKeys.all,
            'search',
            query,
            industry
        ],
        queryFn: {
            "useSearchAgents.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentsApi"].search(query, industry)
        }["useSearchAgents.useQuery"],
        enabled: query.length >= 2
    });
}
_s9(useSearchAgents, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/useAgentsData.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useAgentsData",
    ()=>useAgentsData
]);
/**
 * useAgentsData Hook
 *
 * Bridges React Query (server state) with Zustand UI store (client state)
 * for agent components.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useAgents.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/agents/agentsUIStore.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
;
;
;
;
function useAgentsData() {
    _s();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    // ---------------------------------------------------------------------------
    // SERVER STATE (React Query)
    // ---------------------------------------------------------------------------
    const { data: agentsData, isLoading: isLoadingAgents, error: agentsError, refetch: refetchAgents } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgents"])();
    const { data: catalogData, isLoading: isLoadingCatalog } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgentCatalog"])();
    const { data: industriesData } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgentIndustries"])();
    // ---------------------------------------------------------------------------
    // CLIENT STATE (Zustand UI Store)
    // ---------------------------------------------------------------------------
    const { currentView, setCurrentView, industryFilter, setIndustryFilter, searchQuery, setSearchQuery, agentFilter, setAgentFilter, selectedAgentId, selectAgent, expandedAgentIds, toggleAgentExpanded, showAgentDetail, detailAgentId, openAgentDetail, closeAgentDetail, showExecuteModal, executingAgentId, executeInput, openExecuteModal, closeExecuteModal, setExecuteInput, updateExecuteInput, clearExecuteInput, activeJobs, addJob, updateJobProgress, updateJobStatus, removeJob, clearCompletedJobs, showJobsPanel, toggleJobsPanel, setShowJobsPanel, catalogFilters, setCatalogFilters, clearCatalogFilters, showCancelJobModal, cancellingJobId, openCancelJobModal, closeCancelJobModal, isExecuting, setIsExecuting, isCancelling, setIsCancelling } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgentsUIStore"])();
    // ---------------------------------------------------------------------------
    // MUTATIONS
    // ---------------------------------------------------------------------------
    const executeMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useExecuteAgent"])();
    const cancelMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCancelJob"])();
    // Fetch single agent details when detail panel is open
    const { data: detailAgent } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgent"])(detailAgentId || '');
    // ---------------------------------------------------------------------------
    // COMPUTED DATA
    // ---------------------------------------------------------------------------
    const agents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useAgentsData.useMemo[agents]": ()=>{
            const items = agentsData?.items || catalogData?.items || [];
            return items.map({
                "useAgentsData.useMemo[agents]": (agent)=>({
                        id: agent.id,
                        name: agent.name,
                        description: agent.description,
                        industry: agent.industry,
                        capabilities: agent.capabilities || [],
                        status: agent.status || 'available',
                        avatar: agent.avatar_url,
                        gradient: undefined,
                        isFavorite: false
                    })
            }["useAgentsData.useMemo[agents]"]);
        }
    }["useAgentsData.useMemo[agents]"], [
        agentsData,
        catalogData
    ]);
    const industries = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useAgentsData.useMemo[industries]": ()=>{
            return industriesData?.items || [];
        }
    }["useAgentsData.useMemo[industries]"], [
        industriesData
    ]);
    // Filter agents
    const filteredAgents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useAgentsData.useMemo[filteredAgents]": ()=>{
            let filtered = [
                ...agents
            ];
            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                filtered = filtered.filter({
                    "useAgentsData.useMemo[filteredAgents]": (agent)=>agent.name.toLowerCase().includes(query) || agent.description?.toLowerCase().includes(query) || agent.capabilities.some({
                            "useAgentsData.useMemo[filteredAgents]": (c)=>c.toLowerCase().includes(query)
                        }["useAgentsData.useMemo[filteredAgents]"])
                }["useAgentsData.useMemo[filteredAgents]"]);
            }
            // Industry filter
            if (industryFilter) {
                filtered = filtered.filter({
                    "useAgentsData.useMemo[filteredAgents]": (agent)=>agent.industry === industryFilter
                }["useAgentsData.useMemo[filteredAgents]"]);
            }
            // Status filter
            if (agentFilter !== 'all') {
                filtered = filtered.filter({
                    "useAgentsData.useMemo[filteredAgents]": (agent)=>{
                        switch(agentFilter){
                            case 'available':
                                return agent.status === 'available';
                            case 'running':
                                return agent.status === 'busy';
                            case 'completed':
                            case 'failed':
                                return false; // These are job states, not agent states
                            default:
                                return true;
                        }
                    }
                }["useAgentsData.useMemo[filteredAgents]"]);
            }
            // Catalog filters
            if (catalogFilters.industry.length > 0) {
                filtered = filtered.filter({
                    "useAgentsData.useMemo[filteredAgents]": (agent)=>catalogFilters.industry.includes(agent.industry)
                }["useAgentsData.useMemo[filteredAgents]"]);
            }
            if (catalogFilters.capability.length > 0) {
                filtered = filtered.filter({
                    "useAgentsData.useMemo[filteredAgents]": (agent)=>agent.capabilities.some({
                            "useAgentsData.useMemo[filteredAgents]": (c)=>catalogFilters.capability.includes(c)
                        }["useAgentsData.useMemo[filteredAgents]"])
                }["useAgentsData.useMemo[filteredAgents]"]);
            }
            if (catalogFilters.status.length > 0) {
                filtered = filtered.filter({
                    "useAgentsData.useMemo[filteredAgents]": (agent)=>catalogFilters.status.includes(agent.status)
                }["useAgentsData.useMemo[filteredAgents]"]);
            }
            return filtered;
        }
    }["useAgentsData.useMemo[filteredAgents]"], [
        agents,
        searchQuery,
        industryFilter,
        agentFilter,
        catalogFilters
    ]);
    // Agents by industry
    const agentsByIndustry = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useAgentsData.useMemo[agentsByIndustry]": ()=>{
            const grouped = {};
            for (const agent of agents){
                if (!grouped[agent.industry]) {
                    grouped[agent.industry] = [];
                }
                grouped[agent.industry].push(agent);
            }
            return grouped;
        }
    }["useAgentsData.useMemo[agentsByIndustry]"], [
        agents
    ]);
    // Selected agent
    const selectedAgent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useAgentsData.useMemo[selectedAgent]": ()=>{
            return agents.find({
                "useAgentsData.useMemo[selectedAgent]": (a)=>a.id === selectedAgentId
            }["useAgentsData.useMemo[selectedAgent]"]) || null;
        }
    }["useAgentsData.useMemo[selectedAgent]"], [
        agents,
        selectedAgentId
    ]);
    // Active jobs list
    const activeJobsList = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useAgentsData.useMemo[activeJobsList]": ()=>{
            return Array.from(activeJobs.values());
        }
    }["useAgentsData.useMemo[activeJobsList]"], [
        activeJobs
    ]);
    // Running jobs count
    const runningJobsCount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useAgentsData.useMemo[runningJobsCount]": ()=>{
            return activeJobsList.filter({
                "useAgentsData.useMemo[runningJobsCount]": (j)=>j.status === 'running' || j.status === 'queued'
            }["useAgentsData.useMemo[runningJobsCount]"]).length;
        }
    }["useAgentsData.useMemo[runningJobsCount]"], [
        activeJobsList
    ]);
    // ---------------------------------------------------------------------------
    // ACTIONS
    // ---------------------------------------------------------------------------
    const executeAgent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAgentsData.useCallback[executeAgent]": async (agentId, input)=>{
            setIsExecuting(true);
            // Create job tracking entry
            const jobId = `job_${Date.now()}`;
            addJob({
                job_id: jobId,
                agent_id: agentId,
                status: 'queued',
                progress: 0
            });
            try {
                const prompt = typeof input === 'string' ? input : executeInput.prompt || '';
                const result = await executeMutation.mutateAsync({
                    agentId,
                    request: {
                        prompt
                    }
                });
                // Update with real execution ID from server
                if (result.execution_id) {
                    removeJob(jobId);
                    addJob({
                        job_id: result.execution_id,
                        agent_id: agentId,
                        status: 'running',
                        progress: 0,
                        started_at: new Date().toISOString()
                    });
                }
                closeExecuteModal();
                clearExecuteInput();
                return result;
            } catch (error) {
                updateJobStatus(jobId, 'failed');
                throw error;
            } finally{
                setIsExecuting(false);
            }
        }
    }["useAgentsData.useCallback[executeAgent]"], [
        executeMutation,
        executeInput,
        setIsExecuting,
        addJob,
        removeJob,
        updateJobStatus,
        closeExecuteModal,
        clearExecuteInput
    ]);
    const cancelJob = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAgentsData.useCallback[cancelJob]": async (jobId)=>{
            setIsCancelling(true);
            try {
                await cancelMutation.mutateAsync(jobId);
                updateJobStatus(jobId, 'cancelled');
                closeCancelJobModal();
            } finally{
                setIsCancelling(false);
            }
        }
    }["useAgentsData.useCallback[cancelJob]"], [
        cancelMutation,
        setIsCancelling,
        updateJobStatus,
        closeCancelJobModal
    ]);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAgentsData.useCallback[refresh]": ()=>{
            refetchAgents();
            queryClient.invalidateQueries({
                queryKey: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["agentKeys"].all
            });
        }
    }["useAgentsData.useCallback[refresh]"], [
        refetchAgents,
        queryClient
    ]);
    // ---------------------------------------------------------------------------
    // RETURN
    // ---------------------------------------------------------------------------
    return {
        // Server State
        agents,
        filteredAgents,
        agentsByIndustry,
        industries,
        selectedAgent,
        detailAgent,
        isLoading: isLoadingAgents || isLoadingCatalog,
        isLoadingAgents,
        isLoadingCatalog,
        error: agentsError,
        // Client State
        currentView,
        industryFilter,
        searchQuery,
        agentFilter,
        selectedAgentId,
        expandedAgentIds,
        showAgentDetail,
        detailAgentId,
        showExecuteModal,
        executingAgentId,
        executeInput,
        activeJobs: activeJobsList,
        runningJobsCount,
        showJobsPanel,
        catalogFilters,
        showCancelJobModal,
        cancellingJobId,
        isExecuting,
        isCancelling,
        // View Actions
        setCurrentView,
        setIndustryFilter,
        setSearchQuery,
        setAgentFilter,
        // Selection Actions
        selectAgent,
        toggleAgentExpanded,
        openAgentDetail,
        closeAgentDetail,
        // Execution Actions
        openExecuteModal,
        closeExecuteModal,
        setExecuteInput,
        updateExecuteInput,
        clearExecuteInput,
        executeAgent,
        // Job Actions
        addJob,
        updateJobProgress,
        updateJobStatus,
        removeJob,
        clearCompletedJobs,
        toggleJobsPanel,
        setShowJobsPanel,
        openCancelJobModal,
        closeCancelJobModal,
        cancelJob,
        // Filter Actions
        setCatalogFilters,
        clearCatalogFilters,
        // Refresh
        refresh
    };
}
_s(useAgentsData, "no06lo3U1vVu4z7v4CxLabZJB9w=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgents"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgentCatalog"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgentIndustries"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgentsUIStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useExecuteAgent"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCancelJob"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAgent"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/useVault.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useCreateFolder",
    ()=>useCreateFolder,
    "useDeleteFile",
    ()=>useDeleteFile,
    "useDeleteFolder",
    ()=>useDeleteFolder,
    "useDeleteReview",
    ()=>useDeleteReview,
    "useFileProcessingStatus",
    ()=>useFileProcessingStatus,
    "useFolderContents",
    ()=>useFolderContents,
    "useMoveFile",
    ()=>useMoveFile,
    "useRenameFolder",
    ()=>useRenameFolder,
    "useStartReview",
    ()=>useStartReview,
    "useUploadFile",
    ()=>useUploadFile,
    "useUploadFiles",
    ()=>useUploadFiles,
    "useVaultFile",
    ()=>useVaultFile,
    "useVaultFiles",
    ()=>useVaultFiles,
    "useVaultFolder",
    ()=>useVaultFolder,
    "useVaultFolders",
    ()=>useVaultFolders,
    "useVaultReview",
    ()=>useVaultReview,
    "useVaultReviews",
    ()=>useVaultReviews,
    "useVaultSearch",
    ()=>useVaultSearch,
    "vaultKeys",
    ()=>vaultKeys
]);
/**
 * Vault React Query Hooks
 * 
 * Data fetching hooks for file storage, folders, and reviews.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/vault.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature(), _s5 = __turbopack_context__.k.signature(), _s6 = __turbopack_context__.k.signature(), _s7 = __turbopack_context__.k.signature(), _s8 = __turbopack_context__.k.signature(), _s9 = __turbopack_context__.k.signature(), _s10 = __turbopack_context__.k.signature(), _s11 = __turbopack_context__.k.signature(), _s12 = __turbopack_context__.k.signature(), _s13 = __turbopack_context__.k.signature(), _s14 = __turbopack_context__.k.signature(), _s15 = __turbopack_context__.k.signature(), _s16 = __turbopack_context__.k.signature(), _s17 = __turbopack_context__.k.signature();
;
;
const vaultKeys = {
    all: [
        'vault'
    ],
    files: ()=>[
            ...vaultKeys.all,
            'files'
        ],
    fileList: (folderId)=>[
            ...vaultKeys.files(),
            'list',
            folderId
        ],
    file: (id)=>[
            ...vaultKeys.files(),
            'detail',
            id
        ],
    fileStatus: (id)=>[
            ...vaultKeys.files(),
            'status',
            id
        ],
    folders: ()=>[
            ...vaultKeys.all,
            'folders'
        ],
    folderList: (parentId)=>[
            ...vaultKeys.folders(),
            'list',
            parentId
        ],
    folder: (id)=>[
            ...vaultKeys.folders(),
            'detail',
            id
        ],
    folderContents: (id)=>[
            ...vaultKeys.folders(),
            'contents',
            id
        ],
    reviews: ()=>[
            ...vaultKeys.all,
            'reviews'
        ],
    reviewList: ()=>[
            ...vaultKeys.reviews(),
            'list'
        ],
    review: (id)=>[
            ...vaultKeys.reviews(),
            'detail',
            id
        ],
    search: (query)=>[
            ...vaultKeys.all,
            'search',
            query
        ]
};
function useVaultFiles(folderId, page = 1, pageSize = 20) {
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.fileList(folderId),
        queryFn: {
            "useVaultFiles.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].listFiles(folderId, page, pageSize)
        }["useVaultFiles.useQuery"]
    });
}
_s(useVaultFiles, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useVaultFile(fileId) {
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.file(fileId),
        queryFn: {
            "useVaultFile.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].getFile(fileId)
        }["useVaultFile.useQuery"],
        enabled: !!fileId
    });
}
_s1(useVaultFile, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useFileProcessingStatus(fileId) {
    _s2();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.fileStatus(fileId),
        queryFn: {
            "useFileProcessingStatus.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].getFile(fileId)
        }["useFileProcessingStatus.useQuery"],
        enabled: !!fileId,
        refetchInterval: {
            "useFileProcessingStatus.useQuery": (query)=>{
                // Poll while processing
                const status = query.state.data?.processing_status;
                if (status === 'pending' || status === 'processing') {
                    return 3000; // Poll every 3 seconds
                }
                return false;
            }
        }["useFileProcessingStatus.useQuery"]
    });
}
_s2(useFileProcessingStatus, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useVaultFolders(parentId) {
    _s3();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.folderList(parentId),
        queryFn: {
            "useVaultFolders.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].listFolders(parentId)
        }["useVaultFolders.useQuery"]
    });
}
_s3(useVaultFolders, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useVaultFolder(folderId) {
    _s4();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.folder(folderId),
        queryFn: {
            "useVaultFolder.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].getFolder(folderId)
        }["useVaultFolder.useQuery"],
        enabled: !!folderId
    });
}
_s4(useVaultFolder, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useFolderContents(folderId) {
    _s5();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.folderContents(folderId),
        queryFn: {
            "useFolderContents.useQuery": async ()=>{
                const [files, folders] = await Promise.all([
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].listFiles(folderId),
                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].listFolders(folderId)
                ]);
                return {
                    files: files.items,
                    folders: folders.folders
                };
            }
        }["useFolderContents.useQuery"],
        enabled: !!folderId
    });
}
_s5(useFolderContents, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useVaultReviews(page = 1, pageSize = 20) {
    _s6();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.reviewList(),
        queryFn: {
            "useVaultReviews.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].listReviews(page, pageSize)
        }["useVaultReviews.useQuery"]
    });
}
_s6(useVaultReviews, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useVaultReview(reviewId) {
    _s7();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.review(reviewId),
        queryFn: {
            "useVaultReview.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].getReview(reviewId)
        }["useVaultReview.useQuery"],
        enabled: !!reviewId,
        refetchInterval: {
            "useVaultReview.useQuery": (query)=>{
                const status = query.state.data?.status;
                if (status === 'pending' || status === 'processing') {
                    return 2000;
                }
                return false;
            }
        }["useVaultReview.useQuery"]
    });
}
_s7(useVaultReview, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useUploadFile() {
    _s8();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUploadFile.useMutation": ({ file, folderId, onProgress })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].uploadFile(file, folderId, undefined, onProgress)
        }["useUploadFile.useMutation"],
        onSuccess: {
            "useUploadFile.useMutation": (_, { folderId })=>{
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.fileList(folderId)
                });
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.folderContents(folderId || '')
                });
            }
        }["useUploadFile.useMutation"]
    });
}
_s8(useUploadFile, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useUploadFiles() {
    _s9();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUploadFiles.useMutation": ({ files, folderId, onProgress })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].uploadFiles(files, folderId, onProgress)
        }["useUploadFiles.useMutation"],
        onSuccess: {
            "useUploadFiles.useMutation": (_, { folderId })=>{
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.fileList(folderId)
                });
            }
        }["useUploadFiles.useMutation"]
    });
}
_s9(useUploadFiles, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDeleteFile() {
    _s10();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDeleteFile.useMutation": (fileId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].deleteFile(fileId)
        }["useDeleteFile.useMutation"],
        onSuccess: {
            "useDeleteFile.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.files()
                });
            }
        }["useDeleteFile.useMutation"]
    });
}
_s10(useDeleteFile, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useMoveFile() {
    _s11();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useMoveFile.useMutation": ({ fileId, folderId })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].moveFile(fileId, folderId)
        }["useMoveFile.useMutation"],
        onSuccess: {
            "useMoveFile.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.files()
                });
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.folders()
                });
            }
        }["useMoveFile.useMutation"]
    });
}
_s11(useMoveFile, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useCreateFolder() {
    _s12();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCreateFolder.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].createFolder(request)
        }["useCreateFolder.useMutation"],
        onSuccess: {
            "useCreateFolder.useMutation": (_, request)=>{
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.folderList(request.parent_id)
                });
            }
        }["useCreateFolder.useMutation"]
    });
}
_s12(useCreateFolder, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useRenameFolder() {
    _s13();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useRenameFolder.useMutation": ({ folderId, name })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].renameFolder(folderId, name)
        }["useRenameFolder.useMutation"],
        onSuccess: {
            "useRenameFolder.useMutation": (_, { folderId })=>{
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.folder(folderId)
                });
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.folders()
                });
            }
        }["useRenameFolder.useMutation"]
    });
}
_s13(useRenameFolder, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDeleteFolder() {
    _s14();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDeleteFolder.useMutation": (folderId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].deleteFolder(folderId)
        }["useDeleteFolder.useMutation"],
        onSuccess: {
            "useDeleteFolder.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.folders()
                });
            }
        }["useDeleteFolder.useMutation"]
    });
}
_s14(useDeleteFolder, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useStartReview() {
    _s15();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useStartReview.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].startReview(request)
        }["useStartReview.useMutation"],
        onSuccess: {
            "useStartReview.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.reviews()
                });
            }
        }["useStartReview.useMutation"]
    });
}
_s15(useStartReview, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDeleteReview() {
    _s16();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDeleteReview.useMutation": (reviewId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].deleteReview(reviewId)
        }["useDeleteReview.useMutation"],
        onSuccess: {
            "useDeleteReview.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: vaultKeys.reviews()
                });
            }
        }["useDeleteReview.useMutation"]
    });
}
_s16(useDeleteReview, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useVaultSearch(query, options) {
    _s17();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.search(query),
        queryFn: {
            "useVaultSearch.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultApi"].search({
                    query,
                    ...options
                })
        }["useVaultSearch.useQuery"],
        enabled: query.length >= 2
    });
}
_s17(useVaultSearch, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/useVaultData.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useVaultData",
    ()=>useVaultData
]);
/**
 * useVaultData Hook
 *
 * Bridges React Query (server state) with Zustand UI store (client state)
 * for the Vault component. This is the recommended pattern for new components.
 *
 * Usage:
 * ```tsx
 * const { folders, files, isLoading, ... } = useVaultData();
 * ```
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useVault.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/vault/vaultUIStore.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
;
;
;
;
// =============================================================================
// ADAPTERS
// =============================================================================
const adaptFolder = (folder)=>({
        ...folder,
        id: folder.folder_id,
        itemCount: folder.file_count + (folder.subfolder_count || 0),
        createdAt: folder.created_at
    });
const adaptFile = (file)=>({
        id: file.id,
        name: file.name,
        mimeType: file.mime_type,
        size: file.size,
        folderId: file.folder_id,
        url: file.url,
        createdAt: file.created_at,
        updatedAt: file.updated_at
    });
function useVaultData(folderId) {
    _s();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    // ---------------------------------------------------------------------------
    // SERVER STATE (React Query)
    // ---------------------------------------------------------------------------
    // Fetch folders
    const { data: foldersData, isLoading: isFoldersLoading, error: foldersError, refetch: refetchFolders } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVaultFolders"])();
    // Fetch files for current folder
    const { data: filesData, isLoading: isFilesLoading, error: filesError, refetch: refetchFiles } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVaultFiles"])(folderId);
    // ---------------------------------------------------------------------------
    // CLIENT STATE (Zustand UI Store)
    // ---------------------------------------------------------------------------
    const { currentFolderId, setCurrentFolder, selectedFileIds, selectedFolderIds, selectFile, deselectFile, toggleFileSelection, clearSelection, selectAll, isDragging, setDragging, dragTarget, setDragTarget, uploads, addUpload, updateUploadProgress, setUploadStatus, removeUpload, viewMode, setViewMode, sortBy, setSortBy, sortOrder, setSortOrder, searchQuery, setSearchQuery, showNewFolderModal, openNewFolderModal, closeNewFolderModal, showRenameModal, renamingItemId, openRenameModal, closeRenameModal, showDeleteConfirm, deletingItemIds, openDeleteConfirm, closeDeleteConfirm, breadcrumb, setBreadcrumb } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVaultUIStore"])();
    // ---------------------------------------------------------------------------
    // MUTATIONS
    // ---------------------------------------------------------------------------
    const createFolderMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCreateFolder"])();
    const renameFolderMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRenameFolder"])();
    const deleteFolderMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDeleteFolder"])();
    const uploadFileMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUploadFile"])();
    const deleteFileMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDeleteFile"])();
    const moveFileMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMoveFile"])();
    // ---------------------------------------------------------------------------
    // ADAPTED DATA
    // ---------------------------------------------------------------------------
    const folders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useVaultData.useMemo[folders]": ()=>{
            return (foldersData?.folders || []).map(adaptFolder);
        }
    }["useVaultData.useMemo[folders]"], [
        foldersData
    ]);
    const files = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useVaultData.useMemo[files]": ()=>{
            return (filesData?.items || []).map(adaptFile);
        }
    }["useVaultData.useMemo[files]"], [
        filesData
    ]);
    const rootFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useVaultData.useMemo[rootFolders]": ()=>{
            return folders.filter({
                "useVaultData.useMemo[rootFolders]": (f)=>!f.parent_id
            }["useVaultData.useMemo[rootFolders]"]);
        }
    }["useVaultData.useMemo[rootFolders]"], [
        folders
    ]);
    // Filter folders by search query
    const filteredFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useVaultData.useMemo[filteredFolders]": ()=>{
            if (!searchQuery) return rootFolders;
            const query = searchQuery.toLowerCase();
            return rootFolders.filter({
                "useVaultData.useMemo[filteredFolders]": (f)=>f.name.toLowerCase().includes(query)
            }["useVaultData.useMemo[filteredFolders]"]);
        }
    }["useVaultData.useMemo[filteredFolders]"], [
        rootFolders,
        searchQuery
    ]);
    // Sort files
    const sortedFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useVaultData.useMemo[sortedFiles]": ()=>{
            const sorted = [
                ...files
            ];
            sorted.sort({
                "useVaultData.useMemo[sortedFiles]": (a, b)=>{
                    let comparison = 0;
                    switch(sortBy){
                        case 'name':
                            comparison = a.name.localeCompare(b.name);
                            break;
                        case 'date':
                            comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                            break;
                        case 'size':
                            comparison = a.size - b.size;
                            break;
                        case 'type':
                            comparison = a.mimeType.localeCompare(b.mimeType);
                            break;
                    }
                    return sortOrder === 'asc' ? comparison : -comparison;
                }
            }["useVaultData.useMemo[sortedFiles]"]);
            return sorted;
        }
    }["useVaultData.useMemo[sortedFiles]"], [
        files,
        sortBy,
        sortOrder
    ]);
    // ---------------------------------------------------------------------------
    // ACTIONS
    // ---------------------------------------------------------------------------
    const navigateToFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[navigateToFolder]": (folder)=>{
            if (folder) {
                setCurrentFolder(folder.id);
                setBreadcrumb([
                    ...breadcrumb,
                    {
                        id: folder.id,
                        name: folder.name
                    }
                ]);
            } else {
                setCurrentFolder(null);
                setBreadcrumb([]);
            }
            clearSelection();
        }
    }["useVaultData.useCallback[navigateToFolder]"], [
        setCurrentFolder,
        setBreadcrumb,
        breadcrumb,
        clearSelection
    ]);
    const navigateUp = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[navigateUp]": ()=>{
            if (breadcrumb.length > 1) {
                const newBreadcrumb = breadcrumb.slice(0, -1);
                const parentId = newBreadcrumb[newBreadcrumb.length - 1]?.id || null;
                setCurrentFolder(parentId);
                setBreadcrumb(newBreadcrumb);
            } else {
                setCurrentFolder(null);
                setBreadcrumb([]);
            }
            clearSelection();
        }
    }["useVaultData.useCallback[navigateUp]"], [
        breadcrumb,
        setCurrentFolder,
        setBreadcrumb,
        clearSelection
    ]);
    const createFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[createFolder]": async (name, parentId)=>{
            await createFolderMutation.mutateAsync({
                name,
                parent_id: parentId
            });
            closeNewFolderModal();
        }
    }["useVaultData.useCallback[createFolder]"], [
        createFolderMutation,
        closeNewFolderModal
    ]);
    const renameFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[renameFolder]": async (folderId, newName)=>{
            await renameFolderMutation.mutateAsync({
                folderId,
                name: newName
            });
            closeRenameModal();
        }
    }["useVaultData.useCallback[renameFolder]"], [
        renameFolderMutation,
        closeRenameModal
    ]);
    const deleteFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[deleteFolder]": async (folderId)=>{
            await deleteFolderMutation.mutateAsync(folderId);
            closeDeleteConfirm();
        }
    }["useVaultData.useCallback[deleteFolder]"], [
        deleteFolderMutation,
        closeDeleteConfirm
    ]);
    const uploadFile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[uploadFile]": async (file, targetFolderId)=>{
            const tempId = `upload_${Date.now()}_${file.name}`;
            // Add to UI tracking
            addUpload({
                file_id: tempId,
                file_name: file.name,
                progress: 0,
                status: 'uploading'
            });
            try {
                await uploadFileMutation.mutateAsync({
                    file,
                    folderId: targetFolderId || currentFolderId || undefined,
                    onProgress: {
                        "useVaultData.useCallback[uploadFile]": (progress)=>{
                            updateUploadProgress(tempId, progress);
                        }
                    }["useVaultData.useCallback[uploadFile]"]
                });
                setUploadStatus(tempId, 'completed');
                // Remove after delay
                setTimeout({
                    "useVaultData.useCallback[uploadFile]": ()=>removeUpload(tempId)
                }["useVaultData.useCallback[uploadFile]"], 2000);
            } catch (error) {
                setUploadStatus(tempId, 'error', error.message);
            }
        }
    }["useVaultData.useCallback[uploadFile]"], [
        addUpload,
        uploadFileMutation,
        currentFolderId,
        updateUploadProgress,
        setUploadStatus,
        removeUpload
    ]);
    const uploadFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[uploadFiles]": async (files, targetFolderId)=>{
            for (const file of files){
                await uploadFile(file, targetFolderId);
            }
        }
    }["useVaultData.useCallback[uploadFiles]"], [
        uploadFile
    ]);
    const deleteFile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[deleteFile]": async (fileId)=>{
            await deleteFileMutation.mutateAsync(fileId);
            deselectFile(fileId);
        }
    }["useVaultData.useCallback[deleteFile]"], [
        deleteFileMutation,
        deselectFile
    ]);
    const deleteSelectedFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[deleteSelectedFiles]": async ()=>{
            const fileIds = Array.from(selectedFileIds);
            for (const fileId of fileIds){
                await deleteFileMutation.mutateAsync(fileId);
            }
            clearSelection();
            closeDeleteConfirm();
        }
    }["useVaultData.useCallback[deleteSelectedFiles]"], [
        selectedFileIds,
        deleteFileMutation,
        clearSelection,
        closeDeleteConfirm
    ]);
    const moveFile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[moveFile]": async (fileId, targetFolderId)=>{
            await moveFileMutation.mutateAsync({
                fileId,
                folderId: targetFolderId
            });
        }
    }["useVaultData.useCallback[moveFile]"], [
        moveFileMutation
    ]);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[refresh]": ()=>{
            refetchFolders();
            refetchFiles();
        }
    }["useVaultData.useCallback[refresh]"], [
        refetchFolders,
        refetchFiles
    ]);
    const invalidateVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useVaultData.useCallback[invalidateVault]": ()=>{
            queryClient.invalidateQueries({
                queryKey: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["vaultKeys"].all
            });
        }
    }["useVaultData.useCallback[invalidateVault]"], [
        queryClient
    ]);
    // ---------------------------------------------------------------------------
    // RETURN
    // ---------------------------------------------------------------------------
    return {
        // Server State (from React Query)
        folders,
        rootFolders,
        filteredFolders,
        files,
        sortedFiles,
        isLoading: isFoldersLoading || isFilesLoading,
        isLoadingFolders: isFoldersLoading,
        isLoadingFiles: isFilesLoading,
        error: foldersError || filesError,
        // Client State (from Zustand)
        currentFolderId,
        selectedFileIds,
        selectedFolderIds,
        isDragging,
        dragTarget,
        uploads,
        viewMode,
        sortBy,
        sortOrder,
        searchQuery,
        showNewFolderModal,
        showRenameModal,
        renamingItemId,
        showDeleteConfirm,
        deletingItemIds,
        breadcrumb,
        // Navigation Actions
        navigateToFolder,
        navigateUp,
        setCurrentFolder,
        // Selection Actions
        selectFile,
        deselectFile,
        toggleFileSelection,
        clearSelection,
        selectAll: (fileIds)=>selectAll(fileIds),
        // Drag & Drop Actions
        setDragging,
        setDragTarget,
        // Upload Actions
        uploadFile,
        uploadFiles,
        addUpload,
        updateUploadProgress,
        setUploadStatus,
        removeUpload,
        // View Actions
        setViewMode,
        setSortBy,
        setSortOrder,
        setSearchQuery,
        // Modal Actions
        openNewFolderModal,
        closeNewFolderModal,
        openRenameModal,
        closeRenameModal,
        openDeleteConfirm,
        closeDeleteConfirm,
        // CRUD Actions
        createFolder,
        renameFolder,
        deleteFolder,
        deleteFile,
        deleteSelectedFiles,
        moveFile,
        // Refresh
        refresh,
        invalidateVault,
        // Mutation states
        isCreating: createFolderMutation.isPending,
        isRenaming: renameFolderMutation.isPending,
        isDeleting: deleteFolderMutation.isPending,
        isUploading: uploadFileMutation.isPending,
        isMoving: moveFileMutation.isPending
    };
}
_s(useVaultData, "E/Ln0mvcaw/tqo2in5QxaDwURms=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVaultFolders"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVaultFiles"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVaultUIStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCreateFolder"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRenameFolder"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDeleteFolder"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUploadFile"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDeleteFile"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMoveFile"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/useBilling.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "billingKeys",
    ()=>billingKeys,
    "useAddPaymentMethod",
    ()=>useAddPaymentMethod,
    "useCancelSubscription",
    ()=>useCancelSubscription,
    "useConfirmPaymentMethod",
    ()=>useConfirmPaymentMethod,
    "useCreateSubscription",
    ()=>useCreateSubscription,
    "useDownloadInvoice",
    ()=>useDownloadInvoice,
    "useGetPortalUrl",
    ()=>useGetPortalUrl,
    "useInvoicePreview",
    ()=>useInvoicePreview,
    "useInvoices",
    ()=>useInvoices,
    "usePaymentMethods",
    ()=>usePaymentMethods,
    "usePricing",
    ()=>usePricing,
    "useRemovePaymentMethod",
    ()=>useRemovePaymentMethod,
    "useSetDefaultPaymentMethod",
    ()=>useSetDefaultPaymentMethod,
    "useSubscription",
    ()=>useSubscription,
    "useUpgradeSubscription",
    ()=>useUpgradeSubscription,
    "useUsage",
    ()=>useUsage,
    "useUsageHistory",
    ()=>useUsageHistory
]);
/**
 * Billing React Query Hooks
 * 
 * Data fetching hooks for subscriptions, usage, and payments.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/billing.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature(), _s5 = __turbopack_context__.k.signature(), _s6 = __turbopack_context__.k.signature(), _s7 = __turbopack_context__.k.signature(), _s8 = __turbopack_context__.k.signature(), _s9 = __turbopack_context__.k.signature(), _s10 = __turbopack_context__.k.signature(), _s11 = __turbopack_context__.k.signature(), _s12 = __turbopack_context__.k.signature(), _s13 = __turbopack_context__.k.signature(), _s14 = __turbopack_context__.k.signature(), _s15 = __turbopack_context__.k.signature();
;
;
const billingKeys = {
    all: [
        'billing'
    ],
    subscription: ()=>[
            ...billingKeys.all,
            'subscription'
        ],
    usage: ()=>[
            ...billingKeys.all,
            'usage'
        ],
    usageHistory: (months)=>[
            ...billingKeys.all,
            'usage-history',
            months
        ],
    pricing: ()=>[
            ...billingKeys.all,
            'pricing'
        ],
    invoices: ()=>[
            ...billingKeys.all,
            'invoices'
        ],
    invoicePreview: ()=>[
            ...billingKeys.all,
            'invoice-preview'
        ],
    paymentMethods: ()=>[
            ...billingKeys.all,
            'payment-methods'
        ],
    portal: ()=>[
            ...billingKeys.all,
            'portal'
        ]
};
function useSubscription() {
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.subscription(),
        queryFn: {
            "useSubscription.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].getSubscription()
        }["useSubscription.useQuery"],
        staleTime: 5 * 60 * 1000
    });
}
_s(useSubscription, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useUsage() {
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.usage(),
        queryFn: {
            "useUsage.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].getUsage()
        }["useUsage.useQuery"],
        staleTime: 60 * 1000
    });
}
_s1(useUsage, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useUsageHistory(months = 6) {
    _s2();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.usageHistory(months),
        queryFn: {
            "useUsageHistory.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].getUsageHistory(months)
        }["useUsageHistory.useQuery"],
        staleTime: 10 * 60 * 1000
    });
}
_s2(useUsageHistory, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function usePricing() {
    _s3();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.pricing(),
        queryFn: {
            "usePricing.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].getPricing()
        }["usePricing.useQuery"],
        staleTime: 30 * 60 * 1000
    });
}
_s3(usePricing, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useInvoicePreview() {
    _s4();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.invoicePreview(),
        queryFn: {
            "useInvoicePreview.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].getInvoicePreview()
        }["useInvoicePreview.useQuery"],
        staleTime: 5 * 60 * 1000
    });
}
_s4(useInvoicePreview, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useInvoices(page = 1, pageSize = 20) {
    _s5();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: [
            ...billingKeys.invoices(),
            page,
            pageSize
        ],
        queryFn: {
            "useInvoices.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].listInvoices(page, pageSize)
        }["useInvoices.useQuery"]
    });
}
_s5(useInvoices, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function usePaymentMethods() {
    _s6();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.paymentMethods(),
        queryFn: {
            "usePaymentMethods.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].listPaymentMethods()
        }["usePaymentMethods.useQuery"]
    });
}
_s6(usePaymentMethods, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useCreateSubscription() {
    _s7();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCreateSubscription.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].createSubscription(request)
        }["useCreateSubscription.useMutation"],
        onSuccess: {
            "useCreateSubscription.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: billingKeys.subscription()
                });
                queryClient.invalidateQueries({
                    queryKey: billingKeys.usage()
                });
            }
        }["useCreateSubscription.useMutation"]
    });
}
_s7(useCreateSubscription, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useUpgradeSubscription() {
    _s8();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpgradeSubscription.useMutation": (planId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].upgradeSubscription(planId)
        }["useUpgradeSubscription.useMutation"],
        onSuccess: {
            "useUpgradeSubscription.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: billingKeys.subscription()
                });
            }
        }["useUpgradeSubscription.useMutation"]
    });
}
_s8(useUpgradeSubscription, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useCancelSubscription() {
    _s9();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCancelSubscription.useMutation": (immediate)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].cancelSubscription(immediate)
        }["useCancelSubscription.useMutation"],
        onSuccess: {
            "useCancelSubscription.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: billingKeys.subscription()
                });
            }
        }["useCancelSubscription.useMutation"]
    });
}
_s9(useCancelSubscription, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useGetPortalUrl() {
    _s10();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useGetPortalUrl.useMutation": (returnUrl)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].getPortalUrl(returnUrl)
        }["useGetPortalUrl.useMutation"]
    });
}
_s10(useGetPortalUrl, "wwwtpB20p0aLiHIvSy5P98MwIUg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAddPaymentMethod() {
    _s11();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useAddPaymentMethod.useMutation": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].addPaymentMethod()
        }["useAddPaymentMethod.useMutation"]
    });
}
_s11(useAddPaymentMethod, "wwwtpB20p0aLiHIvSy5P98MwIUg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useConfirmPaymentMethod() {
    _s12();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useConfirmPaymentMethod.useMutation": ({ paymentMethodId, setDefault = true })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].confirmPaymentMethod(paymentMethodId, setDefault)
        }["useConfirmPaymentMethod.useMutation"],
        onSuccess: {
            "useConfirmPaymentMethod.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: billingKeys.paymentMethods()
                });
            }
        }["useConfirmPaymentMethod.useMutation"]
    });
}
_s12(useConfirmPaymentMethod, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useSetDefaultPaymentMethod() {
    _s13();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useSetDefaultPaymentMethod.useMutation": (paymentMethodId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].setDefaultPaymentMethod(paymentMethodId)
        }["useSetDefaultPaymentMethod.useMutation"],
        onSuccess: {
            "useSetDefaultPaymentMethod.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: billingKeys.paymentMethods()
                });
            }
        }["useSetDefaultPaymentMethod.useMutation"]
    });
}
_s13(useSetDefaultPaymentMethod, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useRemovePaymentMethod() {
    _s14();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useRemovePaymentMethod.useMutation": (paymentMethodId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].removePaymentMethod(paymentMethodId)
        }["useRemovePaymentMethod.useMutation"],
        onSuccess: {
            "useRemovePaymentMethod.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: billingKeys.paymentMethods()
                });
            }
        }["useRemovePaymentMethod.useMutation"]
    });
}
_s14(useRemovePaymentMethod, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDownloadInvoice() {
    _s15();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDownloadInvoice.useMutation": async (invoiceId)=>{
                const blob = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingApi"].downloadInvoice(invoiceId);
                // Create download link
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `invoice-${invoiceId}.pdf`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                return blob;
            }
        }["useDownloadInvoice.useMutation"]
    });
}
_s15(useDownloadInvoice, "wwwtpB20p0aLiHIvSy5P98MwIUg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/useBillingData.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useBillingData",
    ()=>useBillingData
]);
/**
 * useBillingData Hook
 *
 * Bridges React Query (server state) with Zustand UI store (client state)
 * for billing components.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useBilling.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$billing$2f$billingUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/billing/billingUIStore.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
;
;
;
;
function useBillingData() {
    _s();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    // ---------------------------------------------------------------------------
    // SERVER STATE (React Query)
    // ---------------------------------------------------------------------------
    const { data: subscription, isLoading: isLoadingSubscription, error: subscriptionError, refetch: refetchSubscription } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSubscription"])();
    const { data: usage, isLoading: isLoadingUsage, error: usageError } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUsage"])();
    const { data: pricing, isLoading: isLoadingPricing } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePricing"])();
    const { data: invoices, isLoading: isLoadingInvoices } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useInvoices"])();
    const { data: paymentMethods, isLoading: isLoadingPaymentMethods } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePaymentMethods"])();
    // ---------------------------------------------------------------------------
    // CLIENT STATE (Zustand UI Store)
    // ---------------------------------------------------------------------------
    const { activeTab, setActiveTab, selectedPlanId, selectPlan, billingInterval, setBillingInterval, showPlanCompare, setShowPlanCompare, showChangePlanModal, openChangePlanModal, closeChangePlanModal, showCancelModal, openCancelModal, closeCancelModal, showAddPaymentModal, openAddPaymentModal, closeAddPaymentModal, showConfirmUpgrade, openConfirmUpgrade, closeConfirmUpgrade, isAddingPayment, setIsAddingPayment, paymentError, setPaymentError, usagePeriod, setUsagePeriod, invoiceFilter, setInvoiceFilter, invoiceSearchQuery, setInvoiceSearchQuery, isChangingPlan, setIsChangingPlan, isCancelling, setIsCancelling, isDownloading, setIsDownloading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$billing$2f$billingUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useBillingUIStore"])();
    // ---------------------------------------------------------------------------
    // MUTATIONS
    // ---------------------------------------------------------------------------
    const upgradeMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUpgradeSubscription"])();
    const cancelMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCancelSubscription"])();
    const addPaymentMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAddPaymentMethod"])();
    const downloadInvoiceMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDownloadInvoice"])();
    // ---------------------------------------------------------------------------
    // COMPUTED DATA
    // ---------------------------------------------------------------------------
    const currentPlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useBillingData.useMemo[currentPlan]": ()=>{
            return subscription?.plan || null;
        }
    }["useBillingData.useMemo[currentPlan]"], [
        subscription
    ]);
    const plans = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useBillingData.useMemo[plans]": ()=>{
            if (!pricing || pricing.length === 0) return [];
            return pricing.map({
                "useBillingData.useMemo[plans]": (tier)=>({
                        id: tier.id,
                        name: tier.name,
                        description: tier.description,
                        priceMonthly: tier.price_monthly,
                        priceYearly: tier.price_yearly,
                        features: tier.features || [],
                        limits: {
                            ai_tasks: tier.limits?.runs_per_month || null,
                            storage_gb: tier.limits?.storage_gb || null,
                            team_members: tier.limits?.team_members || null
                        },
                        isCurrentPlan: currentPlan?.id === tier.id,
                        isPopular: tier.is_popular || tier.name.toLowerCase() === 'professional'
                    })
            }["useBillingData.useMemo[plans]"]);
        }
    }["useBillingData.useMemo[plans]"], [
        pricing,
        currentPlan
    ]);
    const selectedPlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useBillingData.useMemo[selectedPlan]": ()=>{
            return plans.find({
                "useBillingData.useMemo[selectedPlan]": (p)=>p.id === selectedPlanId
            }["useBillingData.useMemo[selectedPlan]"]) || null;
        }
    }["useBillingData.useMemo[selectedPlan]"], [
        plans,
        selectedPlanId
    ]);
    const displayPrice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useBillingData.useCallback[displayPrice]": (plan)=>{
            return billingInterval === 'monthly' ? plan.priceMonthly : plan.priceYearly / 12;
        }
    }["useBillingData.useCallback[displayPrice]"], [
        billingInterval
    ]);
    const usagePercentage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useBillingData.useMemo[usagePercentage]": ()=>{
            if (!usage || !currentPlan?.limits) return {};
            const limits = currentPlan.limits;
            return {
                aiTasks: limits.ai_tasks ? usage.runs_used / limits.ai_tasks * 100 : 0,
                storage: limits.storage_gb ? usage.storage_used_bytes / (1024 * 1024 * 1024) / limits.storage_gb * 100 : 0,
                teamMembers: limits.team_members ? usage.team_members / limits.team_members * 100 : 0
            };
        }
    }["useBillingData.useMemo[usagePercentage]"], [
        usage,
        currentPlan
    ]);
    const filteredInvoices = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useBillingData.useMemo[filteredInvoices]": ()=>{
            if (!invoices?.invoices) return [];
            let filtered = [
                ...invoices.invoices
            ];
            // Filter by status
            if (invoiceFilter !== 'all') {
                filtered = filtered.filter({
                    "useBillingData.useMemo[filteredInvoices]": (inv)=>inv.status === invoiceFilter
                }["useBillingData.useMemo[filteredInvoices]"]);
            }
            // Filter by search query (search by ID or line item descriptions)
            if (invoiceSearchQuery) {
                const query = invoiceSearchQuery.toLowerCase();
                filtered = filtered.filter({
                    "useBillingData.useMemo[filteredInvoices]": (inv)=>inv.id?.toLowerCase().includes(query) || inv.line_items?.some({
                            "useBillingData.useMemo[filteredInvoices]": (item)=>item.description?.toLowerCase().includes(query)
                        }["useBillingData.useMemo[filteredInvoices]"])
                }["useBillingData.useMemo[filteredInvoices]"]);
            }
            return filtered;
        }
    }["useBillingData.useMemo[filteredInvoices]"], [
        invoices,
        invoiceFilter,
        invoiceSearchQuery
    ]);
    const defaultPaymentMethod = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useBillingData.useMemo[defaultPaymentMethod]": ()=>{
            return paymentMethods?.find({
                "useBillingData.useMemo[defaultPaymentMethod]": (pm)=>pm.is_default
            }["useBillingData.useMemo[defaultPaymentMethod]"]) || null;
        }
    }["useBillingData.useMemo[defaultPaymentMethod]"], [
        paymentMethods
    ]);
    // ---------------------------------------------------------------------------
    // ACTIONS
    // ---------------------------------------------------------------------------
    const changePlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useBillingData.useCallback[changePlan]": async (planId)=>{
            setIsChangingPlan(true);
            try {
                await upgradeMutation.mutateAsync(planId);
                closeChangePlanModal();
                closeConfirmUpgrade();
            } finally{
                setIsChangingPlan(false);
            }
        }
    }["useBillingData.useCallback[changePlan]"], [
        upgradeMutation,
        setIsChangingPlan,
        closeChangePlanModal,
        closeConfirmUpgrade
    ]);
    const cancelSubscription = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useBillingData.useCallback[cancelSubscription]": async (immediate)=>{
            setIsCancelling(true);
            try {
                await cancelMutation.mutateAsync(immediate);
                closeCancelModal();
            } finally{
                setIsCancelling(false);
            }
        }
    }["useBillingData.useCallback[cancelSubscription]"], [
        cancelMutation,
        setIsCancelling,
        closeCancelModal
    ]);
    const addPaymentMethod = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useBillingData.useCallback[addPaymentMethod]": async ()=>{
            setIsAddingPayment(true);
            setPaymentError(null);
            try {
                // This returns a Stripe client_secret for the frontend to complete setup
                const result = await addPaymentMutation.mutateAsync();
                return result;
            } catch (error) {
                setPaymentError(error.message);
                throw error;
            } finally{
                setIsAddingPayment(false);
            }
        }
    }["useBillingData.useCallback[addPaymentMethod]"], [
        addPaymentMutation,
        setIsAddingPayment,
        setPaymentError
    ]);
    const downloadInvoice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useBillingData.useCallback[downloadInvoice]": async (invoiceId)=>{
            setIsDownloading(invoiceId);
            try {
                await downloadInvoiceMutation.mutateAsync(invoiceId);
            } finally{
                setIsDownloading(null);
            }
        }
    }["useBillingData.useCallback[downloadInvoice]"], [
        downloadInvoiceMutation,
        setIsDownloading
    ]);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useBillingData.useCallback[refresh]": ()=>{
            refetchSubscription();
            queryClient.invalidateQueries({
                queryKey: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["billingKeys"].all
            });
        }
    }["useBillingData.useCallback[refresh]"], [
        refetchSubscription,
        queryClient
    ]);
    // ---------------------------------------------------------------------------
    // RETURN
    // ---------------------------------------------------------------------------
    return {
        // Server State
        subscription,
        currentPlan,
        usage,
        usagePercentage,
        plans,
        selectedPlan,
        invoices: filteredInvoices,
        paymentMethods: paymentMethods || [],
        defaultPaymentMethod,
        isLoading: isLoadingSubscription || isLoadingPricing,
        isLoadingSubscription,
        isLoadingUsage,
        isLoadingPricing,
        isLoadingInvoices,
        isLoadingPaymentMethods,
        error: subscriptionError || usageError,
        // Client State
        activeTab,
        billingInterval,
        showPlanCompare,
        showChangePlanModal,
        showCancelModal,
        showAddPaymentModal,
        showConfirmUpgrade,
        selectedPlanId,
        isAddingPayment,
        paymentError,
        usagePeriod,
        invoiceFilter,
        invoiceSearchQuery,
        isChangingPlan,
        isCancelling,
        isDownloading,
        // Navigation
        setActiveTab,
        // Plan Selection
        selectPlan,
        setBillingInterval,
        setShowPlanCompare,
        displayPrice,
        // Modal Actions
        openChangePlanModal,
        closeChangePlanModal,
        openCancelModal,
        closeCancelModal,
        openAddPaymentModal,
        closeAddPaymentModal,
        openConfirmUpgrade,
        closeConfirmUpgrade,
        // Usage
        setUsagePeriod,
        // Invoice Filters
        setInvoiceFilter,
        setInvoiceSearchQuery,
        // Actions
        changePlan,
        cancelSubscription,
        addPaymentMethod,
        downloadInvoice,
        refresh,
        // Mutation States
        isUpgrading: upgradeMutation.isPending
    };
}
_s(useBillingData, "WZvOWxnSOZeSclKpJR2PDz2N23o=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSubscription"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUsage"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePricing"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useInvoices"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePaymentMethods"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$billing$2f$billingUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useBillingUIStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUpgradeSubscription"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCancelSubscription"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAddPaymentMethod"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDownloadInvoice"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/useWorkspaces.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useAddWorkspaceMember",
    ()=>useAddWorkspaceMember,
    "useArchiveWorkspace",
    ()=>useArchiveWorkspace,
    "useCreateFromTemplate",
    ()=>useCreateFromTemplate,
    "useCreateWorkspace",
    ()=>useCreateWorkspace,
    "useDeleteWorkspace",
    ()=>useDeleteWorkspace,
    "useDuplicateWorkspace",
    ()=>useDuplicateWorkspace,
    "useLeaveWorkspace",
    ()=>useLeaveWorkspace,
    "useRemoveWorkspaceMember",
    ()=>useRemoveWorkspaceMember,
    "useTransferWorkspaceOwnership",
    ()=>useTransferWorkspaceOwnership,
    "useUpdateWorkspace",
    ()=>useUpdateWorkspace,
    "useUpdateWorkspaceMember",
    ()=>useUpdateWorkspaceMember,
    "useWorkspace",
    ()=>useWorkspace,
    "useWorkspaceMembers",
    ()=>useWorkspaceMembers,
    "useWorkspaceTemplateCategories",
    ()=>useWorkspaceTemplateCategories,
    "useWorkspaceTemplates",
    ()=>useWorkspaceTemplates,
    "useWorkspaces",
    ()=>useWorkspaces,
    "workspaceKeys",
    ()=>workspaceKeys
]);
/**
 * Workspaces React Query Hooks
 * 
 * Data fetching hooks for workspace management and members.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/workspaces.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature(), _s5 = __turbopack_context__.k.signature(), _s6 = __turbopack_context__.k.signature(), _s7 = __turbopack_context__.k.signature(), _s8 = __turbopack_context__.k.signature(), _s9 = __turbopack_context__.k.signature(), _s10 = __turbopack_context__.k.signature(), _s11 = __turbopack_context__.k.signature(), _s12 = __turbopack_context__.k.signature(), _s13 = __turbopack_context__.k.signature(), _s14 = __turbopack_context__.k.signature(), _s15 = __turbopack_context__.k.signature();
;
;
const workspaceKeys = {
    all: [
        'workspaces'
    ],
    lists: ()=>[
            ...workspaceKeys.all,
            'list'
        ],
    list: (filters)=>[
            ...workspaceKeys.lists(),
            filters
        ],
    details: ()=>[
            ...workspaceKeys.all,
            'detail'
        ],
    detail: (id)=>[
            ...workspaceKeys.details(),
            id
        ],
    members: (id)=>[
            ...workspaceKeys.all,
            'members',
            id
        ],
    templates: ()=>[
            ...workspaceKeys.all,
            'templates'
        ],
    templateCategories: ()=>[
            ...workspaceKeys.all,
            'template-categories'
        ]
};
function useWorkspaces(options) {
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workspaceKeys.list(options || {}),
        queryFn: {
            "useWorkspaces.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].list(options)
        }["useWorkspaces.useQuery"]
    });
}
_s(useWorkspaces, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useWorkspace(workspaceId) {
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workspaceKeys.detail(workspaceId),
        queryFn: {
            "useWorkspace.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].get(workspaceId)
        }["useWorkspace.useQuery"],
        enabled: !!workspaceId
    });
}
_s1(useWorkspace, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useWorkspaceMembers(workspaceId) {
    _s2();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workspaceKeys.members(workspaceId),
        queryFn: {
            "useWorkspaceMembers.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].getMembers(workspaceId)
        }["useWorkspaceMembers.useQuery"],
        enabled: !!workspaceId
    });
}
_s2(useWorkspaceMembers, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useWorkspaceTemplates() {
    _s3();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workspaceKeys.templates(),
        queryFn: {
            "useWorkspaceTemplates.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].listTemplates()
        }["useWorkspaceTemplates.useQuery"],
        staleTime: 30 * 60 * 1000
    });
}
_s3(useWorkspaceTemplates, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useWorkspaceTemplateCategories() {
    _s4();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workspaceKeys.templateCategories(),
        queryFn: {
            "useWorkspaceTemplateCategories.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].listTemplateCategories()
        }["useWorkspaceTemplateCategories.useQuery"],
        staleTime: 30 * 60 * 1000
    });
}
_s4(useWorkspaceTemplateCategories, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useCreateWorkspace() {
    _s5();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCreateWorkspace.useMutation": (data)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].create(data)
        }["useCreateWorkspace.useMutation"],
        onSuccess: {
            "useCreateWorkspace.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.lists()
                });
            }
        }["useCreateWorkspace.useMutation"]
    });
}
_s5(useCreateWorkspace, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useUpdateWorkspace() {
    _s6();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateWorkspace.useMutation": ({ workspaceId, updates })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].update(workspaceId, updates)
        }["useUpdateWorkspace.useMutation"],
        onSuccess: {
            "useUpdateWorkspace.useMutation": (_, { workspaceId })=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.detail(workspaceId)
                });
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.lists()
                });
            }
        }["useUpdateWorkspace.useMutation"]
    });
}
_s6(useUpdateWorkspace, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDeleteWorkspace() {
    _s7();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDeleteWorkspace.useMutation": (workspaceId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].delete(workspaceId)
        }["useDeleteWorkspace.useMutation"],
        onSuccess: {
            "useDeleteWorkspace.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.lists()
                });
            }
        }["useDeleteWorkspace.useMutation"]
    });
}
_s7(useDeleteWorkspace, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useArchiveWorkspace() {
    _s8();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useArchiveWorkspace.useMutation": (workspaceId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].archive(workspaceId)
        }["useArchiveWorkspace.useMutation"],
        onSuccess: {
            "useArchiveWorkspace.useMutation": (_, workspaceId)=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.detail(workspaceId)
                });
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.lists()
                });
            }
        }["useArchiveWorkspace.useMutation"]
    });
}
_s8(useArchiveWorkspace, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDuplicateWorkspace() {
    _s9();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDuplicateWorkspace.useMutation": ({ workspaceId, data })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].duplicate(workspaceId, data)
        }["useDuplicateWorkspace.useMutation"],
        onSuccess: {
            "useDuplicateWorkspace.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.lists()
                });
            }
        }["useDuplicateWorkspace.useMutation"]
    });
}
_s9(useDuplicateWorkspace, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useLeaveWorkspace() {
    _s10();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useLeaveWorkspace.useMutation": (workspaceId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].leave(workspaceId)
        }["useLeaveWorkspace.useMutation"],
        onSuccess: {
            "useLeaveWorkspace.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.lists()
                });
            }
        }["useLeaveWorkspace.useMutation"]
    });
}
_s10(useLeaveWorkspace, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useTransferWorkspaceOwnership() {
    _s11();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useTransferWorkspaceOwnership.useMutation": ({ workspaceId, data })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].transferOwnership(workspaceId, data)
        }["useTransferWorkspaceOwnership.useMutation"],
        onSuccess: {
            "useTransferWorkspaceOwnership.useMutation": (_, { workspaceId })=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.detail(workspaceId)
                });
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.members(workspaceId)
                });
            }
        }["useTransferWorkspaceOwnership.useMutation"]
    });
}
_s11(useTransferWorkspaceOwnership, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useCreateFromTemplate() {
    _s12();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCreateFromTemplate.useMutation": ({ templateId, name })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].createFromTemplate(templateId, name)
        }["useCreateFromTemplate.useMutation"],
        onSuccess: {
            "useCreateFromTemplate.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.lists()
                });
            }
        }["useCreateFromTemplate.useMutation"]
    });
}
_s12(useCreateFromTemplate, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAddWorkspaceMember() {
    _s13();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useAddWorkspaceMember.useMutation": ({ workspaceId, data })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].addMember(workspaceId, data)
        }["useAddWorkspaceMember.useMutation"],
        onSuccess: {
            "useAddWorkspaceMember.useMutation": (_, { workspaceId })=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.members(workspaceId)
                });
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.detail(workspaceId)
                });
            }
        }["useAddWorkspaceMember.useMutation"]
    });
}
_s13(useAddWorkspaceMember, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useUpdateWorkspaceMember() {
    _s14();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateWorkspaceMember.useMutation": ({ workspaceId, userId, data })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].updateMemberRole(workspaceId, userId, data)
        }["useUpdateWorkspaceMember.useMutation"],
        onSuccess: {
            "useUpdateWorkspaceMember.useMutation": (_, { workspaceId })=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.members(workspaceId)
                });
            }
        }["useUpdateWorkspaceMember.useMutation"]
    });
}
_s14(useUpdateWorkspaceMember, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useRemoveWorkspaceMember() {
    _s15();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useRemoveWorkspaceMember.useMutation": ({ workspaceId, userId })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspacesApi"].removeMember(workspaceId, userId)
        }["useRemoveWorkspaceMember.useMutation"],
        onSuccess: {
            "useRemoveWorkspaceMember.useMutation": (_, { workspaceId })=>{
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.members(workspaceId)
                });
                queryClient.invalidateQueries({
                    queryKey: workspaceKeys.detail(workspaceId)
                });
            }
        }["useRemoveWorkspaceMember.useMutation"]
    });
}
_s15(useRemoveWorkspaceMember, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/useWorkspacesData.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useWorkspacesData",
    ()=>useWorkspacesData
]);
/**
 * useWorkspacesData Hook
 *
 * Bridges React Query (server state) with Zustand UI store (client state)
 * for workspace components.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useWorkspaces.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workspaces$2f$workspacesUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/workspaces/workspacesUIStore.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
;
;
;
;
// =============================================================================
// ADAPTERS
// =============================================================================
const adaptWorkspace = (ws, userId)=>({
        id: ws.workspace_id,
        name: ws.name,
        description: ws.description,
        type: ws.is_personal ? 'personal' : 'team',
        icon: undefined,
        color: undefined,
        memberCount: ws.member_count || 1,
        isOwner: ws.owner_id === userId,
        isShared: ws.shared || (ws.member_count || 0) > 1,
        createdAt: ws.created_at,
        updatedAt: ws.updated_at
    });
function useWorkspacesData(userId) {
    _s();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    // ---------------------------------------------------------------------------
    // CLIENT STATE (Zustand UI Store)
    // ---------------------------------------------------------------------------
    const { currentWorkspaceId, setCurrentWorkspace, switchWorkspace, activeTab, setActiveTab, viewMode, setViewMode, isSidebarExpanded, toggleSidebar, searchQuery, setSearchQuery, filterShared, setFilterShared, sortBy, setSortBy, sortOrder, setSortOrder, showCreateModal, openCreateModal, closeCreateModal, showDeleteModal, selectedWorkspaceId, openDeleteModal, closeDeleteModal, showInviteModal, openInviteModal, closeInviteModal, showSettingsModal, openSettingsModal, closeSettingsModal, showArchiveModal, openArchiveModal, closeArchiveModal, showLeaveModal, openLeaveModal, closeLeaveModal, showDuplicateModal, openDuplicateModal, closeDuplicateModal, selectedMemberIds, selectMember, deselectMember, clearMemberSelection, inviteEmails, addInviteEmail, removeInviteEmail, inviteRole, setInviteRole, resetInviteForm, isCreating, setIsCreating, isDeleting, setIsDeleting, selectedTemplateId, selectTemplate, showTemplates, setShowTemplates } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workspaces$2f$workspacesUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspacesUIStore"])();
    // ---------------------------------------------------------------------------
    // SERVER STATE (React Query)
    // ---------------------------------------------------------------------------
    const { data: workspacesData, isLoading: isLoadingWorkspaces, error: workspacesError, refetch: refetchWorkspaces } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspaces"])();
    const { data: currentWorkspaceData, isLoading: isLoadingCurrentWorkspace } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspace"])(currentWorkspaceId || '');
    const { data: membersData, isLoading: isLoadingMembers } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspaceMembers"])(currentWorkspaceId || '');
    const { data: templatesData, isLoading: isLoadingTemplates } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspaceTemplates"])();
    // ---------------------------------------------------------------------------
    // MUTATIONS
    // ---------------------------------------------------------------------------
    const createMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCreateWorkspace"])();
    const updateMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUpdateWorkspace"])();
    const deleteMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDeleteWorkspace"])();
    const archiveMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useArchiveWorkspace"])();
    const duplicateMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDuplicateWorkspace"])();
    const leaveMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLeaveWorkspace"])();
    const addMemberMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAddWorkspaceMember"])();
    const removeMemberMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRemoveWorkspaceMember"])();
    // ---------------------------------------------------------------------------
    // COMPUTED DATA
    // ---------------------------------------------------------------------------
    const workspaces = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspacesData.useMemo[workspaces]": ()=>{
            if (!workspacesData?.workspaces) return [];
            return workspacesData.workspaces.map({
                "useWorkspacesData.useMemo[workspaces]": (ws)=>adaptWorkspace(ws, userId)
            }["useWorkspacesData.useMemo[workspaces]"]);
        }
    }["useWorkspacesData.useMemo[workspaces]"], [
        workspacesData,
        userId
    ]);
    const currentWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspacesData.useMemo[currentWorkspace]": ()=>{
            if (!currentWorkspaceData) return null;
            return adaptWorkspace(currentWorkspaceData, userId);
        }
    }["useWorkspacesData.useMemo[currentWorkspace]"], [
        currentWorkspaceData,
        userId
    ]);
    const members = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspacesData.useMemo[members]": ()=>{
            if (!membersData?.members) return [];
            return membersData.members.map({
                "useWorkspacesData.useMemo[members]": (m)=>({
                        id: m.user_id,
                        workspace_id: currentWorkspaceId || '',
                        ...m
                    })
            }["useWorkspacesData.useMemo[members]"]);
        }
    }["useWorkspacesData.useMemo[members]"], [
        membersData,
        currentWorkspaceId
    ]);
    const templates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspacesData.useMemo[templates]": ()=>{
            return templatesData?.templates || [];
        }
    }["useWorkspacesData.useMemo[templates]"], [
        templatesData
    ]);
    // Filter workspaces
    const filteredWorkspaces = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspacesData.useMemo[filteredWorkspaces]": ()=>{
            let filtered = [
                ...workspaces
            ];
            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                filtered = filtered.filter({
                    "useWorkspacesData.useMemo[filteredWorkspaces]": (ws)=>ws.name.toLowerCase().includes(query) || ws.description?.toLowerCase().includes(query)
                }["useWorkspacesData.useMemo[filteredWorkspaces]"]);
            }
            // Shared filter
            if (filterShared !== null) {
                filtered = filtered.filter({
                    "useWorkspacesData.useMemo[filteredWorkspaces]": (ws)=>ws.isShared === filterShared
                }["useWorkspacesData.useMemo[filteredWorkspaces]"]);
            }
            // Sort
            filtered.sort({
                "useWorkspacesData.useMemo[filteredWorkspaces]": (a, b)=>{
                    let comparison = 0;
                    switch(sortBy){
                        case 'name':
                            comparison = a.name.localeCompare(b.name);
                            break;
                        case 'created':
                            comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                            break;
                        case 'updated':
                            comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
                            break;
                        case 'activity':
                            comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
                            break;
                    }
                    return sortOrder === 'asc' ? comparison : -comparison;
                }
            }["useWorkspacesData.useMemo[filteredWorkspaces]"]);
            return filtered;
        }
    }["useWorkspacesData.useMemo[filteredWorkspaces]"], [
        workspaces,
        searchQuery,
        filterShared,
        sortBy,
        sortOrder
    ]);
    // Personal workspaces
    const personalWorkspaces = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspacesData.useMemo[personalWorkspaces]": ()=>{
            return workspaces.filter({
                "useWorkspacesData.useMemo[personalWorkspaces]": (ws)=>ws.type === 'personal' || ws.isOwner
            }["useWorkspacesData.useMemo[personalWorkspaces]"]);
        }
    }["useWorkspacesData.useMemo[personalWorkspaces]"], [
        workspaces
    ]);
    // Shared workspaces
    const sharedWorkspaces = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspacesData.useMemo[sharedWorkspaces]": ()=>{
            return workspaces.filter({
                "useWorkspacesData.useMemo[sharedWorkspaces]": (ws)=>ws.isShared && !ws.isOwner
            }["useWorkspacesData.useMemo[sharedWorkspaces]"]);
        }
    }["useWorkspacesData.useMemo[sharedWorkspaces]"], [
        workspaces
    ]);
    // ---------------------------------------------------------------------------
    // EFFECTS
    // ---------------------------------------------------------------------------
    // Auto-select first workspace if none selected
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWorkspacesData.useEffect": ()=>{
            if (!currentWorkspaceId && workspaces.length > 0) {
                setCurrentWorkspace(workspaces[0].id);
            }
        }
    }["useWorkspacesData.useEffect"], [
        currentWorkspaceId,
        workspaces,
        setCurrentWorkspace
    ]);
    // ---------------------------------------------------------------------------
    // ACTIONS
    // ---------------------------------------------------------------------------
    const createWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspacesData.useCallback[createWorkspace]": async (data)=>{
            setIsCreating(true);
            try {
                const result = await createMutation.mutateAsync({
                    name: data.name,
                    description: data.description
                });
                closeCreateModal();
                // Switch to new workspace
                if (result.workspace_id) {
                    setCurrentWorkspace(result.workspace_id);
                }
                return result;
            } finally{
                setIsCreating(false);
            }
        }
    }["useWorkspacesData.useCallback[createWorkspace]"], [
        createMutation,
        setIsCreating,
        closeCreateModal,
        setCurrentWorkspace
    ]);
    const updateWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspacesData.useCallback[updateWorkspace]": async (workspaceId, updates)=>{
            await updateMutation.mutateAsync({
                workspaceId,
                updates
            });
            closeSettingsModal();
        }
    }["useWorkspacesData.useCallback[updateWorkspace]"], [
        updateMutation,
        closeSettingsModal
    ]);
    const deleteWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspacesData.useCallback[deleteWorkspace]": async (workspaceId)=>{
            setIsDeleting(true);
            try {
                await deleteMutation.mutateAsync(workspaceId);
                closeDeleteModal();
                // If we deleted the current workspace, switch to another
                if (workspaceId === currentWorkspaceId && workspaces.length > 1) {
                    const nextWorkspace = workspaces.find({
                        "useWorkspacesData.useCallback[deleteWorkspace].nextWorkspace": (ws)=>ws.id !== workspaceId
                    }["useWorkspacesData.useCallback[deleteWorkspace].nextWorkspace"]);
                    if (nextWorkspace) {
                        setCurrentWorkspace(nextWorkspace.id);
                    }
                }
            } finally{
                setIsDeleting(false);
            }
        }
    }["useWorkspacesData.useCallback[deleteWorkspace]"], [
        deleteMutation,
        setIsDeleting,
        closeDeleteModal,
        currentWorkspaceId,
        workspaces,
        setCurrentWorkspace
    ]);
    const archiveWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspacesData.useCallback[archiveWorkspace]": async (workspaceId)=>{
            await archiveMutation.mutateAsync(workspaceId);
            closeArchiveModal();
        }
    }["useWorkspacesData.useCallback[archiveWorkspace]"], [
        archiveMutation,
        closeArchiveModal
    ]);
    const duplicateWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspacesData.useCallback[duplicateWorkspace]": async (workspaceId, name)=>{
            const result = await duplicateMutation.mutateAsync({
                workspaceId,
                data: {
                    name
                }
            });
            closeDuplicateModal();
            return result;
        }
    }["useWorkspacesData.useCallback[duplicateWorkspace]"], [
        duplicateMutation,
        closeDuplicateModal
    ]);
    const leaveWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspacesData.useCallback[leaveWorkspace]": async (workspaceId)=>{
            await leaveMutation.mutateAsync(workspaceId);
            closeLeaveModal();
            // Switch to another workspace
            if (workspaceId === currentWorkspaceId && workspaces.length > 1) {
                const nextWorkspace = workspaces.find({
                    "useWorkspacesData.useCallback[leaveWorkspace].nextWorkspace": (ws)=>ws.id !== workspaceId
                }["useWorkspacesData.useCallback[leaveWorkspace].nextWorkspace"]);
                if (nextWorkspace) {
                    setCurrentWorkspace(nextWorkspace.id);
                }
            }
        }
    }["useWorkspacesData.useCallback[leaveWorkspace]"], [
        leaveMutation,
        closeLeaveModal,
        currentWorkspaceId,
        workspaces,
        setCurrentWorkspace
    ]);
    const inviteMembers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspacesData.useCallback[inviteMembers]": async ()=>{
            if (!currentWorkspaceId || inviteEmails.length === 0) return;
            // Map 'admin' to 'owner' for API compatibility
            const apiRole = inviteRole === 'admin' ? 'owner' : inviteRole;
            for (const email of inviteEmails){
                await addMemberMutation.mutateAsync({
                    workspaceId: currentWorkspaceId,
                    data: {
                        email,
                        role: apiRole
                    }
                });
            }
            resetInviteForm();
            closeInviteModal();
        }
    }["useWorkspacesData.useCallback[inviteMembers]"], [
        currentWorkspaceId,
        inviteEmails,
        inviteRole,
        addMemberMutation,
        resetInviteForm,
        closeInviteModal
    ]);
    const removeMember = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspacesData.useCallback[removeMember]": async (memberId)=>{
            if (!currentWorkspaceId) return;
            await removeMemberMutation.mutateAsync({
                workspaceId: currentWorkspaceId,
                userId: memberId
            });
            deselectMember(memberId);
        }
    }["useWorkspacesData.useCallback[removeMember]"], [
        currentWorkspaceId,
        removeMemberMutation,
        deselectMember
    ]);
    const removeSelectedMembers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspacesData.useCallback[removeSelectedMembers]": async ()=>{
            const memberIds = Array.from(selectedMemberIds);
            for (const memberId of memberIds){
                await removeMember(memberId);
            }
            clearMemberSelection();
        }
    }["useWorkspacesData.useCallback[removeSelectedMembers]"], [
        selectedMemberIds,
        removeMember,
        clearMemberSelection
    ]);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspacesData.useCallback[refresh]": ()=>{
            refetchWorkspaces();
            queryClient.invalidateQueries({
                queryKey: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workspaceKeys"].all
            });
        }
    }["useWorkspacesData.useCallback[refresh]"], [
        refetchWorkspaces,
        queryClient
    ]);
    // ---------------------------------------------------------------------------
    // RETURN
    // ---------------------------------------------------------------------------
    return {
        // Server State
        workspaces,
        filteredWorkspaces,
        personalWorkspaces,
        sharedWorkspaces,
        currentWorkspace,
        members,
        templates,
        isLoading: isLoadingWorkspaces,
        isLoadingWorkspaces,
        isLoadingCurrentWorkspace,
        isLoadingMembers,
        isLoadingTemplates,
        error: workspacesError,
        // Client State
        currentWorkspaceId,
        activeTab,
        viewMode,
        isSidebarExpanded,
        searchQuery,
        filterShared,
        sortBy,
        sortOrder,
        showCreateModal,
        showDeleteModal,
        showInviteModal,
        showSettingsModal,
        showArchiveModal,
        showLeaveModal,
        showDuplicateModal,
        selectedWorkspaceId,
        selectedMemberIds,
        inviteEmails,
        inviteRole,
        isCreating,
        isDeleting,
        selectedTemplateId,
        showTemplates,
        // Navigation
        setCurrentWorkspace,
        switchWorkspace,
        setActiveTab,
        setViewMode,
        toggleSidebar,
        // Search & Filter
        setSearchQuery,
        setFilterShared,
        setSortBy,
        setSortOrder,
        // Modal Actions
        openCreateModal,
        closeCreateModal,
        openDeleteModal,
        closeDeleteModal,
        openInviteModal,
        closeInviteModal,
        openSettingsModal,
        closeSettingsModal,
        openArchiveModal,
        closeArchiveModal,
        openLeaveModal,
        closeLeaveModal,
        openDuplicateModal,
        closeDuplicateModal,
        // Member Actions
        selectMember,
        deselectMember,
        clearMemberSelection,
        addInviteEmail,
        removeInviteEmail,
        setInviteRole,
        // Template Actions
        selectTemplate,
        setShowTemplates,
        // CRUD Actions
        createWorkspace,
        updateWorkspace,
        deleteWorkspace,
        archiveWorkspace,
        duplicateWorkspace,
        leaveWorkspace,
        inviteMembers,
        removeMember,
        removeSelectedMembers,
        refresh,
        // Mutation States
        isUpdating: updateMutation.isPending,
        isArchiving: archiveMutation.isPending,
        isDuplicating: duplicateMutation.isPending,
        isLeaving: leaveMutation.isPending,
        isInviting: addMemberMutation.isPending,
        isRemovingMember: removeMemberMutation.isPending
    };
}
_s(useWorkspacesData, "+kNHwkBTgJJ0rugCN7Rj/BxvZd0=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workspaces$2f$workspacesUIStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspacesUIStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspaces"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspace"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspaceMembers"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspaceTemplates"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCreateWorkspace"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUpdateWorkspace"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDeleteWorkspace"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useArchiveWorkspace"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDuplicateWorkspace"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLeaveWorkspace"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAddWorkspaceMember"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRemoveWorkspaceMember"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/useGovernance.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "governanceKeys",
    ()=>governanceKeys,
    "useApprovals",
    ()=>useApprovals,
    "useApprove",
    ()=>useApprove,
    "useAuditLogs",
    ()=>useAuditLogs,
    "useComplianceControls",
    ()=>useComplianceControls,
    "useComplianceFramework",
    ()=>useComplianceFramework,
    "useComplianceFrameworks",
    ()=>useComplianceFrameworks,
    "useCreateApproval",
    ()=>useCreateApproval,
    "useCreatePolicy",
    ()=>useCreatePolicy,
    "useGenerateAuditReport",
    ()=>useGenerateAuditReport,
    "usePolicies",
    ()=>usePolicies,
    "usePolicy",
    ()=>usePolicy,
    "useReject",
    ()=>useReject,
    "useRisk",
    ()=>useRisk,
    "useRisks",
    ()=>useRisks
]);
/**
 * Governance React Query Hooks
 * 
 * Data fetching hooks for approvals, audit, compliance, policies, and risks.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/governance.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature(), _s5 = __turbopack_context__.k.signature(), _s6 = __turbopack_context__.k.signature(), _s7 = __turbopack_context__.k.signature(), _s8 = __turbopack_context__.k.signature(), _s9 = __turbopack_context__.k.signature(), _s10 = __turbopack_context__.k.signature(), _s11 = __turbopack_context__.k.signature(), _s12 = __turbopack_context__.k.signature(), _s13 = __turbopack_context__.k.signature();
;
;
const governanceKeys = {
    all: [
        'governance'
    ],
    // Approvals
    approvals: ()=>[
            ...governanceKeys.all,
            'approvals'
        ],
    approvalList: (status)=>[
            ...governanceKeys.approvals(),
            'list',
            status
        ],
    // Audit
    audit: ()=>[
            ...governanceKeys.all,
            'audit'
        ],
    auditLogs: (filters)=>[
            ...governanceKeys.audit(),
            'logs',
            filters
        ],
    // Compliance
    compliance: ()=>[
            ...governanceKeys.all,
            'compliance'
        ],
    frameworks: ()=>[
            ...governanceKeys.compliance(),
            'frameworks'
        ],
    framework: (id)=>[
            ...governanceKeys.compliance(),
            'framework',
            id
        ],
    controls: (frameworkId)=>[
            ...governanceKeys.compliance(),
            'controls',
            frameworkId
        ],
    // Policies
    policies: ()=>[
            ...governanceKeys.all,
            'policies'
        ],
    policyList: (filters)=>[
            ...governanceKeys.policies(),
            'list',
            filters
        ],
    policy: (id)=>[
            ...governanceKeys.policies(),
            'detail',
            id
        ],
    // Risks
    risks: ()=>[
            ...governanceKeys.all,
            'risks'
        ],
    riskList: (filters)=>[
            ...governanceKeys.risks(),
            'list',
            filters
        ],
    risk: (id)=>[
            ...governanceKeys.risks(),
            'detail',
            id
        ]
};
function useApprovals(status, page = 1, pageSize = 20) {
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.approvalList(status),
        queryFn: {
            "useApprovals.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].listApprovals(status, page, pageSize)
        }["useApprovals.useQuery"]
    });
}
_s(useApprovals, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useCreateApproval() {
    _s1();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCreateApproval.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].createApproval(request)
        }["useCreateApproval.useMutation"],
        onSuccess: {
            "useCreateApproval.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: governanceKeys.approvals()
                });
            }
        }["useCreateApproval.useMutation"]
    });
}
_s1(useCreateApproval, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useApprove() {
    _s2();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useApprove.useMutation": ({ approvalId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].approve(approvalId, request)
        }["useApprove.useMutation"],
        onSuccess: {
            "useApprove.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: governanceKeys.approvals()
                });
            }
        }["useApprove.useMutation"]
    });
}
_s2(useApprove, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useReject() {
    _s3();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useReject.useMutation": ({ approvalId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].reject(approvalId, request)
        }["useReject.useMutation"],
        onSuccess: {
            "useReject.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: governanceKeys.approvals()
                });
            }
        }["useReject.useMutation"]
    });
}
_s3(useReject, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAuditLogs(filters) {
    _s4();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.auditLogs(filters),
        queryFn: {
            "useAuditLogs.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].getAuditLogs(filters)
        }["useAuditLogs.useQuery"]
    });
}
_s4(useAuditLogs, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useGenerateAuditReport() {
    _s5();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useGenerateAuditReport.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].generateAuditReport(request)
        }["useGenerateAuditReport.useMutation"]
    });
}
_s5(useGenerateAuditReport, "wwwtpB20p0aLiHIvSy5P98MwIUg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useComplianceFrameworks() {
    _s6();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.frameworks(),
        queryFn: {
            "useComplianceFrameworks.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].listFrameworks()
        }["useComplianceFrameworks.useQuery"],
        staleTime: 10 * 60 * 1000
    });
}
_s6(useComplianceFrameworks, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useComplianceFramework(frameworkId) {
    _s7();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.framework(frameworkId),
        queryFn: {
            "useComplianceFramework.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].getFramework(frameworkId)
        }["useComplianceFramework.useQuery"],
        enabled: !!frameworkId
    });
}
_s7(useComplianceFramework, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useComplianceControls(frameworkId, status, page = 1, pageSize = 50) {
    _s8();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.controls(frameworkId),
        queryFn: {
            "useComplianceControls.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].getFrameworkControls(frameworkId, status, page, pageSize)
        }["useComplianceControls.useQuery"],
        enabled: !!frameworkId
    });
}
_s8(useComplianceControls, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function usePolicies(filters, page = 1, pageSize = 20) {
    _s9();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.policyList(filters),
        queryFn: {
            "usePolicies.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].listPolicies(filters?.type, filters?.status, page, pageSize)
        }["usePolicies.useQuery"]
    });
}
_s9(usePolicies, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function usePolicy(policyId) {
    _s10();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.policy(policyId),
        queryFn: {
            "usePolicy.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].getPolicy(policyId)
        }["usePolicy.useQuery"],
        enabled: !!policyId
    });
}
_s10(usePolicy, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useCreatePolicy() {
    _s11();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCreatePolicy.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].createPolicy(request)
        }["useCreatePolicy.useMutation"],
        onSuccess: {
            "useCreatePolicy.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: governanceKeys.policies()
                });
            }
        }["useCreatePolicy.useMutation"]
    });
}
_s11(useCreatePolicy, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useRisks(filters, page = 1, pageSize = 20) {
    _s12();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.riskList(filters),
        queryFn: {
            "useRisks.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].listRisks(filters?.category, filters?.status, page, pageSize)
        }["useRisks.useQuery"]
    });
}
_s12(useRisks, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useRisk(riskId) {
    _s13();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.risk(riskId),
        queryFn: {
            "useRisk.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["governanceApi"].getRisk(riskId)
        }["useRisk.useQuery"],
        enabled: !!riskId
    });
}
_s13(useRisk, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/useWorkflows.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useCancelWorkflowRun",
    ()=>useCancelWorkflowRun,
    "useCreateWorkflowTemplate",
    ()=>useCreateWorkflowTemplate,
    "useDeleteWorkflowTemplate",
    ()=>useDeleteWorkflowTemplate,
    "usePauseWorkflowRun",
    ()=>usePauseWorkflowRun,
    "usePendingCheckpoints",
    ()=>usePendingCheckpoints,
    "usePublishWorkflowTemplate",
    ()=>usePublishWorkflowTemplate,
    "useRespondToCheckpoint",
    ()=>useRespondToCheckpoint,
    "useResumeWorkflowRun",
    ()=>useResumeWorkflowRun,
    "useSendWorkflowMessage",
    ()=>useSendWorkflowMessage,
    "useStartWorkflowRun",
    ()=>useStartWorkflowRun,
    "useUpdateWorkflowTemplate",
    ()=>useUpdateWorkflowTemplate,
    "useWorkflowRun",
    ()=>useWorkflowRun,
    "useWorkflowRunCheckpoints",
    ()=>useWorkflowRunCheckpoints,
    "useWorkflowRunMessages",
    ()=>useWorkflowRunMessages,
    "useWorkflowRuns",
    ()=>useWorkflowRuns,
    "useWorkflowTemplate",
    ()=>useWorkflowTemplate,
    "useWorkflowTemplates",
    ()=>useWorkflowTemplates,
    "workflowKeys",
    ()=>workflowKeys
]);
/**
 * Workflows React Query Hooks
 * 
 * Data fetching hooks for workflow templates, runs, and checkpoints.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/workflows.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature(), _s5 = __turbopack_context__.k.signature(), _s6 = __turbopack_context__.k.signature(), _s7 = __turbopack_context__.k.signature(), _s8 = __turbopack_context__.k.signature(), _s9 = __turbopack_context__.k.signature(), _s10 = __turbopack_context__.k.signature(), _s11 = __turbopack_context__.k.signature(), _s12 = __turbopack_context__.k.signature(), _s13 = __turbopack_context__.k.signature(), _s14 = __turbopack_context__.k.signature(), _s15 = __turbopack_context__.k.signature(), _s16 = __turbopack_context__.k.signature();
;
;
const workflowKeys = {
    all: [
        'workflows'
    ],
    // Templates
    templates: ()=>[
            ...workflowKeys.all,
            'templates'
        ],
    templateList: (industry)=>[
            ...workflowKeys.templates(),
            'list',
            industry
        ],
    template: (id)=>[
            ...workflowKeys.templates(),
            'detail',
            id
        ],
    // Runs
    runs: ()=>[
            ...workflowKeys.all,
            'runs'
        ],
    runList: (filters)=>[
            ...workflowKeys.runs(),
            'list',
            filters
        ],
    run: (id)=>[
            ...workflowKeys.runs(),
            'detail',
            id
        ],
    runMessages: (id)=>[
            ...workflowKeys.runs(),
            'messages',
            id
        ],
    runCheckpoints: (id)=>[
            ...workflowKeys.runs(),
            'checkpoints',
            id
        ],
    // Checkpoints
    checkpoints: ()=>[
            ...workflowKeys.all,
            'checkpoints'
        ],
    pendingCheckpoints: ()=>[
            ...workflowKeys.checkpoints(),
            'pending'
        ]
};
function useWorkflowTemplates(industry, page = 1, pageSize = 20) {
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.templateList(industry),
        queryFn: {
            "useWorkflowTemplates.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].list(industry, page, pageSize)
        }["useWorkflowTemplates.useQuery"]
    });
}
_s(useWorkflowTemplates, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useWorkflowTemplate(templateId) {
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.template(templateId),
        queryFn: {
            "useWorkflowTemplate.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].get(templateId)
        }["useWorkflowTemplate.useQuery"],
        enabled: !!templateId
    });
}
_s1(useWorkflowTemplate, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useCreateWorkflowTemplate() {
    _s2();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCreateWorkflowTemplate.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].create(request)
        }["useCreateWorkflowTemplate.useMutation"],
        onSuccess: {
            "useCreateWorkflowTemplate.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.templates()
                });
            }
        }["useCreateWorkflowTemplate.useMutation"]
    });
}
_s2(useCreateWorkflowTemplate, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useUpdateWorkflowTemplate() {
    _s3();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateWorkflowTemplate.useMutation": ({ templateId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].update(templateId, request)
        }["useUpdateWorkflowTemplate.useMutation"],
        onSuccess: {
            "useUpdateWorkflowTemplate.useMutation": (_, { templateId })=>{
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.template(templateId)
                });
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.templates()
                });
            }
        }["useUpdateWorkflowTemplate.useMutation"]
    });
}
_s3(useUpdateWorkflowTemplate, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDeleteWorkflowTemplate() {
    _s4();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDeleteWorkflowTemplate.useMutation": (templateId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].delete(templateId)
        }["useDeleteWorkflowTemplate.useMutation"],
        onSuccess: {
            "useDeleteWorkflowTemplate.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.templates()
                });
            }
        }["useDeleteWorkflowTemplate.useMutation"]
    });
}
_s4(useDeleteWorkflowTemplate, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function usePublishWorkflowTemplate() {
    _s5();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "usePublishWorkflowTemplate.useMutation": (templateId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].publish(templateId)
        }["usePublishWorkflowTemplate.useMutation"],
        onSuccess: {
            "usePublishWorkflowTemplate.useMutation": (_, templateId)=>{
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.template(templateId)
                });
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.templates()
                });
            }
        }["usePublishWorkflowTemplate.useMutation"]
    });
}
_s5(usePublishWorkflowTemplate, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useWorkflowRuns(templateId, status, page = 1, pageSize = 20) {
    _s6();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.runList({
            templateId,
            status
        }),
        queryFn: {
            "useWorkflowRuns.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].list(templateId, status, page, pageSize)
        }["useWorkflowRuns.useQuery"]
    });
}
_s6(useWorkflowRuns, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useWorkflowRun(runId) {
    _s7();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.run(runId),
        queryFn: {
            "useWorkflowRun.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].get(runId)
        }["useWorkflowRun.useQuery"],
        enabled: !!runId,
        refetchInterval: {
            "useWorkflowRun.useQuery": (query)=>{
                const status = query.state.data?.status;
                if (status === 'in_progress' || status === 'awaiting_input' || status === 'initializing') {
                    return 3000; // Poll every 3 seconds while running
                }
                return false;
            }
        }["useWorkflowRun.useQuery"]
    });
}
_s7(useWorkflowRun, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useWorkflowRunMessages(runId) {
    _s8();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.runMessages(runId),
        queryFn: {
            "useWorkflowRunMessages.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].getMessages(runId)
        }["useWorkflowRunMessages.useQuery"],
        enabled: !!runId
    });
}
_s8(useWorkflowRunMessages, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useWorkflowRunCheckpoints(runId) {
    _s9();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.runCheckpoints(runId),
        queryFn: {
            "useWorkflowRunCheckpoints.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowCheckpointsApi"].getForRun(runId)
        }["useWorkflowRunCheckpoints.useQuery"],
        enabled: !!runId
    });
}
_s9(useWorkflowRunCheckpoints, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useStartWorkflowRun() {
    _s10();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useStartWorkflowRun.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].start(request)
        }["useStartWorkflowRun.useMutation"],
        onSuccess: {
            "useStartWorkflowRun.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.runs()
                });
            }
        }["useStartWorkflowRun.useMutation"]
    });
}
_s10(useStartWorkflowRun, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useSendWorkflowMessage() {
    _s11();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useSendWorkflowMessage.useMutation": ({ runId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].sendMessage(runId, request)
        }["useSendWorkflowMessage.useMutation"],
        onSuccess: {
            "useSendWorkflowMessage.useMutation": (_, { runId })=>{
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.run(runId)
                });
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.runMessages(runId)
                });
            }
        }["useSendWorkflowMessage.useMutation"]
    });
}
_s11(useSendWorkflowMessage, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function usePauseWorkflowRun() {
    _s12();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "usePauseWorkflowRun.useMutation": (runId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].pause(runId)
        }["usePauseWorkflowRun.useMutation"],
        onSuccess: {
            "usePauseWorkflowRun.useMutation": (_, runId)=>{
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.run(runId)
                });
            }
        }["usePauseWorkflowRun.useMutation"]
    });
}
_s12(usePauseWorkflowRun, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useResumeWorkflowRun() {
    _s13();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useResumeWorkflowRun.useMutation": (runId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].resume(runId)
        }["useResumeWorkflowRun.useMutation"],
        onSuccess: {
            "useResumeWorkflowRun.useMutation": (_, runId)=>{
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.run(runId)
                });
            }
        }["useResumeWorkflowRun.useMutation"]
    });
}
_s13(useResumeWorkflowRun, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useCancelWorkflowRun() {
    _s14();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCancelWorkflowRun.useMutation": (runId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowRunsApi"].cancel(runId)
        }["useCancelWorkflowRun.useMutation"],
        onSuccess: {
            "useCancelWorkflowRun.useMutation": (_, runId)=>{
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.run(runId)
                });
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.runs()
                });
            }
        }["useCancelWorkflowRun.useMutation"]
    });
}
_s14(useCancelWorkflowRun, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function usePendingCheckpoints() {
    _s15();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.pendingCheckpoints(),
        queryFn: {
            "usePendingCheckpoints.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowCheckpointsApi"].getPending()
        }["usePendingCheckpoints.useQuery"],
        refetchInterval: 30000
    });
}
_s15(usePendingCheckpoints, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useRespondToCheckpoint() {
    _s16();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useRespondToCheckpoint.useMutation": ({ runId, checkpointId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["workflowCheckpointsApi"].respond(runId, checkpointId, request)
        }["useRespondToCheckpoint.useMutation"],
        onSuccess: {
            "useRespondToCheckpoint.useMutation": (_, { runId })=>{
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.run(runId)
                });
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.runCheckpoints(runId)
                });
                queryClient.invalidateQueries({
                    queryKey: workflowKeys.pendingCheckpoints()
                });
            }
        }["useRespondToCheckpoint.useMutation"]
    });
}
_s16(useRespondToCheckpoint, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/useAdmin.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "adminKeys",
    ()=>adminKeys,
    "useAdminActivity",
    ()=>useAdminActivity,
    "useAdminAgent",
    ()=>useAdminAgent,
    "useAdminAgentAnalytics",
    ()=>useAdminAgentAnalytics,
    "useAdminAgents",
    ()=>useAdminAgents,
    "useAdminAnalytics",
    ()=>useAdminAnalytics,
    "useAdminBilling",
    ()=>useAdminBilling,
    "useAdminConnection",
    ()=>useAdminConnection,
    "useAdminConnections",
    ()=>useAdminConnections,
    "useAdminExports",
    ()=>useAdminExports,
    "useAdminGroup",
    ()=>useAdminGroup,
    "useAdminGroups",
    ()=>useAdminGroups,
    "useAdminModels",
    ()=>useAdminModels,
    "useAdminOrganization",
    ()=>useAdminOrganization,
    "useAdminPolicies",
    ()=>useAdminPolicies,
    "useAdminPolicy",
    ()=>useAdminPolicy,
    "useAdminRoles",
    ()=>useAdminRoles,
    "useAdminSSO",
    ()=>useAdminSSO,
    "useAdminSharing",
    ()=>useAdminSharing,
    "useAdminUser",
    ()=>useAdminUser,
    "useAdminUserAnalytics",
    ()=>useAdminUserAnalytics,
    "useAdminUsers",
    ()=>useAdminUsers,
    "useCreateAdminPolicy",
    ()=>useCreateAdminPolicy,
    "useCreateGroup",
    ()=>useCreateGroup,
    "useCreateRole",
    ()=>useCreateRole,
    "useDeleteAdminConnection",
    ()=>useDeleteAdminConnection,
    "useDeleteAdminPolicy",
    ()=>useDeleteAdminPolicy,
    "useDeleteGroup",
    ()=>useDeleteGroup,
    "useDeleteRole",
    ()=>useDeleteRole,
    "useDeleteSSO",
    ()=>useDeleteSSO,
    "useInviteUser",
    ()=>useInviteUser,
    "useRemoveUser",
    ()=>useRemoveUser,
    "useSetDefaultModel",
    ()=>useSetDefaultModel,
    "useSyncAdminConnection",
    ()=>useSyncAdminConnection,
    "useTestSSO",
    ()=>useTestSSO,
    "useToggleAdminPolicy",
    ()=>useToggleAdminPolicy,
    "useToggleAgent",
    ()=>useToggleAgent,
    "useToggleExportFormat",
    ()=>useToggleExportFormat,
    "useToggleModel",
    ()=>useToggleModel,
    "useUpdateAdminPolicy",
    ()=>useUpdateAdminPolicy,
    "useUpdateExports",
    ()=>useUpdateExports,
    "useUpdateGroup",
    ()=>useUpdateGroup,
    "useUpdateOrganization",
    ()=>useUpdateOrganization,
    "useUpdateRole",
    ()=>useUpdateRole,
    "useUpdateSSO",
    ()=>useUpdateSSO,
    "useUpdateSharing",
    ()=>useUpdateSharing,
    "useUpdateUserRole",
    ()=>useUpdateUserRole
]);
/**
 * Admin React Query Hooks
 * 
 * Data fetching hooks for organization administration.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/admin.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature(), _s5 = __turbopack_context__.k.signature(), _s6 = __turbopack_context__.k.signature(), _s7 = __turbopack_context__.k.signature(), _s8 = __turbopack_context__.k.signature(), _s9 = __turbopack_context__.k.signature(), _s10 = __turbopack_context__.k.signature(), _s11 = __turbopack_context__.k.signature(), _s12 = __turbopack_context__.k.signature(), _s13 = __turbopack_context__.k.signature(), _s14 = __turbopack_context__.k.signature(), _s15 = __turbopack_context__.k.signature(), _s16 = __turbopack_context__.k.signature(), _s17 = __turbopack_context__.k.signature(), _s18 = __turbopack_context__.k.signature(), _s19 = __turbopack_context__.k.signature(), _s20 = __turbopack_context__.k.signature(), _s21 = __turbopack_context__.k.signature(), _s22 = __turbopack_context__.k.signature(), _s23 = __turbopack_context__.k.signature(), _s24 = __turbopack_context__.k.signature(), _s25 = __turbopack_context__.k.signature(), _s26 = __turbopack_context__.k.signature(), _s27 = __turbopack_context__.k.signature(), _s28 = __turbopack_context__.k.signature(), _s29 = __turbopack_context__.k.signature(), _s30 = __turbopack_context__.k.signature(), _s31 = __turbopack_context__.k.signature(), _s32 = __turbopack_context__.k.signature(), _s33 = __turbopack_context__.k.signature(), _s34 = __turbopack_context__.k.signature(), _s35 = __turbopack_context__.k.signature(), _s36 = __turbopack_context__.k.signature(), _s37 = __turbopack_context__.k.signature(), _s38 = __turbopack_context__.k.signature(), _s39 = __turbopack_context__.k.signature(), _s40 = __turbopack_context__.k.signature(), _s41 = __turbopack_context__.k.signature(), _s42 = __turbopack_context__.k.signature(), _s43 = __turbopack_context__.k.signature(), _s44 = __turbopack_context__.k.signature(), _s45 = __turbopack_context__.k.signature();
;
;
const adminKeys = {
    all: [
        'admin'
    ],
    // Users
    users: ()=>[
            ...adminKeys.all,
            'users'
        ],
    userList: (filters)=>[
            ...adminKeys.users(),
            'list',
            filters
        ],
    user: (id)=>[
            ...adminKeys.users(),
            'detail',
            id
        ],
    // Groups
    groups: ()=>[
            ...adminKeys.all,
            'groups'
        ],
    groupList: ()=>[
            ...adminKeys.groups(),
            'list'
        ],
    group: (id)=>[
            ...adminKeys.groups(),
            'detail',
            id
        ],
    // Workspaces
    workspaces: ()=>[
            ...adminKeys.all,
            'workspaces'
        ],
    workspaceList: (filters)=>[
            ...adminKeys.workspaces(),
            'list',
            filters
        ],
    workspace: (id)=>[
            ...adminKeys.workspaces(),
            'detail',
            id
        ],
    workspaceMembers: (id)=>[
            ...adminKeys.workspaces(),
            'members',
            id
        ],
    // Agents
    agents: ()=>[
            ...adminKeys.all,
            'agents'
        ],
    agentList: (filters)=>[
            ...adminKeys.agents(),
            'list',
            filters
        ],
    agent: (id)=>[
            ...adminKeys.agents(),
            'detail',
            id
        ],
    // Models
    models: ()=>[
            ...adminKeys.all,
            'models'
        ],
    modelList: ()=>[
            ...adminKeys.models(),
            'list'
        ],
    // Policies
    policies: ()=>[
            ...adminKeys.all,
            'policies'
        ],
    policyList: (filters)=>[
            ...adminKeys.policies(),
            'list',
            filters
        ],
    policy: (id)=>[
            ...adminKeys.policies(),
            'detail',
            id
        ],
    // Roles
    roles: ()=>[
            ...adminKeys.all,
            'roles'
        ],
    roleList: ()=>[
            ...adminKeys.roles(),
            'list'
        ],
    // Connections
    connections: ()=>[
            ...adminKeys.all,
            'connections'
        ],
    connectionList: ()=>[
            ...adminKeys.connections(),
            'list'
        ],
    connection: (id)=>[
            ...adminKeys.connections(),
            'detail',
            id
        ],
    // SSO
    sso: ()=>[
            ...adminKeys.all,
            'sso'
        ],
    // Sharing
    sharing: ()=>[
            ...adminKeys.all,
            'sharing'
        ],
    // Exports
    exports: ()=>[
            ...adminKeys.all,
            'exports'
        ],
    // Activity
    activity: ()=>[
            ...adminKeys.all,
            'activity'
        ],
    activityList: (filters)=>[
            ...adminKeys.activity(),
            'list',
            filters
        ],
    // Analytics
    analytics: ()=>[
            ...adminKeys.all,
            'analytics'
        ],
    analyticsOverview: (period)=>[
            ...adminKeys.analytics(),
            'overview',
            period
        ],
    analyticsAgents: (period)=>[
            ...adminKeys.analytics(),
            'agents',
            period
        ],
    analyticsUsers: (period)=>[
            ...adminKeys.analytics(),
            'users',
            period
        ],
    // Billing
    billing: ()=>[
            ...adminKeys.all,
            'billing'
        ],
    // Organization
    organization: ()=>[
            ...adminKeys.all,
            'organization'
        ]
};
function useAdminUsers(filters, page = 1, pageSize = 20) {
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.userList(filters),
        queryFn: {
            "useAdminUsers.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminUsersApi"].list(page, pageSize, filters)
        }["useAdminUsers.useQuery"]
    });
}
_s(useAdminUsers, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAdminUser(userId) {
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.user(userId),
        queryFn: {
            "useAdminUser.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminUsersApi"].get(userId)
        }["useAdminUser.useQuery"],
        enabled: !!userId
    });
}
_s1(useAdminUser, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useInviteUser() {
    _s2();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useInviteUser.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminUsersApi"].invite(request)
        }["useInviteUser.useMutation"],
        onSuccess: {
            "useInviteUser.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.users()
                });
            }
        }["useInviteUser.useMutation"]
    });
}
_s2(useInviteUser, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useUpdateUserRole() {
    _s3();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateUserRole.useMutation": ({ userId, role })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminUsersApi"].updateRole(userId, role)
        }["useUpdateUserRole.useMutation"],
        onSuccess: {
            "useUpdateUserRole.useMutation": (_, { userId })=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.user(userId)
                });
                queryClient.invalidateQueries({
                    queryKey: adminKeys.users()
                });
            }
        }["useUpdateUserRole.useMutation"]
    });
}
_s3(useUpdateUserRole, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useRemoveUser() {
    _s4();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useRemoveUser.useMutation": (userId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminUsersApi"].remove(userId)
        }["useRemoveUser.useMutation"],
        onSuccess: {
            "useRemoveUser.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.users()
                });
            }
        }["useRemoveUser.useMutation"]
    });
}
_s4(useRemoveUser, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAdminGroups() {
    _s5();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.groupList(),
        queryFn: {
            "useAdminGroups.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].list()
        }["useAdminGroups.useQuery"]
    });
}
_s5(useAdminGroups, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAdminGroup(groupId) {
    _s6();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.group(groupId),
        queryFn: {
            "useAdminGroup.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].get(groupId)
        }["useAdminGroup.useQuery"],
        enabled: !!groupId
    });
}
_s6(useAdminGroup, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useCreateGroup() {
    _s7();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCreateGroup.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].create(request)
        }["useCreateGroup.useMutation"],
        onSuccess: {
            "useCreateGroup.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.groups()
                });
            }
        }["useCreateGroup.useMutation"]
    });
}
_s7(useCreateGroup, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useUpdateGroup() {
    _s8();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateGroup.useMutation": ({ groupId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].update(groupId, request)
        }["useUpdateGroup.useMutation"],
        onSuccess: {
            "useUpdateGroup.useMutation": (_, { groupId })=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.group(groupId)
                });
                queryClient.invalidateQueries({
                    queryKey: adminKeys.groups()
                });
            }
        }["useUpdateGroup.useMutation"]
    });
}
_s8(useUpdateGroup, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDeleteGroup() {
    _s9();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDeleteGroup.useMutation": (groupId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminGroupsApi"].delete(groupId)
        }["useDeleteGroup.useMutation"],
        onSuccess: {
            "useDeleteGroup.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.groups()
                });
            }
        }["useDeleteGroup.useMutation"]
    });
}
_s9(useDeleteGroup, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAdminAgents(filters, page = 1, pageSize = 50) {
    _s10();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.agentList(filters),
        queryFn: {
            "useAdminAgents.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAgentsApi"].list(page, pageSize, filters)
        }["useAdminAgents.useQuery"]
    });
}
_s10(useAdminAgents, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAdminAgent(agentId) {
    _s11();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.agent(agentId),
        queryFn: {
            "useAdminAgent.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAgentsApi"].get(agentId)
        }["useAdminAgent.useQuery"],
        enabled: !!agentId
    });
}
_s11(useAdminAgent, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useToggleAgent() {
    _s12();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useToggleAgent.useMutation": ({ agentId, enabled })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAgentsApi"].toggle(agentId, enabled)
        }["useToggleAgent.useMutation"],
        onSuccess: {
            "useToggleAgent.useMutation": (_, { agentId })=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.agent(agentId)
                });
                queryClient.invalidateQueries({
                    queryKey: adminKeys.agents()
                });
            }
        }["useToggleAgent.useMutation"]
    });
}
_s12(useToggleAgent, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAdminModels() {
    _s13();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.modelList(),
        queryFn: {
            "useAdminModels.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminModelsApi"].list()
        }["useAdminModels.useQuery"]
    });
}
_s13(useAdminModels, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useToggleModel() {
    _s14();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useToggleModel.useMutation": ({ modelId, enabled })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminModelsApi"].toggle(modelId, enabled)
        }["useToggleModel.useMutation"],
        onSuccess: {
            "useToggleModel.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.models()
                });
            }
        }["useToggleModel.useMutation"]
    });
}
_s14(useToggleModel, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useSetDefaultModel() {
    _s15();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useSetDefaultModel.useMutation": (modelId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminModelsApi"].setDefault(modelId)
        }["useSetDefaultModel.useMutation"],
        onSuccess: {
            "useSetDefaultModel.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.models()
                });
            }
        }["useSetDefaultModel.useMutation"]
    });
}
_s15(useSetDefaultModel, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAdminPolicies(filters, page = 1, pageSize = 20) {
    _s16();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.policyList(filters),
        queryFn: {
            "useAdminPolicies.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].list(page, pageSize, filters)
        }["useAdminPolicies.useQuery"]
    });
}
_s16(useAdminPolicies, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAdminPolicy(policyId) {
    _s17();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.policy(policyId),
        queryFn: {
            "useAdminPolicy.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].get(policyId)
        }["useAdminPolicy.useQuery"],
        enabled: !!policyId
    });
}
_s17(useAdminPolicy, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useCreateAdminPolicy() {
    _s18();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCreateAdminPolicy.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].create(request)
        }["useCreateAdminPolicy.useMutation"],
        onSuccess: {
            "useCreateAdminPolicy.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.policies()
                });
            }
        }["useCreateAdminPolicy.useMutation"]
    });
}
_s18(useCreateAdminPolicy, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useUpdateAdminPolicy() {
    _s19();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateAdminPolicy.useMutation": ({ policyId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].update(policyId, request)
        }["useUpdateAdminPolicy.useMutation"],
        onSuccess: {
            "useUpdateAdminPolicy.useMutation": (_, { policyId })=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.policy(policyId)
                });
                queryClient.invalidateQueries({
                    queryKey: adminKeys.policies()
                });
            }
        }["useUpdateAdminPolicy.useMutation"]
    });
}
_s19(useUpdateAdminPolicy, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDeleteAdminPolicy() {
    _s20();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDeleteAdminPolicy.useMutation": (policyId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].delete(policyId)
        }["useDeleteAdminPolicy.useMutation"],
        onSuccess: {
            "useDeleteAdminPolicy.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.policies()
                });
            }
        }["useDeleteAdminPolicy.useMutation"]
    });
}
_s20(useDeleteAdminPolicy, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useToggleAdminPolicy() {
    _s21();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useToggleAdminPolicy.useMutation": ({ policyId, active })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminPoliciesApi"].toggle(policyId, active)
        }["useToggleAdminPolicy.useMutation"],
        onSuccess: {
            "useToggleAdminPolicy.useMutation": (_, { policyId })=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.policy(policyId)
                });
                queryClient.invalidateQueries({
                    queryKey: adminKeys.policies()
                });
            }
        }["useToggleAdminPolicy.useMutation"]
    });
}
_s21(useToggleAdminPolicy, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAdminRoles() {
    _s22();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.roleList(),
        queryFn: {
            "useAdminRoles.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminRolesApi"].list()
        }["useAdminRoles.useQuery"]
    });
}
_s22(useAdminRoles, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useCreateRole() {
    _s23();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useCreateRole.useMutation": (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminRolesApi"].create(request)
        }["useCreateRole.useMutation"],
        onSuccess: {
            "useCreateRole.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.roles()
                });
            }
        }["useCreateRole.useMutation"]
    });
}
_s23(useCreateRole, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useUpdateRole() {
    _s24();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateRole.useMutation": ({ roleId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminRolesApi"].update(roleId, request)
        }["useUpdateRole.useMutation"],
        onSuccess: {
            "useUpdateRole.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.roles()
                });
            }
        }["useUpdateRole.useMutation"]
    });
}
_s24(useUpdateRole, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDeleteRole() {
    _s25();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDeleteRole.useMutation": (roleId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminRolesApi"].delete(roleId)
        }["useDeleteRole.useMutation"],
        onSuccess: {
            "useDeleteRole.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.roles()
                });
            }
        }["useDeleteRole.useMutation"]
    });
}
_s25(useDeleteRole, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAdminConnections() {
    _s26();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.connectionList(),
        queryFn: {
            "useAdminConnections.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminConnectionsApi"].list()
        }["useAdminConnections.useQuery"]
    });
}
_s26(useAdminConnections, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAdminConnection(connectionId) {
    _s27();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.connection(connectionId),
        queryFn: {
            "useAdminConnection.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminConnectionsApi"].get(connectionId)
        }["useAdminConnection.useQuery"],
        enabled: !!connectionId
    });
}
_s27(useAdminConnection, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useDeleteAdminConnection() {
    _s28();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDeleteAdminConnection.useMutation": (connectionId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminConnectionsApi"].delete(connectionId)
        }["useDeleteAdminConnection.useMutation"],
        onSuccess: {
            "useDeleteAdminConnection.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.connections()
                });
            }
        }["useDeleteAdminConnection.useMutation"]
    });
}
_s28(useDeleteAdminConnection, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useSyncAdminConnection() {
    _s29();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useSyncAdminConnection.useMutation": (connectionId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminConnectionsApi"].sync(connectionId)
        }["useSyncAdminConnection.useMutation"],
        onSuccess: {
            "useSyncAdminConnection.useMutation": (_, connectionId)=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.connection(connectionId)
                });
            }
        }["useSyncAdminConnection.useMutation"]
    });
}
_s29(useSyncAdminConnection, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAdminSSO() {
    _s30();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.sso(),
        queryFn: {
            "useAdminSSO.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSSOApi"].get()
        }["useAdminSSO.useQuery"]
    });
}
_s30(useAdminSSO, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useUpdateSSO() {
    _s31();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateSSO.useMutation": (config)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSSOApi"].update(config)
        }["useUpdateSSO.useMutation"],
        onSuccess: {
            "useUpdateSSO.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.sso()
                });
            }
        }["useUpdateSSO.useMutation"]
    });
}
_s31(useUpdateSSO, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useDeleteSSO() {
    _s32();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useDeleteSSO.useMutation": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSSOApi"].delete()
        }["useDeleteSSO.useMutation"],
        onSuccess: {
            "useDeleteSSO.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.sso()
                });
            }
        }["useDeleteSSO.useMutation"]
    });
}
_s32(useDeleteSSO, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useTestSSO() {
    _s33();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useTestSSO.useMutation": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSSOApi"].test()
        }["useTestSSO.useMutation"]
    });
}
_s33(useTestSSO, "wwwtpB20p0aLiHIvSy5P98MwIUg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAdminSharing() {
    _s34();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.sharing(),
        queryFn: {
            "useAdminSharing.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSharingApi"].get()
        }["useAdminSharing.useQuery"]
    });
}
_s34(useAdminSharing, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useUpdateSharing() {
    _s35();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateSharing.useMutation": (settings)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminSharingApi"].update(settings)
        }["useUpdateSharing.useMutation"],
        onSuccess: {
            "useUpdateSharing.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.sharing()
                });
            }
        }["useUpdateSharing.useMutation"]
    });
}
_s35(useUpdateSharing, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAdminExports() {
    _s36();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.exports(),
        queryFn: {
            "useAdminExports.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminExportsApi"].get()
        }["useAdminExports.useQuery"]
    });
}
_s36(useAdminExports, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useUpdateExports() {
    _s37();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateExports.useMutation": (settings)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminExportsApi"].update(settings)
        }["useUpdateExports.useMutation"],
        onSuccess: {
            "useUpdateExports.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.exports()
                });
            }
        }["useUpdateExports.useMutation"]
    });
}
_s37(useUpdateExports, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useToggleExportFormat() {
    _s38();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useToggleExportFormat.useMutation": ({ formatId, enabled })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminExportsApi"].toggleFormat(formatId, enabled)
        }["useToggleExportFormat.useMutation"],
        onSuccess: {
            "useToggleExportFormat.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.exports()
                });
            }
        }["useToggleExportFormat.useMutation"]
    });
}
_s38(useToggleExportFormat, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
function useAdminActivity(filters, page = 1, pageSize = 50) {
    _s39();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.activityList(filters),
        queryFn: {
            "useAdminActivity.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminActivityApi"].list(page, pageSize, filters)
        }["useAdminActivity.useQuery"]
    });
}
_s39(useAdminActivity, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAdminAnalytics(period) {
    _s40();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.analyticsOverview(period),
        queryFn: {
            "useAdminAnalytics.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAnalyticsApi"].getOverview(period)
        }["useAdminAnalytics.useQuery"],
        staleTime: 5 * 60 * 1000
    });
}
_s40(useAdminAnalytics, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAdminAgentAnalytics(period) {
    _s41();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.analyticsAgents(period),
        queryFn: {
            "useAdminAgentAnalytics.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAnalyticsApi"].getAgentAnalytics(period)
        }["useAdminAgentAnalytics.useQuery"],
        staleTime: 5 * 60 * 1000
    });
}
_s41(useAdminAgentAnalytics, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAdminUserAnalytics(period) {
    _s42();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.analyticsUsers(period),
        queryFn: {
            "useAdminUserAnalytics.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminAnalyticsApi"].getUserAnalytics(period)
        }["useAdminUserAnalytics.useQuery"],
        staleTime: 5 * 60 * 1000
    });
}
_s42(useAdminUserAnalytics, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAdminBilling() {
    _s43();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.billing(),
        queryFn: {
            "useAdminBilling.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminBillingApi"].get()
        }["useAdminBilling.useQuery"]
    });
}
_s43(useAdminBilling, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useAdminOrganization() {
    _s44();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.organization(),
        queryFn: {
            "useAdminOrganization.useQuery": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminOrganizationApi"].get()
        }["useAdminOrganization.useQuery"]
    });
}
_s44(useAdminOrganization, "4ZpngI1uv+Uo3WQHEZmTQ5FNM+k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQuery"]
    ];
});
function useUpdateOrganization() {
    _s45();
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: {
            "useUpdateOrganization.useMutation": (updates)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["adminOrganizationApi"].update(updates)
        }["useUpdateOrganization.useMutation"],
        onSuccess: {
            "useUpdateOrganization.useMutation": ()=>{
                queryClient.invalidateQueries({
                    queryKey: adminKeys.organization()
                });
            }
        }["useUpdateOrganization.useMutation"]
    });
}
_s45(useUpdateOrganization, "YK0wzM21ECnncaq5SECwU+/SVdQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useQueryClient"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMutation"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/workspace/src/hooks/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Cyrenza React Query Hooks
 * 
 * Unified export for all data fetching hooks.
 * 
 * @example
 * import { useAgents, useVaultFiles, useBilling } from '@/hooks';
 * 
 * const { data: agents } = useAgents();
 * const { data: files } = useVaultFiles(folderId);
 */ // =============================================================================
// AGENTS
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useAgents.ts [app-client] (ecmascript)");
// Agents Data Hook (Hybrid: React Query + Zustand UI)
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgentsData$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useAgentsData.ts [app-client] (ecmascript)");
// =============================================================================
// VAULT
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useVault.ts [app-client] (ecmascript)");
// Vault Data Hook (Hybrid: React Query + Zustand UI)
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVaultData$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useVaultData.ts [app-client] (ecmascript)");
// =============================================================================
// BILLING
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useBilling.ts [app-client] (ecmascript)");
// Billing Data Hook (Hybrid: React Query + Zustand UI)
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBillingData$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useBillingData.ts [app-client] (ecmascript)");
// =============================================================================
// WORKSPACES
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useWorkspaces.ts [app-client] (ecmascript)");
// Workspaces Data Hook (Hybrid: React Query + Zustand UI)
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspacesData$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useWorkspacesData.ts [app-client] (ecmascript)");
// =============================================================================
// GOVERNANCE
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useGovernance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useGovernance.ts [app-client] (ecmascript)");
// =============================================================================
// WORKFLOWS
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkflows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useWorkflows.ts [app-client] (ecmascript)");
// =============================================================================
// ADMIN
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAdmin$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useAdmin.ts [app-client] (ecmascript)");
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
]);

//# sourceMappingURL=apps_workspace_src_hooks_c12eb68f._.js.map