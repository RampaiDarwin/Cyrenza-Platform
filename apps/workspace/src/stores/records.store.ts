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

// Example artifact for feature showcase
const exampleArtifacts: Artifact[] = [
  {
    id: 'artifact-1',
    title: 'Q4 2024 Financial Performance Analysis',
    type: 'report',
    createdBy: 'CY_FINANCIAL_ACCOUNTANT',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    conversationId: 'conv-123',
    sources: [
      'https://drive.google.com/file/d/annual-report-2024.pdf',
      'https://docs.google.com/spreadsheets/d/q4-financials-2024',
      'https://finance.yahoo.com/quote/AAPL',
      'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany',
      'https://www.bloomberg.com/markets',
      'https://www.reuters.com/business/finance',
      'https://fred.stlouisfed.org/series/GDP',
      'https://drive.google.com/file/d/board-presentation-q4.pdf'
    ],
    content: `## Executive Summary

This comprehensive analysis examines Q4 2024 financial performance, revealing exceptional growth driven by strategic expansion in the APAC region and successful cost optimization initiatives.

## Key Financial Highlights

### Revenue Performance
- **Total Revenue:** $47.2M (↑12.4% QoQ, ↑28.7% YoY)
- **Recurring Revenue:** $38.1M representing 80.7% of total
- **New Business Revenue:** $9.1M from 23 new enterprise accounts
- **Geographic Breakdown:**
  - North America: $21.2M (45%)
  - APAC: $15.1M (32%) — fastest growing region
  - EMEA: $10.9M (23%)

### Profitability Metrics
- **Gross Margin:** 72.4% (↑1.8pp from Q3)
- **EBITDA:** $13.4M at 28.3% margin (↑2.1pp)
- **Operating Income:** $9.8M at 20.8% margin
- **Net Income:** $7.2M at 15.3% margin

### Balance Sheet Strength
- **Cash & Equivalents:** $89.1M (↑$12.3M from Q3)
- **Total Assets:** $156.2M
- **Debt-to-Equity Ratio:** 0.42 (improved from 0.51)
- **Working Capital:** $67.4M

### Operational Efficiency
- **Customer Acquisition Cost (CAC):** $8,420 (↓8.2% from Q3)
- **Lifetime Value (LTV):** $84,200
- **LTV/CAC Ratio:** 10.0x (industry benchmark: 3-5x)
- **Net Revenue Retention:** 118%
- **Gross Revenue Retention:** 94%

## Strategic Initiatives Impact

### Cost Optimization Program (September 2024)
The cost optimization program delivered $2.8M in annual savings through:
1. Cloud infrastructure consolidation — $1.2M savings
2. Vendor contract renegotiations — $0.9M savings
3. Process automation deployment — $0.7M savings

### APAC Expansion
The Singapore office launch contributed $4.2M in new bookings with a robust pipeline of $12.8M for Q1 2025.

## Risk Factors & Considerations
- Currency headwinds in EUR/USD impacted EMEA margins by 0.4pp
- Rising interest rates affecting customer payment terms
- Competitive pressure in mid-market segment

## Forward Guidance
Based on current pipeline and market conditions, Q1 2025 guidance:
- Revenue: $50-52M (6-10% growth)
- EBITDA Margin: 27-29%
- New Logo Target: 18-22 accounts

## Recommendations
1. **Continue APAC Investment** — Allocate additional $2M for sales capacity
2. **Accelerate Product Development** — Fast-track enterprise features roadmap
3. **Maintain Operational Discipline** — Target 28%+ EBITDA margin
4. **Strategic M&A Evaluation** — Explore complementary acquisitions in data analytics space`,
    tags: ['financial', 'quarterly-report', 'performance', 'analysis', 'q4-2024', 'revenue', 'profitability'],
    linkedContext: {
      taskId: 'task-001',
      projectId: 'finance-q4-review',
      prompt: 'Analyze Q4 2024 financial performance across all business units. Include revenue breakdown by region, profitability metrics, balance sheet analysis, and operational KPIs. Provide forward guidance for Q1 2025 and strategic recommendations for the executive team.'
    }
  }
];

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
      artifacts: exampleArtifacts,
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
      version: 6, // Increment to force refresh - markdown rendering fix
      partialize: (state) => ({
        activeTab: state.activeTab,
        vaultFolders: state.vaultFolders,
        sources: state.sources,
        articles: state.articles,
        artifacts: state.artifacts
      }),
      // Migrate old versions to new
      migrate: (persistedState, _version) => {
        // Force refresh example artifacts on version change
        return persistedState as RecordsState;
      },
      // Merge persisted state with default state, ensuring example artifacts are shown
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<RecordsState>;
        
        // Get user-created artifacts (those not starting with 'artifact-')
        const userArtifacts = (persisted.artifacts || []).filter(
          a => !a.id.startsWith('artifact-')
        );
        
        // Always use fresh example artifacts from code (not persisted ones)
        return {
          ...currentState,
          ...persisted,
          artifacts: [...exampleArtifacts, ...userArtifacts]
        };
      }
    }
  )
);
