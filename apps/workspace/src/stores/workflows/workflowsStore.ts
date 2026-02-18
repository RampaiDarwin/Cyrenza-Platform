/**
 * Cyrenza Prompt-Based Workflows Store
 *
 * Manages the conversational, human-supervised AI work execution system.
 * This is NOT a traditional workflow builder - it uses natural language
 * and AI-driven execution with human checkpoints.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  workflowTemplatesApi,
  workflowRunsApi,
  workflowCheckpointsApi,
} from '@/lib/api/workflows';
import { eventBus } from '@/lib/eventBus';
import { useUIStore } from '@/stores/ui/uiStore';
import { isSilentError } from '@/lib/api/errors';
import type {
  WorkflowsStore,
  WorkflowsState,
  WorkflowTemplate,
  WorkflowRun,
  WorkflowMessage,
  Checkpoint,
  WorkflowStreamingState,
  CreateTemplateRequest,
  UpdateTemplateRequest,
  StartRunRequest,
  SendWorkflowMessageRequest,
  RespondToCheckpointRequest,
  WorkflowIndustry,
  ArtifactType,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialStreamingState: WorkflowStreamingState = {
  isStreaming: false,
  currentRunId: null,
  streamedContent: '',
  thinking: null,
  currentAgent: undefined,
  streamingArtifact: undefined,
};

const initialState: WorkflowsState = {
  templates: new Map(),
  runs: new Map(),
  messagesByRun: new Map(),
  activeRuns: new Set(),
  pendingCheckpoints: new Map(),
  currentTemplateId: null,
  currentRunId: null,
  streaming: initialStreamingState,
  isLoading: false,
  isSaving: false,
  isRunning: false,
  isSendingMessage: false,
  error: null,
};

// =============================================================================
// STORE
// =============================================================================

export const useWorkflowsStore = create<WorkflowsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // TEMPLATE ACTIONS
      // =====================================================================

      fetchTemplates: async (industry?: WorkflowIndustry) => {
        set({ isLoading: true, error: null });

        try {
          const response = await workflowTemplatesApi.list(industry);

          const templates = new Map<string, WorkflowTemplate>();
          if (response?.items && Array.isArray(response.items)) {
            response.items.forEach((template) => {
              templates.set(template.template_id, template);
            });
          }

          set({ templates, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) console.warn('Failed to fetch workflow templates:', error);
        }
      },

      fetchTemplate: async (templateId: string) => {
        const { templates } = get();

        set({ isLoading: true });

        try {
          const template = await workflowTemplatesApi.get(templateId);

          const newTemplates = new Map(templates);
          newTemplates.set(templateId, template);

          set({ templates: newTemplates, isLoading: false });
          return template;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      createTemplate: async (request: CreateTemplateRequest) => {
        set({ isSaving: true, error: null });

        try {
          const template = await workflowTemplatesApi.create(request);

          const { templates } = get();
          const newTemplates = new Map(templates);
          newTemplates.set(template.template_id, template);

          set({
            templates: newTemplates,
            currentTemplateId: template.template_id,
            isSaving: false,
          });

          eventBus.emit('workflow:template_created', { templateId: template.template_id });
          return template;
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      updateTemplate: async (templateId: string, request: UpdateTemplateRequest) => {
        const { templates } = get();
        const template = templates.get(templateId);
        if (!template) return;

        // Optimistic update
        const updatedTemplate: WorkflowTemplate = {
          ...template,
          ...request,
          updated_at: new Date().toISOString(),
        };

        const newTemplates = new Map(templates);
        newTemplates.set(templateId, updatedTemplate);

        set({ templates: newTemplates, isSaving: true });

        try {
          await workflowTemplatesApi.update(templateId, request);
          set({ isSaving: false });
        } catch (error) {
          // Rollback
          set({ templates, isSaving: false });
          if (!isSilentError(error)) throw error;
        }
      },

      deleteTemplate: async (templateId: string) => {
        const { templates, currentTemplateId } = get();

        // Optimistic delete
        const newTemplates = new Map(templates);
        newTemplates.delete(templateId);

        set({
          templates: newTemplates,
          currentTemplateId: currentTemplateId === templateId ? null : currentTemplateId,
        });

        try {
          await workflowTemplatesApi.delete(templateId);
          eventBus.emit('workflow:template_deleted', { templateId });
        } catch (error) {
          // Rollback
          set({ templates, currentTemplateId });
          if (!isSilentError(error)) throw error;
        }
      },

      publishTemplate: async (templateId: string) => {
        const { templates } = get();
        const template = templates.get(templateId);
        if (!template) return;

        try {
          const updatedTemplate = await workflowTemplatesApi.publish(templateId);

          const newTemplates = new Map(templates);
          newTemplates.set(templateId, updatedTemplate);

          set({ templates: newTemplates });
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // RUN ACTIONS
      // =====================================================================

      startRun: async (request: StartRunRequest) => {
        set({ isRunning: true, error: null });

        try {
          const run = await workflowRunsApi.start(request);

          const { runs, activeRuns, messagesByRun } = get();
          const newRuns = new Map(runs);
          newRuns.set(run.run_id, run);

          const newActiveRuns = new Set(activeRuns);
          newActiveRuns.add(run.run_id);

          const newMessagesByRun = new Map(messagesByRun);
          newMessagesByRun.set(run.run_id, run.messages || []);

          set({
            runs: newRuns,
            activeRuns: newActiveRuns,
            messagesByRun: newMessagesByRun,
            currentRunId: run.run_id,
            isRunning: false,
          });

          eventBus.emit('workflow:run_started', { workflowId: request.template_id, runId: run.run_id });
          return run;
        } catch (error) {
          set({ isRunning: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      /**
       * Start a workflow run and navigate to Session view
       * This is the primary action for launching a workflow from the Workflows page
       */
      startWorkflowAndNavigate: async (templateId: string, title?: string) => {
        const { templates } = get();
        const template = templates.get(templateId);
        
        // Start the run
        const run = await get().startRun({
          template_id: templateId,
          title: title || template?.name || 'Workflow Run',
        });

        // Navigate to Session view
        useUIStore.getState().setCurrentRoute('session');

        return run;
      },

      /**
       * Clear current workflow run context (when exiting workflow mode)
       */
      clearCurrentRun: () => {
        set({
          currentRunId: null,
          streaming: initialStreamingState,
        });
      },

      fetchRuns: async (templateId?: string) => {
        set({ isLoading: true });

        try {
          const response = await workflowRunsApi.list(templateId);

          const { runs } = get();
          const newRuns = new Map(runs);

          if (response?.items && Array.isArray(response.items)) {
            response.items.forEach((run) => {
              newRuns.set(run.run_id, run);
            });
          }

          set({ runs: newRuns, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchRun: async (runId: string) => {
        try {
          const run = await workflowRunsApi.get(runId);

          const { runs, messagesByRun } = get();
          const newRuns = new Map(runs);
          newRuns.set(runId, run);

          const newMessagesByRun = new Map(messagesByRun);
          newMessagesByRun.set(runId, run.messages || []);

          set({ runs: newRuns, messagesByRun: newMessagesByRun });
          return run;
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      pauseRun: async (runId: string) => {
        try {
          const run = await workflowRunsApi.pause(runId);

          const { runs, activeRuns } = get();
          const newRuns = new Map(runs);
          newRuns.set(runId, run);

          const newActiveRuns = new Set(activeRuns);
          newActiveRuns.delete(runId);

          set({ runs: newRuns, activeRuns: newActiveRuns });
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      resumeRun: async (runId: string) => {
        try {
          const run = await workflowRunsApi.resume(runId);

          const { runs, activeRuns } = get();
          const newRuns = new Map(runs);
          newRuns.set(runId, run);

          const newActiveRuns = new Set(activeRuns);
          newActiveRuns.add(runId);

          set({ runs: newRuns, activeRuns: newActiveRuns });
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      cancelRun: async (runId: string) => {
        try {
          const run = await workflowRunsApi.cancel(runId);

          const { runs, activeRuns } = get();
          const newRuns = new Map(runs);
          newRuns.set(runId, run);

          const newActiveRuns = new Set(activeRuns);
          newActiveRuns.delete(runId);

          set({ runs: newRuns, activeRuns: newActiveRuns });

          eventBus.emit('workflow:run_cancelled', { workflowId: run.template_id, runId });
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // MESSAGE ACTIONS (Conversational)
      // =====================================================================

      sendMessage: async (runId: string, request: SendWorkflowMessageRequest) => {
        set({ isSendingMessage: true, error: null });

        // Add user message optimistically
        const userMessage: WorkflowMessage = {
          message_id: `temp-${Date.now()}`,
          run_id: runId,
          role: 'user',
          content: request.message,
          created_at: new Date().toISOString(),
        };

        const { messagesByRun } = get();
        const currentMessages = messagesByRun.get(runId) || [];
        const newMessagesByRun = new Map(messagesByRun);
        newMessagesByRun.set(runId, [...currentMessages, userMessage]);
        set({ messagesByRun: newMessagesByRun });

        // Start streaming state
        get().startStream(runId);

        try {
          const response = await workflowRunsApi.sendMessage(runId, request);

          // Create assistant message from response
          const assistantMessage: WorkflowMessage = {
            message_id: `msg-${Date.now()}`,
            run_id: runId,
            role: 'assistant',
            content: response.text,
            components: response.components,
            checkpoint: response.checkpoint,
            phase_outputs: response.phase_outputs,
            artifacts: response.artifacts,
            created_at: new Date().toISOString(),
          };

          // Update messages
          const updatedMessages = get().messagesByRun.get(runId) || [];
          const finalMessages = [...updatedMessages, assistantMessage];
          const finalMessagesByRun = new Map(get().messagesByRun);
          finalMessagesByRun.set(runId, finalMessages);

          // Update run state if there's a checkpoint
          if (response.checkpoint) {
            const { pendingCheckpoints } = get();
            const newPendingCheckpoints = new Map(pendingCheckpoints);
            newPendingCheckpoints.set(response.checkpoint.checkpoint_id, response.checkpoint);
            set({ pendingCheckpoints: newPendingCheckpoints });
          }

          // Update run status
          const { runs } = get();
          const run = runs.get(runId);
          if (run) {
            const updatedRun: WorkflowRun = {
              ...run,
              status: response.completed ? 'completed' : 
                      response.awaiting_checkpoint ? 'awaiting_input' : 'in_progress',
            };
            const newRuns = new Map(runs);
            newRuns.set(runId, updatedRun);
            set({ runs: newRuns });
          }

          set({ messagesByRun: finalMessagesByRun, isSendingMessage: false });
          get().finalizeStream();

          if (response.completed) {
            eventBus.emit('workflow:run_completed', { workflowId: run?.template_id || '', runId });
          }
        } catch (error) {
          set({ isSendingMessage: false, error: (error as Error).message });
          get().finalizeStream();
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // CHECKPOINT ACTIONS
      // =====================================================================

      fetchPendingCheckpoints: async () => {
        try {
          const checkpoints = await workflowCheckpointsApi.getPending();

          const pendingCheckpoints = new Map<string, Checkpoint>();
          checkpoints.forEach((checkpoint) => {
            pendingCheckpoints.set(checkpoint.checkpoint_id, checkpoint);
          });

          set({ pendingCheckpoints });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch pending checkpoints:', error);
        }
      },

      respondToCheckpoint: async (runId: string, checkpointId: string, request: RespondToCheckpointRequest) => {
        try {
          const run = await workflowCheckpointsApi.respond(runId, checkpointId, request);

          const { runs, pendingCheckpoints } = get();
          const newRuns = new Map(runs);
          newRuns.set(runId, run);

          const newPendingCheckpoints = new Map(pendingCheckpoints);
          newPendingCheckpoints.delete(checkpointId);

          set({ runs: newRuns, pendingCheckpoints: newPendingCheckpoints });

          eventBus.emit('workflow:checkpoint_responded', { runId, checkpointId });
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // EDITOR ACTIONS
      // =====================================================================

      selectTemplate: (templateId: string | null) => {
        set({ currentTemplateId: templateId, currentRunId: null });

        if (templateId) {
          const { templates } = get();
          if (!templates.has(templateId)) {
            get().fetchTemplate(templateId);
          }
        }
      },

      selectRun: (runId: string | null) => {
        set({ currentRunId: runId });

        if (runId) {
          const { runs, messagesByRun } = get();
          if (!runs.has(runId)) {
            get().fetchRun(runId);
          } else if (!messagesByRun.has(runId)) {
            // Fetch messages for this run
            workflowRunsApi.getMessages(runId).then((messages) => {
              const newMessagesByRun = new Map(get().messagesByRun);
              newMessagesByRun.set(runId, messages);
              set({ messagesByRun: newMessagesByRun });
            });
          }
        }
      },

      // =====================================================================
      // STREAMING ACTIONS
      // =====================================================================

      appendStreamChunk: (chunk: string) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            streamedContent: state.streaming.streamedContent + chunk,
          },
        }));
      },

      setThinking: (thinking: string | null) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            thinking,
          },
        }));
      },

      setStreamingAgent: (agent) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            currentAgent: agent,
          },
        }));
      },

      startArtifactStream: (artifact: { artifact_id: string; type: ArtifactType; title: string }) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            streamingArtifact: {
              ...artifact,
              content: '',
            },
          },
        }));
      },

      appendArtifactToken: (token: string) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            streamingArtifact: state.streaming.streamingArtifact
              ? {
                  ...state.streaming.streamingArtifact,
                  content: state.streaming.streamingArtifact.content + token,
                }
              : undefined,
          },
        }));
      },

      finalizeArtifact: () => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            streamingArtifact: undefined,
          },
        }));
      },

      startStream: (runId: string) => {
        set({
          streaming: {
            isStreaming: true,
            currentRunId: runId,
            streamedContent: '',
            thinking: null,
            currentAgent: undefined,
            streamingArtifact: undefined,
          },
        });
      },

      finalizeStream: () => {
        set({
          streaming: initialStreamingState,
        });
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }),
    { name: 'WorkflowsStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectTemplatesList = (state: WorkflowsStore) =>
  Array.from(state.templates.values());

export const selectActiveTemplates = (state: WorkflowsStore) =>
  Array.from(state.templates.values()).filter((t) => t.status === 'active');

export const selectCurrentTemplate = (state: WorkflowsStore) => {
  if (!state.currentTemplateId) return null;
  return state.templates.get(state.currentTemplateId) || null;
};

export const selectRunsList = (state: WorkflowsStore) =>
  Array.from(state.runs.values());

export const selectActiveRunsList = (state: WorkflowsStore) =>
  Array.from(state.runs.values()).filter((r) => state.activeRuns.has(r.run_id));

export const selectCurrentRun = (state: WorkflowsStore) => {
  if (!state.currentRunId) return null;
  return state.runs.get(state.currentRunId) || null;
};

export const selectCurrentRunMessages = (state: WorkflowsStore) => {
  if (!state.currentRunId) return [];
  return state.messagesByRun.get(state.currentRunId) || [];
};

export const selectPendingCheckpointsList = (state: WorkflowsStore) =>
  Array.from(state.pendingCheckpoints.values());

export const selectHasActiveRuns = (state: WorkflowsStore) => state.activeRuns.size > 0;

export const selectIsStreaming = (state: WorkflowsStore) => state.streaming.isStreaming;

// =============================================================================
// LEGACY SELECTORS (For backwards compatibility)
// =============================================================================

/** @deprecated Use selectTemplatesList instead */
export const selectWorkflowsList = selectTemplatesList;

/** @deprecated Use selectActiveTemplates instead */
export const selectActiveWorkflows = selectActiveTemplates;

/** @deprecated Use selectCurrentTemplate instead */
export const selectCurrentWorkflow = selectCurrentTemplate;

/** @deprecated Use selectRunsList instead */
export const selectWorkflowRuns = (_workflowId: string) => (state: WorkflowsStore) =>
  Array.from(state.runs.values()).filter((r) => r.template_id === _workflowId);

/** @deprecated Use selectActiveRunsList instead */
export const selectActiveRuns = selectActiveRunsList;

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('workspace:changed', () => {
  useWorkflowsStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useWorkflowsStore.getState().reset();
});
