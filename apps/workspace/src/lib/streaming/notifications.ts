/**
 * Cyrenza Notification Manager
 *
 * Manages real-time push notifications via WebSocket.
 */

import { getWebSocketClient } from './websocket';
import { useNotificationStore } from '@/stores/ui/notificationStore';
import { eventBus } from '@/lib/eventBus';

// =============================================================================
// TYPES
// =============================================================================

export type NotificationType =
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'workflow_completed'
  | 'workflow_checkpoint'
  | 'workflow_stale'
  | 'artifact_ready'
  | 'mention'
  | 'system';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  timestamp: string;
  read: boolean;
  data?: Record<string, unknown>;
  action?: {
    label: string;
    url?: string;
    handler?: string;
  };
}

// =============================================================================
// NOTIFICATION MANAGER
// =============================================================================

class NotificationManager {
  private isInitialized = false;
  private unsubscribe: (() => void) | null = null;

  /**
   * Initialize notification listener
   */
  init(): void {
    if (this.isInitialized) return;

    const wsClient = getWebSocketClient();

    // Ensure connected
    const wsState = wsClient.getState?.();
    if (!wsState || wsState !== 'connected') {
      wsClient.connect();
    }

    // Subscribe to notifications
    this.unsubscribe = wsClient.on('notification', (notification: Notification) => {
      this.handleNotification(notification);
    });

    this.isInitialized = true;
  }

  /**
   * Disconnect notification listener
   */
  destroy(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
    this.isInitialized = false;
  }

  // ===========================================================================
  // PRIVATE METHODS
  // ===========================================================================

  private handleNotification(notification: Notification): void {
    // Show toast using UI store
    const store = useNotificationStore.getState();
    if ('showToast' in store && typeof store.showToast === 'function') {
      const toastType = this.mapNotificationType(notification.type);
      const message = notification.message 
        ? `${notification.title}: ${notification.message}` 
        : notification.title;
      const duration = notification.type === 'error' ? 10000 : 5000;
      store.showToast(message, toastType, duration);
    }

    // Handle specific notification types
    switch (notification.type) {
      case 'workflow_completed':
        this.handleWorkflowCompleted(notification);
        this.showBrowserNotification(notification);
        break;

      case 'workflow_checkpoint':
        this.handleWorkflowCheckpoint(notification);
        this.showBrowserNotification(notification);
        break;

      case 'workflow_stale':
        this.showBrowserNotification(notification);
        break;

      case 'artifact_ready':
        this.handleArtifactReady(notification);
        break;

      case 'mention':
        this.showBrowserNotification(notification);
        break;
    }

    // Emit generic UI notification event
    eventBus.emit('ui:notification_shown', { 
      id: notification.id, 
      type: notification.type, 
      message: notification.title 
    });
  }

  private handleWorkflowCompleted(notification: Notification): void {
    const data = notification.data || {};
    const workflowId = typeof data.workflow_id === 'string' ? data.workflow_id : '';
    const runId = typeof data.instance_id === 'string' ? data.instance_id : '';
    
    if (workflowId && runId) {
      eventBus.emit('workflow:run_completed', { workflowId, runId });
    }
  }

  private handleWorkflowCheckpoint(notification: Notification): void {
    const data = notification.data || {};
    const runId = typeof data.run_id === 'string' ? data.run_id : '';

    if (runId) {
      eventBus.emit('workflow:checkpoint_reached', { runId });
    }
  }

  private handleArtifactReady(notification: Notification): void {
    const data = notification.data || {};
    const artifactId = typeof data.artifact_id === 'string' ? data.artifact_id : '';
    
    if (artifactId) {
      eventBus.emit('artifact:created', { artifactId, type: 'unknown' });
    }
  }

  private mapNotificationType(type: NotificationType): 'success' | 'error' | 'warning' | 'info' {
    switch (type) {
      case 'success':
      case 'workflow_completed':
      case 'artifact_ready':
        return 'success';
      case 'error':
        return 'error';
      case 'warning':
      case 'workflow_stale':
        return 'warning';
      case 'workflow_checkpoint':
        return 'info';
      default:
        return 'info';
    }
  }

  private showBrowserNotification(notification: Notification): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        tag: notification.id,
      });
    }
  }
}

// =============================================================================
// SINGLETON
// =============================================================================

export const notificationManager = new NotificationManager();

/**
 * Request browser notification permission
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}
