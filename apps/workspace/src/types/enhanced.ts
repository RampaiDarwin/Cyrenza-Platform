// Enhanced types for backend integration
import { AIEmployee } from './index';

export interface EnhancedJWTPayload {
  userId: string;
  email: string;
  role: string;
  permissions: string[];
  dataClassification: 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED';
  mfaVerified: boolean;
  sessionId: string;
  iat?: number;
  exp?: number;
}

export interface APIError {
  error: string;
  code: string;
  details?: any;
  requestId: string;
  timestamp: string;
  suggestions?: string[];
}

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'down';
  services: {
    [serviceName: string]: {
      status: 'healthy' | 'degraded' | 'down';
      latency?: number;
      lastCheck: string;
    };
  };
  version: string;
  uptime: number;
}

export interface MonitoringData {
  metrics: PrometheusMetric[];
  alerts: Alert[];
  dashboardUrl?: string;
}

export interface PrometheusMetric {
  name: string;
  value: number;
  timestamp: number;
  labels: Record<string, string>;
}

export interface Alert {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: string;
  resolved: boolean;
  source: string;
}

// Enhanced AI Employee types with backend integration
export interface EnhancedAIEmployee extends AIEmployee {
  available: boolean;
  lastActive: string;
  responseTime: number;
  successRate: number;
  currentLoad: number;
  queueLength: number;
  specializations: string[];
  contextualCapabilities: ContextualCapability[];
}

export interface ContextualCapability {
  name: string;
  description: string;
  requiredContext: string[];
  supportedFormats: string[];
}

export interface AIEmployeeInteraction {
  employeeId: string;
  message: string;
  context?: BusinessContext;
  timestamp: string;
  response?: string;
  responseTime?: number;
  success: boolean;
}

export interface BusinessContext {
  priority: 'low' | 'medium' | 'high' | 'urgent';
  department?: string;
  project?: string;
  deadline?: string;
  stakeholders?: string[];
  businessImpact?: 'low' | 'medium' | 'high';
  tags?: string[];
  relatedTasks?: string[];
}

// Real-time features
export interface RealTimeUpdate {
  type: 'ai_employee_status' | 'task_update' | 'system_health' | 'user_activity';
  data: any;
  timestamp: string;
  userId?: string;
}

export interface WebSocketConnection {
  url: string;
  status: 'connecting' | 'connected' | 'disconnected' | 'error';
  reconnectAttempts: number;
  lastConnected?: string;
}

// Enhanced authentication types
export interface MFASetup {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export interface SessionInfo {
  id: string;
  userId: string;
  device: string;
  location: string;
  ip: string;
  userAgent: string;
  createdAt: string;
  lastActive: string;
  current: boolean;
}

// Enhanced application configuration
export interface AppConfig {
  apiBaseUrl: string;
  websocketUrl: string;
  mcpUrl: string;
  ragUrl: string;
  monitoringUrl: string;
  grafanaUrl: string;
  features: {
    aiEmployeesEnabled: boolean;
    enterpriseSecurityEnabled: boolean;
    realTimeSyncEnabled: boolean;
    mfaEnabled: boolean;
    monitoringEnabled: boolean;
    dataClassificationEnabled: boolean;
    auditTrailEnabled: boolean;
  };
  security: {
    sessionTimeout: number;
    enableDataClassification: boolean;
    enableAuditTrail: boolean;
  };
  ui: {
    debugMode: boolean;
    logLevel: 'debug' | 'info' | 'warn' | 'error';
  };
}

// Analytics and metrics
export interface EmployeeMetrics {
  employeeId: string;
  timeframe: string;
  totalInteractions: number;
  avgResponseTime: number;
  successRate: number;
  taskCompletion: number;
  userSatisfaction: number;
  uptime: number;
  errorRate: number;
}

export interface SystemMetrics {
  cpu: number;
  memory: number;
  disk: number;
  network: number;
  activeConnections: number;
  requestsPerSecond: number;
  errorRate: number;
  latency: {
    p50: number;
    p95: number;
    p99: number;
  };
}

// Enhanced chat types
export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: 'user' | 'ai-employee';
  content: string;
  timestamp: Date;
  type: 'text' | 'file' | 'task-assignment' | 'task-result' | 'context-update';
  metadata?: {
    taskId?: string;
    fileAttachments?: FileAttachment[];
    mentions?: string[];
    context?: BusinessContext;
    responseTime?: number;
    confidence?: number;
  };
  reactions?: MessageReaction[];
  edited?: boolean;
  editedAt?: Date;
}

export interface MessageReaction {
  emoji: string;
  userId: string;
  timestamp: Date;
}

export interface FileAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  thumbnail?: string;
}

export interface ChatResponse {
  messageId: string;
  content: string;
  metadata: {
    responseTime: number;
    confidence: number;
    sources?: string[];
    suggestions?: string[];
  };
  context?: BusinessContext;
}

// Data export and import types
export interface ExportRequest {
  type: 'conversations' | 'tasks' | 'analytics' | 'audit_log';
  format: 'csv' | 'json' | 'xlsx';
  dateRange?: {
    start: string;
    end: string;
  };
  filters?: Record<string, any>;
}

export interface ImportRequest {
  type: 'employees' | 'tasks' | 'users';
  format: 'csv' | 'json' | 'xlsx';
  file: File;
  mapping?: Record<string, string>;
  validation?: boolean;
}

// Audit and compliance
export interface AuditLogEntry {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: Record<string, any>;
  timestamp: string;
  ip: string;
  userAgent: string;
  dataClassification: 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED';
}

// Re-export existing types
export * from './index';
