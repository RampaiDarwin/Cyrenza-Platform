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
  workflowMarketplaceApi,
} from '@/lib/api/workflows';
import { streamChat } from '@/lib/streaming/sse';
import { isRateLimitError } from '@/lib/api/errors';
import { eventBus } from '@/lib/eventBus';
// UI store decoupled — communicate via eventBus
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
  MarketplaceTier,
  RateListingRequest,
  EditPhaseRequest,
  ExecutionMode,
  TemplateVersion,
  ParseWorkflowResponse,
} from './types';
import type { SSEConnection } from '@/lib/streaming/sse';

// =============================================================================
// POLLING REGISTRY (intervals can't be serialized in Zustand state)
// =============================================================================

const POLL_INTERVAL_MS = 7000; // 7s — within 5-10s guide recommendation
const pollingTimers = new Map<string, ReturnType<typeof setInterval>>();

// =============================================================================
// RETRY HELPER (exponential backoff for 429)
// =============================================================================

const MAX_RETRIES = 2;

async function withRateLimitRetry<T>(
  fn: () => Promise<T>,
  onRetry?: (retryAfter: number, attempt: number) => void,
): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error) {
      if (isRateLimitError(error) && attempt < MAX_RETRIES) {
        attempt++;
        const retryAfter = (error as { retryAfterSeconds?: number }).retryAfterSeconds ?? 30;
        // Exponential backoff: use retry_after * attempt
        const waitMs = retryAfter * attempt * 1000;
        onRetry?.(retryAfter * attempt, attempt);
        await new Promise(resolve => setTimeout(resolve, waitMs));
        continue;
      }
      throw error;
    }
  }
}

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialStreamingState: WorkflowStreamingState = {
  isStreaming: false,
  currentRunId: null,
  streamedContent: '',
  reasoning: { isStreaming: false, content: '' },
  currentAgent: undefined,
  activeToolCalls: new Map(),
  awaitingInput: false,
};

// Active SSE connection for interactive workflow streams
let activeConnection: SSEConnection | null = null;

const initialState: WorkflowsState = {
  templates: new Map(),
  runs: new Map(),
  messagesByRun: new Map(),
  activeRuns: new Set(),
  pendingCheckpoints: new Map(),
  currentTemplateId: null,
  currentRunId: null,
  streaming: initialStreamingState,
  marketplaceListings: [],
  featuredListings: [],
  marketplaceLoading: false,
  rateLimitRetryAfter: null,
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

      fetchTemplates: async (industry?: WorkflowIndustry, executionMode?: string) => {
        set({ isLoading: true, error: null });

        try {
          const response = await workflowTemplatesApi.list(industry, 1, 20, executionMode);

          const templates = new Map<string, WorkflowTemplate>();
          if (response?.items && Array.isArray(response.items)) {
            response.items.forEach((template) => {
              // Normalize legacy 'background' → 'autonomous'
              if ((template.execution_mode as string) === 'background') {
                template.execution_mode = 'autonomous';
              }
              templates.set(template.template_id, template);
            });
          }

          set({ templates, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) console.warn('Failed to fetch workflow templates:', error);
        }
      },

      parseWorkflow: async (text: string, workspaceId?: string, context?: Record<string, unknown>) => {
        try {
          const result = await workflowTemplatesApi.parse(text, workspaceId, context);
          return result;
        } catch (error) {
          set({ error: (error as Error).message });
          throw error;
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

        // Optimistic update — strip null values (null means "remove" in the API, undefined means "keep")
        const cleanedRequest = Object.fromEntries(
          Object.entries(request).filter(([, v]) => v !== null)
        );
        const updatedTemplate: WorkflowTemplate = {
          ...template,
          ...cleanedRequest,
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
      // TEMPLATE VERSIONING
      // =====================================================================

      fetchTemplateVersions: async (templateId: string) => {
        try {
          const response = await workflowTemplatesApi.listVersions(templateId);
          return response.versions;
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
          return [];
        }
      },

      rollbackTemplate: async (templateId: string, version: number) => {
        set({ isSaving: true, error: null });
        try {
          const template = await workflowTemplatesApi.rollback(templateId, version);
          const { templates } = get();
          const newTemplates = new Map(templates);
          newTemplates.set(templateId, template);
          set({ templates: newTemplates, isSaving: false });
          eventBus.emit('workflow:template_rollback', { templateId, version });
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // RUN ACTIONS
      // =====================================================================

      startRun: async (request: StartRunRequest) => {
        set({ isRunning: true, error: null, rateLimitRetryAfter: null });

        try {
          const run = await withRateLimitRetry(
            () => workflowRunsApi.start(request),
            (retryAfter, attempt) => {
              set({ rateLimitRetryAfter: retryAfter, error: `Rate limited. Retrying (${attempt}/${MAX_RETRIES})...` });
            },
          );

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

          // Handle execution mode:
          // - interactive: uses SSE streaming (no polling)
          // - autonomous/scheduled: may complete immediately or need polling
          const mode = request.execution_mode || run.execution_mode || 'interactive';
          if (mode !== 'interactive') {
            // Autonomous runs may return already completed (immediate execution)
            if (run.status === 'completed' || run.status === 'failed') {
              const updatedActiveRuns = new Set(get().activeRuns);
              updatedActiveRuns.delete(run.run_id);
              set({ activeRuns: updatedActiveRuns });
              eventBus.emit('workflow:run_completed', { workflowId: request.template_id, runId: run.run_id });
            } else {
              get().startPolling(run.run_id);
            }
          }

          return run;
        } catch (error) {
          if (isRateLimitError(error)) {
            set({ isRunning: false, rateLimitRetryAfter: (error as { retryAfterSeconds?: number }).retryAfterSeconds ?? 60, error: 'Rate limit reached. Please wait before starting another workflow.' });
          } else {
            set({ isRunning: false, error: (error as Error).message });
          }
          if (!isSilentError(error)) throw error;
        }
      },

      /**
       * Start a workflow run and navigate to Session view
       * This is the primary action for launching a workflow from the Workflows page
       */
      startWorkflowAndNavigate: async (templateId: string, title?: string, executionMode?: ExecutionMode) => {
        const { templates } = get();
        const template = templates.get(templateId);

        const mode = executionMode || 'interactive';

        // Start the run
        const run = await get().startRun({
          template_id: templateId,
          title: title || template?.name || 'Workflow Run',
          execution_mode: mode,
        });

        // Navigate to Session view for interactive, stay on Workflows for autonomous/scheduled
        if (mode === 'interactive') {
          eventBus.emit('workflow:navigate', { route: 'session' });
        }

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

          get().stopPolling(runId);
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
        const { runs } = get();
        const run = runs.get(runId);
        const isInteractive = !run?.execution_mode || run.execution_mode === 'interactive';

        set({ isSendingMessage: true, error: null, rateLimitRetryAfter: null });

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

        // Create placeholder assistant message for streaming
        const assistantMessageId = `msg-${Date.now()}`;

        if (isInteractive) {
          // ── SSE STREAMING (same events as chat) ──
          const streamUrl = workflowRunsApi.getStreamUrl(runId);

          // Abort any existing connection
          if (activeConnection) {
            activeConnection.abort();
            activeConnection = null;
          }

          // Track message_start data for finalization
          let serverMessageId: string | undefined;
          let stopReason: string | undefined;
          const blockTracker = new Map<number, { type: string; tool_id?: string }>();

          activeConnection = streamChat({
            url: streamUrl,
            body: {
              message: request.message,
              attachments: request.attachments,
            },
            onMessageStart: (event) => {
              serverMessageId = event.message?.id;
              if (event.message?.agent_id || event.message?.agent_name) {
                get().setStreamingAgent({
                  agent_id: event.message.agent_id || '',
                  agent_name: event.message.agent_name || '',
                });
              }
            },
            onBlockDelta: (event) => {
              const delta = event.delta;
              if (delta.type === 'text_delta') {
                get().appendStreamChunk(delta.text);
              } else if (delta.type === 'thinking_delta') {
                get().appendReasoningChunk(delta.thinking);
              }
            },
            onBlockStart: (event) => {
              const block = event.content_block;
              if (block.type === 'tool_use') {
                blockTracker.set(event.index, { type: 'tool_use', tool_id: block.id });
                get().startToolCall(block.id, block.name);
              } else {
                blockTracker.set(event.index, { type: block.type });
              }
            },
            onBlockStop: (event) => {
              const tracked = blockTracker.get(event.index);
              blockTracker.delete(event.index);
              if (tracked?.type === 'tool_use' && tracked.tool_id) {
                const success = (event.metadata.success as boolean) ?? true;
                get().endToolCall(tracked.tool_id, success);
              }
            },
            onMessageDelta: (event) => {
              stopReason = event.delta?.stop_reason;
            },
            onMessageStop: () => {
              activeConnection = null;
              const finalContent = get().streaming.streamedContent;

              // Create finalized assistant message
              const assistantMessage: WorkflowMessage = {
                message_id: serverMessageId || assistantMessageId,
                run_id: runId,
                role: 'assistant',
                content: finalContent,
                created_at: new Date().toISOString(),
                agent_id: get().streaming.currentAgent?.agent_id,
                agent_name: get().streaming.currentAgent?.agent_name,
              };

              const updatedMessages = get().messagesByRun.get(runId) || [];
              const finalMessagesByRun = new Map(get().messagesByRun);
              finalMessagesByRun.set(runId, [...updatedMessages, assistantMessage]);

              // Update run status
              const currentRun = get().runs.get(runId);
              if (currentRun) {
                const newRuns = new Map(get().runs);
                newRuns.set(runId, {
                  ...currentRun,
                  status: stopReason === 'end_turn' ? 'in_progress' : currentRun.status,
                });
                set({ runs: newRuns });
              }

              set({ messagesByRun: finalMessagesByRun, isSendingMessage: false });
              get().finalizeStream();

              // Refresh run to get latest status/phases from backend
              if (stopReason === 'end_turn' && currentRun) {
                get().fetchRun(runId);
              }
            },
            onError: (error) => {
              activeConnection = null;
              const errorMessage = error.error_message || 'Workflow stream error';
              console.error('[WorkflowsStore] Stream error:', { code: error.error_code, message: errorMessage });

              set({ isSendingMessage: false, error: errorMessage });
              get().finalizeStream();
            },
          });
        } else {
          // ── SYNCHRONOUS (background/scheduled — use REST endpoint) ──
          try {
            const response = await withRateLimitRetry(
              () => workflowRunsApi.sendMessage(runId, request),
              (retryAfter, attempt) => {
                set({ rateLimitRetryAfter: retryAfter, error: `Rate limited. Retrying (${attempt}/${MAX_RETRIES})...` });
              },
            );

            set({ rateLimitRetryAfter: null });

            const assistantMessage: WorkflowMessage = {
              message_id: assistantMessageId,
              run_id: runId,
              role: 'assistant',
              content: response.text,
              components: response.components,
              checkpoint: response.checkpoint,
              phase_outputs: response.phase_outputs,
              artifacts: response.artifacts,
              created_at: new Date().toISOString(),
            };

            const updatedMessages = get().messagesByRun.get(runId) || [];
            const finalMessages = [...updatedMessages, assistantMessage];
            const finalMessagesByRun = new Map(get().messagesByRun);
            finalMessagesByRun.set(runId, finalMessages);

            if (response.checkpoint) {
              const { pendingCheckpoints } = get();
              const newPendingCheckpoints = new Map(pendingCheckpoints);
              newPendingCheckpoints.set(response.checkpoint.checkpoint_id, response.checkpoint);
              set({ pendingCheckpoints: newPendingCheckpoints });
            }

            const currentRun = get().runs.get(runId);
            if (currentRun) {
              const updatedPhases = currentRun.phases ? [...currentRun.phases] : [];
              if (response.new_phase) {
                const existingIdx = updatedPhases.findIndex(p => p.phase_id === response.new_phase!.phase_id);
                if (existingIdx >= 0) {
                  updatedPhases[existingIdx] = response.new_phase;
                } else {
                  updatedPhases.push(response.new_phase);
                }
              }
              const updatedRun: WorkflowRun = {
                ...currentRun,
                phases: updatedPhases,
                current_phase: response.new_phase ?? currentRun.current_phase,
                status: response.completed ? 'completed' :
                        response.awaiting_checkpoint ? 'awaiting_input' : 'in_progress',
              };
              const newRuns = new Map(get().runs);
              newRuns.set(runId, updatedRun);
              set({ runs: newRuns });
            }

            set({ messagesByRun: finalMessagesByRun, isSendingMessage: false });
            get().finalizeStream();

            if (response.completed) {
              get().stopPolling(runId);
              eventBus.emit('workflow:run_completed', { workflowId: currentRun?.template_id || '', runId });
            }
          } catch (error) {
            if (isRateLimitError(error)) {
              set({ isSendingMessage: false, rateLimitRetryAfter: (error as { retryAfterSeconds?: number }).retryAfterSeconds ?? 60, error: 'Rate limit reached. Please wait before sending another message.' });
            } else {
              set({ isSendingMessage: false, error: (error as Error).message });
            }
            get().finalizeStream();
            if (!isSilentError(error)) throw error;
          }
        }
      },

      // =====================================================================
      // REGENERATE / EDIT ACTIONS
      // =====================================================================

      regenerateLastPhase: async (runId: string) => {
        set({ isRunning: true, error: null });
        try {
          const response = await workflowRunsApi.regenerate(runId);
          // Refresh the run to get updated phases
          await get().fetchRun(runId);
          set({ isRunning: false });
          eventBus.emit('workflow:phase_regenerated', { runId, phase: response.phase_reset });
        } catch (error) {
          set({ isRunning: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      editPhaseOutput: async (runId: string, request: EditPhaseRequest) => {
        set({ isSaving: true, error: null });
        try {
          await workflowRunsApi.editPhase(runId, request);
          // Refresh the run to get updated phases
          await get().fetchRun(runId);
          set({ isSaving: false });
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // MARKETPLACE ACTIONS
      // =====================================================================

      fetchMarketplaceListings: async (options?: { industry?: WorkflowIndustry; tier?: MarketplaceTier; q?: string; page?: number }) => {
        set({ marketplaceLoading: true });
        try {
          const response = await workflowMarketplaceApi.list(options);
          set({ marketplaceListings: response.listings, marketplaceLoading: false });
        } catch (error) {
          set({ marketplaceLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) console.warn('Failed to fetch marketplace listings:', error);
        }
      },

      fetchFeaturedListings: async () => {
        try {
          const response = await workflowMarketplaceApi.featured();
          set({ featuredListings: response.featured });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch featured listings:', error);
        }
      },

      installListing: async (listingId: string, workspaceId: string) => {
        set({ isSaving: true, error: null });
        try {
          const result = await workflowMarketplaceApi.install(listingId, workspaceId);
          set({ isSaving: false });
          // Refresh templates to include the newly installed one
          await get().fetchTemplates();
          return result;
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      rateListing: async (listingId: string, request: RateListingRequest) => {
        try {
          await workflowMarketplaceApi.rate(listingId, request);
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // CHECKPOINT ACTIONS
      // =====================================================================

      fetchCheckpoints: async (runId: string) => {
        try {
          const checkpoints = await workflowRunsApi.getCheckpoints(runId);
          const { pendingCheckpoints } = get();
          const newPendingCheckpoints = new Map(pendingCheckpoints);
          checkpoints.forEach((cp) => {
            if (cp.status === 'pending') {
              newPendingCheckpoints.set(cp.checkpoint_id, cp);
            }
          });
          set({ pendingCheckpoints: newPendingCheckpoints });
          return checkpoints;
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch checkpoints:', error);
          return [];
        }
      },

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

      appendReasoningChunk: (content: string) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            reasoning: {
              isStreaming: true,
              content: state.streaming.reasoning.content + content,
            },
          },
        }));
      },

      completeReasoning: (fullText: string) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            reasoning: {
              isStreaming: false,
              content: fullText,
            },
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

      startToolCall: (toolId: string, toolName: string, description?: string) => {
        set((state) => {
          const newToolCalls = new Map(state.streaming.activeToolCalls);
          newToolCalls.set(toolId, {
            tool_id: toolId,
            tool_name: toolName,
            description,
            startedAt: Date.now(),
          });
          return {
            streaming: {
              ...state.streaming,
              activeToolCalls: newToolCalls,
            },
          };
        });
      },

      endToolCall: (toolId: string, _success: boolean) => {
        set((state) => {
          const newToolCalls = new Map(state.streaming.activeToolCalls);
          newToolCalls.delete(toolId);
          return {
            streaming: {
              ...state.streaming,
              activeToolCalls: newToolCalls,
            },
          };
        });
      },

      startStream: (runId: string) => {
        set({
          streaming: {
            isStreaming: true,
            currentRunId: runId,
            streamedContent: '',
            reasoning: { isStreaming: false, content: '' },
            currentAgent: undefined,
            activeToolCalls: new Map(),
            awaitingInput: false,
          },
        });
      },

      finalizeStream: (awaitingInput?: boolean) => {
        set({
          streaming: {
            ...initialStreamingState,
            awaitingInput: awaitingInput || false,
          },
        });
      },

      // =====================================================================
      // POLLING ACTIONS
      // =====================================================================

      startPolling: (runId: string) => {
        // Don't double-poll
        if (pollingTimers.has(runId)) return;

        const timer = setInterval(async () => {
          try {
            const run = await workflowRunsApi.get(runId);
            const { runs, activeRuns } = get();
            const previousRun = runs.get(runId);
            const newRuns = new Map(runs);
            newRuns.set(runId, run);

            // Stop polling if run is no longer active
            if (run.status === 'completed' || run.status === 'failed' || run.status === 'cancelled') {
              get().stopPolling(runId);
              const newActiveRuns = new Set(activeRuns);
              newActiveRuns.delete(runId);
              set({ runs: newRuns, activeRuns: newActiveRuns });

              if (run.status === 'completed') {
                eventBus.emit('workflow:run_completed', { workflowId: run.template_id, runId });
              }
            } else if (run.status === 'awaiting_input' && previousRun?.status !== 'awaiting_input') {
              // Transitioned to checkpoint — fetch checkpoints and emit event
              set({ runs: newRuns });
              get().fetchCheckpoints(runId);
              eventBus.emit('workflow:checkpoint_reached', { runId });
            } else {
              set({ runs: newRuns });
            }
          } catch {
            // Silently skip poll failures — next interval will retry
          }
        }, POLL_INTERVAL_MS);

        pollingTimers.set(runId, timer);
      },

      stopPolling: (runId: string) => {
        const timer = pollingTimers.get(runId);
        if (timer) {
          clearInterval(timer);
          pollingTimers.delete(runId);
        }
      },

      stopAllPolling: () => {
        pollingTimers.forEach((timer) => clearInterval(timer));
        pollingTimers.clear();
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      setRateLimitRetryAfter: (seconds) => set({ rateLimitRetryAfter: seconds }),

      reset: () => {
        // Clear all polling timers on reset
        pollingTimers.forEach((timer) => clearInterval(timer));
        pollingTimers.clear();
        set(initialState);
      },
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
  useWorkflowsStore.getState().stopAllPolling();
  useWorkflowsStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useWorkflowsStore.getState().stopAllPolling();
  useWorkflowsStore.getState().reset();
});
