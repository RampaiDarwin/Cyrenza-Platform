/**
 * Cyrenza Connection Manager
 *
 * Unified connection lifecycle management for real-time features.
 */

import { getWebSocketClient, WebSocketClient } from './websocket';
import { notificationManager } from './notifications';
import { eventBus } from '@/lib/eventBus';
import { useAuthStore } from '@/stores';

// =============================================================================
// CONNECTION MANAGER
// =============================================================================

class ConnectionManager {
  private wsClient: WebSocketClient | null = null;
  private isInitialized = false;
  private authUnsubscribe: (() => void) | null = null;

  /**
   * Initialize real-time connections
   */
  init(): void {
    if (this.isInitialized) return;

    // Get WebSocket client
    this.wsClient = getWebSocketClient();

    // Connect if authenticated
    const { isAuthenticated } = useAuthStore.getState();
    if (isAuthenticated) {
      this.connect();
    }

    // Listen for auth changes
    this.authUnsubscribe = eventBus.on('auth:login', () => {
      this.connect();
    });

    eventBus.on('auth:logout', () => {
      this.disconnect();
    });

    this.isInitialized = true;
  }

  /**
   * Connect WebSocket and start notification listener
   */
  connect(): void {
    if (this.wsClient) {
      this.wsClient.connect();
    }

    // Start notification manager
    notificationManager.init();

    eventBus.emit('connection:websocket_connected', undefined as unknown as void);
  }

  /**
   * Disconnect all real-time connections
   */
  disconnect(): void {
    if (this.wsClient) {
      this.wsClient.disconnect();
    }

    notificationManager.destroy();

    eventBus.emit('connection:websocket_disconnected', undefined as unknown as void);
  }

  /**
   * Get connection status
   */
  getStatus(): { websocket: boolean; notifications: boolean } {
    const wsState = this.wsClient?.getState?.();
    return {
      websocket: wsState === 'connected',
      notifications: true, // Notifications piggyback on WebSocket
    };
  }

  /**
   * Force reconnect
   */
  reconnect(): void {
    this.disconnect();
    setTimeout(() => {
      this.connect();
    }, 1000);
  }

  /**
   * Clean up
   */
  destroy(): void {
    this.disconnect();

    if (this.authUnsubscribe) {
      this.authUnsubscribe();
      this.authUnsubscribe = null;
    }

    this.isInitialized = false;
  }
}

// =============================================================================
// SINGLETON
// =============================================================================

export const connectionManager = new ConnectionManager();
