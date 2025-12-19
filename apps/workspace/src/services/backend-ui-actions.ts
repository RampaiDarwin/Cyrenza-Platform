/**
 * Backend UI Actions Service
 * 
 * Establishes WebSocket connection to backend AI Employees
 * and executes UI actions in real-time.
 */

import { uiActionDispatcher } from './ui-action-dispatcher';
import type { AnyUIAction, ActionBatch } from '@/types/ui-actions';
import { logger } from '@/utils/logger';

export class BackendUIActionService {
  private ws: WebSocket | null = null;
  private sessionId: string;
  private userId: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 5000; // 5 seconds
  
  constructor() {
    this.sessionId = this.generateSessionId();
    this.userId = this.getCurrentUserId();
  }
  
  /**
   * Establish WebSocket connection to backend
   */
  connect() {
    // Check if demo mode is enabled - skip WebSocket connections
    const demoAuthEnabled = import.meta.env.VITE_DEMO_AUTH_ENABLED === 'true';
    if (demoAuthEnabled) {
      logger.websocket('🎭 [DEMO MODE] Skipping backend WebSocket connection - backend offline');
      return;
    }
    
    // Get backend URL from environment
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    
    // Skip connection if no backend URL configured (local dev mode)
    if (!backendUrl || backendUrl === '') {
      logger.websocket('Backend URL not configured - connection skipped (local dev mode)');
      return;
    }
    
    const wsUrl = `${backendUrl}/ui-actions/ws?session_id=${this.sessionId}&user_id=${this.userId}`;
    
    logger.websocket('Connecting to backend UI actions', wsUrl);
    
    this.ws = new WebSocket(wsUrl);
    
    this.ws.onopen = () => {
      logger.websocket('Connected to backend UI actions');
      this.reconnectAttempts = 0; // Reset on successful connection
    };
    
    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        logger.websocket('Received action from backend', data);
        
        // Check if it's a batch or single action
        if (data.batchId && data.actions) {
          // It's a batch - cast to ActionBatch
          const batch = data as ActionBatch;
          logger.websocket(`Executing batch: ${batch.batchId} (${batch.actions.length} actions)`);
          uiActionDispatcher.executeBatch(batch);
        } else if (data.type && data.id) {
          // It's a single action - cast to AnyUIAction
          const action = data as AnyUIAction;
          logger.websocket(`Executing action: ${action.type} (${action.id})`);
          uiActionDispatcher.executeAction(action);
        } else if (data.type === 'ack') {
          // Acknowledgment from backend
          logger.websocket('Backend acknowledged', data.message);
        } else {
          logger.warn('Unknown message format from backend', data);
        }
      } catch (error) {
        logger.error('Error processing backend action', error);
      }
    };
    
    this.ws.onerror = (error) => {
      logger.error('WebSocket error', error);
    };
    
    this.ws.onclose = (event) => {
      logger.websocket('Disconnected from backend UI actions');
      
      // Attempt to reconnect if not a clean close
      if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        logger.websocket(`Reconnecting... (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        setTimeout(() => this.connect(), this.reconnectDelay);
      } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        logger.error('Max reconnection attempts reached. Please refresh the page.');
      }
    };
  }
  
  /**
   * Manually disconnect from backend
   */
  disconnect() {
    if (this.ws) {
      logger.websocket('Manually disconnecting from backend');
      this.ws.close();
      this.ws = null;
    }
  }
  
  /**
   * Send action response back to backend (optional)
   */
  sendResponse(actionId: string, success: boolean, data?: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        actionId,
        success,
        data,
        timestamp: Date.now()
      }));
    }
  }
  
  /**
   * Get connection status
   */
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
  
  /**
   * Get session ID
   */
  getSessionId(): string {
    return this.sessionId;
  }
  
  /**
   * Generate unique session ID
   */
  private generateSessionId(): string {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  
  /**
   * Get current user ID from auth system
   */
  private getCurrentUserId(): string {
    // TODO: Get from your auth context/store
    // For now, use localStorage or generate
    let userId = localStorage.getItem('cyrenza_user_id');
    
    if (!userId) {
      userId = `user-${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('cyrenza_user_id', userId);
    }
    
    return userId;
  }
}

// Export singleton instance
export const backendUIActionService = new BackendUIActionService();

// Auto-connect on import (optional - can be moved to App.tsx)
if (typeof window !== 'undefined') {
  // Only auto-connect in browser environment AND if demo mode is OFF
  window.addEventListener('load', () => {
    const demoAuthEnabled = import.meta.env.VITE_DEMO_AUTH_ENABLED === 'true';
    if (!demoAuthEnabled) {
      backendUIActionService.connect();
    } else {
      logger.websocket('🎭 [DEMO MODE] Skipping auto-connect on window load');
    }
  });
}
