/**
 * React Hook for UI Action Dispatcher
 * 
 * Provides React components with easy access to the UI Action Protocol system.
 * Handles action execution, state management, and cleanup.
 */

import { useEffect, useCallback, useState, useRef } from 'react';
import { uiActionDispatcher } from '@/services/ui-action-dispatcher';
import type { 
  AnyUIAction, 
  ActionResponse, 
  ActionBatch, 
  ActionExecutionContext 
} from '@/types/ui-actions';

// ==================== HOOK TYPES ====================

interface UseUIActionsOptions {
  context?: ActionExecutionContext;
  autoCleanup?: boolean;
  onActionComplete?: (response: ActionResponse) => void;
  onError?: (error: string, actionId: string) => void;
}

interface UseUIActionsReturn {
  // Core execution methods
  executeAction: (action: AnyUIAction) => Promise<ActionResponse>;
  executeBatch: (batch: ActionBatch) => Promise<ActionResponse[]>;
  
  // State
  isExecuting: boolean;
  lastResponse: ActionResponse | null;
  executionHistory: Array<{ action: AnyUIAction; response: ActionResponse }>;
  
  // Utility methods
  clearHistory: () => void;
  setContext: (context: ActionExecutionContext) => void;
  
  // Queue management methods
  queueAction: (action: AnyUIAction) => void;
  clearQueue: () => void;
  getQueueStatus: () => { length: number; isProcessing: boolean };
  
  // Quick action helpers
  highlightText: (targetId: string, text: string, color?: string) => Promise<ActionResponse>;
  showCitation: (targetId: string, text: string, source: string, url?: string) => Promise<ActionResponse>;
  showNotification: (title: string, message: string, type?: 'success' | 'warning' | 'error' | 'info') => Promise<ActionResponse>;
  scrollToElement: (targetId: string, highlight?: boolean) => Promise<ActionResponse>;
  showModal: (title: string, content: string, size?: 'small' | 'medium' | 'large') => Promise<ActionResponse>;
  
  // Workspace action helpers
  createWikiPage: (projectId: string, title: string, content: string, options?: {
    template?: string;
    tags?: string[];
    parentPageId?: string;
    openAfterCreate?: boolean;
  }) => Promise<ActionResponse>;
  
  // Table Canvas specific helpers
  createTableCanvasRow: (canvasId: string, rowData: Record<string, any>, position?: 'top' | 'bottom' | number) => Promise<ActionResponse>;
  updateTableCanvasCell: (canvasId: string, rowId: string, columnId: string, value: any, options?: {
    highlightCell?: boolean;
    animate?: boolean;
    showFormula?: boolean;
  }) => Promise<ActionResponse>;
  addTableCanvasColumn: (canvasId: string, columnName: string, columnType: 'text' | 'number' | 'date' | 'currency' | 'percentage' | 'formula' | 'select', options?: {
    position?: 'left' | 'right' | number;
    defaultValue?: any;
    formula?: string;
    selectOptions?: string[];
    animate?: boolean;
  }) => Promise<ActionResponse>;
  filterTableCanvas: (canvasId: string, filters: Array<{
    columnId: string;
    operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'is_empty' | 'is_not_empty';
    value: any;
  }>, options?: {
    highlightResults?: boolean;
    showFilterSummary?: boolean;
    animate?: boolean;
  }) => Promise<ActionResponse>;
  sortTableCanvas: (canvasId: string, sortBy: Array<{
    columnId: string;
    direction: 'asc' | 'desc';
  }>, options?: {
    highlightChanges?: boolean;
    animate?: boolean;
  }) => Promise<ActionResponse>;
  
  // Document Canvas specific helpers
  createDocumentCanvasBlock: (canvasId: string, blockType: 'heading' | 'paragraph' | 'list' | 'quote' | 'code' | 'table' | 'image' | 'embed' | 'ai_insight', content: string | any, position?: 'top' | 'bottom' | number, style?: {
    fontSize?: string;
    color?: string;
    backgroundColor?: string;
    alignment?: 'left' | 'center' | 'right' | 'justify';
  }) => Promise<ActionResponse>;
  updateDocumentCanvasBlock: (canvasId: string, blockId: string, updates: {
    content?: string | any;
    style?: Record<string, any>;
    highlightChanges?: boolean;
    animate?: boolean;
  }) => Promise<ActionResponse>;
  
  // Canvas export helper
  exportCanvas: (canvasId: string, format: 'pdf' | 'excel' | 'csv' | 'markdown' | 'json', options?: {
    includeAIInsights?: boolean;
    fileName?: string;
    showProgress?: boolean;
  }) => Promise<ActionResponse>;
  
  // Legacy canvas helper (kept for compatibility)
  createCanvasBlock: (canvasId: string, blockType: 'text' | 'table' | 'chart' | 'image' | 'embed' | 'ai_output' | 'task_list', position: { x: number; y: number }, content: any, options?: {
    size?: { width: number; height: number };
    style?: Record<string, any>;
    animate?: boolean;
  }) => Promise<ActionResponse>;
  
  createTask: (projectId: string, title: string, options?: {
    description?: string;
    assignedTo?: string;
    dueDate?: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    status?: 'todo' | 'in_progress' | 'review' | 'completed';
    tags?: string[];
    aiGenerated?: boolean;
    openAfterCreate?: boolean;
  }) => Promise<ActionResponse>;
  
  updateTaskStatus: (taskId: string, status: 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked', options?: {
    comment?: string;
    assignedTo?: string;
    animate?: boolean;
    showNotification?: boolean;
  }) => Promise<ActionResponse>;
  
  showAIEmployeeActivity: (employeeId: string, activityType: 'working' | 'completed' | 'error' | 'waiting', message: string, options?: {
    progress?: number;
    duration?: number;
    showInWorkspace?: boolean;
    actions?: Array<{ label: string; action: AnyUIAction }>;
  }) => Promise<ActionResponse>;
  
  navigateToProject: (projectId: string, options?: {
    viewType?: 'canvas' | 'tasks' | 'wiki' | 'overview';
    highlightElements?: string[];
    openInNewTab?: boolean;
  }) => Promise<ActionResponse>;
  
  createTaskFromInsight: (projectId: string, title: string, description: string, options?: {
    sourceInsightId?: string;
    suggestedAssignee?: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    dueDate?: string;
    aiConfidence?: number;
    showInTaskPanel?: boolean;
  }) => Promise<ActionResponse>;
}

// ==================== MAIN HOOK ====================

export function useUIActions(options: UseUIActionsOptions = {}): UseUIActionsReturn {
  const {
    context,
    autoCleanup = true,
    onActionComplete,
    onError
  } = options;

  // State
  const [isExecuting, setIsExecuting] = useState(false);
  const [lastResponse, setLastResponse] = useState<ActionResponse | null>(null);
  const [executionHistory, setExecutionHistory] = useState<Array<{ action: AnyUIAction; response: ActionResponse }>>([]);
  
  // Refs for stable callbacks
  const actionCompleteRef = useRef(onActionComplete);
  const errorRef = useRef(onError);
  
  // Update refs when callbacks change
  useEffect(() => {
    actionCompleteRef.current = onActionComplete;
    errorRef.current = onError;
  }, [onActionComplete, onError]);

  // Set context on mount and when it changes
  useEffect(() => {
    if (context) {
      uiActionDispatcher.setContext(context);
    }
  }, [context]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (autoCleanup) {
        // Remove any active listeners
        // Clear any active UI elements created by actions
        document.querySelectorAll('[data-action-id]').forEach(element => {
          element.remove();
        });
      }
    };
  }, [autoCleanup]);

  // ==================== CORE METHODS ====================

  const executeAction = useCallback(async (action: AnyUIAction): Promise<ActionResponse> => {
    setIsExecuting(true);
    
    try {
      console.log('🎬 Hook executing action:', { type: action.type, id: action.id });
      
      const response = await uiActionDispatcher.executeAction(action);
      
      // Update local state
      setLastResponse(response);
      setExecutionHistory(prev => [...prev, { action, response }]);
      
      // Call completion callback
      if (actionCompleteRef.current) {
        actionCompleteRef.current(response);
      }
      
      // Call error callback if action failed
      if (!response.success && errorRef.current) {
        errorRef.current(response.error || 'Unknown error', action.id);
      }
      
      return response;
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(' Hook action execution failed:', errorMessage);
      
      if (errorRef.current) {
        errorRef.current(errorMessage, action.id);
      }
      
      // Create error response
      const errorResponse: ActionResponse = {
        actionId: action.id,
        success: false,
        error: errorMessage,
        timestamp: Date.now()
      };
      
      setLastResponse(errorResponse);
      return errorResponse;
      
    } finally {
      setIsExecuting(false);
    }
  }, []);

  const executeBatch = useCallback(async (batch: ActionBatch): Promise<ActionResponse[]> => {
    setIsExecuting(true);
    
    try {
      console.log('🎬 Hook executing batch:', { batchId: batch.batchId, actionCount: batch.actions.length });
      
      const responses = await uiActionDispatcher.executeBatch(batch);
      
      // Update history with all actions
      responses.forEach((response, index) => {
        const action = batch.actions[index] as AnyUIAction;
        setExecutionHistory(prev => [...prev, { action, response }]);
        
        if (actionCompleteRef.current) {
          actionCompleteRef.current(response);
        }
        
        if (!response.success && errorRef.current) {
          errorRef.current(response.error || 'Unknown error', action.id);
        }
      });
      
      // Set last response to the final one
      if (responses.length > 0) {
        setLastResponse(responses[responses.length - 1]);
      }
      
      return responses;
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(' Hook batch execution failed:', errorMessage);
      
      if (errorRef.current) {
        errorRef.current(errorMessage, batch.batchId);
      }
      
      return [];
      
    } finally {
      setIsExecuting(false);
    }
  }, []);

  // ==================== UTILITY METHODS ====================

  const clearHistory = useCallback(() => {
    setExecutionHistory([]);
    setLastResponse(null);
    uiActionDispatcher.clearHistory();
  }, []);

  const setContext = useCallback((newContext: ActionExecutionContext) => {
    uiActionDispatcher.setContext(newContext);
  }, []);

  // ==================== QUEUE MANAGEMENT METHODS ====================

  const queueAction = useCallback((action: AnyUIAction) => {
    uiActionDispatcher.queueAction(action);
  }, []);

  const clearQueue = useCallback(() => {
    uiActionDispatcher.clearQueue();
  }, []);

  const getQueueStatus = useCallback(() => {
    return uiActionDispatcher.getQueueStatus();
  }, []);

  // ==================== QUICK ACTION HELPERS ====================

  const highlightText = useCallback(async (
    targetId: string, 
    text: string, 
    color: string = 'yellow'
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `highlight-${Date.now()}`,
      type: 'highlight_text',
      data: {
        targetId,
        text,
        color: color as any
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const showCitation = useCallback(async (
    targetId: string, 
    text: string, 
    source: string, 
    url?: string
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `citation-${Date.now()}`,
      type: 'show_citation',
      data: {
        targetId,
        citationId: `cite-${Date.now()}`,
        text,
        source,
        url,
        position: 'bottom' as const
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const showNotification = useCallback(async (
    title: string, 
    message: string, 
    type: 'success' | 'warning' | 'error' | 'info' = 'info'
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `notification-${Date.now()}`,
      type: 'show_notification',
      data: {
        title,
        message,
        type,
        position: 'top-right' as const,
        duration: 5000
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const scrollToElement = useCallback(async (
    targetId: string, 
    highlight: boolean = true
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `scroll-${Date.now()}`,
      type: 'scroll_to_section',
      data: {
        targetId,
        behavior: 'smooth' as const,
        highlight
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const showModal = useCallback(async (
    title: string, 
    content: string, 
    size: 'small' | 'medium' | 'large' = 'medium'
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `modal-${Date.now()}`,
      type: 'show_modal',
      data: {
        modalId: `modal-${Date.now()}`,
        title,
        content,
        size,
        closable: true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  // ==================== WORKSPACE ACTION HELPERS ====================

  const createWikiPage = useCallback(async (
    projectId: string,
    title: string,
    content: string,
    options?: {
      template?: string;
      tags?: string[];
      parentPageId?: string;
      openAfterCreate?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `wiki-page-${Date.now()}`,
      type: 'create_wiki_page',
      data: {
        projectId,
        title,
        content,
        template: options?.template,
        tags: options?.tags,
        parentPageId: options?.parentPageId,
        openAfterCreate: options?.openAfterCreate ?? true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  // ==================== TABLE CANVAS HELPERS ====================

  const createTableCanvasRow = useCallback(async (
    canvasId: string,
    rowData: Record<string, any>,
    position?: 'top' | 'bottom' | number
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `table-row-${Date.now()}`,
      type: 'create_table_canvas_row',
      data: {
        canvasId,
        rowData,
        position: position || 'bottom'
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const updateTableCanvasCell = useCallback(async (
    canvasId: string,
    rowId: string,
    columnId: string,
    value: any,
    options?: {
      highlightCell?: boolean;
      animate?: boolean;
      showFormula?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `table-cell-${Date.now()}`,
      type: 'update_table_canvas_cell',
      data: {
        canvasId,
        rowId,
        columnId,
        value,
        highlightCell: options?.highlightCell ?? true,
        animate: options?.animate ?? true,
        showFormula: options?.showFormula ?? false
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const addTableCanvasColumn = useCallback(async (
    canvasId: string,
    columnName: string,
    columnType: 'text' | 'number' | 'date' | 'currency' | 'percentage' | 'formula' | 'select',
    options?: {
      position?: 'left' | 'right' | number;
      defaultValue?: any;
      formula?: string;
      selectOptions?: string[];
      animate?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `table-column-${Date.now()}`,
      type: 'add_table_canvas_column',
      data: {
        canvasId,
        columnName,
        columnType,
        position: options?.position || 'right',
        defaultValue: options?.defaultValue,
        formula: options?.formula,
        options: options?.selectOptions,
        animate: options?.animate ?? true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const filterTableCanvas = useCallback(async (
    canvasId: string,
    filters: Array<{
      columnId: string;
      operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'is_empty' | 'is_not_empty';
      value: any;
    }>,
    options?: {
      highlightResults?: boolean;
      showFilterSummary?: boolean;
      animate?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `table-filter-${Date.now()}`,
      type: 'filter_table_canvas',
      data: {
        canvasId,
        filters,
        highlightResults: options?.highlightResults ?? true,
        showFilterSummary: options?.showFilterSummary ?? true,
        animate: options?.animate ?? true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const sortTableCanvas = useCallback(async (
    canvasId: string,
    sortBy: Array<{
      columnId: string;
      direction: 'asc' | 'desc';
    }>,
    options?: {
      highlightChanges?: boolean;
      animate?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `table-sort-${Date.now()}`,
      type: 'sort_table_canvas',
      data: {
        canvasId,
        sortBy,
        highlightChanges: options?.highlightChanges ?? true,
        animate: options?.animate ?? true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  // ==================== DOCUMENT CANVAS HELPERS ====================

  const createDocumentCanvasBlock = useCallback(async (
    canvasId: string,
    blockType: 'heading' | 'paragraph' | 'list' | 'quote' | 'code' | 'table' | 'image' | 'embed' | 'ai_insight',
    content: string | any,
    position?: 'top' | 'bottom' | number,
    style?: {
      fontSize?: string;
      color?: string;
      backgroundColor?: string;
      alignment?: 'left' | 'center' | 'right' | 'justify';
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `document-block-${Date.now()}`,
      type: 'create_document_canvas_block',
      data: {
        canvasId,
        blockType,
        content,
        position: position || 'bottom',
        style,
        animate: true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const updateDocumentCanvasBlock = useCallback(async (
    canvasId: string,
    blockId: string,
    updates: {
      content?: string | any;
      style?: Record<string, any>;
      highlightChanges?: boolean;
      animate?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `document-update-${Date.now()}`,
      type: 'update_document_canvas_block',
      data: {
        canvasId,
        blockId,
        content: updates.content,
        style: updates.style,
        highlightChanges: updates.highlightChanges ?? true,
        animate: updates.animate ?? true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  // ==================== CANVAS EXPORT HELPER ====================

  const exportCanvas = useCallback(async (
    canvasId: string,
    format: 'pdf' | 'excel' | 'csv' | 'markdown' | 'json',
    options?: {
      includeAIInsights?: boolean;
      fileName?: string;
      showProgress?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `canvas-export-${Date.now()}`,
      type: 'export_canvas',
      data: {
        canvasId,
        format,
        includeAIInsights: options?.includeAIInsights ?? false,
        fileName: options?.fileName,
        showProgress: options?.showProgress ?? true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  // ==================== LEGACY CANVAS HELPER (for compatibility) ====================

  const createCanvasBlock = useCallback(async (
    canvasId: string,
    blockType: 'text' | 'table' | 'chart' | 'image' | 'embed' | 'ai_output' | 'task_list',
    _position: { x: number; y: number }, // Keep for interface compatibility but not used
    content: any,
    _options?: {  // Keep for interface compatibility but not used
      size?: { width: number; height: number };
      style?: Record<string, any>;
      animate?: boolean;
    }
  ): Promise<ActionResponse> => {
    // This is kept for compatibility but redirects to appropriate canvas-specific methods
    if (blockType === 'table') {
      return createTableCanvasRow(canvasId, content, 'bottom');
    } else {
      return createDocumentCanvasBlock(canvasId, 'paragraph', content.toString(), 'bottom');
    }
  }, [createTableCanvasRow, createDocumentCanvasBlock]);

  const createTask = useCallback(async (
    projectId: string,
    title: string,
    options?: {
      description?: string;
      assignedTo?: string;
      dueDate?: string;
      priority?: 'low' | 'medium' | 'high' | 'critical';
      status?: 'todo' | 'in_progress' | 'review' | 'completed';
      tags?: string[];
      aiGenerated?: boolean;
      openAfterCreate?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `task-${Date.now()}`,
      type: 'create_task',
      data: {
        projectId,
        title,
        description: options?.description,
        assignedTo: options?.assignedTo,
        dueDate: options?.dueDate,
        priority: options?.priority ?? 'medium',
        status: options?.status ?? 'todo',
        tags: options?.tags,
        aiGenerated: options?.aiGenerated ?? false,
        openAfterCreate: options?.openAfterCreate ?? true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const updateTaskStatus = useCallback(async (
    taskId: string,
    status: 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked',
    options?: {
      comment?: string;
      assignedTo?: string;
      animate?: boolean;
      showNotification?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `task-status-${Date.now()}`,
      type: 'update_task_status',
      data: {
        taskId,
        status,
        comment: options?.comment,
        assignedTo: options?.assignedTo,
        animate: options?.animate ?? true,
        showNotification: options?.showNotification ?? true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const showAIEmployeeActivity = useCallback(async (
    employeeId: string,
    activityType: 'working' | 'completed' | 'error' | 'waiting',
    message: string,
    options?: {
      progress?: number;
      duration?: number;
      showInWorkspace?: boolean;
      actions?: Array<{ label: string; action: AnyUIAction }>;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `ai-activity-${Date.now()}`,
      type: 'show_ai_employee_activity',
      data: {
        employeeId,
        activityType,
        message,
        progress: options?.progress,
        duration: options?.duration,
        showInWorkspace: options?.showInWorkspace ?? true,
        actions: options?.actions
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const navigateToProject = useCallback(async (
    projectId: string,
    options?: {
      viewType?: 'canvas' | 'tasks' | 'wiki' | 'overview';
      highlightElements?: string[];
      openInNewTab?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `navigate-${Date.now()}`,
      type: 'navigate_to_project',
      data: {
        projectId,
        viewType: options?.viewType,
        highlightElements: options?.highlightElements,
        openInNewTab: options?.openInNewTab ?? false
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  const createTaskFromInsight = useCallback(async (
    projectId: string,
    title: string,
    description: string,
    options?: {
      sourceInsightId?: string;
      suggestedAssignee?: string;
      priority?: 'low' | 'medium' | 'high' | 'critical';
      dueDate?: string;
      aiConfidence?: number;
      showInTaskPanel?: boolean;
    }
  ): Promise<ActionResponse> => {
    const action: AnyUIAction = {
      id: `task-from-insight-${Date.now()}`,
      type: 'create_task_from_insight',
      data: {
        projectId,
        title,
        description,
        sourceInsightId: options?.sourceInsightId,
        suggestedAssignee: options?.suggestedAssignee,
        priority: options?.priority ?? 'medium',
        dueDate: options?.dueDate,
        aiConfidence: options?.aiConfidence ?? 80,
        showInTaskPanel: options?.showInTaskPanel ?? true
      }
    };
    
    return executeAction(action);
  }, [executeAction]);

  // ==================== RETURN OBJECT ====================

  return {
    // Core execution methods
    executeAction,
    executeBatch,
    
    // State
    isExecuting,
    lastResponse,
    executionHistory,
    
    // Utility methods
    clearHistory,
    setContext,
    
    // Queue management methods
    queueAction,
    clearQueue,
    getQueueStatus,
    
    // Quick action helpers
    highlightText,
    showCitation,
    showNotification,
    scrollToElement,
    showModal,
    
    // Workspace action helpers  
    createWikiPage,
    createTask,
    updateTaskStatus,
    showAIEmployeeActivity,
    navigateToProject,
    createTaskFromInsight,
    
    // Table Canvas helpers
    createTableCanvasRow,
    updateTableCanvasCell,
    addTableCanvasColumn,
    filterTableCanvas,
    sortTableCanvas,
    
    // Document Canvas helpers
    createDocumentCanvasBlock,
    updateDocumentCanvasBlock,
    
    // Canvas export helper
    exportCanvas,
    
    // Legacy canvas helper (compatibility)
    createCanvasBlock
  };
}

// ==================== ADDITIONAL HOOKS ====================

/**
 * Hook for listening to specific action types
 */
export function useActionListener<T extends AnyUIAction>(
  actionType: T['type'],
  callback: (action: T, response: ActionResponse) => void
) {
  useEffect(() => {
    const handleCustomAction = (event: CustomEvent) => {
      if (event.detail?.action?.type === actionType) {
        callback(event.detail.action, event.detail.response);
      }
    };

    document.addEventListener('ui-action:executed', handleCustomAction as EventListener);
    
    return () => {
      document.removeEventListener('ui-action:executed', handleCustomAction as EventListener);
    };
  }, [actionType, callback]);
}

/**
 * Hook for creating action batches
 */
export function useActionBatch(employeeId: string) {
  const [actions, setActions] = useState<AnyUIAction[]>([]);
  const { executeBatch } = useUIActions();

  const addAction = useCallback((action: AnyUIAction) => {
    setActions(prev => [...prev, action]);
  }, []);

  const clearActions = useCallback(() => {
    setActions([]);
  }, []);

  const execute = useCallback(async (_execution: 'sequential' | 'parallel' = 'sequential') => {
    if (actions.length === 0) {
      console.warn(' No actions to execute in batch');
      return [];
    }

    const batch: ActionBatch = {
      batchId: `batch-${Date.now()}`,
      actions,
      employeeId,
      timestamp: Date.now(),
      metadata: {
        context: 'Hook-generated batch'
      }
    };

    const responses = await executeBatch(batch);
    clearActions(); // Clear after execution
    return responses;
  }, [actions, employeeId, executeBatch, clearActions]);

  return {
    actions,
    addAction,
    clearActions,
    execute,
    actionCount: actions.length
  };
}

// Export default
export default useUIActions;
