import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  Search, 
  Grid3X3, 
  List, 
  File, 
  FileText, 
  Image, 
  FileSpreadsheet,
  Download,
  Trash2,
  Eye
} from 'lucide-react';
import { cn } from '@/utils';
import { FileUpload } from '@/components/ui/FileUpload';
import { Dialog } from '@/components/ui/Dialog';

interface FileItem {
  id: string;
  name: string;
  type: 'document' | 'image' | 'spreadsheet' | 'pdf' | 'other';
  size: string;
  uploadDate: string;
  thumbnail?: string;
}

export const FilesDocuments: React.FC = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFileType, setSelectedFileType] = useState('all');
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [files, setFiles] = useState<FileItem[]>([
    {
      id: '1',
      name: 'Project Requirements.pdf',
      type: 'pdf',
      size: '2.4 MB',
      uploadDate: '2025-01-15'
    },
    {
      id: '2',
      name: 'Team Meeting Notes.docx',
      type: 'document',
      size: '145 KB',
      uploadDate: '2025-01-14'
    },
    {
      id: '3',
      name: 'Budget Analysis.xlsx',
      type: 'spreadsheet',
      size: '890 KB',
      uploadDate: '2025-01-13'
    },
    {
      id: '4',
      name: 'Design Mockups.png',
      type: 'image',
      size: '3.2 MB',
      uploadDate: '2025-01-12'
    },
    {
      id: '5',
      name: 'API Documentation.pdf',
      type: 'pdf',
      size: '1.8 MB',
      uploadDate: '2025-01-11'
    },
    {
      id: '6',
      name: 'User Research Data.xlsx',
      type: 'spreadsheet',
      size: '2.1 MB',
      uploadDate: '2025-01-10'
    }
  ]);

  const getFileIcon = (type: FileItem['type'], fileName?: string) => {
    const extension = fileName ? fileName.split('.').pop()?.toLowerCase() : '';
    
    // Check for specific file extensions and return appropriate logos
    switch (extension) {
      case 'pdf':
        return (
          <div className="h-5 w-5 bg-red-500 rounded-sm flex items-center justify-center">
            <span className="text-white text-xs font-bold">PDF</span>
          </div>
        );
      case 'doc':
      case 'docx':
        return (
          <div className="h-5 w-5 bg-blue-600 rounded-sm flex items-center justify-center">
            <span className="text-white text-xs font-bold">W</span>
          </div>
        );
      case 'xls':
      case 'xlsx':
        return (
          <div className="h-5 w-5 bg-green-600 rounded-sm flex items-center justify-center">
            <span className="text-white text-xs font-bold">X</span>
          </div>
        );
      case 'ppt':
      case 'pptx':
        return (
          <div className="h-5 w-5 bg-orange-600 rounded-sm flex items-center justify-center">
            <span className="text-white text-xs font-bold">P</span>
          </div>
        );
      case 'txt':
        return (
          <div className="h-5 w-5 bg-gray-600 rounded-sm flex items-center justify-center">
            <FileText className="h-3 w-3 text-white" />
          </div>
        );
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'svg':
        return (
          <div className="h-5 w-5 bg-purple-500 rounded-sm flex items-center justify-center">
            <Image className="h-3 w-3 text-white" />
          </div>
        );
      case 'zip':
      case 'rar':
      case '7z':
        return (
          <div className="h-5 w-5 bg-yellow-600 rounded-sm flex items-center justify-center">
            <span className="text-white text-xs font-bold">Z</span>
          </div>
        );
      default:
        // Fallback to type-based icons
        switch (type) {
          case 'document':
            return <FileText className="h-5 w-5 text-blue-500" />;
          case 'image':
            return <Image className="h-5 w-5 text-green-500" />;
          case 'spreadsheet':
            return <FileSpreadsheet className="h-5 w-5 text-emerald-500" />;
          case 'pdf':
            return <File className="h-5 w-5 text-red-500" />;
          default:
            return <File className="h-5 w-5 text-gray-500" />;
        }
    }
  };

  const handleFileUpload = (newFiles: File[]) => {
    const uploadedFiles: FileItem[] = newFiles.map((file, index) => ({
      id: `${Date.now()}-${index}`,
      name: file.name,
      type: getFileTypeFromFile(file),
      size: formatFileSize(file.size),
      uploadDate: new Date().toISOString().split('T')[0]
    }));

    setFiles(prev => [...uploadedFiles, ...prev]);
    setShowUploadDialog(false);
    
    // Here you would typically upload to your backend
    console.log('Files uploaded:', newFiles);
  };

  const getFileTypeFromFile = (file: File): FileItem['type'] => {
    const type = file.type;
    const extension = file.name.split('.').pop()?.toLowerCase();

    if (type.startsWith('image/')) {
      return 'image';
    } else if (type.includes('pdf') || extension === 'pdf') {
      return 'pdf';
    } else if (type.includes('spreadsheet') || ['xls', 'xlsx'].includes(extension || '')) {
      return 'spreadsheet';
    } else if (type.includes('document') || ['doc', 'docx', 'txt'].includes(extension || '')) {
      return 'document';
    } else {
      return 'other';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleFileAction = (action: string, fileId: string) => {
    console.log(`${action} action for file:`, fileId);
    
    if (action === 'delete') {
      setFiles(prev => prev.filter(file => file.id !== fileId));
    }
    // TODO: Implement other file actions (view, download)
  };

  const fileTypeCategories = [
    { id: 'all', name: 'All Files', count: files.length },
    { id: 'document', name: 'Documents', count: files.filter(f => f.type === 'document').length },
    { id: 'pdf', name: 'PDFs', count: files.filter(f => f.type === 'pdf').length },
    { id: 'image', name: 'Images', count: files.filter(f => f.type === 'image').length },
    { id: 'spreadsheet', name: 'Spreadsheets', count: files.filter(f => f.type === 'spreadsheet').length }
  ];

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (selectedFileType === 'all' || file.type === selectedFileType)
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-4">
        <h1 className="heading-tertiary text-gray-900 mb-1">Files & Documents</h1>
        <p className="text-body-small text-gray-600">Manage and organize your workspace files</p>
      </div>

      {/* Category Filter */}
      <div className="mb-4">
        <div className="flex flex-wrap gap-2">
          {fileTypeCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedFileType(category.id)}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-md border transition-all duration-200 text-sm
                ${selectedFileType === category.id
                  ? 'bg-gray-900 text-white border-gray-900 transform scale-[1.02]'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }
              `}
            >
              <span className="font-medium">{category.name}</span>
              <span
                className={`
                  px-1.5 py-0.5 rounded-full text-xs font-medium
                  ${selectedFileType === category.id
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-100 text-gray-600'
                  }
                `}
              >
                {category.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
          />
        </div>

        {/* View Toggle */}
        <div className="flex items-center bg-white border border-gray-200 rounded-md p-0.5">
          <button
            onClick={() => setViewMode('grid')}
            className={cn(
              "p-1.5 rounded transition-colors duration-200",
              viewMode === 'grid' 
                ? "bg-gray-100 text-gray-900" 
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Grid3X3 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              "p-1.5 rounded transition-colors duration-200",
              viewMode === 'list' 
                ? "bg-gray-100 text-gray-900" 
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            <List className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Upload Button */}
        <button
          onClick={() => setShowUploadDialog(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors duration-200 text-sm"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload</span>
        </button>
      </div>

      {/* Files Display */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {filteredFiles.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
              <File className="h-6 w-6 text-gray-400" />
            </div>
            <h3 className="heading-quaternary text-gray-900 mb-1">
              {searchQuery ? 'No files found' : 'No files uploaded yet'}
            </h3>
            <p className="text-body-medium text-gray-500 mb-3">
              {searchQuery 
                ? 'Try adjusting your search terms' 
                : 'Upload your first file to get started'
              }
            </p>
            {!searchQuery && (
              <button
                onClick={() => setShowUploadDialog(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors duration-200 text-sm"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Files
              </button>
            )}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {viewMode === 'grid' ? (
              <motion.div
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 p-3"
              >
                {filteredFiles.map((file) => (
                  <motion.div
                    key={file.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="group relative bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors duration-200 cursor-pointer"
                  >
                    {/* File Icon */}
                    <div className="flex justify-center mb-2">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                        {getFileIcon(file.type, file.name)}
                      </div>
                    </div>

                    {/* File Info */}
                    <div className="text-center">
                      <h4 className="text-caption font-medium text-gray-900 mb-0.5 truncate" title={file.name}>
                        {file.name}
                      </h4>
                      <p className="text-caption text-gray-500 mb-0.5">{file.size}</p>
                      <p className="text-caption text-gray-400">{new Date(file.uploadDate).toLocaleDateString()}</p>
                    </div>

                    {/* Actions */}
                    <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFileAction('view', file.id);
                          }}
                          className="p-1 bg-white rounded shadow-sm hover:bg-gray-50"
                          title="View"
                        >
                          <Eye className="h-2.5 w-2.5 text-gray-600" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFileAction('download', file.id);
                          }}
                          className="p-1 bg-white rounded shadow-sm hover:bg-gray-50"
                          title="Download"
                        >
                          <Download className="h-2.5 w-2.5 text-gray-600" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFileAction('delete', file.id);
                          }}
                          className="p-1 bg-white rounded shadow-sm hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-2.5 w-2.5 text-red-500" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="divide-y divide-gray-200"
              >
                {/* Table Header */}
                <div className="px-4 py-2 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-6">Name</div>
                    <div className="col-span-2">Size</div>
                    <div className="col-span-3">Date</div>
                    <div className="col-span-1">Actions</div>
                  </div>
                </div>

                {/* Table Rows */}
                {filteredFiles.map((file) => (
                  <motion.div
                    key={file.id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="px-4 py-3 hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
                  >
                    <div className="grid grid-cols-12 gap-3 items-center">
                      <div className="col-span-6 flex items-center gap-2">
                        {getFileIcon(file.type, file.name)}
                        <span className="text-sm font-medium text-gray-900 truncate">
                          {file.name}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-sm text-gray-500">{file.size}</span>
                      </div>
                      <div className="col-span-3">
                        <span className="text-sm text-gray-500">
                          {new Date(file.uploadDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="col-span-1">
                        <div className="flex items-center gap-0.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFileAction('view', file.id);
                            }}
                            className="p-1 hover:bg-gray-100 rounded"
                            title="View"
                          >
                            <Eye className="h-3.5 w-3.5 text-gray-500" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFileAction('download', file.id);
                            }}
                            className="p-1 hover:bg-gray-100 rounded"
                            title="Download"
                          >
                            <Download className="h-3.5 w-3.5 text-gray-500" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFileAction('delete', file.id);
                            }}
                            className="p-1 hover:bg-red-100 rounded"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <div className="max-w-lg mx-auto">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Upload Files</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Select files to upload to your workspace
            </p>
          </div>
          
          <FileUpload
            onFileSelect={handleFileUpload}
            multiple={true}
            maxFiles={10}
            maxSize={50}
            placeholder="Click to select files or drag and drop here"
            accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.svg"
          />
        </div>
      </Dialog>
    </div>
  );
};
