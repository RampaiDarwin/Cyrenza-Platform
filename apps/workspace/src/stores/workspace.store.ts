/**
 * Workspace Store - Comprehensive
 * 
 * Purpose: Current operating context - the "room awareness" store
 * Combines: Navigation, modals, tasks, view mode, AI employee context
 */

import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';

// ============================================================================
// Types
// ============================================================================

export type ActiveSection = 'chat' | 'records' | 'settings' | 'billing' | 'import';

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  prompt: string;
  employeeId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: string;
  attachments?: string[];
}

export interface RerunState {
  isRerunning: boolean;
  originalPrompt: string;
  employeeId?: string;
  attachments?: string[];
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Page {
  id: string;
  title: string;
  projectId?: string;
  content?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CanvasViewOptions {
  onSwitchToTable: () => void;
  onSwitchToDocument: () => void;
}

interface WorkspaceState {
  // Core Context
  workspaceId: string | null;
  currentWorkspace: Workspace | null;
  currentOrgId: string | null;
  currentProjectId: string | null;
  currentProject: { id: string; name: string } | null;
  currentPage: { id: string; title: string } | null;
  currentRoute: string | null;
  currentAIEmployee: string | null;
  activeSection: ActiveSection;
  
  // Canvas State
  currentCanvasType: 'table' | 'document' | null;
  canvasTitle: string;
  currentWorkflowName: string;
  selectedInsight: unknown | null;
  canvasViewOptions: CanvasViewOptions;
  
  // Projects & Pages
  projects: Record<string, Project>;
  pages: Record<string, Page>;
  
  // Sidebar
  sidebarCollapsed: boolean;
  
  // View Mode
  workspaceViewMode: 'all' | 'my-work';
  
  // Modal States
  showTaskView: boolean;
  showSettingsModal: boolean;
  showConnectionsModal: boolean;
  showTeamspacesModal: boolean;
  showImportModal: boolean;
  showBillingModal: boolean;
  showQuickTask: boolean;
  showSidePeek: boolean;
  showInsightsPeek: boolean;
  
  // Task States
  activeTaskId: string | null;
  activeTask: Task | null;
  isTaskRunning: boolean;
  
  // Rerun State
  rerunState: RerunState | null;
  
  // Actions - Navigation
  setWorkspace: (workspaceId: string) => void;
  setCurrentWorkspace: (workspace: Workspace | null) => void;
  updateWorkspace: (workspaceId: string, updates: Partial<Workspace>) => Promise<void>;
  setOrg: (orgId: string) => void;
  switchSection: (section: ActiveSection) => void;
  setProject: (projectId: string | null) => void;
  setCurrentProject: (project: { id: string; name: string } | null) => void;
  setCurrentRoute: (route: string | null) => void;
  setCurrentAIEmployee: (employeeId: string | null) => void;
  
  // Actions - Canvas
  setCanvasType: (type: 'table' | 'document' | null) => void;
  setCanvasTitle: (title: string) => void;
  setWorkflowName: (name: string) => void;
  
  // Actions - Sidebar
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  
  // Actions - View Mode
  setWorkspaceViewMode: (mode: 'all' | 'my-work') => void;
  
  // Actions - Modals
  setShowTaskView: (show: boolean) => void;
  setShowSettingsModal: (show: boolean) => void;
  closeSettingsModal: () => void;
  setShowConnectionsModal: (show: boolean) => void;
  setShowTeamspacesModal: (show: boolean) => void;
  setShowImportModal: (show: boolean) => void;
  closeImportModal: () => void;
  setShowBillingModal: (show: boolean) => void;
  closeBillingModal: () => void;
  setShowQuickTask: (show: boolean) => void;
  openSidePeek: () => void;
  closeSidePeek: () => void;
  setShowInsightsPeek: (show: boolean) => void;
  closeInsightsPeek: () => void;
  
  // Actions - Tasks
  navigateToTaskView: (taskId: string) => void;
  createTaskFromChat: (prompt: string, employeeId: string, attachments?: string[]) => Task;
  setActiveTask: (task: Task | null) => void;
  setTaskRunning: (isRunning: boolean) => void;
  
  // Actions - Rerun
  setRerunState: (state: RerunState | null) => void;
  clearRerunState: () => void;
  
  // Actions - Data Persistence
  loadWorkspaceDataFromAPI: () => Promise<void>;
  saveWorkspaceDataToAPI: () => Promise<void>;
  
  // Actions - Projects & Pages
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  removeProject: (id: string) => void;
  addPage: (page: Page) => void;
  updatePage: (id: string, updates: Partial<Page>) => void;
  removePage: (id: string) => void;
}

// ============================================================================
// Store
// ============================================================================

export const useWorkspaceStore = create<WorkspaceState>()(
  subscribeWithSelector(
    persist(
      (set) => ({
        // Initial State - Core
        workspaceId: null,
        currentWorkspace: null,
        currentOrgId: null,
        currentProjectId: null,
        currentProject: null,
        currentPage: null,
        currentRoute: null,
        currentAIEmployee: null,
        activeSection: 'chat',
        
        // Initial State - Canvas
        currentCanvasType: null,
        canvasTitle: '',
        currentWorkflowName: 'Untitled Workflow',
        selectedInsight: null,
        canvasViewOptions: {
          onSwitchToTable: () => set({ currentCanvasType: 'table' }),
          onSwitchToDocument: () => set({ currentCanvasType: 'document' })
        },
        
        // Initial State - Projects & Pages
        projects: {},
        pages: {},
        
        // Initial State - Sidebar
        sidebarCollapsed: false,
        
        // Initial State - View Mode
        workspaceViewMode: 'all',
        
        // Initial State - Modals
        showTaskView: false,
        showSettingsModal: false,
        showConnectionsModal: false,
        showTeamspacesModal: false,
        showImportModal: false,
        showBillingModal: false,
        showQuickTask: false,
        showSidePeek: false,
        showInsightsPeek: false,
        
        // Initial State - Tasks
        activeTaskId: null,
        activeTask: null,
        isTaskRunning: false,
        
        // Initial State - Rerun
        rerunState: null,

        // Actions - Navigation
        setWorkspace: (workspaceId) => set({ workspaceId }),
        
        setCurrentWorkspace: (workspace) => set({ 
          currentWorkspace: workspace,
          workspaceId: workspace?.id || null
        }),
        
        updateWorkspace: async (workspaceId, updates) => {
          try {
            // Call API to update workspace
            await fetch(`/api/workspaces/${workspaceId}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updates)
            });
            // Update local state
            set((state) => ({
              currentWorkspace: state.currentWorkspace
                ? { ...state.currentWorkspace, ...updates }
                : null
            }));
          } catch (error) {
            console.error('Failed to update workspace:', error);
            throw error;
          }
        },
        
        setOrg: (orgId) => set({ currentOrgId: orgId }),
        
        switchSection: (section) => set({ activeSection: section }),
        
        setProject: (projectId) => set({ currentProjectId: projectId }),
        
        setCurrentProject: (project) => set({ currentProject: project }),
        
        setCurrentRoute: (route) => set({ currentRoute: route }),
        
        setCurrentAIEmployee: (employeeId) => set({ currentAIEmployee: employeeId }),
        
        // Actions - Canvas
        setCanvasType: (type) => set({ currentCanvasType: type }),
        
        setCanvasTitle: (title) => set({ canvasTitle: title }),
        
        setWorkflowName: (name) => set({ currentWorkflowName: name }),
        
        // Actions - Sidebar
        toggleSidebar: () => set((state) => ({ 
          sidebarCollapsed: !state.sidebarCollapsed 
        })),
        
        setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
        
        // Actions - View Mode
        setWorkspaceViewMode: (mode) => set({ workspaceViewMode: mode }),
        
        // Actions - Modals
        setShowTaskView: (show) => set({ showTaskView: show }),
        setShowSettingsModal: (show) => set({ showSettingsModal: show }),
        closeSettingsModal: () => set({ showSettingsModal: false }),
        setShowConnectionsModal: (show) => set({ showConnectionsModal: show }),
        setShowTeamspacesModal: (show) => set({ showTeamspacesModal: show }),
        setShowImportModal: (show) => set({ showImportModal: show }),
        closeImportModal: () => set({ showImportModal: false }),
        setShowBillingModal: (show) => set({ showBillingModal: show }),
        closeBillingModal: () => set({ showBillingModal: false }),
        setShowQuickTask: (show) => set({ showQuickTask: show }),
        
        openSidePeek: () => set({ showSidePeek: true }),
        closeSidePeek: () => set({ showSidePeek: false }),
        setShowInsightsPeek: (show) => set({ showInsightsPeek: show }),
        closeInsightsPeek: () => set({ showInsightsPeek: false }),
        
        // Actions - Tasks
        navigateToTaskView: (taskId) => set({ 
          activeTaskId: taskId,
          showTaskView: true 
        }),
        
        createTaskFromChat: (prompt, employeeId, attachments) => {
          const task: Task = {
            id: `task-${Date.now()}`,
            title: prompt.slice(0, 50) + (prompt.length > 50 ? '...' : ''),
            prompt,
            employeeId,
            status: 'pending',
            createdAt: new Date().toISOString(),
            attachments
          };
          set({ 
            activeTask: task,
            activeTaskId: task.id,
            showTaskView: true,
            isTaskRunning: true
          });
          return task;
        },
        
        setActiveTask: (task) => set({ 
          activeTask: task,
          activeTaskId: task?.id || null
        }),
        
        setTaskRunning: (isRunning) => set({ isTaskRunning: isRunning }),
        
        // Actions - Rerun
        setRerunState: (state) => set({ rerunState: state }),
        clearRerunState: () => set({ rerunState: null }),
        
        // Actions - Data Persistence
        loadWorkspaceDataFromAPI: async () => {
          try {
            // Load workspace data from backend
            const response = await fetch('/api/workspace/data');
            if (response.ok) {
              const data = await response.json();
              set({
                projects: data.projects || {},
                pages: data.pages || {}
              });
            }
          } catch (error) {
            console.warn('Failed to load workspace data from API:', error);
          }
        },
        
        saveWorkspaceDataToAPI: async () => {
          try {
            const state = useWorkspaceStore.getState();
            await fetch('/api/workspace/data', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                projects: state.projects,
                pages: state.pages
              })
            });
          } catch (error) {
            console.warn('Failed to save workspace data to API:', error);
          }
        },
        
        // Actions - Projects
        addProject: (project) => set((state) => ({
          projects: { ...state.projects, [project.id]: project }
        })),
        
        updateProject: (id, updates) => set((state) => ({
          projects: {
            ...state.projects,
            [id]: { ...state.projects[id], ...updates, updatedAt: new Date().toISOString() }
          }
        })),
        
        removeProject: (id) => set((state) => {
          const { [id]: _, ...rest } = state.projects;
          return { projects: rest };
        }),
        
        // Actions - Pages
        addPage: (page) => set((state) => ({
          pages: { ...state.pages, [page.id]: page }
        })),
        
        updatePage: (id, updates) => set((state) => ({
          pages: {
            ...state.pages,
            [id]: { ...state.pages[id], ...updates, updatedAt: new Date().toISOString() }
          }
        })),
        
        removePage: (id) => set((state) => {
          const { [id]: _, ...rest } = state.pages;
          return { pages: rest };
        })
      }),
      {
        name: 'cyrenza-workspace',
        partialize: (state) => ({
          workspaceId: state.workspaceId,
          currentOrgId: state.currentOrgId,
          activeSection: state.activeSection,
          sidebarCollapsed: state.sidebarCollapsed,
          workspaceViewMode: state.workspaceViewMode
        })
      }
    )
  )
);

// Legacy alias for backwards compatibility during migration
export const useWorkspace = useWorkspaceStore;
