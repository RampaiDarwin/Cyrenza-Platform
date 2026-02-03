/**
 * Workflows React Query Hooks
 * 
 * Data fetching hooks for workflow templates, runs, and checkpoints.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workflowTemplatesApi, workflowRunsApi, workflowCheckpointsApi } from '@/lib/api/workflows';
import type {
  CreateTemplateRequest,
  UpdateTemplateRequest,
  StartRunRequest,
  SendWorkflowMessageRequest,
  RespondToCheckpointRequest,
  WorkflowIndustry,
} from '@/stores/workflows/types';

// =============================================================================
// QUERY KEYS
// =============================================================================

export const workflowKeys = {
  all: ['workflows'] as const,
  // Templates
  templates: () => [...workflowKeys.all, 'templates'] as const,
  templateList: (industry?: WorkflowIndustry) => [...workflowKeys.templates(), 'list', industry] as const,
  template: (id: string) => [...workflowKeys.templates(), 'detail', id] as const,
  // Runs
  runs: () => [...workflowKeys.all, 'runs'] as const,
  runList: (filters?: { templateId?: string; status?: string }) => [...workflowKeys.runs(), 'list', filters] as const,
  run: (id: string) => [...workflowKeys.runs(), 'detail', id] as const,
  runMessages: (id: string) => [...workflowKeys.runs(), 'messages', id] as const,
  runCheckpoints: (id: string) => [...workflowKeys.runs(), 'checkpoints', id] as const,
  // Checkpoints
  checkpoints: () => [...workflowKeys.all, 'checkpoints'] as const,
  pendingCheckpoints: () => [...workflowKeys.checkpoints(), 'pending'] as const,
};

// =============================================================================
// TEMPLATE QUERIES & MUTATIONS
// =============================================================================

/**
 * List workflow templates
 */
export function useWorkflowTemplates(industry?: WorkflowIndustry, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: workflowKeys.templateList(industry),
    queryFn: () => workflowTemplatesApi.list(industry, page, pageSize),
  });
}

/**
 * Get workflow template
 */
export function useWorkflowTemplate(templateId: string) {
  return useQuery({
    queryKey: workflowKeys.template(templateId),
    queryFn: () => workflowTemplatesApi.get(templateId),
    enabled: !!templateId,
  });
}

/**
 * Create workflow template
 */
export function useCreateWorkflowTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateTemplateRequest) => workflowTemplatesApi.create(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workflowKeys.templates() });
    },
  });
}

/**
 * Update workflow template
 */
export function useUpdateWorkflowTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ templateId, request }: { templateId: string; request: UpdateTemplateRequest }) =>
      workflowTemplatesApi.update(templateId, request),
    onSuccess: (_, { templateId }) => {
      queryClient.invalidateQueries({ queryKey: workflowKeys.template(templateId) });
      queryClient.invalidateQueries({ queryKey: workflowKeys.templates() });
    },
  });
}

/**
 * Delete workflow template
 */
export function useDeleteWorkflowTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateId: string) => workflowTemplatesApi.delete(templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workflowKeys.templates() });
    },
  });
}

/**
 * Publish workflow template
 */
export function usePublishWorkflowTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateId: string) => workflowTemplatesApi.publish(templateId),
    onSuccess: (_, templateId) => {
      queryClient.invalidateQueries({ queryKey: workflowKeys.template(templateId) });
      queryClient.invalidateQueries({ queryKey: workflowKeys.templates() });
    },
  });
}

// =============================================================================
// RUN QUERIES & MUTATIONS
// =============================================================================

/**
 * List workflow runs
 */
export function useWorkflowRuns(templateId?: string, status?: string, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: workflowKeys.runList({ templateId, status }),
    queryFn: () => workflowRunsApi.list(templateId, status, page, pageSize),
  });
}

/**
 * Get workflow run
 */
export function useWorkflowRun(runId: string) {
  return useQuery({
    queryKey: workflowKeys.run(runId),
    queryFn: () => workflowRunsApi.get(runId),
    enabled: !!runId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === 'in_progress' || status === 'awaiting_input' || status === 'initializing') {
        return 3000; // Poll every 3 seconds while running
      }
      return false;
    },
  });
}

/**
 * Get run messages
 */
export function useWorkflowRunMessages(runId: string) {
  return useQuery({
    queryKey: workflowKeys.runMessages(runId),
    queryFn: () => workflowRunsApi.getMessages(runId),
    enabled: !!runId,
  });
}

/**
 * Get run checkpoints
 */
export function useWorkflowRunCheckpoints(runId: string) {
  return useQuery({
    queryKey: workflowKeys.runCheckpoints(runId),
    queryFn: () => workflowCheckpointsApi.getForRun(runId),
    enabled: !!runId,
  });
}

/**
 * Start workflow run
 */
export function useStartWorkflowRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: StartRunRequest) => workflowRunsApi.start(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workflowKeys.runs() });
    },
  });
}

/**
 * Send message in workflow run
 */
export function useSendWorkflowMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ runId, request }: { runId: string; request: SendWorkflowMessageRequest }) =>
      workflowRunsApi.sendMessage(runId, request),
    onSuccess: (_, { runId }) => {
      queryClient.invalidateQueries({ queryKey: workflowKeys.run(runId) });
      queryClient.invalidateQueries({ queryKey: workflowKeys.runMessages(runId) });
    },
  });
}

/**
 * Pause workflow run
 */
export function usePauseWorkflowRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (runId: string) => workflowRunsApi.pause(runId),
    onSuccess: (_, runId) => {
      queryClient.invalidateQueries({ queryKey: workflowKeys.run(runId) });
    },
  });
}

/**
 * Resume workflow run
 */
export function useResumeWorkflowRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (runId: string) => workflowRunsApi.resume(runId),
    onSuccess: (_, runId) => {
      queryClient.invalidateQueries({ queryKey: workflowKeys.run(runId) });
    },
  });
}

/**
 * Cancel workflow run
 */
export function useCancelWorkflowRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (runId: string) => workflowRunsApi.cancel(runId),
    onSuccess: (_, runId) => {
      queryClient.invalidateQueries({ queryKey: workflowKeys.run(runId) });
      queryClient.invalidateQueries({ queryKey: workflowKeys.runs() });
    },
  });
}

// =============================================================================
// CHECKPOINT QUERIES & MUTATIONS
// =============================================================================

/**
 * Get pending checkpoints
 */
export function usePendingCheckpoints() {
  return useQuery({
    queryKey: workflowKeys.pendingCheckpoints(),
    queryFn: () => workflowCheckpointsApi.getPending(),
    refetchInterval: 30000, // Poll every 30 seconds
  });
}

/**
 * Respond to checkpoint
 */
export function useRespondToCheckpoint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      runId,
      checkpointId,
      request,
    }: {
      runId: string;
      checkpointId: string;
      request: RespondToCheckpointRequest;
    }) => workflowCheckpointsApi.respond(runId, checkpointId, request),
    onSuccess: (_, { runId }) => {
      queryClient.invalidateQueries({ queryKey: workflowKeys.run(runId) });
      queryClient.invalidateQueries({ queryKey: workflowKeys.runCheckpoints(runId) });
      queryClient.invalidateQueries({ queryKey: workflowKeys.pendingCheckpoints() });
    },
  });
}
