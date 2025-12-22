/**
 * Files Store
 * 
 * Purpose: Global, reusable file interaction state
 * 
 * Answers:
 * - Which files are selected?
 * - Which folder is open?
 * - Is the preview drawer open?
 * - Are we in multi-select mode?
 * 
 * Characteristics:
 * - Persistent across pages
 * - Reusable (Records, Chat, Import, Artifacts)
 * - Navigation-driven
 * - UI-centric
 * 
 * Used by: Records (Vault), Import, Chat attachments, Artifact creation
 */

import { create } from 'zustand';

// ============================================================================
// Types
// ============================================================================

export type ViewMode = 'grid' | 'list' | 'table';

export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  url?: string;
  folderId: string | null;
  uploadedAt: Date;
  status: 'uploading' | 'ready' | 'processing' | 'error';
  mimeType: string;
  metadata?: Record<string, unknown>;
}

// ============================================================================
// Store Interface
// ============================================================================

interface FilesState {
  // Navigation State
  currentFolderId: string | null;
  folderPath: string[]; // Breadcrumb trail
  
  // Selection State
  selectedFileIds: string[];
  isMultiSelectMode: boolean;
  
  // Preview State
  previewFileId: string | null;
  isPreviewOpen: boolean;
  
  // View State
  viewMode: ViewMode;
  sortBy: 'name' | 'date' | 'size' | 'type';
  sortOrder: 'asc' | 'desc';
  
  // File Cache (for quick access)
  files: Record<string, UploadedFile>;
  recentFileIds: string[];
  
  // Upload State
  uploadingFiles: string[];
  
  // Navigation Actions
  openFolder: (folderId: string | null) => void;
  goBack: () => void;
  goToRoot: () => void;
  
  // Selection Actions
  selectFile: (fileId: string) => void;
  deselectFile: (fileId: string) => void;
  toggleFileSelection: (fileId: string) => void;
  selectAll: (fileIds: string[]) => void;
  clearSelection: () => void;
  setMultiSelectMode: (enabled: boolean) => void;
  
  // Preview Actions
  openPreview: (fileId: string) => void;
  closePreview: () => void;
  
  // View Actions
  setViewMode: (mode: ViewMode) => void;
  setSortBy: (sortBy: FilesState['sortBy']) => void;
  setSortOrder: (order: 'asc' | 'desc') => void;
  
  // File Actions
  addFile: (file: UploadedFile) => void;
  updateFile: (fileId: string, updates: Partial<UploadedFile>) => void;
  removeFile: (fileId: string) => void;
  uploadFile: (file: File, folderId?: string | null) => Promise<string>;
  
  // Getters
  getFile: (fileId: string) => UploadedFile | null;
  getSelectedFiles: () => UploadedFile[];
  getRecentFiles: (limit?: number) => UploadedFile[];
  getActiveFile: () => UploadedFile | null;
  
  // Legacy aliases
  activeFileId: string | null;
  setActiveFile: (fileId: string | null) => void;
}

// ============================================================================
// Helpers
// ============================================================================

const generateId = () => `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// ============================================================================
// Store
// ============================================================================

export const useFilesStore = create<FilesState>((set, get) => ({
  // Initial Navigation State
  currentFolderId: null,
  folderPath: [],
  
  // Initial Selection State
  selectedFileIds: [],
  isMultiSelectMode: false,
  
  // Initial Preview State
  previewFileId: null,
  isPreviewOpen: false,
  
  // Initial View State
  viewMode: 'grid',
  sortBy: 'date',
  sortOrder: 'desc',
  
  // Initial File Cache
  files: {},
  recentFileIds: [],
  
  // Initial Upload State
  uploadingFiles: [],
  
  // Legacy alias
  activeFileId: null,

  // ========== Navigation Actions ==========
  
  openFolder: (folderId) => {
    set((state) => ({
      currentFolderId: folderId,
      folderPath: folderId 
        ? [...state.folderPath, folderId]
        : [],
      selectedFileIds: [], // Clear selection on folder change
      isMultiSelectMode: false
    }));
  },
  
  goBack: () => {
    set((state) => {
      const newPath = [...state.folderPath];
      newPath.pop();
      return {
        currentFolderId: newPath[newPath.length - 1] || null,
        folderPath: newPath
      };
    });
  },
  
  goToRoot: () => {
    set({
      currentFolderId: null,
      folderPath: [],
      selectedFileIds: [],
      isMultiSelectMode: false
    });
  },

  // ========== Selection Actions ==========
  
  selectFile: (fileId) => {
    set((state) => ({
      selectedFileIds: state.isMultiSelectMode
        ? [...state.selectedFileIds, fileId]
        : [fileId]
    }));
  },
  
  deselectFile: (fileId) => {
    set((state) => ({
      selectedFileIds: state.selectedFileIds.filter(id => id !== fileId)
    }));
  },
  
  toggleFileSelection: (fileId) => {
    const { selectedFileIds } = get();
    if (selectedFileIds.includes(fileId)) {
      get().deselectFile(fileId);
    } else {
      get().selectFile(fileId);
    }
  },
  
  selectAll: (fileIds) => {
    set({ selectedFileIds: fileIds, isMultiSelectMode: true });
  },
  
  clearSelection: () => {
    set({ selectedFileIds: [], isMultiSelectMode: false });
  },
  
  setMultiSelectMode: (enabled) => {
    set({ 
      isMultiSelectMode: enabled,
      selectedFileIds: enabled ? get().selectedFileIds : []
    });
  },

  // ========== Preview Actions ==========
  
  openPreview: (fileId) => {
    set({ previewFileId: fileId, isPreviewOpen: true });
  },
  
  closePreview: () => {
    set({ previewFileId: null, isPreviewOpen: false });
  },

  // ========== View Actions ==========
  
  setViewMode: (mode) => set({ viewMode: mode }),
  
  setSortBy: (sortBy) => set({ sortBy }),
  
  setSortOrder: (order) => set({ sortOrder: order }),

  // ========== File Actions ==========
  
  addFile: (file) => {
    set((state) => ({
      files: { ...state.files, [file.id]: file },
      recentFileIds: [file.id, ...state.recentFileIds.slice(0, 19)]
    }));
  },
  
  updateFile: (fileId, updates) => {
    set((state) => ({
      files: state.files[fileId]
        ? { ...state.files, [fileId]: { ...state.files[fileId], ...updates } }
        : state.files
    }));
  },
  
  removeFile: (fileId) => {
    set((state) => {
      const { [fileId]: removed, ...rest } = state.files;
      return {
        files: rest,
        selectedFileIds: state.selectedFileIds.filter(id => id !== fileId),
        recentFileIds: state.recentFileIds.filter(id => id !== fileId),
        previewFileId: state.previewFileId === fileId ? null : state.previewFileId,
        isPreviewOpen: state.previewFileId === fileId ? false : state.isPreviewOpen
      };
    });
  },
  
  uploadFile: async (file, folderId = null) => {
    const fileId = generateId();
    const now = new Date();
    
    const uploadedFile: UploadedFile = {
      id: fileId,
      name: file.name,
      type: file.type.split('/')[0] || 'file',
      size: file.size,
      url: URL.createObjectURL(file),
      folderId,
      uploadedAt: now,
      status: 'uploading',
      mimeType: file.type
    };

    set((state) => ({
      files: { ...state.files, [fileId]: uploadedFile },
      recentFileIds: [fileId, ...state.recentFileIds.slice(0, 19)],
      uploadingFiles: [...state.uploadingFiles, fileId]
    }));

    // Simulate upload completion (replace with real API call)
    setTimeout(() => {
      set((state) => ({
        files: {
          ...state.files,
          [fileId]: { ...state.files[fileId], status: 'ready' }
        },
        uploadingFiles: state.uploadingFiles.filter(id => id !== fileId)
      }));
    }, 500);

    return fileId;
  },

  // ========== Getters ==========
  
  getFile: (fileId) => get().files[fileId] || null,
  
  getSelectedFiles: () => {
    const { selectedFileIds, files } = get();
    return selectedFileIds.map(id => files[id]).filter(Boolean);
  },
  
  getRecentFiles: (limit = 10) => {
    const { recentFileIds, files } = get();
    return recentFileIds
      .slice(0, limit)
      .map(id => files[id])
      .filter(Boolean);
  },
  
  getActiveFile: () => {
    const { previewFileId, files } = get();
    return previewFileId ? files[previewFileId] || null : null;
  },
  
  // Legacy alias
  setActiveFile: (fileId) => {
    if (fileId) {
      get().openPreview(fileId);
    } else {
      get().closePreview();
    }
  }
}));

// Legacy alias for backwards compatibility
export const useFileManagement = useFilesStore;
