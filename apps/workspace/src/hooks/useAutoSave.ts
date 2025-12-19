/**
 * useAutoSave Hook
 * 
 * Easy-to-use React hook for silent auto-save functionality.
 * Automatically handles debouncing, retries, and error handling.
 * 
 * Usage:
 * ```tsx
 * const { autoSave } = useAutoSave();
 * 
 * // In your component
 * const handleChange = (newData) => {
 *   setData(newData);
 *   autoSave.canvas(canvasId, newData, workspaceId);
 * };
 * ```
 */

import { useRef, useCallback } from 'react';
import { autoSaveService } from '@/services/autoSave.service';
import { useWorkspace } from '@/store/workspace';

interface UseAutoSaveReturn {
  autoSave: {
    canvas: (canvasId: string, canvasState: any) => void;
    task: (taskId: string, taskData: any) => void;
    output: (outputId: string, outputData: any) => void;
    project: (projectId: string, projectData: any) => void;
    wikiPage: (pageId: string, pageData: any) => void;
    workflow: (workflowId: string, workflowData: any) => void;
    settings: (settingsType: 'user' | 'workspace', settingsData: any) => void;
    workspaceState: (state: any) => void;
  };
  flush: () => void;
  cancel: () => void;
}

export const useAutoSave = (): UseAutoSaveReturn => {
  const { currentWorkspace } = useWorkspace();
  const workspaceId = currentWorkspace?.id || '';

  // Keep track of the auto-save service instance
  const serviceRef = useRef(autoSaveService);

  // Canvas auto-save
  const saveCanvas = useCallback((canvasId: string, canvasState: any) => {
    if (!workspaceId) {
      console.warn('Cannot auto-save: workspace ID not available');
      return;
    }
    serviceRef.current.autoSaveCanvas(canvasId, canvasState, workspaceId);
  }, [workspaceId]);

  // Task auto-save
  const saveTask = useCallback((taskId: string, taskData: any) => {
    if (!workspaceId) {
      console.warn('Cannot auto-save: workspace ID not available');
      return;
    }
    serviceRef.current.autoSaveTask(taskId, taskData, workspaceId);
  }, [workspaceId]);

  // Output auto-save
  const saveOutput = useCallback((outputId: string, outputData: any) => {
    if (!workspaceId) {
      console.warn('Cannot auto-save: workspace ID not available');
      return;
    }
    serviceRef.current.autoSaveOutput(outputId, outputData, workspaceId);
  }, [workspaceId]);

  // Project auto-save
  const saveProject = useCallback((projectId: string, projectData: any) => {
    if (!workspaceId) {
      console.warn('Cannot auto-save: workspace ID not available');
      return;
    }
    serviceRef.current.autoSaveProject(projectId, projectData, workspaceId);
  }, [workspaceId]);

  // Wiki page auto-save
  const saveWikiPage = useCallback((pageId: string, pageData: any) => {
    if (!workspaceId) {
      console.warn('Cannot auto-save: workspace ID not available');
      return;
    }
    serviceRef.current.autoSaveWikiPage(pageId, pageData, workspaceId);
  }, [workspaceId]);

  // Workflow auto-save
  const saveWorkflow = useCallback((workflowId: string, workflowData: any) => {
    if (!workspaceId) {
      console.warn('Cannot auto-save: workspace ID not available');
      return;
    }
    serviceRef.current.autoSaveWorkflow(workflowId, workflowData, workspaceId);
  }, [workspaceId]);

  // Settings auto-save
  const saveSettings = useCallback((settingsType: 'user' | 'workspace', settingsData: any) => {
    if (!workspaceId) {
      console.warn('Cannot auto-save: workspace ID not available');
      return;
    }
    serviceRef.current.autoSaveSettings(settingsType, settingsData, workspaceId);
  }, [workspaceId]);

  // Workspace state auto-save
  const saveWorkspaceState = useCallback((state: any) => {
    if (!workspaceId) {
      console.warn('Cannot auto-save: workspace ID not available');
      return;
    }
    serviceRef.current.autoSaveWorkspaceState(workspaceId, state);
  }, [workspaceId]);

  // Flush all pending saves
  const flush = useCallback(() => {
    serviceRef.current.flushAll();
  }, []);

  // Cancel all pending saves
  const cancel = useCallback(() => {
    serviceRef.current.cancelAll();
  }, []);

  return {
    autoSave: {
      canvas: saveCanvas,
      task: saveTask,
      output: saveOutput,
      project: saveProject,
      wikiPage: saveWikiPage,
      workflow: saveWorkflow,
      settings: saveSettings,
      workspaceState: saveWorkspaceState,
    },
    flush,
    cancel,
  };
};
