/**
 * UI Action Protocol - Type definitions for backend-to-frontend UI actions
 * 
 * This protocol allows backend AI Employees to manipulate frontend UI components
 * as part of their work output and analysis process.
 */

// ==================== BASE ACTION INTERFACE ====================

// Action metadata
export interface ActionMetadata {
  priority?: 'low' | 'medium' | 'high' | 'critical';
  source?: string;
  timestamp?: number;
  confidence?: number;
  context?: Record<string, any>;
}

// Generic UI Action interface
export interface UIAction {
  id: string;
  type: string;
  employeeId?: string;
  workspaceId?: string;
  targetId?: string;
  data: Record<string, any>;
  metadata?: ActionMetadata;
  delay?: number;
}

export interface ActionCondition {
  type: 'element_visible' | 'scroll_position' | 'user_interaction' | 'time_elapsed';
  target?: string;              // CSS selector or element ID
  value?: any;                  // Condition value
}

// ==================== TEXT MANIPULATION ACTIONS ====================

export interface HighlightTextAction extends UIAction {
  type: 'highlight_text';
  data: {
    targetId: string;           // Element ID or CSS selector
    text: string;               // Text to highlight
    color: 'yellow' | 'green' | 'blue' | 'red' | 'purple' | 'orange';
    style?: 'solid' | 'underline' | 'box' | 'marker';
    tooltip?: string;           // Optional tooltip on hover
    clickAction?: UIAction;     // Action to trigger on click
  };
}

export interface ShowCitationAction extends UIAction {
  type: 'show_citation';
  data: {
    targetId: string;           // Where to attach the citation
    citationId: string;         // Unique citation identifier
    text: string;               // Citation text
    source: string;             // Citation source
    url?: string;               // Optional link
    position: 'top' | 'bottom' | 'left' | 'right' | 'auto';
    confidence?: number;        // AI confidence in citation (0-100)
    page?: number;              // Page number if from document
  };
}

export interface FormatTextAction extends UIAction {
  type: 'format_text';
  data: {
    targetId: string;
    text: string;
    formatting: {
      bold?: boolean;
      italic?: boolean;
      underline?: boolean;
      strikethrough?: boolean;
      color?: string;
      backgroundColor?: string;
      fontSize?: string;
    };
  };
}

// ==================== CONTENT RENDERING ACTIONS ====================

export interface RenderInsightCardAction extends UIAction {
  type: 'render_insight_card';
  data: {
    containerId: string;        // Where to render the card
    title: string;
    content: string;
    type: 'finding' | 'recommendation' | 'alert' | 'prediction';
    metrics?: Array<{
      label: string;
      value: string | number;
      trend?: 'up' | 'down' | 'stable';
      color?: string;
    }>;
    actions?: Array<{
      label: string;
      action: UIAction;
    }>;
    priority: 'low' | 'medium' | 'high';
  };
}

export interface RenderChartAction extends UIAction {
  type: 'render_chart';
  data: {
    containerId: string;
    chartType: 'line' | 'bar' | 'pie' | 'scatter' | 'area';
    title: string;
    data: any[];                // Chart data
    config: {
      width?: number;
      height?: number;
      colors?: string[];
      responsive?: boolean;
      animations?: boolean;
    };
    insights?: string[];        // AI-generated insights about the chart
  };
}

export interface RenderTableAction extends UIAction {
  type: 'render_table';
  data: {
    containerId: string;
    title?: string;
    headers: string[];
    rows: any[][];
    formatting?: {
      highlightRows?: number[];
      highlightColumns?: number[];
      cellFormatting?: Record<string, any>;
    };
    interactive?: boolean;      // Allow sorting, filtering
    exportable?: boolean;       // Allow export to CSV/Excel
  };
}

// ==================== NAVIGATION & SCROLLING ACTIONS ====================

export interface ScrollToSectionAction extends UIAction {
  type: 'scroll_to_section';
  data: {
    targetId: string;           // Element ID or CSS selector
    behavior: 'smooth' | 'instant';
    block?: 'start' | 'center' | 'end' | 'nearest';
    inline?: 'start' | 'center' | 'end' | 'nearest';
    offset?: number;            // Additional offset in pixels
    highlight?: boolean;        // Highlight the target after scrolling
  };
}

export interface NavigateToPageAction extends UIAction {
  type: 'navigate_to_page';
  data: {
    url: string;                // Target URL or route
    method: 'push' | 'replace'; // Navigation method
    newTab?: boolean;           // Open in new tab
    params?: Record<string, any>; // URL parameters
  };
}

// ==================== ANIMATION ACTIONS ====================

export interface AnimateSectionAction extends UIAction {
  type: 'animate_section';
  data: {
    targetId: string;
    animation: 'fade_in' | 'slide_in' | 'bounce' | 'pulse' | 'shake' | 'glow' | 'zoom';
    direction?: 'up' | 'down' | 'left' | 'right';
    duration?: number;          // Duration in milliseconds
    easing?: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
    repeat?: number;            // Number of repetitions
    reverse?: boolean;          // Reverse animation
  };
}

export interface ShowProgressAction extends UIAction {
  type: 'show_progress';
  data: {
    containerId: string;
    taskName: string;
    progress: number;           // 0-100
    message?: string;
    estimatedTime?: number;     // Estimated completion time in seconds
    allowCancel?: boolean;
  };
}

// ==================== WORKFLOW BUILDER ACTIONS ====================

export interface AddWorkflowNodeAction extends UIAction {
  type: 'add_workflow_node';
  data: {
    workflowId: string;
    nodeId: string;
    nodeType: 'task' | 'decision' | 'input' | 'output' | 'ai_employee';
    position: { x: number; y: number };
    config: {
      title: string;
      description?: string;
      employeeId?: string;      // For AI Employee nodes
      inputSchema?: any;        // For Input nodes
      outputSchema?: any;       // For Output nodes
      conditions?: any[];       // For Decision nodes
    };
    connections?: Array<{
      sourceId: string;
      targetId: string;
      type: 'success' | 'failure' | 'conditional';
    }>;
  };
}

export interface UpdateWorkflowNodeAction extends UIAction {
  type: 'update_workflow_node';
  data: {
    workflowId: string;
    nodeId: string;
    updates: {
      position?: { x: number; y: number };
      config?: any;
      status?: 'pending' | 'running' | 'completed' | 'failed';
      progress?: number;
    };
    animate?: boolean;
  };
}

export interface ConnectWorkflowNodesAction extends UIAction {
  type: 'connect_workflow_nodes';
  data: {
    workflowId: string;
    sourceNodeId: string;
    targetNodeId: string;
    connectionType: 'success' | 'failure' | 'conditional';
    animated?: boolean;
    highlight?: boolean;
  };
}

// ==================== MODAL & OVERLAY ACTIONS ====================

export interface ShowModalAction extends UIAction {
  type: 'show_modal';
  data: {
    modalId: string;
    title: string;
    content: string | UIAction[];  // Content can be text or more actions
    size: 'small' | 'medium' | 'large' | 'fullscreen';
    closable?: boolean;
    backdrop?: 'static' | 'clickable';
    actions?: Array<{
      label: string;
      style: 'primary' | 'secondary' | 'danger';
      action: UIAction | 'close';
    }>;
  };
}

export interface ShowTooltipAction extends UIAction {
  type: 'show_tooltip';
  data: {
    targetId: string;
    content: string;
    position: 'top' | 'bottom' | 'left' | 'right' | 'auto';
    trigger: 'hover' | 'click' | 'focus' | 'manual';
    persistent?: boolean;       // Stay open until manually closed
    interactive?: boolean;      // Allow interaction with tooltip content
  };
}

export interface ShowNotificationAction extends UIAction {
  type: 'show_notification';
  data: {
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'center';
    duration?: number;          // Auto-dismiss time in ms (0 = no auto-dismiss)
    actions?: Array<{
      label: string;
      action: UIAction;
    }>;
  };
}

// ==================== FORM & INPUT ACTIONS ====================

export interface UpdateFormFieldAction extends UIAction {
  type: 'update_form_field';
  data: {
    formId: string;
    fieldName: string;
    value: any;
    validation?: {
      required?: boolean;
      pattern?: string;
      min?: number;
      max?: number;
      custom?: string;          // Custom validation function name
    };
    highlight?: boolean;        // Highlight the field
  };
}

export interface ValidateFormAction extends UIAction {
  type: 'validate_form';
  data: {
    formId: string;
    showErrors?: boolean;
    focusFirstError?: boolean;
    onValidation?: UIAction;    // Action to execute after validation
  };
}

// ==================== DATA ACTIONS ====================

export interface UpdateDataSourceAction extends UIAction {
  type: 'update_data_source';
  data: {
    sourceId: string;
    data: any;
    merge?: boolean;            // Merge with existing data or replace
    filters?: Record<string, any>;
    sorting?: Array<{
      field: string;
      direction: 'asc' | 'desc';
    }>;
  };
}

export interface RefreshComponentAction extends UIAction {
  type: 'refresh_component';
  data: {
    componentId: string;
    showLoading?: boolean;
    preserveState?: boolean;
    dataSource?: string;        // Optional new data source
  };
}

// ==================== WORKSPACE ACTIONS ====================

// Wiki Actions
export interface CreateWikiPageAction extends UIAction {
  type: 'create_wiki_page';
  data: {
    projectId: string;
    title: string;
    content: string;
    template?: string;          // Wiki page template
    tags?: string[];
    parentPageId?: string;      // For nested pages
    autoSave?: boolean;
    openAfterCreate?: boolean;
  };
}

export interface UpdateWikiPageAction extends UIAction {
  type: 'update_wiki_page';
  data: {
    pageId: string;
    updates: {
      title?: string;
      content?: string;
      tags?: string[];
      status?: 'draft' | 'published' | 'archived';
    };
    createRevision?: boolean;   // Save as new revision
    highlightChanges?: boolean; // Highlight the updated sections
  };
}

export interface AddWikiSectionAction extends UIAction {
  type: 'add_wiki_section';
  data: {
    pageId: string;
    sectionTitle: string;
    content: string;
    position?: 'top' | 'bottom' | number; // Insert position
    sectionType?: 'text' | 'table' | 'chart' | 'checklist' | 'embed';
    animate?: boolean;
  };
}

// Canvas/Project Actions - Specific to Table and Document Canvases
export interface CreateTableCanvasRowAction extends UIAction {
  type: 'create_table_canvas_row';
  data: {
    canvasId: string;
    rowData: Record<string, any>;     // Column data for the new row
    position?: 'top' | 'bottom' | number; // Insert position
    highlightRow?: boolean;           // Highlight the new row
    animate?: boolean;
  };
}

export interface UpdateTableCanvasCellAction extends UIAction {
  type: 'update_table_canvas_cell';
  data: {
    canvasId: string;
    rowId: string;
    columnId: string;
    value: any;
    highlightCell?: boolean;
    animate?: boolean;
    showFormula?: boolean;            // Show calculation formula if applicable
  };
}

export interface AddTableCanvasColumnAction extends UIAction {
  type: 'add_table_canvas_column';
  data: {
    canvasId: string;
    columnName: string;
    columnType: 'text' | 'number' | 'date' | 'currency' | 'percentage' | 'formula' | 'select';
    position?: 'left' | 'right' | number;
    defaultValue?: any;
    formula?: string;                 // For calculated columns
    options?: string[];               // For select type columns
    animate?: boolean;
  };
}

export interface CreateDocumentCanvasBlockAction extends UIAction {
  type: 'create_document_canvas_block';
  data: {
    canvasId: string;
    blockType: 'heading' | 'paragraph' | 'list' | 'quote' | 'code' | 'table' | 'image' | 'embed' | 'ai_insight';
    content: string | any;
    position?: 'top' | 'bottom' | number; // Insert position
    style?: {
      fontSize?: string;
      color?: string;
      backgroundColor?: string;
      alignment?: 'left' | 'center' | 'right' | 'justify';
    };
    animate?: boolean;
  };
}

export interface UpdateDocumentCanvasBlockAction extends UIAction {
  type: 'update_document_canvas_block';
  data: {
    canvasId: string;
    blockId: string;
    content?: string | any;
    style?: Record<string, any>;
    highlightChanges?: boolean;
    animate?: boolean;
  };
}

export interface FilterTableCanvasAction extends UIAction {
  type: 'filter_table_canvas';
  data: {
    canvasId: string;
    filters: Array<{
      columnId: string;
      operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'is_empty' | 'is_not_empty';
      value: any;
    }>;
    highlightResults?: boolean;
    showFilterSummary?: boolean;
    animate?: boolean;
  };
}

export interface SortTableCanvasAction extends UIAction {
  type: 'sort_table_canvas';
  data: {
    canvasId: string;
    sortBy: Array<{
      columnId: string;
      direction: 'asc' | 'desc';
    }>;
    highlightChanges?: boolean;
    animate?: boolean;
  };
}

export interface CreateProjectCanvasAction extends UIAction {
  type: 'create_project_canvas';
  data: {
    projectId: string;
    canvasName: string;
    canvasType: 'document' | 'table';           // Only Document and Table canvases
    template?: string;
    initialContent?: {
      // For document canvas
      blocks?: Array<{
        type: 'heading' | 'paragraph' | 'list';
        content: string;
      }>;
      // For table canvas  
      columns?: Array<{
        name: string;
        type: 'text' | 'number' | 'date' | 'currency';
      }>;
      rows?: Array<Record<string, any>>;
    };
    openAfterCreate?: boolean;
  };
}

export interface ExportCanvasAction extends UIAction {
  type: 'export_canvas';
  data: {
    canvasId: string;
    format: 'pdf' | 'excel' | 'csv' | 'markdown' | 'json';
    includeAIInsights?: boolean;
    fileName?: string;
    showProgress?: boolean;
  };
}

// ==================== ADDITIONAL UI FUNCTIONALITY ACTIONS ====================

// Search and Filter Actions
export interface HighlightSearchResultsAction extends UIAction {
  type: 'highlight_search_results';
  data: {
    containerId: string;
    searchTerm: string;
    highlightColor?: string;
    showResultCount?: boolean;
    scrollToFirst?: boolean;
  };
}

export interface ShowSearchSuggestionsAction extends UIAction {
  type: 'show_search_suggestions';
  data: {
    inputId: string;
    suggestions: Array<{
      text: string;
      type: 'wiki' | 'task' | 'project' | 'canvas' | 'user';
      confidence?: number;
      icon?: string;
    }>;
    position?: 'below' | 'above' | 'overlay';
  };
}

// Collaboration Actions
export interface ShowCollaboratorCursorAction extends UIAction {
  type: 'show_collaborator_cursor';
  data: {
    collaboratorId: string;
    collaboratorName: string;
    position: { x: number; y: number };
    color: string;
    elementId?: string;           // Element being edited
    action?: 'editing' | 'viewing' | 'selecting';
  };
}

export interface ShowCommentThreadAction extends UIAction {
  type: 'show_comment_thread';
  data: {
    threadId: string;
    targetElementId: string;
    comments: Array<{
      id: string;
      author: string;
      content: string;
      timestamp: number;
      resolved?: boolean;
    }>;
    position?: 'right' | 'left' | 'overlay';
    allowReply?: boolean;
  };
}

// Version Control Actions
export interface ShowVersionHistoryAction extends UIAction {
  type: 'show_version_history';
  data: {
    resourceId: string;
    resourceType: 'wiki' | 'canvas' | 'task';
    versions: Array<{
      id: string;
      timestamp: number;
      author: string;
      changes: string;
      aiGenerated?: boolean;
    }>;
    showDiff?: boolean;
    allowRestore?: boolean;
  };
}

export interface HighlightChangesAction extends UIAction {
  type: 'highlight_changes';
  data: {
    targetId: string;
    changes: Array<{
      type: 'added' | 'removed' | 'modified';
      content: string;
      position?: number;
    }>;
    showSummary?: boolean;
    allowAcceptReject?: boolean;
  };
}

// Drag and Drop Actions
export interface EnableDragDropAction extends UIAction {
  type: 'enable_drag_drop';
  data: {
    sourceId: string;
    targetIds: string[];
    dragType: 'task' | 'wiki_page' | 'canvas_block' | 'file';
    onDropAction?: UIAction;
    showDropZones?: boolean;
    constrainToContainer?: boolean;
  };
}

export interface ShowDropZoneAction extends UIAction {
  type: 'show_drop_zone';
  data: {
    targetId: string;
    dropType: 'task' | 'wiki_page' | 'canvas_block' | 'file';
    message?: string;
    acceptedTypes?: string[];
    highlight?: boolean;
  };
}

// Loading and Progress Actions
export interface ShowLoadingOverlayAction extends UIAction {
  type: 'show_loading_overlay';
  data: {
    targetId: string;
    message?: string;
    progress?: number;
    cancellable?: boolean;
    onCancel?: UIAction;
  };
}

export interface UpdateProgressAction extends UIAction {
  type: 'update_progress';
  data: {
    progressId: string;
    progress: number;           // 0-100
    message?: string;
    eta?: number;              // Estimated time remaining in seconds
    subTasks?: Array<{
      name: string;
      completed: boolean;
    }>;
  };
}

// Keyboard Shortcuts and Commands
export interface ShowCommandPaletteAction extends UIAction {
  type: 'show_command_palette';
  data: {
    commands: Array<{
      id: string;
      label: string;
      description?: string;
      shortcut?: string;
      action: UIAction;
      category?: string;
    }>;
    position?: 'center' | 'top' | 'cursor';
    searchable?: boolean;
  };
}

export interface RegisterShortcutAction extends UIAction {
  type: 'register_shortcut';
  data: {
    shortcut: string;           // e.g., "Ctrl+Shift+N"
    action: UIAction;
    scope?: 'global' | 'component';
    componentId?: string;
    description?: string;
  };
}

// Context Menu Actions
export interface ShowContextMenuAction extends UIAction {
  type: 'show_context_menu';
  data: {
    targetId: string;
    position: { x: number; y: number };
    items: Array<{
      id: string;
      label: string;
      icon?: string;
      action: UIAction;
      disabled?: boolean;
      separator?: boolean;
    }>;
    autoHide?: boolean;
  };
}

// Selection Actions
export interface SelectMultipleItemsAction extends UIAction {
  type: 'select_multiple_items';
  data: {
    containerId: string;
    itemIds: string[];
    selectionType: 'task' | 'wiki_page' | 'canvas_row' | 'file';
    showToolbar?: boolean;
    toolbarActions?: Array<{
      label: string;
      action: UIAction;
    }>;
  };
}

export interface ShowSelectionToolbarAction extends UIAction {
  type: 'show_selection_toolbar';
  data: {
    selectedCount: number;
    actions: Array<{
      id: string;
      label: string;
      icon?: string;
      action: UIAction;
      destructive?: boolean;
    }>;
    position?: 'top' | 'bottom' | 'floating';
  };
}

// TaskViewPanel Actions
export interface CreateTaskAction extends UIAction {
  type: 'create_task';
  data: {
    projectId: string;
    title: string;
    description?: string;
    assignedTo?: string;
    dueDate?: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    status: 'todo' | 'in_progress' | 'review' | 'completed';
    tags?: string[];
    dependencies?: string[];    // Task IDs this task depends on
    estimatedHours?: number;
    aiGenerated?: boolean;      // Flag if created by AI Employee
    openAfterCreate?: boolean;
  };
}

export interface UpdateTaskStatusAction extends UIAction {
  type: 'update_task_status';
  data: {
    taskId: string;
    status: 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked';
    comment?: string;
    assignedTo?: string;
    animate?: boolean;          // Animate status change
    showNotification?: boolean;
  };
}

export interface AddTaskCommentAction extends UIAction {
  type: 'add_task_comment';
  data: {
    taskId: string;
    comment: string;
    commentType: 'note' | 'update' | 'ai_insight' | 'suggestion';
    highlightInTask?: boolean;
    notifyAssignee?: boolean;
    attachments?: Array<{
      name: string;
      url: string;
      type: string;
    }>;
  };
}

export interface CreateTaskFromInsightAction extends UIAction {
  type: 'create_task_from_insight';
  data: {
    projectId: string;
    sourceInsightId?: string;   // Reference to the insight that generated this
    title: string;
    description: string;
    suggestedAssignee?: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    dueDate?: string;
    aiConfidence?: number;      // AI confidence in this task suggestion
    showInTaskPanel?: boolean;
  };
}

export interface ShowTaskDetailsAction extends UIAction {
  type: 'show_task_details';
  data: {
    taskId: string;
    panelPosition?: 'right' | 'left' | 'bottom' | 'modal';
    highlightFields?: string[]; // Fields to highlight in the detail view
    showTimeline?: boolean;
    showDependencies?: boolean;
    autoFocus?: boolean;
  };
}

export interface FilterTasksAction extends UIAction {
  type: 'filter_tasks';
  data: {
    projectId?: string;
    filters: {
      status?: string[];
      priority?: string[];
      assignedTo?: string[];
      tags?: string[];
      dueDateRange?: { start: string; end: string };
      aiGenerated?: boolean;
    };
    animate?: boolean;
    showFilterSummary?: boolean;
  };
}

// Workspace Navigation Actions
export interface NavigateToProjectAction extends UIAction {
  type: 'navigate_to_project';
  data: {
    projectId: string;
    viewType?: 'canvas' | 'tasks' | 'wiki' | 'overview';
    highlightElements?: string[]; // Element IDs to highlight after navigation
    openInNewTab?: boolean;
  };
}

export interface SwitchWorkspaceViewAction extends UIAction {
  type: 'switch_workspace_view';
  data: {
    viewType: 'projects' | 'tasks' | 'calendar' | 'analytics' | 'settings';
    projectId?: string;         // Focus on specific project
    animate?: boolean;
    preserveState?: boolean;
  };
}

// AI Employee Integration Actions
export interface ShowAIEmployeeActivityAction extends UIAction {
  type: 'show_ai_employee_activity';
  data: {
    employeeId: string;
    activityType: 'working' | 'completed' | 'error' | 'waiting';
    message: string;
    progress?: number;          // 0-100
    showInWorkspace?: boolean;
    duration?: number;          // Auto-hide after duration
    actions?: Array<{
      label: string;
      action: UIAction;
    }>;
  };
}

export interface UpdateAIEmployeeStatusAction extends UIAction {
  type: 'update_ai_employee_status';
  data: {
    employeeId: string;
    status: 'idle' | 'working' | 'completed' | 'error';
    currentTask?: string;
    progress?: number;
    eta?: number;               // Estimated completion time in seconds
    showInStatusBar?: boolean;
  };
}

export interface ShowAIInsightSummaryAction extends UIAction {
  type: 'show_ai_insight_summary';
  data: {
    insights: Array<{
      title: string;
      content: string;
      confidence: number;
      source: string;
      actions?: UIAction[];
    }>;
    containerId: string;
    groupByType?: boolean;
    showConfidenceScores?: boolean;
    allowDismiss?: boolean;
  };
}

// ==================== COMPOUND ACTIONS ====================

export interface BatchAction extends UIAction {
  type: 'batch_action';
  data: {
    actions: UIAction[];  // Use UIAction here temporarily to avoid circular reference
    execution: 'sequential' | 'parallel';
    rollbackOnError?: boolean;
    showProgress?: boolean;
  };
}

export interface ConditionalAction extends UIAction {
  type: 'conditional_action';
  data: {
    condition: ActionCondition;
    trueAction: UIAction;  // Use UIAction here temporarily to avoid circular reference
    falseAction?: UIAction;
    timeout?: number;           // Max time to wait for condition
  };
}

// ==================== ACTION RESPONSE TYPES ====================

export interface ActionResponse {
  actionId: string;
  success: boolean;
  error?: string;
  data?: any;
  timestamp: number;
  duration?: number;            // Execution time in ms
}

export interface ActionBatch {
  batchId: string;
  actions: UIAction[];  // Use UIAction here temporarily to avoid circular reference
  employeeId: string;
  timestamp: number;
  metadata?: {
    context: string;            // What triggered this batch
    userIntent?: string;        // User's original request
    confidence?: number;        // AI confidence in these actions
  };
}

// ==================== UNION TYPE FOR ALL ACTIONS ====================

export type AnyUIAction = 
  // Text & Content Actions
  | HighlightTextAction
  | ShowCitationAction
  | FormatTextAction
  | RenderInsightCardAction
  | RenderChartAction
  | RenderTableAction
  // Navigation & Animation Actions
  | ScrollToSectionAction
  | NavigateToPageAction
  | AnimateSectionAction
  | ShowProgressAction
  // Workflow Actions
  | AddWorkflowNodeAction
  | UpdateWorkflowNodeAction
  | ConnectWorkflowNodesAction
  // Modal & Overlay Actions
  | ShowModalAction
  | ShowTooltipAction
  | ShowNotificationAction
  // Form & Data Actions
  | UpdateFormFieldAction
  | ValidateFormAction
  | UpdateDataSourceAction
  | RefreshComponentAction
  // Wiki Actions
  | CreateWikiPageAction
  | UpdateWikiPageAction
  | AddWikiSectionAction
  // Canvas/Project Actions - Table Canvas
  | CreateTableCanvasRowAction
  | UpdateTableCanvasCellAction
  | AddTableCanvasColumnAction
  | FilterTableCanvasAction
  | SortTableCanvasAction
  // Canvas/Project Actions - Document Canvas
  | CreateDocumentCanvasBlockAction
  | UpdateDocumentCanvasBlockAction
  // Canvas/Project Actions - General
  | CreateProjectCanvasAction
  | ExportCanvasAction
  // Task Actions
  | CreateTaskAction
  | UpdateTaskStatusAction
  | AddTaskCommentAction
  | CreateTaskFromInsightAction
  | ShowTaskDetailsAction
  | FilterTasksAction
  // Workspace Navigation Actions
  | NavigateToProjectAction
  | SwitchWorkspaceViewAction
  // AI Employee Actions
  | ShowAIEmployeeActivityAction
  | UpdateAIEmployeeStatusAction
  | ShowAIInsightSummaryAction
  // Search and Filter Actions
  | HighlightSearchResultsAction
  | ShowSearchSuggestionsAction
  // Collaboration Actions
  | ShowCollaboratorCursorAction
  | ShowCommentThreadAction
  // Version Control Actions
  | ShowVersionHistoryAction
  | HighlightChangesAction
  // Drag and Drop Actions
  | EnableDragDropAction
  | ShowDropZoneAction
  // Loading and Progress Actions
  | ShowLoadingOverlayAction
  | UpdateProgressAction
  // Keyboard Shortcuts and Commands
  | ShowCommandPaletteAction
  | RegisterShortcutAction
  // Context Menu Actions
  | ShowContextMenuAction
  // Selection Actions
  | SelectMultipleItemsAction
  | ShowSelectionToolbarAction
  // Compound Actions
  | BatchAction
  | ConditionalAction;

// ==================== HELPER TYPES ====================

export type ActionType = AnyUIAction['type'];

export interface ActionExecutionContext {
  userId: string;
  workspaceId: string;
  sessionId: string;
  timestamp: number;
  userAgent?: string;
  viewport?: {
    width: number;
    height: number;
  };
  stopOnError?: boolean;  // Whether to stop execution on first error
}
