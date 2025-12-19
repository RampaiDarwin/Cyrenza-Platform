// Enhanced Projects View with Dual-Canvas System
import React, { useState, useEffect } from 'react';
import { useCanvasStore } from '@/stores/canvasStore';
import CanvasOrchestrator from './CanvasOrchestrator';
import { TableCanvas } from '@/components/workspace/TableCanvas';
import { DocumentCanvas } from '@/components/workspace/DocumentCanvas';
import { cn } from '@/lib/utils';
import type { CanvasMode, CanvasType } from '@/types/canvas';

const EnhancedProjectsView: React.FC = () => {
  const {
    mode,
    active_canvas,
    loading,
    error,
    initializeWorkspace,
    industry,
    industry_confidence
  } = useCanvasStore();

  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize the workspace on component mount
  useEffect(() => {
    const initializeCanvasWorkspace = async () => {
      if (isInitialized) return;

      const workspaceId = `project_${Date.now()}`;
      const context = {
        workspace_name: 'Cyrenza Canvas Project',
        files: ['data.xlsx', 'report.docx'],
        user_activity: 'business_analysis',
        project_type: 'business_intelligence'
      };

      try {
        await initializeWorkspace(workspaceId, context);
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize canvas workspace:', error);
      }
    };

    initializeCanvasWorkspace();
  }, [initializeWorkspace, isInitialized]);

  const handleModeChange = (_newMode: CanvasMode) => {
    // Mode change handled by store
  };

  const handleActiveCanvasChange = (_canvas: CanvasType) => {
    // Active canvas change handled by store
  };

  const renderCanvasContent = () => {
    if (loading) {
      return (
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <div className="text-gray-600">Initializing Canvas System...</div>
            <div className="text-sm text-gray-500 mt-1">
              Setting up AI employees and industry templates
            </div>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center text-red-600">
            <div className="text-lg mb-2"> Canvas System Error</div>
            <div className="text-sm">{error}</div>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    switch (mode) {
      case 'spreadsheet_only':
        return (
          <div className="flex-1 bg-white">
            <TableCanvas />
          </div>
        );

      case 'document_only':
        return (
          <div className="flex-1 bg-white">
            <DocumentCanvas />
          </div>
        );

      case 'dual_canvas':
        return (
          <div className="flex-1 flex">
            {/* Spreadsheet Canvas */}
            <div className={cn(
              "transition-all duration-300 border-r border-gray-200",
              active_canvas === 'spreadsheet' ? "flex-1" : "w-1/2"
            )}>
              <div className={cn(
                "h-full",
                active_canvas === 'spreadsheet' ? "ring-2 ring-blue-500" : ""
              )}>
                <TableCanvas />
              </div>
            </div>

            {/* Document Canvas */}
            <div className={cn(
              "transition-all duration-300",
              active_canvas === 'document' ? "flex-1" : "w-1/2"
            )}>
              <div className={cn(
                "h-full",
                active_canvas === 'document' ? "ring-2 ring-blue-500" : ""
              )}>
                <DocumentCanvas />
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center text-gray-600">
              <div className="text-lg mb-2"> Cyrenza Canvas System</div>
              <div className="text-sm">Select a canvas mode to get started</div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Industry Detection Banner */}
      {isInitialized && industry && (
        <div className="bg-blue-50 border-b border-blue-200 px-4 py-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <span className="text-blue-700 font-medium">
                Industry Detected: {industry.charAt(0).toUpperCase() + industry.slice(1)}
              </span>
              <span className="text-blue-600">
                ({Math.round(industry_confidence * 100)}% confidence)
              </span>
            </div>
            <div className="text-blue-600 text-xs">
              AI employees and templates optimized for {industry} industry
            </div>
          </div>
        </div>
      )}

      {/* Canvas Orchestrator */}
      <CanvasOrchestrator 
        onModeChange={handleModeChange}
        onActiveCanvasChange={handleActiveCanvasChange}
      />

      {/* Canvas Content */}
      {renderCanvasContent()}

      {/* Footer Information */}
      {isInitialized && (
        <div className="border-t border-gray-200 bg-gray-50 px-4 py-2">
          <div className="flex items-center justify-between text-xs text-gray-600">
            <div className="flex items-center space-x-4">
              <span>Cyrenza Canvas System v2.0</span>
              <span>Mode: {mode.replace('_', ' ').toUpperCase()}</span>
              {mode === 'dual_canvas' && (
                <span>Active: {active_canvas.toUpperCase()}</span>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <span>Industry: {industry}</span>
              <span>AI-Enhanced</span>
              <span className="text-green-600">● Online</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedProjectsView;
