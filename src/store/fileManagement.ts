import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// File interface for uploaded documents
interface UploadedFile {
  id: string;
  name: string;
  originalName: string;
  type: string;
  size: number;
  url: string; // URL or blob URL for viewing
  uploadedAt: Date;
  uploadedBy: string;
  source: 'chat' | 'workspace' | 'project';
  status: 'uploading' | 'ready' | 'processing' | 'error';
  metadata: {
    taskId?: string;
    employeeId?: string;
    attachmentIndex?: number;
    mimeType: string;
  };
  // AI processing results
  aiAnalysis?: {
    citations: Citation[];
    summary?: string;
    extractedText?: string;
    confidence?: number;
  };
}

// Citation interface for AI-extracted citations
interface Citation {
  id: string;
  text: string;
  bbox: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  };
  page: number;
  confidence: number;
  source: string;
  employeeId: string;
  timestamp: Date;
  revealed?: boolean;
}

interface FileManagementState {
  // File storage
  files: { [fileId: string]: UploadedFile };
  
  // Active file being viewed in SidePeek
  activeFileId: string | null;
  
  // Recently uploaded files (for quick access)
  recentFiles: string[]; // file IDs
  
  // File processing queue
  processingQueue: string[];
  
  // Actions - File Management
  uploadFile: (file: File, source: 'chat' | 'workspace' | 'project', metadata?: Partial<UploadedFile['metadata']>) => Promise<string>;
  updateFile: (fileId: string, updates: Partial<UploadedFile>) => void;
  deleteFile: (fileId: string) => void;
  getFile: (fileId: string) => UploadedFile | null;
  
  // Actions - File Processing
  processFileForAI: (fileId: string, employeeId: string) => Promise<void>;
  addCitations: (fileId: string, citations: Citation[]) => void;
  
  // Actions - SidePeek Integration
  setActiveFile: (fileId: string | null) => void;
  getActiveFile: () => UploadedFile | null;
  
  // Actions - File Filtering
  getFilesBySource: (source: 'chat' | 'workspace' | 'project') => UploadedFile[];
  getFilesByTask: (taskId: string) => UploadedFile[];
  getRecentFiles: (limit?: number) => UploadedFile[];
  
  // Actions - Utility
  generateFileUrl: (file: File) => string;
  cleanup: () => void; // Clean up blob URLs
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export const useFileManagement = create<FileManagementState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    files: {},
    activeFileId: null,
    recentFiles: [],
    processingQueue: [],
    
    // File Management Actions
    uploadFile: async (file: File, source: 'chat' | 'workspace' | 'project', metadata = {}) => {
      const fileId = generateId();
      const now = new Date();
      
      // Generate blob URL for immediate viewing
      const blobUrl = URL.createObjectURL(file);
      
      const uploadedFile: UploadedFile = {
        id: fileId,
        name: file.name,
        originalName: file.name,
        type: file.type,
        size: file.size,
        url: blobUrl,
        uploadedAt: now,
        uploadedBy: 'current-user', // TODO: Get from auth context
        source,
        status: 'ready',
        metadata: {
          mimeType: file.type,
          ...metadata
        }
      };
      
      // Add to files collection
      set(state => ({
        files: { ...state.files, [fileId]: uploadedFile },
        recentFiles: [fileId, ...state.recentFiles.slice(0, 9)] // Keep 10 recent files
      }));
      
      // Auto-store in Resources/Wiki - Dispatch custom event for Resources component to pick up
      const resourcesEvent = new CustomEvent('workspace-file-upload', {
        detail: {
          file,
          fileId,
          uploadedFile,
          source
        }
      });
      window.dispatchEvent(resourcesEvent);
      
      console.log('📁 File uploaded successfully and sent to Resources/Wiki:', {
        id: fileId,
        name: file.name,
        source,
        size: file.size,
        type: file.type,
        url: blobUrl
      });
      
      console.log(' Current files in store:', Object.keys(get().files));
      
      // If it's a PDF, process it for AI analysis
      if (file.type === 'application/pdf') {
        get().processFileForAI(fileId, metadata.employeeId || 'default-employee');
      }
      
      return fileId;
    },
    
    updateFile: (fileId: string, updates: Partial<UploadedFile>) => {
      set(state => ({
        files: {
          ...state.files,
          [fileId]: state.files[fileId] 
            ? { ...state.files[fileId], ...updates }
            : state.files[fileId]
        }
      }));
    },
    
    deleteFile: (fileId: string) => {
      const file = get().files[fileId];
      if (file && file.url.startsWith('blob:')) {
        URL.revokeObjectURL(file.url);
      }
      
      set(state => ({
        files: (() => {
          const newFiles = { ...state.files };
          delete newFiles[fileId];
          return newFiles;
        })(),
        recentFiles: state.recentFiles.filter(id => id !== fileId),
        activeFileId: state.activeFileId === fileId ? null : state.activeFileId
      }));
    },
    
    getFile: (fileId: string) => {
      return get().files[fileId] || null;
    },
    
    // AI Processing Actions
    processFileForAI: async (fileId: string, employeeId: string) => {
      const file = get().files[fileId];
      if (!file) return;
      
      console.log('🤖 Processing file for AI analysis:', file.name);
      
      // Update status to processing
      get().updateFile(fileId, { status: 'processing' });
      
      // Add to processing queue
      set(state => ({
        processingQueue: [...state.processingQueue, fileId]
      }));
      
      // Simulate AI processing for demo
      setTimeout(() => {
        // Generate sample citations for PDF files
        const sampleCitations: Citation[] = [
          {
            id: `citation-${generateId()}`,
            text: 'The portfolio optimization achieved a Sharpe ratio of 1.84, significantly outperforming benchmark indices with $2.3 million in additional revenue projected annually through automated risk management frameworks.',
            bbox: { x1: 100, y1: 200, x2: 400, y2: 230 },
            page: 1,
            confidence: 0.95,
            source: file.name,
            employeeId: employeeId,
            timestamp: new Date(),
            revealed: true
          },
          {
            id: `citation-${generateId()}`,
            text: 'AI-powered contract analysis reduced processing time by 67% while maintaining 100% compliance standards, enabling straight-through processing for routine legal agreements and regulatory documents.',
            bbox: { x1: 150, y1: 300, x2: 450, y2: 350 },
            page: 1,
            confidence: 0.88,
            source: file.name,
            employeeId: employeeId,
            timestamp: new Date(),
            revealed: false
          },
          {
            id: `citation-${generateId()}`,
            text: 'The implementation of predictive analytics and machine learning algorithms resulted in 96% straight-through processing rate with real-time monitoring capabilities, exceeding industry benchmarks by 23%.',
            bbox: { x1: 200, y1: 450, x2: 500, y2: 480 },
            page: 2,
            confidence: 0.91,
            source: file.name,
            employeeId: employeeId,
            timestamp: new Date(),
            revealed: true
          }
        ];
        
        // Update file with AI analysis results
        get().updateFile(fileId, {
          status: 'ready',
          aiAnalysis: {
            citations: sampleCitations,
            summary: `AI analysis of ${file.name} completed successfully`,
            extractedText: 'Sample extracted text content',
            confidence: 0.92
          }
        });
        
        // Remove from processing queue
        set(state => ({
          processingQueue: state.processingQueue.filter(id => id !== fileId)
        }));
        
        console.log(' AI processing completed for:', file.name);
      }, 2000);
    },
    
    addCitations: (fileId: string, citations: Citation[]) => {
      const file = get().files[fileId];
      if (!file) return;
      
      get().updateFile(fileId, {
        aiAnalysis: {
          ...file.aiAnalysis,
          citations: [...(file.aiAnalysis?.citations || []), ...citations]
        }
      });
    },
    
    // SidePeek Integration Actions
    setActiveFile: (fileId: string | null) => {
      console.log(' FileManagement: setActiveFile called with:', fileId);
      set({ activeFileId: fileId });
      
      if (fileId) {
        const file = get().files[fileId];
        console.log(' Setting active file for SidePeek:', { 
          fileId, 
          fileName: file?.name, 
          fileExists: !!file 
        });
      } else {
        console.log(' Clearing active file');
      }
    },
    
    getActiveFile: () => {
      const { activeFileId, files } = get();
      return activeFileId ? files[activeFileId] || null : null;
    },
    
    // File Filtering Actions
    getFilesBySource: (source: 'chat' | 'workspace' | 'project') => {
      return Object.values(get().files).filter(file => file.source === source);
    },
    
    getFilesByTask: (taskId: string) => {
      return Object.values(get().files).filter(file => file.metadata.taskId === taskId);
    },
    
    getRecentFiles: (limit = 10) => {
      const { recentFiles, files } = get();
      return recentFiles
        .slice(0, limit)
        .map(id => files[id])
        .filter(Boolean);
    },
    
    // Utility Actions
    generateFileUrl: (file: File) => {
      return URL.createObjectURL(file);
    },
    
    cleanup: () => {
      // Clean up blob URLs to prevent memory leaks
      const files = Object.values(get().files);
      files.forEach(file => {
        if (file.url.startsWith('blob:')) {
          URL.revokeObjectURL(file.url);
        }
      });
      
      set({ files: {}, recentFiles: [], activeFileId: null });
    }
  }))
);

// Auto-cleanup on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    useFileManagement.getState().cleanup();
  });
}
