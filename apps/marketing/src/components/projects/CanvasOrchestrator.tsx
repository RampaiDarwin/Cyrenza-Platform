// Canvas Orchestrator - Manages dual-canvas coordination and workflows
import React, { useState, useCallback } from 'react';
import { ArrowLeftRight, Bot, Zap, FileText, Table, Link2, RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCanvasStore } from '@/stores/canvasStore';
import type { CanvasMode, CanvasType } from '@/types/canvas';

interface CanvasOrchestratorProps {
  onModeChange?: (mode: CanvasMode) => void;
  onActiveCanvasChange?: (canvas: CanvasType) => void;
}

const CanvasOrchestrator: React.FC<CanvasOrchestratorProps> = ({
  onModeChange,
  onActiveCanvasChange
}) => {
  const {
    mode,
    active_canvas,
    cross_canvas_links,
    spreadsheet,
    document,
    setMode,
    setActiveCanvas,
    syncCanvases
  } = useCanvasStore();

  const [isOrchestrating, setIsOrchestrating] = useState(false);
  const [showLinkPanel, setShowLinkPanel] = useState(false);

  // Handle mode switching
  const handleModeChange = useCallback((newMode: CanvasMode) => {
    setMode(newMode);
    onModeChange?.(newMode);
  }, [setMode, onModeChange]);

  // Handle active canvas switching
  const handleActiveCanvasChange = useCallback((canvas: CanvasType) => {
    setActiveCanvas(canvas);
    onActiveCanvasChange?.(canvas);
  }, [setActiveCanvas, onActiveCanvasChange]);

  // Orchestrate data flow from spreadsheet to document
  const orchestrateSpreadsheetToDocument = useCallback(async () => {
    setIsOrchestrating(true);
    
    try {
      // Simulate orchestration workflow
      if (spreadsheet?.data && document) {
        // Create narrative from spreadsheet data
        const changes = [{
          type: 'data_summary',
          source: 'spreadsheet',
          target: 'document',
          data: spreadsheet.data
        }];
        
        await syncCanvases(changes);
      }
    } catch (error) {
      console.error('Orchestration failed:', error);
    } finally {
      setIsOrchestrating(false);
    }
  }, [spreadsheet, document, syncCanvases]);

  // Extract insights from document to spreadsheet
  const orchestrateDocumentToSpreadsheet = useCallback(async () => {
    setIsOrchestrating(true);
    
    try {
      if (document?.content && spreadsheet) {
        // Extract structured data from document
        const changes = [{
          type: 'data_extraction',
          source: 'document',
          target: 'spreadsheet',
          content: document.content
        }];
        
        await syncCanvases(changes);
      }
    } catch (error) {
      console.error('Orchestration failed:', error);
    } finally {
      setIsOrchestrating(false);
    }
  }, [document, spreadsheet, syncCanvases]);

  return (
    <div className="bg-white border-b border-gray-200">
      {/* Canvas Mode Selector */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <span className="text-sm font-medium text-gray-700 mr-3">Canvas Mode:</span>
            
            <button
              onClick={() => handleModeChange('spreadsheet_only')}
              className={cn(
                "px-3 py-1.5 text-xs rounded border transition-colors",
                mode === 'spreadsheet_only'
                  ? "bg-blue-100 text-blue-700 border-blue-300"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
              )}
            >
              <Table className="w-3 h-3 inline mr-1" />
              Spreadsheet
            </button>
            
            <button
              onClick={() => handleModeChange('document_only')}
              className={cn(
                "px-3 py-1.5 text-xs rounded border transition-colors",
                mode === 'document_only'
                  ? "bg-blue-100 text-blue-700 border-blue-300"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
              )}
            >
              <FileText className="w-3 h-3 inline mr-1" />
              Document
            </button>
            
            <button
              onClick={() => handleModeChange('dual_canvas')}
              className={cn(
                "px-3 py-1.5 text-xs rounded border transition-colors",
                mode === 'dual_canvas'
                  ? "bg-blue-100 text-blue-700 border-blue-300"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
              )}
            >
              <ArrowLeftRight className="w-3 h-3 inline mr-1" />
              Dual Canvas
            </button>
          </div>

          {/* Cross-Canvas Links Indicator */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowLinkPanel(!showLinkPanel)}
              className={cn(
                "px-3 py-1.5 text-xs rounded border transition-colors",
                showLinkPanel
                  ? "bg-green-100 text-green-700 border-green-300"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
              )}
            >
              <Link2 className="w-3 h-3 inline mr-1" />
              {cross_canvas_links.length} Links
            </button>
          </div>
        </div>
      </div>

      {/* Dual Canvas Controls */}
      {mode === 'dual_canvas' && (
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-center justify-between">
            {/* Active Canvas Selector */}
            <div className="flex items-center space-x-1">
              <span className="text-sm font-medium text-gray-700 mr-3">Active:</span>
              
              <button
                onClick={() => handleActiveCanvasChange('spreadsheet')}
                className={cn(
                  "px-3 py-1.5 text-xs rounded border transition-colors",
                  active_canvas === 'spreadsheet'
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                )}
              >
                <Table className="w-3 h-3 inline mr-1" />
                Spreadsheet
              </button>
              
              <button
                onClick={() => handleActiveCanvasChange('document')}
                className={cn(
                  "px-3 py-1.5 text-xs rounded border transition-colors",
                  active_canvas === 'document'
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                )}
              >
                <FileText className="w-3 h-3 inline mr-1" />
                Document
              </button>
            </div>

            {/* Orchestration Controls */}
            <div className="flex items-center space-x-2">
              <button
                onClick={orchestrateSpreadsheetToDocument}
                disabled={isOrchestrating || !spreadsheet?.data?.length}
                className={cn(
                  "px-3 py-1.5 text-xs rounded border transition-colors flex items-center",
                  isOrchestrating
                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                )}
                title="Generate narrative from spreadsheet data"
              >
                {isOrchestrating ? (
                  <RotateCw className="w-3 h-3 mr-1 animate-spin" />
                ) : (
                  <Zap className="w-3 h-3 mr-1" />
                )}
                Data → Report
              </button>
              
              <button
                onClick={orchestrateDocumentToSpreadsheet}
                disabled={isOrchestrating || !document?.content?.length}
                className={cn(
                  "px-3 py-1.5 text-xs rounded border transition-colors flex items-center",
                  isOrchestrating
                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                )}
                title="Extract data from document content"
              >
                {isOrchestrating ? (
                  <RotateCw className="w-3 h-3 mr-1 animate-spin" />
                ) : (
                  <Bot className="w-3 h-3 mr-1" />
                )}
                Extract Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cross-Canvas Links Panel */}
      {showLinkPanel && (
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
          <div className="text-sm font-medium text-gray-700 mb-2">Cross-Canvas Links</div>
          
          {cross_canvas_links.length === 0 ? (
            <div className="text-xs text-gray-500 text-center py-4">
              No cross-canvas links yet. Use orchestration controls to create connections.
            </div>
          ) : (
            <div className="space-y-2">
              {cross_canvas_links.map((link) => (
                <div
                  key={link.link_id}
                  className="flex items-center justify-between p-2 bg-white rounded border border-gray-200 text-xs"
                >
                  <div className="flex items-center space-x-2">
                    <Link2 className="w-3 h-3 text-blue-500" />
                    <span className="text-gray-600">
                      {link.source.canvas_type} → {link.target.canvas_type}
                    </span>
                    <span className="text-gray-500">({link.relationship})</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={cn(
                      "px-2 py-1 rounded text-xs",
                      link.status === 'synchronized' 
                        ? "bg-green-100 text-green-700"
                        : link.status === 'out_of_sync'
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    )}>
                      {link.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CanvasOrchestrator;
