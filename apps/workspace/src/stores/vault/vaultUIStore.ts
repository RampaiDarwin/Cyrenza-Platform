/**
 * Cyrenza Vault UI Store
 *
 * CLIENT STATE ONLY - What the user is doing in the UI
 * Server state (folders, files) is managed by React Query hooks
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// =============================================================================
// TYPES
// =============================================================================

export interface UploadProgress {
  file_id: string;
  file_name: string;
  progress: number;
  status: 'pending' | 'uploading' | 'processing' | 'completed' | 'error';
  error?: string;
  folder_id?: string;
}

export interface VaultUIState {
  // Navigation
  currentFolderId: string | null;
  expandedFolderIds: Set<string>;
  breadcrumb: { id: string; name: string }[];

  // Selection
  selectedFileIds: Set<string>;
  selectedFolderIds: Set<string>;

  // Drag & Drop
  isDragging: boolean;
  dragTarget: string | null;

  // Upload tracking (UI progress only)
  uploads: Map<string, UploadProgress>;
  isUploading: boolean;

  // Import UI
  urlInput: string;
  isImportingUrl: boolean;
  showImportModal: boolean;

  // View
  viewMode: 'grid' | 'list';
  sortBy: 'name' | 'date' | 'size' | 'type';
  sortOrder: 'asc' | 'desc';

  // Modals
  showNewFolderModal: boolean;
  showRenameModal: boolean;
  showDeleteConfirm: boolean;
  renamingItemId: string | null;
  deletingItemIds: string[];

  // Search
  searchQuery: string;
  isSearching: boolean;
}

export interface VaultUIActions {
  // Navigation
  setCurrentFolder: (folderId: string | null) => void;
  toggleFolderExpanded: (folderId: string) => void;
  setBreadcrumb: (breadcrumb: { id: string; name: string }[]) => void;

  // Selection
  selectFile: (fileId: string) => void;
  selectFiles: (fileIds: string[]) => void;
  deselectFile: (fileId: string) => void;
  toggleFileSelection: (fileId: string) => void;
  selectFolder: (folderId: string) => void;
  deselectFolder: (folderId: string) => void;
  toggleFolderSelection: (folderId: string) => void;
  clearSelection: () => void;
  selectAll: (fileIds: string[]) => void;

  // Drag & Drop
  setDragging: (isDragging: boolean) => void;
  setDragTarget: (target: string | null) => void;

  // Upload tracking
  addUpload: (upload: UploadProgress) => void;
  updateUploadProgress: (fileId: string, progress: number) => void;
  setUploadStatus: (fileId: string, status: UploadProgress['status'], error?: string) => void;
  removeUpload: (fileId: string) => void;
  clearCompletedUploads: () => void;

  // Import UI
  setUrlInput: (url: string) => void;
  setIsImportingUrl: (isImporting: boolean) => void;
  setShowImportModal: (show: boolean) => void;

  // View
  setViewMode: (mode: 'grid' | 'list') => void;
  setSortBy: (sortBy: 'name' | 'date' | 'size' | 'type') => void;
  setSortOrder: (order: 'asc' | 'desc') => void;

  // Modals
  openNewFolderModal: () => void;
  closeNewFolderModal: () => void;
  openRenameModal: (itemId: string) => void;
  closeRenameModal: () => void;
  openDeleteConfirm: (itemIds: string[]) => void;
  closeDeleteConfirm: () => void;

  // Search
  setSearchQuery: (query: string) => void;
  setIsSearching: (isSearching: boolean) => void;

  // Reset
  reset: () => void;
}

export type VaultUIStore = VaultUIState & VaultUIActions;

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: VaultUIState = {
  // Navigation
  currentFolderId: null,
  expandedFolderIds: new Set(),
  breadcrumb: [],

  // Selection
  selectedFileIds: new Set(),
  selectedFolderIds: new Set(),

  // Drag & Drop
  isDragging: false,
  dragTarget: null,

  // Upload tracking
  uploads: new Map(),
  isUploading: false,

  // Import UI
  urlInput: '',
  isImportingUrl: false,
  showImportModal: false,

  // View
  viewMode: 'grid',
  sortBy: 'name',
  sortOrder: 'asc',

  // Modals
  showNewFolderModal: false,
  showRenameModal: false,
  showDeleteConfirm: false,
  renamingItemId: null,
  deletingItemIds: [],

  // Search
  searchQuery: '',
  isSearching: false,
};

// =============================================================================
// STORE
// =============================================================================

export const useVaultUIStore = create<VaultUIStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // NAVIGATION
      // =====================================================================

      setCurrentFolder: (folderId) => {
        set({ currentFolderId: folderId });
      },

      toggleFolderExpanded: (folderId) => {
        const { expandedFolderIds } = get();
        const newExpanded = new Set(expandedFolderIds);
        if (newExpanded.has(folderId)) {
          newExpanded.delete(folderId);
        } else {
          newExpanded.add(folderId);
        }
        set({ expandedFolderIds: newExpanded });
      },

      setBreadcrumb: (breadcrumb) => {
        set({ breadcrumb });
      },

      // =====================================================================
      // SELECTION
      // =====================================================================

      selectFile: (fileId) => {
        const { selectedFileIds } = get();
        const newSelected = new Set(selectedFileIds);
        newSelected.add(fileId);
        set({ selectedFileIds: newSelected });
      },

      selectFiles: (fileIds) => {
        set({ selectedFileIds: new Set(fileIds) });
      },

      deselectFile: (fileId) => {
        const { selectedFileIds } = get();
        const newSelected = new Set(selectedFileIds);
        newSelected.delete(fileId);
        set({ selectedFileIds: newSelected });
      },

      toggleFileSelection: (fileId) => {
        const { selectedFileIds } = get();
        const newSelected = new Set(selectedFileIds);
        if (newSelected.has(fileId)) {
          newSelected.delete(fileId);
        } else {
          newSelected.add(fileId);
        }
        set({ selectedFileIds: newSelected });
      },

      selectFolder: (folderId) => {
        const { selectedFolderIds } = get();
        const newSelected = new Set(selectedFolderIds);
        newSelected.add(folderId);
        set({ selectedFolderIds: newSelected });
      },

      deselectFolder: (folderId) => {
        const { selectedFolderIds } = get();
        const newSelected = new Set(selectedFolderIds);
        newSelected.delete(folderId);
        set({ selectedFolderIds: newSelected });
      },

      toggleFolderSelection: (folderId) => {
        const { selectedFolderIds } = get();
        const newSelected = new Set(selectedFolderIds);
        if (newSelected.has(folderId)) {
          newSelected.delete(folderId);
        } else {
          newSelected.add(folderId);
        }
        set({ selectedFolderIds: newSelected });
      },

      clearSelection: () => {
        set({
          selectedFileIds: new Set(),
          selectedFolderIds: new Set(),
        });
      },

      selectAll: (fileIds) => {
        set({ selectedFileIds: new Set(fileIds) });
      },

      // =====================================================================
      // DRAG & DROP
      // =====================================================================

      setDragging: (isDragging) => {
        set({ isDragging });
      },

      setDragTarget: (target) => {
        set({ dragTarget: target });
      },

      // =====================================================================
      // UPLOAD TRACKING
      // =====================================================================

      addUpload: (upload) => {
        const { uploads } = get();
        const newUploads = new Map(uploads);
        newUploads.set(upload.file_id, upload);
        set({ uploads: newUploads, isUploading: true });
      },

      updateUploadProgress: (fileId, progress) => {
        const { uploads } = get();
        const upload = uploads.get(fileId);
        if (upload) {
          const newUploads = new Map(uploads);
          newUploads.set(fileId, { ...upload, progress });
          set({ uploads: newUploads });
        }
      },

      setUploadStatus: (fileId, status, error) => {
        const { uploads } = get();
        const upload = uploads.get(fileId);
        if (upload) {
          const newUploads = new Map(uploads);
          newUploads.set(fileId, { ...upload, status, error });
          
          // Check if any uploads are still in progress
          const stillUploading = Array.from(newUploads.values()).some(
            (u) => u.status === 'pending' || u.status === 'uploading' || u.status === 'processing'
          );
          set({ uploads: newUploads, isUploading: stillUploading });
        }
      },

      removeUpload: (fileId) => {
        const { uploads } = get();
        const newUploads = new Map(uploads);
        newUploads.delete(fileId);
        
        const stillUploading = Array.from(newUploads.values()).some(
          (u) => u.status === 'pending' || u.status === 'uploading' || u.status === 'processing'
        );
        set({ uploads: newUploads, isUploading: stillUploading });
      },

      clearCompletedUploads: () => {
        const { uploads } = get();
        const newUploads = new Map(uploads);
        for (const [id, upload] of newUploads) {
          if (upload.status === 'completed' || upload.status === 'error') {
            newUploads.delete(id);
          }
        }
        set({ uploads: newUploads });
      },

      // =====================================================================
      // IMPORT UI
      // =====================================================================

      setUrlInput: (url) => {
        set({ urlInput: url });
      },

      setIsImportingUrl: (isImporting) => {
        set({ isImportingUrl: isImporting });
      },

      setShowImportModal: (show) => {
        set({ showImportModal: show });
      },

      // =====================================================================
      // VIEW
      // =====================================================================

      setViewMode: (mode) => {
        set({ viewMode: mode });
      },

      setSortBy: (sortBy) => {
        set({ sortBy });
      },

      setSortOrder: (order) => {
        set({ sortOrder: order });
      },

      // =====================================================================
      // MODALS
      // =====================================================================

      openNewFolderModal: () => {
        set({ showNewFolderModal: true });
      },

      closeNewFolderModal: () => {
        set({ showNewFolderModal: false });
      },

      openRenameModal: (itemId) => {
        set({ showRenameModal: true, renamingItemId: itemId });
      },

      closeRenameModal: () => {
        set({ showRenameModal: false, renamingItemId: null });
      },

      openDeleteConfirm: (itemIds) => {
        set({ showDeleteConfirm: true, deletingItemIds: itemIds });
      },

      closeDeleteConfirm: () => {
        set({ showDeleteConfirm: false, deletingItemIds: [] });
      },

      // =====================================================================
      // SEARCH
      // =====================================================================

      setSearchQuery: (query) => {
        set({ searchQuery: query });
      },

      setIsSearching: (isSearching) => {
        set({ isSearching });
      },

      // =====================================================================
      // RESET
      // =====================================================================

      reset: () => {
        set(initialState);
      },
    }),
    { name: 'vault-ui-store' }
  )
);
