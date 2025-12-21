import { useState, useRef } from 'react';
import { ArrowLeft, FileText, MoreHorizontal, Download, Trash2, Eye, Upload, Paperclip, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useRecordsStore, VaultFile } from '@/store/records';
import { useThemeStore } from '@/store/theme';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';

interface FolderViewProps {
  folderId: string;
  folderName: string;
  onBack: () => void;
}

export function FolderView({ folderId, folderName, onBack }: FolderViewProps) {
  const { vaultFolders, addFilesToFolder, removeFileFromFolder } = useRecordsStore();
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  
  const folder = vaultFolders.find(f => f.id === folderId);
  const vaultFiles = folder?.files || [];
  
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [deleteFileState, setDeleteFileState] = useState<{ isOpen: boolean; fileId: string | null; fileName: string }>({ isOpen: false, fileId: null, fileName: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    const diffInMins = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInMins < 60) return diffInMins + 'm ago';
    if (diffInHours < 24) return diffInHours + 'h ago';
    if (diffInDays < 7) return diffInDays + 'd ago';
    return date.toLocaleDateString();
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    const iconMap: Record<string, string> = {
      'doc': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_word.svg',
      'docx': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_word.svg',
      'xls': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_excel.svg',
      'xlsx': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_excel.svg',
      'pdf': 'https://upload.wikimedia.org/wikipedia/commons/8/87/PDF_file_icon.svg',
      'jpg': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_image.svg',
      'jpeg': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_image.svg',
      'png': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_image.svg',
      'txt': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_text.svg',
      'json': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_json.svg',
      'csv': 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_excel.svg',
    };
    
    return iconMap[extension || ''] || 'https://cdn.jsdelivr.net/gh/vscode-icons/vscode-icons@master/icons/file_type_default.svg';
  };

  const handleDeleteFile = (fileId: string, fileName: string) => {
    setDeleteFileState({ isOpen: true, fileId, fileName });
  };

  const handleConfirmDeleteFile = async () => {
    if (deleteFileState.fileId) {
      await removeFileFromFolder(folderId, deleteFileState.fileId);
    }
    setDeleteFileState({ isOpen: false, fileId: null, fileName: '' });
  };

  const handleUploadFiles = async () => {
    if (selectedFiles.length > 0) {
      await addFilesToFolder(folderId, selectedFiles);
      setShowUploadModal(false);
      setSelectedFiles([]);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto" data-theme={isDark ? 'dark' : 'light'}>
      <div className="mb-6">
        <button
          onClick={onBack}
          className={'flex items-center gap-2 text-sm font-normal tracking-tighter mb-4 transition-colors ' + (isDark ? 'text-gray-400 hover:text-gray-100' : 'text-gray-600 hover:text-gray-900')}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Vault
        </button>
        
        <div className="flex items-start justify-between">
          <div>
            <h1 className={'text-2xl font-normal tracking-tighter mb-2 ' + (isDark ? 'text-gray-100' : 'text-gray-900')}>{folderName}</h1>
            <p className={'text-xs font-normal tracking-tighter mt-2 ' + (isDark ? 'text-gray-500' : 'text-gray-500')}>
              {vaultFiles.length} {vaultFiles.length === 1 ? 'file' : 'files'}
            </p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className={'flex items-center gap-1.5 px-3 py-1 text-xs font-normal tracking-tighter transition-colors ' + (isDark ? 'text-black bg-white hover:bg-gray-100' : 'text-white bg-gray-900 hover:bg-gray-800')}
          >
            <Upload className="h-4 w-4" />
            Upload Files
          </button>
        </div>
      </div>

      {vaultFiles.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={'border overflow-hidden ' + (isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-gray-200')}
        >
          <table className="w-full">
            <thead className={'border-b ' + (isDark ? 'bg-[#252525] border-[#3a3a3a]' : 'bg-gray-50 border-gray-200')}>
              <tr>
                <th className={'px-4 py-3 text-left text-xs font-normal tracking-tighter uppercase ' + (isDark ? 'text-gray-400' : 'text-gray-500')}>File Name</th>
                <th className={'px-4 py-3 text-left text-xs font-normal tracking-tighter uppercase ' + (isDark ? 'text-gray-400' : 'text-gray-500')}>Size</th>
                <th className={'px-4 py-3 text-left text-xs font-normal tracking-tighter uppercase ' + (isDark ? 'text-gray-400' : 'text-gray-500')}>Modified</th>
                <th className={'px-4 py-3 text-right text-xs font-normal tracking-tighter uppercase ' + (isDark ? 'text-gray-400' : 'text-gray-500')}>Actions</th>
              </tr>
            </thead>
            <tbody className={'divide-y ' + (isDark ? 'divide-[#2a2a2a]' : 'divide-gray-200')}>
              {vaultFiles.map((file: VaultFile) => (
                <tr key={file.id} className={'group ' + (isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-50')}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={'w-8 h-8 flex items-center justify-center flex-shrink-0 ' + (isDark ? 'bg-[#252525]' : 'bg-gray-50')}>
                        <img src={getFileIcon(file.name)} alt="file icon" className="w-5 h-5" />
                      </div>
                      <span className={'text-sm font-normal tracking-tighter truncate block ' + (isDark ? 'text-gray-100' : 'text-gray-900')}>
                        {file.name}
                      </span>
                    </div>
                  </td>
                  <td className={'px-4 py-3 text-sm font-normal tracking-tighter ' + (isDark ? 'text-gray-400' : 'text-gray-500')}>{formatFileSize(file.size)}</td>
                  <td className={'px-4 py-3 text-sm font-normal tracking-tighter ' + (isDark ? 'text-gray-400' : 'text-gray-500')}>{formatDate(file.uploadedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className={'p-1 rounded transition-colors ' + (isDark ? 'hover:bg-[#3a3a3a]' : 'hover:bg-gray-200')}>
                            <MoreHorizontal className="h-4 w-4 text-gray-400" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="font-normal tracking-tighter">
                          <DropdownMenuItem onClick={() => file.url ? window.open(file.url, '_blank') : alert('Preview not available')} className="font-normal tracking-tighter">
                            <Eye className="h-3.5 w-3.5 mr-2" />Preview
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => file.url ? window.open(file.url, '_blank') : alert('Download not available')} className="font-normal tracking-tighter">
                            <Download className="h-3.5 w-3.5 mr-2" />Download
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleDeleteFile(file.id, file.name)} className="text-red-600 font-normal tracking-tighter">
                            <Trash2 className="h-3.5 w-3.5 mr-2" />Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      ) : (
        <div className={'flex flex-col items-center justify-center py-24 border ' + (isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-gray-200')}>
          <FileText className={'w-12 h-12 mb-4 ' + (isDark ? 'text-gray-600' : 'text-gray-300')} />
          <p className={'text-sm font-normal tracking-tighter ' + (isDark ? 'text-gray-400' : 'text-gray-500')}>No files in this folder</p>
        </div>
      )}

      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowUploadModal(false)} className="absolute inset-0 bg-black/50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className={'relative z-10 shadow-xl border-0 w-full max-w-2xl h-fit max-h-[85vh] overflow-hidden flex flex-col ' + (isDark ? 'bg-[#1a1a1a]' : 'bg-white')}>
              <div className={'flex items-start gap-4 p-4 pb-3 border-b flex-shrink-0 ' + (isDark ? 'border-[#2a2a2a]' : 'border-gray-100')}>
                <div className="flex-1">
                  <h2 className={'text-lg font-normal tracking-tighter ' + (isDark ? 'text-gray-100' : 'text-gray-900')}>File Manager</h2>
                  <p className={'text-sm font-normal tracking-tighter ' + (isDark ? 'text-gray-400' : 'text-gray-500')}>Upload new files to {folderName}</p>
                </div>
              </div>
              <div className="space-y-4 overflow-y-auto flex-1 min-h-0 p-4">
                <div>
                  <h3 className={'text-sm font-normal tracking-tighter mb-2 ' + (isDark ? 'text-gray-100' : 'text-gray-900')}>Upload New Files</h3>
                  <div className={'border border-dashed p-4 text-center transition-all duration-200 cursor-pointer group ' + (isDark ? 'border-[#3a3a3a] hover:border-gray-500 hover:bg-[#252525]' : 'border-gray-200 hover:border-gray-400 hover:bg-gray-50')} onClick={() => fileInputRef.current?.click()}>
                    <div className="flex flex-col items-center space-y-2">
                      <div className={'p-2 rounded-full transition-colors ' + (isDark ? 'bg-[#252525] group-hover:bg-[#3a3a3a]' : 'bg-gray-100 group-hover:bg-gray-200')}>
                        <Paperclip className={'h-4 w-4 ' + (isDark ? 'text-gray-400' : 'text-gray-700')} />
                      </div>
                      <div>
                        <p className={'text-sm font-normal tracking-tighter ' + (isDark ? 'text-gray-100' : 'text-gray-900')}>Drop files or click to upload</p>
                        <p className={'text-xs font-normal tracking-tighter ' + (isDark ? 'text-gray-500' : 'text-gray-500')}>PDF, DOC, TXT, Images up to 10MB</p>
                      </div>
                    </div>
                  </div>
                  <input ref={fileInputRef} type="file" multiple className="hidden" accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif" onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))} />
                  {selectedFiles.length > 0 && (
                    <div className="mt-3 space-y-1">
                      {selectedFiles.map((file, index) => (
                        <div key={index} className={'flex items-center justify-between p-2 group ' + (isDark ? 'bg-[#252525]' : 'bg-gray-50')}>
                          <div className="flex items-center space-x-2">
                            <FileText className={'h-4 w-4 ' + (isDark ? 'text-gray-400' : 'text-gray-600')} />
                            <div>
                              <p className={'text-sm font-normal tracking-tighter ' + (isDark ? 'text-gray-100' : 'text-gray-900')}>{file.name}</p>
                              <p className={'text-xs font-normal tracking-tighter ' + (isDark ? 'text-gray-500' : 'text-gray-500')}>{formatFileSize(file.size)}</p>
                            </div>
                          </div>
                          <button onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== index))} className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className={'flex justify-end space-x-2 p-4 pt-3 border-t flex-shrink-0 ' + (isDark ? 'border-[#2a2a2a]' : 'border-gray-100')}>
                <button onClick={() => setShowUploadModal(false)} className={'px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border ' + (isDark ? 'text-gray-300 bg-[#252525] border-[#3a3a3a] hover:bg-[#3a3a3a]' : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50')}>Cancel</button>
                <button onClick={handleUploadFiles} disabled={selectedFiles.length === 0} className={'px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors disabled:opacity-50 disabled:cursor-not-allowed ' + (isDark ? 'text-black bg-white hover:bg-gray-100' : 'text-white bg-gray-900 hover:bg-gray-800')}>Attach {selectedFiles.length > 0 ? selectedFiles.length + ' file' + (selectedFiles.length > 1 ? 's' : '') : 'Files'}</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
    </div>
  );
}
