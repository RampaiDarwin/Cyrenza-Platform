/**
 * Cyrenza Vault UI Store
 *
 * CLIENT STATE ONLY - What the user is doing in the UI
 * Server state (folders, files) is managed by React Query hooks
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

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
  /** The source File, retained in-memory (the uploads Map is NOT persisted) so a
   *  failed upload can be retried without re-selecting the file. */
  file?: File;
}

export type FolderSortField = 'name' | 'date' | 'size';
export type FileSortField = 'name' | 'date' | 'size' | 'type';
export type SortOrder = 'asc' | 'desc';

export interface SortLevel<T extends string> {
  field: T;
  order: SortOrder;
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
  /** @deprecated Use folderSort / fileSort instead */
  sortBy: 'name' | 'date' | 'size' | 'type';
  /** @deprecated Use folderSort / fileSort instead */
  sortOrder: SortOrder;
  /** Multi-column sort for folder grid (ordered by priority) */
  folderSort: SortLevel<FolderSortField>[];
  /** Multi-column sort for file table (ordered by priority) */
  fileSort: SortLevel<FileSortField>[];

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
  /** @deprecated Use toggleFolderSort / toggleFileSort */
  setSortBy: (sortBy: 'name' | 'date' | 'size' | 'type') => void;
  /** @deprecated Use toggleFolderSort / toggleFileSort */
  setSortOrder: (order: SortOrder) => void;
  /** Click sort: set as sole sort or toggle order. Shift-click: add/toggle in multi-sort chain. */
  toggleFolderSort: (field: FolderSortField, additive: boolean) => void;
  toggleFileSort: (field: FileSortField, additive: boolean) => void;
  clearFolderSort: () => void;
  clearFileSort: () => void;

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
  folderSort: [{ field: 'name', order: 'asc' }],
  fileSort: [{ field: 'name', order: 'asc' }],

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
    persist(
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

      toggleFolderSort: (field, additive) => {
        const { folderSort } = get();
        const existing = folderSort.findIndex((s) => s.field === field);

        if (additive) {
          // Shift-click: add or toggle within multi-sort
          if (existing !== -1) {
            // Already in chain — toggle order
            const updated = [...folderSort];
            updated[existing] = { ...updated[existing], order: updated[existing].order === 'asc' ? 'desc' : 'asc' };
            set({ folderSort: updated });
          } else {
            // Add as new sort level
            set({ folderSort: [...folderSort, { field, order: 'asc' }] });
          }
        } else {
          // Regular click: sole sort or toggle order
          if (existing === 0 && folderSort.length === 1) {
            // Same sole sort — toggle order
            set({ folderSort: [{ field, order: folderSort[0].order === 'asc' ? 'desc' : 'asc' }] });
          } else {
            // Replace with sole sort
            set({ folderSort: [{ field, order: 'asc' }] });
          }
        }
      },

      toggleFileSort: (field, additive) => {
        const { fileSort } = get();
        const existing = fileSort.findIndex((s) => s.field === field);

        if (additive) {
          if (existing !== -1) {
            const updated = [...fileSort];
            updated[existing] = { ...updated[existing], order: updated[existing].order === 'asc' ? 'desc' : 'asc' };
            set({ fileSort: updated });
          } else {
            set({ fileSort: [...fileSort, { field, order: 'asc' }] });
          }
        } else {
          if (existing === 0 && fileSort.length === 1) {
            set({ fileSort: [{ field, order: fileSort[0].order === 'asc' ? 'desc' : 'asc' }] });
          } else {
            set({ fileSort: [{ field, order: 'asc' }] });
          }
        }
      },

      clearFolderSort: () => {
        set({ folderSort: [{ field: 'name', order: 'asc' }] });
      },

      clearFileSort: () => {
        set({ fileSort: [{ field: 'name', order: 'asc' }] });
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
    {
      name: 'cyrenza-vault-prefs',
      partialize: (state) => ({
        viewMode: state.viewMode,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
        folderSort: state.folderSort,
        fileSort: state.fileSort,
      }),
    }
    ),
    { name: 'vault-ui-store' }
  )
);
