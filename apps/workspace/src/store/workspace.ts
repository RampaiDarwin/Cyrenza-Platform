import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { 
  Workspace, 
  Page, 
  NavigationItem, 
  AIAction, 
  AISuggestion,
  AIRequest,
  Comment,
  Presence,
  SearchResult,
  Filter,
  Project,
  ContentBlock,
  ProjectMember
} from '@/types/workspace';

// Import new unified service for backend synchronization
import { projectsService } from '@/services/projects.service';
import { workspaceService } from '@/services/workspace.service';

// Helper to get user-specific storage key
const getUserStorageKey = (baseKey: string): string => {
  const userId = localStorage.getItem('currentUserId') || 'anonymous';
  return `${baseKey}_${userId}`;
};

interface WorkspaceState {
  // Current workspace and navigation
  currentWorkspace: Workspace | null;
  currentPage: Page | null;
  currentAIEmployee: string | null;
  currentProject: Project | null;
  currentRoute: string | null; // For special routes like 'resources'
  navigationTree: NavigationItem[];
  
  // Pages
  pages: { [pageId: string]: Page };
  
  // Projects
  projects: { [projectId: string]: Project };
  
  // AI state
  aiSuggestions: AISuggestion[];
  activeAIRequests: { [requestId: string]: AIRequest };
  availableActions: AIAction[];
  
  // Collaboration
  presence: { [userId: string]: Presence };
  comments: { [blockId: string]: Comment[] };
  
  // UI state
  selectedBlocks: string[];
  isEditingBlock: string | null;
  showTaskView: boolean;
  showSettingsModal: boolean;
  showConnectionsModal: boolean;
  showTeamspacesModal: boolean;
  showImportModal: boolean;
  showBillingModal: boolean;
  showQuickTask: boolean;
  showSidePeek: boolean;
  showInsightsPeek: boolean;
  selectedInsight: any | null;
  activeTaskId: string | null;
  activeTask: any | null;
  isTaskRunning: boolean;
  sidebarCollapsed: boolean;
  commandMenuOpen: boolean;
  
  // Canvas state
  currentCanvasType: 'table' | 'document' | null;
  canvasViewOptions: {
    onSwitchToTable?: () => void;
    onSwitchToDocument?: () => void;
  };
  canvasTitle: string;
  
  // Builder/Workflow state
  currentWorkflowName: string;
  
  // Workspace View Mode
  workspaceViewMode: 'all' | 'my-work';
  
  // Rerun state for showing original prompt during task rerun
  rerunState: {
    isRerunning: boolean;
    originalPrompt: string;
    employeeId?: string;
    attachments?: string[];
  } | null;
  
  // Search and filters
  searchQuery: string;
  searchResults: SearchResult[];
  activeFilters: Filter[];
  
  // Actions - Workspace Management
  setCurrentWorkspace: (workspace: Workspace) => void;
  updateWorkspace: (workspaceId: string, updates: Partial<Workspace>) => void;
  
  // Actions - Page Management
  createPage: (parentId?: string, template?: Partial<Page>) => Promise<string>;
  updatePage: (pageId: string, updates: Partial<Page>) => void;
  deletePage: (pageId: string) => void;
  setCurrentPage: (pageId: string) => void;
  setCurrentRoute: (route: string | null) => void;
  setCurrentAIEmployee: (employeeId: string | null) => void;
  duplicatePage: (pageId: string) => Promise<string>;
  
  // Actions - Project Management
  createProject: (projectData: Partial<Project>) => Promise<string>;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  deleteProject: (projectId: string) => void;
  setCurrentProject: (projectId: string | null) => void;
  addProjectMember: (projectId: string, member: Omit<ProjectMember, 'addedAt' | 'addedBy'>) => void;
  removeProjectMember: (projectId: string, userId: string) => void;
  assignAIEmployee: (projectId: string, employeeId: string) => void;
  unassignAIEmployee: (projectId: string, employeeId: string) => void;
  
  // API Integration Methods
  syncProjectsWithAPI: () => Promise<void>;
  saveProjectToAPI: (projectId: string) => Promise<void>;
  loadProjectsFromAPI: () => Promise<void>;
  saveWorkspaceDataToAPI: () => Promise<void>;
  loadWorkspaceDataFromAPI: () => Promise<void>;
  
  // Actions - Project Custom Tabs
  addProjectTab: (projectId: string, tabName: string, icon?: string) => string;
  updateProjectTab: (projectId: string, tabId: string, updates: { name?: string; icon?: string; content?: string; blocks?: ContentBlock[] }) => void;
  deleteProjectTab: (projectId: string, tabId: string) => void;
  reorderProjectTabs: (projectId: string, tabIds: string[]) => void;
  
  // Actions - AI Integration
  executeAIAction: (action: AIAction, context: { pageId?: string; selectedText?: string }) => Promise<string>;
  addAISuggestion: (suggestion: AISuggestion) => void;
  dismissAISuggestion: (suggestionId: string) => void;
  generateAIPage: (suggestion: AISuggestion) => Promise<string>;
  
  // Actions - Collaboration
  updatePresence: (userId: string, presence: Presence) => void;
  addComment: (pageId: string, comment: Omit<Comment, 'id' | 'createdAt' | 'updatedAt'>) => string;
  resolveComment: (commentId: string) => void;
  
  // Actions - Navigation
  updateNavigationTree: () => void;
  expandNavigationItem: (itemId: string) => void;
  collapseNavigationItem: (itemId: string) => void;
  
  // Actions - UI State
  selectBlock: (blockId: string, multiSelect?: boolean) => void;
  clearSelection: () => void;
  startEditingBlock: (blockId: string) => void;
  stopEditingBlock: () => void;
  toggleSidebar: () => void;
  openCommandMenu: () => void;
  closeCommandMenu: () => void;
  openSettingsModal: () => void;
  closeSettingsModal: () => void;
  openConnectionsModal: () => void;
  closeConnectionsModal: () => void;
  openTeamspacesModal: () => void;
  closeTeamspacesModal: () => void;
  openImportModal: () => void;
  closeImportModal: () => void;
  openBillingModal: () => void;
  closeBillingModal: () => void;
  openSidePeek: () => void;
  closeSidePeek: () => void;
  openInsightsPeek: (insight: any) => void;
  closeInsightsPeek: () => void;
  
  // Actions - Canvas Management
  setCanvasType: (type: 'table' | 'document' | null) => void;
  setCanvasViewOptions: (options: { onSwitchToTable?: () => void; onSwitchToDocument?: () => void; }) => void;
  setCanvasTitle: (title: string) => void;
  
  // Actions - Builder/Workflow Management
  setWorkflowName: (name: string) => void;
  
  // Actions - Workspace View Mode
  setWorkspaceViewMode: (mode: 'all' | 'my-work') => void;
  
  // Actions - Search
  search: (query: string) => Promise<SearchResult[]>;
  applyFilter: (filter: Filter) => void;
  removeFilter: (filterIndex: number) => void;
  clearFilters: () => void;
  
  // Actions - Task Integration
  createTaskFromChat: (message: string, employeeId?: string, attachments?: string[]) => Promise<string>;
  rerunTaskFromChat: (originalPrompt: string, employeeId?: string, attachments?: string[]) => Promise<string>;
  runTaskDirectly: (task: any) => void;
  clearRerunState: () => void;
  navigateToTaskView: (taskId?: string) => void;
  closeTaskView: () => void;
  openQuickTask: () => void;
  closeQuickTask: () => void;
  setTaskRunning: (isRunning: boolean) => void;
  
  
  // Utility functions
  getPagePath: (pageId: string) => NavigationItem[];
  initializeDemo: () => void;
  initializeDemoData: () => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

// Default AI actions
const defaultAIActions: AIAction[] = [
  {
    id: 'summarize',
    type: 'summarize',
    label: 'Summarize',
    description: 'Create a summary of the selected content',
    prompt: 'Summarize the following content in a clear and concise manner',
    category: 'analysis',
    icon: ''
  },
  {
    id: 'translate',
    type: 'translate',
    label: 'Translate',
    description: 'Translate content to another language',
    prompt: 'Translate the following content to {language}',
    parameters: { language: 'spanish' },
    category: 'content',
    icon: '🌐'
  },
  {
    id: 'draft-email',
    type: 'draft',
    label: 'Draft Email',
    description: 'Create an email draft based on the content',
    prompt: 'Create a professional email based on the following content',
    category: 'communication',
    icon: '✉'
  },
  {
    id: 'research',
    type: 'research',
    label: 'Research',
    description: 'Research and expand on the topic',
    prompt: 'Research and provide additional information about: {topic}',
    category: 'analysis',
    icon: 'search'
  },
  {
    id: 'improve-writing',
    type: 'custom',
    label: 'Improve Writing',
    description: 'Enhance the writing style and clarity',
    prompt: 'Improve the writing style, clarity, and flow of the following content',
    category: 'content',
    icon: 'edit'
  }
];

// Initialize demo workspace immediately
// Initialize a clean, production-ready workspace
const initializeDefaultWorkspace = () => {
  const workspaceId = generateId();
  const now = new Date();
  
  return {
    id: workspaceId,
    name: 'My Workspace',
    description: 'Your personal workspace for AI-powered work',
    ownerId: 'current-user',
    members: [],
    settings: {
      allowPublicPages: false,
      defaultPagePermissions: [],
      aiEnabled: true,
      integrations: []
    },
    createdAt: now,
    updatedAt: now
  };
};

// Legacy demo workspace (kept for backwards compatibility)
const initializeDemoWorkspace = initializeDefaultWorkspace;

// Workspace state persistence and URL handling utilities
const WORKSPACE_STORAGE_KEY = 'cyrenza-workspace-state';
const WORKSPACE_DATA_KEY = 'cyrenza-workspace-data';

// Define which state should be persisted
interface PersistedWorkspaceState {
  currentRoute: string | null;
  currentCanvasType: 'table' | 'document' | null;
  canvasTitle: string;
  sidebarCollapsed: boolean;
  currentProject: string | null; // Store ID only
  currentAIEmployee: string | null;
}

// Save workspace state to localStorage (user-scoped)
const saveWorkspaceState = (state: Partial<WorkspaceState>) => {
  try {
    const persistedState: PersistedWorkspaceState = {
      currentRoute: state.currentRoute || null,
      currentCanvasType: state.currentCanvasType || null,
      canvasTitle: state.canvasTitle || '',
      sidebarCollapsed: state.sidebarCollapsed || false,
      currentProject: state.currentProject?.id || null,
      currentAIEmployee: state.currentAIEmployee || null
    };
    
    const storageKey = getUserStorageKey(WORKSPACE_STORAGE_KEY);
    localStorage.setItem(storageKey, JSON.stringify(persistedState));
    console.log('💾 Workspace state saved for user:', persistedState);
  } catch (error) {
    console.warn('Failed to save workspace state:', error);
  }
};

// Load workspace state from localStorage (user-scoped)
const loadWorkspaceState = (): Partial<PersistedWorkspaceState> => {
  try {
    const storageKey = getUserStorageKey(WORKSPACE_STORAGE_KEY);
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved) as PersistedWorkspaceState;
      console.log(' Workspace state loaded:', parsed);
      return parsed;
    }
  } catch (error) {
    console.warn('Failed to load workspace state:', error);
  }
  return {};
};

// Parse URL for workspace navigation
const parseWorkspaceURL = (): Partial<PersistedWorkspaceState> => {
  try {
    const url = new URL(window.location.href);
    const route = url.searchParams.get('route');
    const canvasType = url.searchParams.get('canvasType') as 'table' | 'document' | null;
    const canvasTitle = url.searchParams.get('canvasTitle');
    const projectId = url.searchParams.get('projectId');
    const employeeId = url.searchParams.get('employeeId');
    
    const urlState: Partial<PersistedWorkspaceState> = {};
    
    if (route) urlState.currentRoute = route;
    if (canvasType) urlState.currentCanvasType = canvasType;
    if (canvasTitle) urlState.canvasTitle = canvasTitle;
    if (projectId) urlState.currentProject = projectId;
    if (employeeId) urlState.currentAIEmployee = employeeId;
    
    // URL state parsed
    return urlState;
  } catch (error) {
    console.warn('Failed to parse workspace URL:', error);
    return {};
  }
};

// Update URL to reflect current workspace state
const updateWorkspaceURL = (state: Partial<WorkspaceState>, options: { replace?: boolean } = {}) => {
  try {
    const url = new URL(window.location.href);
    
    // Clear existing workspace params
    url.searchParams.delete('route');
    url.searchParams.delete('canvasType');
    url.searchParams.delete('canvasTitle');
    url.searchParams.delete('projectId');
    url.searchParams.delete('employeeId');
    
    // Set current state params
    if (state.currentRoute) {
      url.searchParams.set('route', state.currentRoute);
    }
    if (state.currentCanvasType) {
      url.searchParams.set('canvasType', state.currentCanvasType);
    }
    if (state.canvasTitle) {
      url.searchParams.set('canvasTitle', state.canvasTitle);
    }
    if (state.currentProject?.id) {
      url.searchParams.set('projectId', state.currentProject.id);
    }
    if (state.currentAIEmployee) {
      url.searchParams.set('employeeId', state.currentAIEmployee);
    }
    
    // Update URL - use pushState for navigation history, replaceState for initial setup
    if (options.replace) {
      window.history.replaceState({}, '', url.toString());
    } else {
      window.history.pushState({}, '', url.toString());
    }
    console.log(' URL updated:', url.toString());
  } catch (error) {
    console.warn('Failed to update workspace URL:', error);
  }
};

// Initialize workspace state from URL and localStorage
const initializeWorkspaceState = () => {
  // Workspace initialization
  
  // First priority: URL parameters (for direct links, sharing, etc.)
  const urlState = parseWorkspaceURL();
  
  // Second priority: localStorage (for user's last session)
  const savedState = loadWorkspaceState();
  
  // Merge with URL taking priority
  const initialState = { ...savedState, ...urlState };
  
  // Initial state loaded
  return initialState;
};

export const useWorkspace = create<WorkspaceState>()(
  subscribeWithSelector((set, get) => {
    // Get initial state from URL/localStorage
    const initialState = initializeWorkspaceState();
    
    return {
      // Initial state - create workspace immediately
      currentWorkspace: initializeDemoWorkspace(),
      currentPage: null,
      currentAIEmployee: initialState.currentAIEmployee || null,
      currentProject: null, // Will be resolved later from ID
      currentRoute: initialState.currentRoute || null,
      navigationTree: [],
      pages: {},
      projects: {},
      aiSuggestions: [],
      activeAIRequests: {},
      availableActions: defaultAIActions,
      presence: {},
      comments: {},
      selectedBlocks: [],
      isEditingBlock: null,
      showTaskView: false,
      showSettingsModal: false,
      showConnectionsModal: false,
      showTeamspacesModal: false,
      showImportModal: false,
      showBillingModal: false,
      showQuickTask: false,
      showSidePeek: false,
      showInsightsPeek: false,
      selectedInsight: null,
      activeTaskId: null,
      activeTask: null,
      isTaskRunning: false,
      sidebarCollapsed: initialState.sidebarCollapsed || false,
      commandMenuOpen: false,
      rerunState: null,
      
      // Canvas state - restored from persistence
      currentCanvasType: initialState.currentCanvasType || null,
      canvasViewOptions: {},
      canvasTitle: initialState.canvasTitle || '',
      
      // Builder/Workflow state
      currentWorkflowName: 'Untitled Workflow',
      
      // Workspace View Mode
      workspaceViewMode: 'all',
      
      searchQuery: '',
      searchResults: [],
      activeFilters: [],
    
    // Workspace Management
    setCurrentWorkspace: (workspace) => {
      set({ currentWorkspace: workspace });
      get().updateNavigationTree();
    },
    
    updateWorkspace: (workspaceId, updates) => {
      set(state => ({
        currentWorkspace: state.currentWorkspace?.id === workspaceId 
          ? { ...state.currentWorkspace, ...updates, updatedAt: new Date() }
          : state.currentWorkspace
      }));
    },
    
    // Page Management
    createPage: async (parentId, template) => {
      const pageId = generateId();
      const now = new Date();
      const currentUser = 'current-user'; // TODO: Get from auth context
      
      const newPage: Page = {
        id: pageId,
        workspaceId: get().currentWorkspace?.id || '',
        parentId,
        title: template?.title || 'Untitled',
        icon: template?.icon,
        coverImage: template?.coverImage,
        content: template?.content || '',
        metadata: {
          isTemplate: false,
          isArchived: false,
          isPublic: false,
          tags: [],
          ...template?.metadata
        },
        permissions: template?.permissions || [],
        createdAt: now,
        updatedAt: now,
        createdBy: currentUser,
        lastEditedBy: currentUser
      };
      
      set(state => ({
        pages: { ...state.pages, [pageId]: newPage }
      }));
      
      get().updateNavigationTree();
      return pageId;
    },
    
    updatePage: (pageId, updates) => {
      set(state => ({
        pages: {
          ...state.pages,
          [pageId]: state.pages[pageId] 
            ? { ...state.pages[pageId], ...updates, updatedAt: new Date() }
            : state.pages[pageId]
        }
      }));
      get().updateNavigationTree();
    },
    
    deletePage: (pageId) => {
      set(state => {
        const newPages = { ...state.pages };
        delete newPages[pageId];
        return {
          pages: newPages,
          currentPage: state.currentPage?.id === pageId ? null : state.currentPage
        };
      });
      get().updateNavigationTree();
    },
    
    setCurrentPage: (pageId) => {
      const page = get().pages[pageId];
      if (page) {
        set({ currentPage: page, currentAIEmployee: null, currentRoute: null });
      }
    },

    setCurrentRoute: (route) => {
      // Prevent navigation while a task is actively running
      const currentState = get();
      if (currentState.isTaskRunning) {
        console.log('Navigation blocked: Task is currently running');
        return;
      }
      
      set({ 
        currentRoute: route, 
        currentPage: null, 
        currentAIEmployee: null, 
        currentProject: null,
        showTaskView: false,
        showQuickTask: false
      });

      // Create browser history entry for user navigation
      const newState = get();
      updateWorkspaceURL({
        currentRoute: newState.currentRoute,
        currentCanvasType: newState.currentCanvasType,
        canvasTitle: newState.canvasTitle,
        currentProject: newState.currentProject,
        currentAIEmployee: newState.currentAIEmployee
      });
    },

    setCurrentAIEmployee: (employeeId) => {
      set({ currentAIEmployee: employeeId, currentPage: null, currentProject: null, currentRoute: null });

      // Create browser history entry for user navigation
      const newState = get();
      updateWorkspaceURL({
        currentRoute: newState.currentRoute,
        currentCanvasType: newState.currentCanvasType,
        canvasTitle: newState.canvasTitle,
        currentProject: newState.currentProject,
        currentAIEmployee: newState.currentAIEmployee
      });
    },
    
    duplicatePage: async (pageId) => {
      const originalPage = get().pages[pageId];
      if (!originalPage) return '';
      
      const newPageId = await get().createPage(originalPage.parentId, {
        ...originalPage,
        title: `${originalPage.title} (Copy)`
      });
      
      return newPageId;
    },

    // Project Management
    createProject: async (projectData) => {
      const projectId = generateId();
      const now = new Date();
      
      const newProject: Project = {
        id: projectId,
        name: projectData.name || 'Untitled Project',
        description: projectData.description || '',
        icon: projectData.icon,
        status: projectData.status || 'planning',
        priority: projectData.priority || 'medium',
        category: projectData.category || 'General',
        teamMembers: projectData.teamMembers || [],
        startDate: projectData.startDate,
        dueDate: projectData.dueDate,
        budget: projectData.budget,
        timeline: projectData.timeline,
        createdAt: now,
        updatedAt: now,
        customTabs: [] // Start with no tabs - user creates everything
      };
      
      set(state => ({
        projects: { ...state.projects, [projectId]: newProject }
      }));
      
      // Automatically sync with API in background
      try {
        await get().saveProjectToAPI(projectId);
      } catch (error) {
        console.warn('Failed to save new project to API, keeping local copy:', error);
      }
      
      return projectId;
    },

    updateProject: (projectId, updates) => {
      set(state => ({
        projects: {
          ...state.projects,
          [projectId]: state.projects[projectId] 
            ? { ...state.projects[projectId], ...updates, updatedAt: new Date() }
            : state.projects[projectId]
        }
      }));
      
      // Auto-save to backend after project update
      setTimeout(() => {
        get().saveWorkspaceDataToAPI().catch(err => 
          console.warn('Auto-save failed after project update:', err)
        );
      }, 2000); // Debounce 2 seconds
    },

    deleteProject: (projectId) => {
      set(state => {
        const newProjects = { ...state.projects };
        delete newProjects[projectId];
        return {
          projects: newProjects,
          currentProject: state.currentProject?.id === projectId ? null : state.currentProject
        };
      });
      
      // Auto-save to backend after deletion
      setTimeout(() => {
        get().saveWorkspaceDataToAPI().catch(err => 
          console.warn('Auto-save failed after project deletion:', err)
        );
      }, 1000);
    },

    setCurrentProject: (projectId) => {
      console.log('setCurrentProject called with:', projectId);
      const project = projectId ? get().projects[projectId] : null;
      console.log('Project lookup result:', project);
      console.log('Setting currentProject to:', project);
      set({ currentProject: project, currentPage: null, currentAIEmployee: null });
      console.log('Store updated, new currentProject:', get().currentProject);

      // Create browser history entry for user navigation
      const newState = get();
      updateWorkspaceURL({
        currentRoute: newState.currentRoute,
        currentCanvasType: newState.currentCanvasType,
        canvasTitle: newState.canvasTitle,
        currentProject: newState.currentProject,
        currentAIEmployee: newState.currentAIEmployee
      });
    },

    addProjectMember: (projectId, member) => {
      const project = get().projects[projectId];
      if (!project) return;

      // Check if member is already in team
      if (!project.teamMembers.some(tm => tm.userId === member.userId)) {
        const fullMember: ProjectMember = {
          ...member,
          addedAt: new Date(),
          addedBy: 'system'
        };
        get().updateProject(projectId, {
          teamMembers: [...project.teamMembers, fullMember]
        });
      }
    },

    removeProjectMember: (projectId, userId) => {
      const project = get().projects[projectId];
      if (!project) return;

      get().updateProject(projectId, {
        teamMembers: project.teamMembers.filter(member => member.userId !== userId)
      });
    },

    assignAIEmployee: (_projectId, _employeeId) => {
      // AI employees are not supported in the current Project type
      console.warn('AI employee assignment not supported in current Project type');
    },

    unassignAIEmployee: (_projectId, _employeeId) => {
      // AI employees are not supported in the current Project type
      console.warn('AI employee unassignment not supported in current Project type');
    },

    // Project Custom Tabs Management
    addProjectTab: (projectId, tabName, icon) => {
      const project = get().projects[projectId];
      if (!project) return '';

      const newTabId = generateId();
      const newTab = {
        id: newTabId,
        name: tabName,
        icon: icon,
        order: (project.customTabs?.length || 0) + 1,
        content: ''
      };

      const customTabs = project.customTabs || [];
      get().updateProject(projectId, {
        customTabs: [...customTabs, newTab]
      });

      return newTabId;
    },

    updateProjectTab: (projectId, tabId, updates) => {
      const project = get().projects[projectId];
      if (!project?.customTabs) return;

      const updatedTabs = project.customTabs.map(tab =>
        tab.id === tabId ? { ...tab, ...updates } : tab
      );

      get().updateProject(projectId, {
        customTabs: updatedTabs
      });
    },

    deleteProjectTab: (projectId, tabId) => {
      const project = get().projects[projectId];
      if (!project?.customTabs) return;

      const updatedTabs = project.customTabs.filter(tab => tab.id !== tabId);
      get().updateProject(projectId, {
        customTabs: updatedTabs
      });
    },

    reorderProjectTabs: (projectId, tabIds) => {
      const project = get().projects[projectId];
      if (!project?.customTabs) return;

      const reorderedTabs = tabIds.map((tabId, index) => {
        const tab = project.customTabs!.find(t => t.id === tabId);
        return tab ? { ...tab, order: index + 1 } : null;
      }).filter(Boolean) as any[];

      get().updateProject(projectId, {
        customTabs: reorderedTabs
      });
    },
    
    // AI Integration
    executeAIAction: async (action, context) => {
      const requestId = generateId();
      const now = new Date();
      
      const aiRequest: AIRequest = {
        id: requestId,
        workspaceId: get().currentWorkspace?.id || '',
        pageId: context.pageId,
        userId: 'current-user',
        type: 'action',
        prompt: action.prompt,
        status: 'processing',
        metadata: {
          model: 'gpt-4',
          context: context.selectedText ? [context.selectedText] : []
        },
        createdAt: now
      };
      
      set(state => ({
        activeAIRequests: {
          ...state.activeAIRequests,
          [requestId]: aiRequest
        }
      }));
      
      // Simulate AI processing
      setTimeout(() => {
        const response = `AI response for ${action.label}: This is a simulated response based on the action "${action.description}".`;
        
        set(state => ({
          activeAIRequests: {
            ...state.activeAIRequests,
            [requestId]: {
              ...state.activeAIRequests[requestId],
              response,
              status: 'completed',
              completedAt: new Date()
            }
          }
        }));
        
        // AI response completed - could update page content directly if needed
        console.log('AI response completed:', response);
      }, 2000);
      
      return requestId;
    },
    
    addAISuggestion: (suggestion) => {
      set(state => ({
        aiSuggestions: [...state.aiSuggestions, suggestion]
      }));
    },
    
    dismissAISuggestion: (suggestionId) => {
      set(state => ({
        aiSuggestions: state.aiSuggestions.filter(s => s.id !== suggestionId)
      }));
    },
    
    generateAIPage: async (suggestion) => {
      if (suggestion.pageTemplate) {
        return await get().createPage(undefined, suggestion.pageTemplate);
      }
      return '';
    },
    
    // Collaboration
    updatePresence: (userId, presence) => {
      set(state => ({
        presence: { ...state.presence, [userId]: presence }
      }));
    },
    
    addComment: (blockId, comment) => {
      const commentId = generateId();
      const newComment: Comment = {
        ...comment,
        id: commentId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      set(state => ({
        comments: {
          ...state.comments,
          [blockId]: [...(state.comments[blockId] || []), newComment]
        }
      }));
      
      return commentId;
    },
    
    resolveComment: (commentId) => {
      set(state => {
        const newComments = { ...state.comments };
        Object.keys(newComments).forEach(blockId => {
          newComments[blockId] = newComments[blockId].map(comment =>
            comment.id === commentId 
              ? { ...comment, resolved: true, updatedAt: new Date() }
              : comment
          );
        });
        return { comments: newComments };
      });
    },
    
    // Navigation
    updateNavigationTree: () => {
      const pages = Object.values(get().pages);
      const workspaceId = get().currentWorkspace?.id;
      
      if (!workspaceId) {
        set({ navigationTree: [] });
        return;
      }
      
      const buildTree = (parentId?: string): NavigationItem[] => {
        return pages
          .filter(page => page.parentId === parentId && page.workspaceId === workspaceId)
          .sort((a, b) => a.title.localeCompare(b.title))
          .map(page => ({
            id: page.id,
            type: 'page' as const,
            title: page.title,
            icon: page.icon,
            href: `/workspace/${workspaceId}/page/${page.id}`,
            children: buildTree(page.id),
            hasChildren: pages.some(p => p.parentId === page.id),
            metadata: {
              lastModified: page.updatedAt,
              unreadComments: Object.values(get().comments[page.id] || {}).filter(c => !c.resolved).length
            }
          }));
      };
      
      set({ navigationTree: buildTree() });
    },
    
    expandNavigationItem: (itemId) => {
      set(state => ({
        navigationTree: updateTreeExpansion(state.navigationTree, itemId, true)
      }));
    },
    
    collapseNavigationItem: (itemId) => {
      set(state => ({
        navigationTree: updateTreeExpansion(state.navigationTree, itemId, false)
      }));
    },
    
    // UI State
    selectBlock: (blockId, multiSelect = false) => {
      set(state => ({
        selectedBlocks: multiSelect 
          ? [...state.selectedBlocks, blockId]
          : [blockId]
      }));
    },
    
    clearSelection: () => {
      set({ selectedBlocks: [] });
    },
    
    startEditingBlock: (blockId) => {
      set({ isEditingBlock: blockId });
    },
    
    stopEditingBlock: () => {
      set({ isEditingBlock: null });
    },
    
    toggleSidebar: () => {
      set(state => ({ sidebarCollapsed: !state.sidebarCollapsed }));
    },
    
    openCommandMenu: () => {
      set({ commandMenuOpen: true });
    },
    
    closeCommandMenu: () => {
      set({ commandMenuOpen: false });
    },
    
    openSettingsModal: () => {
      set({ showSettingsModal: true });
    },
    
    closeSettingsModal: () => {
      set({ showSettingsModal: false });
    },
    
    openConnectionsModal: () => {
      set({ showConnectionsModal: true });
    },
    
    closeConnectionsModal: () => {
      set({ showConnectionsModal: false });
    },
    
    openTeamspacesModal: () => {
      set({ showTeamspacesModal: true });
    },
    
    closeTeamspacesModal: () => {
      set({ showTeamspacesModal: false });
    },
    
    openImportModal: () => {
      set({ showImportModal: true });
    },
    
    closeImportModal: () => {
      set({ showImportModal: false });
    },
    
    openBillingModal: () => {
      set({ showBillingModal: true });
    },
    
    closeBillingModal: () => {
      set({ showBillingModal: false });
    },
    
    openSidePeek: () => {
      set({ showSidePeek: true });
    },
    
    closeSidePeek: () => {
      set({ showSidePeek: false });
    },
    
    openInsightsPeek: (insight) => {
      set({ showInsightsPeek: true, selectedInsight: insight });
    },
    
    closeInsightsPeek: () => {
      set({ showInsightsPeek: false, selectedInsight: null });
    },
    
    // Canvas Management Actions
    setCanvasType: (type) => {
      set({ currentCanvasType: type });

      // Create browser history entry for user navigation
      const newState = get();
      updateWorkspaceURL({
        currentRoute: newState.currentRoute,
        currentCanvasType: newState.currentCanvasType,
        canvasTitle: newState.canvasTitle,
        currentProject: newState.currentProject,
        currentAIEmployee: newState.currentAIEmployee
      });
    },
    
    setCanvasViewOptions: (options) => {
      set({ canvasViewOptions: options });
    },
    
    setCanvasTitle: (title) => {
      set({ canvasTitle: title });
    },
    
    // Builder/Workflow Management
    setWorkflowName: (name) => {
      set({ currentWorkflowName: name });
    },
    
    // Workspace View Mode
    setWorkspaceViewMode: (mode) => {
      set({ workspaceViewMode: mode });
    },
    
    // Search
    search: async (query) => {
      set({ searchQuery: query });
      
      if (!query.trim()) {
        set({ searchResults: [] });
        return [];
      }
      
      // Simulate search
      const pages = Object.values(get().pages);
      
      const results: SearchResult[] = [
        ...pages
          .filter(page => 
            page.title.toLowerCase().includes(query.toLowerCase()) ||
            page.metadata.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
          )
          .map(page => ({
            type: 'page' as const,
            id: page.id,
            title: page.title,
            content: page.title,
            pageId: page.id,
            workspaceId: page.workspaceId,
            relevance: 0.9,
            highlights: [page.title]
          }))
      ];
      
      set({ searchResults: results });
      return results;
    },
    
    applyFilter: (filter) => {
      set(state => ({
        activeFilters: [...state.activeFilters, filter]
      }));
    },
    
    removeFilter: (filterIndex) => {
      set(state => ({
        activeFilters: state.activeFilters.filter((_, index) => index !== filterIndex)
      }));
    },
    
    clearFilters: () => {
      set({ activeFilters: [] });
    },
    
    // Task Integration Functions
    createTaskFromChat: async (message, employeeId, attachments = []) => {
      try {
        // Import task management store dynamically to avoid circular dependencies
        console.log(' workspace.createTaskFromChat called with:', { message, employeeId, attachments });
        
        const { useTaskManagement } = await import('./taskManagement');
        const taskStore = useTaskManagement.getState();
        
        console.log(' Task store state:', { tasksCount: taskStore.tasks.length });
        
        // Create the task from the message
        const taskId = await taskStore.createTaskFromMessage(message);
        
        console.log('🆔 Created task ID:', taskId);
        
        // Link any uploaded files to this task
        if (attachments.length > 0) {
          try {
            const { useFileManagement } = await import('./fileManagement');
            const fileStore = useFileManagement.getState();
            
            // Update files that match the attachment names with the task ID
            Object.values(fileStore.files).forEach(file => {
              if (attachments.includes(file.name) && file.source === 'chat') {
                fileStore.updateFile(file.id, {
                  metadata: {
                    ...file.metadata,
                    taskId: taskId
                  }
                });
                console.log(' Linked file to task:', { fileName: file.name, taskId });
              }
            });
          } catch (error) {
            console.warn('Failed to link files to task:', error);
          }
        }
        
        // If an employee is assigned, update the task
        if (employeeId && taskId) {
          console.log(' Assigning employee to task:', employeeId);
          const task = taskStore.tasks.find(t => t.id === taskId);
          if (task) {
            taskStore.updateTask(taskId, {
              assignedEmployeeId: employeeId,
              userNotes: attachments.length > 0 ? `Attachments: ${attachments.join(', ')}` : undefined
            });
            console.log(' Task updated with employee assignment');
          } else {
            console.warn(' Task not found for employee assignment:', taskId);
          }
        }
        
        return taskId;
      } catch (error) {
        console.error('Failed to create task from chat:', error);
        throw error;
      }
    },

    // Rerun task functionality - shows prompt in chat with typewriter effect
    rerunTaskFromChat: async (originalPrompt, employeeId, attachments = []) => {
      try {
        console.log(' workspace.rerunTaskFromChat called with:', { originalPrompt, employeeId, attachments });
        
        // Set the rerun state immediately - this will trigger the typewriter effect wherever the user currently is
        console.log(' Setting rerun state to trigger typewriter effect');
        set({ 
          rerunState: {
            isRerunning: true,
            originalPrompt,
            employeeId,
            attachments
          }
        });
        
        // The AnimatedAIChat will handle the rest of the sequence:
        // 1. Typewriter effect (wherever the user currently is)
        // 2. Loading state (2 seconds)
        // 3. Task creation and navigation to TaskViewPanel
        
        // Return a promise that resolves when the sequence is done
        // (This is just for the caller, the actual work is done in AnimatedAIChat)
        return new Promise((resolve) => {
          // The sequence takes approximately: typewriter time + 2 seconds loading + task creation
          const estimatedTime = (originalPrompt.length * 30) + 2000 + 500; // ms
          setTimeout(() => resolve('rerun-initiated'), estimatedTime);
        });
        
      } catch (error) {
        console.error(' Failed to initiate rerun:', error);
        // Clear rerun state on error
        set({ rerunState: null });
        throw error;
      }
    },

    runTaskDirectly: (task) => {
      console.log(' Running task directly with Fortune 500 execution:', task.title);
      
      // Set the active task and show the TaskViewPanel immediately
      set({
        showTaskView: true,
        activeTaskId: task.id,
        activeTask: {
          id: task.id,
          title: task.title,
          description: task.description,
          aiEmployee: task.aiEmployee,
          status: 'not-started', // Set to not-started to trigger fresh execution
          assignedEmployeeId: task.aiEmployee,
          // Add additional fields that TaskViewPanel might need
          priority: task.priority || 'high',
          category: 'enterprise-task',
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        },
        isTaskRunning: false // Ensure task is not marked as already running
      });
      
      console.log(' Task view opened directly with enterprise execution for:', task.title);
      
      // Force a small delay to ensure TaskViewPanel has mounted and can start execution
      setTimeout(() => {
        console.log(' Task execution should now start automatically in TaskViewPanel');
      }, 100);
    },

    clearRerunState: () => {
      set({ rerunState: null });
    },

    navigateToTaskView: (taskId) => {
      console.log('🧭 workspace.navigateToTaskView called with taskId:', taskId);
      
      set({ 
        showTaskView: true, 
        activeTaskId: taskId || null,
        currentRoute: null, // Clear current route to ensure TaskViewPanel shows
      });
      
      console.log(' Task view state updated:', { showTaskView: true, activeTaskId: taskId, currentRoute: null });
      
      // Set the current AI employee to show task view
      const state = get();
      
      // If we have a taskId, we can find the assigned employee
      if (taskId) {
        console.log('[Workspace] Looking for task to set employee...');
        // Import task management store to get task details
        import('./taskManagement').then(({ useTaskManagement }) => {
          const taskStore = useTaskManagement.getState();
          const task = taskStore.tasks.find(t => t.id === taskId);
          
          // If task doesn't exist, log warning - no demo task creation
          if (!task) {
            console.warn('⚠️ Task not found for taskId:', taskId);
            console.log('💡 Task should be created via backend API first');
          } else {
            console.log('✅ Found task:', task.title);
            
            if (task.assignedEmployeeId) {
              console.log('👤 Setting current AI employee:', task.assignedEmployeeId);
              state.setCurrentAIEmployee(task.assignedEmployeeId);
              // Set as active task for TaskViewPanel
              set({ activeTask: task });
            } else {
              console.warn('⚠️ No assigned employee found for task');
            }
          }
        });
      } else {
        console.warn('⚠️ No taskId provided to navigateToTaskView');
      }
      
      // Set the task view state
      set({ 
        showTaskView: true, 
        activeTaskId: taskId || null
      });
    },

    closeTaskView: () => {
      set({ 
        showTaskView: false, 
        activeTaskId: null 
      });
    },

    openQuickTask: () => {
      set({ 
        showQuickTask: true,
        showTaskView: false,
        currentPage: null,
        currentAIEmployee: null,
        currentProject: null
      });
    },

    closeQuickTask: () => {
      set({ 
        showQuickTask: false
      });
    },

    setTaskRunning: (isRunning) => {
      set({ isTaskRunning: isRunning });
    },

    // API Integration Methods
    syncProjectsWithAPI: async () => {
      try {
        console.log(' Syncing projects with Cyrenza API Gateway...');
        
        // First, load projects from API
        await get().loadProjectsFromAPI();
        
        // Then, save any local projects that don't exist on server
        const localProjects = Object.values(get().projects);
        for (const project of localProjects) {
          try {
            await get().saveProjectToAPI(project.id);
          } catch (error) {
            console.warn(`Failed to sync project ${project.id}:`, error);
          }
        }
        
        console.log(' Projects synced successfully');
      } catch (error) {
        console.error(' Failed to sync projects:', error);
        throw error;
      }
    },

    saveProjectToAPI: async (projectId: string) => {
      try {
        const project = get().projects[projectId];
        const workspaceId = get().currentWorkspace?.id;
        
        if (!project) {
          console.warn(`Project ${projectId} not found locally`);
          return;
        }

        if (!workspaceId) {
          console.warn('⚠️ No workspace selected, cannot save project to API');
          return;
        }

        console.log(` Saving project ${project.name} to API...`);
        
        // Convert project to API format (using snake_case for backend)
        const projectData = {
          name: project.name,
          description: project.description || '',
          team_id: workspaceId,
          status: project.status as 'active' | 'archived' || 'active',
        };

        // Try to create/update project via new unified service
        const response = await projectsService.create(projectData);
        
        if (response.success && response.data) {
          console.log(` Project ${project.name} saved to API:`, response.data);
        } else {
          console.warn(` Project save returned no data:`, response);
        }
      } catch (error) {
        console.error(` Failed to save project ${projectId} to API:`, error);
        // Don't throw - allow local operation to continue
      }
    },

    loadProjectsFromAPI: async () => {
      try {
        console.log('📥 Loading projects from Cyrenza API Gateway...');
        
        const workspaceId = get().currentWorkspace?.id;
        
        if (!workspaceId) {
          console.warn('⚠️ No workspace selected, cannot load projects from API');
          return;
        }

        // Try to load projects from API using new unified service
        let apiProjects = [];
        
        try {
          const response = await projectsService.list({
            team_id: workspaceId,
            status: 'active',
          });
          
          if (response.success && response.data) {
            apiProjects = Array.isArray(response.data) ? response.data : [];
          } else {
            console.warn('API call returned no data:', response);
            return;
          }
        } catch (apiError) {
          console.warn('API call failed, using local projects only:', apiError);
          return;
        }

        // Convert API projects to local format and merge
        const currentProjects = get().projects;
        const mergedProjects = { ...currentProjects };

        for (const apiProject of apiProjects) {
          // Map backend Project type to local Project type
          const convertedProject: Project = {
            id: apiProject.id,
            name: apiProject.name || 'Untitled Project',
            description: apiProject.description || '',
            icon: '📁', // Default icon since backend doesn't have this yet
            status: 'planning', // Map backend status to local status
            priority: 'medium', // Default since backend doesn't have this yet
            category: 'General', // Default since backend doesn't have this yet
            teamMembers: [], // TODO: Map from apiProject.members when relations are included
            startDate: undefined,
            dueDate: undefined,
            budget: undefined,
            timeline: undefined,
            customTabs: [],
            createdAt: new Date(apiProject.created_at || Date.now()),
            updatedAt: new Date(apiProject.updated_at || Date.now())
          };

          mergedProjects[apiProject.id] = convertedProject;
        }

        set({ projects: mergedProjects });
        console.log(`✅ Loaded ${apiProjects.length} projects from API`);
      } catch (error) {
        console.error('❌ Failed to load projects from API:', error);
        // Don't throw - allow local operation to continue
      }
    },

    // Save complete workspace data to backend
    saveWorkspaceDataToAPI: async () => {
      try {
        const state = get();
        const workspaceId = state.currentWorkspace?.id;
        
        if (!workspaceId) {
          console.warn('⚠️ No workspace selected, cannot save to API');
          return;
        }

        console.log('💾 Saving workspace data to API...');
        
        // Prepare data for backend
        const projects = Object.values(state.projects);
        const pages = Object.values(state.pages);
        
        const response = await workspaceService.saveUserState(workspaceId, {
          projects: projects.map(p => ({
            id: p.id,
            name: p.name,
            description: p.description,
            icon: p.icon,
            status: p.status,
            priority: p.priority,
            category: p.category,
            teamMembers: p.teamMembers,
            startDate: p.startDate,
            dueDate: p.dueDate,
            budget: p.budget,
            timeline: p.timeline,
            customTabs: p.customTabs,
            createdAt: p.createdAt,
            updatedAt: p.updatedAt
          })),
          pages: pages.map(p => ({
            id: p.id,
            title: p.title,
            icon: p.icon,
            content: p.content,
            parentId: p.parentId,
            createdAt: p.createdAt,
            updatedAt: p.updatedAt
          })),
          uiState: {
            sidebarCollapsed: state.sidebarCollapsed,
            workspaceViewMode: state.workspaceViewMode
          }
        });
        
        if (response.success) {
          console.log('✅ Workspace data saved to API');
          
          // Also save to localStorage as backup
          const storageKey = getUserStorageKey(WORKSPACE_DATA_KEY);
          localStorage.setItem(storageKey, JSON.stringify({
            projects,
            pages,
            timestamp: new Date().toISOString()
          }));
        } else {
          console.warn('⚠️ Workspace save returned unsuccessful:', response);
        }
      } catch (error) {
        console.error('❌ Failed to save workspace data to API:', error);
        // Still save to localStorage as fallback
        try {
          const state = get();
          const storageKey = getUserStorageKey(WORKSPACE_DATA_KEY);
          localStorage.setItem(storageKey, JSON.stringify({
            projects: Object.values(state.projects),
            pages: Object.values(state.pages),
            timestamp: new Date().toISOString()
          }));
          console.log('💾 Saved to localStorage as fallback');
        } catch (storageError) {
          console.error('❌ Failed to save to localStorage:', storageError);
        }
      }
    },

    // Load complete workspace data from backend
    loadWorkspaceDataFromAPI: async () => {
      try {
        const workspaceId = get().currentWorkspace?.id;
        
        if (!workspaceId) {
          console.warn('⚠️ No workspace selected, cannot load from API');
          return;
        }

        console.log('📥 Loading workspace data from API...');
        
        const response = await workspaceService.loadUserState(workspaceId);
        
        if (response.success && response.data) {
          const { projects, pages, uiState } = response.data;
          
          // Convert arrays to indexed objects
          const projectsObj: { [key: string]: Project } = {};
          if (projects && Array.isArray(projects)) {
            projects.forEach((p: any) => {
              projectsObj[p.id] = {
                ...p,
                createdAt: new Date(p.createdAt),
                updatedAt: new Date(p.updatedAt)
              };
            });
          }
          
          const pagesObj: { [key: string]: Page } = {};
          if (pages && Array.isArray(pages)) {
            pages.forEach((p: any) => {
              pagesObj[p.id] = {
                ...p,
                createdAt: new Date(p.createdAt),
                updatedAt: new Date(p.updatedAt)
              };
            });
          }
          
          // Update state with loaded data
          set({
            projects: projectsObj,
            pages: pagesObj,
            sidebarCollapsed: uiState?.sidebarCollapsed ?? false,
            workspaceViewMode: uiState?.workspaceViewMode ?? 'all'
          });
          
          console.log(`✅ Loaded workspace data: ${Object.keys(projectsObj).length} projects, ${Object.keys(pagesObj).length} pages`);
          
          // Also save to localStorage for offline access
          const storageKey = getUserStorageKey(WORKSPACE_DATA_KEY);
          localStorage.setItem(storageKey, JSON.stringify({
            projects: Object.values(projectsObj),
            pages: Object.values(pagesObj),
            timestamp: new Date().toISOString()
          }));
        } else {
          console.warn('⚠️ No workspace data found on API, trying localStorage...');
          // Try to load from localStorage as fallback
          const storageKey = getUserStorageKey(WORKSPACE_DATA_KEY);
          const saved = localStorage.getItem(storageKey);
          if (saved) {
            const data = JSON.parse(saved);
            const projectsObj: { [key: string]: Project } = {};
            const pagesObj: { [key: string]: Page } = {};
            
            if (data.projects) {
              data.projects.forEach((p: any) => {
                projectsObj[p.id] = {
                  ...p,
                  createdAt: new Date(p.createdAt),
                  updatedAt: new Date(p.updatedAt)
                };
              });
            }
            
            if (data.pages) {
              data.pages.forEach((p: any) => {
                pagesObj[p.id] = {
                  ...p,
                  createdAt: new Date(p.createdAt),
                  updatedAt: new Date(p.updatedAt)
                };
              });
            }
            
            set({ projects: projectsObj, pages: pagesObj });
            console.log('💾 Loaded from localStorage fallback');
          }
        }
      } catch (error) {
        console.error('❌ Failed to load workspace data from API:', error);
        // Try localStorage as fallback
        try {
          const storageKey = getUserStorageKey(WORKSPACE_DATA_KEY);
          const saved = localStorage.getItem(storageKey);
          if (saved) {
            const data = JSON.parse(saved);
            const projectsObj: { [key: string]: Project } = {};
            const pagesObj: { [key: string]: Page } = {};
            
            if (data.projects) {
              data.projects.forEach((p: any) => {
                projectsObj[p.id] = {
                  ...p,
                  createdAt: new Date(p.createdAt),
                  updatedAt: new Date(p.updatedAt)
                };
              });
            }
            
            if (data.pages) {
              data.pages.forEach((p: any) => {
                pagesObj[p.id] = {
                  ...p,
                  createdAt: new Date(p.createdAt),
                  updatedAt: new Date(p.updatedAt)
                };
              });
            }
            
            set({ projects: projectsObj, pages: pagesObj });
            console.log('💾 Loaded from localStorage after API error');
          }
        } catch (storageError) {
          console.error('❌ Failed to load from localStorage:', storageError);
        }
      }
    },

    // Missing required methods
    getPagePath: (pageId: string) => {
      const pages = get().pages;
      const path: NavigationItem[] = [];
      
      let currentPage = pages[pageId];
      while (currentPage) {
        path.unshift({
          id: currentPage.id,
          title: currentPage.title,
          type: 'page',
          icon: currentPage.icon,
          href: `/workspace/page/${currentPage.id}`,
          children: []
        });
        
        if (currentPage.parentId) {
          currentPage = pages[currentPage.parentId];
        } else {
          break;
        }
      }
      
      return path;
    },

    initializeDemo: () => {
      // Initialize clean workspace for production
      const defaultWorkspace = initializeDefaultWorkspace();
      set({ currentWorkspace: defaultWorkspace });
      get().updateNavigationTree();
      console.log(' Clean workspace initialized');
    },

    initializeDemoData: () => {
      // Production: Initialize with clean, empty workspace
      // No demo projects, no demo tasks, no sample data
      get().initializeDemo();
      
      console.log(' Production workspace initialized - ready for user data');
    }
  };
  })
);

// Add state persistence subscription
useWorkspace.subscribe(
  (state) => ({
    currentRoute: state.currentRoute,
    currentCanvasType: state.currentCanvasType,
    canvasTitle: state.canvasTitle,
    sidebarCollapsed: state.sidebarCollapsed,
    currentProject: state.currentProject,
    currentAIEmployee: state.currentAIEmployee
  }),
  (persistableState) => {
    // Save to localStorage
    saveWorkspaceState(persistableState);
    // Update URL - use replace for automatic sync to avoid creating excessive history entries
    updateWorkspaceURL(persistableState, { replace: true });
  },
  {
    // Only persist when these specific fields change
    equalityFn: (prev, curr) => 
      prev.currentRoute === curr.currentRoute &&
      prev.currentCanvasType === curr.currentCanvasType &&
      prev.canvasTitle === curr.canvasTitle &&
      prev.sidebarCollapsed === curr.sidebarCollapsed &&
      prev.currentProject?.id === curr.currentProject?.id &&
      prev.currentAIEmployee === curr.currentAIEmployee
  }
);

// Project restoration logic - resolve project from stored ID
if (typeof window !== 'undefined') {
  // Wait for store to be fully initialized then restore project
  setTimeout(() => {
    try {
      const initialState = initializeWorkspaceState();
      const store = useWorkspace.getState();
      
      // Restore project from ID if available
      if (initialState.currentProject && store.projects[initialState.currentProject]) {
        console.log(' Restoring project from stored ID:', initialState.currentProject);
        store.setCurrentProject(initialState.currentProject);
      }
      
      console.log(' Workspace restoration complete');
    } catch (error) {
      console.warn('Failed to restore workspace project:', error);
    }
  }, 100); // Small delay to ensure store is initialized
}

// Helper function to update tree expansion state
function updateTreeExpansion(
  tree: NavigationItem[], 
  itemId: string, 
  expanded: boolean
): NavigationItem[] {
  return tree.map(item => {
    if (item.id === itemId) {
      return { ...item, isExpanded: expanded };
    }
    if (item.children) {
      return {
        ...item,
        children: updateTreeExpansion(item.children, itemId, expanded)
      };
    }
    return item;
  });
}
