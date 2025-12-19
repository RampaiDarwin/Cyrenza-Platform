import React, { useState, useRef } from 'react';
import { Upload, FileText, Grid3X3, Eye, Share2, Search, Send, Paperclip, X } from 'lucide-react';

interface DocumentItem {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadDate: string;
  lastModified: string;
  modifiedBy: 'AI' | 'Human';
  tags: string[];
  connections: string[];
  thumbnail?: string;
}

interface PreCanvasProps {
  onOpenDocument: (docId: string, canvasType: 'document') => void;
  onOpenSpreadsheet: (docId: string, canvasType: 'spreadsheet') => void;
}

const PreCanvas: React.FC<PreCanvasProps> = ({ onOpenDocument, onOpenSpreadsheet }) => {
  const [documents, setDocuments] = useState<DocumentItem[]>([
    {
      id: '1',
      name: 'Sample Report.pdf',
      type: 'PDF',
      size: '2.4 MB',
      uploadDate: '2024-12-10',
      lastModified: '2024-12-11',
      modifiedBy: 'AI',
      tags: ['Report', 'Analysis'],
      connections: ['Spreadsheet #1', 'Workflow A']
    },
    {
      id: '2',
      name: 'Data Analysis.xlsx',
      type: 'XLSX',
      size: '1.2 MB',
      uploadDate: '2024-12-09',
      lastModified: '2024-12-10',
      modifiedBy: 'Human',
      tags: ['Data', 'Analysis'],
      connections: ['Document #1']
    }
  ]);
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // Chat bar state
  const [chatMessage, setChatMessage] = useState('');
  const [chatFiles, setChatFiles] = useState<File[]>([]);
  const [isChatDragging, setIsChatDragging] = useState(false);
  
  // Modal upload state
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatFileInputRef = useRef<HTMLInputElement>(null);

  // Chat bar handlers
  const handleChatDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsChatDragging(true);
  };

  const handleChatDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsChatDragging(false);
  };

  const handleChatDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsChatDragging(false);
    const files = Array.from(e.dataTransfer.files);
    setChatFiles(prev => [...prev, ...files]);
  };

  const handleChatFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setChatFiles(prev => [...prev, ...files]);
    }
  };

  const removeChatFile = (index: number) => {
    setChatFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSendMessage = () => {
    if (chatMessage.trim() || chatFiles.length > 0) {
      // Process the message and files with AI Employee
      console.log('Sending to AI Employee:', { message: chatMessage, files: chatFiles });
      
      // Add files to documents
      chatFiles.forEach(file => {
        const newDoc: DocumentItem = {
          id: Date.now().toString() + Math.random(),
          name: file.name,
          type: file.name.split('.').pop()?.toUpperCase() || 'Unknown',
          size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
          uploadDate: new Date().toISOString().split('T')[0],
          lastModified: new Date().toISOString().split('T')[0],
          modifiedBy: 'AI',
          tags: ['AI Processed'],
          connections: []
        };
        setDocuments(prev => [newDoc, ...prev]);
      });
      
      // Clear chat
      setChatMessage('');
      setChatFiles([]);
    }
  };

  // Modal upload handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFileUpload(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      handleFileUpload(files);
    }
  };

  const handleFileUpload = (files: File[]) => {
    // Process files and add to documents
    files.forEach(file => {
      const newDoc: DocumentItem = {
        id: Date.now().toString() + Math.random(),
        name: file.name,
        type: file.name.split('.').pop()?.toUpperCase() || 'Unknown',
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        uploadDate: new Date().toISOString().split('T')[0],
        lastModified: new Date().toISOString().split('T')[0],
        modifiedBy: 'Human',
        tags: [],
        connections: []
      };
      setDocuments(prev => [newDoc, ...prev]);
    });
    setShowUploadModal(false);
  };

  const filteredDocuments = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const DocumentCard: React.FC<{ doc: DocumentItem }> = ({ doc }) => (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <FileText className="w-8 h-8 text-gray-400" />
          <div>
            <h3 className="font-medium text-gray-900 text-sm">{doc.name}</h3>
            <p className="text-xs text-gray-500">{doc.type} • {doc.size}</p>
          </div>
        </div>
      </div>

      {doc.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {doc.tags.map(tag => (
            <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="text-xs text-gray-500 mb-3">
        <p>Modified {doc.lastModified} by {doc.modifiedBy}</p>
        {doc.connections.length > 0 && (
          <p>Connected: {doc.connections.join(', ')}</p>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex space-x-1">
          <button
            onClick={() => onOpenDocument(doc.id, 'document')}
            className="px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
          >
            Document
          </button>
          <button
            onClick={() => onOpenSpreadsheet(doc.id, 'spreadsheet')}
            className="px-2 py-1 text-xs bg-green-50 text-green-600 rounded hover:bg-green-100"
          >
            Spreadsheet
          </button>
        </div>
        <div className="flex space-x-1">
          <button className="p-1 text-gray-400 hover:text-gray-600" title="Preview">
            <Eye className="w-3 h-3" />
          </button>
          <button className="p-1 text-gray-400 hover:text-gray-600" title="Share">
            <Share2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">AI Employee Workspace</h1>
          <div className="flex items-center space-x-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            {/* View Toggle */}
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 border-l border-gray-300 ${viewMode === 'list' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <FileText className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* AI Employee Chat Bar */}
        <div className="mb-6">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Chat with AI Employee</h3>
            <div
              onDragOver={handleChatDragOver}
              onDragLeave={handleChatDragLeave}
              onDrop={handleChatDrop}
              className={`bg-white rounded-lg border-2 border-dashed transition-colors ${
                isChatDragging 
                  ? 'border-blue-400 bg-blue-50' 
                  : 'border-gray-300'
              }`}
            >
              {/* File attachments */}
              {chatFiles.length > 0 && (
                <div className="p-3 border-b border-gray-200">
                  <div className="flex flex-wrap gap-2">
                    {chatFiles.map((file, index) => (
                      <div key={index} className="flex items-center bg-gray-100 rounded px-2 py-1 text-xs">
                        <FileText className="w-3 h-3 mr-1 text-gray-500" />
                        <span className="max-w-24 truncate">{file.name}</span>
                        <button
                          onClick={() => removeChatFile(index)}
                          className="ml-1 text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Chat input */}
              <div className="flex items-end p-3 space-x-3">
                <button
                  onClick={() => chatFileInputRef.current?.click()}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                  title="Attach files"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
                <div className="flex-1">
                  <textarea
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder="Drop files here or tell me what you need help with..."
                    rows={2}
                    className="w-full p-2 border-0 resize-none focus:outline-none text-sm"
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!chatMessage.trim() && chatFiles.length === 0}
                  className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
            <input
              ref={chatFileInputRef}
              type="file"
              multiple
              onChange={handleChatFileSelect}
              accept=".pdf,.docx,.xlsx,.csv,.txt,.png,.jpg,.jpeg"
              className="hidden"
            />
          </div>
        </div>

        {/* Upload Documents Button */}
        <div className="text-center">
          <button
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center px-6 py-3 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Documents
          </button>
        </div>
      </div>

      {/* Documents Grid/List */}
      <div className="flex-1 p-6">
        {filteredDocuments.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-500">No documents found</h3>
            <p className="text-gray-400">Upload your first document to get started</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
            : 'space-y-3'
          }>
            {filteredDocuments.map(doc => (
              <DocumentCard key={doc.id} doc={doc} />
            ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Upload Documents</h2>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragging 
                  ? 'border-blue-400 bg-blue-50' 
                  : 'border-gray-300 bg-gray-50 hover:border-gray-400'
              }`}
            >
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Files</h3>
              <p className="text-gray-600 mb-4">
                Drag and drop files here, or click to select
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Supports PDF, DOCX, XLSX, CSV, TXT, and image files
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Select Files
              </button>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileSelect}
              accept=".pdf,.docx,.xlsx,.csv,.txt,.png,.jpg,.jpeg"
              className="hidden"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PreCanvas;
