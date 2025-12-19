/**
 * Auto-Save Service
 * 
 * Silent, invisible background auto-save for all workspace data.
 * Inspired by Google Docs, Notion, Figma - no UI indicators, just works.
 * 
 * Features:
 * - Debounced saves (2-3 second delay)
 * - Automatic retry with exponential backoff
 * - Silent operation - only shows errors after 3 failed attempts
 * - Supports: Canvas, Tasks, Outputs, Projects, Wiki, Workflows, Settings
 * - Uses unified service pattern (POST /api/v1/service/{service_name})
 */

import { callService } from './unified-service';

interface AutoSaveOptions {
  debounceMs?: number;
  retryCount?: number;
  silent?: boolean;
}

// Simple debounce implementation (no external dependencies)
function debounce<T extends (...args: any[]) => any>(
  func: T,
  waitMs: number
): T & { flush: () => void; cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T> | null = null;

  const debounced = ((...args: Parameters<T>) => {
    lastArgs = args;
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
      timeoutId = null;
      lastArgs = null;
    }, waitMs);
  }) as T & { flush: () => void; cancel: () => void };

  debounced.flush = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      if (lastArgs !== null) {
        func(...lastArgs);
      }
      timeoutId = null;
      lastArgs = null;
    }
  };

  debounced.cancel = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
      lastArgs = null;
    }
  };

  return debounced;
}

// Simple toast notification (minimal implementation)
const showError = (message: string, description?: string) => {
  if (typeof window !== 'undefined') {
    console.error(message, description);
    // You can implement a proper toast UI here later
    // For now, just console.error
  }
};

interface RetryState {
  [key: string]: number; // Track retry count per entity
}

class AutoSaveService {
  private readonly DEFAULT_DEBOUNCE = 2000; // 2 seconds
  private readonly MAX_RETRIES = 3;
  private retryState: RetryState = {};

  /**
   * Canvas Auto-Save (Spreadsheet/Document)
   * Saves cell data, formulas, formatting, cursor position
   */
  autoSaveCanvas = debounce(async (
    canvasId: string,
    canvasState: any,
    workspaceId: string,
    options?: AutoSaveOptions
  ) => {
    const retryKey = `canvas-${canvasId}`;
    
    try {
      const response = await callService('workspace', 'update_canvas', {
        canvas_id: canvasId,
        workspace_id: workspaceId,
        state: canvasState,
        last_modified: new Date().toISOString()
      });
      
      if (response.success) {
        // Reset retry count on success
        this.retryState[retryKey] = 0;
        
        // Silent success - only log in development
        if (import.meta.env.DEV) {
          console.log('Canvas auto-saved:', canvasId);
        }
      } else {
        throw new Error(response.message || 'Save failed');
      }
      
    } catch (error) {
      await this.handleSaveError(error, retryKey, () => {
        this.autoSaveCanvas(canvasId, canvasState, workspaceId, options);
      }, 'canvas');
    }
  }, this.DEFAULT_DEBOUNCE);

  /**
   * Task Auto-Save
   * Saves task status, messages, AI interactions
   */
  autoSaveTask = debounce(async (
    taskId: string,
    taskData: any,
    workspaceId: string,
    options?: AutoSaveOptions
  ) => {
    const retryKey = `task-${taskId}`;
    
    try {
      const response = await callService('workspace', 'update_task', {
        task_id: taskId,
        workspace_id: workspaceId,
        ...taskData,
        updated_at: new Date().toISOString()
      });
      
      if (response.success) {
        this.retryState[retryKey] = 0;
        
        if (import.meta.env.DEV) {
          console.log('Task auto-saved:', taskId);
        }
      } else {
        throw new Error(response.message || 'Save failed');
      }
      
    } catch (error) {
      await this.handleSaveError(error, retryKey, () => {
        this.autoSaveTask(taskId, taskData, workspaceId, options);
      }, 'task');
    }
  }, this.DEFAULT_DEBOUNCE);

  /**
   * Output Auto-Save
   * Saves generated files, content, metadata
   */
  autoSaveOutput = debounce(async (
    outputId: string,
    outputData: any,
    workspaceId: string,
    options?: AutoSaveOptions
  ) => {
    const retryKey = `output-${outputId}`;
    
    try {
      const response = await callService('workspace', 'update_output', {
        output_id: outputId,
        workspace_id: workspaceId,
        ...outputData,
        updated_at: new Date().toISOString()
      });
      
      if (response.success) {
        this.retryState[retryKey] = 0;
        
        if (import.meta.env.DEV) {
          console.log('Output auto-saved:', outputId);
        }
      } else {
        throw new Error(response.message || 'Save failed');
      }
      
    } catch (error) {
      await this.handleSaveError(error, retryKey, () => {
        this.autoSaveOutput(outputId, outputData, workspaceId, options);
      }, 'output');
    }
  }, this.DEFAULT_DEBOUNCE);

  /**
   * Project Auto-Save
   * Saves project metadata, tasks list, members
   */
  autoSaveProject = debounce(async (
    projectId: string,
    projectData: any,
    workspaceId: string,
    options?: AutoSaveOptions
  ) => {
    const retryKey = `project-${projectId}`;
    
    try {
      const response = await callService('projects', 'update', {
        project_id: projectId,
        workspace_id: workspaceId,
        ...projectData,
        updated_at: new Date().toISOString()
      });
      
      if (response.success) {
        this.retryState[retryKey] = 0;
        
        if (import.meta.env.DEV) {
          console.log('Project auto-saved:', projectId);
        }
      } else {
        throw new Error(response.message || 'Save failed');
      }
      
    } catch (error) {
      await this.handleSaveError(error, retryKey, () => {
        this.autoSaveProject(projectId, projectData, workspaceId, options);
      }, 'project');
    }
  }, this.DEFAULT_DEBOUNCE);

  /**
   * Wiki Page Auto-Save
   * Saves page content, structure, formatting
   */
  autoSaveWikiPage = debounce(async (
    pageId: string,
    pageData: any,
    workspaceId: string,
    options?: AutoSaveOptions
  ) => {
    const retryKey = `wiki-${pageId}`;
    
    try {
      const response = await callService('wiki', 'update', {
        page_id: pageId,
        workspace_id: workspaceId,
        ...pageData,
        updated_at: new Date().toISOString()
      });
      
      if (response.success) {
        this.retryState[retryKey] = 0;
        
        if (import.meta.env.DEV) {
          console.log('Wiki page auto-saved:', pageId);
        }
      } else {
        throw new Error(response.message || 'Save failed');
      }
      
    } catch (error) {
      await this.handleSaveError(error, retryKey, () => {
        this.autoSaveWikiPage(pageId, pageData, workspaceId, options);
      }, 'wiki page');
    }
  }, this.DEFAULT_DEBOUNCE);

  /**
   * Workflow Auto-Save
   * Saves nodes, connections, flow logic
   */
  autoSaveWorkflow = debounce(async (
    workflowId: string,
    workflowData: any,
    workspaceId: string,
    options?: AutoSaveOptions
  ) => {
    const retryKey = `workflow-${workflowId}`;
    
    try {
      const response = await callService('builder', 'update_workflow', {
        workflow_id: workflowId,
        workspace_id: workspaceId,
        ...workflowData,
        updated_at: new Date().toISOString()
      });
      
      if (response.success) {
        this.retryState[retryKey] = 0;
        
        if (import.meta.env.DEV) {
          console.log('Workflow auto-saved:', workflowId);
        }
      } else {
        throw new Error(response.message || 'Save failed');
      }
      
    } catch (error) {
      await this.handleSaveError(error, retryKey, () => {
        this.autoSaveWorkflow(workflowId, workflowData, workspaceId, options);
      }, 'workflow');
    }
  }, this.DEFAULT_DEBOUNCE);

  /**
   * Settings Auto-Save
   * Saves user preferences or workspace settings
   */
  autoSaveSettings = debounce(async (
    settingsType: 'user' | 'workspace',
    settingsData: any,
    workspaceId: string,
    options?: AutoSaveOptions
  ) => {
    const retryKey = `settings-${settingsType}-${workspaceId}`;
    
    try {
      const response = await callService('settings', 'update', {
        settings_type: settingsType,
        workspace_id: workspaceId,
        ...settingsData,
        updated_at: new Date().toISOString()
      });
      
      if (response.success) {
        this.retryState[retryKey] = 0;
        
        if (import.meta.env.DEV) {
          console.log('Settings auto-saved:', settingsType);
        }
      } else {
        throw new Error(response.message || 'Save failed');
      }
      
    } catch (error) {
      await this.handleSaveError(error, retryKey, () => {
        this.autoSaveSettings(settingsType, settingsData, workspaceId, options);
      }, 'settings');
    }
  }, this.DEFAULT_DEBOUNCE);

  /**
   * Workspace State Auto-Save
   * Saves navigation, sidebar state, current route
   */
  autoSaveWorkspaceState = debounce(async (
    workspaceId: string,
    state: any,
    options?: AutoSaveOptions
  ) => {
    const retryKey = `workspace-state-${workspaceId}`;
    
    try {
      const response = await callService('workspace', 'update_state', {
        workspace_id: workspaceId,
        state,
        updated_at: new Date().toISOString()
      });
      
      if (response.success) {
        this.retryState[retryKey] = 0;
        
        if (import.meta.env.DEV) {
          console.log('Workspace state auto-saved');
        }
      } else {
        throw new Error(response.message || 'Save failed');
      }
      
    } catch (error) {
      await this.handleSaveError(error, retryKey, () => {
        this.autoSaveWorkspaceState(workspaceId, state, options);
      }, 'workspace state');
    }
  }, this.DEFAULT_DEBOUNCE * 5); // 10 seconds for workspace state

  /**
   * Handle save errors with automatic retry
   * Only shows user notification after MAX_RETRIES failed attempts
   */
  private async handleSaveError(
    error: any,
    retryKey: string,
    retryFn: () => void,
    entityType: string
  ): Promise<void> {
    // Increment retry count
    this.retryState[retryKey] = (this.retryState[retryKey] || 0) + 1;
    const retryCount = this.retryState[retryKey];
    
    if (retryCount < this.MAX_RETRIES) {
      // Silent retry with exponential backoff
      const backoffMs = 1000 * Math.pow(2, retryCount - 1); // 1s, 2s, 4s
      
      if (import.meta.env.DEV) {
        console.warn(`Auto-save failed (attempt ${retryCount}/${this.MAX_RETRIES}), retrying in ${backoffMs}ms...`);
      }
      
      setTimeout(retryFn, backoffMs);
    } else {
      // Max retries exceeded - show error to user
      console.error(`Auto-save failed after ${this.MAX_RETRIES} attempts:`, error);
      
      showError(
        `Unable to save ${entityType}`,
        'Please check your internet connection and try again.'
      );
      
      // Reset retry count
      this.retryState[retryKey] = 0;
    }
  }

  /**
   * Flush all pending saves immediately
   * Called on page unload or manual save action
   */
  async flushAll(): Promise<void> {
    // Flush all debounced functions
    this.autoSaveCanvas.flush();
    this.autoSaveTask.flush();
    this.autoSaveOutput.flush();
    this.autoSaveProject.flush();
    this.autoSaveWikiPage.flush();
    this.autoSaveWorkflow.flush();
    this.autoSaveSettings.flush();
    this.autoSaveWorkspaceState.flush();
    
    if (import.meta.env.DEV) {
      console.log('All pending saves flushed');
    }
  }

  /**
   * Cancel all pending saves
   * Called when user navigates away without saving
   */
  cancelAll(): void {
    this.autoSaveCanvas.cancel();
    this.autoSaveTask.cancel();
    this.autoSaveOutput.cancel();
    this.autoSaveProject.cancel();
    this.autoSaveWikiPage.cancel();
    this.autoSaveWorkflow.cancel();
    this.autoSaveSettings.cancel();
    this.autoSaveWorkspaceState.cancel();
    
    if (import.meta.env.DEV) {
      console.log('All pending saves cancelled');
    }
  }

  /**
   * Clear retry state (useful for testing or manual reset)
   */
  clearRetryState(): void {
    this.retryState = {};
  }
}

// Export singleton instance
export const autoSaveService = new AutoSaveService();

// Flush saves before page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    autoSaveService.flushAll();
  });
}
