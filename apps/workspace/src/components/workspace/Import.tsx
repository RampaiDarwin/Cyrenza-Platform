import { useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Database, Link, CheckCircle, X, RefreshCw, Trash2, Loader2 } from 'lucide-react';
import { useThemeStore } from '@/store/theme';
import { useImportStore } from '@/store/import';

// Format file size
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

// Format relative time
const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
};

export function Import() {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Import store
  const {
    recentImports,
    connectedSources,
    isDragging,
    urlInput,
    isLoading,
    isUploading,
    isImportingUrl,
    fetchImportData,
    uploadFiles,
    removeImport,
    importFromUrl,
    setUrlInput,
    connectSource,
    disconnectSource,
    importFromSource,
    setIsDragging,
    retryFailedImport,
  } = useImportStore();

  // Fetch data on mount
  useEffect(() => {
    fetchImportData();
  }, [fetchImportData]);

  // Handle file selection
  const handleFileSelect = useCallback((files: FileList | null) => {
    if (files && files.length > 0) {
      uploadFiles(Array.from(files));
    }
  }, [uploadFiles]);

  // Handle drag events
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, [setIsDragging]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, [setIsDragging]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  }, [setIsDragging, handleFileSelect]);

  // Handle URL import
  const handleUrlImport = useCallback(() => {
    if (urlInput.trim()) {
      importFromUrl(urlInput);
    }
  }, [urlInput, importFromUrl]);

  // Handle key press for URL input
  const handleUrlKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleUrlImport();
    }
  }, [handleUrlImport]);

  if (isLoading) {
    return (
      <div className={`h-full flex items-center justify-center ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
        <div className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-2xl font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            Import
          </h1>
          <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Import data from external sources and platforms
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-1"
        >
          {/* File Upload */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center gap-3 mb-4">
              <Upload className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-700'}`} />
              <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Upload Files
              </h2>
              {isUploading && (
                <Loader2 className={`w-4 h-4 animate-spin ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
              )}
            </div>
            
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".csv,.json,.pdf,.docx,.doc,.xlsx,.xls"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files)}
            />
            
            {/* Drop zone */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed p-8 text-center transition-all cursor-pointer ${
                isDragging
                  ? isDark 
                    ? 'border-white bg-[#252525]' 
                    : 'border-gray-900 bg-gray-100'
                  : isDark 
                    ? 'border-[#3a3a3a] hover:border-gray-500' 
                    : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <Upload className={`w-8 h-8 mx-auto mb-3 transition-colors ${
                isDragging
                  ? isDark ? 'text-white' : 'text-gray-900'
                  : isDark ? 'text-gray-500' : 'text-gray-400'
              }`} />
              <p className={`text-sm font-normal tracking-tighter mb-1 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                {isDragging ? 'Drop files here' : 'Drop files here or click to browse'}
              </p>
              <p className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                Supports CSV, JSON, PDF, DOCX, XLSX
              </p>
            </div>
          </div>

          {/* Import from URL */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center gap-3 mb-4">
              <Link className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-700'}`} />
              <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Import from URL
              </h2>
            </div>
            <div className="space-y-3">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyPress={handleUrlKeyPress}
                placeholder="https://example.com/data.csv"
                className={`w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                  isDark 
                    ? 'border-[#3a3a3a] focus:border-gray-400 text-gray-100 placeholder:text-gray-500' 
                    : 'border-gray-200 focus:border-gray-900 placeholder:text-gray-400'
                }`}
              />
              <button 
                onClick={handleUrlImport}
                disabled={!urlInput.trim() || isImportingUrl}
                className={`px-4 py-2 text-sm transition-colors font-normal tracking-tighter disabled:opacity-50 disabled:cursor-not-allowed ${
                  isDark ? 'bg-white text-black hover:bg-gray-100' : 'bg-gray-900 text-white hover:bg-gray-800'
                }`}
              >
                {isImportingUrl ? 'Importing...' : 'Import from URL'}
              </button>
            </div>
          </div>

          {/* Connected Sources */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center gap-3 mb-4">
              <Database className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-700'}`} />
              <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Connected Sources
              </h2>
            </div>
            <div className="space-y-3">
              {connectedSources.map((source) => (
                <div
                  key={source.id}
                  className={`flex items-center justify-between py-3 border-b last:border-0 ${
                    isDark ? 'border-[#3a3a3a]' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img src={source.logo} alt={source.name} className="w-5 h-5 object-contain" />
                    <div>
                      <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                        {source.name}
                      </p>
                      <p className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                        {source.status === 'connected' 
                          ? source.accountEmail || 'Connected'
                          : source.status === 'pending'
                            ? 'Connecting...'
                            : 'Not Connected'
                        }
                        {source.lastSynced && source.status === 'connected' && (
                          <span className="ml-2">• Synced {formatRelativeTime(source.lastSynced)}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {source.status === 'connected' ? (
                      <>
                        <button 
                          onClick={() => importFromSource(source.id)}
                          className={`text-sm font-normal tracking-tighter transition-colors ${
                            isDark ? 'text-gray-100 hover:text-gray-300' : 'text-gray-900 hover:text-gray-700'
                          }`}
                        >
                          Import
                        </button>
                        <button 
                          onClick={() => disconnectSource(source.id)}
                          className={`p-1 transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-200'}`}
                        >
                          <X className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-500'}`} />
                        </button>
                      </>
                    ) : source.status === 'pending' ? (
                      <Loader2 className={`w-4 h-4 animate-spin ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                    ) : (
                      <button 
                        onClick={() => connectSource(source.provider)}
                        className={`px-3 py-1 text-xs transition-colors font-normal tracking-tighter ${
                          isDark ? 'bg-white text-black hover:bg-gray-100' : 'bg-gray-900 text-white hover:bg-gray-800'
                        }`}
                      >
                        Connect
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Imports */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-700'}`} />
              <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Recent Imports
              </h2>
            </div>
            
            {recentImports.length === 0 ? (
              <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                No imports yet
              </p>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {recentImports.slice(0, 10).map((importItem) => (
                    <motion.div
                      key={importItem.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className={`flex items-center justify-between py-3 border-b last:border-0 ${
                        isDark ? 'border-[#3a3a3a]' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className={`w-4 h-4 flex-shrink-0 ${isDark ? 'text-gray-500' : 'text-gray-600'}`} />
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm font-normal tracking-tighter truncate ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                            {importItem.name}
                          </p>
                          <p className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                            {formatRelativeTime(importItem.importedAt)}
                            {importItem.size > 0 && ` • ${formatFileSize(importItem.size)}`}
                            {importItem.rows && ` • ${importItem.rows.toLocaleString()} rows`}
                          </p>
                          
                          {/* Progress bar for processing items */}
                          {importItem.status === 'processing' && (
                            <div className={`mt-2 w-full h-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`}>
                              <motion.div 
                                className={`h-full ${isDark ? 'bg-white' : 'bg-gray-900'}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${importItem.progress || 0}%` }}
                                transition={{ duration: 0.3 }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                        {importItem.status === 'processing' ? (
                          <span className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {importItem.progress}%
                          </span>
                        ) : importItem.status === 'completed' ? (
                          <span className={`text-xs px-2 py-1 font-normal tracking-tighter border ${
                            isDark ? 'bg-[#252525] text-gray-400 border-[#3a3a3a]' : 'bg-white text-gray-600 border-gray-200'
                          }`}>
                            Completed
                          </span>
                        ) : importItem.status === 'failed' ? (
                          <>
                            <span className={`text-xs px-2 py-1 font-normal tracking-tighter border border-red-500/30 text-red-500 bg-red-500/10`}>
                              Failed
                            </span>
                            <button 
                              onClick={() => retryFailedImport(importItem.id)}
                              className={`p-1 transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-200'}`}
                              title="Retry"
                            >
                              <RefreshCw className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-500'}`} />
                            </button>
                          </>
                        ) : (
                          <span className={`text-xs px-2 py-1 font-normal tracking-tighter border ${
                            isDark ? 'bg-[#252525] text-gray-400 border-[#3a3a3a]' : 'bg-white text-gray-600 border-gray-200'
                          }`}>
                            Pending
                          </span>
                        )}
                        
                        <button 
                          onClick={() => removeImport(importItem.id)}
                          className={`p-1 transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-200'}`}
                          title="Remove"
                        >
                          <Trash2 className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-500'}`} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
