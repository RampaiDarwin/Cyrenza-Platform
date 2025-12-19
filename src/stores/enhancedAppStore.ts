/**
 * ⚠️ DEPRECATED: This file uses localStorage tokens (old authentication)
 * 
 * Please use one of these instead:
 * - For auth: import { useAuthStore } from '@/store/auth'
 * - For API calls: import { api } from '@/services/apiClient'
 * - For services: import { callService } from '@/services/unified-service'
 * 
 * This file is kept for backward compatibility but will be removed soon.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  EnhancedAIEmployee, 
  SystemHealth, 
  MonitoringData, 
  BusinessContext,
  ChatMessage,
  WebSocketConnection,
  EnhancedJWTPayload
} from '@/types/enhanced';
import { cyrenzaApi } from '@/services/cyrenzaApi';

// Helper function to decode JWT token
const decodeToken = (token: string): EnhancedJWTPayload | null => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload as EnhancedJWTPayload;
  } catch {
    return null;
  }
};

const getToken = (): string | null => {
  return localStorage.getItem('cyrenza_auth_token');
};

// Enhanced App State Interface
interface EnhancedAppState {
  // Authentication state
  auth: {
    user: any | null;
    token: string | null;
    payload: EnhancedJWTPayload | null;
    mfaVerified: boolean;
    permissions: string[];
    sessionId: string | null;
    dataClassification: 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED' | null;
  };

  // AI Employees state
  aiEmployees: {
    employees: EnhancedAIEmployee[];
    selectedEmployee: string | null;
    activeChats: Record<string, ChatMessage[]>;
    employeeMetrics: Record<string, any>;
    loading: boolean;
    error: string | null;
  };

  // System state
  system: {
    health: SystemHealth | null;
    monitoring: MonitoringData | null;
    realTimeConnection: WebSocketConnection;
    alerts: any[];
    metrics: any;
    lastUpdated: string | null;
  };

  // Business context for AI interactions
  context: {
    current: BusinessContext | null;
    templates: BusinessContext[];
    history: BusinessContext[];
  };

  // UI state
  ui: {
    sidebarCollapsed: boolean;
    activePanel: string | null;
    notifications: any[];
    loading: Record<string, boolean>;
    errors: Record<string, string | null>;
    theme: 'light' | 'dark' | 'auto';
  };

  // Actions
  actions: {
    // Auth actions
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    verifyMFA: (code: string) => Promise<void>;
    refreshToken: () => Promise<void>;
    updatePermissions: (permissions: string[]) => void;

    // AI Employee actions
    loadAIEmployees: () => Promise<void>;
    selectEmployee: (employeeId: string) => void;
    sendMessage: (employeeId: string, message: string, context?: BusinessContext) => Promise<void>;
    getEmployeeMetrics: (employeeId: string) => Promise<void>;

    // System actions
    loadSystemHealth: () => Promise<void>;
    loadMonitoringData: () => Promise<void>;
    connectRealTime: () => void;
    disconnectRealTime: () => void;
    handleRealTimeUpdate: (update: any) => void;

    // Context actions
    setContext: (context: BusinessContext) => void;
    saveContextTemplate: (context: BusinessContext, name: string) => void;
    clearContext: () => void;

    // UI actions
    toggleSidebar: () => void;
    setActivePanel: (panel: string | null) => void;
    addNotification: (notification: any) => void;
    removeNotification: (id: string) => void;
    setLoading: (key: string, loading: boolean) => void;
    setError: (key: string, error: string | null) => void;
    setTheme: (theme: 'light' | 'dark' | 'auto') => void;
  };
}

export const useEnhancedAppStore = create<EnhancedAppState>()(
  persist(
    (set, get) => ({
      // Initial state
      auth: {
        user: null,
        token: null,
        payload: null,
        mfaVerified: false,
        permissions: [],
        sessionId: null,
        dataClassification: null,
      },

      aiEmployees: {
        employees: [],
        selectedEmployee: null,
        activeChats: {},
        employeeMetrics: {},
        loading: false,
        error: null,
      },

      system: {
        health: null,
        monitoring: null,
        realTimeConnection: {
          url: '',
          status: 'disconnected',
          reconnectAttempts: 0,
          lastConnected: undefined,
        },
        alerts: [],
        metrics: null,
        lastUpdated: null,
      },

      context: {
        current: null,
        templates: [
          {
            priority: 'high',
            department: 'strategy',
            businessImpact: 'high',
            tags: ['strategic', 'urgent'],
          },
          {
            priority: 'medium',
            department: 'operations',
            businessImpact: 'medium',
            tags: ['operational', 'routine'],
          },
        ],
        history: [],
      },

      ui: {
        sidebarCollapsed: false,
        activePanel: null,
        notifications: [],
        loading: {},
        errors: {},
        theme: 'light',
      },

      actions: {
        // Auth actions
        login: async (email: string, password: string) => {
          try {
            set((state) => ({
              ui: { ...state.ui, loading: { ...state.ui.loading, login: true } }
            }));

            const response = await cyrenzaApi.login({ email, password }) as any;
            
            if (response.data?.requiresMFA) {
              set((state) => ({
                auth: { ...state.auth, token: response.data?.token },
                ui: { ...state.ui, loading: { ...state.ui.loading, login: false } }
              }));
              return;
            }

            const payload = decodeToken(response.data?.token || '');
            
            set((state) => ({
              auth: {
                ...state.auth,
                user: response.data?.user,
                token: response.data?.token,
                payload,
                mfaVerified: !response.data?.requiresMFA,
                permissions: response.data?.user?.permissions || [],
                sessionId: payload?.sessionId || null,
                dataClassification: payload?.dataClassification || null,
              },
              ui: { ...state.ui, loading: { ...state.ui.loading, login: false } }
            }));

            // Connect to real-time after successful login
            get().actions.connectRealTime();
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Login failed';
            set((state) => ({
              ui: { 
                ...state.ui, 
                loading: { ...state.ui.loading, login: false },
                errors: { ...state.ui.errors, login: errorMessage }
              }
            }));
            throw error;
          }
        },

        logout: async () => {
          try {
            // Clear token locally (cyrenzaApi doesn't have logout endpoint)
            localStorage.removeItem('auth_token');
          } catch (error) {
            console.error('Logout error:', error);
          } finally {
            set({
              auth: {
                user: null,
                token: null,
                payload: null,
                mfaVerified: false,
                permissions: [],
                sessionId: null,
                dataClassification: null,
              },
              aiEmployees: {
                employees: [],
                selectedEmployee: null,
                activeChats: {},
                employeeMetrics: {},
                loading: false,
                error: null,
              },
            });
            get().actions.disconnectRealTime();
          }
        },

        verifyMFA: async (code: string) => {
          try {
            const token = get().auth.token;
            if (!token) throw new Error('No token available for MFA verification');

            const response = await cyrenzaApi.verifyMFA(code) as any;
            const payload = decodeToken(response.data?.token || '');

            set((state) => ({
              auth: {
                ...state.auth,
                token: response.data?.token,
                payload,
                mfaVerified: true,
                user: response.data?.user,
                permissions: response.data?.user?.permissions || [],
                sessionId: payload?.sessionId || null,
                dataClassification: payload?.dataClassification || null,
              }
            }));

            get().actions.connectRealTime();
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'MFA verification failed';
            set((state) => ({
              ui: { 
                ...state.ui, 
                errors: { ...state.ui.errors, mfa: errorMessage }
              }
            }));
            throw error;
          }
        },

        refreshToken: async () => {
          // Token refresh is handled automatically in the API client
          const token = getToken();
          if (token) {
            const payload = decodeToken(token);
            set((state) => ({
              auth: { ...state.auth, token, payload }
            }));
          }
        },

        updatePermissions: (permissions: string[]) => {
          set((state) => ({
            auth: { ...state.auth, permissions }
          }));
        },

        // AI Employee actions
        loadAIEmployees: async () => {
          try {
            set((state) => ({
              aiEmployees: { ...state.aiEmployees, loading: true, error: null }
            }));

            const employees = await cyrenzaApi.getAIEmployees() as any;
            
            set((state) => ({
              aiEmployees: {
                ...state.aiEmployees,
                employees: employees.data || [],
                loading: false,
              }
            }));
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to load AI employees';
            set((state) => ({
              aiEmployees: {
                ...state.aiEmployees,
                loading: false,
                error: errorMessage,
              }
            }));
          }
        },

        selectEmployee: (employeeId: string) => {
          set((state) => ({
            aiEmployees: { ...state.aiEmployees, selectedEmployee: employeeId }
          }));
        },

        sendMessage: async (employeeId: string, message: string, context?: BusinessContext) => {
          try {
            const currentContext = context || get().context.current;
            const response = await cyrenzaApi.interactWithAIEmployee(employeeId, message, currentContext) as any;
            
            const chatMessage: ChatMessage = {
              id: Date.now().toString(),
              conversationId: `${employeeId}_${Date.now()}`,
              senderId: 'user',
              senderType: 'user',
              content: message,
              timestamp: new Date(),
              type: 'text',
              metadata: { context: currentContext || undefined },
            };

            const responseMessage: ChatMessage = {
              id: (Date.now() + 1).toString(),
              conversationId: chatMessage.conversationId,
              senderId: employeeId,
              senderType: 'ai-employee',
              content: response.data?.content || response.content || 'No response',
              timestamp: new Date(),
              type: 'text',
              metadata: {
                responseTime: response.data?.metadata?.responseTime,
                confidence: response.data?.metadata?.confidence,
                context: response.data?.context,
              },
            };

            set((state) => ({
              aiEmployees: {
                ...state.aiEmployees,
                activeChats: {
                  ...state.aiEmployees.activeChats,
                  [employeeId]: [
                    ...(state.aiEmployees.activeChats[employeeId] || []),
                    chatMessage,
                    responseMessage,
                  ],
                },
              }
            }));

            // Add to context history
            if (currentContext) {
              set((state) => ({
                context: {
                  ...state.context,
                  history: [currentContext, ...state.context.history.slice(0, 9)],
                }
              }));
            }
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to send message';
            get().actions.setError('chat', errorMessage);
            throw error;
          }
        },

        getEmployeeMetrics: async (employeeId: string) => {
          try {
            const metrics = await cyrenzaApi.getPerformanceReports(employeeId) as any;
            set((state) => ({
              aiEmployees: {
                ...state.aiEmployees,
                employeeMetrics: {
                  ...state.aiEmployees.employeeMetrics,
                  [employeeId]: metrics.data || metrics,
                },
              }
            }));
          } catch (error) {
            console.error('Failed to load employee metrics:', error);
          }
        },

        // System actions
        loadSystemHealth: async () => {
          try {
            const health = await cyrenzaApi.getSystemHealth() as any;
            set((state) => ({
              system: {
                ...state.system,
                health: health.data || health,
                lastUpdated: new Date().toISOString(),
              }
            }));
          } catch (error) {
            console.error('Failed to load system health:', error);
          }
        },

        loadMonitoringData: async () => {
          try {
            const monitoring = await cyrenzaApi.getRealtimeAnalytics() as any;
            set((state) => ({
              system: {
                ...state.system,
                monitoring: monitoring.data || monitoring,
                lastUpdated: new Date().toISOString(),
              }
            }));
          } catch (error) {
            console.error('Failed to load monitoring data:', error);
          }
        },

        connectRealTime: () => {
          // Real-time connection will be implemented via WebSocket
          // For now, simulate connection
          set((state) => ({
            system: {
              ...state.system,
              realTimeConnection: {
                ...state.system.realTimeConnection,
                status: 'connected',
                url: import.meta.env.VITE_WS_URL || 'wss://api.cyrenza.com/ws',
                lastConnected: new Date().toISOString(),
              },
            }
          }));

          // Listen for real-time updates
          window.addEventListener('realTimeUpdate', (event: any) => {
            get().actions.handleRealTimeUpdate(event.detail);
          });
        },

        disconnectRealTime: () => {
          // Disconnect real-time connection
          set((state) => ({
            system: {
              ...state.system,
              realTimeConnection: {
                ...state.system.realTimeConnection,
                status: 'disconnected',
              },
            }
          }));
        },

        handleRealTimeUpdate: (update: any) => {
          console.log('Real-time update received:', update);
          
          switch (update.type) {
            case 'ai_employee_status':
              // Update employee status
              set((state) => ({
                aiEmployees: {
                  ...state.aiEmployees,
                  employees: state.aiEmployees.employees.map(emp =>
                    emp.id === update.data.employeeId
                      ? { ...emp, ...update.data.status }
                      : emp
                  ),
                }
              }));
              break;

            case 'system_health':
              set((state) => ({
                system: {
                  ...state.system,
                  health: update.data,
                  lastUpdated: new Date().toISOString(),
                }
              }));
              break;

            case 'task_update':
              // Handle task updates
              break;

            default:
              console.log('Unknown real-time update type:', update.type);
          }
        },

        // Context actions
        setContext: (context: BusinessContext) => {
          set((state) => ({
            context: { ...state.context, current: context }
          }));
        },

        saveContextTemplate: (context: BusinessContext, name: string) => {
          const template = { ...context, name };
          set((state) => ({
            context: {
              ...state.context,
              templates: [...state.context.templates, template],
            }
          }));
        },

        clearContext: () => {
          set((state) => ({
            context: { ...state.context, current: null }
          }));
        },

        // UI actions
        toggleSidebar: () => {
          set((state) => ({
            ui: { ...state.ui, sidebarCollapsed: !state.ui.sidebarCollapsed }
          }));
        },

        setActivePanel: (panel: string | null) => {
          set((state) => ({
            ui: { ...state.ui, activePanel: panel }
          }));
        },

        addNotification: (notification: any) => {
          const id = Date.now().toString();
          set((state) => ({
            ui: {
              ...state.ui,
              notifications: [...state.ui.notifications, { ...notification, id }],
            }
          }));

          // Auto-remove notification after 5 seconds
          setTimeout(() => {
            get().actions.removeNotification(id);
          }, 5000);
        },

        removeNotification: (id: string) => {
          set((state) => ({
            ui: {
              ...state.ui,
              notifications: state.ui.notifications.filter(n => n.id !== id),
            }
          }));
        },

        setLoading: (key: string, loading: boolean) => {
          set((state) => ({
            ui: {
              ...state.ui,
              loading: { ...state.ui.loading, [key]: loading },
            }
          }));
        },

        setError: (key: string, error: string | null) => {
          set((state) => ({
            ui: {
              ...state.ui,
              errors: { ...state.ui.errors, [key]: error },
            }
          }));
        },

        setTheme: (theme: 'light' | 'dark' | 'auto') => {
          set((state) => ({
            ui: { ...state.ui, theme }
          }));
        },
      },
    }),
    {
      name: 'enhanced-app-store',
      partialize: (state) => ({
        auth: {
          token: state.auth.token,
          payload: state.auth.payload,
          permissions: state.auth.permissions,
          mfaVerified: state.auth.mfaVerified,
        },
        context: state.context,
        ui: {
          sidebarCollapsed: state.ui.sidebarCollapsed,
          theme: state.ui.theme,
        },
      }),
    }
  )
);

// Selectors for easier state access
export const useAuth = () => useEnhancedAppStore((state) => state.auth);
export const useAIEmployees = () => useEnhancedAppStore((state) => state.aiEmployees);
export const useSystem = () => useEnhancedAppStore((state) => state.system);
export const useContext = () => useEnhancedAppStore((state) => state.context);
export const useUI = () => useEnhancedAppStore((state) => state.ui);
export const useActions = () => useEnhancedAppStore((state) => state.actions);

export default useEnhancedAppStore;
