/**
 * Cyrenza Vault Store Types
 */

// =============================================================================
// FOLDER
// =============================================================================

export interface VaultFolder {
  folder_id: string;
  workspace_id?: string;
  name: string;
  parent_folder_id: string | null;
  path?: string;
  item_count?: number;
  size_bytes?: number;
  created_at: string;
  updated_at: string;
  metadata?: VaultFolderMetadata;
}

export interface VaultFolderMetadata {
  color?: string;
  icon?: string;
  is_pinned?: boolean;
  description?: string;
}

// =============================================================================
// FILE
// =============================================================================

export type FileStatus = 'uploading' | 'processing' | 'ready' | 'error' | 'archived';

export interface VaultFile {
  file_id: string;
  folder_id?: string;
  workspace_id?: string;
  name: string;
  mime_type?: string;
  size_bytes?: number;
  status: FileStatus;
  url?: string;
  thumbnail_url?: string;
  has_content?: boolean;
  created_at: string;
  updated_at: string;
  uploaded_by?: string;
  metadata?: VaultFileMetadata;
}

export interface VaultFileMetadata {
  original_name?: string;
  checksum?: string;
  page_count?: number;
  duration_seconds?: number;
  dimensions?: {
    width: number;
    height: number;
  };
  extracted_text?: boolean;
  tags?: string[];
}

// =============================================================================
// UPLOAD
// =============================================================================

export interface UploadProgress {
  file_id: string;
  file_name: string;
  progress: number;
  status: 'pending' | 'uploading' | 'processing' | 'completed' | 'error';
  error?: string;
  folder_id?: string;
}

export interface UploadRequest {
  file: File;
  folder_id: string;
  on_progress?: (progress: number) => void;
  /** Enable two-phase priority processing for chat attachments */
  chat_attachment?: boolean;
}

// =============================================================================
// IMPORT DATA
// =============================================================================

export interface ImportItem {
  id: string;
  name: string;
  type: 'file' | 'url' | 'source';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  fileSize?: number;
  size?: number;
  uploadedAt: string;
  importedAt?: string;
  createdAt?: string;
  error?: string;
  progress?: number;
  rows?: number;
}

export interface ConnectedSource {
  id: string;
  name: string;
  type: 'database' | 'api' | 'spreadsheet' | 'cloud';
  provider: string;
  status: 'connected' | 'pending' | 'disconnected';
  isConnected: boolean;
  lastSyncedAt?: string;
  lastSynced?: string;
  accountEmail?: string;
  logo?: string;
}

// =============================================================================
// VAULT STORE
// =============================================================================

export interface VaultState {
  // Folders
  folders: Map<string, VaultFolder>;
  rootFolders: VaultFolder[];
  currentFolderId: string | null;

  // Files
  files: Map<string, VaultFile>;
  filesByFolder: Map<string, VaultFile[]>;

  // Selection
  selectedFileIds: Set<string>;
  selectedFolderIds: Set<string>;

  // Upload
  uploads: Map<string, UploadProgress>;

  // Import
  recentImports: ImportItem[];
  connectedSources: ConnectedSource[];
  isDragging: boolean;
  urlInput: string;
  isImportingUrl: boolean;

  // Loading
  isLoading: boolean;
  isUploading: boolean;
  error: string | null;
}

export interface VaultActions {
  // Folder actions
  fetchFolders: () => Promise<void>;
  fetchFolderContents: (folderId: string) => Promise<void>;
  createFolder: (name: string, parentFolderId?: string) => Promise<VaultFolder>;
  renameFolder: (folderId: string, name: string) => Promise<void>;
  deleteFolder: (folderId: string) => Promise<void>;
  moveFolder: (folderId: string, newParentId: string | null) => Promise<void>;

  // File actions
  fetchFiles: (folderId: string) => Promise<void>;
  uploadFile: (request: UploadRequest) => Promise<VaultFile>;
  uploadFiles: (files: File[], folderId: string) => Promise<void>;
  renameFile: (fileId: string, name: string) => Promise<void>;
  deleteFile: (fileId: string) => Promise<void>;
  deleteFiles: (fileIds: string[]) => Promise<void>;
  moveFile: (fileId: string, newFolderId: string) => Promise<void>;
  moveFiles: (fileIds: string[], newFolderId: string) => Promise<void>;
  downloadFile: (fileId: string) => Promise<void>;

  // Navigation
  navigateToFolder: (folderId: string | null) => void;
  navigateUp: () => void;

  // Selection
  selectFile: (fileId: string, multi?: boolean) => void;
  selectFolder: (folderId: string, multi?: boolean) => void;
  clearSelection: () => void;
  selectAll: () => void;

  // Import actions
  fetchImportData: () => Promise<void>;
  removeImport: (importId: string) => Promise<void>;
  importFromUrl: (url: string) => Promise<void>;
  setUrlInput: (url: string) => void;
  connectSource: (sourceId: string) => Promise<void>;
  disconnectSource: (sourceId: string) => Promise<void>;
  importFromSource: (sourceId: string) => Promise<void>;
  setIsDragging: (isDragging: boolean) => void;
  retryFailedImport: (importId: string) => Promise<void>;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type VaultStore = VaultState & VaultActions;
