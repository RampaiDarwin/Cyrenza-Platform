/**
 * Cyrenza Agents UI Store
 *
 * CLIENT STATE ONLY - What the user is doing with agents in the UI
 * Server state (agent list, capabilities) is managed by React Query hooks
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// =============================================================================
// TYPES
// =============================================================================

export type AgentView = 'catalog' | 'active' | 'jobs';
export type AgentFilter = 'all' | 'available' | 'running' | 'completed' | 'failed';

export interface JobProgress {
  job_id: string;
  agent_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  message?: string;
  started_at?: string;
}

export interface AgentsUIState {
  // View
  currentView: AgentView;
  industryFilter: string | null;
  searchQuery: string;
  agentFilter: AgentFilter;

  // Selection
  selectedAgentId: string | null;
  expandedAgentIds: Set<string>;

  // Agent detail panel
  showAgentDetail: boolean;
  detailAgentId: string | null;

  // Execution
  showExecuteModal: boolean;
  executingAgentId: string | null;
  executeInput: Record<string, unknown>;

  // Job tracking (UI-side progress)
  activeJobs: Map<string, JobProgress>;
  showJobsPanel: boolean;

  // Catalog filters
  catalogFilters: {
    industry: string[];
    capability: string[];
    status: ('available' | 'coming_soon')[];
  };

  // Modals
  showCancelJobModal: boolean;
  cancellingJobId: string | null;

  // Processing
  isExecuting: boolean;
  isCancelling: boolean;
}

export interface AgentsUIActions {
  // View
  setCurrentView: (view: AgentView) => void;
  setIndustryFilter: (industry: string | null) => void;
  setSearchQuery: (query: string) => void;
  setAgentFilter: (filter: AgentFilter) => void;

  // Selection
  selectAgent: (agentId: string | null) => void;
  toggleAgentExpanded: (agentId: string) => void;
  expandAgent: (agentId: string) => void;
  collapseAgent: (agentId: string) => void;

  // Agent detail panel
  openAgentDetail: (agentId: string) => void;
  closeAgentDetail: () => void;

  // Execution
  openExecuteModal: (agentId: string) => void;
  closeExecuteModal: () => void;
  setExecuteInput: (input: Record<string, unknown>) => void;
  updateExecuteInput: (key: string, value: unknown) => void;
  clearExecuteInput: () => void;

  // Job tracking
  addJob: (job: JobProgress) => void;
  updateJobProgress: (jobId: string, progress: number, message?: string) => void;
  updateJobStatus: (jobId: string, status: JobProgress['status']) => void;
  removeJob: (jobId: string) => void;
  clearCompletedJobs: () => void;
  toggleJobsPanel: () => void;
  setShowJobsPanel: (show: boolean) => void;

  // Catalog filters
  setCatalogFilters: (filters: Partial<AgentsUIState['catalogFilters']>) => void;
  clearCatalogFilters: () => void;

  // Modals
  openCancelJobModal: (jobId: string) => void;
  closeCancelJobModal: () => void;

  // Processing
  setIsExecuting: (isExecuting: boolean) => void;
  setIsCancelling: (isCancelling: boolean) => void;

  // Reset
  reset: () => void;
}

export type AgentsUIStore = AgentsUIState & AgentsUIActions;

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: AgentsUIState = {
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
    status: [],
  },

  // Modals
  showCancelJobModal: false,
  cancellingJobId: null,

  // Processing
  isExecuting: false,
  isCancelling: false,
};

// =============================================================================
// STORE
// =============================================================================

export const useAgentsUIStore = create<AgentsUIStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // VIEW
      // =====================================================================

      setCurrentView: (view) => {
        set({ currentView: view });
      },

      setIndustryFilter: (industry) => {
        set({ industryFilter: industry });
      },

      setSearchQuery: (query) => {
        set({ searchQuery: query });
      },

      setAgentFilter: (filter) => {
        set({ agentFilter: filter });
      },

      // =====================================================================
      // SELECTION
      // =====================================================================

      selectAgent: (agentId) => {
        set({ selectedAgentId: agentId });
      },

      toggleAgentExpanded: (agentId) => {
        const { expandedAgentIds } = get();
        const newExpanded = new Set(expandedAgentIds);
        if (newExpanded.has(agentId)) {
          newExpanded.delete(agentId);
        } else {
          newExpanded.add(agentId);
        }
        set({ expandedAgentIds: newExpanded });
      },

      expandAgent: (agentId) => {
        const { expandedAgentIds } = get();
        const newExpanded = new Set(expandedAgentIds);
        newExpanded.add(agentId);
        set({ expandedAgentIds: newExpanded });
      },

      collapseAgent: (agentId) => {
        const { expandedAgentIds } = get();
        const newExpanded = new Set(expandedAgentIds);
        newExpanded.delete(agentId);
        set({ expandedAgentIds: newExpanded });
      },

      // =====================================================================
      // AGENT DETAIL PANEL
      // =====================================================================

      openAgentDetail: (agentId) => {
        set({ showAgentDetail: true, detailAgentId: agentId });
      },

      closeAgentDetail: () => {
        set({ showAgentDetail: false, detailAgentId: null });
      },

      // =====================================================================
      // EXECUTION
      // =====================================================================

      openExecuteModal: (agentId) => {
        set({
          showExecuteModal: true,
          executingAgentId: agentId,
          executeInput: {},
        });
      },

      closeExecuteModal: () => {
        set({
          showExecuteModal: false,
          executingAgentId: null,
          executeInput: {},
        });
      },

      setExecuteInput: (input) => {
        set({ executeInput: input });
      },

      updateExecuteInput: (key, value) => {
        const { executeInput } = get();
        set({ executeInput: { ...executeInput, [key]: value } });
      },

      clearExecuteInput: () => {
        set({ executeInput: {} });
      },

      // =====================================================================
      // JOB TRACKING
      // =====================================================================

      addJob: (job) => {
        const { activeJobs } = get();
        const newJobs = new Map(activeJobs);
        newJobs.set(job.job_id, job);
        set({ activeJobs: newJobs, showJobsPanel: true });
      },

      updateJobProgress: (jobId, progress, message) => {
        const { activeJobs } = get();
        const job = activeJobs.get(jobId);
        if (job) {
          const newJobs = new Map(activeJobs);
          newJobs.set(jobId, { ...job, progress, message });
          set({ activeJobs: newJobs });
        }
      },

      updateJobStatus: (jobId, status) => {
        const { activeJobs } = get();
        const job = activeJobs.get(jobId);
        if (job) {
          const newJobs = new Map(activeJobs);
          newJobs.set(jobId, { ...job, status });
          set({ activeJobs: newJobs });
        }
      },

      removeJob: (jobId) => {
        const { activeJobs } = get();
        const newJobs = new Map(activeJobs);
        newJobs.delete(jobId);
        set({ activeJobs: newJobs });
      },

      clearCompletedJobs: () => {
        const { activeJobs } = get();
        const newJobs = new Map(activeJobs);
        for (const [id, job] of newJobs) {
          if (job.status === 'completed' || job.status === 'failed' || job.status === 'cancelled') {
            newJobs.delete(id);
          }
        }
        set({ activeJobs: newJobs });
      },

      toggleJobsPanel: () => {
        set((state) => ({ showJobsPanel: !state.showJobsPanel }));
      },

      setShowJobsPanel: (show) => {
        set({ showJobsPanel: show });
      },

      // =====================================================================
      // CATALOG FILTERS
      // =====================================================================

      setCatalogFilters: (filters) => {
        const { catalogFilters } = get();
        set({ catalogFilters: { ...catalogFilters, ...filters } });
      },

      clearCatalogFilters: () => {
        set({
          catalogFilters: {
            industry: [],
            capability: [],
            status: [],
          },
        });
      },

      // =====================================================================
      // MODALS
      // =====================================================================

      openCancelJobModal: (jobId) => {
        set({ showCancelJobModal: true, cancellingJobId: jobId });
      },

      closeCancelJobModal: () => {
        set({ showCancelJobModal: false, cancellingJobId: null });
      },

      // =====================================================================
      // PROCESSING
      // =====================================================================

      setIsExecuting: (isExecuting) => {
        set({ isExecuting });
      },

      setIsCancelling: (isCancelling) => {
        set({ isCancelling });
      },

      // =====================================================================
      // RESET
      // =====================================================================

      reset: () => {
        set(initialState);
      },
    }),
    { name: 'agents-ui-store' }
  )
);
