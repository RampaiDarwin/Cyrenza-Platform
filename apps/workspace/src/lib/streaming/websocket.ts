/**
 * Cyrenza WebSocket Client
 * 
 * Real-time WebSocket client for notifications, presence, and live updates.
 */

import { getAccessToken, getTenantId, getWorkspaceId } from '../api/interceptors';
import type {
  WebSocketEventType,
  WebSocketMessage,
  NotificationPayload,
  WorkflowUpdatePayload,
  TaskUpdatePayload,
  PresencePayload,
  ConnectionState,
} from './types';

// =============================================================================
// TYPES
// =============================================================================

export interface WebSocketClientOptions {
  url?: string;
  autoConnect?: boolean;
  reconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
}

type EventHandler<T = unknown> = (payload: T) => void;

// =============================================================================
// WEBSOCKET CLIENT CLASS
// =============================================================================

export class WebSocketClient {
  private socket: WebSocket | null = null;
  private options: Required<WebSocketClientOptions>;
  private state: ConnectionState = 'disconnected';
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private eventHandlers = new Map<WebSocketEventType, Set<EventHandler>>();
  private stateChangeHandlers = new Set<EventHandler<ConnectionState>>();

  constructor(options: WebSocketClientOptions = {}) {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const baseUrl = wsUrl || apiUrl?.replace('http', 'ws') || 'ws://localhost:8000';
    
    this.options = {
      url: options.url || `${baseUrl}/v1/ws/collaboration`,
      autoConnect: options.autoConnect ?? true,
      reconnect: options.reconnect ?? true,
      reconnectInterval: options.reconnectInterval ?? 3000,
      maxReconnectAttempts: options.maxReconnectAttempts ?? 5,
      heartbeatInterval: options.heartbeatInterval ?? 30000,
    };

    if (this.options.autoConnect) {
      this.connect();
    }
  }

  // ===========================================================================
  // CONNECTION
  // ===========================================================================

  connect(): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      return;
    }

    this.updateState('connecting');

    // Build URL with auth params
    const url = new URL(this.options.url);
    
    const token = getAccessToken();
    if (token) {
      url.searchParams.set('token', token);
    }
    
    const tenantId = getTenantId();
    if (tenantId) {
      url.searchParams.set('tenant_id', tenantId);
    }
    
    const workspaceId = getWorkspaceId();
    if (workspaceId) {
      url.searchParams.set('workspace_id', workspaceId);
    }

    try {
      this.socket = new WebSocket(url.toString());
      this.setupSocketHandlers();
    } catch (error) {
      this.updateState('error');
      this.scheduleReconnect();
    }
  }

  disconnect(): void {
    this.options.reconnect = false;
    this.cleanup();
    this.socket?.close();
    this.socket = null;
    this.updateState('disconnected');
  }

  private setupSocketHandlers(): void {
    if (!this.socket) return;

    this.socket.onopen = () => {
      this.reconnectAttempts = 0;
      this.updateState('connected');
      this.startHeartbeat();
      this.emit('connected', {});
    };

    this.socket.onclose = () => {
      this.cleanup();
      this.updateState('disconnected');
      this.emit('disconnected', {});
      this.scheduleReconnect();
    };

    this.socket.onerror = () => {
      this.updateState('error');
    };

    this.socket.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        this.handleMessage(message);
      } catch {
        console.error('[WebSocket] Failed to parse message');
      }
    };
  }

  private handleMessage(message: WebSocketMessage): void {
    if (message.type === 'pong') {
      return; // Heartbeat response
    }

    this.emit(message.type, message.payload);
  }

  private scheduleReconnect(): void {
    if (!this.options.reconnect) return;
    if (this.reconnectAttempts >= this.options.maxReconnectAttempts) {
      console.error('[WebSocket] Max reconnect attempts reached');
      return;
    }

    this.reconnectAttempts++;
    this.updateState('reconnecting');

    const delay = this.options.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);
    
    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      this.send('ping', {});
    }, this.options.heartbeatInterval);
  }

  private cleanup(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private updateState(newState: ConnectionState): void {
    this.state = newState;
    this.stateChangeHandlers.forEach((handler) => handler(newState));
  }

  // ===========================================================================
  // MESSAGING
  // ===========================================================================

  send<T>(type: WebSocketEventType, payload: T): void {
    if (this.socket?.readyState !== WebSocket.OPEN) {
      console.warn('[WebSocket] Cannot send - not connected');
      return;
    }

    const message: WebSocketMessage<T> = {
      type,
      payload,
      timestamp: Date.now(),
      id: crypto.randomUUID(),
    };

    this.socket.send(JSON.stringify(message));
  }

  // ===========================================================================
  // EVENT HANDLING
  // ===========================================================================

  on<T>(event: WebSocketEventType, handler: EventHandler<T>): () => void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler as EventHandler);

    return () => this.off(event, handler);
  }

  off<T>(event: WebSocketEventType, handler: EventHandler<T>): void {
    this.eventHandlers.get(event)?.delete(handler as EventHandler);
  }

  private emit<T>(event: WebSocketEventType, payload: T): void {
    this.eventHandlers.get(event)?.forEach((handler) => {
      try {
        handler(payload);
      } catch (error) {
        console.error(`[WebSocket] Error in ${event} handler:`, error);
      }
    });
  }

  onStateChange(handler: EventHandler<ConnectionState>): () => void {
    this.stateChangeHandlers.add(handler);
    return () => this.stateChangeHandlers.delete(handler);
  }

  // ===========================================================================
  // TYPED SUBSCRIPTIONS
  // ===========================================================================

  onNotification(handler: EventHandler<NotificationPayload>): () => void {
    return this.on('notification', handler);
  }

  onWorkflowUpdate(handler: EventHandler<WorkflowUpdatePayload>): () => void {
    return this.on('workflow_update', handler);
  }

  onTaskUpdate(handler: EventHandler<TaskUpdatePayload>): () => void {
    return this.on('task_update', handler);
  }

  onPresence(handler: EventHandler<PresencePayload>): () => void {
    return this.on('presence', handler);
  }

  // ===========================================================================
  // PRESENCE
  // ===========================================================================

  updatePresence(status: 'online' | 'away', currentPage?: string): void {
    this.send('presence', { status, current_page: currentPage });
  }

  // ===========================================================================
  // GETTERS
  // ===========================================================================

  getState(): ConnectionState {
    return this.state;
  }

  isConnected(): boolean {
    return this.state === 'connected';
  }
}

// =============================================================================
// SINGLETON INSTANCE
// =============================================================================

let wsClient: WebSocketClient | null = null;

export function getWebSocketClient(options?: WebSocketClientOptions): WebSocketClient {
  if (!wsClient) {
    wsClient = new WebSocketClient(options);
  }
  return wsClient;
}

export function disconnectWebSocket(): void {
  wsClient?.disconnect();
  wsClient = null;
}
