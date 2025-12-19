/**
 * Frontend Action Dispatcher
 * 
 * This dispatcher interprets UI actions from backend AI Employees
 * and executes them on the frontend to manipulate UI components.
 */

import type { 
  AnyUIAction, 
  ActionResponse, 
  ActionBatch, 
  ActionExecutionContext,
  HighlightTextAction,
  ShowCitationAction,
  FormatTextAction,
  RenderInsightCardAction,
  ScrollToSectionAction,
  AnimateSectionAction,
  ShowModalAction,
  ShowTooltipAction,
  ShowNotificationAction,
  AddWorkflowNodeAction,
  UpdateWorkflowNodeAction,
  BatchAction
} from '@/types/ui-actions';

// ==================== ACTION EXECUTORS ====================

export class UIActionDispatcher {
  private static instance: UIActionDispatcher;
  private executionQueue: AnyUIAction[] = [];
  private isProcessing = false;
  private context: ActionExecutionContext | null = null;
  private actionHistory: Array<{ action: AnyUIAction; response: ActionResponse }> = [];

  // Event listeners for action responses
  private listeners: Map<string, (response: ActionResponse) => void> = new Map();

  private constructor() {}

  static getInstance(): UIActionDispatcher {
    if (!UIActionDispatcher.instance) {
      UIActionDispatcher.instance = new UIActionDispatcher();
    }
    return UIActionDispatcher.instance;
  }

  /**
   * Set execution context (user, workspace, session info)
   */
  setContext(context: ActionExecutionContext): void {
    this.context = context;
    console.log(' Action Dispatcher context set:', context);
  }

  /**
   * Execute a single UI action
   */
  async executeAction(action: AnyUIAction): Promise<ActionResponse> {
    const startTime = Date.now();
    console.log('🎬 Executing UI action:', { type: action.type, id: action.id, employee: action.employeeId });

    try {
      let result: any = null;

      // Execute based on action type
      switch (action.type) {
        case 'highlight_text':
          result = await this.executeHighlightText(action as HighlightTextAction);
          break;
        case 'show_citation':
          result = await this.executeShowCitation(action as ShowCitationAction);
          break;
        case 'format_text':
          result = await this.executeFormatText(action as FormatTextAction);
          break;
        case 'render_insight_card':
          result = await this.executeRenderInsightCard(action as RenderInsightCardAction);
          break;
        case 'scroll_to_section':
          result = await this.executeScrollToSection(action as ScrollToSectionAction);
          break;
        case 'animate_section':
          result = await this.executeAnimateSection(action as AnimateSectionAction);
          break;
        case 'show_modal':
          result = await this.executeShowModal(action as ShowModalAction);
          break;
        case 'show_tooltip':
          result = await this.executeShowTooltip(action as ShowTooltipAction);
          break;
        case 'show_notification':
          result = await this.executeShowNotification(action as ShowNotificationAction);
          break;
        case 'add_workflow_node':
          result = await this.executeAddWorkflowNode(action as AddWorkflowNodeAction);
          break;
        case 'update_workflow_node':
          result = await this.executeUpdateWorkflowNode(action as UpdateWorkflowNodeAction);
          break;
        case 'batch_action':
          result = await this.executeBatchAction(action as BatchAction);
          break;
        // Wiki Actions
        case 'create_wiki_page':
          result = await this.executeCreateWikiPage(action as any);
          break;
        case 'update_wiki_page':
          result = await this.executeUpdateWikiPage(action as any);
          break;
        case 'add_wiki_section':
          result = await this.executeAddWikiSection(action as any);
          break;
        // Canvas Actions - Project Canvas Creation
        case 'create_project_canvas':
          result = await this.executeCreateProjectCanvas(action as any);
          break;
        // Task Actions
        case 'create_task':
          result = await this.executeCreateTask(action as any);
          break;
        case 'update_task_status':
          result = await this.executeUpdateTaskStatus(action as any);
          break;
        case 'add_task_comment':
          result = await this.executeAddTaskComment(action as any);
          break;
        case 'create_task_from_insight':
          result = await this.executeCreateTaskFromInsight(action as any);
          break;
        case 'show_task_details':
          result = await this.executeShowTaskDetails(action as any);
          break;
        case 'filter_tasks':
          result = await this.executeFilterTasks(action as any);
          break;
        // Workspace Navigation
        case 'navigate_to_project':
          result = await this.executeNavigateToProject(action as any);
          break;
        case 'switch_workspace_view':
          result = await this.executeSwitchWorkspaceView(action as any);
          break;
        // AI Employee Actions
        case 'show_ai_employee_activity':
          result = await this.executeShowAIEmployeeActivity(action as any);
          break;
        case 'update_ai_employee_status':
          result = await this.executeUpdateAIEmployeeStatus(action as any);
          break;
        case 'show_ai_insight_summary':
          result = await this.executeShowAIInsightSummary(action as any);
          break;
        
        // New Table Canvas Actions
        case 'create_table_canvas_row':
          result = await this.executeCreateTableCanvasRow(action as any);
          break;
        case 'update_table_canvas_cell':
          result = await this.executeUpdateTableCanvasCell(action as any);
          break;
        case 'add_table_canvas_column':
          result = await this.executeAddTableCanvasColumn(action as any);
          break;
        case 'filter_table_canvas':
          result = await this.executeFilterTableCanvas(action as any);
          break;
        case 'sort_table_canvas':
          result = await this.executeSortTableCanvas(action as any);
          break;
        
        // New Document Canvas Actions
        case 'create_document_canvas_block':
          result = await this.executeCreateDocumentCanvasBlock(action as any);
          break;
        case 'update_document_canvas_block':
          result = await this.executeUpdateDocumentCanvasBlock(action as any);
          break;
        
        // Export Action
        case 'export_canvas':
          result = await this.executeExportCanvas(action as any);
          break;
        
        // Search and Filter Actions
        case 'highlight_search_results':
          result = await this.executeHighlightSearchResults(action as any);
          break;
        case 'show_search_suggestions':
          result = await this.executeShowSearchSuggestions(action as any);
          break;
        
        // Collaboration Actions
        case 'show_collaborator_cursor':
          result = await this.executeShowCollaboratorCursor(action as any);
          break;
        case 'show_comment_thread':
          result = await this.executeShowCommentThread(action as any);
          break;
        
        // Version Control Actions
        case 'show_version_history':
          result = await this.executeShowVersionHistory(action as any);
          break;
        case 'highlight_changes':
          result = await this.executeHighlightChanges(action as any);
          break;
        
        // Drag and Drop Actions
        case 'enable_drag_drop':
          result = await this.executeEnableDragDrop(action as any);
          break;
        case 'show_drop_zone':
          result = await this.executeShowDropZone(action as any);
          break;
        
        // Loading and Progress Actions
        case 'show_loading_overlay':
          result = await this.executeShowLoadingOverlay(action as any);
          break;
        case 'update_progress':
          result = await this.executeUpdateProgress(action as any);
          break;
        
        // Command and Shortcuts Actions
        case 'show_command_palette':
          result = await this.executeShowCommandPalette(action as any);
          break;
        case 'register_shortcut':
          result = await this.executeRegisterShortcut(action as any);
          break;
        
        // Context Menu Actions
        case 'show_context_menu':
          result = await this.executeShowContextMenu(action as any);
          break;
        
        // Selection Actions
        case 'select_multiple_items':
          result = await this.executeSelectMultipleItems(action as any);
          break;
        case 'show_selection_toolbar':
          result = await this.executeShowSelectionToolbar(action as any);
          break;
        
        default:
          throw new Error(`Unknown action type: ${action.type}`);
      }

      const response: ActionResponse = {
        actionId: action.id,
        success: true,
        data: result,
        timestamp: Date.now(),
        duration: Date.now() - startTime
      };

      // Store in history
      this.actionHistory.push({ action, response });

      // Notify listeners
      this.listeners.get(action.id)?.(response);

      console.log(' Action executed successfully:', { 
        type: action.type, 
        id: action.id, 
        duration: response.duration 
      });

      return response;

    } catch (error) {
      const response: ActionResponse = {
        actionId: action.id,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: Date.now(),
        duration: Date.now() - startTime
      };

      console.error(' Action execution failed:', { 
        type: action.type, 
        id: action.id, 
        error: response.error 
      });

      // Notify listeners
      this.listeners.get(action.id)?.(response);

      return response;
    }
  }

  /**
   * Execute a batch of actions from backend AI Employee
   */
  async executeBatch(batch: ActionBatch): Promise<ActionResponse[]> {
    console.log('🎬 Executing action batch:', { 
      batchId: batch.batchId, 
      employee: batch.employeeId, 
      actionCount: batch.actions.length 
    });

    // Add batch actions to queue
    this.executionQueue.push(...batch.actions.map(action => action as AnyUIAction));
    
    // Process queue if not already processing
    if (!this.isProcessing) {
      return this.processQueue();
    }

    // Wait for current processing to complete, then return responses
    while (this.isProcessing) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Return the last batch.actions.length responses from history
    const recentResponses = this.actionHistory
      .slice(-batch.actions.length)
      .map(item => item.response);
    
    return recentResponses;
  }

  /**
   * Process the execution queue
   */
  private async processQueue(): Promise<ActionResponse[]> {
    if (this.isProcessing || this.executionQueue.length === 0) {
      return [];
    }

    this.isProcessing = true;
    const responses: ActionResponse[] = [];

    try {
      while (this.executionQueue.length > 0) {
        const action = this.executionQueue.shift()!;
        
        // Add delay if specified
        if (action.delay) {
          await new Promise(resolve => setTimeout(resolve, action.delay));
        }

        const response = await this.executeAction(action);
        responses.push(response);

        // If action failed and context indicates we should stop
        if (!response.success && this.context?.stopOnError) {
          console.warn(' Stopping queue processing due to failed action');
          break;
        }
      }
    } finally {
      this.isProcessing = false;
    }

    return responses;
  }

  /**
   * Add action to execution queue
   */
  queueAction(action: AnyUIAction): void {
    this.executionQueue.push(action);
    
    // Process queue if not already processing
    if (!this.isProcessing) {
      this.processQueue().catch(error => {
        console.error(' Queue processing error:', error);
      });
    }
  }

  /**
   * Clear execution queue
   */
  clearQueue(): void {
    this.executionQueue = [];
    console.log('🧹 Execution queue cleared');
  }

  /**
   * Get queue status
   */
  getQueueStatus(): { length: number; isProcessing: boolean } {
    return {
      length: this.executionQueue.length,
      isProcessing: this.isProcessing
    };
  }

  // ==================== SPECIFIC ACTION EXECUTORS ====================

  /**
   * Execute text highlighting
   */
  private async executeHighlightText(action: HighlightTextAction): Promise<void> {
    const { targetId, text, color, style = 'solid', tooltip } = action.data;
    
    const element = document.getElementById(targetId) || document.querySelector(targetId);
    if (!element) {
      throw new Error(`Target element not found: ${targetId}`);
    }

    // Find and highlight the text
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      null
    );

    let node;
    while (node = walker.nextNode()) {
      const textContent = node.textContent || '';
      if (textContent.includes(text)) {
        const parent = node.parentElement;
        if (parent) {
          const highlightedHtml = textContent.replace(
            new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'),
            `<span class="ui-highlight ui-highlight-${color} ui-highlight-${style}" 
                   data-action-id="${action.id}"
                   ${tooltip ? `title="${tooltip}"` : ''}>$&</span>`
          );
          parent.innerHTML = parent.innerHTML.replace(textContent, highlightedHtml);
        }
      }
    }

    // Add CSS classes if they don't exist
    this.ensureHighlightStyles();
  }

  /**
   * Execute citation display
   */
  private async executeShowCitation(action: ShowCitationAction): Promise<void> {
    const { targetId, citationId, text, source, url, position, confidence } = action.data;

    const element = document.getElementById(targetId) || document.querySelector(targetId);
    if (!element) {
      throw new Error(`Target element not found: ${targetId}`);
    }

    // Create citation element
    const citation = document.createElement('div');
    citation.className = `ui-citation ui-citation-${position}`;
    citation.setAttribute('data-citation-id', citationId);
    citation.setAttribute('data-action-id', action.id);

    citation.innerHTML = `
      <div class="ui-citation-content">
        <div class="ui-citation-text">${text}</div>
        <div class="ui-citation-source">
          ${url ? `<a href="${url}" target="_blank">${source}</a>` : source}
          ${confidence ? `<span class="ui-citation-confidence">${confidence}%</span>` : ''}
        </div>
      </div>
    `;

    // Position citation relative to target
    this.positionCitation(citation, element, position);
    document.body.appendChild(citation);

    // Add click handler to dismiss
    citation.addEventListener('click', (e) => {
      if (e.target === citation) {
        citation.remove();
      }
    });
  }

  /**
   * Execute text formatting
   */
  private async executeFormatText(action: FormatTextAction): Promise<void> {
    const { targetId, text, formatting } = action.data;

    const element = document.getElementById(targetId) || document.querySelector(targetId);
    if (!element) {
      throw new Error(`Target element not found: ${targetId}`);
    }

    // Build style string
    const styles: string[] = [];
    if (formatting.color) styles.push(`color: ${formatting.color}`);
    if (formatting.backgroundColor) styles.push(`background-color: ${formatting.backgroundColor}`);
    if (formatting.fontSize) styles.push(`font-size: ${formatting.fontSize}`);

    const classes: string[] = [];
    if (formatting.bold) classes.push('font-bold');
    if (formatting.italic) classes.push('italic');
    if (formatting.underline) classes.push('underline');
    if (formatting.strikethrough) classes.push('line-through');

    // Apply formatting
    const formattedHtml = element.innerHTML.replace(
      new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'),
      `<span class="${classes.join(' ')}" style="${styles.join('; ')}" 
             data-action-id="${action.id}">$&</span>`
    );

    element.innerHTML = formattedHtml;
  }

  /**
   * Execute insight card rendering
   */
  private async executeRenderInsightCard(action: RenderInsightCardAction): Promise<void> {
    const { containerId, title, content, type, metrics, actions: cardActions, priority } = action.data;

    const container = document.getElementById(containerId) || document.querySelector(containerId);
    if (!container) {
      throw new Error(`Container not found: ${containerId}`);
    }

    // Create insight card
    const card = document.createElement('div');
    card.className = `ui-insight-card ui-insight-${type} ui-priority-${priority}`;
    card.setAttribute('data-action-id', action.id);

    let metricsHtml = '';
    if (metrics && metrics.length > 0) {
      metricsHtml = `
        <div class="ui-insight-metrics">
          ${metrics.map(metric => `
            <div class="ui-metric">
              <div class="ui-metric-value" style="color: ${metric.color || '#000'}">
                ${metric.value}
                ${metric.trend ? `<span class="ui-trend ui-trend-${metric.trend}">↗</span>` : ''}
              </div>
              <div class="ui-metric-label">${metric.label}</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    let actionsHtml = '';
    if (cardActions && cardActions.length > 0) {
      actionsHtml = `
        <div class="ui-insight-actions">
          ${cardActions.map((actionItem, index) => `
            <button class="ui-action-button" data-action-index="${index}">
              ${actionItem.label}
            </button>
          `).join('')}
        </div>
      `;
    }

    card.innerHTML = `
      <div class="ui-insight-header">
        <h3 class="ui-insight-title">${title}</h3>
        <span class="ui-insight-type">${type}</span>
      </div>
      <div class="ui-insight-content">${content}</div>
      ${metricsHtml}
      ${actionsHtml}
    `;

    // Add event listeners for actions
    if (cardActions) {
      cardActions.forEach((actionItem, index) => {
        const button = card.querySelector(`[data-action-index="${index}"]`);
        button?.addEventListener('click', () => {
          this.executeAction(actionItem.action as AnyUIAction);
        });
      });
    }

    container.appendChild(card);

    // Add entrance animation
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    setTimeout(() => {
      card.style.transition = 'all 0.3s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, 50);
  }

  /**
   * Execute smooth scrolling
   */
  private async executeScrollToSection(action: ScrollToSectionAction): Promise<void> {
    const { targetId, behavior, offset, highlight } = action.data;

    const element = document.getElementById(targetId) || document.querySelector(targetId);
    if (!element) {
      throw new Error(`Target element not found: ${targetId}`);
    }

    // Calculate scroll position with offset
    const rect = element.getBoundingClientRect();
    const scrollTop = window.pageYOffset + rect.top + (offset || 0);

    // Smooth scroll
    window.scrollTo({
      top: scrollTop,
      behavior: behavior as ScrollBehavior
    });

    // Add highlight if requested
    if (highlight) {
      element.classList.add('ui-highlight-target');
      setTimeout(() => {
        element.classList.remove('ui-highlight-target');
      }, 2000);
    }
  }

  /**
   * Execute section animation
   */
  private async executeAnimateSection(action: AnimateSectionAction): Promise<void> {
    const { targetId, animation, direction, duration = 300, easing = 'ease', repeat = 1 } = action.data;

    const element = document.getElementById(targetId) || document.querySelector(targetId);
    if (!element) {
      throw new Error(`Target element not found: ${targetId}`);
    }

    // Apply animation class
    const animationClass = `ui-animate-${animation}${direction ? `-${direction}` : ''}`;
    element.classList.add(animationClass);

    // Set custom properties for animation
    (element as HTMLElement).style.setProperty('--animation-duration', `${duration}ms`);
    (element as HTMLElement).style.setProperty('--animation-easing', easing);

    // Remove animation class after completion
    setTimeout(() => {
      element.classList.remove(animationClass);
    }, duration * repeat);
  }

  /**
   * Execute modal display
   */
  private async executeShowModal(action: ShowModalAction): Promise<void> {
    const { modalId, title, content, size, closable = true, actions: modalActions } = action.data;

    // Create modal
    const modal = document.createElement('div');
    modal.className = 'ui-modal-backdrop';
    modal.setAttribute('data-modal-id', modalId);
    modal.setAttribute('data-action-id', action.id);

    const modalContent = typeof content === 'string' ? content : 'Dynamic content from actions';

    modal.innerHTML = `
      <div class="ui-modal ui-modal-${size}">
        <div class="ui-modal-header">
          <h2 class="ui-modal-title">${title}</h2>
          ${closable ? '<button class="ui-modal-close">×</button>' : ''}
        </div>
        <div class="ui-modal-content">${modalContent}</div>
        ${modalActions ? `
          <div class="ui-modal-actions">
            ${modalActions.map((actionItem, index) => `
              <button class="ui-modal-action ui-button-${actionItem.style}" 
                      data-action-index="${index}">
                ${actionItem.label}
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;

    // Add event listeners
    if (closable) {
      const closeButton = modal.querySelector('.ui-modal-close');
      closeButton?.addEventListener('click', () => modal.remove());
    }

    if (modalActions) {
      modalActions.forEach((actionItem, index) => {
        const button = modal.querySelector(`[data-action-index="${index}"]`);
        button?.addEventListener('click', () => {
          if (actionItem.action === 'close') {
            modal.remove();
          } else {
            this.executeAction(actionItem.action as AnyUIAction);
          }
        });
      });
    }

    document.body.appendChild(modal);
  }

  /**
   * Execute tooltip display
   */
  private async executeShowTooltip(action: ShowTooltipAction): Promise<void> {
    const { targetId, content, position, trigger, persistent } = action.data;

    const element = document.getElementById(targetId) || document.querySelector(targetId);
    if (!element) {
      throw new Error(`Target element not found: ${targetId}`);
    }

    // Create tooltip
    const tooltip = document.createElement('div');
    tooltip.className = `ui-tooltip ui-tooltip-${position}`;
    tooltip.setAttribute('data-action-id', action.id);
    tooltip.innerHTML = content;

    // Position tooltip
    this.positionTooltip(tooltip, element, position);
    document.body.appendChild(tooltip);

    // Handle trigger events
    if (trigger === 'hover') {
      element.addEventListener('mouseenter', () => tooltip.style.display = 'block');
      element.addEventListener('mouseleave', () => {
        if (!persistent) tooltip.style.display = 'none';
      });
    } else if (trigger === 'click') {
      element.addEventListener('click', () => {
        tooltip.style.display = tooltip.style.display === 'block' ? 'none' : 'block';
      });
    }
  }

  /**
   * Execute notification display
   */
  private async executeShowNotification(action: ShowNotificationAction): Promise<void> {
    const { title, message, type, position, duration = 5000 } = action.data;

    // Create notification
    const notification = document.createElement('div');
    notification.className = `ui-notification ui-notification-${type} ui-notification-${position}`;
    notification.setAttribute('data-action-id', action.id);

    notification.innerHTML = `
      <div class="ui-notification-content">
        <div class="ui-notification-title">${title}</div>
        <div class="ui-notification-message">${message}</div>
      </div>
      <button class="ui-notification-close">×</button>
    `;

    // Add close handler
    const closeButton = notification.querySelector('.ui-notification-close');
    closeButton?.addEventListener('click', () => notification.remove());

    // Position notification
    this.positionNotification(notification, position);
    document.body.appendChild(notification);

    // Auto-dismiss if duration specified
    if (duration > 0) {
      setTimeout(() => {
        notification.remove();
      }, duration);
    }
  }

  /**
   * Execute workflow node addition
   */
  private async executeAddWorkflowNode(action: AddWorkflowNodeAction): Promise<void> {
    const { workflowId, nodeId, nodeType, position, config } = action.data;

    // Dispatch custom event for workflow builder component to handle
    const event = new CustomEvent('ui-action:add-workflow-node', {
      detail: { workflowId, nodeId, nodeType, position, config, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute workflow node update
   */
  private async executeUpdateWorkflowNode(action: UpdateWorkflowNodeAction): Promise<void> {
    const { workflowId, nodeId, updates, animate } = action.data;

    // Dispatch custom event for workflow builder component to handle
    const event = new CustomEvent('ui-action:update-workflow-node', {
      detail: { workflowId, nodeId, updates, animate, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute batch action
   */
  private async executeBatchAction(action: BatchAction): Promise<ActionResponse[]> {
    const { actions, execution, rollbackOnError } = action.data;
    const responses: ActionResponse[] = [];

    if (execution === 'parallel') {
      // Execute all actions in parallel
      const promises = actions.map(a => this.executeAction(a as AnyUIAction));
      const results = await Promise.allSettled(promises);
      
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          responses.push(result.value);
        } else {
          responses.push({
            actionId: actions[index].id,
            success: false,
            error: result.reason,
            timestamp: Date.now()
          });
        }
      });
    } else {
      // Execute actions sequentially
      for (const subAction of actions) {
        const response = await this.executeAction(subAction as AnyUIAction);
        responses.push(response);
        
        if (!response.success && rollbackOnError) {
          console.warn(' Rolling back batch action due to failure');
          // TODO: Implement rollback logic
          break;
        }
      }
    }

    return responses;
  }

  // ==================== WORKSPACE ACTION EXECUTORS ====================

  /**
   * Execute wiki page creation
   */
  private async executeCreateWikiPage(action: any): Promise<void> {
    const { projectId, title, content, template, tags, parentPageId, autoSave, openAfterCreate } = action.data;
    
    // Dispatch custom event for wiki component to handle
    const event = new CustomEvent('ui-action:create-wiki-page', {
      detail: { 
        projectId, title, content, template, tags, parentPageId, autoSave, openAfterCreate,
        actionId: action.id 
      }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute wiki page update
   */
  private async executeUpdateWikiPage(action: any): Promise<void> {
    const { pageId, updates, createRevision, highlightChanges } = action.data;
    
    const event = new CustomEvent('ui-action:update-wiki-page', {
      detail: { pageId, updates, createRevision, highlightChanges, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute wiki section addition
   */
  private async executeAddWikiSection(action: any): Promise<void> {
    const { pageId, sectionTitle, content, position, sectionType, animate } = action.data;
    
    const event = new CustomEvent('ui-action:add-wiki-section', {
      detail: { pageId, sectionTitle, content, position, sectionType, animate, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  // Old canvas block methods removed - replaced by specific Table/Document canvas methods

  /**
   * Execute project canvas creation
   */
  private async executeCreateProjectCanvas(action: any): Promise<void> {
    const { projectId, canvasName, canvasType, template, initialBlocks, openAfterCreate } = action.data;
    
    const event = new CustomEvent('ui-action:create-project-canvas', {
      detail: { projectId, canvasName, canvasType, template, initialBlocks, openAfterCreate, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute task creation
   */
  private async executeCreateTask(action: any): Promise<void> {
    const { projectId, title, description, assignedTo, dueDate, priority, status, tags, dependencies, estimatedHours, aiGenerated, openAfterCreate } = action.data;
    
    const event = new CustomEvent('ui-action:create-task', {
      detail: { 
        projectId, title, description, assignedTo, dueDate, priority, status, 
        tags, dependencies, estimatedHours, aiGenerated, openAfterCreate,
        actionId: action.id 
      }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute task status update
   */
  private async executeUpdateTaskStatus(action: any): Promise<void> {
    const { taskId, status, comment, assignedTo, animate, showNotification } = action.data;
    
    const event = new CustomEvent('ui-action:update-task-status', {
      detail: { taskId, status, comment, assignedTo, animate, showNotification, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute task comment addition
   */
  private async executeAddTaskComment(action: any): Promise<void> {
    const { taskId, comment, commentType, highlightInTask, notifyAssignee, attachments } = action.data;
    
    const event = new CustomEvent('ui-action:add-task-comment', {
      detail: { taskId, comment, commentType, highlightInTask, notifyAssignee, attachments, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute task creation from insight
   */
  private async executeCreateTaskFromInsight(action: any): Promise<void> {
    const { projectId, sourceInsightId, title, description, suggestedAssignee, priority, dueDate, aiConfidence, showInTaskPanel } = action.data;
    
    const event = new CustomEvent('ui-action:create-task-from-insight', {
      detail: { 
        projectId, sourceInsightId, title, description, suggestedAssignee, 
        priority, dueDate, aiConfidence, showInTaskPanel, actionId: action.id 
      }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute task details display
   */
  private async executeShowTaskDetails(action: any): Promise<void> {
    const { taskId, panelPosition, highlightFields, showTimeline, showDependencies, autoFocus } = action.data;
    
    const event = new CustomEvent('ui-action:show-task-details', {
      detail: { taskId, panelPosition, highlightFields, showTimeline, showDependencies, autoFocus, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute task filtering
   */
  private async executeFilterTasks(action: any): Promise<void> {
    const { projectId, filters, animate, showFilterSummary } = action.data;
    
    const event = new CustomEvent('ui-action:filter-tasks', {
      detail: { projectId, filters, animate, showFilterSummary, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute project navigation
   */
  private async executeNavigateToProject(action: any): Promise<void> {
    const { projectId, viewType, highlightElements, openInNewTab } = action.data;
    
    const event = new CustomEvent('ui-action:navigate-to-project', {
      detail: { projectId, viewType, highlightElements, openInNewTab, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute workspace view switch
   */
  private async executeSwitchWorkspaceView(action: any): Promise<void> {
    const { viewType, projectId, animate, preserveState } = action.data;
    
    const event = new CustomEvent('ui-action:switch-workspace-view', {
      detail: { viewType, projectId, animate, preserveState, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute AI employee activity display
   */
  private async executeShowAIEmployeeActivity(action: any): Promise<void> {
    const { employeeId, activityType, message, progress, showInWorkspace, duration, actions } = action.data;
    
    // Create activity indicator
    const indicator = document.createElement('div');
    indicator.className = `ui-ai-activity ui-ai-activity-${activityType}`;
    indicator.setAttribute('data-employee-id', employeeId);
    indicator.setAttribute('data-action-id', action.id);

    indicator.innerHTML = `
      <div class="ui-ai-activity-content">
        <div class="ui-ai-activity-header">
          <span class="ui-ai-employee-id">${employeeId}</span>
          <span class="ui-ai-activity-status">${activityType}</span>
        </div>
        <div class="ui-ai-activity-message">${message}</div>
        ${progress !== undefined ? `
          <div class="ui-ai-progress">
            <div class="ui-ai-progress-bar" style="width: ${progress}%"></div>
            <span class="ui-ai-progress-text">${progress}%</span>
          </div>
        ` : ''}
        ${actions ? `
          <div class="ui-ai-activity-actions">
            ${actions.map((actionItem: any, index: number) => `
              <button class="ui-ai-action-button" data-action-index="${index}">
                ${actionItem.label}
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;

    // Add event listeners for actions
    if (actions) {
      actions.forEach((actionItem: any, index: number) => {
        const button = indicator.querySelector(`[data-action-index="${index}"]`);
        button?.addEventListener('click', () => {
          this.executeAction(actionItem.action as AnyUIAction);
        });
      });
    }

    // Position and show indicator
    if (showInWorkspace) {
      const workspace = document.querySelector('.workspace') || document.body;
      workspace.appendChild(indicator);
    } else {
      document.body.appendChild(indicator);
    }

    // Auto-hide if duration specified
    if (duration && duration > 0) {
      setTimeout(() => {
        indicator.remove();
      }, duration);
    }
  }

  /**
   * Execute AI employee status update
   */
  private async executeUpdateAIEmployeeStatus(action: any): Promise<void> {
    const { employeeId, status, currentTask, progress, eta, showInStatusBar } = action.data;
    
    const event = new CustomEvent('ui-action:update-ai-employee-status', {
      detail: { employeeId, status, currentTask, progress, eta, showInStatusBar, actionId: action.id }
    });
    
    document.dispatchEvent(event);
  }

  /**
   * Execute AI insight summary display
   */
  private async executeShowAIInsightSummary(action: any): Promise<void> {
    const { insights, containerId, groupByType, showConfidenceScores, allowDismiss } = action.data;
    
    const container = document.getElementById(containerId) || document.querySelector(containerId);
    if (!container) {
      throw new Error(`Container not found: ${containerId}`);
    }

    // Create insights summary
    const summary = document.createElement('div');
    summary.className = 'ui-ai-insight-summary';
    summary.setAttribute('data-action-id', action.id);

    // Group insights by type if requested
    const groupedInsights = groupByType 
      ? insights.reduce((groups: any, insight: any) => {
          const type = insight.source || 'general';
          if (!groups[type]) groups[type] = [];
          groups[type].push(insight);
          return groups;
        }, {})
      : { all: insights };

    let summaryHtml = '';
    Object.entries(groupedInsights).forEach(([type, typeInsights]: [string, any]) => {
      summaryHtml += `
        <div class="ui-insight-group">
          ${groupByType ? `<h3 class="ui-insight-group-title">${type}</h3>` : ''}
          <div class="ui-insight-list">
            ${(typeInsights as any[]).map((insight, index) => `
              <div class="ui-insight-item" data-insight-index="${index}">
                <div class="ui-insight-header">
                  <h4 class="ui-insight-title">${insight.title}</h4>
                  ${showConfidenceScores ? `
                    <span class="ui-insight-confidence">${insight.confidence}%</span>
                  ` : ''}
                </div>
                <div class="ui-insight-content">${insight.content}</div>
                ${insight.actions ? `
                  <div class="ui-insight-actions">
                    ${insight.actions.map((insightAction: any, actionIndex: number) => `
                      <button class="ui-insight-action-button" 
                              data-insight-index="${index}" 
                              data-action-index="${actionIndex}">
                        ${insightAction.label || 'Action'}
                      </button>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    });

    if (allowDismiss) {
      summaryHtml = `
        <div class="ui-insight-summary-header">
          <h2>AI Insights Summary</h2>
          <button class="ui-insight-summary-close">×</button>
        </div>
        ${summaryHtml}
      `;
    }

    summary.innerHTML = summaryHtml;

    // Add event listeners
    if (allowDismiss) {
      const closeButton = summary.querySelector('.ui-insight-summary-close');
      closeButton?.addEventListener('click', () => summary.remove());
    }

    // Handle insight action buttons
    insights.forEach((insight: any, insightIndex: number) => {
      if (insight.actions) {
        insight.actions.forEach((insightAction: any, actionIndex: number) => {
          const button = summary.querySelector(
            `[data-insight-index="${insightIndex}"][data-action-index="${actionIndex}"]`
          );
          button?.addEventListener('click', () => {
            this.executeAction(insightAction);
          });
        });
      }
    });

    container.appendChild(summary);
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Ensure highlight CSS styles exist
   */
  private ensureHighlightStyles(): void {
    if (document.getElementById('ui-highlight-styles')) return;

    const style = document.createElement('style');
    style.id = 'ui-highlight-styles';
    style.textContent = `
      .ui-highlight {
        padding: 2px 4px;
        border-radius: 3px;
        transition: all 0.2s ease;
      }
      .ui-highlight-yellow { background-color: #fef08a; border: 1px solid #facc15; }
      .ui-highlight-green { background-color: #bbf7d0; border: 1px solid #22c55e; }
      .ui-highlight-blue { background-color: #dbeafe; border: 1px solid #3b82f6; }
      .ui-highlight-red { background-color: #fecaca; border: 1px solid #ef4444; }
      .ui-highlight-purple { background-color: #e9d5ff; border: 1px solid #a855f7; }
      .ui-highlight-orange { background-color: #fed7aa; border: 1px solid #f97316; }
      
      .ui-highlight-underline {
        background: none !important;
        border: none !important;
        border-bottom: 2px solid currentColor !important;
      }
      
      .ui-highlight-target {
        animation: ui-highlight-pulse 2s ease-in-out;
        background-color: #fef08a !important;
      }
      
      @keyframes ui-highlight-pulse {
        0%, 100% { background-color: transparent; }
        50% { background-color: #fef08a; }
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Position citation relative to target element
   */
  private positionCitation(citation: HTMLElement, target: Element, position: string): void {
    const rect = target.getBoundingClientRect();
    citation.style.position = 'absolute';
    citation.style.zIndex = '1000';

    switch (position) {
      case 'top':
        citation.style.left = `${rect.left}px`;
        citation.style.top = `${rect.top - citation.offsetHeight - 10}px`;
        break;
      case 'bottom':
        citation.style.left = `${rect.left}px`;
        citation.style.top = `${rect.bottom + 10}px`;
        break;
      case 'left':
        citation.style.left = `${rect.left - citation.offsetWidth - 10}px`;
        citation.style.top = `${rect.top}px`;
        break;
      case 'right':
        citation.style.left = `${rect.right + 10}px`;
        citation.style.top = `${rect.top}px`;
        break;
    }
  }

  /**
   * Position tooltip relative to target element
   */
  private positionTooltip(tooltip: HTMLElement, target: Element, position: string): void {
    // Similar to positionCitation but with different styling
    this.positionCitation(tooltip, target, position);
    tooltip.style.display = 'none'; // Initially hidden
  }

  /**
   * Position notification on screen
   */
  private positionNotification(notification: HTMLElement, position: string): void {
    notification.style.position = 'fixed';
    notification.style.zIndex = '2000';

    switch (position) {
      case 'top-right':
        notification.style.top = '20px';
        notification.style.right = '20px';
        break;
      case 'top-left':
        notification.style.top = '20px';
        notification.style.left = '20px';
        break;
      case 'bottom-right':
        notification.style.bottom = '20px';
        notification.style.right = '20px';
        break;
      case 'bottom-left':
        notification.style.bottom = '20px';
        notification.style.left = '20px';
        break;
      case 'center':
        notification.style.top = '50%';
        notification.style.left = '50%';
        notification.style.transform = 'translate(-50%, -50%)';
        break;
    }
  }

  /**
   * Add action listener
   */
  onAction(actionId: string, callback: (response: ActionResponse) => void): void {
    this.listeners.set(actionId, callback);
  }

  /**
   * Remove action listener
   */
  removeListener(actionId: string): void {
    this.listeners.delete(actionId);
  }

  // ==================== NEW CANVAS-SPECIFIC ACTION METHODS ====================

  private async executeCreateTableCanvasRow(action: any): Promise<void> {
    const { canvasId, rowData, position } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-create-table-row', {
      detail: { canvasId, rowData, position, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('📊 Table Canvas Row Created:', { canvasId, position, rowData });
  }

  private async executeUpdateTableCanvasCell(action: any): Promise<void> {
    const { canvasId, rowId, columnId, value, validateFormula } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-update-table-cell', {
      detail: { canvasId, rowId, columnId, value, validateFormula, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('📊 Table Canvas Cell Updated:', { canvasId, rowId, columnId, value });
  }

  private async executeAddTableCanvasColumn(action: any): Promise<void> {
    const { canvasId, columnConfig, position } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-add-table-column', {
      detail: { canvasId, columnConfig, position, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('📊 Table Canvas Column Added:', { canvasId, columnConfig });
  }

  private async executeFilterTableCanvas(action: any): Promise<void> {
    const { canvasId, filters, operator } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-filter-table-canvas', {
      detail: { canvasId, filters, operator, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('🔍 Table Canvas Filtered:', { canvasId, filters });
  }

  private async executeSortTableCanvas(action: any): Promise<void> {
    const { canvasId, sortBy, direction, secondarySort } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-sort-table-canvas', {
      detail: { canvasId, sortBy, direction, secondarySort, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('📊 Table Canvas Sorted:', { canvasId, sortBy, direction });
  }

  private async executeCreateDocumentCanvasBlock(action: any): Promise<void> {
    const { canvasId, blockType, content, position, styling } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-create-document-block', {
      detail: { canvasId, blockType, content, position, styling, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('📝 Document Canvas Block Created:', { canvasId, blockType, position });
  }

  private async executeUpdateDocumentCanvasBlock(action: any): Promise<void> {
    const { canvasId, blockId, updates } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-update-document-block', {
      detail: { canvasId, blockId, updates, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('📝 Document Canvas Block Updated:', { canvasId, blockId });
  }

  private async executeExportCanvas(action: any): Promise<void> {
    const { canvasId, format, includeAIInsights, fileName, showProgress } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-export-canvas', {
      detail: { canvasId, format, includeAIInsights, fileName, showProgress, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('📤 Canvas Export Initiated:', { canvasId, format, fileName });
  }

  // ==================== SEARCH AND COLLABORATION METHODS ====================

  private async executeHighlightSearchResults(action: any): Promise<void> {
    const { containerId, searchTerm, highlightColor, showResultCount, scrollToFirst } = action.data;
    
    const container = document.getElementById(containerId) || document.querySelector(containerId);
    if (!container) {
      throw new Error(`Container not found: ${containerId}`);
    }

    // Remove existing highlights
    container.querySelectorAll('.ui-search-highlight').forEach((el: Element) => {
      el.classList.remove('ui-search-highlight');
    });

    if (searchTerm) {
      // Apply new highlights
      const walker = document.createTreeWalker(
        container, 
        NodeFilter.SHOW_TEXT,
        null
      );

      const textNodes: Node[] = [];
      let node;
      while (node = walker.nextNode()) {
        if (node.textContent && node.textContent.toLowerCase().includes(searchTerm.toLowerCase())) {
          textNodes.push(node);
        }
      }

      let resultCount = 0;
      textNodes.forEach(textNode => {
        const parent = textNode.parentElement;
        if (parent && !parent.classList.contains('ui-search-highlight')) {
          parent.classList.add('ui-search-highlight');
          if (highlightColor) {
            parent.style.backgroundColor = highlightColor;
          }
          resultCount++;
        }
      });

      if (showResultCount) {
        console.log(`🔍 Found ${resultCount} search results for "${searchTerm}"`);
      }

      if (scrollToFirst && textNodes.length > 0) {
        textNodes[0].parentElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }

  private async executeShowSearchSuggestions(action: any): Promise<void> {
    const { inputId, suggestions, position } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-show-search-suggestions', {
      detail: { inputId, suggestions, position, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('🔍 Search Suggestions Shown:', { inputId, count: suggestions.length });
  }

  private async executeShowCollaboratorCursor(action: any): Promise<void> {
    const { collaboratorId, collaboratorName, position, color, elementId, action: cursorAction } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-show-collaborator-cursor', {
      detail: { collaboratorId, collaboratorName, position, color, elementId, cursorAction, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('👥 Collaborator Cursor Shown:', { collaboratorName, cursorAction });
  }

  private async executeShowCommentThread(action: any): Promise<void> {
    const { threadId, targetElementId, comments, position, allowReply } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-show-comment-thread', {
      detail: { threadId, targetElementId, comments, position, allowReply, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('💬 Comment Thread Shown:', { threadId, commentCount: comments.length });
  }

  // ==================== VERSION CONTROL AND HISTORY METHODS ====================

  private async executeShowVersionHistory(action: any): Promise<void> {
    const { resourceId, resourceType, versions, showDiff, allowRestore } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-show-version-history', {
      detail: { resourceId, resourceType, versions, showDiff, allowRestore, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('🕒 Version History Shown:', { resourceType, versionCount: versions.length });
  }

  private async executeHighlightChanges(action: any): Promise<void> {
    const { targetId, changes, showSummary, allowAcceptReject } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-highlight-changes', {
      detail: { targetId, changes, showSummary, allowAcceptReject, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('✨ Changes Highlighted:', { targetId, changeCount: changes.length });
  }

  // ==================== DRAG DROP AND INTERACTION METHODS ====================

  private async executeEnableDragDrop(action: any): Promise<void> {
    const { sourceId, targetIds, dragType, onDropAction, showDropZones, constrainToContainer } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-enable-drag-drop', {
      detail: { sourceId, targetIds, dragType, onDropAction, showDropZones, constrainToContainer, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log(' Drag & Drop Enabled:', { sourceId, dragType, targetCount: targetIds.length });
  }

  private async executeShowDropZone(action: any): Promise<void> {
    const { targetId, dropType, message, acceptedTypes, highlight } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-show-drop-zone', {
      detail: { targetId, dropType, message, acceptedTypes, highlight, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('📥 Drop Zone Shown:', { targetId, dropType });
  }

  // ==================== LOADING AND PROGRESS METHODS ====================

  private async executeShowLoadingOverlay(action: any): Promise<void> {
    const { targetId, message, progress, cancellable, onCancel } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-show-loading-overlay', {
      detail: { targetId, message, progress, cancellable, onCancel, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('⏳ Loading Overlay Shown:', { targetId, message });
  }

  private async executeUpdateProgress(action: any): Promise<void> {
    const { progressId, progress, message, eta, subTasks } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-update-progress', {
      detail: { progressId, progress, message, eta, subTasks, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('📊 Progress Updated:', { progressId, progress: `${progress}%` });
  }

  // ==================== COMMAND AND MENU METHODS ====================

  private async executeShowCommandPalette(action: any): Promise<void> {
    const { commands, position, searchable } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-show-command-palette', {
      detail: { commands, position, searchable, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('⌘ Command Palette Shown:', { commandCount: commands.length });
  }

  private async executeRegisterShortcut(action: any): Promise<void> {
    const { shortcut, action: shortcutAction, scope, componentId, description } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-register-shortcut', {
      detail: { shortcut, shortcutAction, scope, componentId, description, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log(' Shortcut Registered:', { shortcut, scope });
  }

  private async executeShowContextMenu(action: any): Promise<void> {
    const { targetId, position, items, autoHide } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-show-context-menu', {
      detail: { targetId, position, items, autoHide, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log(' Context Menu Shown:', { targetId, itemCount: items.length });
  }

  // ==================== SELECTION METHODS ====================

  private async executeSelectMultipleItems(action: any): Promise<void> {
    const { containerId, itemIds, selectionType, showToolbar, toolbarActions } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-select-multiple-items', {
      detail: { containerId, itemIds, selectionType, showToolbar, toolbarActions, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log(' Multiple Items Selected:', { selectionType, count: itemIds.length });
  }

  private async executeShowSelectionToolbar(action: any): Promise<void> {
    const { selectedCount, actions, position } = action.data;
    
    // Dispatch custom event for React components to handle
    const event = new CustomEvent('ui-action-show-selection-toolbar', {
      detail: { selectedCount, actions, position, actionId: action.id }
    });
    window.dispatchEvent(event);

    console.log('🔧 Selection Toolbar Shown:', { selectedCount, actionCount: actions.length });
  }

  /**
   * Get action execution history
   */
  getHistory(): Array<{ action: AnyUIAction; response: ActionResponse }> {
    return [...this.actionHistory];
  }

  /**
   * Clear action history
   */
  clearHistory(): void {
    this.actionHistory = [];
  }
}

// Export singleton instance
export const uiActionDispatcher = UIActionDispatcher.getInstance();

// Export default
export default uiActionDispatcher;
