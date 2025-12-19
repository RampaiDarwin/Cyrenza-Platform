import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WorkspaceModule {
  id: string;
  name: string;
  icon: string;
  views: WorkspaceView[];
}

export interface WorkspaceView {
  id: string;
  name: string;
  type: 'kanban' | 'table' | 'analytics' | 'detail' | 'settings';
  icon?: string;
}

export interface WorkspaceState {
  // Current state
  currentModule: string;
  currentView: string;
  isSidebarCollapsed: boolean;
  
  // Available modules
  modules: WorkspaceModule[];
  
  // Actions
  setCurrentModule: (moduleId: string) => void;
  setCurrentView: (viewId: string) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

// Define available modules and their views
const defaultModules: WorkspaceModule[] = [
  {
    id: 'ai-employees',
    name: 'AI Employees',
    icon: 'Bot',
    views: [
      { id: 'pipeline', name: 'Pipeline', type: 'kanban', icon: 'Kanban' },
      { id: 'all-tasks', name: 'All Tasks', type: 'table', icon: 'Table' },
      { id: 'task-management', name: 'Task Management', type: 'table', icon: 'CheckSquare' },
      { id: 'analytics', name: 'Analytics', type: 'analytics', icon: 'BarChart3' },
      { id: 'settings', name: 'Settings', type: 'settings', icon: 'Settings' }
    ]
  },
  {
    id: 'dashboard',
    name: 'Dashboards',
    icon: 'LayoutDashboard',
    views: [
      { id: 'overview', name: 'Overview', type: 'analytics', icon: 'Eye' },
      { id: 'metrics', name: 'Metrics', type: 'analytics', icon: 'TrendingUp' },
      { id: 'reports', name: 'Reports', type: 'table', icon: 'FileText' }
    ]
  },
  {
    id: 'clients',
    name: 'Clients',
    icon: 'Users',
    views: [
      { id: 'all-clients', name: 'All Clients', type: 'table', icon: 'Table' },
      { id: 'client-pipeline', name: 'Pipeline', type: 'kanban', icon: 'Kanban' },
      { id: 'client-analytics', name: 'Analytics', type: 'analytics', icon: 'BarChart3' }
    ]
  },
  {
    id: 'tasks',
    name: 'Tasks',
    icon: 'CheckSquare',
    views: [
      { id: 'task-board', name: 'Board', type: 'kanban', icon: 'Kanban' },
      { id: 'task-list', name: 'List', type: 'table', icon: 'List' },
      { id: 'task-calendar', name: 'Calendar', type: 'analytics', icon: 'Calendar' }
    ]
  },
  {
    id: 'operations',
    name: 'Operations',
    icon: 'Cog',
    views: [
      { id: 'workflows', name: 'Workflows', type: 'kanban', icon: 'GitBranch' },
      { id: 'monitoring', name: 'Monitoring', type: 'analytics', icon: 'Monitor' },
      { id: 'logs', name: 'Logs', type: 'table', icon: 'FileText' }
    ]
  },
  {
    id: 'workflows',
    name: 'Workflows',
    icon: 'GitBranch',
    views: [
      { id: 'automation', name: 'Automation', type: 'kanban', icon: 'Bot' },
      { id: 'templates', name: 'Templates', type: 'table', icon: 'Copy' },
      { id: 'analytics', name: 'Analytics', type: 'analytics', icon: 'BarChart3' }
    ]
  },
  {
    id: 'integrations',
    name: 'Integrations',
    icon: 'Plug',
    views: [
      { id: 'connected', name: 'Connected', type: 'table', icon: 'Link' },
      { id: 'available', name: 'Available', type: 'table', icon: 'Plus' },
      { id: 'settings', name: 'Settings', type: 'settings', icon: 'Settings' }
    ]
  },
  {
    id: 'analytics',
    name: 'Analytics',
    icon: 'BarChart3',
    views: [
      { id: 'performance', name: 'Performance', type: 'analytics', icon: 'TrendingUp' },
      { id: 'usage', name: 'Usage', type: 'analytics', icon: 'Activity' },
      { id: 'reports', name: 'Reports', type: 'table', icon: 'FileText' }
    ]
  }
];

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentModule: 'ai-employees',
      currentView: 'pipeline',
      isSidebarCollapsed: false,
      modules: defaultModules,

      // Actions
      setCurrentModule: (moduleId: string) => {
        const module = get().modules.find(m => m.id === moduleId);
        const defaultView = module?.views[0]?.id || 'overview';
        
        set({ 
          currentModule: moduleId,
          currentView: defaultView
        });
      },

      setCurrentView: (viewId: string) => {
        set({ currentView: viewId });
      },

      toggleSidebar: () => {
        set((state) => ({ 
          isSidebarCollapsed: !state.isSidebarCollapsed 
        }));
      },

      setSidebarCollapsed: (collapsed: boolean) => {
        set({ isSidebarCollapsed: collapsed });
      }
    }),
    {
      name: 'workspace-store',
      partialize: (state) => ({
        currentModule: state.currentModule,
        currentView: state.currentView,
        isSidebarCollapsed: state.isSidebarCollapsed
      })
    }
  )
);
