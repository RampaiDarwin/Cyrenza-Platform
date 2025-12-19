import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export interface VaultFolder {
  id: string;
  name: string;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
  files: VaultFile[];
}

export interface VaultFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  url?: string;
  content?: string;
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

interface LibraryState {
  // Data
  vaultFolders: VaultFolder[];
  sources: Source[];
  articles: EncyclopediaArticle[];
  artifacts: Artifact[];
  connections: Connection[];
  
  // Loading states
  isLoading: boolean;
  isSaving: boolean;
  
  // Vault Actions
  fetchVaultFolders: () => Promise<void>;
  createFolder: (name: string, files?: File[]) => Promise<VaultFolder>;
  updateFolder: (id: string, updates: Partial<VaultFolder>) => Promise<boolean>;
  deleteFolder: (id: string) => Promise<boolean>;
  addFilesToFolder: (folderId: string, files: File[]) => Promise<boolean>;
  removeFileFromFolder: (folderId: string, fileId: string) => Promise<boolean>;
  
  // Sources Actions
  fetchSources: () => Promise<void>;
  addSource: (source: Omit<Source, 'id' | 'dateAdded'>) => Promise<Source>;
  updateSource: (id: string, updates: Partial<Source>) => Promise<boolean>;
  deleteSource: (id: string) => Promise<boolean>;
  
  // Encyclopedia Actions
  fetchArticles: () => Promise<void>;
  createArticle: (article: Omit<EncyclopediaArticle, 'id' | 'lastUpdated'>) => Promise<EncyclopediaArticle>;
  updateArticle: (id: string, updates: Partial<EncyclopediaArticle>) => Promise<boolean>;
  deleteArticle: (id: string) => Promise<boolean>;
  
  // Artifacts Actions
  fetchArtifacts: () => Promise<void>;
  createArtifact: (artifact: Omit<Artifact, 'id' | 'createdAt'>) => Promise<Artifact>;
  deleteArtifact: (id: string) => Promise<boolean>;
  
  // Connections Actions
  fetchConnections: () => Promise<void>;
  connectService: (connectionId: string) => Promise<boolean>;
  disconnectService: (connectionId: string) => Promise<boolean>;
  
  // Utility
  initializeLibrary: () => Promise<void>;
}

// Default connections
const defaultConnections: Connection[] = [
  { id: 'google-docs', name: 'Google Docs', category: 'google', icon: 'docs', isConnected: false },
  { id: 'google-sheets', name: 'Google Sheets', category: 'google', icon: 'sheets', isConnected: false },
  { id: 'google-slides', name: 'Google Slides', category: 'google', icon: 'slides', isConnected: false },
  { id: 'google-forms', name: 'Google Forms', category: 'google', icon: 'forms', isConnected: false },
  { id: 'google-drive', name: 'Google Drive', category: 'google', icon: 'drive', isConnected: false },
  { id: 'google-calendar', name: 'Google Calendar', category: 'google', icon: 'calendar', isConnected: false },
  { id: 'gmail', name: 'Gmail', category: 'google', icon: 'gmail', isConnected: false },
  { id: 'outlook', name: 'Outlook', category: 'microsoft', icon: 'outlook', isConnected: false },
  { id: 'microsoft-365', name: 'Microsoft 365', category: 'microsoft', icon: 'microsoft', isConnected: false },
  { id: 'notion', name: 'Notion', category: 'productivity', icon: 'notion', isConnected: false },
  { id: 'slack', name: 'Slack', category: 'productivity', icon: 'slack', isConnected: false },
  { id: 'salesforce', name: 'Salesforce', category: 'crm', icon: 'salesforce', isConnected: false },
  { id: 'airtable', name: 'Airtable', category: 'productivity', icon: 'airtable', isConnected: false },
  { id: 'asana', name: 'Asana', category: 'productivity', icon: 'asana', isConnected: false },
  { id: 'zapier', name: 'Zapier', category: 'automation', icon: 'zapier', isConnected: false }
];

// Sample sources for initial data
const sampleSources: Source[] = [
  {
    id: 'source-1',
    title: '2024 Global Market Trends Report',
    organization: 'McKinsey & Company',
    url: 'https://www.mckinsey.com',
    displayUrl: 'mckinsey.com',
    type: 'Industry Report',
    typeColor: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    dateAdded: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    usage: {
      aiEmployee: 'CY_FINANCIAL_ANALYST',
      task: 'Market Analysis for Q4 2024',
      extractedData: 'Key trends in global markets, growth projections for emerging economies, and risk factors affecting investment strategies.',
      citations: 3
    }
  },
  {
    id: 'source-2',
    title: 'US Economic Indicators Dataset',
    organization: 'data.gov',
    url: 'https://data.gov',
    displayUrl: 'data.gov',
    type: 'Dataset',
    typeColor: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    dateAdded: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    usage: {
      aiEmployee: 'CY_INVESTMENT_ANALYST',
      task: 'Economic Forecast Analysis',
      extractedData: 'GDP growth rates, unemployment figures, inflation data, and consumer spending trends for Q3 2024.',
      citations: 5
    }
  },
  {
    id: 'source-3',
    title: 'AI in Enterprise: 2024 Trends',
    organization: 'MIT Research',
    url: 'https://mit.edu/research',
    displayUrl: 'mit.edu/research',
    type: 'Research Paper',
    typeColor: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    dateAdded: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    usage: {
      aiEmployee: 'CY_STRATEGY_CONSULTANT',
      task: 'Technology Adoption Strategy',
      extractedData: 'AI adoption rates in Fortune 500 companies, ROI metrics for AI implementations, and best practices for enterprise AI integration.',
      citations: 7
    }
  }
];

// Helper to generate IDs
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Helper to format relative time
const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${diffDays >= 14 ? 's' : ''} ago`;
  return `${Math.floor(diffDays / 30)} month${diffDays >= 60 ? 's' : ''} ago`;
};

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      // Initial state
      vaultFolders: [],
      sources: sampleSources,
      articles: [],
      artifacts: [],
      connections: defaultConnections,
      
      isLoading: false,
      isSaving: false,

      // Initialize library data
      initializeLibrary: async () => {
        set({ isLoading: true });
        
        try {
          // In production, this would fetch from backend
          await new Promise(resolve => setTimeout(resolve, 300));
          set({ isLoading: false });
        } catch (error) {
          console.error('Failed to initialize library:', error);
          set({ isLoading: false });
        }
      },

      // Vault Actions
      fetchVaultFolders: async () => {
        set({ isLoading: true });
        try {
          // In production: const response = await api.get('/library/vault');
          await new Promise(resolve => setTimeout(resolve, 200));
          set({ isLoading: false });
        } catch (error) {
          console.error('Failed to fetch vault folders:', error);
          set({ isLoading: false });
        }
      },

      createFolder: async (name: string, files: File[] = []) => {
        set({ isSaving: true });
        
        try {
          const now = new Date().toISOString();
          
          // Convert files to VaultFile objects
          const vaultFiles: VaultFile[] = files.map(file => ({
            id: generateId(),
            name: file.name,
            type: file.type || 'application/octet-stream',
            size: file.size,
            uploadedAt: now
          }));
          
          const newFolder: VaultFolder = {
            id: generateId(),
            name,
            itemCount: vaultFiles.length,
            createdAt: now,
            updatedAt: now,
            files: vaultFiles
          };
          
          // In production: await api.post('/library/vault/folders', newFolder);
          await new Promise(resolve => setTimeout(resolve, 300));
          
          set(state => ({
            vaultFolders: [...state.vaultFolders, newFolder],
            isSaving: false
          }));
          
          return newFolder;
        } catch (error) {
          console.error('Failed to create folder:', error);
          set({ isSaving: false });
          throw error;
        }
      },

      updateFolder: async (id: string, updates: Partial<VaultFolder>) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.put(`/library/vault/folders/${id}`, updates);
          await new Promise(resolve => setTimeout(resolve, 200));
          
          set(state => ({
            vaultFolders: state.vaultFolders.map(folder =>
              folder.id === id 
                ? { ...folder, ...updates, updatedAt: new Date().toISOString() }
                : folder
            ),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to update folder:', error);
          set({ isSaving: false });
          return false;
        }
      },

      deleteFolder: async (id: string) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.delete(`/library/vault/folders/${id}`);
          await new Promise(resolve => setTimeout(resolve, 200));
          
          set(state => ({
            vaultFolders: state.vaultFolders.filter(folder => folder.id !== id),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to delete folder:', error);
          set({ isSaving: false });
          return false;
        }
      },

      addFilesToFolder: async (folderId: string, files: File[]) => {
        set({ isSaving: true });
        
        try {
          const now = new Date().toISOString();
          
          const newFiles: VaultFile[] = files.map(file => ({
            id: generateId(),
            name: file.name,
            type: file.type || 'application/octet-stream',
            size: file.size,
            uploadedAt: now
          }));
          
          // In production: await api.post(`/library/vault/folders/${folderId}/files`, files);
          await new Promise(resolve => setTimeout(resolve, 300));
          
          set(state => ({
            vaultFolders: state.vaultFolders.map(folder => {
              if (folder.id === folderId) {
                const updatedFiles = [...folder.files, ...newFiles];
                return {
                  ...folder,
                  files: updatedFiles,
                  itemCount: updatedFiles.length,
                  updatedAt: now
                };
              }
              return folder;
            }),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to add files to folder:', error);
          set({ isSaving: false });
          return false;
        }
      },

      removeFileFromFolder: async (folderId: string, fileId: string) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.delete(`/library/vault/folders/${folderId}/files/${fileId}`);
          await new Promise(resolve => setTimeout(resolve, 200));
          
          set(state => ({
            vaultFolders: state.vaultFolders.map(folder => {
              if (folder.id === folderId) {
                const updatedFiles = folder.files.filter(f => f.id !== fileId);
                return {
                  ...folder,
                  files: updatedFiles,
                  itemCount: updatedFiles.length,
                  updatedAt: new Date().toISOString()
                };
              }
              return folder;
            }),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to remove file from folder:', error);
          set({ isSaving: false });
          return false;
        }
      },

      // Sources Actions
      fetchSources: async () => {
        set({ isLoading: true });
        try {
          // In production: const response = await api.get('/library/sources');
          await new Promise(resolve => setTimeout(resolve, 200));
          set({ isLoading: false });
        } catch (error) {
          console.error('Failed to fetch sources:', error);
          set({ isLoading: false });
        }
      },

      addSource: async (sourceData) => {
        set({ isSaving: true });
        
        try {
          const newSource: Source = {
            ...sourceData,
            id: generateId(),
            dateAdded: new Date().toISOString()
          };
          
          // In production: await api.post('/library/sources', newSource);
          await new Promise(resolve => setTimeout(resolve, 300));
          
          set(state => ({
            sources: [...state.sources, newSource],
            isSaving: false
          }));
          
          return newSource;
        } catch (error) {
          console.error('Failed to add source:', error);
          set({ isSaving: false });
          throw error;
        }
      },

      updateSource: async (id: string, updates: Partial<Source>) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.put(`/library/sources/${id}`, updates);
          await new Promise(resolve => setTimeout(resolve, 200));
          
          set(state => ({
            sources: state.sources.map(source =>
              source.id === id ? { ...source, ...updates } : source
            ),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to update source:', error);
          set({ isSaving: false });
          return false;
        }
      },

      deleteSource: async (id: string) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.delete(`/library/sources/${id}`);
          await new Promise(resolve => setTimeout(resolve, 200));
          
          set(state => ({
            sources: state.sources.filter(source => source.id !== id),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to delete source:', error);
          set({ isSaving: false });
          return false;
        }
      },

      // Encyclopedia Actions
      fetchArticles: async () => {
        set({ isLoading: true });
        try {
          // In production: const response = await api.get('/library/encyclopedia');
          await new Promise(resolve => setTimeout(resolve, 200));
          set({ isLoading: false });
        } catch (error) {
          console.error('Failed to fetch articles:', error);
          set({ isLoading: false });
        }
      },

      createArticle: async (articleData) => {
        set({ isSaving: true });
        
        try {
          const newArticle: EncyclopediaArticle = {
            ...articleData,
            id: generateId(),
            lastUpdated: new Date().toISOString()
          };
          
          // In production: await api.post('/library/encyclopedia', newArticle);
          await new Promise(resolve => setTimeout(resolve, 300));
          
          set(state => ({
            articles: [...state.articles, newArticle],
            isSaving: false
          }));
          
          return newArticle;
        } catch (error) {
          console.error('Failed to create article:', error);
          set({ isSaving: false });
          throw error;
        }
      },

      updateArticle: async (id: string, updates: Partial<EncyclopediaArticle>) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.put(`/library/encyclopedia/${id}`, updates);
          await new Promise(resolve => setTimeout(resolve, 200));
          
          set(state => ({
            articles: state.articles.map(article =>
              article.id === id 
                ? { ...article, ...updates, lastUpdated: new Date().toISOString() }
                : article
            ),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to update article:', error);
          set({ isSaving: false });
          return false;
        }
      },

      deleteArticle: async (id: string) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.delete(`/library/encyclopedia/${id}`);
          await new Promise(resolve => setTimeout(resolve, 200));
          
          set(state => ({
            articles: state.articles.filter(article => article.id !== id),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to delete article:', error);
          set({ isSaving: false });
          return false;
        }
      },

      // Artifacts Actions
      fetchArtifacts: async () => {
        set({ isLoading: true });
        try {
          // In production: const response = await api.get('/library/artifacts');
          await new Promise(resolve => setTimeout(resolve, 200));
          set({ isLoading: false });
        } catch (error) {
          console.error('Failed to fetch artifacts:', error);
          set({ isLoading: false });
        }
      },

      createArtifact: async (artifactData) => {
        set({ isSaving: true });
        
        try {
          const newArtifact: Artifact = {
            ...artifactData,
            id: generateId(),
            createdAt: new Date().toISOString()
          };
          
          // In production: await api.post('/library/artifacts', newArtifact);
          await new Promise(resolve => setTimeout(resolve, 300));
          
          set(state => ({
            artifacts: [...state.artifacts, newArtifact],
            isSaving: false
          }));
          
          return newArtifact;
        } catch (error) {
          console.error('Failed to create artifact:', error);
          set({ isSaving: false });
          throw error;
        }
      },

      deleteArtifact: async (id: string) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.delete(`/library/artifacts/${id}`);
          await new Promise(resolve => setTimeout(resolve, 200));
          
          set(state => ({
            artifacts: state.artifacts.filter(artifact => artifact.id !== id),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to delete artifact:', error);
          set({ isSaving: false });
          return false;
        }
      },

      // Connections Actions
      fetchConnections: async () => {
        set({ isLoading: true });
        try {
          // In production: const response = await api.get('/library/connections');
          await new Promise(resolve => setTimeout(resolve, 200));
          set({ isLoading: false });
        } catch (error) {
          console.error('Failed to fetch connections:', error);
          set({ isLoading: false });
        }
      },

      connectService: async (connectionId: string) => {
        set({ isSaving: true });
        
        try {
          // In production: This would trigger OAuth flow
          // const response = await api.post(`/library/connections/${connectionId}/connect`);
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          set(state => ({
            connections: state.connections.map(conn =>
              conn.id === connectionId 
                ? { 
                    ...conn, 
                    isConnected: true, 
                    lastSynced: new Date().toISOString(),
                    accountEmail: 'user@example.com' // Would come from OAuth
                  }
                : conn
            ),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to connect service:', error);
          set({ isSaving: false });
          return false;
        }
      },

      disconnectService: async (connectionId: string) => {
        set({ isSaving: true });
        
        try {
          // In production: await api.post(`/library/connections/${connectionId}/disconnect`);
          await new Promise(resolve => setTimeout(resolve, 500));
          
          set(state => ({
            connections: state.connections.map(conn =>
              conn.id === connectionId 
                ? { ...conn, isConnected: false, lastSynced: undefined, accountEmail: undefined }
                : conn
            ),
            isSaving: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to disconnect service:', error);
          set({ isSaving: false });
          return false;
        }
      }
    }),
    {
      name: 'cyrenza-library',
      partialize: (state) => ({
        vaultFolders: state.vaultFolders,
        sources: state.sources,
        articles: state.articles,
        artifacts: state.artifacts,
        connections: state.connections
      })
    }
  )
);

// Export helper
export { formatRelativeTime };
