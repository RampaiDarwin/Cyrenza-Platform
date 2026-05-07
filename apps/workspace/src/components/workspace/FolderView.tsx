import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { ArrowLeft, FileText, MoreHorizontal, Download, Trash2, Eye, CloudUpload, X, Check, Plus, Upload, AlertCircle, ImageIcon, FileSpreadsheet, FileCode, FileArchive, Music, Video, File, ArrowUp, ArrowDown, ChevronsUpDown, History, Lock, Shield, Clock, Loader2, AlertTriangle, RefreshCw } from 'lucide-react';


import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import { useVaultData, type AdaptedFile } from '@/hooks';
import { useReindexFile } from '@/hooks/useVault';
import { useUIStore, useWorkspacesStore } from '@/stores';
import { useAuthStore, selectUser } from '@/stores/auth/authStore';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import { AIChatSidePeek } from './AIChatSidePeek';
import { VaultFileVersionsModal } from './VaultFileVersionsModal';
import { VaultFileAccessModal } from './VaultFileAccessModal';
import { vaultApi } from '@/lib/api';
import type { VaultIndexingStatus } from '@/lib/api/types';
import { NotFoundError } from '@/lib/api/errors';
import { notify } from '@/lib/notify';

/**
 * IndexingStatusChip — renders the per‑file ingestion state returned by the
 * backend. Hidden on the happy path (`indexed`) so the file list stays quiet.
 */
function IndexingStatusChip({
  status,
  errorMessage,
}: {
  status?: VaultIndexingStatus;
  errorMessage?: string | null;
}) {
  if (!status || status === 'indexed') return null;

  const base =
    'inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.07em] rounded border';

  switch (status) {
    case 'pending':
      return (
        <span
          className={`${base} border-border bg-muted text-muted-foreground`}
          title="Waiting to be indexed"
        >
          <Clock className="w-3 h-3" />
          Pending
        </span>
      );
    case 'processing':
      return (
        <span
          className={`${base} border-border bg-muted text-muted-foreground`}
          title="Indexing in progress"
        >
          <Loader2 className="w-3 h-3 animate-spin" />
          Processing
        </span>
      );
    case 'failed':
      return (
        <span
          className={`${base} border-red-200 bg-red-50 text-red-600 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-400`}
          title={errorMessage || 'Indexing failed'}
        >
          <AlertCircle className="w-3 h-3" />
          Failed
        </span>
      );
    case 'unsupported':
      return (
        <span
          className={`${base} border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-400`}
          title={errorMessage || 'File type is not supported'}
        >
          <AlertTriangle className="w-3 h-3" />
          Unsupported
        </span>
      );
    default:
      return null;
  }
}

// Maximum file size: 100 MB
const MAX_FILE_SIZE = 100 * 1024 * 1024;

interface FolderViewProps {
  folderId: string;
  folderName: string;
  onBack: () => void;
}

export function FolderView({ folderId, folderName, onBack }: FolderViewProps) {
  // Use hybrid hook for vault data - pass folderId to filter files
  const {
    sortedFiles,
    fileSort,
    toggleFileSort,
    clearFileSort,
    uploadFiles,
    deleteFile: deleteFileAction,
    deleteSelectedFiles,
    selectedFileIds,
    toggleFileSelection,
    selectAll,
    clearSelection,
    uploads,
    filesError,
    // v4 Tranche 4 (April 2026) — cursor-based infinite pagination
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useVaultData(folderId);

  // Use sorted files for display
  const vaultFiles = sortedFiles;

  const SortIcon = ({ column }: { column: string }) => {
    const levelIdx = fileSort.findIndex((s) => s.field === column);
    if (levelIdx === -1) return <ChevronsUpDown className="w-3 h-3 ml-0.5 opacity-0 group-hover/sort:opacity-50 transition-opacity" />;
    const level = fileSort[levelIdx];
    return (
      <>
        {fileSort.length > 1 && <span className="text-[10px] ml-0.5 opacity-70">{levelIdx + 1}</span>}
        {level.order === 'asc'
          ? <ArrowUp className="w-3 h-3 ml-0.5" />
          : <ArrowDown className="w-3 h-3 ml-0.5" />
        }
      </>
    );
  };

  const [deleteFileState, setDeleteFileState] = useState<{ isOpen: boolean; fileId: string | null; fileName: string }>({ isOpen: false, fileId: null, fileName: '' });
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [versionsModalFile, setVersionsModalFile] = useState<AdaptedFile | null>(null);
  const [accessModalFile, setAccessModalFile] = useState<AdaptedFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // v4 Tranche 4 (April 2026) — sentinel that triggers `fetchNextPage` when
  // it scrolls near the bottom of the file list. Uses IntersectionObserver
  // with a 300px rootMargin so loading begins before the user hits the edge.
  const infiniteScrollSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = infiniteScrollSentinelRef.current;
    if (!node) return;
    if (!hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '300px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Backend Phase 11+ — `PUT /vault/files/{id}/access` requires ADMIN. Tenant
  // admins / owners bypass workspace membership entirely; workspace admins /
  // owners are also permitted for files in their own workspace.
  const currentUser = useAuthStore(selectUser);
  const currentWorkspace = useWorkspacesStore((s) =>
    s.currentWorkspaceId ? s.workspaces.get(s.currentWorkspaceId) : null
  );
  const canManageAccess = useMemo(() => {
    const tenantRoles = currentUser?.roles ?? [];
    if (tenantRoles.includes('admin') || tenantRoles.includes('owner')) return true;
    const wsRole = currentWorkspace?.user_role;
    return wsRole === 'admin' || wsRole === 'owner';
  }, [currentUser, currentWorkspace]);
  // Reindex follows the same admin gate (both are admin-only mutations).
  const canReindex = canManageAccess;

  const reindexMutation = useReindexFile();
  const handleReindex = useCallback(async (fileId: string) => {
    try {
      await reindexMutation.mutateAsync(fileId);
      notify.success('Reindex scheduled');
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Failed to schedule reindex');
    }
  }, [reindexMutation]);

  // DocPanel preview
  const openDocPanel = useUIStore((state) => state.openDocPanel);

  const handlePreviewFile = useCallback((file: AdaptedFile) => {
    const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
    openDocPanel({
      artifact_id: file.id,
      type: ext,
      title: file.name,
      content: '',
      format: file.mimeType,
      source: 'vault',
      fileId: file.id,
      mimeType: file.mimeType,
    });
  }, [openDocPanel]);

  const handleDownloadFile = useCallback(async (file: AdaptedFile) => {
    try {
      const blob = await vaultApi.downloadFile(file.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: try the URL directly
      if (file.url) window.open(file.url, '_blank');
    }
  }, []);

  // Selection helpers
  const isAllSelected = vaultFiles.length > 0 && selectedFileIds.size === vaultFiles.length;
  const isSomeSelected = selectedFileIds.size > 0 && selectedFileIds.size < vaultFiles.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      clearSelection();
    } else {
      selectAll(vaultFiles.map((f) => f.id));
    }
  };

  const handleBulkDelete = async () => {
    try {
      await deleteSelectedFiles();
      setBulkDeleteOpen(false);
    } catch (error) {
      setDeleteError((error as Error).message || 'Failed to delete files');
      setBulkDeleteOpen(false);
      setTimeout(() => setDeleteError(null), 5000);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInSecs = Math.floor(diffInMs / 1000);
    const diffInMins = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInSecs < 60) return 'just now';
    if (diffInMins < 60) return diffInMins + 'm ago';
    if (diffInHours < 24) return diffInHours + 'h ago';
    if (diffInDays < 7) return diffInDays + 'd ago';
    return date.toLocaleDateString();
  };

  const getFileIcon = (fileName: string): { logo?: string; icon: React.ComponentType<{ className?: string }> } => {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';

    // Microsoft Office — local logos
    if (['doc', 'docx'].includes(ext)) return { logo: '/Logos/microsoft-word.svg', icon: FileText };
    if (['xls', 'xlsx'].includes(ext)) return { logo: '/Logos/microsoft-excel.svg', icon: FileSpreadsheet };
    if (['ppt', 'pptx'].includes(ext)) return { logo: '/Logos/microsoft-powerpoint.svg', icon: FileText };
    if (['one', 'onetoc2'].includes(ext)) return { logo: '/Logos/microsoft-onenote.svg', icon: FileText };

    // PDF — local logo
    if (ext === 'pdf') return { logo: '/Logos/adobe-acrobat.svg', icon: FileText };

    // Images
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp', 'ico'].includes(ext)) return { icon: ImageIcon };

    // Spreadsheets
    if (ext === 'csv') return { icon: FileSpreadsheet };

    // Code files
    if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'html', 'css', 'json', 'xml', 'yaml', 'yml', 'md'].includes(ext)) return { icon: FileCode };

    // Archives
    if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return { icon: FileArchive };

    // Audio
    if (['mp3', 'wav', 'ogg', 'flac', 'aac'].includes(ext)) return { icon: Music };

    // Video
    if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) return { icon: Video };

    // Plain text
    if (ext === 'txt') return { icon: FileText };

    return { icon: File };
  };

  const handleDeleteFile = (fileId: string, fileName: string) => {
    setDeleteFileState({ isOpen: true, fileId, fileName });
  };

  const handleConfirmDeleteFile = async () => {
    if (deleteFileState.fileId) {
      try {
        await deleteFileAction(deleteFileState.fileId);
        notify.success('Moved to trash. Permanently deleted after 30 days.');
        setDeleteFileState({ isOpen: false, fileId: null, fileName: '' });
      } catch (error) {
        setDeleteError((error as Error).message || 'Failed to delete file');
        setDeleteFileState({ isOpen: false, fileId: null, fileName: '' });
        setTimeout(() => setDeleteError(null), 5000);
      }
    }
  };

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    console.log('[VAULT] File input changed:', selected.length, 'files, folderId:', folderId);
    if (selected.length === 0) return;

    // Validate file sizes
    const oversized = selected.filter((f) => f.size > MAX_FILE_SIZE);
    if (oversized.length > 0) {
      const names = oversized.map((f) => f.name).join(', ');
      setUploadError(`Files exceed 100 MB limit: ${names}`);
      setTimeout(() => setUploadError(null), 6000);
      e.target.value = '';
      return;
    }

    uploadFiles(selected, folderId);
    // Reset input so the same file(s) can be re-selected
    e.target.value = '';
  }, [uploadFiles, folderId]);

  // Compute upload status for this folder
  const uploadEntries = useMemo(() => Array.from(uploads.values()), [uploads]);
  const folderUploadState = useMemo(() => {
    let active = 0;
    let completed = 0;
    let total = 0;
    let progressSum = 0;
    let error: string | undefined;
    for (const u of uploadEntries) {
      if (u.folder_id !== folderId) continue;
      total++;
      if (u.status === 'uploading' || u.status === 'pending' || u.status === 'processing') {
        active++;
        progressSum += u.progress;
      } else if (u.status === 'completed') {
        completed++;
        progressSum += 100;
      } else if (u.status === 'error') {
        error = u.error || 'Upload failed';
      }
    }
    const progress = total > 0 ? Math.round(progressSum / total) : 0;
    return { active, completed, total, progress, error };
  }, [uploadEntries, folderId]);

  return (
    <div className={`w-full ${showAIChatSidePeek ? 'mr-[400px]' : ''}`}>
      {/* Hidden file input — always available */}
      <input
        id="vault-file-upload"
        name="vault-file-upload"
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileInputChange}
      />

      {/* Folder header — back + name + upload */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm font-normal tracking-[-0.07em] transition-colors text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <span className="text-sm font-normal tracking-[-0.07em] text-foreground">{folderName}</span>
          <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">{vaultFiles.length} {vaultFiles.length === 1 ? 'file' : 'files'}</span>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90"
        >
          <CloudUpload className="h-3.5 w-3.5" />
          Upload
        </button>
      </div>

      {/* Error Banners */}
      {(deleteError || uploadError) && (
        <div className="mb-4">
          <div className="flex items-center gap-2 px-3 py-2 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
            <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
            <span className="text-xs font-normal tracking-[-0.07em] text-red-600 dark:text-red-400 flex-1">{deleteError || uploadError}</span>
            <button onClick={() => { setDeleteError(null); setUploadError(null); }} className="p-0.5">
              <X className="w-3 h-3 text-red-500" />
            </button>
          </div>
        </div>
      )}

      {/* Upload Progress Indicator */}
      {(folderUploadState.active > 0 || folderUploadState.error) && (
        <div className="mb-4">
          <div className="flex items-center gap-2 px-3 py-2 bg-muted">
            {folderUploadState.error ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                <span className="text-xs font-normal tracking-[-0.07em] text-red-500">{folderUploadState.error}</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5 animate-pulse text-muted-foreground flex-shrink-0" />
                <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                  Uploading {folderUploadState.active} {folderUploadState.active === 1 ? 'file' : 'files'}…
                </span>
                <div className="flex-1 h-[2px] bg-border overflow-hidden rounded-full">
                  <div
                    className="h-full bg-foreground/50 transition-[width] duration-300 ease-out"
                    style={{ width: `${folderUploadState.progress}%` }}
                  />
                </div>
                <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground tabular-nums">
                  {folderUploadState.progress}%
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Bulk Actions Bar */}
      {selectedFileIds.size > 0 && (
        <div className="flex items-center gap-4 px-3 py-1.5 mb-2">

            <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
              {selectedFileIds.size} selected
            </span>
            <button
              onClick={() => {
                selectedFileIds.forEach(fileId => {
                  const file = vaultFiles.find((f) => f.id === fileId);
                  if (file) handleDownloadFile(file);
                });
              }}
              className="text-xs font-normal tracking-[-0.07em] transition-colors text-muted-foreground hover:text-foreground"
            >
              Download
            </button>
            <button
              onClick={() => setBulkDeleteOpen(true)}
              className="text-xs font-normal tracking-[-0.07em] text-red-500 hover:text-red-600 transition-colors"
            >
              Delete
            </button>
            <button
              onClick={clearSelection}
              className="text-xs font-normal tracking-[-0.07em] transition-colors text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          </div>
        )}

      {/* v4 Tranche 4 (April 2026) — the current folder was deleted while the
          user was inside it. Backend now returns 404 for unknown folder_id
          rather than silently returning an empty list. Show a clear banner
          with a "Back to Vault" affordance. */}
      {filesError instanceof NotFoundError ? (
        <div className="text-center py-20 border bg-muted/50 border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <AlertTriangle className="w-8 h-8 text-amber-500" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.07em] mb-2 text-foreground">
            Folder not found
          </h3>
          <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
            This folder was deleted or moved. Return to the vault to continue.
          </p>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90"
          >
            <ArrowLeft className="w-3 h-3" />
            Back to Vault
          </button>
        </div>
      ) : vaultFiles.length > 0 ? (
        <div>
          {/* Header Row */}
          <div className="flex items-center gap-3 px-3 py-2 border-b border-border">
            {/* Select All Checkbox */}
            <button
              onClick={toggleSelectAll}
              className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center flex-shrink-0 transition-colors ${
                isAllSelected
                  ? 'bg-gray-900 dark:bg-white border-gray-900 dark:border-white'
                  : isSomeSelected
                    ? 'bg-gray-400 dark:bg-gray-600 border-gray-400 dark:border-gray-600'
                    : 'border-gray-300 dark:border-[#3a3a3a] hover:border-gray-400 dark:hover:border-gray-500'
              }`}
            >
              {(isAllSelected || isSomeSelected) && (
                <Check className="w-2.5 h-2.5 text-white dark:text-black" strokeWidth={3} />
              )}
            </button>
            <div className="w-8 flex-shrink-0" /> {/* Spacer for icon */}
            <div className="flex-1 min-w-0">
              <button
                onClick={(e) => toggleFileSort('name', e.shiftKey)}
                className={`group/sort flex items-center text-xs font-normal tracking-[-0.07em] transition-colors ${
                  fileSort.some((s) => s.field === 'name') ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Name
                <SortIcon column="name" />
              </button>
            </div>
            <div className="flex items-center gap-6 flex-shrink-0">
              <button
                onClick={(e) => toggleFileSort('type', e.shiftKey)}
                className={`group/sort flex items-center justify-end w-16 text-xs font-normal tracking-[-0.07em] transition-colors ${
                  fileSort.some((s) => s.field === 'type') ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Type
                <SortIcon column="type" />
              </button>
              <button
                onClick={(e) => toggleFileSort('size', e.shiftKey)}
                className={`group/sort flex items-center justify-end w-20 text-xs font-normal tracking-[-0.07em] transition-colors ${
                  fileSort.some((s) => s.field === 'size') ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Size
                <SortIcon column="size" />
              </button>
              <button
                onClick={(e) => toggleFileSort('date', e.shiftKey)}
                className={`group/sort flex items-center justify-end w-20 text-xs font-normal tracking-[-0.07em] transition-colors ${
                  fileSort.some((s) => s.field === 'date') ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Modified
                <SortIcon column="date" />
              </button>
              {fileSort.length > 1 && (
                <button
                  onClick={clearFileSort}
                  className="p-0.5 text-muted-foreground hover:text-foreground transition-colors"
                  title="Clear multi-sort"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <div className="w-8 flex-shrink-0" /> {/* Spacer for actions */}
          </div>

          {/* File Rows */}
          <div className="divide-y divide-gray-100 dark:divide-[#2a2a2a]">
            {vaultFiles.map((file: AdaptedFile) => {
              const fileExtension = file.name.split('.').pop()?.toUpperCase() || 'FILE';
              const isSelected = selectedFileIds.has(file.id);
              const fileIcon = getFileIcon(file.name);
              const IconComponent = fileIcon.icon;
              return (
                <div
                  key={file.id}
                  onClick={() => handlePreviewFile(file)}
                  className={`group flex items-center gap-3 px-3 py-3 transition-colors cursor-pointer hover:bg-accent ${isSelected ? 'bg-accent' : ''}`}
                >
                  {/* Checkbox */}
                  <button
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation();
                      toggleFileSelection(file.id);
                    }}
                    className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center flex-shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-gray-900 dark:bg-white border-gray-900 dark:border-white'
                        : 'border-gray-300 dark:border-[#3a3a3a] hover:border-gray-400 dark:hover:border-gray-500 opacity-0 group-hover:opacity-100'
                    }${selectedFileIds.size > 0 ? ' !opacity-100' : ''}`}
                  >
                    {isSelected && (
                      <Check className="w-2.5 h-2.5 text-white dark:text-black" strokeWidth={3} />
                    )}
                  </button>

                  {/* File Icon */}
                  <div className="w-8 h-8 flex items-center justify-center flex-shrink-0 rounded bg-muted">
                    {fileIcon.logo ? (
                      <img src={fileIcon.logo} alt="file icon" className="w-4 h-4" />
                    ) : (
                      <IconComponent className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>

                  {/* File Name */}
                  <div className="flex-1 min-w-0 flex items-center gap-1.5">
                    {file.accessLevel === 'confidential' && (
                      <Lock
                        className="w-3 h-3 text-amber-600 dark:text-amber-400 flex-shrink-0"
                        aria-label="Confidential"
                      />
                    )}
                    {file.accessLevel === 'restricted' && (
                      <Shield
                        className="w-3 h-3 text-muted-foreground flex-shrink-0"
                        aria-label="Restricted"
                      />
                    )}
                    <span className="text-sm font-normal tracking-[-0.07em] truncate block text-foreground">
                      {file.name}
                    </span>
                    <IndexingStatusChip
                      status={file.indexingStatus}
                      errorMessage={file.indexingError}
                    />
                  </div>

                  {/* File Meta */}
                  <div className="flex items-center gap-6 flex-shrink-0">
                    <span className="text-xs font-normal tracking-[-0.07em] w-16 text-right text-muted-foreground">
                      {fileExtension}
                    </span>
                    <span className="text-xs font-normal tracking-[-0.07em] w-20 text-right text-muted-foreground">
                      {formatFileSize(file.size)}
                    </span>
                    <span className="text-xs font-normal tracking-[-0.07em] w-20 text-right text-muted-foreground">
                      {formatDate(file.createdAt)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 w-8" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1.5 rounded transition-colors hover:bg-accent">
                          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="font-normal tracking-[-0.07em]">
                        <DropdownMenuItem onClick={() => handlePreviewFile(file)} className="font-normal tracking-[-0.07em]">
                          <Eye className="h-3.5 w-3.5 mr-2" />Preview
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownloadFile(file)} className="font-normal tracking-[-0.07em]">
                          <Download className="h-3.5 w-3.5 mr-2" />Download
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setVersionsModalFile(file)} className="font-normal tracking-[-0.07em]">
                          <History className="h-3.5 w-3.5 mr-2" />Versions
                        </DropdownMenuItem>
                        {canManageAccess && (
                          <DropdownMenuItem onClick={() => setAccessModalFile(file)} className="font-normal tracking-[-0.07em]">
                            <Shield className="h-3.5 w-3.5 mr-2" />Share / Access
                          </DropdownMenuItem>
                        )}
                        {canReindex && (file.indexingStatus === 'failed' || file.indexingStatus === 'unsupported') && (
                          <DropdownMenuItem
                            onClick={() => handleReindex(file.id)}
                            className="font-normal tracking-[-0.07em]"
                            disabled={reindexMutation.isPending}
                          >
                            <RefreshCw className="h-3.5 w-3.5 mr-2" />Retry indexing
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDeleteFile(file.id, file.name)} className="text-red-600 font-normal tracking-[-0.07em]">
                          <Trash2 className="h-3.5 w-3.5 mr-2" />Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}
          </div>

          {/* v4 Tranche 4 — infinite-scroll sentinel. IntersectionObserver
              fires fetchNextPage() when this element scrolls within 300px of
              the viewport. "Loading more…" only appears during an in-flight
              fetch; the idle state renders an invisible probe div. */}
          {hasNextPage && (
            <div
              ref={infiniteScrollSentinelRef}
              className="flex items-center justify-center py-4 text-xs font-normal tracking-[-0.07em] text-muted-foreground"
            >
              {isFetchingNextPage && (
                <>
                  <Upload className="w-3 h-3 mr-2 animate-pulse" />
                  Loading more files…
                </>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-20 border bg-muted/50 border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <FileText className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.07em] mb-2 text-foreground">
            No Files Yet
          </h3>
          <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
            Upload files to this folder to get started.
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90"
          >
            <Plus className="w-3 h-3" />
            Upload Files
          </button>
        </div>
      )}


      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={deleteFileState.isOpen}
        onClose={() => setDeleteFileState({ isOpen: false, fileId: null, fileName: '' })}
        onConfirm={handleConfirmDeleteFile}
        title="Delete File"
        description="This action cannot be undone."
        itemName={deleteFileState.fileName}
        confirmLabel="Delete"
      />

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={handleBulkDelete}
        title="Delete Selected Files"
        description={`You are about to delete ${selectedFileIds.size} file${selectedFileIds.size !== 1 ? 's' : ''}. This action cannot be undone.`}
        itemName={`${selectedFileIds.size} file${selectedFileIds.size !== 1 ? 's' : ''}`}
        confirmLabel="Delete All"
      />

      {/* File Versions Modal */}
      {versionsModalFile && (
        <VaultFileVersionsModal
          fileId={versionsModalFile.id}
          filename={versionsModalFile.name}
          open={!!versionsModalFile}
          onOpenChange={(next) => { if (!next) setVersionsModalFile(null); }}
        />
      )}

      {/* File Access Control Modal */}
      {accessModalFile && (
        <VaultFileAccessModal
          fileId={accessModalFile.id}
          filename={accessModalFile.name}
          currentAccessLevel={accessModalFile.accessLevel}
          currentAllowedUsers={accessModalFile.allowedUsers}
          open={!!accessModalFile}
          onOpenChange={(next) => { if (!next) setAccessModalFile(null); }}
        />
      )}

      {/* AI Chat Side Peek — auto-opens in Review tab, manual in Files tab */}
      <AIChatSidePeek
        isOpen={showAIChatSidePeek}
        onClose={() => setShowAIChatSidePeek(false)}
      />
    </div>
  );
}
