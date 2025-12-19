/**
 * Canvas Action Demo Component
 * 
 * Demonstrates the new Table Canvas and Document Canvas specific actions
 * in the UI Action Protocol system.
 */

import React, { useState, useEffect } from 'react';
import { useUIActions } from '@/hooks/useUIActions';

interface CanvasActionDemoProps {
  className?: string;
}

export const CanvasActionDemo: React.FC<CanvasActionDemoProps> = ({ className = '' }) => {
  const [selectedCanvas, setSelectedCanvas] = useState<'table' | 'document'>('table');
  const [lastActionResult, setLastActionResult] = useState<string>('');
  
  const {
    createTableCanvasRow,
    updateTableCanvasCell,
    addTableCanvasColumn,
    filterTableCanvas,
    sortTableCanvas,
    createDocumentCanvasBlock,
    updateDocumentCanvasBlock,
    exportCanvas
  } = useUIActions({
    onActionComplete: (response) => {
      setLastActionResult(` Action completed: ${response.actionId}`);
    },
    onError: (error, actionId) => {
      setLastActionResult(` Error in ${actionId}: ${error}`);
    }
  });

  // Clear result after 3 seconds
  useEffect(() => {
    if (lastActionResult) {
      const timer = setTimeout(() => setLastActionResult(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastActionResult]);

  const handleTableActions = {
    createRow: async () => {
      await createTableCanvasRow('demo-table-canvas', {
        name: 'New Project',
        status: 'In Progress',
        priority: 'High',
        dueDate: '2025-12-31'
      }, 'bottom');
    },

    updateCell: async () => {
      await updateTableCanvasCell('demo-table-canvas', 'row-1', 'status', 'Completed', {
        highlightCell: true,
        animate: true,
        showFormula: false
      });
    },

    addColumn: async () => {
      await addTableCanvasColumn('demo-table-canvas', 'Budget', 'currency', {
        position: 'right',
        defaultValue: 0,
        animate: true
      });
    },

    filterRows: async () => {
      await filterTableCanvas('demo-table-canvas', [
        {
          columnId: 'status',
          operator: 'equals',
          value: 'In Progress'
        }
      ], {
        highlightResults: true,
        showFilterSummary: true,
        animate: true
      });
    },

    sortByPriority: async () => {
      await sortTableCanvas('demo-table-canvas', [
        {
          columnId: 'priority',
          direction: 'desc'
        },
        {
          columnId: 'dueDate',
          direction: 'asc'
        }
      ], {
        highlightChanges: true,
        animate: true
      });
    }
  };

  const handleDocumentActions = {
    createHeading: async () => {
      await createDocumentCanvasBlock('demo-document-canvas', 'heading', 'New Section', 'bottom', {
        fontSize: '24px',
        color: '#1f2937',
        alignment: 'left'
      });
    },

    createParagraph: async () => {
      await createDocumentCanvasBlock('demo-document-canvas', 'paragraph', 
        'This is a new paragraph created by the AI Employee to provide additional context and information.', 
        'bottom'
      );
    },

    createList: async () => {
      await createDocumentCanvasBlock('demo-document-canvas', 'list', 
        '• First item\n• Second item\n• Third item', 
        'bottom'
      );
    },

    createCodeBlock: async () => {
      await createDocumentCanvasBlock('demo-document-canvas', 'code', 
        'const example = "Hello, World!";\nconsole.log(example);', 
        'bottom',
        {
          backgroundColor: '#f3f4f6',
          color: '#374151'
        }
      );
    },

    updateBlock: async () => {
      await updateDocumentCanvasBlock('demo-document-canvas', 'block-1', {
        content: 'Updated content with AI-generated insights and analysis.',
        style: {
          fontWeight: 'bold',
          color: '#059669'
        },
        highlightChanges: true,
        animate: true
      });
    }
  };

  const handleExportCanvas = async () => {
    const format = selectedCanvas === 'table' ? 'excel' : 'pdf';
    await exportCanvas(`demo-${selectedCanvas}-canvas`, format, {
      includeAIInsights: true,
      fileName: `${selectedCanvas}-export-${Date.now()}`,
      showProgress: true
    });
  };

  return (
    <div className={`canvas-action-demo bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Canvas Action Protocol Demo
        </h2>
        <p className="text-gray-600 text-sm">
          Demonstrate AI Employee canvas manipulation capabilities for Table and Document canvases.
        </p>
      </div>

      {/* Canvas Type Selector */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSelectedCanvas('table')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              selectedCanvas === 'table'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            📊 Table Canvas
          </button>
          <button
            onClick={() => setSelectedCanvas('document')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              selectedCanvas === 'document'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            📝 Document Canvas
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-4">
        {selectedCanvas === 'table' && (
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Table Canvas Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleTableActions.createRow}
                className="p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm text-gray-900">Add Row</div>
                <div className="text-xs text-gray-500">Create new table row</div>
              </button>
              
              <button
                onClick={handleTableActions.updateCell}
                className="p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm text-gray-900">Update Cell</div>
                <div className="text-xs text-gray-500">Modify cell value</div>
              </button>
              
              <button
                onClick={handleTableActions.addColumn}
                className="p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm text-gray-900">Add Column</div>
                <div className="text-xs text-gray-500">Add new currency column</div>
              </button>
              
              <button
                onClick={handleTableActions.filterRows}
                className="p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm text-gray-900">Filter Data</div>
                <div className="text-xs text-gray-500">Show in-progress items</div>
              </button>
              
              <button
                onClick={handleTableActions.sortByPriority}
                className="p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm text-gray-900">Sort Data</div>
                <div className="text-xs text-gray-500">Sort by priority & date</div>
              </button>
            </div>
          </div>
        )}

        {selectedCanvas === 'document' && (
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Document Canvas Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleDocumentActions.createHeading}
                className="p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm text-gray-900">Add Heading</div>
                <div className="text-xs text-gray-500">Create section header</div>
              </button>
              
              <button
                onClick={handleDocumentActions.createParagraph}
                className="p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm text-gray-900">Add Paragraph</div>
                <div className="text-xs text-gray-500">Insert text content</div>
              </button>
              
              <button
                onClick={handleDocumentActions.createList}
                className="p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm text-gray-900">Add List</div>
                <div className="text-xs text-gray-500">Create bullet list</div>
              </button>
              
              <button
                onClick={handleDocumentActions.createCodeBlock}
                className="p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm text-gray-900">Add Code</div>
                <div className="text-xs text-gray-500">Insert code block</div>
              </button>
              
              <button
                onClick={handleDocumentActions.updateBlock}
                className="p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm text-gray-900">Update Block</div>
                <div className="text-xs text-gray-500">Modify existing content</div>
              </button>
            </div>
          </div>
        )}

        {/* Export Action */}
        <div className="pt-4 border-t border-gray-200">
          <button
            onClick={handleExportCanvas}
            className="w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <div className="font-medium text-sm">
              📤 Export {selectedCanvas === 'table' ? 'Excel' : 'PDF'}
            </div>
            <div className="text-xs opacity-90">
              Export with AI insights included
            </div>
          </button>
        </div>
      </div>

      {/* Action Result Display */}
      {lastActionResult && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="text-sm text-blue-800">
            {lastActionResult}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">How it works:</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• AI Employees can trigger these actions via the backend API</li>
          <li>• Actions are dispatched through the UI Action Protocol</li>
          <li>• React components listen for custom events to update the UI</li>
          <li>• All actions include animations and visual feedback</li>
          <li>• Table and Document canvases have specialized action types</li>
        </ul>
      </div>
    </div>
  );
};

export default CanvasActionDemo;
