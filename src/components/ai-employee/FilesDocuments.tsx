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

interface FileItem {
  id: string;
  name: string;
  type: 'document' | 'image' | 'spreadsheet' | 'pdf' | 'other';
  size: string;
  uploadDate: string;
  thumbnail?: string;
}

interface FilesDocumentsProps {
  isActive: boolean;
}

const FilesDocuments: React.FC<FilesDocumentsProps> = ({ isActive }) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFileType, setSelectedFileType] = useState('all');
  const [files] = useState<FileItem[]>([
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
    }
  ]);

  const getFileIcon = (type: FileItem['type']) => {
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
  };

  const handleFileUpload = () => {
    console.log('File upload triggered');
    // TODO: Implement file upload logic
  };

  const handleFileAction = (action: string, fileId: string) => {
    console.log(`${action} action for file:`, fileId);
    // TODO: Implement file actions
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

  if (!isActive) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex-1 p-6 bg-gray-50 overflow-auto"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Files & Documents</h1>
          <p className="text-gray-600">Manage and organize your workspace files</p>
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-3">
            {fileTypeCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedFileType(category.id)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-200 shadow-sm
                  ${selectedFileType === category.id
                    ? 'bg-gray-900 text-white border-gray-900 transform scale-[1.02]'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:shadow-md'
                  }
                `}
              >
                <span className="font-medium">{category.name}</span>
                <span
                  className={`
                    px-2 py-0.5 rounded-full text-xs font-medium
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
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
            />
          </div>

          {/* View Toggle */}
          <div className="flex items-center bg-white border border-gray-200 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                "p-2 rounded-md transition-colors duration-200",
                viewMode === 'grid' 
                  ? "bg-gray-100 text-gray-900" 
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                "p-2 rounded-md transition-colors duration-200",
                viewMode === 'list' 
                  ? "bg-gray-100 text-gray-900" 
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          {/* Upload Button */}
          <button
            onClick={handleFileUpload}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors duration-200"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Files</span>
          </button>
        </div>

        {/* Files Display */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          {filteredFiles.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <File className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchQuery ? 'No files found' : 'No files uploaded yet'}
              </h3>
              <p className="text-gray-500 mb-4">
                {searchQuery 
                  ? 'Try adjusting your search terms' 
                  : 'Upload your first file to get started'
                }
              </p>
              {!searchQuery && (
                <button
                  onClick={handleFileUpload}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors duration-200"
                >
                  <Upload className="h-4 w-4" />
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
                  className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4"
                >
                  {filteredFiles.map((file) => (
                    <motion.div
                      key={file.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="group relative bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors duration-200 cursor-pointer"
                    >
                      {/* File Icon */}
                      <div className="flex justify-center mb-3">
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm">
                          {getFileIcon(file.type)}
                        </div>
                      </div>

                      {/* File Info */}
                      <div className="text-center">
                        <h4 className="text-sm font-medium text-gray-900 mb-1 truncate" title={file.name}>
                          {file.name}
                        </h4>
                        <p className="text-xs text-gray-500 mb-1">{file.size}</p>
                        <p className="text-xs text-gray-400">{new Date(file.uploadDate).toLocaleDateString()}</p>
                      </div>

                      {/* Actions */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFileAction('view', file.id);
                            }}
                            className="p-1 bg-white rounded shadow-sm hover:bg-gray-50"
                            title="View"
                          >
                            <Eye className="h-3 w-3 text-gray-600" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFileAction('download', file.id);
                            }}
                            className="p-1 bg-white rounded shadow-sm hover:bg-gray-50"
                            title="Download"
                          >
                            <Download className="h-3 w-3 text-gray-600" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFileAction('delete', file.id);
                            }}
                            className="p-1 bg-white rounded shadow-sm hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-3 w-3 text-red-500" />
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
                  <div className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <div className="grid grid-cols-12 gap-4">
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
                      className="px-6 py-4 hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
                    >
                      <div className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-6 flex items-center gap-3">
                          {getFileIcon(file.type)}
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
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFileAction('view', file.id);
                              }}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="View"
                            >
                              <Eye className="h-4 w-4 text-gray-500" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFileAction('download', file.id);
                              }}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="Download"
                            >
                              <Download className="h-4 w-4 text-gray-500" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFileAction('delete', file.id);
                              }}
                              className="p-1 hover:bg-red-100 rounded"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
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
      </div>
    </motion.div>
  );
};

export default FilesDocuments;
