/**
 * Fine-Tuning Data Collection Service for Cyrenza AI Employees
 * Captures user interactions, task executions, and outcomes for model training
 */

export interface TaskExecutionData {
  taskId: string;
  timestamp: Date;
  userId: string;
  aiEmployeeName: string;
  status: 'in-progress' | 'completed' | 'failed';
  
  // Input data
  userRequest: string;
  taskType: string;
  taskContext: {
    priority: 'low' | 'medium' | 'high';
    category: string;
    estimatedTime: string;
    requiredTools: string[];
    businessContext?: string;
  };
  
  // Process data
  workflowSteps: WorkflowStep[];
  toolConnections: ToolConnection[];
  executionTime?: number;
  
  // Output data
  deliverables: Deliverable[];
  userFeedback?: UserFeedback;
  qualityScore?: number;
  success: boolean;
}

export interface WorkflowStep {
  stepNumber: number;
  description: string;
  toolUsed?: string;
  duration: number;
  output?: string;
  connectionDetails?: {
    type: 'database' | 'api' | 'web-scraping' | 'file-processing';
    resource: string;
    status: 'success' | 'error' | 'partial';
  };
}

export interface ToolConnection {
  tool: string;
  connectionType: string;
  resourceUrl: string;
  resourceName: string;
  dataExtracted: string;
  success: boolean;
}

export interface Deliverable {
  type: 'xlsx' | 'docx' | 'pptx' | 'pdf' | 'csv' | 'json';
  filename: string;
  content: string;
  metadata: {
    wordCount?: number;
    dataPoints?: number;
    sections?: string[];
    charts?: number;
  };
}

export interface UserFeedback {
  rating: 1 | 2 | 3 | 4 | 5;
  comments?: string;
  corrections?: string;
  wouldUseAgain: boolean;
  improvementSuggestions?: string[];
}

export interface TrainingDataPoint {
  messages: Array<{
    role: "system" | "user" | "assistant";
    content: string;
  }>;
}

class FinetuningDataCollectionService {
  private collectedData: TaskExecutionData[] = [];
  private isCollecting: boolean = false;

  constructor() {
    this.loadFromStorage();
  }

  /**
   * Start collecting data for a new task execution
   */
  startDataCollection(taskId: string, userRequest: string, aiEmployeeId: string): void {
    this.isCollecting = true;
    
    const executionData: Partial<TaskExecutionData> = {
      taskId: taskId,
      timestamp: new Date(),
      userId: this.getCurrentUserId(),
      aiEmployeeName: aiEmployeeId,
      userRequest: userRequest,
      workflowSteps: [],
      toolConnections: [],
      deliverables: []
    };
    
    // Store in session for ongoing collection
    sessionStorage.setItem(`collecting-${taskId}`, JSON.stringify(executionData));
  }

  /**
   * Record a workflow step during task execution
   */
  recordWorkflowStep(taskId: string, step: WorkflowStep): void {
    if (!this.isCollecting) return;
    
    const data = this.getCollectingData(taskId);
    if (data) {
      data.workflowSteps = data.workflowSteps || [];
      data.workflowSteps.push(step);
      this.updateCollectingData(taskId, data);
    }
  }

  /**
   * Record tool connection details
   */
  recordToolConnection(taskId: string, connection: ToolConnection): void {
    if (!this.isCollecting) return;
    
    const data = this.getCollectingData(taskId);
    if (data) {
      data.toolConnections = data.toolConnections || [];
      data.toolConnections.push(connection);
      this.updateCollectingData(taskId, data);
    }
  }

  /**
   * Record generated deliverable
   */
  recordDeliverable(taskId: string, deliverable: Deliverable): void {
    if (!this.isCollecting) return;
    
    const data = this.getCollectingData(taskId);
    if (data) {
      data.deliverables = data.deliverables || [];
      data.deliverables.push(deliverable);
      this.updateCollectingData(taskId, data);
    }
  }

  /**
   * Complete data collection with user feedback
   */
  completeDataCollection(taskId: string, feedback: UserFeedback): TaskExecutionData | null {
    const data = this.getCollectingData(taskId);
    if (!data) return null;
    
    const completedData: TaskExecutionData = {
      ...data as TaskExecutionData,
      userFeedback: feedback,
      qualityScore: this.calculateQualityScore(feedback, data),
      success: feedback.rating >= 3,
      executionTime: this.calculateExecutionTime(data.workflowSteps || [])
    };
    
    // Add to collection
    this.collectedData.push(completedData);
    this.saveToStorage();
    
    // Store locally and send to server
    this.storeDataLocally(completedData);
    this.sendToServer(completedData);
    
    // Clean up session storage
    sessionStorage.removeItem(`collecting-${taskId}`);
    
    return completedData;
  }

  /**
   * Convert collected data to fine-tuning format
   */
  generateFineTuningDataset(): any[] {
    return this.collectedData.map(data => this.convertToTrainingFormat(data));
  }

  /**
   * Convert single execution to training format
   */
  private convertToTrainingFormat(data: TaskExecutionData): any {
    return {
      messages: [
        {
          role: "system",
          content: this.generateSystemPrompt(data.aiEmployeeName)
        },
        {
          role: "user", 
          content: this.formatUserInput(data)
        },
        {
          role: "assistant",
          content: this.formatExpectedOutput(data)
        }
      ],
      metadata: {
        taskType: data.taskType,
        quality: data.qualityScore,
        success: data.success,
        executionTime: data.executionTime
      }
    };
  }

  /**
   * Generate system prompt for AI employee
   */
  private generateSystemPrompt(aiEmployeeId: string): string {
    const employeeProfiles: Record<string, string> = {
      'cy-strategic-market-analyst': 'You are a Strategic Market Analyst AI employee for Cyrenza Platform. You specialize in competitive analysis, market research, and strategic planning. You provide comprehensive market insights with data-driven recommendations.',
      'cy-revenue-operations-specialist': 'You are a Revenue Operations Specialist AI employee for Cyrenza Platform. You excel at sales forecasting, pipeline analysis, and revenue optimization. You create predictive models and actionable sales insights.',
      'cy-compliance-security-auditor': 'You are a Compliance Security Auditor AI employee for Cyrenza Platform. You conduct security audits, compliance gap analyses, and risk assessments. You provide detailed remediation plans and certification roadmaps.',
      // Add more employee profiles...
    };

    return employeeProfiles[aiEmployeeId] || 'You are an AI employee for Cyrenza Platform specializing in business automation and analysis.';
  }

  /**
   * Format user input for training
   */
  private formatUserInput(data: TaskExecutionData): string {
    return `Task Request: ${data.userRequest}

Context:
- Priority: ${data.taskContext?.priority || 'medium'}
- Category: ${data.taskContext?.category || 'general'}
- Available Tools: ${data.taskContext?.requiredTools?.join(', ') || 'standard tools'}
- Timeline: ${data.taskContext?.estimatedTime || 'flexible'}

Please execute this task following established workflow patterns and provide real-time progress updates.`;
  }

  /**
   * Format expected output for training
   */
  private formatExpectedOutput(data: TaskExecutionData): string {
    const workflowSteps = data.workflowSteps.map(step => 
      `Step ${step.stepNumber}: ${step.description}${step.connectionDetails ? ` (Connected to: ${step.connectionDetails.resource})` : ''}`
    ).join('\n');

    const deliverables = data.deliverables.map(d => 
      `Generated: ${d.filename} (${d.type.toUpperCase()})`
    ).join('\n');

    return `I'll execute this ${data.taskContext?.category || 'business'} task following these workflow steps:

${workflowSteps}

Deliverables created:
${deliverables}

Task completed successfully with ${data.qualityScore}/5 quality score.`;
  }

  /**
   * Helper methods
   */
  private getCollectingData(taskId: string): Partial<TaskExecutionData> | null {
    const stored = sessionStorage.getItem(`collecting-${taskId}`);
    return stored ? JSON.parse(stored) : null;
  }

  private updateCollectingData(taskId: string, data: Partial<TaskExecutionData>): void {
    sessionStorage.setItem(`collecting-${taskId}`, JSON.stringify(data));
  }

  private calculateQualityScore(feedback: UserFeedback, data: Partial<TaskExecutionData>): number {
    // Base score from user rating
    let score = feedback.rating;
    
    // Adjust based on completeness
    const deliverableCount = data.deliverables?.length || 0;
    const stepCount = data.workflowSteps?.length || 0;
    
    if (deliverableCount > 0) score += 0.2;
    if (stepCount >= 5) score += 0.3;
    if (feedback.wouldUseAgain) score += 0.5;
    
    return Math.min(5, score);
  }

  private calculateExecutionTime(steps: WorkflowStep[]): number {
    return steps.reduce((total, step) => total + step.duration, 0);
  }

  private getCurrentUserId(): string {
    // Get from auth context or generate session ID
    return 'user-' + Date.now();
  }

  private storeDataLocally(data: TaskExecutionData): void {
    const existing = localStorage.getItem('cyrenza-training-data');
    const stored = existing ? JSON.parse(existing) : [];
    stored.push(data);
    localStorage.setItem('cyrenza-training-data', JSON.stringify(stored));
  }

  private async sendToServer(data: TaskExecutionData): Promise<void> {
    try {
      await fetch('/api/v1/training-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      console.error('Failed to send training data:', error);
    }
  }

  /**
   * Export training dataset for fine-tuning
   */
  exportTrainingDataset(): string {
    const dataset = this.generateFineTuningDataset();
    return JSON.stringify(dataset, null, 2);
  }

  /**
   * Get collected data statistics
   */
  getCollectionStats() {
    const total = this.collectedData.length;
    const dataArray = this.collectedData;
    const completed = dataArray.filter(d => d.status === 'completed').length;
    const withFeedback = dataArray.filter(d => d.userFeedback).length;
    const avgQuality = dataArray
      .filter(d => d.qualityScore)
      .reduce((sum, d) => sum + d.qualityScore!, 0) / dataArray.filter(d => d.qualityScore).length;
    
    const aiEmployeeTypes = dataArray.reduce((acc, d) => {
      acc[d.aiEmployeeName] = (acc[d.aiEmployeeName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalTasks: total,
      completedTasks: completed,
      tasksWithFeedback: withFeedback,
      completionRate: (completed / total) * 100,
      feedbackRate: (withFeedback / completed) * 100,
      averageQuality: avgQuality || 0,
      aiEmployeeDistribution: aiEmployeeTypes
    };
  }
  
  /**
   * Get all collected data for export
   */
  getAllCollectedData(): TaskExecutionData[] {
    return this.collectedData;
  }
  
  /**
   * Generate training data point from task execution data
   */
  generateTrainingDataPoint(data: TaskExecutionData): TrainingDataPoint | null {
    if (!data.userFeedback || data.status !== 'completed') {
      return null;
    }
    
    // Create system message for AI employee context
    const systemMessage = `You are ${data.aiEmployeeName}, a specialized AI employee at Cyrenza. Your role is to execute business tasks efficiently and provide high-quality deliverables. Follow the established workflow patterns and maintain professional communication.`;
    
    // Format workflow steps as context
    const workflowContext = data.workflowSteps.map(step => 
      `Step ${step.stepNumber}: ${step.description}${step.toolUsed ? ` (using ${step.toolUsed})` : ''}`
    ).join('\n');
    
    // Format tool connections as context
    const toolsContext = data.toolConnections.length > 0 
      ? '\nTool Connections:\n' + data.toolConnections.map(tool => 
          `- ${tool.tool}: Connected to ${tool.resourceName || tool.resourceUrl} (${tool.connectionType})`
        ).join('\n')
      : '';
    
    // Format deliverables as part of the response
    const deliverablesContext = data.deliverables.length > 0
      ? '\n\nDeliverables Created:\n' + data.deliverables.map(deliverable =>
          `- ${deliverable.filename} (${deliverable.type}): ${deliverable.content.substring(0, 200)}...`
        ).join('\n')
      : '';
    
    // Create the assistant response
    const assistantResponse = `${workflowContext}${toolsContext}${deliverablesContext}`;
    
    return {
      messages: [
        {
          role: "system",
          content: systemMessage
        },
        {
          role: "user",
          content: data.userRequest
        },
        {
          role: "assistant",
          content: assistantResponse
        }
      ]
    };
  }
  
  /**
   * Clear all collected data
   */
  clearAllData(): void {
    this.collectedData = [];
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem('cyrenza-training-data');
    }
  }
  
  /**
   * Save data to localStorage for persistence
   */
  private saveToStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('cyrenza-training-data', JSON.stringify(this.collectedData));
      } catch (error) {
        console.warn('Failed to save training data to localStorage:', error);
      }
    }
  }
  
  /**
   * Load data from localStorage
   */
  private loadFromStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem('cyrenza-training-data');
        if (stored) {
          this.collectedData = JSON.parse(stored);
        }
      } catch (error) {
        console.warn('Failed to load training data from localStorage:', error);
      }
    }
  }
}

export const finetuningDataService = new FinetuningDataCollectionService();
