/**
 * Records Store
 * 
 * Purpose: Vault, Artifacts, Encyclopedia, Sources, Connections
 * This is one domain with five tabs.
 * 
 * Provides full CRUD operations for all record types.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ============================================================================
// Types
// ============================================================================

export type RecordsTab = 'vault' | 'artifacts' | 'encyclopedia' | 'sources' | 'connections';

export interface VaultFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  url?: string;
  content?: string;
}

export interface VaultFolder {
  id: string;
  name: string;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
  files: VaultFile[];
}

export interface Source {
  id: string;
  title: string;
  organization: string;
  url: string;
  displayUrl: string;
  type: string;
  typeColor: string;
  dateAdded: string;
  usage: {
    aiEmployee: string;
    task: string;
    extractedData: string;
    citations: number;
  };
}

export interface EncyclopediaArticle {
  id: string;
  title: string;
  category: 'glossary' | 'compliance' | 'regulations' | 'how-to' | 'best-practices' | 'domain-knowledge';
  content: string;
  summary: string;
  lastUpdated: string;
  updatedBy: string;
  tags: string[];
  relatedPages: string[];
}

export interface Artifact {
  id: string;
  title: string;
  type: 'report' | 'summary' | 'recommendation' | 'insight' | 'anomaly' | 'intelligence';
  createdBy: string;
  createdAt: string;
  conversationId?: string;
  sources: string[];
  content: string;
  tags: string[];
  linkedContext: {
    taskId?: string;
    projectId?: string;
    prompt?: string;
  };
}

export interface Connection {
  id: string;
  name: string;
  category: 'google' | 'microsoft' | 'productivity' | 'crm' | 'automation';
  icon: string;
  isConnected: boolean;
  lastSynced?: string;
  accountEmail?: string;
}

// ============================================================================
// Store Interface
// ============================================================================

interface RecordsState {
  // Tab State
  activeTab: RecordsTab;
  selectedRecordId: string | null;
  selectedFolderId: string | null;
  
  // Data
  vaultFolders: VaultFolder[];
  sources: Source[];
  articles: EncyclopediaArticle[];
  artifacts: Artifact[];
  connections: Connection[];
  
  // Filters
  filters: {
    search: string;
    types: string[];
    dateRange: { start: Date | null; end: Date | null };
  };
  searchQuery: string;
  
  // Loading States
  isLoading: boolean;
  isSaving: boolean;
  
  // Actions - Navigation
  setActiveTab: (tab: RecordsTab) => void;
  selectRecord: (recordId: string | null) => void;
  selectFolder: (folderId: string | null) => void;
  setFilters: (filters: Partial<RecordsState['filters']>) => void;
  setSearchQuery: (query: string) => void;
  clearFilters: () => void;
  
  // Actions - Initialization
  initializeRecords: () => Promise<void>;
  
  // Actions - Vault
  fetchVaultFolders: () => Promise<void>;
  createFolder: (name: string, files?: File[]) => Promise<VaultFolder>;
  updateFolder: (id: string, updates: Partial<VaultFolder>) => Promise<boolean>;
  deleteFolder: (id: string) => Promise<boolean>;
  addFilesToFolder: (folderId: string, files: File[]) => Promise<boolean>;
  removeFileFromFolder: (folderId: string, fileId: string) => Promise<boolean>;
  
  // Actions - Sources
  addSource: (source: Omit<Source, 'id' | 'dateAdded'>) => Promise<Source>;
  deleteSource: (id: string) => Promise<boolean>;
  
  // Actions - Encyclopedia
  createArticle: (article: Omit<EncyclopediaArticle, 'id' | 'lastUpdated'>) => Promise<EncyclopediaArticle>;
  updateArticle: (id: string, updates: Partial<EncyclopediaArticle>) => Promise<boolean>;
  deleteArticle: (id: string) => Promise<boolean>;
  
  // Actions - Connections
  connectService: (serviceId: string) => Promise<boolean>;
  disconnectService: (serviceId: string) => Promise<boolean>;
}

// ============================================================================
// Helpers
// ============================================================================

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const defaultFilters = {
  search: '',
  types: [],
  dateRange: { start: null, end: null }
};

// ============================================================================
// Store
// ============================================================================

export const useRecordsStore = create<RecordsState>()(
  persist(
    (set) => ({
      // Initial State - Navigation
      activeTab: 'vault',
      selectedRecordId: null,
      selectedFolderId: null,
      
      // Initial State - Data
      vaultFolders: [],
      sources: [],
      articles: [],
      artifacts: [],
      connections: [],
      
      // Initial State - Filters
      filters: defaultFilters,
      searchQuery: '',
      
      // Initial State - Loading
      isLoading: false,
      isSaving: false,

      // Actions - Navigation
      setActiveTab: (tab) => set({ 
        activeTab: tab,
        selectedRecordId: null,
        selectedFolderId: null,
        searchQuery: '',
        filters: defaultFilters
      }),
      
      selectRecord: (recordId) => set({ selectedRecordId: recordId }),
      
      selectFolder: (folderId) => set({ selectedFolderId: folderId }),
      
      setFilters: (newFilters) => set((state) => ({
        filters: { ...state.filters, ...newFilters }
      })),
      
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      clearFilters: () => set({ 
        filters: defaultFilters,
        searchQuery: ''
      }),

      // Actions - Initialization
      initializeRecords: async () => {
        set({ isLoading: true });
        try {
          // TODO: Replace with API calls
          // For now, data starts empty and comes from API
          set({ isLoading: false });
        } catch {
          set({ isLoading: false });
        }
      },

      // Actions - Vault
      fetchVaultFolders: async () => {
        set({ isLoading: true });
        try {
          // TODO: Replace with vaultService.listFolders()
          set({ isLoading: false });
        } catch {
          set({ isLoading: false });
        }
      },

      createFolder: async (name, files) => {
        set({ isSaving: true });
        const folder: VaultFolder = {
          id: generateId(),
          name,
          itemCount: files?.length || 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          files: []
        };
        
        set((state) => ({
          vaultFolders: [...state.vaultFolders, folder],
          isSaving: false
        }));
        
        return folder;
      },

      updateFolder: async (id, updates) => {
        set((state) => ({
          vaultFolders: state.vaultFolders.map(f =>
            f.id === id ? { ...f, ...updates, updatedAt: new Date().toISOString() } : f
          )
        }));
        return true;
      },

      deleteFolder: async (id) => {
        set((state) => ({
          vaultFolders: state.vaultFolders.filter(f => f.id !== id)
        }));
        return true;
      },

      addFilesToFolder: async (folderId, files) => {
        const newFiles: VaultFile[] = files.map(file => ({
          id: generateId(),
          name: file.name,
          type: file.type,
          size: file.size,
          uploadedAt: new Date().toISOString()
        }));
        
        set((state) => ({
          vaultFolders: state.vaultFolders.map(f =>
            f.id === folderId 
              ? { 
                  ...f, 
                  files: [...f.files, ...newFiles],
                  itemCount: f.itemCount + newFiles.length,
                  updatedAt: new Date().toISOString()
                } 
              : f
          )
        }));
        return true;
      },

      removeFileFromFolder: async (folderId, fileId) => {
        set((state) => ({
          vaultFolders: state.vaultFolders.map(f =>
            f.id === folderId 
              ? { 
                  ...f, 
                  files: f.files.filter(file => file.id !== fileId),
                  itemCount: Math.max(0, f.itemCount - 1),
                  updatedAt: new Date().toISOString()
                } 
              : f
          )
        }));
        return true;
      },

      // Actions - Sources
      addSource: async (sourceData) => {
        const source: Source = {
          ...sourceData,
          id: generateId(),
          dateAdded: new Date().toISOString()
        };
        
        set((state) => ({
          sources: [...state.sources, source]
        }));
        
        return source;
      },

      deleteSource: async (id) => {
        set((state) => ({
          sources: state.sources.filter(s => s.id !== id)
        }));
        return true;
      },

      // Actions - Encyclopedia
      createArticle: async (articleData) => {
        const article: EncyclopediaArticle = {
          ...articleData,
          id: generateId(),
          lastUpdated: new Date().toISOString()
        };
        
        set((state) => ({
          articles: [...state.articles, article]
        }));
        
        return article;
      },

      updateArticle: async (id, updates) => {
        set((state) => ({
          articles: state.articles.map(a =>
            a.id === id ? { ...a, ...updates, lastUpdated: new Date().toISOString() } : a
          )
        }));
        return true;
      },

      deleteArticle: async (id) => {
        set((state) => ({
          articles: state.articles.filter(a => a.id !== id)
        }));
        return true;
      },

      // Actions - Connections
      connectService: async (serviceId) => {
        set((state) => ({
          connections: state.connections.map(c =>
            c.id === serviceId 
              ? { ...c, isConnected: true, lastSynced: new Date().toISOString() } 
              : c
          )
        }));
        return true;
      },

      disconnectService: async (serviceId) => {
        set((state) => ({
          connections: state.connections.map(c =>
            c.id === serviceId 
              ? { ...c, isConnected: false, lastSynced: undefined, accountEmail: undefined } 
              : c
          )
        }));
        return true;
      }
    }),
    {
      name: 'cyrenza-records',
      partialize: (state) => ({
        activeTab: state.activeTab,
        vaultFolders: state.vaultFolders,
        sources: state.sources,
        articles: state.articles,
        artifacts: state.artifacts
      })
    }
  )
);
