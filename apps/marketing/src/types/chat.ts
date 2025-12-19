export interface BaseMessage {
  id: string;
  timestamp: Date;
}

export interface TextMessage extends BaseMessage {
  type: 'ai' | 'user';
  content: string;
}

export interface TaskCreationMessage extends BaseMessage {
  type: 'task-creation';
  content: string;
  taskData: {
    title: string;
    description: string;
    employeeName: string;
    status: 'created' | 'in-progress' | 'completed';
  };
}

export interface TaskExecutionMessage extends BaseMessage {
  type: 'task-execution';
  content: string;
  taskId: string;
}

export interface AnalysisResultMessage extends BaseMessage {
  type: 'analysis-result';
  content: string;
  analysisData: {
    title: string;
    keyInsights: string[];
    recommendations: string[];
  };
}

export interface DocumentCreationMessage extends BaseMessage {
  type: 'document-creation';
  content: string;
  documentData: {
    title: string;
    type: 'presentation' | 'report' | 'document';
    status: 'generating' | 'completed';
    progress: number;
    features: string[];
  };
}

export type ChatMessage = 
  | TextMessage 
  | TaskCreationMessage 
  | TaskExecutionMessage 
  | AnalysisResultMessage 
  | DocumentCreationMessage;
