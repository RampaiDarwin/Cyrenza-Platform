import React, { useState, useRef, useEffect } from 'react';
import { TableCanvas } from './TableCanvas';
import { DocumentCanvas } from './DocumentCanvas';
import { useWorkspace } from '@/store/workspace';

export const BlankCanvas: React.FC = () => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [showTableCanvas, setShowTableCanvas] = useState(false);
  const [showDocumentCanvas, setShowDocumentCanvas] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { setCanvasType, setCanvasViewOptions, setCanvasTitle } = useWorkspace();
  
  // Clear canvas state when BlankCanvas mounts (new canvas session)
  useEffect(() => {
    setCanvasType(null);
    setCanvasTitle('');
  }, [setCanvasType, setCanvasTitle]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFiles = (files: File[]) => {
    console.log('Processing files:', files);
    // Handle file upload logic here
    // Show table canvas after files are processed
    setShowTableCanvas(true);
    setCanvasType('table');
    setCanvasViewOptions({
      onSwitchToTable: handleSwitchToTable,
      onSwitchToDocument: handleSwitchToDocument
    });
  };

  const handleBrowseFiles = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFiles(files);
    }
  };

  const handleSwitchToTable = () => {
    setShowTableCanvas(true);
    setShowDocumentCanvas(false);
    setCanvasType('table');
    setCanvasViewOptions({
      onSwitchToTable: handleSwitchToTable,
      onSwitchToDocument: handleSwitchToDocument
    });
  };

  const handleSwitchToDocument = () => {
    setShowDocumentCanvas(true);
    setShowTableCanvas(false);
    setCanvasType('document');
    setCanvasViewOptions({
      onSwitchToTable: handleSwitchToTable,
      onSwitchToDocument: handleSwitchToDocument
    });
  };

  // If showing table canvas, render it instead
  if (showTableCanvas) {
    return <TableCanvas />;
  }

  // If showing document canvas, render it instead
  if (showDocumentCanvas) {
    return <DocumentCanvas />;
  }

  return (
    <div className="h-full w-full bg-white flex items-center justify-center">
      {/* Main Content Container - 80% width/height, centered */}
      <div className="w-[80%] h-[80%] flex flex-col">
        {/* Project Creation Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-normal tracking-tighter text-gray-900">
            New Project
          </h2>
        </div>
        
        {/* Project Creation Area - Drag and Drop Zone */}
        <div 
          className={`flex-1 mb-8 transition-all ${
            isDragOver ? 'bg-gray-50 border border-gray-300' : 'bg-white border border-gray-100'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {/* Upload Documents/Data Section */}
          <div className="flex flex-col items-center justify-center h-full space-y-4 p-12">
            <div className="text-center space-y-2">
              <h4 className="text-base font-normal tracking-tight text-gray-500">
                {isDragOver ? 'Drop files here' : 'Drop files to get started'}
              </h4>
            </div>
            
            {/* Project Creation Options */}
            <div className="flex items-center space-x-3">
              <button 
                onClick={handleBrowseFiles}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-50 text-sm font-normal tracking-tight text-gray-700 transition-colors"
              >
                Browse Files
              </button>
            </div>
            
            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".csv,.xlsx,.xls,.pdf,.docx,.doc,.txt"
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>
        </div>


      </div>
    </div>
  );
};
