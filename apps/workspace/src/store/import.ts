import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export interface ImportedFile {
  id: string;
  name: string;
  type: 'csv' | 'json' | 'pdf' | 'docx' | 'xlsx' | 'other';
  size: number;
  rows?: number;
  pages?: number;
  importedAt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress?: number;
  error?: string;
  source: 'upload' | 'url' | 'google-drive' | 'notion' | 'airtable' | 'dropbox' | 'onedrive';
  url?: string;
}

export interface ConnectedSource {
  id: string;
  name: string;
  provider: 'google-drive' | 'notion' | 'airtable' | 'dropbox' | 'onedrive' | 'slack' | 'salesforce';
  logo: string;
  status: 'connected' | 'disconnected' | 'pending';
  accountEmail?: string;
  lastSynced?: string;
  filesAvailable?: number;
}

export interface ImportJob {
  id: string;
  fileId: string;
  fileName: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  startedAt: string;
  completedAt?: string;
  error?: string;
}

interface ImportState {
  // Data
  recentImports: ImportedFile[];
  connectedSources: ConnectedSource[];
  activeJobs: ImportJob[];
  
  // UI State
  isDragging: boolean;
  urlInput: string;
  
  // Loading states
  isLoading: boolean;
  isUploading: boolean;
  isImportingUrl: boolean;
  
  // Actions
  fetchImportData: () => Promise<void>;
  
  // File Upload
  uploadFiles: (files: File[]) => Promise<boolean>;
  cancelUpload: (fileId: string) => Promise<boolean>;
  removeImport: (importId: string) => Promise<boolean>;
  
  // URL Import
  importFromUrl: (url: string) => Promise<boolean>;
  setUrlInput: (url: string) => void;
  
  // Connected Sources
  connectSource: (provider: ConnectedSource['provider']) => Promise<boolean>;
  disconnectSource: (sourceId: string) => Promise<boolean>;
  importFromSource: (sourceId: string) => Promise<boolean>;
  syncSource: (sourceId: string) => Promise<boolean>;
  
  // Drag & Drop
  setIsDragging: (isDragging: boolean) => void;
  
  // Job Management
  getJobStatus: (jobId: string) => ImportJob | undefined;
  retryFailedImport: (importId: string) => Promise<boolean>;
}

// Default connected sources
const DEFAULT_SOURCES: ConnectedSource[] = [
  {
    id: 'google-drive',
    name: 'Google Drive',
    provider: 'google-drive',
    logo: '/Logos/drive.svg',
    status: 'disconnected',
  },
  {
    id: 'notion',
    name: 'Notion',
    provider: 'notion',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png',
    status: 'disconnected',
  },
  {
    id: 'airtable',
    name: 'Airtable',
    provider: 'airtable',
    logo: '/Logos/airtable.svg',
    status: 'disconnected',
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    provider: 'dropbox',
    logo: '/Logos/dropbox.svg',
    status: 'disconnected',
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    provider: 'onedrive',
    logo: '/Logos/onedrive.svg',
    status: 'disconnected',
  },
];

// Helper to detect file type
const getFileType = (fileName: string): ImportedFile['type'] => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'csv': return 'csv';
    case 'json': return 'json';
    case 'pdf': return 'pdf';
    case 'docx': case 'doc': return 'docx';
    case 'xlsx': case 'xls': return 'xlsx';
    default: return 'other';
  }
};

// Generate unique ID
const generateId = () => `import_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const useImportStore = create<ImportState>()(
  persist(
    (set, get) => ({
      // Initial state
      recentImports: [],
      connectedSources: DEFAULT_SOURCES,
      activeJobs: [],
      isDragging: false,
      urlInput: '',
      isLoading: false,
      isUploading: false,
      isImportingUrl: false,

      // Fetch import data
      fetchImportData: async () => {
        set({ isLoading: true });
        
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        set({ isLoading: false });
      },

      // Upload files
      uploadFiles: async (files: File[]) => {
        set({ isUploading: true });

        try {
          const newImports: ImportedFile[] = [];
          const newJobs: ImportJob[] = [];

          for (const file of files) {
            const importId = generateId();
            const jobId = generateId();

            const importedFile: ImportedFile = {
              id: importId,
              name: file.name,
              type: getFileType(file.name),
              size: file.size,
              importedAt: new Date().toISOString(),
              status: 'processing',
              progress: 0,
              source: 'upload',
            };

            const job: ImportJob = {
              id: jobId,
              fileId: importId,
              fileName: file.name,
              status: 'processing',
              progress: 0,
              startedAt: new Date().toISOString(),
            };

            newImports.push(importedFile);
            newJobs.push(job);
          }

          set(state => ({
            recentImports: [...newImports, ...state.recentImports],
            activeJobs: [...newJobs, ...state.activeJobs],
          }));

          // Simulate upload progress for each file
          for (const importedFile of newImports) {
            await simulateUploadProgress(importedFile.id, set, get);
          }

          set({ isUploading: false });
          return true;
        } catch (error) {
          set({ isUploading: false });
          return false;
        }
      },

      // Cancel upload
      cancelUpload: async (fileId: string) => {
        set(state => ({
          recentImports: state.recentImports.map(imp =>
            imp.id === fileId ? { ...imp, status: 'failed', error: 'Cancelled by user' } : imp
          ),
          activeJobs: state.activeJobs.filter(job => job.fileId !== fileId),
        }));
        return true;
      },

      // Remove import
      removeImport: async (importId: string) => {
        set(state => ({
          recentImports: state.recentImports.filter(imp => imp.id !== importId),
        }));
        return true;
      },

      // Import from URL
      importFromUrl: async (url: string) => {
        if (!url.trim()) return false;

        set({ isImportingUrl: true });

        try {
          const importId = generateId();
          const fileName = url.split('/').pop() || 'imported-file';

          const importedFile: ImportedFile = {
            id: importId,
            name: fileName,
            type: getFileType(fileName),
            size: 0,
            importedAt: new Date().toISOString(),
            status: 'processing',
            progress: 0,
            source: 'url',
            url,
          };

          set(state => ({
            recentImports: [importedFile, ...state.recentImports],
            urlInput: '',
          }));

          // Simulate import progress
          await simulateUploadProgress(importId, set, get);

          set({ isImportingUrl: false });
          return true;
        } catch (error) {
          set({ isImportingUrl: false });
          return false;
        }
      },

      // Set URL input
      setUrlInput: (url: string) => {
        set({ urlInput: url });
      },

      // Connect source
      connectSource: async (provider: ConnectedSource['provider']) => {
        set(state => ({
          connectedSources: state.connectedSources.map(source =>
            source.provider === provider ? { ...source, status: 'pending' } : source
          ),
        }));

        // Simulate OAuth flow
        await new Promise(resolve => setTimeout(resolve, 1500));

        set(state => ({
          connectedSources: state.connectedSources.map(source =>
            source.provider === provider
              ? {
                  ...source,
                  status: 'connected',
                  lastSynced: new Date().toISOString(),
                  accountEmail: 'user@example.com',
                  filesAvailable: Math.floor(Math.random() * 100) + 10,
                }
              : source
          ),
        }));

        return true;
      },

      // Disconnect source
      disconnectSource: async (sourceId: string) => {
        set(state => ({
          connectedSources: state.connectedSources.map(source =>
            source.id === sourceId
              ? { ...source, status: 'disconnected', accountEmail: undefined, lastSynced: undefined, filesAvailable: undefined }
              : source
          ),
        }));
        return true;
      },

      // Import from source
      importFromSource: async (sourceId: string) => {
        const source = get().connectedSources.find(s => s.id === sourceId);
        if (!source || source.status !== 'connected') return false;

        const importId = generateId();
        const importedFile: ImportedFile = {
          id: importId,
          name: `${source.name} Import - ${new Date().toLocaleDateString()}`,
          type: 'other',
          size: 0,
          importedAt: new Date().toISOString(),
          status: 'processing',
          progress: 0,
          source: source.provider as ImportedFile['source'],
        };

        set(state => ({
          recentImports: [importedFile, ...state.recentImports],
        }));

        await simulateUploadProgress(importId, set, get);

        return true;
      },

      // Sync source
      syncSource: async (sourceId: string) => {
        await new Promise(resolve => setTimeout(resolve, 1000));

        set(state => ({
          connectedSources: state.connectedSources.map(source =>
            source.id === sourceId
              ? { ...source, lastSynced: new Date().toISOString() }
              : source
          ),
        }));

        return true;
      },

      // Set dragging state
      setIsDragging: (isDragging: boolean) => {
        set({ isDragging });
      },

      // Get job status
      getJobStatus: (jobId: string) => {
        return get().activeJobs.find(job => job.id === jobId);
      },

      // Retry failed import
      retryFailedImport: async (importId: string) => {
        const importItem = get().recentImports.find(imp => imp.id === importId);
        if (!importItem || importItem.status !== 'failed') return false;

        set(state => ({
          recentImports: state.recentImports.map(imp =>
            imp.id === importId ? { ...imp, status: 'processing', progress: 0, error: undefined } : imp
          ),
        }));

        await simulateUploadProgress(importId, set, get);

        return true;
      },
    }),
    {
      name: 'cyrenza-import-storage',
      partialize: (state) => ({
        recentImports: state.recentImports.slice(0, 50), // Keep last 50 imports
        connectedSources: state.connectedSources,
      }),
    }
  )
);

// Helper function to simulate upload progress
async function simulateUploadProgress(
  importId: string,
  set: (fn: (state: ImportState) => Partial<ImportState>) => void,
  _get: () => ImportState
) {
  const totalSteps = 10;
  const stepDuration = 200;

  for (let step = 1; step <= totalSteps; step++) {
    await new Promise(resolve => setTimeout(resolve, stepDuration));

    const progress = (step / totalSteps) * 100;
    const isComplete = step === totalSteps;

    set(state => ({
      recentImports: state.recentImports.map(imp =>
        imp.id === importId
          ? {
              ...imp,
              progress,
              status: isComplete ? 'completed' : 'processing',
              rows: isComplete ? Math.floor(Math.random() * 2000) + 100 : undefined,
            }
          : imp
      ),
      activeJobs: isComplete
        ? state.activeJobs.filter(job => job.fileId !== importId)
        : state.activeJobs.map(job =>
            job.fileId === importId
              ? { ...job, progress, status: isComplete ? 'completed' : 'processing' }
              : job
          ),
    }));
  }
}
