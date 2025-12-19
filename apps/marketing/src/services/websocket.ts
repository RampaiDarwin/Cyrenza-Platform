// WebSocket service for real-time communication
// Note: Marketing app doesn't need WebSocket functionality

// Stub function for marketing app
const getAuthToken = (): string => {
  return localStorage.getItem('authToken') || '';
};

interface WebSocketConfig {
  url: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

export class WebSocketService {
  private ws: WebSocket | null = null;
  private config: WebSocketConfig;
  private reconnectAttempts = 0;
  private listeners: { [event: string]: Function[] } = {};
  private isConnecting = false;

  constructor(config: WebSocketConfig) {
    this.config = {
      reconnectInterval: 3000,
      maxReconnectAttempts: 5,
      ...config
    };
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws?.readyState === WebSocket.OPEN || this.isConnecting) {
        resolve();
        return;
      }

      this.isConnecting = true;
      const token = getAuthToken();
      const wsUrl = `${this.config.url}?token=${token}`;

      try {
        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log('WebSocket connected');
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          this.emit('connected');
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.emit(data.type, data.payload);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        this.ws.onclose = () => {
          console.log('WebSocket disconnected');
          this.isConnecting = false;
          this.ws = null;
          this.emit('disconnected');
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.isConnecting = false;
          this.emit('error', error);
          reject(error);
        };
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  send(type: string, payload?: any): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, payload }));
    } else {
      console.warn('WebSocket not connected');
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

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.config.maxReconnectAttempts!) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.config.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connect().catch(error => {
          console.error('Reconnection failed:', error);
        });
      }, this.config.reconnectInterval);
    } else {
      console.error('Max reconnection attempts reached');
      this.emit('maxReconnectAttemptsReached');
    }
  }
}

// Create WebSocket instances for different services
const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'wss://api.cyrenza.com/ws';

export const chatWebSocket = new WebSocketService({
  url: `${WS_BASE_URL}/chat`
});

export const taskWebSocket = new WebSocketService({
  url: `${WS_BASE_URL}/tasks`
});

export const notificationWebSocket = new WebSocketService({
  url: `${WS_BASE_URL}/notifications`
});

// Utility functions for specific WebSocket operations
export const connectToAIEmployee = async (employeeId: string) => {
  await chatWebSocket.connect();
  chatWebSocket.send('join_employee_room', { employeeId });
};

export const sendMessageToAI = (employeeId: string, message: string, attachments?: string[]) => {
  chatWebSocket.send('send_message', {
    employeeId,
    message,
    attachments
  });
};

export const subscribeToTaskUpdates = async (taskId: string) => {
  await taskWebSocket.connect();
  taskWebSocket.send('subscribe_task', { taskId });
};

export const subscribeToNotifications = async () => {
  await notificationWebSocket.connect();
  notificationWebSocket.send('subscribe_notifications');
};
