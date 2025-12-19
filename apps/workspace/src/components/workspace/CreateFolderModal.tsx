import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Paperclip, FileText } from 'lucide-react';
import { useThemeStore } from '@/store/theme';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateFolder: (folderData: {
    name: string;
    files: File[];
  }) => void;
}

export function CreateFolderModal({ isOpen, onClose, onCreateFolder }: CreateFolderModalProps) {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  
  const [folderName, setFolderName] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files);
      setFiles([...files, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (folderName.trim()) {
      onCreateFolder({
        name: folderName,
        files: files
      });
      // Reset form
      setFolderName('');
      setFiles([]);
      onClose();
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50"
          />

          {/* Modal - Compact & Squared */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative z-10 shadow-xl border-0 w-[500px] h-fit max-h-[600px] overflow-hidden flex flex-col ${isDark ? 'bg-[#1a1a1a]' : 'bg-white'}`}
          >
            {/* Compact Header */}
            <div className={`flex items-start gap-4 p-4 pb-3 border-b flex-shrink-0 ${isDark ? 'border-[#2a2a2a]' : 'border-gray-100'}`}>
              <div className="flex-1">
                <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Create Folder</h2>
                <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Add documents to your secure vault</p>
              </div>
              <button
                onClick={onClose}
                className={`p-1 rounded-md transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-100'}`}
              >
                <X className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
              {/* Folder Name */}
              <div>
                <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                  Folder Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="e.g., Financial Documents"
                  className={`w-full px-1 py-2 text-sm font-normal tracking-tighter bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors ${isDark ? 'text-gray-100 border-[#3a3a3a] focus:border-gray-400 placeholder:text-gray-600' : 'text-gray-900 border-gray-300 focus:border-gray-900 placeholder:text-gray-400'}`}
                />
              </div>

              {/* File Upload - Chat Style */}
              <div>
                <h3 className={`text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Upload Files</h3>
                <div 
                  className={`border border-dashed p-4 text-center transition-all duration-200 cursor-pointer group ${isDark ? 'border-[#3a3a3a] hover:border-gray-500 hover:bg-[#252525]' : 'border-gray-200 hover:border-gray-400 hover:bg-gray-50'}`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <div className={`p-2 rounded-full transition-colors ${isDark ? 'bg-[#252525] group-hover:bg-[#3a3a3a]' : 'bg-gray-100 group-hover:bg-gray-200'}`}>
                      <Paperclip className={`h-4 w-4 ${isDark ? 'text-gray-400' : 'text-gray-700'}`} />
                    </div>
                    <div>
                      <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Drop files or click to upload</p>
                      <p className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>PDF, DOC, TXT, Images up to 10MB</p>
                    </div>
                  </div>
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif"
                  onChange={handleFileSelect}
                />

                {files.length > 0 && (
                  <div className="mt-3 space-y-1 max-h-32 overflow-y-auto">
                    {files.map((file: File, index: number) => (
                      <div key={index} className={`flex items-center justify-between p-2 group ${isDark ? 'bg-[#252525]' : 'bg-gray-50 rounded-lg'}`}>
                        <div className="flex items-center space-x-2 flex-1 min-w-0">
                          <FileText className={`h-4 w-4 flex-shrink-0 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-normal tracking-tighter truncate ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>{file.name}</p>
                            <p className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{formatFileSize(file.size)} • New upload</p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(index);
                          }}
                          className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Compact Footer */}
            <div className={`flex justify-end space-x-2 p-4 pt-3 border-t flex-shrink-0 ${isDark ? 'border-[#2a2a2a]' : 'border-gray-100'}`}>
              <button
                onClick={onClose}
                className={`px-3 py-1 text-xs font-normal tracking-tighter transition-colors border ${isDark ? 'text-gray-300 bg-[#252525] border-[#3a3a3a] hover:bg-[#3a3a3a]' : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50'}`}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!folderName.trim()}
                className={`px-3 py-1 text-xs font-normal tracking-tighter disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${isDark ? 'text-black bg-white hover:bg-gray-100' : 'text-white bg-gray-900 hover:bg-gray-800'}`}
              >
                Create Folder
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
