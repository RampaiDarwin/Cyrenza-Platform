import { motion } from 'framer-motion';
import { FolderLock, MoreHorizontal, Trash2, Pencil } from 'lucide-react';
import { useState, useEffect, useRef, useMemo } from 'react';
import { CreateFolderModal } from './CreateFolderModal';
import { FolderView } from './FolderView';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { 
  useThemeStore,
  useRecordsStore, 
  type VaultFolder
} from '@/stores';

/**
 * Vault Component
 * 
 * Vault is a standalone secure section for stored knowledge and resources.
 * It provides folder-based organization with drag-and-drop file uploads.
 */
export function Vault() {
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<VaultFolder | null>(null);
  const [dragOverFolder, setDragOverFolder] = useState<string | null>(null);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  
  // Use records store for data and actions
  const {
    vaultFolders,
    initializeRecords,
    createFolder,
    deleteFolder,
    updateFolder,
    addFilesToFolder
  } = useRecordsStore();
  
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

  // Initialize records data on mount
  useEffect(() => {
    initializeRecords();
  }, [initializeRecords]);

  // Filtered vault folders
  const filteredVaultFolders = useMemo(() => {
    return vaultFolders.filter(folder => {
      const matchesSearch = searchQuery === '' || 
        folder.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [vaultFolders, searchQuery]);

  const handleCreateFolder = async (folderData: { name: string; files: File[] }) => {
    try {
      await createFolder(folderData.name, folderData.files);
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

  const handleStartRename = (e: React.MouseEvent, folder: VaultFolder) => {
    e.stopPropagation();
    setRenamingFolderId(folder.id);
    setRenameFolderValue(folder.name);
    setFolderMenuId(null);
  };

  const handleRenameFolder = async (folderId: string) => {
    if (renameFolderValue.trim()) {
      await updateFolder(folderId, { name: renameFolderValue.trim() });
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
      // Use store action to add files
      await addFilesToFolder(folderId, allFiles);
      console.log(`✅ Added ${allFiles.length} file(s) to folder ${folderId}`);
    }
    
    setDragOverFolder(null);
  };

  // If a folder is selected, show the FolderView
  if (selectedFolder) {
    return (
      <div className={`h-full overflow-y-auto overscroll-none transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
          <FolderView
            folderId={selectedFolder.id}
            folderName={selectedFolder.name}
            onBack={() => setSelectedFolder(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto overscroll-none transition-all duration-300 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        
        {/* Header with Title */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className={`text-2xl font-normal tracking-tighter mb-1 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Vault
              </h1>
              <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                Secure stored knowledge + resources
              </p>
            </div>
          </div>
        </div>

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
                className={`w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tighter focus:outline-none focus:ring-0 transition-all ${
                  isDark 
                    ? 'bg-[#252525] text-gray-100 placeholder-gray-500' 
                    : 'bg-gray-50 text-gray-900 placeholder-gray-400'
                }`}
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                <svg className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="M21 21l-4.35-4.35"/>
                </svg>
              </div>
            </div>
            <button
              onClick={() => setShowCreateFolderModal(true)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-tighter transition-colors ${
                isDark 
                  ? 'bg-white text-black hover:bg-gray-100' 
                  : 'bg-gray-900 text-white hover:bg-gray-800'
              }`}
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
                  onClick={() => renamingFolderId !== folder.id && setSelectedFolder(folder)}
                  onDragOver={(e) => handleFolderDragOver(e, folder.id)}
                  onDragLeave={handleFolderDragLeave}
                  onDrop={(e) => handleDropOnFolder(e, folder.id)}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={`relative p-4 border h-48 flex flex-col transition-all duration-300 hover:shadow-lg cursor-pointer group ${
                    dragOverFolder === folder.id 
                      ? isDark 
                        ? 'ring-2 ring-gray-400 bg-[#252525] border-gray-400' 
                        : 'ring-2 ring-gray-400 bg-gray-100 border-gray-400'
                      : isDark 
                        ? 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#3a3a3a]' 
                        : 'bg-[#F5F5F5] border-[#F5F5F5] hover:border-gray-300'
                  }`}
                >
                  {/* Top row - item count and menu */}
                  <div className="flex items-start justify-between">
                    <span className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      {folder.itemCount} items
                    </span>
                    {/* 3-dot Menu */}
                    <div className="relative" ref={folderMenuId === folder.id ? folderMenuRef : null}>
                      <button
                        onClick={(e) => handleFolderMenuClick(e, folder.id)}
                        className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity ${
                          isDark ? 'hover:bg-[#333333]' : 'hover:bg-gray-200'
                        } ${folderMenuId === folder.id ? 'opacity-100' : ''}`}
                      >
                        <MoreHorizontal className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                      </button>
                      {/* Dropdown Menu */}
                      {folderMenuId === folder.id && (
                        <div className={`absolute right-0 top-full mt-1 w-32 py-1 rounded shadow-lg border z-50 ${
                          isDark ? 'bg-[#1a1a1a] border-[#3a3a3a]' : 'bg-white border-gray-200'
                        }`}>
                          <button
                            onClick={(e) => handleStartRename(e, folder)}
                            className={`w-full px-3 py-1.5 text-left text-xs font-normal tracking-tighter flex items-center gap-2 ${
                              isDark ? 'hover:bg-[#252525] text-gray-300' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                          >
                            <Pencil className="w-3 h-3" />
                            Rename
                          </button>
                          <button
                            onClick={(e) => handleDeleteFolder(e, folder.id, folder.name)}
                            className={`w-full px-3 py-1.5 text-left text-xs font-normal tracking-tighter flex items-center gap-2 text-red-500 ${
                              isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-100'
                            }`}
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
                    <FolderLock className={`w-10 h-10 ${dragOverFolder === folder.id ? (isDark ? 'text-gray-300' : 'text-gray-500') : isDark ? 'text-gray-600' : 'text-gray-300'}`} />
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
                        className={`text-sm font-normal tracking-tighter mb-1 text-left w-full px-1 py-0.5 rounded border-0 focus:outline-none focus:ring-1 ${
                          isDark 
                            ? 'bg-[#252525] text-gray-100 focus:ring-gray-500' 
                            : 'bg-white text-black focus:ring-gray-300'
                        }`}
                      />
                    ) : (
                      <h3 className={`text-sm font-normal tracking-tighter mb-1 text-left ${isDark ? 'text-gray-100' : 'text-black'}`}>
                        {folder.name}
                      </h3>
                    )}
                    {dragOverFolder === folder.id && (
                      <p className="text-xs text-sky-600 font-medium tracking-tighter mt-2">
                        Drop files here to add to folder
                      </p>
                    )}
                  </div>

                  <div className={`mt-auto pt-3 border-t ${isDark ? 'border-[#3a3a3a]' : 'border-gray-300'}`}>
                    <p className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      Created {new Date(folder.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
                ))}
              </div>
            ) : (
              <div className={`text-center py-12 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                <FolderLock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm font-normal tracking-tighter">No folders yet</p>
                <p className="text-xs font-normal tracking-tighter mt-1">Create your first folder to get started</p>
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
    </div>
  );
}
