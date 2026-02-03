module.exports = [
"[project]/apps/workspace/src/hooks/useAgents.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/agents.ts [app-ssr] (ecmascript)");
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
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.list({
            industry
        }),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentsApi"].list(industry, page, pageSize)
    });
}
function useAgent(agentId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.detail(agentId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentsApi"].get(agentId),
        enabled: !!agentId
    });
}
function useAgentCatalog() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.catalog(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentsApi"].list(undefined, 1, 100),
        staleTime: 10 * 60 * 1000
    });
}
function useAgentIndustries() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.industries(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentsApi"].listIndustries(),
        staleTime: 10 * 60 * 1000
    });
}
function useAgentsByIndustry(industry) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.list({
            industry
        }),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentsApi"].getByIndustry(industry),
        enabled: !!industry
    });
}
function useAsyncJob(jobId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: agentKeys.job(jobId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentsApi"].getExecution(jobId),
        enabled: !!jobId,
        refetchInterval: (query)=>{
            // Poll while job is running
            const status = query.state.data?.status;
            if (status === 'pending' || status === 'running') {
                return 2000; // Poll every 2 seconds
            }
            return false; // Stop polling when complete
        }
    });
}
function useExecuteAgent() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ agentId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentsApi"].execute(agentId, request),
        onSuccess: ()=>{
            // Invalidate job queries to pick up new execution
            queryClient.invalidateQueries({
                queryKey: agentKeys.jobs()
            });
        }
    });
}
function useCancelJob() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (jobId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentsApi"].cancelExecution(jobId),
        onSuccess: (_, jobId)=>{
            queryClient.invalidateQueries({
                queryKey: agentKeys.job(jobId)
            });
        }
    });
}
function useRetryJob() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (jobId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentsApi"].retryExecution(jobId),
        onSuccess: (_, jobId)=>{
            queryClient.invalidateQueries({
                queryKey: agentKeys.job(jobId)
            });
        }
    });
}
function useSearchAgents(query, industry) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: [
            ...agentKeys.all,
            'search',
            query,
            industry
        ],
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$agents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentsApi"].search(query, industry),
        enabled: query.length >= 2
    });
}
}),
"[project]/apps/workspace/src/hooks/useAgentsData.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useAgents.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsUIStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/agents/agentsUIStore.ts [app-ssr] (ecmascript)");
;
;
;
;
function useAgentsData() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    // ---------------------------------------------------------------------------
    // SERVER STATE (React Query)
    // ---------------------------------------------------------------------------
    const { data: agentsData, isLoading: isLoadingAgents, error: agentsError, refetch: refetchAgents } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAgents"])();
    const { data: catalogData, isLoading: isLoadingCatalog } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAgentCatalog"])();
    const { data: industriesData } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAgentIndustries"])();
    // ---------------------------------------------------------------------------
    // CLIENT STATE (Zustand UI Store)
    // ---------------------------------------------------------------------------
    const { currentView, setCurrentView, industryFilter, setIndustryFilter, searchQuery, setSearchQuery, agentFilter, setAgentFilter, selectedAgentId, selectAgent, expandedAgentIds, toggleAgentExpanded, showAgentDetail, detailAgentId, openAgentDetail, closeAgentDetail, showExecuteModal, executingAgentId, executeInput, openExecuteModal, closeExecuteModal, setExecuteInput, updateExecuteInput, clearExecuteInput, activeJobs, addJob, updateJobProgress, updateJobStatus, removeJob, clearCompletedJobs, showJobsPanel, toggleJobsPanel, setShowJobsPanel, catalogFilters, setCatalogFilters, clearCatalogFilters, showCancelJobModal, cancellingJobId, openCancelJobModal, closeCancelJobModal, isExecuting, setIsExecuting, isCancelling, setIsCancelling } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$agents$2f$agentsUIStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAgentsUIStore"])();
    // ---------------------------------------------------------------------------
    // MUTATIONS
    // ---------------------------------------------------------------------------
    const executeMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useExecuteAgent"])();
    const cancelMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCancelJob"])();
    // Fetch single agent details when detail panel is open
    const { data: detailAgent } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAgent"])(detailAgentId || '');
    // ---------------------------------------------------------------------------
    // COMPUTED DATA
    // ---------------------------------------------------------------------------
    const agents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const items = agentsData?.items || catalogData?.items || [];
        return items.map((agent)=>({
                id: agent.id,
                name: agent.name,
                description: agent.description,
                industry: agent.industry,
                capabilities: agent.capabilities || [],
                status: agent.status || 'available',
                avatar: agent.avatar_url,
                gradient: undefined,
                isFavorite: false
            }));
    }, [
        agentsData,
        catalogData
    ]);
    const industries = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return industriesData?.items || [];
    }, [
        industriesData
    ]);
    // Filter agents
    const filteredAgents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        let filtered = [
            ...agents
        ];
        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter((agent)=>agent.name.toLowerCase().includes(query) || agent.description?.toLowerCase().includes(query) || agent.capabilities.some((c)=>c.toLowerCase().includes(query)));
        }
        // Industry filter
        if (industryFilter) {
            filtered = filtered.filter((agent)=>agent.industry === industryFilter);
        }
        // Status filter
        if (agentFilter !== 'all') {
            filtered = filtered.filter((agent)=>{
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
            });
        }
        // Catalog filters
        if (catalogFilters.industry.length > 0) {
            filtered = filtered.filter((agent)=>catalogFilters.industry.includes(agent.industry));
        }
        if (catalogFilters.capability.length > 0) {
            filtered = filtered.filter((agent)=>agent.capabilities.some((c)=>catalogFilters.capability.includes(c)));
        }
        if (catalogFilters.status.length > 0) {
            filtered = filtered.filter((agent)=>catalogFilters.status.includes(agent.status));
        }
        return filtered;
    }, [
        agents,
        searchQuery,
        industryFilter,
        agentFilter,
        catalogFilters
    ]);
    // Agents by industry
    const agentsByIndustry = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const grouped = {};
        for (const agent of agents){
            if (!grouped[agent.industry]) {
                grouped[agent.industry] = [];
            }
            grouped[agent.industry].push(agent);
        }
        return grouped;
    }, [
        agents
    ]);
    // Selected agent
    const selectedAgent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return agents.find((a)=>a.id === selectedAgentId) || null;
    }, [
        agents,
        selectedAgentId
    ]);
    // Active jobs list
    const activeJobsList = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return Array.from(activeJobs.values());
    }, [
        activeJobs
    ]);
    // Running jobs count
    const runningJobsCount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return activeJobsList.filter((j)=>j.status === 'running' || j.status === 'queued').length;
    }, [
        activeJobsList
    ]);
    // ---------------------------------------------------------------------------
    // ACTIONS
    // ---------------------------------------------------------------------------
    const executeAgent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (agentId, input)=>{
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
    }, [
        executeMutation,
        executeInput,
        setIsExecuting,
        addJob,
        removeJob,
        updateJobStatus,
        closeExecuteModal,
        clearExecuteInput
    ]);
    const cancelJob = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (jobId)=>{
        setIsCancelling(true);
        try {
            await cancelMutation.mutateAsync(jobId);
            updateJobStatus(jobId, 'cancelled');
            closeCancelJobModal();
        } finally{
            setIsCancelling(false);
        }
    }, [
        cancelMutation,
        setIsCancelling,
        updateJobStatus,
        closeCancelJobModal
    ]);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        refetchAgents();
        queryClient.invalidateQueries({
            queryKey: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["agentKeys"].all
        });
    }, [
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
}),
"[project]/apps/workspace/src/hooks/useVault.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/vault.ts [app-ssr] (ecmascript)");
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
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.fileList(folderId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].listFiles(folderId, page, pageSize)
    });
}
function useVaultFile(fileId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.file(fileId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].getFile(fileId),
        enabled: !!fileId
    });
}
function useFileProcessingStatus(fileId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.fileStatus(fileId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].getFile(fileId),
        enabled: !!fileId,
        refetchInterval: (query)=>{
            // Poll while processing
            const status = query.state.data?.processing_status;
            if (status === 'pending' || status === 'processing') {
                return 3000; // Poll every 3 seconds
            }
            return false;
        }
    });
}
function useVaultFolders(parentId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.folderList(parentId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].listFolders(parentId)
    });
}
function useVaultFolder(folderId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.folder(folderId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].getFolder(folderId),
        enabled: !!folderId
    });
}
function useFolderContents(folderId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.folderContents(folderId),
        queryFn: async ()=>{
            const [files, folders] = await Promise.all([
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].listFiles(folderId),
                __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].listFolders(folderId)
            ]);
            return {
                files: files.items,
                folders: folders.folders
            };
        },
        enabled: !!folderId
    });
}
function useVaultReviews(page = 1, pageSize = 20) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.reviewList(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].listReviews(page, pageSize)
    });
}
function useVaultReview(reviewId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.review(reviewId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].getReview(reviewId),
        enabled: !!reviewId,
        refetchInterval: (query)=>{
            const status = query.state.data?.status;
            if (status === 'pending' || status === 'processing') {
                return 2000;
            }
            return false;
        }
    });
}
function useUploadFile() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ file, folderId, onProgress })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].uploadFile(file, folderId, undefined, onProgress),
        onSuccess: (_, { folderId })=>{
            queryClient.invalidateQueries({
                queryKey: vaultKeys.fileList(folderId)
            });
            queryClient.invalidateQueries({
                queryKey: vaultKeys.folderContents(folderId || '')
            });
        }
    });
}
function useUploadFiles() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ files, folderId, onProgress })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].uploadFiles(files, folderId, onProgress),
        onSuccess: (_, { folderId })=>{
            queryClient.invalidateQueries({
                queryKey: vaultKeys.fileList(folderId)
            });
        }
    });
}
function useDeleteFile() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (fileId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].deleteFile(fileId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: vaultKeys.files()
            });
        }
    });
}
function useMoveFile() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ fileId, folderId })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].moveFile(fileId, folderId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: vaultKeys.files()
            });
            queryClient.invalidateQueries({
                queryKey: vaultKeys.folders()
            });
        }
    });
}
function useCreateFolder() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].createFolder(request),
        onSuccess: (_, request)=>{
            queryClient.invalidateQueries({
                queryKey: vaultKeys.folderList(request.parent_id)
            });
        }
    });
}
function useRenameFolder() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ folderId, name })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].renameFolder(folderId, name),
        onSuccess: (_, { folderId })=>{
            queryClient.invalidateQueries({
                queryKey: vaultKeys.folder(folderId)
            });
            queryClient.invalidateQueries({
                queryKey: vaultKeys.folders()
            });
        }
    });
}
function useDeleteFolder() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (folderId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].deleteFolder(folderId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: vaultKeys.folders()
            });
        }
    });
}
function useStartReview() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].startReview(request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: vaultKeys.reviews()
            });
        }
    });
}
function useDeleteReview() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (reviewId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].deleteReview(reviewId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: vaultKeys.reviews()
            });
        }
    });
}
function useVaultSearch(query, options) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: vaultKeys.search(query),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$vault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultApi"].search({
                query,
                ...options
            }),
        enabled: query.length >= 2
    });
}
}),
"[project]/apps/workspace/src/hooks/useVaultData.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useVault.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultUIStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/vault/vaultUIStore.ts [app-ssr] (ecmascript)");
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
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    // ---------------------------------------------------------------------------
    // SERVER STATE (React Query)
    // ---------------------------------------------------------------------------
    // Fetch folders
    const { data: foldersData, isLoading: isFoldersLoading, error: foldersError, refetch: refetchFolders } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useVaultFolders"])();
    // Fetch files for current folder
    const { data: filesData, isLoading: isFilesLoading, error: filesError, refetch: refetchFiles } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useVaultFiles"])(folderId);
    // ---------------------------------------------------------------------------
    // CLIENT STATE (Zustand UI Store)
    // ---------------------------------------------------------------------------
    const { currentFolderId, setCurrentFolder, selectedFileIds, selectedFolderIds, selectFile, deselectFile, toggleFileSelection, clearSelection, selectAll, isDragging, setDragging, dragTarget, setDragTarget, uploads, addUpload, updateUploadProgress, setUploadStatus, removeUpload, viewMode, setViewMode, sortBy, setSortBy, sortOrder, setSortOrder, searchQuery, setSearchQuery, showNewFolderModal, openNewFolderModal, closeNewFolderModal, showRenameModal, renamingItemId, openRenameModal, closeRenameModal, showDeleteConfirm, deletingItemIds, openDeleteConfirm, closeDeleteConfirm, breadcrumb, setBreadcrumb } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$vault$2f$vaultUIStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useVaultUIStore"])();
    // ---------------------------------------------------------------------------
    // MUTATIONS
    // ---------------------------------------------------------------------------
    const createFolderMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCreateFolder"])();
    const renameFolderMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRenameFolder"])();
    const deleteFolderMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useDeleteFolder"])();
    const uploadFileMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useUploadFile"])();
    const deleteFileMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useDeleteFile"])();
    const moveFileMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMoveFile"])();
    // ---------------------------------------------------------------------------
    // ADAPTED DATA
    // ---------------------------------------------------------------------------
    const folders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return (foldersData?.folders || []).map(adaptFolder);
    }, [
        foldersData
    ]);
    const files = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return (filesData?.items || []).map(adaptFile);
    }, [
        filesData
    ]);
    const rootFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return folders.filter((f)=>!f.parent_id);
    }, [
        folders
    ]);
    // Filter folders by search query
    const filteredFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!searchQuery) return rootFolders;
        const query = searchQuery.toLowerCase();
        return rootFolders.filter((f)=>f.name.toLowerCase().includes(query));
    }, [
        rootFolders,
        searchQuery
    ]);
    // Sort files
    const sortedFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const sorted = [
            ...files
        ];
        sorted.sort((a, b)=>{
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
        });
        return sorted;
    }, [
        files,
        sortBy,
        sortOrder
    ]);
    // ---------------------------------------------------------------------------
    // ACTIONS
    // ---------------------------------------------------------------------------
    const navigateToFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((folder)=>{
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
    }, [
        setCurrentFolder,
        setBreadcrumb,
        breadcrumb,
        clearSelection
    ]);
    const navigateUp = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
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
    }, [
        breadcrumb,
        setCurrentFolder,
        setBreadcrumb,
        clearSelection
    ]);
    const createFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (name, parentId)=>{
        await createFolderMutation.mutateAsync({
            name,
            parent_id: parentId
        });
        closeNewFolderModal();
    }, [
        createFolderMutation,
        closeNewFolderModal
    ]);
    const renameFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (folderId, newName)=>{
        await renameFolderMutation.mutateAsync({
            folderId,
            name: newName
        });
        closeRenameModal();
    }, [
        renameFolderMutation,
        closeRenameModal
    ]);
    const deleteFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (folderId)=>{
        await deleteFolderMutation.mutateAsync(folderId);
        closeDeleteConfirm();
    }, [
        deleteFolderMutation,
        closeDeleteConfirm
    ]);
    const uploadFile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (file, targetFolderId)=>{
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
                onProgress: (progress)=>{
                    updateUploadProgress(tempId, progress);
                }
            });
            setUploadStatus(tempId, 'completed');
            // Remove after delay
            setTimeout(()=>removeUpload(tempId), 2000);
        } catch (error) {
            setUploadStatus(tempId, 'error', error.message);
        }
    }, [
        addUpload,
        uploadFileMutation,
        currentFolderId,
        updateUploadProgress,
        setUploadStatus,
        removeUpload
    ]);
    const uploadFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (files, targetFolderId)=>{
        for (const file of files){
            await uploadFile(file, targetFolderId);
        }
    }, [
        uploadFile
    ]);
    const deleteFile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (fileId)=>{
        await deleteFileMutation.mutateAsync(fileId);
        deselectFile(fileId);
    }, [
        deleteFileMutation,
        deselectFile
    ]);
    const deleteSelectedFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const fileIds = Array.from(selectedFileIds);
        for (const fileId of fileIds){
            await deleteFileMutation.mutateAsync(fileId);
        }
        clearSelection();
        closeDeleteConfirm();
    }, [
        selectedFileIds,
        deleteFileMutation,
        clearSelection,
        closeDeleteConfirm
    ]);
    const moveFile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (fileId, targetFolderId)=>{
        await moveFileMutation.mutateAsync({
            fileId,
            folderId: targetFolderId
        });
    }, [
        moveFileMutation
    ]);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        refetchFolders();
        refetchFiles();
    }, [
        refetchFolders,
        refetchFiles
    ]);
    const invalidateVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        queryClient.invalidateQueries({
            queryKey: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["vaultKeys"].all
        });
    }, [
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
}),
"[project]/apps/workspace/src/hooks/useBilling.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/billing.ts [app-ssr] (ecmascript)");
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
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.subscription(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].getSubscription(),
        staleTime: 5 * 60 * 1000
    });
}
function useUsage() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.usage(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].getUsage(),
        staleTime: 60 * 1000
    });
}
function useUsageHistory(months = 6) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.usageHistory(months),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].getUsageHistory(months),
        staleTime: 10 * 60 * 1000
    });
}
function usePricing() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.pricing(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].getPricing(),
        staleTime: 30 * 60 * 1000
    });
}
function useInvoicePreview() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.invoicePreview(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].getInvoicePreview(),
        staleTime: 5 * 60 * 1000
    });
}
function useInvoices(page = 1, pageSize = 20) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: [
            ...billingKeys.invoices(),
            page,
            pageSize
        ],
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].listInvoices(page, pageSize)
    });
}
function usePaymentMethods() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: billingKeys.paymentMethods(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].listPaymentMethods()
    });
}
function useCreateSubscription() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].createSubscription(request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: billingKeys.subscription()
            });
            queryClient.invalidateQueries({
                queryKey: billingKeys.usage()
            });
        }
    });
}
function useUpgradeSubscription() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (planId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].upgradeSubscription(planId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: billingKeys.subscription()
            });
        }
    });
}
function useCancelSubscription() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (immediate)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].cancelSubscription(immediate),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: billingKeys.subscription()
            });
        }
    });
}
function useGetPortalUrl() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (returnUrl)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].getPortalUrl(returnUrl)
    });
}
function useAddPaymentMethod() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].addPaymentMethod()
    });
}
function useConfirmPaymentMethod() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ paymentMethodId, setDefault = true })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].confirmPaymentMethod(paymentMethodId, setDefault),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: billingKeys.paymentMethods()
            });
        }
    });
}
function useSetDefaultPaymentMethod() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (paymentMethodId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].setDefaultPaymentMethod(paymentMethodId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: billingKeys.paymentMethods()
            });
        }
    });
}
function useRemovePaymentMethod() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (paymentMethodId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].removePaymentMethod(paymentMethodId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: billingKeys.paymentMethods()
            });
        }
    });
}
function useDownloadInvoice() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: async (invoiceId)=>{
            const blob = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$billing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingApi"].downloadInvoice(invoiceId);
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
    });
}
}),
"[project]/apps/workspace/src/hooks/useBillingData.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useBilling.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$billing$2f$billingUIStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/billing/billingUIStore.ts [app-ssr] (ecmascript)");
;
;
;
;
function useBillingData() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    // ---------------------------------------------------------------------------
    // SERVER STATE (React Query)
    // ---------------------------------------------------------------------------
    const { data: subscription, isLoading: isLoadingSubscription, error: subscriptionError, refetch: refetchSubscription } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useSubscription"])();
    const { data: usage, isLoading: isLoadingUsage, error: usageError } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useUsage"])();
    const { data: pricing, isLoading: isLoadingPricing } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePricing"])();
    const { data: invoices, isLoading: isLoadingInvoices } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useInvoices"])();
    const { data: paymentMethods, isLoading: isLoadingPaymentMethods } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePaymentMethods"])();
    // ---------------------------------------------------------------------------
    // CLIENT STATE (Zustand UI Store)
    // ---------------------------------------------------------------------------
    const { activeTab, setActiveTab, selectedPlanId, selectPlan, billingInterval, setBillingInterval, showPlanCompare, setShowPlanCompare, showChangePlanModal, openChangePlanModal, closeChangePlanModal, showCancelModal, openCancelModal, closeCancelModal, showAddPaymentModal, openAddPaymentModal, closeAddPaymentModal, showConfirmUpgrade, openConfirmUpgrade, closeConfirmUpgrade, isAddingPayment, setIsAddingPayment, paymentError, setPaymentError, usagePeriod, setUsagePeriod, invoiceFilter, setInvoiceFilter, invoiceSearchQuery, setInvoiceSearchQuery, isChangingPlan, setIsChangingPlan, isCancelling, setIsCancelling, isDownloading, setIsDownloading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$billing$2f$billingUIStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useBillingUIStore"])();
    // ---------------------------------------------------------------------------
    // MUTATIONS
    // ---------------------------------------------------------------------------
    const upgradeMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useUpgradeSubscription"])();
    const cancelMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCancelSubscription"])();
    const addPaymentMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAddPaymentMethod"])();
    const downloadInvoiceMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useDownloadInvoice"])();
    // ---------------------------------------------------------------------------
    // COMPUTED DATA
    // ---------------------------------------------------------------------------
    const currentPlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return subscription?.plan || null;
    }, [
        subscription
    ]);
    const plans = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!pricing || pricing.length === 0) return [];
        return pricing.map((tier)=>({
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
            }));
    }, [
        pricing,
        currentPlan
    ]);
    const selectedPlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return plans.find((p)=>p.id === selectedPlanId) || null;
    }, [
        plans,
        selectedPlanId
    ]);
    const displayPrice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((plan)=>{
        return billingInterval === 'monthly' ? plan.priceMonthly : plan.priceYearly / 12;
    }, [
        billingInterval
    ]);
    const usagePercentage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!usage || !currentPlan?.limits) return {};
        const limits = currentPlan.limits;
        return {
            aiTasks: limits.ai_tasks ? usage.runs_used / limits.ai_tasks * 100 : 0,
            storage: limits.storage_gb ? usage.storage_used_bytes / (1024 * 1024 * 1024) / limits.storage_gb * 100 : 0,
            teamMembers: limits.team_members ? usage.team_members / limits.team_members * 100 : 0
        };
    }, [
        usage,
        currentPlan
    ]);
    const filteredInvoices = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!invoices?.invoices) return [];
        let filtered = [
            ...invoices.invoices
        ];
        // Filter by status
        if (invoiceFilter !== 'all') {
            filtered = filtered.filter((inv)=>inv.status === invoiceFilter);
        }
        // Filter by search query (search by ID or line item descriptions)
        if (invoiceSearchQuery) {
            const query = invoiceSearchQuery.toLowerCase();
            filtered = filtered.filter((inv)=>inv.id?.toLowerCase().includes(query) || inv.line_items?.some((item)=>item.description?.toLowerCase().includes(query)));
        }
        return filtered;
    }, [
        invoices,
        invoiceFilter,
        invoiceSearchQuery
    ]);
    const defaultPaymentMethod = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return paymentMethods?.find((pm)=>pm.is_default) || null;
    }, [
        paymentMethods
    ]);
    // ---------------------------------------------------------------------------
    // ACTIONS
    // ---------------------------------------------------------------------------
    const changePlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (planId)=>{
        setIsChangingPlan(true);
        try {
            await upgradeMutation.mutateAsync(planId);
            closeChangePlanModal();
            closeConfirmUpgrade();
        } finally{
            setIsChangingPlan(false);
        }
    }, [
        upgradeMutation,
        setIsChangingPlan,
        closeChangePlanModal,
        closeConfirmUpgrade
    ]);
    const cancelSubscription = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (immediate)=>{
        setIsCancelling(true);
        try {
            await cancelMutation.mutateAsync(immediate);
            closeCancelModal();
        } finally{
            setIsCancelling(false);
        }
    }, [
        cancelMutation,
        setIsCancelling,
        closeCancelModal
    ]);
    const addPaymentMethod = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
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
    }, [
        addPaymentMutation,
        setIsAddingPayment,
        setPaymentError
    ]);
    const downloadInvoice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (invoiceId)=>{
        setIsDownloading(invoiceId);
        try {
            await downloadInvoiceMutation.mutateAsync(invoiceId);
        } finally{
            setIsDownloading(null);
        }
    }, [
        downloadInvoiceMutation,
        setIsDownloading
    ]);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        refetchSubscription();
        queryClient.invalidateQueries({
            queryKey: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["billingKeys"].all
        });
    }, [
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
}),
"[project]/apps/workspace/src/hooks/useWorkspaces.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/workspaces.ts [app-ssr] (ecmascript)");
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
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workspaceKeys.list(options || {}),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].list(options)
    });
}
function useWorkspace(workspaceId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workspaceKeys.detail(workspaceId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].get(workspaceId),
        enabled: !!workspaceId
    });
}
function useWorkspaceMembers(workspaceId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workspaceKeys.members(workspaceId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].getMembers(workspaceId),
        enabled: !!workspaceId
    });
}
function useWorkspaceTemplates() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workspaceKeys.templates(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].listTemplates(),
        staleTime: 30 * 60 * 1000
    });
}
function useWorkspaceTemplateCategories() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workspaceKeys.templateCategories(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].listTemplateCategories(),
        staleTime: 30 * 60 * 1000
    });
}
function useCreateWorkspace() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (data)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].create(data),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.lists()
            });
        }
    });
}
function useUpdateWorkspace() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ workspaceId, updates })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].update(workspaceId, updates),
        onSuccess: (_, { workspaceId })=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.detail(workspaceId)
            });
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.lists()
            });
        }
    });
}
function useDeleteWorkspace() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (workspaceId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].delete(workspaceId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.lists()
            });
        }
    });
}
function useArchiveWorkspace() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (workspaceId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].archive(workspaceId),
        onSuccess: (_, workspaceId)=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.detail(workspaceId)
            });
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.lists()
            });
        }
    });
}
function useDuplicateWorkspace() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ workspaceId, data })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].duplicate(workspaceId, data),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.lists()
            });
        }
    });
}
function useLeaveWorkspace() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (workspaceId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].leave(workspaceId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.lists()
            });
        }
    });
}
function useTransferWorkspaceOwnership() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ workspaceId, data })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].transferOwnership(workspaceId, data),
        onSuccess: (_, { workspaceId })=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.detail(workspaceId)
            });
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.members(workspaceId)
            });
        }
    });
}
function useCreateFromTemplate() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ templateId, name })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].createFromTemplate(templateId, name),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.lists()
            });
        }
    });
}
function useAddWorkspaceMember() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ workspaceId, data })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].addMember(workspaceId, data),
        onSuccess: (_, { workspaceId })=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.members(workspaceId)
            });
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.detail(workspaceId)
            });
        }
    });
}
function useUpdateWorkspaceMember() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ workspaceId, userId, data })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].updateMemberRole(workspaceId, userId, data),
        onSuccess: (_, { workspaceId })=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.members(workspaceId)
            });
        }
    });
}
function useRemoveWorkspaceMember() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ workspaceId, userId })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspacesApi"].removeMember(workspaceId, userId),
        onSuccess: (_, { workspaceId })=>{
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.members(workspaceId)
            });
            queryClient.invalidateQueries({
                queryKey: workspaceKeys.detail(workspaceId)
            });
        }
    });
}
}),
"[project]/apps/workspace/src/hooks/useWorkspacesData.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.1_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useWorkspaces.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$index$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/index.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workspaces$2f$workspacesUIStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/stores/workspaces/workspacesUIStore.ts [app-ssr] (ecmascript)");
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
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    // ---------------------------------------------------------------------------
    // CLIENT STATE (Zustand UI Store)
    // ---------------------------------------------------------------------------
    const { currentWorkspaceId, setCurrentWorkspace, switchWorkspace, activeTab, setActiveTab, viewMode, setViewMode, isSidebarExpanded, toggleSidebar, searchQuery, setSearchQuery, filterShared, setFilterShared, sortBy, setSortBy, sortOrder, setSortOrder, showCreateModal, openCreateModal, closeCreateModal, showDeleteModal, selectedWorkspaceId, openDeleteModal, closeDeleteModal, showInviteModal, openInviteModal, closeInviteModal, showSettingsModal, openSettingsModal, closeSettingsModal, showArchiveModal, openArchiveModal, closeArchiveModal, showLeaveModal, openLeaveModal, closeLeaveModal, showDuplicateModal, openDuplicateModal, closeDuplicateModal, selectedMemberIds, selectMember, deselectMember, clearMemberSelection, inviteEmails, addInviteEmail, removeInviteEmail, inviteRole, setInviteRole, resetInviteForm, isCreating, setIsCreating, isDeleting, setIsDeleting, selectedTemplateId, selectTemplate, showTemplates, setShowTemplates } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$stores$2f$workspaces$2f$workspacesUIStore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWorkspacesUIStore"])();
    // ---------------------------------------------------------------------------
    // SERVER STATE (React Query)
    // ---------------------------------------------------------------------------
    const { data: workspacesData, isLoading: isLoadingWorkspaces, error: workspacesError, refetch: refetchWorkspaces } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWorkspaces"])();
    const { data: currentWorkspaceData, isLoading: isLoadingCurrentWorkspace } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWorkspace"])(currentWorkspaceId || '');
    const { data: membersData, isLoading: isLoadingMembers } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWorkspaceMembers"])(currentWorkspaceId || '');
    const { data: templatesData, isLoading: isLoadingTemplates } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWorkspaceTemplates"])();
    // ---------------------------------------------------------------------------
    // MUTATIONS
    // ---------------------------------------------------------------------------
    const createMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCreateWorkspace"])();
    const updateMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useUpdateWorkspace"])();
    const deleteMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useDeleteWorkspace"])();
    const archiveMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useArchiveWorkspace"])();
    const duplicateMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useDuplicateWorkspace"])();
    const leaveMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLeaveWorkspace"])();
    const addMemberMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAddWorkspaceMember"])();
    const removeMemberMutation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRemoveWorkspaceMember"])();
    // ---------------------------------------------------------------------------
    // COMPUTED DATA
    // ---------------------------------------------------------------------------
    const workspaces = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!workspacesData?.workspaces) return [];
        return workspacesData.workspaces.map((ws)=>adaptWorkspace(ws, userId));
    }, [
        workspacesData,
        userId
    ]);
    const currentWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!currentWorkspaceData) return null;
        return adaptWorkspace(currentWorkspaceData, userId);
    }, [
        currentWorkspaceData,
        userId
    ]);
    const members = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!membersData?.members) return [];
        return membersData.members.map((m)=>({
                id: m.user_id,
                workspace_id: currentWorkspaceId || '',
                ...m
            }));
    }, [
        membersData,
        currentWorkspaceId
    ]);
    const templates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return templatesData?.templates || [];
    }, [
        templatesData
    ]);
    // Filter workspaces
    const filteredWorkspaces = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        let filtered = [
            ...workspaces
        ];
        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter((ws)=>ws.name.toLowerCase().includes(query) || ws.description?.toLowerCase().includes(query));
        }
        // Shared filter
        if (filterShared !== null) {
            filtered = filtered.filter((ws)=>ws.isShared === filterShared);
        }
        // Sort
        filtered.sort((a, b)=>{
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
        });
        return filtered;
    }, [
        workspaces,
        searchQuery,
        filterShared,
        sortBy,
        sortOrder
    ]);
    // Personal workspaces
    const personalWorkspaces = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return workspaces.filter((ws)=>ws.type === 'personal' || ws.isOwner);
    }, [
        workspaces
    ]);
    // Shared workspaces
    const sharedWorkspaces = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return workspaces.filter((ws)=>ws.isShared && !ws.isOwner);
    }, [
        workspaces
    ]);
    // ---------------------------------------------------------------------------
    // EFFECTS
    // ---------------------------------------------------------------------------
    // Auto-select first workspace if none selected
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!currentWorkspaceId && workspaces.length > 0) {
            setCurrentWorkspace(workspaces[0].id);
        }
    }, [
        currentWorkspaceId,
        workspaces,
        setCurrentWorkspace
    ]);
    // ---------------------------------------------------------------------------
    // ACTIONS
    // ---------------------------------------------------------------------------
    const createWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (data)=>{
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
    }, [
        createMutation,
        setIsCreating,
        closeCreateModal,
        setCurrentWorkspace
    ]);
    const updateWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (workspaceId, updates)=>{
        await updateMutation.mutateAsync({
            workspaceId,
            updates
        });
        closeSettingsModal();
    }, [
        updateMutation,
        closeSettingsModal
    ]);
    const deleteWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (workspaceId)=>{
        setIsDeleting(true);
        try {
            await deleteMutation.mutateAsync(workspaceId);
            closeDeleteModal();
            // If we deleted the current workspace, switch to another
            if (workspaceId === currentWorkspaceId && workspaces.length > 1) {
                const nextWorkspace = workspaces.find((ws)=>ws.id !== workspaceId);
                if (nextWorkspace) {
                    setCurrentWorkspace(nextWorkspace.id);
                }
            }
        } finally{
            setIsDeleting(false);
        }
    }, [
        deleteMutation,
        setIsDeleting,
        closeDeleteModal,
        currentWorkspaceId,
        workspaces,
        setCurrentWorkspace
    ]);
    const archiveWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (workspaceId)=>{
        await archiveMutation.mutateAsync(workspaceId);
        closeArchiveModal();
    }, [
        archiveMutation,
        closeArchiveModal
    ]);
    const duplicateWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (workspaceId, name)=>{
        const result = await duplicateMutation.mutateAsync({
            workspaceId,
            data: {
                name
            }
        });
        closeDuplicateModal();
        return result;
    }, [
        duplicateMutation,
        closeDuplicateModal
    ]);
    const leaveWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (workspaceId)=>{
        await leaveMutation.mutateAsync(workspaceId);
        closeLeaveModal();
        // Switch to another workspace
        if (workspaceId === currentWorkspaceId && workspaces.length > 1) {
            const nextWorkspace = workspaces.find((ws)=>ws.id !== workspaceId);
            if (nextWorkspace) {
                setCurrentWorkspace(nextWorkspace.id);
            }
        }
    }, [
        leaveMutation,
        closeLeaveModal,
        currentWorkspaceId,
        workspaces,
        setCurrentWorkspace
    ]);
    const inviteMembers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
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
    }, [
        currentWorkspaceId,
        inviteEmails,
        inviteRole,
        addMemberMutation,
        resetInviteForm,
        closeInviteModal
    ]);
    const removeMember = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (memberId)=>{
        if (!currentWorkspaceId) return;
        await removeMemberMutation.mutateAsync({
            workspaceId: currentWorkspaceId,
            userId: memberId
        });
        deselectMember(memberId);
    }, [
        currentWorkspaceId,
        removeMemberMutation,
        deselectMember
    ]);
    const removeSelectedMembers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const memberIds = Array.from(selectedMemberIds);
        for (const memberId of memberIds){
            await removeMember(memberId);
        }
        clearMemberSelection();
    }, [
        selectedMemberIds,
        removeMember,
        clearMemberSelection
    ]);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        refetchWorkspaces();
        queryClient.invalidateQueries({
            queryKey: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspaceKeys"].all
        });
    }, [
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
}),
"[project]/apps/workspace/src/hooks/useGovernance.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$index$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/index.ts [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/governance.ts [app-ssr] (ecmascript)");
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
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.approvalList(status),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].listApprovals(status, page, pageSize)
    });
}
function useCreateApproval() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].createApproval(request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: governanceKeys.approvals()
            });
        }
    });
}
function useApprove() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ approvalId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].approve(approvalId, request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: governanceKeys.approvals()
            });
        }
    });
}
function useReject() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ approvalId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].reject(approvalId, request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: governanceKeys.approvals()
            });
        }
    });
}
function useAuditLogs(filters) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.auditLogs(filters),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].getAuditLogs(filters)
    });
}
function useGenerateAuditReport() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].generateAuditReport(request)
    });
}
function useComplianceFrameworks() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.frameworks(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].listFrameworks(),
        staleTime: 10 * 60 * 1000
    });
}
function useComplianceFramework(frameworkId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.framework(frameworkId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].getFramework(frameworkId),
        enabled: !!frameworkId
    });
}
function useComplianceControls(frameworkId, status, page = 1, pageSize = 50) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.controls(frameworkId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].getFrameworkControls(frameworkId, status, page, pageSize),
        enabled: !!frameworkId
    });
}
function usePolicies(filters, page = 1, pageSize = 20) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.policyList(filters),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].listPolicies(filters?.type, filters?.status, page, pageSize)
    });
}
function usePolicy(policyId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.policy(policyId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].getPolicy(policyId),
        enabled: !!policyId
    });
}
function useCreatePolicy() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].createPolicy(request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: governanceKeys.policies()
            });
        }
    });
}
function useRisks(filters, page = 1, pageSize = 20) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.riskList(filters),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].listRisks(filters?.category, filters?.status, page, pageSize)
    });
}
function useRisk(riskId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: governanceKeys.risk(riskId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$governance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["governanceApi"].getRisk(riskId),
        enabled: !!riskId
    });
}
}),
"[project]/apps/workspace/src/hooks/useWorkflows.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/workflows.ts [app-ssr] (ecmascript)");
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
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.templateList(industry),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].list(industry, page, pageSize)
    });
}
function useWorkflowTemplate(templateId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.template(templateId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].get(templateId),
        enabled: !!templateId
    });
}
function useCreateWorkflowTemplate() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].create(request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: workflowKeys.templates()
            });
        }
    });
}
function useUpdateWorkflowTemplate() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ templateId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].update(templateId, request),
        onSuccess: (_, { templateId })=>{
            queryClient.invalidateQueries({
                queryKey: workflowKeys.template(templateId)
            });
            queryClient.invalidateQueries({
                queryKey: workflowKeys.templates()
            });
        }
    });
}
function useDeleteWorkflowTemplate() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (templateId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].delete(templateId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: workflowKeys.templates()
            });
        }
    });
}
function usePublishWorkflowTemplate() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (templateId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowTemplatesApi"].publish(templateId),
        onSuccess: (_, templateId)=>{
            queryClient.invalidateQueries({
                queryKey: workflowKeys.template(templateId)
            });
            queryClient.invalidateQueries({
                queryKey: workflowKeys.templates()
            });
        }
    });
}
function useWorkflowRuns(templateId, status, page = 1, pageSize = 20) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.runList({
            templateId,
            status
        }),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowRunsApi"].list(templateId, status, page, pageSize)
    });
}
function useWorkflowRun(runId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.run(runId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowRunsApi"].get(runId),
        enabled: !!runId,
        refetchInterval: (query)=>{
            const status = query.state.data?.status;
            if (status === 'in_progress' || status === 'awaiting_input' || status === 'initializing') {
                return 3000; // Poll every 3 seconds while running
            }
            return false;
        }
    });
}
function useWorkflowRunMessages(runId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.runMessages(runId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowRunsApi"].getMessages(runId),
        enabled: !!runId
    });
}
function useWorkflowRunCheckpoints(runId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.runCheckpoints(runId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowCheckpointsApi"].getForRun(runId),
        enabled: !!runId
    });
}
function useStartWorkflowRun() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowRunsApi"].start(request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: workflowKeys.runs()
            });
        }
    });
}
function useSendWorkflowMessage() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ runId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowRunsApi"].sendMessage(runId, request),
        onSuccess: (_, { runId })=>{
            queryClient.invalidateQueries({
                queryKey: workflowKeys.run(runId)
            });
            queryClient.invalidateQueries({
                queryKey: workflowKeys.runMessages(runId)
            });
        }
    });
}
function usePauseWorkflowRun() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (runId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowRunsApi"].pause(runId),
        onSuccess: (_, runId)=>{
            queryClient.invalidateQueries({
                queryKey: workflowKeys.run(runId)
            });
        }
    });
}
function useResumeWorkflowRun() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (runId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowRunsApi"].resume(runId),
        onSuccess: (_, runId)=>{
            queryClient.invalidateQueries({
                queryKey: workflowKeys.run(runId)
            });
        }
    });
}
function useCancelWorkflowRun() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (runId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowRunsApi"].cancel(runId),
        onSuccess: (_, runId)=>{
            queryClient.invalidateQueries({
                queryKey: workflowKeys.run(runId)
            });
            queryClient.invalidateQueries({
                queryKey: workflowKeys.runs()
            });
        }
    });
}
function usePendingCheckpoints() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: workflowKeys.pendingCheckpoints(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowCheckpointsApi"].getPending(),
        refetchInterval: 30000
    });
}
function useRespondToCheckpoint() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ runId, checkpointId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$workflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workflowCheckpointsApi"].respond(runId, checkpointId, request),
        onSuccess: (_, { runId })=>{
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
    });
}
}),
"[project]/apps/workspace/src/hooks/useAdmin.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useQuery.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/useMutation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@tanstack+react-query@5.90.12_react@19.2.3/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/lib/api/admin.ts [app-ssr] (ecmascript)");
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
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.userList(filters),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminUsersApi"].list(page, pageSize, filters)
    });
}
function useAdminUser(userId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.user(userId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminUsersApi"].get(userId),
        enabled: !!userId
    });
}
function useInviteUser() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminUsersApi"].invite(request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.users()
            });
        }
    });
}
function useUpdateUserRole() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ userId, role })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminUsersApi"].updateRole(userId, role),
        onSuccess: (_, { userId })=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.user(userId)
            });
            queryClient.invalidateQueries({
                queryKey: adminKeys.users()
            });
        }
    });
}
function useRemoveUser() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (userId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminUsersApi"].remove(userId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.users()
            });
        }
    });
}
function useAdminGroups() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.groupList(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminGroupsApi"].list()
    });
}
function useAdminGroup(groupId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.group(groupId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminGroupsApi"].get(groupId),
        enabled: !!groupId
    });
}
function useCreateGroup() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminGroupsApi"].create(request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.groups()
            });
        }
    });
}
function useUpdateGroup() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ groupId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminGroupsApi"].update(groupId, request),
        onSuccess: (_, { groupId })=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.group(groupId)
            });
            queryClient.invalidateQueries({
                queryKey: adminKeys.groups()
            });
        }
    });
}
function useDeleteGroup() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (groupId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminGroupsApi"].delete(groupId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.groups()
            });
        }
    });
}
function useAdminAgents(filters, page = 1, pageSize = 50) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.agentList(filters),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminAgentsApi"].list(page, pageSize, filters)
    });
}
function useAdminAgent(agentId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.agent(agentId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminAgentsApi"].get(agentId),
        enabled: !!agentId
    });
}
function useToggleAgent() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ agentId, enabled })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminAgentsApi"].toggle(agentId, enabled),
        onSuccess: (_, { agentId })=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.agent(agentId)
            });
            queryClient.invalidateQueries({
                queryKey: adminKeys.agents()
            });
        }
    });
}
function useAdminModels() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.modelList(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminModelsApi"].list()
    });
}
function useToggleModel() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ modelId, enabled })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminModelsApi"].toggle(modelId, enabled),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.models()
            });
        }
    });
}
function useSetDefaultModel() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (modelId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminModelsApi"].setDefault(modelId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.models()
            });
        }
    });
}
function useAdminPolicies(filters, page = 1, pageSize = 20) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.policyList(filters),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminPoliciesApi"].list(page, pageSize, filters)
    });
}
function useAdminPolicy(policyId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.policy(policyId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminPoliciesApi"].get(policyId),
        enabled: !!policyId
    });
}
function useCreateAdminPolicy() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminPoliciesApi"].create(request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.policies()
            });
        }
    });
}
function useUpdateAdminPolicy() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ policyId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminPoliciesApi"].update(policyId, request),
        onSuccess: (_, { policyId })=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.policy(policyId)
            });
            queryClient.invalidateQueries({
                queryKey: adminKeys.policies()
            });
        }
    });
}
function useDeleteAdminPolicy() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (policyId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminPoliciesApi"].delete(policyId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.policies()
            });
        }
    });
}
function useToggleAdminPolicy() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ policyId, active })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminPoliciesApi"].toggle(policyId, active),
        onSuccess: (_, { policyId })=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.policy(policyId)
            });
            queryClient.invalidateQueries({
                queryKey: adminKeys.policies()
            });
        }
    });
}
function useAdminRoles() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.roleList(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminRolesApi"].list()
    });
}
function useCreateRole() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (request)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminRolesApi"].create(request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.roles()
            });
        }
    });
}
function useUpdateRole() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ roleId, request })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminRolesApi"].update(roleId, request),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.roles()
            });
        }
    });
}
function useDeleteRole() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (roleId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminRolesApi"].delete(roleId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.roles()
            });
        }
    });
}
function useAdminConnections() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.connectionList(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminConnectionsApi"].list()
    });
}
function useAdminConnection(connectionId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.connection(connectionId),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminConnectionsApi"].get(connectionId),
        enabled: !!connectionId
    });
}
function useDeleteAdminConnection() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (connectionId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminConnectionsApi"].delete(connectionId),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.connections()
            });
        }
    });
}
function useSyncAdminConnection() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (connectionId)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminConnectionsApi"].sync(connectionId),
        onSuccess: (_, connectionId)=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.connection(connectionId)
            });
        }
    });
}
function useAdminSSO() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.sso(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminSSOApi"].get()
    });
}
function useUpdateSSO() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (config)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminSSOApi"].update(config),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.sso()
            });
        }
    });
}
function useDeleteSSO() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminSSOApi"].delete(),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.sso()
            });
        }
    });
}
function useTestSSO() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminSSOApi"].test()
    });
}
function useAdminSharing() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.sharing(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminSharingApi"].get()
    });
}
function useUpdateSharing() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (settings)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminSharingApi"].update(settings),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.sharing()
            });
        }
    });
}
function useAdminExports() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.exports(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminExportsApi"].get()
    });
}
function useUpdateExports() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (settings)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminExportsApi"].update(settings),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.exports()
            });
        }
    });
}
function useToggleExportFormat() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: ({ formatId, enabled })=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminExportsApi"].toggleFormat(formatId, enabled),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.exports()
            });
        }
    });
}
function useAdminActivity(filters, page = 1, pageSize = 50) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.activityList(filters),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminActivityApi"].list(page, pageSize, filters)
    });
}
function useAdminAnalytics(period) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.analyticsOverview(period),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminAnalyticsApi"].getOverview(period),
        staleTime: 5 * 60 * 1000
    });
}
function useAdminAgentAnalytics(period) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.analyticsAgents(period),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminAnalyticsApi"].getAgentAnalytics(period),
        staleTime: 5 * 60 * 1000
    });
}
function useAdminUserAnalytics(period) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.analyticsUsers(period),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminAnalyticsApi"].getUserAnalytics(period),
        staleTime: 5 * 60 * 1000
    });
}
function useAdminBilling() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.billing(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminBillingApi"].get()
    });
}
function useAdminOrganization() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useQuery$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQuery"])({
        queryKey: adminKeys.organization(),
        queryFn: ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminOrganizationApi"].get()
    });
}
function useUpdateOrganization() {
    const queryClient = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useQueryClient"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$tanstack$2b$react$2d$query$40$5$2e$90$2e$12_react$40$19$2e$2$2e$3$2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$useMutation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMutation"])({
        mutationFn: (updates)=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$lib$2f$api$2f$admin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adminOrganizationApi"].update(updates),
        onSuccess: ()=>{
            queryClient.invalidateQueries({
                queryKey: adminKeys.organization()
            });
        }
    });
}
}),
"[project]/apps/workspace/src/hooks/index.ts [app-ssr] (ecmascript) <locals>", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgents$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useAgents.ts [app-ssr] (ecmascript)");
// Agents Data Hook (Hybrid: React Query + Zustand UI)
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAgentsData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useAgentsData.ts [app-ssr] (ecmascript)");
// =============================================================================
// VAULT
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVault$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useVault.ts [app-ssr] (ecmascript)");
// Vault Data Hook (Hybrid: React Query + Zustand UI)
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useVaultData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useVaultData.ts [app-ssr] (ecmascript)");
// =============================================================================
// BILLING
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBilling$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useBilling.ts [app-ssr] (ecmascript)");
// Billing Data Hook (Hybrid: React Query + Zustand UI)
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useBillingData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useBillingData.ts [app-ssr] (ecmascript)");
// =============================================================================
// WORKSPACES
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useWorkspaces.ts [app-ssr] (ecmascript)");
// Workspaces Data Hook (Hybrid: React Query + Zustand UI)
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkspacesData$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useWorkspacesData.ts [app-ssr] (ecmascript)");
// =============================================================================
// GOVERNANCE
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useGovernance$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useGovernance.ts [app-ssr] (ecmascript)");
// =============================================================================
// WORKFLOWS
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useWorkflows$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useWorkflows.ts [app-ssr] (ecmascript)");
// =============================================================================
// ADMIN
// =============================================================================
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$workspace$2f$src$2f$hooks$2f$useAdmin$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/workspace/src/hooks/useAdmin.ts [app-ssr] (ecmascript)");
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
}),
];

//# sourceMappingURL=apps_workspace_src_hooks_b3df3002._.js.map