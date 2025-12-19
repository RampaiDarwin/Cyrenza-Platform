/**
 * Backend Integration Guide for OutputManagement
 * 
 * This file demonstrates how to integrate the outputManagement store
 * with your backend API. Copy these patterns into your components.
 */

import React, { useEffect, useState } from 'react';
import { useOutputManagement } from '@/store/outputManagement';
import { useWorkspace } from '@/store/workspace';
import OutputResultsPanel from '@/components/ai-employee/OutputResultsPanel';

/**
 * Example Component: Outputs Dashboard with Backend Integration
 */
export const OutputsDashboardExample: React.FC = () => {
  const { currentWorkspace } = useWorkspace();
  const {
    outputs,
    isLoading,
    error,
    loadOutputs,
    createOutput,
    updateOutputBackend,
    deleteOutputBackend,
    exportOutput,
    shareOutput,
    generateOutputFromTaskBackend
  } = useOutputManagement();

  const [shareUrl, setShareUrl] = useState<string | null>(null);

  // Load outputs when component mounts or workspace changes
  useEffect(() => {
    if (currentWorkspace?.id) {
      console.log(' Loading outputs for workspace:', currentWorkspace.id);
      loadOutputs(currentWorkspace.id, { refresh: true });
    }
  }, [currentWorkspace?.id, loadOutputs]);

  // ==================== EVENT HANDLERS ====================

  /**
   * Handle output export with backend integration
   */
  const handleExport = async (outputId: string) => {
    if (!currentWorkspace?.id) return;

    try {
      console.log('📡 Exporting output:', outputId);
      
      // Export from backend
      const blob = await exportOutput(outputId, currentWorkspace.id, 'pdf');
      
      // Create download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `output-${outputId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      console.log(' Output exported successfully');
    } catch (error) {
      console.error(' Export failed:', error);
      alert('Failed to export output. Please try again.');
    }
  };

  /**
   * Handle output sharing with backend integration
   */
  const handleShare = async (outputId: string) => {
    if (!currentWorkspace?.id) return;

    try {
      console.log('📡 Sharing output:', outputId);
      
      // Create shareable link via backend
      const shareData = await shareOutput(outputId, currentWorkspace.id, {
        expiresIn: '30d',
        // allowDownload: true // Add this option to outputs service interface
      });
      
      setShareUrl(shareData.shareUrl);
      
      // Copy to clipboard
      await navigator.clipboard.writeText(shareData.shareUrl);
      
      console.log(' Output shared successfully:', shareData.shareUrl);
      alert('Share link copied to clipboard!');
      
    } catch (error) {
      console.error(' Share failed:', error);
      alert('Failed to create share link. Please try again.');
    }
  };

  /**
   * Handle creating new output
   */
  const handleCreateOutput = async () => {
    if (!currentWorkspace?.id) return;

    try {
      const newOutput = await createOutput({
        title: 'New Analysis Report',
        type: 'pdf',
        content: '# New Report\n\nThis is a new analysis report...',
        summary: 'A comprehensive new analysis report',
        status: 'draft',
        metadata: {
          confidence: 85,
          quality: 'high',
          wordCount: 150
        },
        canShare: true,
        canExport: true,
        tags: ['analysis', 'new'],
        toolsUsed: ['AI Assistant']
      }, currentWorkspace.id);

      console.log(' New output created:', newOutput.id);
      alert('New output created successfully!');
      
    } catch (error) {
      console.error(' Create failed:', error);
      alert('Failed to create output. Please try again.');
    }
  };

  /**
   * Handle generating output from completed task
   */
  const handleGenerateFromTask = async (taskId: string) => {
    if (!currentWorkspace?.id) return;

    try {
      console.log('📡 Generating output from task:', taskId);
      
      const generatedOutput = await generateOutputFromTaskBackend(taskId, currentWorkspace.id);
      
      console.log(' Output generated from task:', generatedOutput.id);
      alert(`Output "${generatedOutput.title}" generated successfully!`);
      
    } catch (error) {
      console.error(' Generation failed:', error);
      alert('Failed to generate output from task. Please try again.');
    }
  };

  /**
   * Handle updating output status
   */
  const handleUpdateStatus = async (outputId: string, status: 'draft' | 'final' | 'review') => {
    if (!currentWorkspace?.id) return;

    try {
      await updateOutputBackend(outputId, { status }, currentWorkspace.id);
      console.log(' Output status updated:', { outputId, status });
    } catch (error) {
      console.error(' Update failed:', error);
      alert('Failed to update output. Please try again.');
    }
  };

  /**
   * Handle deleting output
   */
  const handleDelete = async (outputId: string) => {
    if (!currentWorkspace?.id) return;
    if (!confirm('Are you sure you want to delete this output?')) return;

    try {
      await deleteOutputBackend(outputId, currentWorkspace.id);
      console.log(' Output deleted:', outputId);
    } catch (error) {
      console.error(' Delete failed:', error);
      alert('Failed to delete output. Please try again.');
    }
  };

  /**
   * Handle refreshing outputs
   */
  const handleRefresh = async () => {
    if (!currentWorkspace?.id) return;
    
    try {
      await loadOutputs(currentWorkspace.id, { refresh: true });
      console.log(' Outputs refreshed');
    } catch (error) {
      console.error(' Refresh failed:', error);
    }
  };

  // ==================== RENDER ====================

  if (!currentWorkspace) {
    return (
      <div className="flex items-center justify-center p-8 text-gray-500">
        <div className="text-center">
          <div className="text-lg mb-2">No Workspace Selected</div>
          <div className="text-sm">Please select a workspace to view outputs.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">AI Generated Outputs</h2>
          <p className="text-sm text-gray-600">
            Workspace: {currentWorkspace.name} • {outputs.length} outputs
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
          >
            {isLoading ? 'Loading...' : 'Refresh'}
          </button>
          
          <button
            onClick={handleCreateOutput}
            disabled={isLoading}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            Create Output
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2 text-red-800">
            <div className="font-medium">Backend Error</div>
          </div>
          <div className="text-sm text-red-700 mt-1">{error}</div>
          <button
            onClick={handleRefresh}
            className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Demo Task Generation */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="font-medium text-blue-800 mb-2">Demo: Generate Output from Task</div>
        <div className="text-sm text-blue-700 mb-3">
          Simulate generating an output from a completed task.
        </div>
        <button
          onClick={() => handleGenerateFromTask('demo-task-123')}
          disabled={isLoading}
          className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          Generate from Demo Task
        </button>
      </div>

      {/* Outputs Panel - Note: Update OutputResultsPanel to support backend props */}
      <OutputResultsPanel
        outputs={outputs}
        onExport={handleExport}
        onShare={handleShare}
        onViewFull={(output: any) => {
          console.log('View full output:', output.id);
          // Implement full view modal
        }}
      />
      
      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex items-center justify-center p-8">
          <div className="flex items-center gap-3 text-gray-600">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
            <span>Loading outputs...</span>
          </div>
        </div>
      )}

      {/* Status Update Examples */}
      {outputs.length > 0 && (
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="font-medium text-gray-800 mb-2">Quick Actions</div>
          <div className="space-y-2">
            {outputs.slice(0, 3).map((output) => (
              <div key={output.id} className="flex items-center justify-between p-2 bg-white rounded border">
                <div className="text-sm">
                  <div className="font-medium">{output.title}</div>
                  <div className="text-gray-600">Status: {output.status}</div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleUpdateStatus(output.id, 'final')}
                    className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200"
                  >
                    Mark Final
                  </button>
                  <button
                    onClick={() => handleDelete(output.id)}
                    className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Share URL Display */}
      {shareUrl && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="font-medium text-green-800 mb-2">Share Link Created</div>
          <div className="text-sm text-green-700 mb-2">
            The following link has been copied to your clipboard:
          </div>
          <div className="p-2 bg-white border rounded text-sm font-mono break-all">
            {shareUrl}
          </div>
          <button
            onClick={() => setShareUrl(null)}
            className="mt-2 text-sm text-green-600 hover:text-green-800 underline"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};

/**
 * Integration Patterns Summary:
 * 
 * 1. **Load Outputs**: useEffect + loadOutputs(workspaceId)
 * 2. **Create Output**: createOutput(data, workspaceId)
 * 3. **Update Output**: updateOutputBackend(id, updates, workspaceId)  
 * 4. **Delete Output**: deleteOutputBackend(id, workspaceId)
 * 5. **Export Output**: exportOutput(id, workspaceId, format)
 * 6. **Share Output**: shareOutput(id, workspaceId, options)
 * 7. **Generate from Task**: generateOutputFromTaskBackend(taskId, workspaceId)
 * 8. **Error Handling**: Check error state and provide user feedback
 * 9. **Loading States**: Use isLoading for UI feedback
 * 10. **Workspace Context**: Always pass currentWorkspace.id
 */
