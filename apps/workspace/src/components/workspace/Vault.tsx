import { motion, AnimatePresence } from 'framer-motion';
import { FolderLock, MoreHorizontal, Trash2, Pencil, Upload, Plus } from 'lucide-react';
import { useState, useEffect, useRef, useMemo } from 'react';
import { CreateFolderModal } from './CreateFolderModal';
import { FolderView } from './FolderView';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import { 
  useUIStore,
  useVaultStore
} from '@/stores';
import type { VaultFolder } from '@/stores/vault/types';

// Adapter interface for component compatibility
interface AdaptedVaultFolder extends VaultFolder {
  id: string;
  itemCount: number;
  createdAt: string;
}

// Adapter function
const adaptFolder = (folder: VaultFolder): AdaptedVaultFolder => ({
  ...folder,
  id: folder.folder_id,
  itemCount: folder.item_count ?? 0,
  createdAt: folder.created_at,
});

/**
 * Vault Component
 * 
 * Vault is a standalone secure section for stored knowledge and resources.
 * It provides folder-based organization with drag-and-drop file uploads.
 */
export function Vault() {
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<AdaptedVaultFolder | null>(null);
  const [dragOverFolder, setDragOverFolder] = useState<string | null>(null);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  
  // Upload progress state
  const [uploadProgress, setUploadProgress] = useState<{
    isUploading: boolean;
    fileName: string;
    progress: number;
    total: number;
    current: number;
  }>({ isUploading: false, fileName: '', progress: 0, total: 0, current: 0 });
  
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const clearBreadcrumbTrail = useUIStore((state) => state.triggerBreadcrumbReset);
  const breadcrumbResetTrigger = useUIStore((state) => state.navigation.breadcrumbResetTrigger);
  
  // Use vault store for data and actions
  const rawFolders = useVaultStore((state) => state.rootFolders);
  const vaultFolders = useMemo(() => rawFolders.map(adaptFolder), [rawFolders]);
  const fetchFolders = useVaultStore((state) => state.fetchFolders);
  const createFolder = useVaultStore((state) => state.createFolder);
  const deleteFolder = useVaultStore((state) => state.deleteFolder);
  const renameFolder = useVaultStore((state) => state.renameFolder);
  const uploadFiles = useVaultStore((state) => state.uploadFiles);
  
  // Folder menu state
  const [folderMenuId, setFolderMenuId] = useState<string | null>(null);
  const [renamingFolderId, setRenamingFolderId] = useState<string | null>(null);
  const [renameFolderValue, setRenameFolderValue] = useState('');
  const folderMenuRef = useRef<HTMLDivElement>(null);
  
  // Delete modal state
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    id: string | null;
    name: string;
  }>({ isOpen: false, id: null, name: '' });

  // Initialize vault data on mount
  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  // Clear breadcrumbs on unmount
  useEffect(() => {
    return () => {
      clearBreadcrumbTrail();
    };
  }, [clearBreadcrumbTrail]);

  // Listen for breadcrumb reset from header navigation
  useEffect(() => {
    if (breadcrumbResetTrigger > 0) {
      setSelectedFolder(null);
    }
  }, [breadcrumbResetTrigger]);

  // Handle folder selection with breadcrumb update
  const handleSelectFolder = (folder: AdaptedVaultFolder) => {
    setSelectedFolder(folder);
    setBreadcrumbTrail([{ label: folder.name }]);
  };

  // Handle going back to vault list
  const handleBackToVault = () => {
    setSelectedFolder(null);
    clearBreadcrumbTrail();
  };

  // Filtered vault folders
  const filteredVaultFolders = useMemo(() => {
    return vaultFolders.filter((folder: AdaptedVaultFolder) => {
      const matchesSearch = searchQuery === '' || 
        folder.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [vaultFolders, searchQuery]);

  const handleCreateFolder = async (folderData: { name: string; files: File[] }) => {
    try {
      const newFolder = await createFolder(folderData.name);
      // If there are files, upload them to the new folder
      if (folderData.files.length > 0 && newFolder) {
        await uploadFiles(folderData.files, newFolder.folder_id);
      }
    } catch (error) {
      console.error('Failed to create folder:', error);
    }
  };

  // Handle folder menu actions
  const handleFolderMenuClick = (e: React.MouseEvent, folderId: string) => {
    e.stopPropagation();
    setFolderMenuId(folderMenuId === folderId ? null : folderId);
  };

  const handleDeleteFolder = (e: React.MouseEvent, folderId: string, folderName: string) => {
    e.stopPropagation();
    setDeleteModalState({ isOpen: true, id: folderId, name: folderName });
    setFolderMenuId(null);
  };

  const handleStartRename = (e: React.MouseEvent, folder: AdaptedVaultFolder) => {
    e.stopPropagation();
    setRenamingFolderId(folder.id);
    setRenameFolderValue(folder.name);
    setFolderMenuId(null);
  };

  const handleRenameFolder = async (folderId: string) => {
    if (renameFolderValue.trim()) {
      await renameFolder(folderId, renameFolderValue.trim());
    }
    setRenamingFolderId(null);
    setRenameFolderValue('');
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent, folderId: string) => {
    if (e.key === 'Enter') {
      handleRenameFolder(folderId);
    } else if (e.key === 'Escape') {
      setRenamingFolderId(null);
      setRenameFolderValue('');
    }
  };

  // Close folder menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (folderMenuRef.current && !folderMenuRef.current.contains(e.target as Node)) {
        setFolderMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle confirm delete
  const handleConfirmDelete = async () => {
    if (!deleteModalState.id) return;
    await deleteFolder(deleteModalState.id);
    setDeleteModalState({ isOpen: false, id: null, name: '' });
  };

  // Handle drag over folder (when dragging files from computer)
  const handleFolderDragOver = (e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    setDragOverFolder(folderId);
  };

  // Handle drag leave folder
  const handleFolderDragLeave = () => {
    setDragOverFolder(null);
  };

  // Handle drop on folder (files from computer)
  const handleDropOnFolder = async (e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const items = Array.from(e.dataTransfer.items);
    const allFiles: File[] = [];
    
    // Function to recursively read directory entries
    const readDirectory = async (entry: FileSystemDirectoryEntry): Promise<File[]> => {
      const files: File[] = [];
      const reader = entry.createReader();
      
      return new Promise((resolve) => {
        const readEntries = () => {
          reader.readEntries(async (entries) => {
            if (entries.length === 0) {
              resolve(files);
              return;
            }
            
            for (const entry of entries) {
              if (entry.isFile) {
                const file = await new Promise<File>((resolve) => {
                  (entry as FileSystemFileEntry).file(resolve);
                });
                files.push(file);
              } else if (entry.isDirectory) {
                const dirFiles = await readDirectory(entry as FileSystemDirectoryEntry);
                files.push(...dirFiles);
              }
            }
            
            readEntries(); // Continue reading if there are more entries
          });
        };
        
        readEntries();
      });
    };
    
    // Process all dropped items
    for (const item of items) {
      const entry = item.webkitGetAsEntry();
      
      if (entry) {
        if (entry.isFile) {
          const file = item.getAsFile();
          if (file) allFiles.push(file);
        } else if (entry.isDirectory) {
          console.log(`📁 Processing folder: ${entry.name}`);
          const dirFiles = await readDirectory(entry as FileSystemDirectoryEntry);
          allFiles.push(...dirFiles);
        }
      }
    }
    
    console.log(`📥 Dropped ${allFiles.length} file(s) into folder ${folderId}`, allFiles);
    
    if (allFiles.length > 0) {
      // Show upload progress
      setUploadProgress({
        isUploading: true,
        fileName: allFiles.length === 1 ? allFiles[0].name : `${allFiles.length} files`,
        progress: 0,
        total: allFiles.length,
        current: 0
      });
      
      // Simulate progress for each file (in production, this would be real upload progress)
      for (let i = 0; i < allFiles.length; i++) {
        setUploadProgress(prev => ({
          ...prev,
          current: i + 1,
          progress: ((i + 1) / allFiles.length) * 100,
          fileName: allFiles[i].name
        }));
        // Small delay to show progress
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      // Use store action to upload files
      await uploadFiles(allFiles, folderId);
      console.log(`✅ Added ${allFiles.length} file(s) to folder ${folderId}`);
      
      // Hide progress after a short delay
      setTimeout(() => {
        setUploadProgress({ isUploading: false, fileName: '', progress: 0, total: 0, current: 0 });
      }, 1000);
    }
    
    setDragOverFolder(null);
  };

  // If a folder is selected, show the FolderView
  if (selectedFolder) {
    return (
      <div className="h-full overflow-y-auto overscroll-none transition-colors duration-200 bg-background">
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
          <FolderView
            folderId={selectedFolder.id}
            folderName={selectedFolder.name}
            onBack={handleBackToVault}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto overscroll-none transition-all duration-300 bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-6">

        {/* Description */}
        <p className="text-sm font-normal tracking-tighter mb-6 text-muted-foreground">
          Encrypted document repository for sensitive files, contracts, and compliance materials
        </p>

        {/* Vault Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Search Bar and Create Button */}
          <div className="flex items-center justify-between mb-6">
            <div className="relative w-full md:w-[calc(33.333%-2px)]">
              <input
                type="text"
                placeholder="Find in vault..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tighter focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder:text-muted-foreground"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="M21 21l-4.35-4.35"/>
                </svg>
              </div>
            </div>
            <button
              onClick={() => setShowCreateFolderModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-tighter transition-colors bg-foreground text-background hover:bg-foreground/90"
            >
              <FolderLock className="w-3.5 h-3.5" />
              Create Folder
            </button>
          </div>

          {/* Vault Grid */}
          <div className="max-w-7xl">
            {/* User Created Folders */}
            {filteredVaultFolders.length > 0 ? (
              <div className="grid md:grid-cols-3 gap-1">
                {filteredVaultFolders.map((folder) => (
                <motion.div
                  key={folder.id}
                  onClick={() => renamingFolderId !== folder.id && handleSelectFolder(folder)}
                  onDragOver={(e) => handleFolderDragOver(e, folder.id)}
                  onDragLeave={handleFolderDragLeave}
                  onDrop={(e) => handleDropOnFolder(e, folder.id)}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={`relative p-4 border h-48 flex flex-col transition-all duration-300 hover:shadow-lg cursor-pointer group ${
                    dragOverFolder === folder.id 
                      ? 'ring-2 ring-gray-400 bg-accent border-gray-400' 
                      : 'bg-card border-border hover:border-muted-foreground/30'
                  }`}
                >
                  {/* Top row - item count and menu */}
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-normal tracking-tighter text-muted-foreground">
                      {folder.itemCount} items
                    </span>
                    {/* 3-dot Menu */}
                    <div className="relative" ref={folderMenuId === folder.id ? folderMenuRef : null}>
                      <button
                        onClick={(e) => handleFolderMenuClick(e, folder.id)}
                        className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent ${folderMenuId === folder.id ? 'opacity-100' : ''}`}
                      >
                        <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                      </button>
                      {/* Dropdown Menu */}
                      {folderMenuId === folder.id && (
                        <div className="absolute right-0 top-full mt-1 w-32 py-1 rounded-lg shadow-lg border z-50 overflow-hidden bg-popover border-border">
                          <button
                            onClick={(e) => handleStartRename(e, folder)}
                            className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-tighter flex items-center gap-2.5 rounded-lg transition-all hover:bg-accent text-foreground"
                          >
                            <Pencil className="w-3 h-3" />
                            Rename
                          </button>
                          <button
                            onClick={(e) => handleDeleteFolder(e, folder.id, folder.name)}
                            className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-tighter flex items-center gap-2.5 rounded-lg transition-all text-red-500 hover:bg-accent"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Centered Icon */}
                  <div className="flex-1 flex items-center justify-center">
                    <FolderLock className={`w-10 h-10 ${dragOverFolder === folder.id ? 'text-muted-foreground' : 'text-muted-foreground/50'}`} />
                  </div>

                  {/* Folder name and drag hint */}
                  <div>
                    {renamingFolderId === folder.id ? (
                      <input
                        type="text"
                        value={renameFolderValue}
                        onChange={(e) => setRenameFolderValue(e.target.value)}
                        onKeyDown={(e) => handleRenameKeyDown(e, folder.id)}
                        onBlur={() => handleRenameFolder(folder.id)}
                        onClick={(e) => e.stopPropagation()}
                        autoFocus
                        className="text-sm font-normal tracking-tighter mb-1 text-left w-full px-1 py-0.5 rounded border-0 focus:outline-none focus:ring-1 bg-muted text-foreground focus:ring-ring"
                      />
                    ) : (
                      <h3 className="text-sm font-normal tracking-tighter mb-1 text-left text-foreground">
                        {folder.name}
                      </h3>
                    )}
                    {dragOverFolder === folder.id && (
                      <p className="text-xs text-sky-600 font-medium tracking-tighter mt-2">
                        Drop files here to add to folder
                      </p>
                    )}
                  </div>

                  <div className="mt-auto pt-3 border-t border-border">
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      Created {new Date(folder.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 border bg-card border-border">
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                  <FolderLock className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-normal tracking-tighter mb-2 text-foreground">
                  No Folders Yet
                </h3>
                <p className="text-sm font-normal tracking-tighter max-w-md mx-auto mb-6 text-muted-foreground">
                  Create folders to organize your secure documents and files.
                </p>
                <button
                  onClick={() => setShowCreateFolderModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors bg-foreground text-background hover:bg-foreground/90"
                >
                  <Plus className="w-3 h-3" />
                  Create Folder
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Create Folder Modal */}
      <CreateFolderModal
        isOpen={showCreateFolderModal}
        onClose={() => setShowCreateFolderModal(false)}
        onCreateFolder={handleCreateFolder}
      />

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState({ isOpen: false, id: null, name: '' })}
        onConfirm={handleConfirmDelete}
        title="Delete Folder"
        description="This action cannot be undone."
        itemName={deleteModalState.name}
        confirmLabel="Delete"
      />

      {/* Subtle Upload Progress Indicator */}
      <AnimatePresence>
        {uploadProgress.isUploading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg bg-popover border border-border"
          >
            <div className="flex items-center gap-3">
              <Upload className="w-4 h-4 animate-pulse text-muted-foreground" />
              <div className="min-w-[120px]">
                <p className="text-xs font-normal tracking-tighter truncate max-w-[150px] text-foreground">
                  {uploadProgress.total > 1 
                    ? `${uploadProgress.current} of ${uploadProgress.total} files` 
                    : uploadProgress.fileName}
                </p>
                <div className="mt-1.5 h-1 rounded-full overflow-hidden bg-muted">
                  <motion.div
                    className="h-full bg-foreground"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress.progress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
