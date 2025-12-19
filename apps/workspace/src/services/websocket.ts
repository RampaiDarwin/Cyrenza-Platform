// WebSocket service for real-time communication

/**
 * Get authentication token from localStorage
 * Checks multiple possible token keys for compatibility
 */
const getAuthToken = (): string => {
  return localStorage.getItem('cyrenza_token') || 
         localStorage.getItem('access_token') || 
         localStorage.getItem('authToken') || 
         '';
};

interface WebSocketConfig {
  url: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  sessionId?: string;
  userId?: string;
}

export class WebSocketService {
  private ws: WebSocket | null = null;
  private config: WebSocketConfig;
  private reconnectAttempts = 0;
  private listeners: { [event: string]: Function[] } = {};
  private isConnecting = false;
  private reconnectTimeout: NodeJS.Timeout | null = null;

  constructor(config: WebSocketConfig) {
    this.config = {
      reconnectInterval: 3000,
      maxReconnectAttempts: 5,
      ...config
    };
  }

  connect(sessionId?: string, userId?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // Check if demo mode is enabled - skip WebSocket connections
      const demoAuthEnabled = import.meta.env.VITE_DEMO_AUTH_ENABLED === 'true';
      if (demoAuthEnabled) {
        console.log('🎭 [DEMO MODE] Skipping WebSocket connection - backend offline');
        resolve(); // Resolve immediately without connecting
        return;
      }
      
      if (this.ws?.readyState === WebSocket.OPEN || this.isConnecting) {
        resolve();
        return;
      }

      this.isConnecting = true;
      
      // Get authentication token
      const token = getAuthToken();
      if (!token) {
        console.error('[WS] No authentication token found - cannot connect');
        this.isConnecting = false;
        reject(new Error('No authentication token available'));
        return;
      }

      // Build WebSocket URL with proper parameters
      const wsUrl = new URL(this.config.url);
      
      // Add authentication token as query parameter
      wsUrl.searchParams.set('token', token);
      
      // Add session_id if provided
      if (sessionId || this.config.sessionId) {
        wsUrl.searchParams.set('session_id', sessionId || this.config.sessionId || '');
      }
      
      // Add user_id if provided
      if (userId || this.config.userId) {
        wsUrl.searchParams.set('user_id', userId || this.config.userId || '');
      }

      console.log(`[WS] Connecting to: ${wsUrl.origin}${wsUrl.pathname}`);

      try {
        this.ws = new WebSocket(wsUrl.toString());

        this.ws.onopen = () => {
          console.log('[WS] Connected successfully');
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          this.emit('connected');
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log('[WS] Received message:', data.type);
            this.emit(data.type, data.payload || data);
          } catch (error) {
            console.error('[WS] Failed to parse message:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log(`[WS] Connection closed: ${event.code} ${event.reason}`);
          this.isConnecting = false;
          this.ws = null;
          this.emit('disconnected', { code: event.code, reason: event.reason });
          
          // Attempt reconnection with exponential backoff
          this.attemptReconnect(sessionId, userId);
        };

        this.ws.onerror = (error) => {
          console.error('[WS] WebSocket error:', error);
          this.isConnecting = false;
          this.emit('error', error);
          reject(error);
        };
      } catch (error) {
        console.error('[WS] Failed to create WebSocket:', error);
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  disconnect(): void {
    // Clear any pending reconnection
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    
    if (this.ws) {
      console.log('[WS] Disconnecting...');
      this.ws.close();
      this.ws = null;
    }
  }

  send(type: string, payload?: any): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({ type, payload });
      console.log(`[WS] Sending message: ${type}`);
      this.ws.send(message);
    } else {
      console.warn('[WS] Cannot send - WebSocket not connected');
    }
  }

  on(event: string, callback: Function): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: Function): void {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }

  private emit(event: string, data?: any): void {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  private attemptReconnect(sessionId?: string, userId?: string): void {
    if (this.reconnectAttempts < this.config.maxReconnectAttempts!) {
      const delay = this.config.reconnectInterval! * Math.pow(2, this.reconnectAttempts);
      this.reconnectAttempts++;
      
      console.log(`[WS] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.config.maxReconnectAttempts})`);
      
      this.reconnectTimeout = setTimeout(() => {
        this.connect(sessionId, userId).catch(error => {
          console.error('[WS] Reconnection failed:', error);
        });
      }, delay);
    } else {
      console.error('[WS] Max reconnection attempts reached');
      this.emit('maxReconnectAttemptsReached');
    }
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// Create WebSocket instances for different services
// Using proper backend WebSocket endpoints
const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'wss://api.cyrenza.com';

// Main UI actions WebSocket (for real-time updates)
export const uiActionsWebSocket = new WebSocketService({
  url: `${WS_BASE_URL}/api/v1/ui-actions/ws`
});

// Chat WebSocket (AI Employee conversations)
export const chatWebSocket = new WebSocketService({
  url: `${WS_BASE_URL}/api/v1/chat/ws`
});

// Task WebSocket (Task updates and notifications)
export const taskWebSocket = new WebSocketService({
  url: `${WS_BASE_URL}/api/v1/tasks/ws`
});

// Notification WebSocket (System notifications)
export const notificationWebSocket = new WebSocketService({
  url: `${WS_BASE_URL}/api/v1/notifications/ws`
});

// Utility functions for specific WebSocket operations
export const connectToUIActions = async (sessionId: string, userId: string) => {
  try {
    await uiActionsWebSocket.connect(sessionId, userId);
    console.log('[WS] UI Actions WebSocket connected');
  } catch (error) {
    console.error('[WS] Failed to connect to UI Actions:', error);
    throw error;
  }
};

export const connectToAIEmployee = async (employeeId: string, sessionId?: string, userId?: string) => {
  try {
    await chatWebSocket.connect(sessionId, userId);
    chatWebSocket.send('join_employee_room', { employeeId });
    console.log(`[WS] Connected to AI Employee: ${employeeId}`);
  } catch (error) {
    console.error('[WS] Failed to connect to AI Employee:', error);
    throw error;
  }
};

export const sendMessageToAI = (employeeId: string, message: string, attachments?: string[]) => {
  if (!chatWebSocket.isConnected()) {
    console.error('[WS] Cannot send message - Chat WebSocket not connected');
    return;
  }
  
  chatWebSocket.send('send_message', {
    employeeId,
    message,
    attachments
  });
};

export const subscribeToTaskUpdates = async (taskId: string, sessionId?: string, userId?: string) => {
  try {
    await taskWebSocket.connect(sessionId, userId);
    taskWebSocket.send('subscribe_task', { taskId });
    console.log(`[WS] Subscribed to task updates: ${taskId}`);
  } catch (error) {
    console.error('[WS] Failed to subscribe to task updates:', error);
    throw error;
  }
};

export const subscribeToNotifications = async (sessionId?: string, userId?: string) => {
  try {
    await notificationWebSocket.connect(sessionId, userId);
    notificationWebSocket.send('subscribe_notifications');
    console.log('[WS] Subscribed to notifications');
  } catch (error) {
    console.error('[WS] Failed to subscribe to notifications:', error);
    throw error;
  }
};

// Disconnect all WebSockets (call on logout or app unmount)
export const disconnectAllWebSockets = () => {
  console.log('[WS] Disconnecting all WebSockets...');
  uiActionsWebSocket.disconnect();
  chatWebSocket.disconnect();
  taskWebSocket.disconnect();
  notificationWebSocket.disconnect();
};
