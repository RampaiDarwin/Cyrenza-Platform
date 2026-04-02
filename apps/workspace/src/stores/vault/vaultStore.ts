/**
 * Cyrenza Vault Store
 *
 * Manages secure document storage with folders and files.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { vaultApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { isSilentError } from '@/lib/api/errors';
import type {
  VaultStore,
  VaultState,
  VaultFolder,
  VaultFile,
  UploadProgress,
  UploadRequest,
  ImportItem,
} from './types';

// Track upload cleanup timers so they can be cancelled on workspace switch
const uploadCleanupTimers = new Map<string, number>();

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: VaultState = {
  folders: new Map(),
  rootFolders: [],
  currentFolderId: null,
  files: new Map(),
  filesByFolder: new Map(),
  selectedFileIds: new Set(),
  selectedFolderIds: new Set(),
  uploads: new Map(),
  recentImports: [],
  connectedSources: [],
  isDragging: false,
  urlInput: '',
  isImportingUrl: false,
  isLoading: false,
  isUploading: false,
  error: null,
};

// =============================================================================
// HELPERS
// =============================================================================

// Helper to map API Folder to store VaultFolder
function mapApiFolder(apiFolder: {
  folder_id: string;
  name: string;
  path?: string;
  parent_id?: string | null;
  description?: string | null;
  file_count: number;
  subfolder_count?: number;
  created_at: string;
  updated_at: string;
  created_by?: string;
}): VaultFolder {
  return {
    folder_id: apiFolder.folder_id,
    workspace_id: undefined,
    name: apiFolder.name,
    parent_folder_id: apiFolder.parent_id || null,
    path: apiFolder.path,
    item_count: apiFolder.file_count + (apiFolder.subfolder_count || 0),
    size_bytes: undefined,
    created_at: apiFolder.created_at,
    updated_at: apiFolder.updated_at,
    metadata: apiFolder.description ? { description: apiFolder.description } : undefined,
  };
}

// Helper to map API VaultFile to store VaultFile
function mapApiFile(apiFile: {
  id: string;
  name: string;
  mime_type: string;
  size: number;
  folder_id?: string;
  url?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}): VaultFile {
  return {
    file_id: apiFile.id,
    folder_id: apiFile.folder_id,
    workspace_id: undefined,
    name: apiFile.name,
    mime_type: apiFile.mime_type,
    size_bytes: apiFile.size,
    status: 'ready',
    url: apiFile.url,
    thumbnail_url: undefined,
    created_at: apiFile.created_at,
    updated_at: apiFile.updated_at,
    uploaded_by: undefined,
    metadata: apiFile.metadata,
  };
}

// =============================================================================
// STORE
// =============================================================================

export const useVaultStore = create<VaultStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // FOLDER ACTIONS
      // =====================================================================

      fetchFolders: async () => {
        set({ isLoading: true, error: null });

        try {
          const response = await vaultApi.listFolders();

          const folders = new Map<string, VaultFolder>();
          const rootFolders: VaultFolder[] = [];

          // Backend returns { folders: [...], total: n }
          response.folders.forEach((apiFolder) => {
            const folder = mapApiFolder(apiFolder);
            folders.set(folder.folder_id, folder);

            if (!folder.parent_folder_id) {
              rootFolders.push(folder);
            }
          });

          set({ folders, rootFolders, isLoading: false });
        } catch (error) {
          console.warn('[VaultStore] Failed to fetch folders:', error);
          set({ isLoading: false, error: (error as Error).message });
          // Don't throw - gracefully handle missing folders endpoint
        }
      },

      fetchFolderContents: async (folderId: string) => {
        set({ isLoading: true, error: null });

        try {
          const [folderResponse, filesResponse] = await Promise.all([
            vaultApi.getFolder(folderId),
            vaultApi.listFiles(folderId),
          ]);

          const { folders, files, filesByFolder } = get();
          const newFolders = new Map(folders);
          const newFiles = new Map(files);
          const newFilesByFolder = new Map(filesByFolder);

          // Update folder - getFolder returns Folder directly
          const folder = mapApiFolder(folderResponse);
          newFolders.set(folderId, folder);

          // Update files
          const folderFiles: VaultFile[] = [];
          filesResponse.items.forEach((apiFile) => {
            const file = mapApiFile(apiFile);
            newFiles.set(file.file_id, file);
            folderFiles.push(file);
          });
          newFilesByFolder.set(folderId, folderFiles);

          set({
            folders: newFolders,
            files: newFiles,
            filesByFolder: newFilesByFolder,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      createFolder: async (name: string, parentFolderId?: string) => {
        set({ isLoading: true, error: null });

        try {
          const response = await vaultApi.createFolder({
            name,
            parent_id: parentFolderId,
          });

          // createFolder returns flat FolderResponse (no wrapper)
          const folder = mapApiFolder(response);
          const { folders, rootFolders } = get();
          const newFolders = new Map(folders);
          newFolders.set(folder.folder_id, folder);

          const newRootFolders = !parentFolderId
            ? [...rootFolders, folder]
            : rootFolders;

          set({ folders: newFolders, rootFolders: newRootFolders, isLoading: false });

          eventBus.emit('vault:folder_created', { folderId: folder.folder_id });
          return folder;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      renameFolder: async (folderId: string, name: string) => {
        const { folders, rootFolders } = get();
        const folder = folders.get(folderId);
        if (!folder) return;

        // Optimistic update
        const newFolders = new Map(folders);
        newFolders.set(folderId, { ...folder, name });

        const newRootFolders = rootFolders.map((f) =>
          f.folder_id === folderId ? { ...f, name } : f
        );

        set({ folders: newFolders, rootFolders: newRootFolders });

        try {
          await vaultApi.renameFolder(folderId, name);
        } catch (error) {
          // Rollback
          set({ folders, rootFolders });
          if (!isSilentError(error)) throw error;
        }
      },

      deleteFolder: async (folderId: string) => {
        const { folders, rootFolders, currentFolderId } = get();

        // Optimistic delete
        const newFolders = new Map(folders);
        newFolders.delete(folderId);

        const newRootFolders = rootFolders.filter((f) => f.folder_id !== folderId);

        set({
          folders: newFolders,
          rootFolders: newRootFolders,
          currentFolderId: currentFolderId === folderId ? null : currentFolderId,
        });

        try {
          await vaultApi.deleteFolder(folderId);
          eventBus.emit('vault:folder_deleted', { folderId });
        } catch (error) {
          // Rollback
          set({ folders, rootFolders, currentFolderId });
          if (!isSilentError(error)) throw error;
        }
      },

      moveFolder: async (folderId: string, newParentId: string | null) => {
        const { folders, rootFolders } = get();
        const folder = folders.get(folderId);
        if (!folder) return;

        // Optimistic update
        const updatedFolder = { ...folder, parent_folder_id: newParentId };
        const newFolders = new Map(folders);
        newFolders.set(folderId, updatedFolder);

        let newRootFolders = [...rootFolders];
        if (newParentId === null && !rootFolders.find((f) => f.folder_id === folderId)) {
          newRootFolders = [...rootFolders, updatedFolder];
        } else if (newParentId !== null) {
          newRootFolders = rootFolders.filter((f) => f.folder_id !== folderId);
        }

        set({ folders: newFolders, rootFolders: newRootFolders });

        try {
          await vaultApi.moveFolder(folderId, newParentId ?? null);
        } catch (error) {
          // Rollback
          set({ folders, rootFolders });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // FILE ACTIONS
      // =====================================================================

      fetchFiles: async (folderId: string) => {
        set({ isLoading: true, error: null });

        try {
          const response = await vaultApi.listFiles(folderId);

          const { files, filesByFolder } = get();
          const newFiles = new Map(files);
          const newFilesByFolder = new Map(filesByFolder);
          const folderFiles: VaultFile[] = [];

          response.items.forEach((apiFile) => {
            const file = mapApiFile(apiFile);
            newFiles.set(file.file_id, file);
            folderFiles.push(file);
          });

          newFilesByFolder.set(folderId, folderFiles);

          set({ files: newFiles, filesByFolder: newFilesByFolder, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      uploadFile: async (request: UploadRequest) => {
        const tempId = `upload_${Date.now()}`;

        // Add to uploads
        const upload: UploadProgress = {
          file_id: tempId,
          file_name: request.file.name,
          progress: 0,
          status: 'pending',
        };

        const { uploads } = get();
        const newUploads = new Map(uploads);
        newUploads.set(tempId, upload);
        set({ uploads: newUploads, isUploading: true });

        try {
          // Update status to uploading
          newUploads.set(tempId, { ...upload, status: 'uploading' });
          set({ uploads: new Map(newUploads) });

          const response = await vaultApi.uploadFile(
            request.file,
            request.folder_id,
            undefined,
            (progress) => {
              const currentUploads = get().uploads;
              const currentUpload = currentUploads.get(tempId);
              if (currentUpload) {
                const updatedUploads = new Map(currentUploads);
                updatedUploads.set(tempId, { ...currentUpload, progress });
                set({ uploads: updatedUploads });
              }
              request.on_progress?.(progress);
            },
            request.chat_attachment
          );

          // Backend returns flat upload status { file_id, filename, status, ... }
          // Construct a VaultFile from available data
          const file: VaultFile = {
            file_id: response.file_id,
            folder_id: request.folder_id,
            name: response.filename || request.file.name,
            mime_type: request.file.type || 'application/octet-stream',
            size_bytes: request.file.size,
            status: ['ready', 'completed', 'active'].includes(response.status) ? 'ready' : 'processing',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };

          // Update stores
          const { files, filesByFolder } = get();
          const newFiles = new Map(files);
          newFiles.set(file.file_id, file);

          const folderFiles = filesByFolder.get(request.folder_id) || [];
          const newFilesByFolder = new Map(filesByFolder);
          newFilesByFolder.set(request.folder_id, [...folderFiles, file]);

          // Mark upload as completed
          const finalUploads = new Map(get().uploads);
          finalUploads.set(tempId, { ...upload, progress: 100, status: 'completed' });

          // Remove after delay — track timer so it can be cleaned up
          const timerId = window.setTimeout(() => {
            uploadCleanupTimers.delete(tempId);
            const currentUploads = get().uploads;
            if (currentUploads.has(tempId)) {
              const cleanedUploads = new Map(currentUploads);
              cleanedUploads.delete(tempId);
              set({ uploads: cleanedUploads });
            }
          }, 2000);
          uploadCleanupTimers.set(tempId, timerId);

          set({
            files: newFiles,
            filesByFolder: newFilesByFolder,
            uploads: finalUploads,
            isUploading: get().uploads.size > 1,
          });

          eventBus.emit('vault:file_uploaded', { fileId: file.file_id, folderId: request.folder_id });
          return file;
        } catch (error) {
          // Update upload status to error
          const errorUploads = new Map(get().uploads);
          errorUploads.set(tempId, {
            ...upload,
            status: 'error',
            error: (error as Error).message,
          });
          set({ uploads: errorUploads, isUploading: false });
          if (!isSilentError(error)) throw error;
        }
      },

      uploadFiles: async (files: File[], folderId: string) => {
        set({ isUploading: true });

        // Batch uploads with concurrency limit to avoid overwhelming the server.
        // 6 concurrent uploads ≈ 2 files/second at typical upload speeds,
        // well within the 120/minute rate limit.
        const CONCURRENCY = 6;
        const queue = [...files];
        const runBatch = async () => {
          while (queue.length > 0) {
            const file = queue.shift()!;
            await get().uploadFile({ file, folder_id: folderId });
          }
        };

        try {
          const workers = Array.from({ length: Math.min(CONCURRENCY, files.length) }, () => runBatch());
          await Promise.all(workers);
        } catch (error) {
          // Individual errors are handled in uploadFile
          console.error('Some uploads failed:', error);
        } finally {
          set({ isUploading: false });
        }
      },

      renameFile: async (fileId: string, name: string) => {
        const { files, filesByFolder } = get();
        const file = files.get(fileId);
        if (!file) return;

        // Optimistic update
        const newFiles = new Map(files);
        newFiles.set(fileId, { ...file, name });

        const newFilesByFolder = new Map(filesByFolder);
        if (file.folder_id) {
          const folderFiles = newFilesByFolder.get(file.folder_id) || [];
          newFilesByFolder.set(
            file.folder_id,
            folderFiles.map((f) => (f.file_id === fileId ? { ...f, name } : f))
          );
        }

        set({ files: newFiles, filesByFolder: newFilesByFolder });

        try {
          await vaultApi.updateFile(fileId, { name });
        } catch (error) {
          // Rollback
          set({ files, filesByFolder });
          if (!isSilentError(error)) throw error;
        }
      },

      deleteFile: async (fileId: string) => {
        const { files, filesByFolder } = get();
        const file = files.get(fileId);
        if (!file) return;

        // Optimistic delete
        const newFiles = new Map(files);
        newFiles.delete(fileId);

        const newFilesByFolder = new Map(filesByFolder);
        if (file.folder_id) {
          const folderFiles = newFilesByFolder.get(file.folder_id) || [];
          newFilesByFolder.set(
            file.folder_id,
            folderFiles.filter((f) => f.file_id !== fileId)
          );
        }

        set({ files: newFiles, filesByFolder: newFilesByFolder });

        try {
          await vaultApi.deleteFile(fileId);
          eventBus.emit('vault:file_deleted', { fileId });
        } catch (error) {
          // Rollback
          set({ files, filesByFolder });
          if (!isSilentError(error)) throw error;
        }
      },

      deleteFiles: async (fileIds: string[]) => {
        await Promise.all(fileIds.map((id) => get().deleteFile(id)));
      },

      moveFile: async (fileId: string, newFolderId: string) => {
        const { files, filesByFolder } = get();
        const file = files.get(fileId);
        if (!file) return;

        const oldFolderId = file.folder_id;

        // Optimistic update
        const updatedFile = { ...file, folder_id: newFolderId };
        const newFiles = new Map(files);
        newFiles.set(fileId, updatedFile);

        const newFilesByFolder = new Map(filesByFolder);

        // Remove from old folder
        if (oldFolderId) {
          const oldFolderFiles = newFilesByFolder.get(oldFolderId) || [];
          newFilesByFolder.set(
            oldFolderId,
            oldFolderFiles.filter((f) => f.file_id !== fileId)
          );
        }

        // Add to new folder
        const newFolderFiles = newFilesByFolder.get(newFolderId) || [];
        newFilesByFolder.set(newFolderId, [...newFolderFiles, updatedFile]);

        set({ files: newFiles, filesByFolder: newFilesByFolder });

        try {
          await vaultApi.moveFile(fileId, newFolderId);
        } catch (error) {
          // Rollback
          set({ files, filesByFolder });
          if (!isSilentError(error)) throw error;
        }
      },

      moveFiles: async (fileIds: string[], newFolderId: string) => {
        await Promise.all(fileIds.map((id) => get().moveFile(id, newFolderId)));
      },

      downloadFile: async (fileId: string) => {
        try {
          const response = await vaultApi.downloadFile(fileId);

          // Create download link
          const blob = new Blob([response]);
          const url = window.URL.createObjectURL(blob);
          const file = get().files.get(fileId);

          const link = document.createElement('a');
          link.href = url;
          link.download = file?.name || 'download';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // NAVIGATION
      // =====================================================================

      navigateToFolder: (folderId: string | null) => {
        set({ currentFolderId: folderId, selectedFileIds: new Set(), selectedFolderIds: new Set() });

        if (folderId) {
          get().fetchFolderContents(folderId);
        } else {
          get().fetchFolders();
        }
      },

      navigateUp: () => {
        const { currentFolderId, folders } = get();
        if (!currentFolderId) return;

        const currentFolder = folders.get(currentFolderId);
        get().navigateToFolder(currentFolder?.parent_folder_id || null);
      },

      // =====================================================================
      // SELECTION
      // =====================================================================

      selectFile: (fileId: string, multi = false) => {
        const { selectedFileIds } = get();

        if (multi) {
          const newSelection = new Set(selectedFileIds);
          if (newSelection.has(fileId)) {
            newSelection.delete(fileId);
          } else {
            newSelection.add(fileId);
          }
          set({ selectedFileIds: newSelection });
        } else {
          set({ selectedFileIds: new Set([fileId]), selectedFolderIds: new Set() });
        }
      },

      selectFolder: (folderId: string, multi = false) => {
        const { selectedFolderIds } = get();

        if (multi) {
          const newSelection = new Set(selectedFolderIds);
          if (newSelection.has(folderId)) {
            newSelection.delete(folderId);
          } else {
            newSelection.add(folderId);
          }
          set({ selectedFolderIds: newSelection });
        } else {
          set({ selectedFolderIds: new Set([folderId]), selectedFileIds: new Set() });
        }
      },

      clearSelection: () => {
        set({ selectedFileIds: new Set(), selectedFolderIds: new Set() });
      },

      selectAll: () => {
        const { currentFolderId, filesByFolder, folders } = get();

        if (!currentFolderId) {
          // Select all root folders
          set({
            selectedFolderIds: new Set(
              Array.from(folders.values())
                .filter((f) => !f.parent_folder_id)
                .map((f) => f.folder_id)
            ),
          });
        } else {
          // Select all files in current folder
          const files = filesByFolder.get(currentFolderId) || [];
          set({ selectedFileIds: new Set(files.map((f) => f.file_id)) });
        }
      },

      // =====================================================================
      // IMPORT ACTIONS
      // =====================================================================

      fetchImportData: async () => {
        // Fetch recent imports - API call would go here
        // For now, maintain current state
      },

      removeImport: async (importId: string) => {
        set((state) => ({
          recentImports: state.recentImports.filter((item) => item.id !== importId),
        }));
      },

      importFromUrl: async (url: string) => {
        set({ isImportingUrl: true });

        try {
          const importItem: ImportItem = {
            id: `import-${Date.now()}-${Math.random().toString(36).substring(7)}`,
            name: url,
            type: 'url',
            status: 'processing',
            uploadedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
          };

          set((state) => ({
            recentImports: [importItem, ...state.recentImports],
            urlInput: '',
          }));

          // API call would go here
          await new Promise((resolve) => setTimeout(resolve, 1500));

          set((state) => ({
            recentImports: state.recentImports.map((item) =>
              item.id === importItem.id
                ? { ...item, status: 'completed' as const, importedAt: new Date().toISOString() }
                : item
            ),
            isImportingUrl: false,
          }));
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to import from URL:', error);
          set({ isImportingUrl: false });
        }
      },

      setUrlInput: (url: string) => {
        set({ urlInput: url });
      },

      connectSource: async (sourceId: string) => {
        set((state) => ({
          connectedSources: state.connectedSources.map((source) =>
            source.id === sourceId
              ? { ...source, isConnected: true, lastSyncedAt: new Date().toISOString() }
              : source
          ),
        }));
      },

      disconnectSource: async (sourceId: string) => {
        set((state) => ({
          connectedSources: state.connectedSources.map((source) =>
            source.id === sourceId
              ? { ...source, isConnected: false }
              : source
          ),
        }));
      },

      importFromSource: async (sourceId: string) => {
        const { connectedSources } = get();
        const source = connectedSources.find((s) => s.id === sourceId);

        if (!source) return;

        const importItem: ImportItem = {
          id: `import-${Date.now()}-${Math.random().toString(36).substring(7)}`,
          name: `Import from ${source.name}`,
          type: 'source',
          status: 'processing',
          uploadedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          recentImports: [importItem, ...state.recentImports],
        }));

        // API call would go here
        await new Promise((resolve) => setTimeout(resolve, 2000));

        set((state) => ({
          recentImports: state.recentImports.map((item) =>
            item.id === importItem.id
              ? { ...item, status: 'completed' as const, importedAt: new Date().toISOString() }
              : item
          ),
        }));
      },

      setIsDragging: (isDragging: boolean) => {
        set({ isDragging });
      },

      retryFailedImport: async (importId: string) => {
        const { recentImports } = get();
        const importItem = recentImports.find((item) => item.id === importId);

        if (!importItem) return;

        set((state) => ({
          recentImports: state.recentImports.map((item) =>
            item.id === importId
              ? { ...item, status: 'processing' as const, error: undefined }
              : item
          ),
        }));

        // API call would go here
        await new Promise((resolve) => setTimeout(resolve, 1000));

        set((state) => ({
          recentImports: state.recentImports.map((item) =>
            item.id === importId
              ? { ...item, status: 'completed' as const, importedAt: new Date().toISOString() }
              : item
          ),
        }));
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }),
    { name: 'VaultStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectCurrentFolder = (state: VaultStore) => {
  if (!state.currentFolderId) return null;
  return state.folders.get(state.currentFolderId) || null;
};

export const selectCurrentFiles = (state: VaultStore) => {
  if (!state.currentFolderId) return [];
  return state.filesByFolder.get(state.currentFolderId) || [];
};

export const selectBreadcrumbs = (state: VaultStore) => {
  const breadcrumbs: VaultFolder[] = [];
  let currentId = state.currentFolderId;

  while (currentId) {
    const folder = state.folders.get(currentId);
    if (folder) {
      breadcrumbs.unshift(folder);
      currentId = folder.parent_folder_id;
    } else {
      break;
    }
  }

  return breadcrumbs;
};

export const selectUploadProgress = (state: VaultStore) =>
  Array.from(state.uploads.values());

export const selectHasSelection = (state: VaultStore) =>
  state.selectedFileIds.size > 0 || state.selectedFolderIds.size > 0;

export const selectSelectionCount = (state: VaultStore) =>
  state.selectedFileIds.size + state.selectedFolderIds.size;

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('workspace:changed', () => {
  useVaultStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useVaultStore.getState().reset();
});
