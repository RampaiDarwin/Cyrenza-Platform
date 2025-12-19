/**
 * React Query Hooks for Home Service
 * Demonstrates caching, polling, and mutations with React Query + Axios
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { homeService } from '../services/home.service';
import { chatAPI, type ChatMessage } from '../services/chat.service';
import { agentsService } from '../services/agents.service';
import { queryKeys, pollingIntervals } from '../lib/react-query';

/**
 * Hook: Get welcome message for chat interface
 * Uses caching - won't refetch unless stale
 */
export function useWelcome(workspace_id: string) {
  return useQuery({
    queryKey: queryKeys.home.welcome(),
    queryFn: () => homeService.getWelcome(workspace_id),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!workspace_id,
  });
}

/**
 * Hook: Get conversation history
 * Uses polling for real-time updates
 */
export function useConversation(conversationId: string, enablePolling = false) {
  return useQuery({
    queryKey: queryKeys.home.conversation(conversationId),
    queryFn: () => chatAPI.getConversation(conversationId),
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: enablePolling ? pollingIntervals.normal : false, // Poll every 30s if enabled
    enabled: !!conversationId,
  });
}

/**
 * Hook: Get workspace context data
 * Uses caching for dashboard stats
 */
export function useWorkspaceContext(workspace_id: string) {
  return useQuery({
    queryKey: [...queryKeys.home.all, 'workspace-context', workspace_id],
    queryFn: () => homeService.getWorkspaceContext(workspace_id),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!workspace_id,
  });
}

/**
 * Hook: Send message mutation
 * Optimistic updates + cache invalidation
 */
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ 
      message, 
      conversation_id, 
      context 
    }: { 
      message: string; 
      conversation_id?: string; 
      context?: any 
    }) => chatAPI.sendMessage({ message, conversation_id, context }),
    
    // Optimistic update - immediately update UI before server responds
    onMutate: async ({ message, conversation_id }) => {
      if (!conversation_id) return;
      
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.home.conversation(conversation_id) });

      // Snapshot previous value
      const previousMessages = queryClient.getQueryData<ChatMessage[]>(queryKeys.home.conversation(conversation_id));

      // Optimistically update to the new value
      if (previousMessages) {
        queryClient.setQueryData<ChatMessage[]>(queryKeys.home.conversation(conversation_id), [
          ...previousMessages,
          {
            id: `temp-${Date.now()}`,
            conversation_id,
            content: message,
            role: 'user' as const,
            timestamp: new Date().toISOString(),
          },
        ]);
      }

      return { previousMessages, conversation_id };
    },
    
    // On error, rollback optimistic update
    onError: (_err, _variables, context) => {
      if (context?.previousMessages && context?.conversation_id) {
        queryClient.setQueryData(
          queryKeys.home.conversation(context.conversation_id), 
          context.previousMessages
        );
      }
    },
    
    // Always refetch after success or error
    onSettled: (_data, _error, variables) => {
      if (variables.conversation_id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.home.conversation(variables.conversation_id) });
      }
    },
  });
}

/**
 * Hook: Create task from chat
 * REMOVED - Use chatAPI.sendMessage() which automatically creates tasks
 */
// Deprecated: This functionality is now handled by chatAPI.sendMessage()

/**
 * Hook: Send message to specific AI employee
 * Uses Chat API with agent targeting
 */
export function useSendMessageToAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      agent_id,
      message,
      conversation_id,
      context,
    }: {
      agent_id: string;
      message: string;
      conversation_id?: string;
      context?: any;
    }) => chatAPI.sendMessage({ 
      message, 
      conversation_id, 
      agent_id, 
      context 
    }),
    
    onSuccess: () => {
      // Invalidate conversation and agent queries
      queryClient.invalidateQueries({ queryKey: queryKeys.home.conversation() });
      queryClient.invalidateQueries({ queryKey: queryKeys.agents.list() });
    },
  });
}

/**
 * Hook: Ask quick question to AI employee
 * REMOVED - Use useSendMessageToAgent() instead
 */
// Deprecated: Use useSendMessageToAgent() for all agent communication

/**
 * Hook: Get agent suggestions
 * REMOVED - Not implemented in backend yet
 */
// Not yet implemented in backend

/**
 * Hook: Execute quick task
 * REMOVED - Use chatAPI.sendMessage() which automatically handles task execution
 */
// Deprecated: Use chatAPI.sendMessage() for task execution

/**
 * Hook: Get active agent tasks
 * REMOVED - Use agentsService.listExecutions() instead
 */
// Deprecated: Use agentsService.listExecutions() with appropriate filters

/**
 * Hook: Get agent execution status
 * Uses very fast polling for real-time progress
 */
export function useAgentExecutionStatus(executionId: string, isActive = true) {
  return useQuery({
    queryKey: queryKeys.agents.execution(executionId),
    queryFn: () => agentsService.getExecutionStatus(executionId),
    staleTime: 2 * 1000, // 2 seconds
    refetchInterval: isActive ? pollingIntervals.veryFast : false, // Poll every 2s when active
    enabled: !!executionId && isActive, // Only run when active
  });
}

/**
 * Hook: Cancel agent execution
 */
export function useCancelAgentExecution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (executionId: string) => agentsService.cancelExecution(executionId),
    
    onSuccess: (_, executionId) => {
      // Invalidate execution status
      queryClient.invalidateQueries({ queryKey: queryKeys.agents.execution(executionId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.agents.list() });
    },
  });
}
