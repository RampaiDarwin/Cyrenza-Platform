/**
 * Cyrenza Event Bus
 * 
 * Cross-component and cross-store event communication system.
 * Enables loose coupling between different parts of the application.
 */

// =============================================================================
// TYPES
// =============================================================================

type EventCallback<T = unknown> = (payload: T) => void;
type Unsubscribe = () => void;

interface EventBusEvents {
  // =========================================================================
  // AUTH EVENTS
  // =========================================================================
  'auth:login': { userId: string };
  'auth:logout': { reason?: string };
  'auth:token_refreshed': { token: string };
  'auth:session_expired': void;
  'auth:user_updated': { userId: string };

  // =========================================================================
  // WORKSPACE EVENTS
  // =========================================================================
  'workspace:changed': { workspaceId: string };
  'workspace:created': { workspaceId: string };
  'workspace:updated': { workspaceId: string };
  'workspace:deleted': { workspaceId: string };
  'workspace:member_added': { memberId: string; workspaceId: string };
  'workspace:member_removed': { memberId: string; workspaceId: string };
  'workspace:member_role_changed': { memberId: string; workspaceId: string; role: string };
  'workspace:invitation_sent': { email: string; workspaceId: string };
  'workspace:invitation_accepted': { memberId: string; workspaceId: string };

  // =========================================================================
  // CHAT EVENTS
  // =========================================================================
  'chat:message_sent': { conversationId: string; messageId: string };
  'chat:message_received': { conversationId: string; messageId: string; content: string };
  'chat:message_edited': { conversationId: string; messageId: string };
  'chat:message_deleted': { conversationId: string; messageId: string };
  'chat:conversation_created': { conversationId: string };
  'chat:conversation_deleted': { conversationId: string };
  'chat:conversation_deleted_confirmed': Record<string, never>;
  'chat:conversation_archived': { conversationId: string };
  'chat:streaming_started': { conversationId: string };
  'chat:streaming_chunk': { conversationId: string; chunk: string };
  'chat:streaming_ended': { conversationId: string; messageId: string };
  'chat:streaming_error': { conversationId: string; error: string };
  'chat:agent_selected': { agentId: string; agentName: string; agentType: string; confidence: number; industry?: string; requiresAgent?: boolean };
  'chat:model_selected': { modelId: string; modelName: string; modelTier: string; runMultiplier: number; smartRouted: boolean };
  /** Artifact content updated during streaming (chatStore → uiStore decoupled) */
  'chat:artifact_content': { content: string };
  /** Open DocPanel with artifact data (chatStore → uiStore decoupled) */
  'chat:open_doc_panel': Record<string, unknown>;
  /**
   * Plan-mode "Redirect" affordance: prefill the chat composer with text
   * (e.g., "Actually, ") and focus it so the user can type their amendment
   * after the prefix. Used by `<PlanCard>` and the checkpoint chat-input
   * variant.
   */
  'chat:prefill_compose': { text: string; cursorAtEnd?: boolean };

  // =========================================================================
  // AGENT EVENTS
  // =========================================================================
  'agent:execution_started': { agentId: string; executionId: string };
  'agent:execution_progress': { agentId: string; executionId: string; progress: number };
  'agent:execution_completed': { agentId: string; executionId: string; result?: unknown };
  'agent:execution_failed': { agentId: string; executionId: string; error: string };
  'agent:execution_cancelled': { agentId: string; executionId: string };
  'agent:favorited': { agentId: string };
  'agent:unfavorited': { agentId: string };

  // =========================================================================
  // VAULT EVENTS
  // =========================================================================
  'vault:file_uploaded': { fileId: string; folderId?: string };
  'vault:file_updated': { fileId: string };
  'vault:file_deleted': { fileId: string };
  'vault:file_moved': { fileId: string; fromFolderId?: string; toFolderId?: string };
  'vault:folder_created': { folderId: string; parentId?: string };
  'vault:folder_updated': { folderId: string };
  'vault:folder_deleted': { folderId: string };
  'vault:upload_started': { fileId: string; fileName: string };
  'vault:upload_progress': { fileId: string; progress: number };
  'vault:upload_completed': { fileId: string };
  'vault:upload_failed': { fileId: string; error: string };

  // =========================================================================
  // SOURCE EVENTS
  // =========================================================================
  'source:created': { sourceId: string; type: string };
  'source:updated': { sourceId: string };
  'source:deleted': { sourceId: string };
  'source:processing_started': { sourceId: string };
  'source:processing_progress': { sourceId: string; progress: number };
  'source:processing_completed': { sourceId: string };
  'source:processing_failed': { sourceId: string; error: string };
  'source:indexed': { sourceId: string; chunkCount: number };

  // =========================================================================
  // KNOWLEDGE EVENTS
  // =========================================================================
  'knowledge:article_created': { articleId: string };
  'knowledge:article_updated': { articleId: string };
  'knowledge:article_published': { articleId: string };
  'knowledge:article_archived': { articleId: string };
  'knowledge:article_deleted': { articleId: string };
  'knowledge:category_created': { categoryId: string };
  'knowledge:category_updated': { categoryId: string };
  'knowledge:category_deleted': { categoryId: string };

  // =========================================================================
  // ARTIFACT EVENTS
  // =========================================================================
  'artifact:created': { artifactId: string; type: string };
  'artifact:updated': { artifactId: string };
  'artifact:deleted': { artifactId: string };
  'artifact:version_created': { artifactId: string; versionId: string };
  'artifact:exported': { artifactId: string; format: string };

  // =========================================================================
  // WORKFLOW EVENTS
  // =========================================================================
  /** Navigate to a route (workflowsStore → uiStore decoupled) */
  'workflow:navigate': { route: string };
  'workflow:created': { workflowId: string };
  'workflow:updated': { workflowId: string };
  'workflow:deleted': { workflowId: string };
  'workflow:activated': { workflowId: string };
  'workflow:paused': { workflowId: string };
  'workflow:run_started': { workflowId: string; runId: string };
  'workflow:run_step_completed': { workflowId: string; runId: string; stepId: string };
  'workflow:run_completed': { workflowId: string; runId: string };
  'workflow:run_failed': { workflowId: string; runId: string; error: string };
  'workflow:run_cancelled': { workflowId: string; runId: string };
  // Template events (prompt-based workflow system)
  'workflow:template_created': { templateId: string };
  'workflow:template_updated': { templateId: string };
  'workflow:template_deleted': { templateId: string };
  'workflow:template_published': { templateId: string };
  'workflow:checkpoint_responded': { runId: string; checkpointId: string };
  'workflow:phase_regenerated': { runId: string; phase: string };
  'workflow:template_rollback': { templateId: string; version: number };
  'workflow:checkpoint_reached': { runId: string };
  // Legacy aliases
  'workflow:instance_started': { workflowId: string; instanceId: string };
  'workflow:instance_completed': { workflowId: string; instanceId: string };
  'workflow:instance_failed': { workflowId: string; instanceId: string; error: string };

  // =========================================================================
  // CONNECTION EVENTS (OAuth/Integrations)
  // =========================================================================
  'connections:oauth_started': { provider: string };
  'connections:oauth_completed': { provider: string; connectionId: string };
  'connections:oauth_failed': { provider: string; error: string };
  'connections:connected': { connectionId: string; provider: string };
  'connections:disconnected': { connectionId: string; provider: string };
  'connections:sync_started': { connectionId: string };
  'connections:sync_completed': { connectionId: string };
  'connections:sync_failed': { connectionId: string; error: string };

  // =========================================================================
  // BILLING EVENTS
  // =========================================================================
  'billing:subscription_created': { subscriptionId: string };
  'billing:subscription_updated': { subscriptionId: string };
  'billing:subscription_cancelled': { subscriptionId: string };
  'billing:plan_changed': { fromPlan: string; toPlan: string };
  'billing:payment_succeeded': { invoiceId: string; amount: number };
  'billing:payment_failed': { invoiceId: string; error: string };
  'billing:usage_limit_warning': { metric: string; usage: number; limit: number };
  'billing:usage_limit_reached': { metric: string };

  // =========================================================================
  // MODEL EVENTS
  // =========================================================================
  'model:selected': { modelId: string };
  'model:config_updated': { modelId: string };
  'model:usage_updated': { modelId: string; tokens: number };

  // =========================================================================
  // UI EVENTS
  // =========================================================================
  'ui:sidebar_toggled': { collapsed: boolean };
  'ui:theme_changed': { theme: 'light' | 'dark' | 'system' };
  'ui:notification_shown': { id: string; type: string; message: string };
  'ui:notification_dismissed': { id: string };
  'ui:toast_shown': { id: string; message: string; type: string };
  'ui:modal_opened': { modalId: string };
  'ui:modal_closed': { modalId: string };
  'ui:panel_opened': { panelId: string };
  'ui:panel_closed': { panelId: string };
  'ui:command_palette_opened': void;
  'ui:command_palette_closed': void;

  // =========================================================================
  // NETWORK EVENTS
  // =========================================================================
  'connection:online': void;
  'connection:offline': void;
  'connection:websocket_connected': void;
  'connection:websocket_disconnected': void;
  'connection:websocket_reconnecting': { attempt: number };

  // =========================================================================
  // GENERIC EVENTS (for extensibility)
  // =========================================================================
  [key: `custom:${string}`]: unknown;
}

// =============================================================================
// EVENT BUS CLASS
// =============================================================================

class EventBus {
  private listeners = new Map<string, Set<EventCallback>>();
  private onceListeners = new Map<string, Set<EventCallback>>();
  private eventHistory: Array<{ event: string; payload: unknown; timestamp: number }> = [];
  private maxHistorySize = 100;

  /**
   * Subscribe to an event
   */
  on<K extends keyof EventBusEvents>(
    event: K,
    callback: EventCallback<EventBusEvents[K]>
  ): Unsubscribe {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback as EventCallback);

    return () => this.off(event, callback);
  }

  /**
   * Subscribe to an event once
   */
  once<K extends keyof EventBusEvents>(
    event: K,
    callback: EventCallback<EventBusEvents[K]>
  ): Unsubscribe {
    if (!this.onceListeners.has(event)) {
      this.onceListeners.set(event, new Set());
    }
    this.onceListeners.get(event)!.add(callback as EventCallback);

    return () => this.onceListeners.get(event)?.delete(callback as EventCallback);
  }

  /**
   * Unsubscribe from an event
   */
  off<K extends keyof EventBusEvents>(
    event: K,
    callback: EventCallback<EventBusEvents[K]>
  ): void {
    this.listeners.get(event)?.delete(callback as EventCallback);
    this.onceListeners.get(event)?.delete(callback as EventCallback);
  }

  /**
   * Emit an event
   */
  emit<K extends keyof EventBusEvents>(
    event: K,
    payload: EventBusEvents[K]
  ): void {
    // Add to history
    this.eventHistory.push({
      event,
      payload,
      timestamp: Date.now(),
    });
    
    // Trim history
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory = this.eventHistory.slice(-this.maxHistorySize);
    }

    // Call regular listeners
    this.listeners.get(event)?.forEach((callback) => {
      try {
        callback(payload);
      } catch (error) {
        console.error(`[EventBus] Error in ${event} listener:`, error);
      }
    });

    // Call and remove once listeners
    this.onceListeners.get(event)?.forEach((callback) => {
      try {
        callback(payload);
      } catch (error) {
        console.error(`[EventBus] Error in ${event} once listener:`, error);
      }
    });
    this.onceListeners.delete(event);
  }

  /**
   * Wait for an event (Promise-based)
   */
  waitFor<K extends keyof EventBusEvents>(
    event: K,
    timeout?: number
  ): Promise<EventBusEvents[K]> {
    return new Promise((resolve, reject) => {
      let timeoutId: ReturnType<typeof setTimeout> | undefined;

      const unsubscribe = this.once(event, (payload) => {
        if (timeoutId) clearTimeout(timeoutId);
        resolve(payload);
      });

      if (timeout) {
        timeoutId = setTimeout(() => {
          unsubscribe();
          reject(new Error(`Timeout waiting for event: ${event}`));
        }, timeout);
      }
    });
  }

  /**
   * Get all listeners for an event
   */
  getListenerCount(event: keyof EventBusEvents): number {
    return (this.listeners.get(event)?.size || 0) + (this.onceListeners.get(event)?.size || 0);
  }

  /**
   * Remove all listeners for an event
   */
  removeAllListeners(event?: keyof EventBusEvents): void {
    if (event) {
      this.listeners.delete(event);
      this.onceListeners.delete(event);
    } else {
      this.listeners.clear();
      this.onceListeners.clear();
    }
  }

  /**
   * Get event history (for debugging)
   */
  getHistory(): Array<{ event: string; payload: unknown; timestamp: number }> {
    return [...this.eventHistory];
  }

  /**
   * Clear event history
   */
  clearHistory(): void {
    this.eventHistory = [];
  }
}

// =============================================================================
// SINGLETON INSTANCE
// =============================================================================

export const eventBus = new EventBus();

// =============================================================================
// CONVENIENCE HOOKS (for React)
// =============================================================================

/**
 * Create a typed event emitter for a specific domain
 */
export function createEventEmitter<K extends keyof EventBusEvents>(_eventPrefix?: string) {
  return {
    emit: <E extends K>(event: E, payload: EventBusEvents[E]) => {
      eventBus.emit(event, payload);
    },
    on: <E extends K>(event: E, callback: EventCallback<EventBusEvents[E]>) => {
      return eventBus.on(event, callback);
    },
  };
}

// =============================================================================
// EXPORTS
// =============================================================================

export type { EventBusEvents, EventCallback, Unsubscribe };
export default eventBus;
